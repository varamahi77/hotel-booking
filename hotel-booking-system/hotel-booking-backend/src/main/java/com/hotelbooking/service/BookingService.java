package com.hotelbooking.service;

import com.hotelbooking.dto.request.BookingRequest;
import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.entity.*;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.exception.UnauthorizedException;
import com.hotelbooking.mapper.BookingMapper;
import com.hotelbooking.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final PromotionService promotionService;
    private final SearchService searchService;
    private final BookingMapper bookingMapper;

    @Value("${app.booking.hold-minutes:15}")
    private int holdMinutes;

    @Value("${app.booking.tax-rate:0.12}")
    private BigDecimal taxRate;

    public BookingService(
        BookingRepository bookingRepository,
        HotelRepository hotelRepository,
        RoomRepository roomRepository,
        UserRepository userRepository,
        PaymentRepository paymentRepository,
        PromotionService promotionService,
        SearchService searchService,
        BookingMapper bookingMapper
    ) {
        this.bookingRepository = bookingRepository;
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.paymentRepository = paymentRepository;
        this.promotionService = promotionService;
        this.searchService = searchService;
        this.bookingMapper = bookingMapper;
    }

    @Transactional
    public BookingResponse createBooking(String customerEmail, BookingRequest request) {
        searchService.validateDateRangeRequired(request.getCheckInDate(), request.getCheckOutDate());

        User customer = userRepository.findByEmailIgnoreCase(customerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("Customer account not found."));

        Hotel hotel = hotelRepository.findById(request.getHotelId())
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + request.getHotelId()));
        if (!hotel.isActive()) {
            throw new BookingException("Selected hotel is currently unavailable for reservations.");
        }

        List<Long> sortedRoomIds = request.getRoomIds().stream().distinct().sorted(Comparator.naturalOrder()).toList();
        if (sortedRoomIds.isEmpty()) {
            throw new BookingException("At least one room must be selected.");
        }

        OffsetDateTime now = OffsetDateTime.now();
        List<Room> lockedRooms = new ArrayList<>();
        int totalCapacity = 0;

        for (Long roomId : sortedRoomIds) {
            Room room = roomRepository.findByIdForUpdate(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));
            if (!room.isActive()) {
                throw new BookingException("Room #" + room.getRoomNumber() + " is not currently active.");
            }
            if (!room.getHotel().getId().equals(hotel.getId())) {
                throw new BookingException("All selected rooms must belong to the chosen hotel.");
            }
            if (bookingRepository.existsOverlappingReservation(roomId, request.getCheckInDate(), request.getCheckOutDate(), now)) {
                throw new BookingException("Room #" + room.getRoomNumber() + " is no longer available for the selected dates.");
            }
            lockedRooms.add(room);
            totalCapacity += room.getMaxGuests();
        }

        if (request.getGuests() > totalCapacity) {
            throw new BookingException("Selected rooms accommodate up to " + totalCapacity + " guests.");
        }

        int nights = (int) ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        BigDecimal nightlyTotal = lockedRooms.stream()
            .map(Room::getPricePerNight)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = nightlyTotal.multiply(BigDecimal.valueOf(nights)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxes = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);

        PromotionService.DiscountCalculation discountCalc =
            promotionService.validateAndCalculateDiscount(request.getPromotionCode(), subtotal);
        BigDecimal discountAmount = discountCalc.discountAmount();
        BigDecimal finalAmount = subtotal.add(taxes).subtract(discountAmount);
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0) {
            finalAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        Booking booking = new Booking();
        booking.setBookingReference("AUR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setCustomer(customer);
        booking.setHotel(hotel);
        booking.setCheckInDate(request.getCheckInDate());
        booking.setCheckOutDate(request.getCheckOutDate());
        booking.setGuests(request.getGuests());
        booking.setNights(nights);
        booking.setSubtotal(subtotal);
        booking.setTaxes(taxes);
        booking.setDiscountAmount(discountAmount);
        booking.setFinalAmount(finalAmount);
        booking.setPromotionCode(discountCalc.promotion() != null ? discountCalc.promotion().getCode() : null);
        booking.setSpecialRequests(request.getSpecialRequests() != null ? request.getSpecialRequests().trim() : null);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setHoldExpiresAt(now.plusMinutes(holdMinutes));

        for (Room room : lockedRooms) {
            BookingRoom bookingRoom = new BookingRoom();
            bookingRoom.setBooking(booking);
            bookingRoom.setRoom(room);
            bookingRoom.setPricePerNight(room.getPricePerNight());
            booking.getBookingRooms().add(bookingRoom);
        }

        Booking saved = bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(saved, null);
    }

    @Transactional(readOnly = true)
    public Page<BookingResponse> getMyBookings(String customerEmail, Pageable pageable) {
        User customer = userRepository.findByEmailIgnoreCase(customerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("Customer account not found."));
        return bookingRepository.findByCustomerIdOrderByBookingDateDesc(customer.getId(), pageable)
            .map(b -> bookingMapper.toBookingResponse(b, findLatestPayment(b.getId())));
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String callerEmail) {
        User caller = userRepository.findByEmailIgnoreCase(callerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Booking booking = bookingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        if (caller.getRole() != Role.ADMIN && !booking.getCustomer().getId().equals(caller.getId())) {
            throw new UnauthorizedException("You are not authorized to view this booking.");
        }
        return bookingMapper.toBookingResponse(booking, findLatestPayment(booking.getId()));
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String callerEmail) {
        User caller = userRepository.findByEmailIgnoreCase(callerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Booking booking = bookingRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        if (caller.getRole() != Role.ADMIN && !booking.getCustomer().getId().equals(caller.getId())) {
            throw new UnauthorizedException("You are not authorized to cancel this booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingException("Booking is already cancelled.");
        }
        if (booking.getStatus() == BookingStatus.EXPIRED || booking.getStatus() == BookingStatus.FAILED) {
            throw new BookingException("Expired or failed bookings cannot be cancelled.");
        }
        if (!booking.getCheckInDate().isAfter(java.time.LocalDate.now()) && caller.getRole() != Role.ADMIN) {
            throw new BookingException("Bookings cannot be cancelled on or after the check-in date.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(saved, findLatestPayment(saved.getId()));
    }

    private Payment findLatestPayment(Long bookingId) {
        List<Payment> payments = paymentRepository.findByBookingIdOrderByPaymentDateDesc(bookingId);
        return payments.isEmpty() ? null : payments.get(0);
    }
}

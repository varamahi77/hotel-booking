package com.hotelbooking.service;

import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.Payment;
import com.hotelbooking.entity.User;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.mapper.BookingMapper;
import com.hotelbooking.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final PromotionRepository promotionRepository;
    private final BookingMapper bookingMapper;

    public AdminService(
        HotelRepository hotelRepository,
        RoomRepository roomRepository,
        UserRepository userRepository,
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository,
        PromotionRepository promotionRepository,
        BookingMapper bookingMapper
    ) {
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.promotionRepository = promotionRepository;
        this.bookingMapper = bookingMapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalHotels", hotelRepository.count());
        stats.put("totalRooms", roomRepository.count());
        stats.put("totalCustomers", userRepository.countByRole(Role.CUSTOMER));
        stats.put("totalBookings", bookingRepository.count());
        stats.put("confirmedBookings", bookingRepository.countByStatus(BookingStatus.CONFIRMED));
        stats.put("pendingBookings", bookingRepository.countByStatus(BookingStatus.PENDING_PAYMENT));
        stats.put("cancelledBookings", bookingRepository.countByStatus(BookingStatus.CANCELLED));
        BigDecimal revenue = bookingRepository.sumConfirmedRevenue();
        stats.put("totalRevenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("totalPromotions", promotionRepository.count());
        return stats;
    }

    @Transactional(readOnly = true)
    public Page<BookingResponse> getAllBookings(Pageable pageable) {
        return bookingRepository.findAllByOrderByBookingDateDesc(pageable)
            .map(b -> {
                List<Payment> payments = paymentRepository.findByBookingIdOrderByPaymentDateDesc(b.getId());
                return bookingMapper.toBookingResponse(b, payments.isEmpty() ? null : payments.get(0));
            });
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long bookingId, BookingStatus status) {
        Booking booking = bookingRepository.findByIdForUpdate(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        booking.setStatus(status);
        Booking saved = bookingRepository.save(booking);
        List<Payment> payments = paymentRepository.findByBookingIdOrderByPaymentDateDesc(saved.getId());
        return bookingMapper.toBookingResponse(saved, payments.isEmpty() ? null : payments.get(0));
    }

    @Transactional(readOnly = true)
    public Page<AuthResponse> getAllCustomers(Pageable pageable) {
        return userRepository.findByRole(Role.CUSTOMER, pageable)
            .map(this::toCustomerSummary);
    }

    @Transactional
    public AuthResponse toggleCustomerActive(Long customerId, boolean active) {
        User user = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));
        user.setActive(active);
        return toCustomerSummary(userRepository.save(user));
    }

    private AuthResponse toCustomerSummary(User u) {
        return new AuthResponse(
            null,
            u.getId(),
            u.getFullName(),
            u.getEmail(),
            u.getPhone(),
            u.getRole(),
            u.isActive(),
            u.getCreatedAt()
        );
    }
}

package com.hotelbooking.service;

import com.hotelbooking.dto.request.PaymentRequest;
import com.hotelbooking.dto.response.PaymentResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.BookingRoom;
import com.hotelbooking.entity.Payment;
import com.hotelbooking.entity.User;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.PaymentStatus;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.exception.UnauthorizedException;
import com.hotelbooking.mapper.BookingMapper;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.PaymentRepository;
import com.hotelbooking.repository.PromotionRepository;
import com.hotelbooking.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PromotionRepository promotionRepository;
    private final EmailService emailService;
    private final BookingMapper bookingMapper;

    public PaymentService(
        PaymentRepository paymentRepository,
        BookingRepository bookingRepository,
        UserRepository userRepository,
        PromotionRepository promotionRepository,
        EmailService emailService,
        BookingMapper bookingMapper
    ) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.promotionRepository = promotionRepository;
        this.emailService = emailService;
        this.bookingMapper = bookingMapper;
    }

    @Transactional
    public PaymentResponse processSimulatedPayment(String customerEmail, PaymentRequest request) {
        User caller = userRepository.findByEmailIgnoreCase(customerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated customer not found."));

        Booking booking = bookingRepository.findByIdForUpdate(request.getBookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

        if (!booking.getCustomer().getId().equals(caller.getId())) {
            throw new UnauthorizedException("You can only complete payment for your own bookings.");
        }

        if (paymentRepository.existsByBookingIdAndStatus(booking.getId(), PaymentStatus.SUCCESS)
            || booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new BookingException("Payment has already been completed for this booking.");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.EXPIRED) {
            throw new BookingException("Cannot process payment for a cancelled or expired booking.");
        }

        OffsetDateTime now = OffsetDateTime.now();
        if (booking.getHoldExpiresAt() != null && booking.getHoldExpiresAt().isBefore(now)) {
            booking.setStatus(BookingStatus.EXPIRED);
            bookingRepository.save(booking);
            throw new BookingException("Reservation hold has expired. Please create a new booking.");
        }

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setTransactionReference("SIM-TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setAmount(booking.getFinalAmount());
        payment.setSimulatedLast4(request.getSimulatedLast4());
        payment.setPaymentDate(now);

        if (!request.isSimulateSuccess()) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason(
                request.getFailureReason() != null && !request.getFailureReason().isBlank()
                    ? request.getFailureReason().trim()
                    : "Simulated payment authorization declined."
            );
            booking.setStatus(BookingStatus.FAILED);
            bookingRepository.save(booking);
            Payment savedFailed = paymentRepository.save(payment);
            return bookingMapper.toPaymentResponse(savedFailed);
        }

        // Recheck that no other confirmed booking overlaps any room in this booking before confirming
        for (BookingRoom br : booking.getBookingRooms()) {
            boolean conflict = bookingRepository.findById(booking.getId()).isPresent()
                && bookingRepository.existsOverlappingReservationExcludingBooking(
                    br.getRoom().getId(), booking.getCheckInDate(), booking.getCheckOutDate(), booking.getId(), now
                );
            if (conflict) {
                throw new BookingException("Room #" + br.getRoom().getRoomNumber() + " was reserved by another guest before payment completed.");
            }
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setHoldExpiresAt(null);

        if (booking.getPromotionCode() != null && !booking.getPromotionCode().isBlank()) {
            promotionRepository.findByCodeIgnoreCase(booking.getPromotionCode()).ifPresent(promo -> {
                promo.setUsedCount(promo.getUsedCount() + 1);
                promotionRepository.save(promo);
            });
        }

        bookingRepository.save(booking);
        Payment saved = paymentRepository.save(payment);

        emailService.sendBookingConfirmation(booking);
        return bookingMapper.toPaymentResponse(saved);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id, String callerEmail) {
        User caller = userRepository.findByEmailIgnoreCase(callerEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Payment payment = paymentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));
        if (!payment.getBooking().getCustomer().getId().equals(caller.getId())
            && caller.getRole() != com.hotelbooking.enums.Role.ADMIN) {
            throw new UnauthorizedException("You are not authorized to view this payment.");
        }
        return bookingMapper.toPaymentResponse(payment);
    }
}

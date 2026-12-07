package com.hotelbooking.service;

import com.hotelbooking.dto.request.PaymentRequest;
import com.hotelbooking.dto.response.PaymentResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.Payment;
import com.hotelbooking.entity.User;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.PaymentMethod;
import com.hotelbooking.enums.PaymentStatus;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.mapper.BookingMapper;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.PaymentRepository;
import com.hotelbooking.repository.PromotionRepository;
import com.hotelbooking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private UserRepository userRepository;
    @Mock private PromotionRepository promotionRepository;
    @Mock private EmailService emailService;
    @Spy private BookingMapper bookingMapper = new BookingMapper();

    @InjectMocks
    private PaymentService paymentService;

    private User customer;
    private Booking booking;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(10L);
        customer.setEmail("guest@example.com");
        customer.setRole(Role.CUSTOMER);

        booking = new Booking();
        booking.setId(55L);
        booking.setBookingReference("AUR-TEST1234");
        booking.setCustomer(customer);
        booking.setCheckInDate(LocalDate.now().plusDays(3));
        booking.setCheckOutDate(LocalDate.now().plusDays(5));
        booking.setFinalAmount(new BigDecimal("448.00"));
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setHoldExpiresAt(OffsetDateTime.now().plusMinutes(10));
    }

    @Test
    void processSimulatedPayment_Success_ConfirmsBookingAndSendsEmail() {
        PaymentRequest request = new PaymentRequest();
        request.setBookingId(55L);
        request.setPaymentMethod(PaymentMethod.CREDIT_CARD);
        request.setSimulatedLast4("4242");
        request.setSimulateSuccess(true);

        when(userRepository.findByEmailIgnoreCase("guest@example.com")).thenReturn(Optional.of(customer));
        when(bookingRepository.findByIdForUpdate(55L)).thenReturn(Optional.of(booking));
        when(paymentRepository.existsByBookingIdAndStatus(55L, PaymentStatus.SUCCESS)).thenReturn(false);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> {
            Payment p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        PaymentResponse response = paymentService.processSimulatedPayment("guest@example.com", request);

        assertEquals(PaymentStatus.SUCCESS, response.getStatus());
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus());
        verify(emailService).sendBookingConfirmation(booking);
    }

    @Test
    void processSimulatedPayment_DuplicateAttempt_ThrowsBookingException() {
        PaymentRequest request = new PaymentRequest();
        request.setBookingId(55L);
        request.setPaymentMethod(PaymentMethod.UPI);
        request.setSimulateSuccess(true);

        when(userRepository.findByEmailIgnoreCase("guest@example.com")).thenReturn(Optional.of(customer));
        when(bookingRepository.findByIdForUpdate(55L)).thenReturn(Optional.of(booking));
        when(paymentRepository.existsByBookingIdAndStatus(55L, PaymentStatus.SUCCESS)).thenReturn(true);

        assertThrows(BookingException.class,
            () -> paymentService.processSimulatedPayment("guest@example.com", request));
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void processSimulatedPayment_SimulatedDecline_MarksFailed() {
        PaymentRequest request = new PaymentRequest();
        request.setBookingId(55L);
        request.setPaymentMethod(PaymentMethod.DEBIT_CARD);
        request.setSimulateSuccess(false);
        request.setFailureReason("Insufficient simulated balance");

        when(userRepository.findByEmailIgnoreCase("guest@example.com")).thenReturn(Optional.of(customer));
        when(bookingRepository.findByIdForUpdate(55L)).thenReturn(Optional.of(booking));
        when(paymentRepository.existsByBookingIdAndStatus(55L, PaymentStatus.SUCCESS)).thenReturn(false);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.processSimulatedPayment("guest@example.com", request);

        assertEquals(PaymentStatus.FAILED, response.getStatus());
        assertEquals(BookingStatus.FAILED, booking.getStatus());
        verify(emailService, never()).sendBookingConfirmation(any());
    }
}

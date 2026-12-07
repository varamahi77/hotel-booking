package com.hotelbooking.repository;

import com.hotelbooking.entity.Payment;
import com.hotelbooking.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBookingIdOrderByPaymentDateDesc(Long bookingId);
    Optional<Payment> findByTransactionReference(String transactionReference);
    boolean existsByBookingIdAndStatus(Long bookingId, PaymentStatus status);
}

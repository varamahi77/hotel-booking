package com.hotelbooking.controller;

import com.hotelbooking.dto.request.PaymentRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.PaymentResponse;
import com.hotelbooking.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PaymentResponse>> processPayment(
        Authentication authentication,
        @Valid @RequestBody PaymentRequest request
    ) {
        PaymentResponse payment = paymentService.processSimulatedPayment(authentication.getName(), request);
        String msg = payment.getStatus().name().equals("SUCCESS")
            ? "Simulated payment confirmed and booking finalized."
            : "Simulated payment failed.";
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(msg, payment));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentById(
        @PathVariable Long id,
        Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getPaymentById(id, authentication.getName())));
    }
}

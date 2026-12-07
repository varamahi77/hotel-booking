package com.hotelbooking.dto.request;

import com.hotelbooking.enums.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class PaymentRequest {

    @NotNull(message = "Booking ID is required")
    private Long bookingId;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    @Pattern(regexp = "^[0-9]{4}$", message = "Simulated display suffix must be 4 digits")
    private String simulatedLast4;

    private boolean simulateSuccess = true;
    private String failureReason;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getSimulatedLast4() { return simulatedLast4; }
    public void setSimulatedLast4(String simulatedLast4) { this.simulatedLast4 = simulatedLast4; }

    public boolean isSimulateSuccess() { return simulateSuccess; }
    public void setSimulateSuccess(boolean simulateSuccess) { this.simulateSuccess = simulateSuccess; }

    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }
}

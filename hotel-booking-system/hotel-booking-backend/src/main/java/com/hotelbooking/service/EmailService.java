package com.hotelbooking.service;

import com.hotelbooking.entity.Booking;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String mailHost;
    private final String mailFrom;

    public EmailService(
        @Autowired(required = false) JavaMailSender mailSender,
        @Value("${spring.mail.host:}") String mailHost,
        @Value("${app.mail.from:noreply@aureliastay.local}") String mailFrom
    ) {
        this.mailSender = mailSender;
        this.mailHost = mailHost;
        this.mailFrom = mailFrom;
    }

    public record EmailDeliveryResult(boolean sent, String detail) {}

    public EmailDeliveryResult sendBookingConfirmation(Booking booking) {
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            String notice = "SMTP email delivery is not configured (MAIL_HOST is unset). Confirmation email was not dispatched.";
            log.info(notice);
            return new EmailDeliveryResult(false, notice);
        }

        try {
            String roomSummary = booking.getBookingRooms().stream()
                .map(br -> br.getRoom().getCategory().getName() + " (#" + br.getRoom().getRoomNumber() + ")")
                .collect(Collectors.joining(", "));

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(booking.getCustomer().getEmail());
            message.setSubject("Booking Confirmed — " + booking.getBookingReference() + " | " + booking.getHotel().getName());
            message.setText(
                "Dear " + booking.getCustomer().getFullName() + ",\n\n" +
                "Your reservation has been confirmed.\n\n" +
                "Hotel: " + booking.getHotel().getName() + "\n" +
                "Booking Reference: " + booking.getBookingReference() + "\n" +
                "Rooms: " + roomSummary + "\n" +
                "Check-in: " + booking.getCheckInDate() + "\n" +
                "Check-out: " + booking.getCheckOutDate() + "\n" +
                "Guests: " + booking.getGuests() + "\n" +
                "Total Paid: $" + booking.getFinalAmount() + "\n" +
                "Status: " + booking.getStatus() + "\n\n" +
                "Thank you for choosing Aurelia Stay."
            );

            mailSender.send(message);
            return new EmailDeliveryResult(true, "Confirmation email sent to " + booking.getCustomer().getEmail());
        } catch (Exception ex) {
            log.warn("Failed to send confirmation email for booking {}: {}", booking.getBookingReference(), ex.getMessage());
            return new EmailDeliveryResult(false, "SMTP delivery failed: " + ex.getMessage());
        }
    }
}

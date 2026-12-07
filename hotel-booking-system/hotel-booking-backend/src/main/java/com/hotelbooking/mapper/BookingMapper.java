package com.hotelbooking.mapper;

import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.dto.response.PaymentResponse;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.Payment;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class BookingMapper {

    public BookingResponse toBookingResponse(Booking booking, Payment latestPayment) {
        BookingResponse response = new BookingResponse();
        response.setId(booking.getId());
        response.setBookingReference(booking.getBookingReference());
        response.setCustomerId(booking.getCustomer().getId());
        response.setCustomerName(booking.getCustomer().getFullName());
        response.setCustomerEmail(booking.getCustomer().getEmail());
        response.setHotelId(booking.getHotel().getId());
        response.setHotelName(booking.getHotel().getName());
        response.setHotelLocation(booking.getHotel().getCity() + ", " + booking.getHotel().getCountry());
        response.setCheckInDate(booking.getCheckInDate());
        response.setCheckOutDate(booking.getCheckOutDate());
        response.setGuests(booking.getGuests());
        response.setNights(booking.getNights());
        response.setSubtotal(booking.getSubtotal());
        response.setTaxes(booking.getTaxes());
        response.setDiscountAmount(booking.getDiscountAmount());
        response.setFinalAmount(booking.getFinalAmount());
        response.setPromotionCode(booking.getPromotionCode());
        response.setSpecialRequests(booking.getSpecialRequests());
        response.setStatus(booking.getStatus());
        response.setHoldExpiresAt(booking.getHoldExpiresAt());
        response.setBookingDate(booking.getBookingDate());

        List<BookingResponse.BookedRoomItem> rooms = booking.getBookingRooms().stream()
            .map(br -> new BookingResponse.BookedRoomItem(
                br.getRoom().getId(),
                br.getRoom().getRoomNumber(),
                br.getRoom().getCategory().getName(),
                br.getPricePerNight()
            ))
            .toList();
        response.setRooms(rooms);

        if (latestPayment != null) {
            response.setLatestPayment(toPaymentResponse(latestPayment));
        }

        return response;
    }

    public PaymentResponse toPaymentResponse(Payment payment) {
        PaymentResponse response = new PaymentResponse();
        response.setId(payment.getId());
        response.setBookingId(payment.getBooking().getId());
        response.setBookingReference(payment.getBooking().getBookingReference());
        response.setTransactionReference(payment.getTransactionReference());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setAmount(payment.getAmount());
        response.setStatus(payment.getStatus());
        response.setSimulatedLast4(payment.getSimulatedLast4());
        response.setFailureReason(payment.getFailureReason());
        response.setPaymentDate(payment.getPaymentDate());
        response.setSimulated(true);
        return response;
    }
}

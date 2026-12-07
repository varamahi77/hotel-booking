package com.hotelbooking.controller;

import com.hotelbooking.dto.request.BookingRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
        Authentication authentication,
        @Valid @RequestBody BookingRequest request
    ) {
        BookingResponse booking = bookingService.createBooking(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Reservation hold created. Proceed to payment.", booking));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getMyBookings(
        Authentication authentication,
        @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getMyBookings(authentication.getName(), pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
        @PathVariable Long id,
        Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.ok(bookingService.getBookingById(id, authentication.getName())));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
        @PathVariable Long id,
        Authentication authentication
    ) {
        BookingResponse cancelled = bookingService.cancelBooking(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled.", cancelled));
    }
}

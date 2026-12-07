package com.hotelbooking.controller;

import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDashboardStats()));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getAllBookings(
        @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllBookings(pageable)));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<ApiResponse<BookingResponse>> updateBookingStatus(
        @PathVariable Long id,
        @RequestBody Map<String, String> payload
    ) {
        BookingStatus status = BookingStatus.valueOf(payload.get("status").toUpperCase());
        BookingResponse updated = adminService.updateBookingStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Booking status updated.", updated));
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<Page<AuthResponse>>> getCustomers(
        @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllCustomers(pageable)));
    }

    @PutMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse<AuthResponse>> toggleCustomerActive(
        @PathVariable Long id,
        @RequestBody Map<String, Boolean> payload
    ) {
        boolean active = Boolean.TRUE.equals(payload.get("active"));
        AuthResponse updated = adminService.toggleCustomerActive(id, active);
        return ResponseEntity.ok(ApiResponse.ok("Customer status updated.", updated));
    }
}

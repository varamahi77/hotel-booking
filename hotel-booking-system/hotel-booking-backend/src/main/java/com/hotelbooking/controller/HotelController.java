package com.hotelbooking.controller;

import com.hotelbooking.dto.request.HotelRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.HotelResponse;
import com.hotelbooking.service.HotelService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hotels")
public class HotelController {

    private final HotelService hotelService;

    public HotelController(HotelService hotelService) {
        this.hotelService = hotelService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<HotelResponse>>> getActiveHotels(
        @PageableDefault(size = 12, sort = "name") Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(hotelService.getActiveHotels(pageable)));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<HotelResponse>>> getAllHotelsAdmin(
        @PageableDefault(size = 20, sort = "createdAt") Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(hotelService.getAllHotelsForAdmin(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HotelResponse>> getHotelById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(hotelService.getHotelById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<HotelResponse>> createHotel(@Valid @RequestBody HotelRequest request) {
        HotelResponse created = hotelService.createHotel(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Hotel created successfully.", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<HotelResponse>> updateHotel(
        @PathVariable Long id,
        @Valid @RequestBody HotelRequest request
    ) {
        HotelResponse updated = hotelService.updateHotel(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Hotel updated successfully.", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteHotel(@PathVariable Long id) {
        hotelService.deleteHotel(id);
        return ResponseEntity.ok(ApiResponse.ok("Hotel deleted successfully.", null));
    }
}

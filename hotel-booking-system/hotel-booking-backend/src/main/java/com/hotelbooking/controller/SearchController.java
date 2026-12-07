package com.hotelbooking.controller;

import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.HotelResponse;
import com.hotelbooking.dto.response.RoomResponse;
import com.hotelbooking.service.SearchService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping("/hotels")
    public ResponseEntity<ApiResponse<Page<HotelResponse>>> searchHotels(
        @RequestParam(required = false) String location,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate,
        @RequestParam(required = false) Integer guests,
        @RequestParam(required = false) BigDecimal minPrice,
        @RequestParam(required = false) BigDecimal maxPrice,
        @RequestParam(required = false) List<Long> amenityIds,
        @RequestParam(required = false) Integer minRating,
        @PageableDefault(size = 12) Pageable pageable
    ) {
        Page<HotelResponse> results = searchService.searchHotels(
            location, checkInDate, checkOutDate, guests, minPrice, maxPrice, amenityIds, minRating, pageable
        );
        return ResponseEntity.ok(ApiResponse.ok(results));
    }

    @GetMapping("/availability")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> checkAvailability(
        @RequestParam Long hotelId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkInDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOutDate,
        @RequestParam(required = false) Integer guests
    ) {
        List<RoomResponse> rooms = searchService.checkHotelAvailability(hotelId, checkInDate, checkOutDate, guests);
        return ResponseEntity.ok(ApiResponse.ok(rooms));
    }
}

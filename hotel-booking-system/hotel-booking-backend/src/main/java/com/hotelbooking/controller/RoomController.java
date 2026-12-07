package com.hotelbooking.controller;

import com.hotelbooking.dto.request.RoomRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.RoomResponse;
import com.hotelbooking.entity.RoomCategory;
import com.hotelbooking.service.RoomService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<RoomResponse>>> getRooms(
        @RequestParam(required = false) Long hotelId,
        @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(roomService.getAllRooms(hotelId, pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(roomService.getRoomById(id)));
    }

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<ApiResponse<List<RoomResponse>>> getRoomsByHotel(
        @PathVariable Long hotelId,
        @RequestParam(defaultValue = "true") boolean onlyActive
    ) {
        return ResponseEntity.ok(ApiResponse.ok(roomService.getRoomsByHotel(hotelId, onlyActive)));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<RoomCategory>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(roomService.getAllCategories()));
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoomCategory>> createCategory(@RequestBody Map<String, String> payload) {
        RoomCategory category = roomService.createCategory(payload.get("name"), payload.get("description"));
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Room category created.", category));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(@Valid @RequestBody RoomRequest request) {
        RoomResponse created = roomService.createRoom(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Room created successfully.", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RoomResponse>> updateRoom(
        @PathVariable Long id,
        @Valid @RequestBody RoomRequest request
    ) {
        RoomResponse updated = roomService.updateRoom(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Room updated successfully.", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok(ApiResponse.ok("Room deleted successfully.", null));
    }
}

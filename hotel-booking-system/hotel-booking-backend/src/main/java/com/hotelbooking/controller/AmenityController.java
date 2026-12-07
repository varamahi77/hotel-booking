package com.hotelbooking.controller;

import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.entity.Amenity;
import com.hotelbooking.service.AmenityService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/amenities")
public class AmenityController {

    private final AmenityService amenityService;

    public AmenityController(AmenityService amenityService) {
        this.amenityService = amenityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Amenity>>> getAllAmenities() {
        return ResponseEntity.ok(ApiResponse.ok(amenityService.getAllAmenities()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Amenity>> createAmenity(@RequestBody Map<String, String> payload) {
        Amenity created = amenityService.createAmenity(
            payload.get("name"),
            payload.get("description"),
            payload.get("iconName")
        );
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Amenity created.", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Amenity>> updateAmenity(
        @PathVariable Long id,
        @RequestBody Map<String, String> payload
    ) {
        Amenity updated = amenityService.updateAmenity(
            id,
            payload.get("name"),
            payload.get("description"),
            payload.get("iconName")
        );
        return ResponseEntity.ok(ApiResponse.ok("Amenity updated.", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAmenity(@PathVariable Long id) {
        amenityService.deleteAmenity(id);
        return ResponseEntity.ok(ApiResponse.ok("Amenity deleted.", null));
    }
}

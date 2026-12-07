package com.hotelbooking.service;

import com.hotelbooking.entity.Amenity;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.repository.AmenityRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AmenityService {

    private final AmenityRepository amenityRepository;

    public AmenityService(AmenityRepository amenityRepository) {
        this.amenityRepository = amenityRepository;
    }

    public List<Amenity> getAllAmenities() {
        return amenityRepository.findAll(Sort.by(Sort.Direction.ASC, "name"));
    }

    @Transactional
    public Amenity createAmenity(String name, String description, String iconName) {
        if (name == null || name.isBlank()) {
            throw new BookingException("Amenity name is required.");
        }
        if (amenityRepository.existsByNameIgnoreCase(name.trim())) {
            throw new BookingException("An amenity with this name already exists.");
        }
        Amenity amenity = new Amenity();
        amenity.setName(name.trim());
        amenity.setDescription(description != null ? description.trim() : null);
        amenity.setIconName(iconName != null ? iconName.trim() : "sparkles");
        return amenityRepository.save(amenity);
    }

    @Transactional
    public Amenity updateAmenity(Long id, String name, String description, String iconName) {
        Amenity amenity = amenityRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Amenity not found with id: " + id));
        if (name != null && !name.isBlank()) {
            amenityRepository.findByNameIgnoreCase(name.trim())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BookingException("Another amenity already uses this name.");
                });
            amenity.setName(name.trim());
        }
        if (description != null) {
            amenity.setDescription(description.trim());
        }
        if (iconName != null && !iconName.isBlank()) {
            amenity.setIconName(iconName.trim());
        }
        return amenityRepository.save(amenity);
    }

    @Transactional
    public void deleteAmenity(Long id) {
        Amenity amenity = amenityRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Amenity not found with id: " + id));
        amenityRepository.delete(amenity);
    }
}

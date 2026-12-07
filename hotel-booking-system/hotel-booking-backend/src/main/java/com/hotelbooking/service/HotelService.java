package com.hotelbooking.service;

import com.hotelbooking.dto.request.HotelRequest;
import com.hotelbooking.dto.response.HotelResponse;
import com.hotelbooking.entity.Amenity;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.mapper.HotelMapper;
import com.hotelbooking.repository.AmenityRepository;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.HotelRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class HotelService {

    private final HotelRepository hotelRepository;
    private final AmenityRepository amenityRepository;
    private final BookingRepository bookingRepository;
    private final HotelMapper hotelMapper;

    public HotelService(
        HotelRepository hotelRepository,
        AmenityRepository amenityRepository,
        BookingRepository bookingRepository,
        HotelMapper hotelMapper
    ) {
        this.hotelRepository = hotelRepository;
        this.amenityRepository = amenityRepository;
        this.bookingRepository = bookingRepository;
        this.hotelMapper = hotelMapper;
    }

    @Transactional(readOnly = true)
    public Page<HotelResponse> getActiveHotels(Pageable pageable) {
        return hotelRepository.findByActiveTrue(pageable).map(hotelMapper::toHotelResponse);
    }

    @Transactional(readOnly = true)
    public Page<HotelResponse> getAllHotelsForAdmin(Pageable pageable) {
        return hotelRepository.findAll(pageable).map(hotelMapper::toHotelResponse);
    }

    @Transactional(readOnly = true)
    public HotelResponse getHotelById(Long id) {
        Hotel hotel = hotelRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + id));
        return hotelMapper.toHotelResponse(hotel);
    }

    @Transactional
    public HotelResponse createHotel(HotelRequest request) {
        Hotel hotel = new Hotel();
        applyHotelFields(hotel, request);
        Hotel saved = hotelRepository.save(hotel);
        return hotelMapper.toHotelResponse(saved);
    }

    @Transactional
    public HotelResponse updateHotel(Long id, HotelRequest request) {
        Hotel hotel = hotelRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + id));
        applyHotelFields(hotel, request);
        Hotel saved = hotelRepository.save(hotel);
        return hotelMapper.toHotelResponse(saved);
    }

    @Transactional
    public void deleteHotel(Long id) {
        Hotel hotel = hotelRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + id));
        boolean hasActiveBookings = bookingRepository.existsByHotelIdAndStatusIn(
            id, List.of(BookingStatus.CONFIRMED, BookingStatus.PENDING_PAYMENT)
        );
        if (hasActiveBookings) {
            throw new BookingException("Cannot delete hotel with confirmed or pending bookings. Deactivate it instead.");
        }
        hotelRepository.delete(hotel);
    }

    private void applyHotelFields(Hotel hotel, HotelRequest request) {
        hotel.setName(request.getName().trim());
        hotel.setDescription(request.getDescription().trim());
        hotel.setLocation(request.getLocation().trim());
        hotel.setAddress(request.getAddress().trim());
        hotel.setCity(request.getCity().trim());
        hotel.setState(request.getState().trim());
        hotel.setCountry(request.getCountry().trim());
        hotel.setPostalCode(request.getPostalCode().trim());
        hotel.setContactNumber(request.getContactNumber().trim());
        hotel.setEmail(request.getEmail().trim());
        hotel.setStarRating(request.getStarRating());
        if (request.getCheckInTime() != null) {
            hotel.setCheckInTime(request.getCheckInTime());
        }
        if (request.getCheckOutTime() != null) {
            hotel.setCheckOutTime(request.getCheckOutTime());
        }
        hotel.setActive(request.isActive());

        List<Hotel.HotelImage> images = new ArrayList<>();
        if (request.getImageUrls() != null) {
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                String url = request.getImageUrls().get(i);
                if (url != null && !url.isBlank()) {
                    images.add(new Hotel.HotelImage(url.trim(), i == 0, i));
                }
            }
        }
        hotel.setImages(images);

        Set<Amenity> amenities = new HashSet<>();
        if (request.getAmenityIds() != null && !request.getAmenityIds().isEmpty()) {
            amenities.addAll(amenityRepository.findAllById(request.getAmenityIds()));
        }
        hotel.setAmenities(amenities);
    }
}

package com.hotelbooking.service;

import com.hotelbooking.dto.response.HotelResponse;
import com.hotelbooking.dto.response.RoomResponse;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.mapper.HotelMapper;
import com.hotelbooking.repository.HotelRepository;
import com.hotelbooking.repository.RoomRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SearchService {

    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final HotelMapper hotelMapper;

    public SearchService(HotelRepository hotelRepository, RoomRepository roomRepository, HotelMapper hotelMapper) {
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.hotelMapper = hotelMapper;
    }

    @Transactional(readOnly = true)
    public Page<HotelResponse> searchHotels(
        String location,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer guests,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        List<Long> amenityIds,
        Integer minRating,
        Pageable pageable
    ) {
        validateDateRangeIfPresent(checkInDate, checkOutDate);

        String normalizedLocation = (location != null && !location.isBlank()) ? location.trim() : null;
        List<Hotel> candidates = hotelRepository.searchActiveHotels(normalizedLocation, minRating, Pageable.unpaged()).getContent();
        OffsetDateTime now = OffsetDateTime.now();

        List<HotelResponse> filtered = candidates.stream()
            .filter(hotel -> matchesAmenities(hotel, amenityIds))
            .map(hotel -> buildFilteredHotelResponse(hotel, checkInDate, checkOutDate, guests, minPrice, maxPrice, now))
            .filter(response -> response != null)
            .toList();

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), filtered.size());
        List<HotelResponse> pageContent = start >= filtered.size() ? List.of() : filtered.subList(start, end);
        return new PageImpl<>(pageContent, pageable, filtered.size());
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> checkHotelAvailability(Long hotelId, LocalDate checkInDate, LocalDate checkOutDate, Integer guests) {
        validateDateRangeRequired(checkInDate, checkOutDate);
        Hotel hotel = hotelRepository.findById(hotelId)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + hotelId));
        if (!hotel.isActive()) {
            throw new BookingException("This hotel is currently unavailable for booking.");
        }

        OffsetDateTime now = OffsetDateTime.now();
        List<Room> availableRooms = roomRepository.findAvailableRoomsForHotel(hotelId, checkInDate, checkOutDate, guests, now);
        Set<Long> availableIds = availableRooms.stream().map(Room::getId).collect(Collectors.toSet());

        return roomRepository.findByHotelIdAndActiveTrue(hotelId).stream()
            .filter(room -> guests == null || room.getMaxGuests() >= guests)
            .map(room -> hotelMapper.toRoomResponse(room, availableIds.contains(room.getId())))
            .toList();
    }

    public void validateDateRangeIfPresent(LocalDate checkInDate, LocalDate checkOutDate) {
        if (checkInDate != null || checkOutDate != null) {
            validateDateRangeRequired(checkInDate, checkOutDate);
        }
    }

    public void validateDateRangeRequired(LocalDate checkInDate, LocalDate checkOutDate) {
        if (checkInDate == null || checkOutDate == null) {
            throw new BookingException("Both check-in and check-out dates are required.");
        }
        if (checkInDate.isBefore(LocalDate.now())) {
            throw new BookingException("Check-in date cannot be in the past.");
        }
        if (!checkOutDate.isAfter(checkInDate)) {
            throw new BookingException("Check-out date must be after check-in date.");
        }
    }

    private boolean matchesAmenities(Hotel hotel, List<Long> amenityIds) {
        if (amenityIds == null || amenityIds.isEmpty()) {
            return true;
        }
        Set<Long> hotelAmenityIds = hotel.getAmenities().stream()
            .map(a -> a.getId())
            .collect(Collectors.toSet());
        return hotelAmenityIds.containsAll(amenityIds);
    }

    private HotelResponse buildFilteredHotelResponse(
        Hotel hotel,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer guests,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        OffsetDateTime now
    ) {
        List<Room> matchingRooms;
        if (checkInDate != null && checkOutDate != null) {
            matchingRooms = roomRepository.findAvailableRoomsForHotel(hotel.getId(), checkInDate, checkOutDate, guests, now);
        } else {
            matchingRooms = hotel.getRooms().stream()
                .filter(Room::isActive)
                .filter(r -> guests == null || r.getMaxGuests() >= guests)
                .toList();
        }

        List<Room> priceFiltered = matchingRooms.stream()
            .filter(r -> minPrice == null || r.getPricePerNight().compareTo(minPrice) >= 0)
            .filter(r -> maxPrice == null || r.getPricePerNight().compareTo(maxPrice) <= 0)
            .toList();

        boolean hasSearchConstraints = (checkInDate != null && checkOutDate != null)
            || guests != null || minPrice != null || maxPrice != null;

        if (hasSearchConstraints && priceFiltered.isEmpty()) {
            return null;
        }

        HotelResponse response = hotelMapper.toHotelResponse(hotel);
        if (!priceFiltered.isEmpty()) {
            response.setStartingPrice(
                priceFiltered.stream().map(Room::getPricePerNight).min(BigDecimal::compareTo).orElse(null)
            );
            response.setAvailableRoomCount(priceFiltered.size());
        }
        return response;
    }
}

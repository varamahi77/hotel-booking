package com.hotelbooking.mapper;

import com.hotelbooking.dto.response.HotelResponse;
import com.hotelbooking.dto.response.RoomResponse;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Component
public class HotelMapper {

    public HotelResponse toHotelResponse(Hotel hotel) {
        HotelResponse response = new HotelResponse();
        response.setId(hotel.getId());
        response.setName(hotel.getName());
        response.setDescription(hotel.getDescription());
        response.setLocation(hotel.getLocation());
        response.setAddress(hotel.getAddress());
        response.setCity(hotel.getCity());
        response.setState(hotel.getState());
        response.setCountry(hotel.getCountry());
        response.setPostalCode(hotel.getPostalCode());
        response.setContactNumber(hotel.getContactNumber());
        response.setEmail(hotel.getEmail());
        response.setStarRating(hotel.getStarRating());
        response.setCheckInTime(hotel.getCheckInTime());
        response.setCheckOutTime(hotel.getCheckOutTime());
        response.setActive(hotel.isActive());
        response.setCreatedAt(hotel.getCreatedAt());

        List<String> imageUrls = hotel.getImages().stream()
            .sorted(Comparator.comparingInt(Hotel.HotelImage::getDisplayOrder))
            .map(Hotel.HotelImage::getImageUrl)
            .toList();
        response.setImageUrls(imageUrls);

        List<HotelResponse.AmenitySummary> amenitySummaries = hotel.getAmenities().stream()
            .sorted(Comparator.comparing(a -> a.getName().toLowerCase()))
            .map(a -> new HotelResponse.AmenitySummary(a.getId(), a.getName(), a.getDescription(), a.getIconName()))
            .toList();
        response.setAmenities(amenitySummaries);

        BigDecimal minPrice = hotel.getRooms().stream()
            .filter(Room::isActive)
            .map(Room::getPricePerNight)
            .min(BigDecimal::compareTo)
            .orElse(null);
        response.setStartingPrice(minPrice);

        int activeRooms = (int) hotel.getRooms().stream().filter(Room::isActive).count();
        response.setAvailableRoomCount(activeRooms);

        return response;
    }

    public RoomResponse toRoomResponse(Room room, boolean availableForDates) {
        RoomResponse response = new RoomResponse();
        response.setId(room.getId());
        response.setHotelId(room.getHotel().getId());
        response.setHotelName(room.getHotel().getName());
        response.setCategoryId(room.getCategory().getId());
        response.setCategoryName(room.getCategory().getName());
        response.setRoomNumber(room.getRoomNumber());
        response.setDescription(room.getDescription());
        response.setPricePerNight(room.getPricePerNight());
        response.setMaxGuests(room.getMaxGuests());
        response.setBedCount(room.getBedCount());
        response.setRoomAmenities(room.getRoomAmenities());
        response.setImageUrl(room.getImageUrl());
        response.setActive(room.isActive());
        response.setAvailableForDates(availableForDates);
        return response;
    }
}

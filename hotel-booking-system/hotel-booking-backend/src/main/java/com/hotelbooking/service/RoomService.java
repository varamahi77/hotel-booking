package com.hotelbooking.service;

import com.hotelbooking.dto.request.RoomRequest;
import com.hotelbooking.dto.response.RoomResponse;
import com.hotelbooking.entity.Hotel;
import com.hotelbooking.entity.Room;
import com.hotelbooking.entity.RoomCategory;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.mapper.HotelMapper;
import com.hotelbooking.repository.BookingRoomRepository;
import com.hotelbooking.repository.HotelRepository;
import com.hotelbooking.repository.RoomCategoryRepository;
import com.hotelbooking.repository.RoomRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomCategoryRepository roomCategoryRepository;
    private final HotelRepository hotelRepository;
    private final BookingRoomRepository bookingRoomRepository;
    private final HotelMapper hotelMapper;

    public RoomService(
        RoomRepository roomRepository,
        RoomCategoryRepository roomCategoryRepository,
        HotelRepository hotelRepository,
        BookingRoomRepository bookingRoomRepository,
        HotelMapper hotelMapper
    ) {
        this.roomRepository = roomRepository;
        this.roomCategoryRepository = roomCategoryRepository;
        this.hotelRepository = hotelRepository;
        this.bookingRoomRepository = bookingRoomRepository;
        this.hotelMapper = hotelMapper;
    }

    @Transactional(readOnly = true)
    public Page<RoomResponse> getAllRooms(Long hotelId, Pageable pageable) {
        if (hotelId != null) {
            List<Room> rooms = roomRepository.findByHotelId(hotelId);
            List<RoomResponse> mapped = rooms.stream()
                .map(r -> hotelMapper.toRoomResponse(r, r.isActive()))
                .toList();
            return new org.springframework.data.domain.PageImpl<>(mapped, pageable, mapped.size());
        }
        return roomRepository.findAll(pageable).map(r -> hotelMapper.toRoomResponse(r, r.isActive()));
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getRoomsByHotel(Long hotelId, boolean onlyActive) {
        List<Room> rooms = onlyActive
            ? roomRepository.findByHotelIdAndActiveTrue(hotelId)
            : roomRepository.findByHotelId(hotelId);
        return rooms.stream().map(r -> hotelMapper.toRoomResponse(r, r.isActive())).toList();
    }

    @Transactional(readOnly = true)
    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        return hotelMapper.toRoomResponse(room, room.isActive());
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        Hotel hotel = hotelRepository.findById(request.getHotelId())
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + request.getHotelId()));
        RoomCategory category = roomCategoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Room category not found with id: " + request.getCategoryId()));

        if (roomRepository.existsByHotelIdAndRoomNumberIgnoreCase(hotel.getId(), request.getRoomNumber().trim())) {
            throw new BookingException("Room number " + request.getRoomNumber() + " already exists in this hotel.");
        }

        Room room = new Room();
        applyRoomFields(room, hotel, category, request);
        Room saved = roomRepository.save(room);
        return hotelMapper.toRoomResponse(saved, saved.isActive());
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        Hotel hotel = hotelRepository.findById(request.getHotelId())
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with id: " + request.getHotelId()));
        RoomCategory category = roomCategoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Room category not found with id: " + request.getCategoryId()));

        applyRoomFields(room, hotel, category, request);
        Room saved = roomRepository.save(room);
        return hotelMapper.toRoomResponse(saved, saved.isActive());
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        if (bookingRoomRepository.existsByRoomId(id)) {
            throw new BookingException("Cannot delete a room linked to existing bookings. Mark it inactive instead.");
        }
        roomRepository.delete(room);
    }

    public List<RoomCategory> getAllCategories() {
        return roomCategoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"));
    }

    @Transactional
    public RoomCategory createCategory(String name, String description) {
        if (name == null || name.isBlank()) {
            throw new BookingException("Category name is required.");
        }
        if (roomCategoryRepository.existsByNameIgnoreCase(name.trim())) {
            throw new BookingException("Room category already exists.");
        }
        RoomCategory category = new RoomCategory();
        category.setName(name.trim());
        category.setDescription(description != null ? description.trim() : null);
        return roomCategoryRepository.save(category);
    }

    private void applyRoomFields(Room room, Hotel hotel, RoomCategory category, RoomRequest request) {
        room.setHotel(hotel);
        room.setCategory(category);
        room.setRoomNumber(request.getRoomNumber().trim());
        room.setDescription(request.getDescription().trim());
        room.setPricePerNight(request.getPricePerNight());
        room.setMaxGuests(request.getMaxGuests());
        room.setBedCount(request.getBedCount());
        room.setRoomAmenities(request.getRoomAmenities() != null ? request.getRoomAmenities().trim() : null);
        room.setImageUrl(request.getImageUrl() != null ? request.getImageUrl().trim() : null);
        room.setActive(request.isActive());
    }
}

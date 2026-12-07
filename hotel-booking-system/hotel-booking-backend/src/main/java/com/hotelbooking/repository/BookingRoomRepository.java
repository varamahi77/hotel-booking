package com.hotelbooking.repository;

import com.hotelbooking.entity.BookingRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRoomRepository extends JpaRepository<BookingRoom, Long> {
    List<BookingRoom> findByBookingId(Long bookingId);
    boolean existsByRoomId(Long roomId);
}

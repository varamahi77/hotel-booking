package com.hotelbooking.repository;

import com.hotelbooking.entity.Room;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByHotelIdAndActiveTrue(Long hotelId);
    List<Room> findByHotelId(Long hotelId);
    Page<Room> findAll(Pageable pageable);
    boolean existsByHotelIdAndRoomNumberIgnoreCase(Long hotelId, String roomNumber);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT r FROM Room r
        WHERE r.hotel.id = :hotelId
          AND r.active = true
          AND (:guests IS NULL OR r.maxGuests >= :guests)
          AND NOT EXISTS (
              SELECT 1 FROM BookingRoom br
              JOIN br.booking b
              WHERE br.room.id = r.id
                AND b.checkInDate < :checkOutDate
                AND b.checkOutDate > :checkInDate
                AND (
                    b.status = com.hotelbooking.enums.BookingStatus.CONFIRMED
                    OR (b.status = com.hotelbooking.enums.BookingStatus.PENDING_PAYMENT
                        AND (b.holdExpiresAt IS NULL OR b.holdExpiresAt > :now))
                )
          )
        ORDER BY r.pricePerNight ASC
        """)
    List<Room> findAvailableRoomsForHotel(
        @Param("hotelId") Long hotelId,
        @Param("checkInDate") LocalDate checkInDate,
        @Param("checkOutDate") LocalDate checkOutDate,
        @Param("guests") Integer guests,
        @Param("now") OffsetDateTime now
    );
}

package com.hotelbooking.repository;

import com.hotelbooking.entity.Booking;
import com.hotelbooking.enums.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingReference(String bookingReference);
    Page<Booking> findByCustomerIdOrderByBookingDateDesc(Long customerId, Pageable pageable);
    Page<Booking> findAllByOrderByBookingDateDesc(Pageable pageable);
    long countByStatus(BookingStatus status);
    boolean existsByHotelIdAndStatusIn(Long hotelId, List<BookingStatus> statuses);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT COUNT(br) > 0 FROM BookingRoom br
        JOIN br.booking b
        WHERE br.room.id = :roomId
          AND b.checkInDate < :requestedCheckOut
          AND b.checkOutDate > :requestedCheckIn
          AND (
              b.status = com.hotelbooking.enums.BookingStatus.CONFIRMED
              OR (b.status = com.hotelbooking.enums.BookingStatus.PENDING_PAYMENT
                  AND (b.holdExpiresAt IS NULL OR b.holdExpiresAt > :now))
          )
        """)
    boolean existsOverlappingReservation(
        @Param("roomId") Long roomId,
        @Param("requestedCheckIn") LocalDate requestedCheckIn,
        @Param("requestedCheckOut") LocalDate requestedCheckOut,
        @Param("now") OffsetDateTime now
    );

    @Query("""
        SELECT COUNT(br) > 0 FROM BookingRoom br
        JOIN br.booking b
        WHERE br.room.id = :roomId
          AND b.id <> :excludeBookingId
          AND b.checkInDate < :requestedCheckOut
          AND b.checkOutDate > :requestedCheckIn
          AND (
              b.status = com.hotelbooking.enums.BookingStatus.CONFIRMED
              OR (b.status = com.hotelbooking.enums.BookingStatus.PENDING_PAYMENT
                  AND (b.holdExpiresAt IS NULL OR b.holdExpiresAt > :now))
          )
        """)
    boolean existsOverlappingReservationExcludingBooking(
        @Param("roomId") Long roomId,
        @Param("requestedCheckIn") LocalDate requestedCheckIn,
        @Param("requestedCheckOut") LocalDate requestedCheckOut,
        @Param("excludeBookingId") Long excludeBookingId,
        @Param("now") OffsetDateTime now
    );

    @Query("SELECT COALESCE(SUM(b.finalAmount), 0) FROM Booking b WHERE b.status = com.hotelbooking.enums.BookingStatus.CONFIRMED")
    BigDecimal sumConfirmedRevenue();
}

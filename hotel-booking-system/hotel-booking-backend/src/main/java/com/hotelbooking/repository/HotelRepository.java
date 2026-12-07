package com.hotelbooking.repository;

import com.hotelbooking.entity.Hotel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HotelRepository extends JpaRepository<Hotel, Long> {

    Page<Hotel> findByActiveTrue(Pageable pageable);

    @Query("""
        SELECT DISTINCT h FROM Hotel h
        WHERE h.active = true
          AND (:location IS NULL OR LOWER(h.location) LIKE LOWER(CONCAT('%', :location, '%'))
               OR LOWER(h.city) LIKE LOWER(CONCAT('%', :location, '%'))
               OR LOWER(h.country) LIKE LOWER(CONCAT('%', :location, '%'))
               OR LOWER(h.name) LIKE LOWER(CONCAT('%', :location, '%')))
          AND (:minRating IS NULL OR h.starRating >= :minRating)
        """)
    Page<Hotel> searchActiveHotels(
        @Param("location") String location,
        @Param("minRating") Integer minRating,
        Pageable pageable
    );
}

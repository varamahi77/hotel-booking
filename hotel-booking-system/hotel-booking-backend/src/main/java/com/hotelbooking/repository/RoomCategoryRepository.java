package com.hotelbooking.repository;

import com.hotelbooking.entity.RoomCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoomCategoryRepository extends JpaRepository<RoomCategory, Long> {
    Optional<RoomCategory> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}

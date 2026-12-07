package com.hotelbooking.repository;

import com.hotelbooking.entity.*;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@ActiveProfiles("test")
class BookingRepositoryTest {

    @Autowired private BookingRepository bookingRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private HotelRepository hotelRepository;
    @Autowired private RoomCategoryRepository roomCategoryRepository;
    @Autowired private RoomRepository roomRepository;

    private Room room;
    private User customer;
    private Hotel hotel;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setFullName("Test Guest");
        customer.setEmail("repo-test@example.com");
        customer.setPasswordHash("hashed");
        customer.setPhone("1234567890");
        customer.setRole(Role.CUSTOMER);
        customer = userRepository.save(customer);

        hotel = new Hotel();
        hotel.setName("Test Hotel");
        hotel.setDescription("Desc");
        hotel.setLocation("Downtown");
        hotel.setAddress("100 Main St");
        hotel.setCity("Austin");
        hotel.setState("TX");
        hotel.setCountry("USA");
        hotel.setPostalCode("78701");
        hotel.setContactNumber("555-0100");
        hotel.setEmail("hotel@example.com");
        hotel.setStarRating(4);
        hotel = hotelRepository.save(hotel);

        RoomCategory cat = new RoomCategory();
        cat.setName("Deluxe");
        cat = roomCategoryRepository.save(cat);

        room = new Room();
        room.setHotel(hotel);
        room.setCategory(cat);
        room.setRoomNumber("101");
        room.setDescription("King Suite");
        room.setPricePerNight(new BigDecimal("200.00"));
        room.setMaxGuests(2);
        room.setBedCount(1);
        room = roomRepository.save(room);
    }

    @Test
    void existsOverlappingReservation_DetectsOverlapAndIgnoresCancelledAndAdjacentDates() {
        LocalDate bookedIn = LocalDate.now().plusDays(10);
        LocalDate bookedOut = LocalDate.now().plusDays(14);

        Booking booking = new Booking();
        booking.setBookingReference("AUR-OVERLAP1");
        booking.setCustomer(customer);
        booking.setHotel(hotel);
        booking.setCheckInDate(bookedIn);
        booking.setCheckOutDate(bookedOut);
        booking.setGuests(2);
        booking.setNights(4);
        booking.setSubtotal(new BigDecimal("800.00"));
        booking.setTaxes(new BigDecimal("96.00"));
        booking.setFinalAmount(new BigDecimal("896.00"));
        booking.setStatus(BookingStatus.CONFIRMED);

        BookingRoom br = new BookingRoom();
        br.setBooking(booking);
        br.setRoom(room);
        br.setPricePerNight(room.getPricePerNight());
        booking.getBookingRooms().add(br);
        bookingRepository.save(booking);

        OffsetDateTime now = OffsetDateTime.now();

        // Overlapping: days 12..16 overlaps 10..14
        assertTrue(bookingRepository.existsOverlappingReservation(
            room.getId(), LocalDate.now().plusDays(12), LocalDate.now().plusDays(16), now));

        // Adjacent checkout == checkin (days 14..17) is allowed
        assertFalse(bookingRepository.existsOverlappingReservation(
            room.getId(), LocalDate.now().plusDays(14), LocalDate.now().plusDays(17), now));

        // Cancelled booking must not block availability
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        assertFalse(bookingRepository.existsOverlappingReservation(
            room.getId(), LocalDate.now().plusDays(12), LocalDate.now().plusDays(16), now));
    }
}

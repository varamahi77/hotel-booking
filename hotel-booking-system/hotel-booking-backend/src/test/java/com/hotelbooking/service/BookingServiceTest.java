package com.hotelbooking.service;

import com.hotelbooking.dto.request.BookingRequest;
import com.hotelbooking.dto.response.BookingResponse;
import com.hotelbooking.entity.*;
import com.hotelbooking.enums.BookingStatus;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.UnauthorizedException;
import com.hotelbooking.mapper.BookingMapper;
import com.hotelbooking.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private HotelRepository hotelRepository;
    @Mock private RoomRepository roomRepository;
    @Mock private UserRepository userRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private PromotionService promotionService;
    @Spy private SearchService searchService = new SearchService(null, null, null);
    @Spy private BookingMapper bookingMapper = new BookingMapper();

    @InjectMocks
    private BookingService bookingService;

    private User customer;
    private Hotel hotel;
    private Room room;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(bookingService, "holdMinutes", 15);
        ReflectionTestUtils.setField(bookingService, "taxRate", new BigDecimal("0.12"));

        customer = new User();
        customer.setId(10L);
        customer.setEmail("guest@example.com");
        customer.setFullName("Arthur Pendelton");
        customer.setRole(Role.CUSTOMER);

        hotel = new Hotel();
        hotel.setId(1L);
        hotel.setName("The Aurelia Courtyard");
        hotel.setCity("Santa Fe");
        hotel.setCountry("USA");
        hotel.setActive(true);

        RoomCategory category = new RoomCategory();
        category.setId(1L);
        category.setName("Deluxe Suite");

        room = new Room();
        room.setId(101L);
        room.setHotel(hotel);
        room.setCategory(category);
        room.setRoomNumber("204");
        room.setPricePerNight(new BigDecimal("250.00"));
        room.setMaxGuests(3);
        room.setActive(true);
    }

    @Test
    void createBooking_Success_CalculatesNightsTaxesAndHold() {
        BookingRequest request = new BookingRequest();
        request.setHotelId(1L);
        request.setRoomIds(List.of(101L));
        request.setCheckInDate(LocalDate.now().plusDays(5));
        request.setCheckOutDate(LocalDate.now().plusDays(8));
        request.setGuests(2);

        when(userRepository.findByEmailIgnoreCase("guest@example.com")).thenReturn(Optional.of(customer));
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(hotel));
        when(roomRepository.findByIdForUpdate(101L)).thenReturn(Optional.of(room));
        when(bookingRepository.existsOverlappingReservation(eq(101L), any(), any(), any())).thenReturn(false);
        when(promotionService.validateAndCalculateDiscount(null, new BigDecimal("750.00")))
            .thenReturn(new PromotionService.DiscountCalculation(null, BigDecimal.ZERO));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(55L);
            return b;
        });

        BookingResponse response = bookingService.createBooking("guest@example.com", request);

        assertEquals(BookingStatus.PENDING_PAYMENT, response.getStatus());
        assertEquals(3, response.getNights());
        assertEquals(new BigDecimal("750.00"), response.getSubtotal());
        assertEquals(new BigDecimal("90.00"), response.getTaxes());
        assertEquals(new BigDecimal("840.00"), response.getFinalAmount());
    }

    @Test
    void createBooking_OverlappingReservation_ThrowsBookingException() {
        BookingRequest request = new BookingRequest();
        request.setHotelId(1L);
        request.setRoomIds(List.of(101L));
        request.setCheckInDate(LocalDate.now().plusDays(2));
        request.setCheckOutDate(LocalDate.now().plusDays(4));
        request.setGuests(2);

        when(userRepository.findByEmailIgnoreCase("guest@example.com")).thenReturn(Optional.of(customer));
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(hotel));
        when(roomRepository.findByIdForUpdate(101L)).thenReturn(Optional.of(room));
        when(bookingRepository.existsOverlappingReservation(eq(101L), any(), any(), any())).thenReturn(true);

        BookingException ex = assertThrows(BookingException.class,
            () -> bookingService.createBooking("guest@example.com", request));
        assertTrue(ex.getMessage().contains("no longer available"));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void getBookingById_DifferentCustomer_ThrowsUnauthorizedException() {
        User otherCustomer = new User();
        otherCustomer.setId(99L);
        otherCustomer.setEmail("other@example.com");
        otherCustomer.setRole(Role.CUSTOMER);

        Booking booking = new Booking();
        booking.setId(55L);
        booking.setCustomer(customer);

        when(userRepository.findByEmailIgnoreCase("other@example.com")).thenReturn(Optional.of(otherCustomer));
        when(bookingRepository.findById(55L)).thenReturn(Optional.of(booking));

        assertThrows(UnauthorizedException.class,
            () -> bookingService.getBookingById(55L, "other@example.com"));
    }
}

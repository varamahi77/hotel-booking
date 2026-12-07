package com.hotelbooking.service;

import com.hotelbooking.dto.request.LoginRequest;
import com.hotelbooking.dto.request.RegisterRequest;
import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.entity.User;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.repository.UserRepository;
import com.hotelbooking.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @Mock private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setFullName("Elena Vance");
        registerRequest.setEmail("elena@example.com");
        registerRequest.setPassword("SecurePass123!");
        registerRequest.setPhone("+1-555-0192");
    }

    @Test
    void registerCustomer_Success_AssignsCustomerRoleAndHashesPassword() {
        when(userRepository.existsByEmailIgnoreCase("elena@example.com")).thenReturn(false);
        when(passwordEncoder.encode("SecurePass123!")).thenReturn("$2a$12$hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt-token-value");

        AuthResponse response = authService.register(registerRequest, "127.0.0.1");

        assertNotNull(response);
        assertEquals(Role.CUSTOMER, response.getRole());
        assertEquals("jwt-token-value", response.getToken());
        verify(passwordEncoder).encode("SecurePass123!");
    }

    @Test
    void registerCustomer_DuplicateEmail_ThrowsBookingException() {
        when(userRepository.existsByEmailIgnoreCase("elena@example.com")).thenReturn(true);

        assertThrows(BookingException.class, () -> authService.register(registerRequest, "127.0.0.1"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_ValidCredentials_ReturnsJwtToken() {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("elena@example.com");
        loginRequest.setPassword("SecurePass123!");

        User user = new User();
        user.setId(1L);
        user.setEmail("elena@example.com");
        user.setFullName("Elena Vance");
        user.setPhone("+1-555-0192");
        user.setRole(Role.CUSTOMER);
        user.setActive(true);

        when(userRepository.findByEmailIgnoreCase("elena@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("jwt-token");

        AuthResponse response = authService.login(loginRequest, "127.0.0.1");

        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        assertEquals("jwt-token", response.getToken());
        assertEquals("elena@example.com", response.getEmail());
    }
}

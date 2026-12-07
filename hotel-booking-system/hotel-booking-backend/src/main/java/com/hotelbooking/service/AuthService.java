package com.hotelbooking.service;

import com.hotelbooking.dto.request.LoginRequest;
import com.hotelbooking.dto.request.RegisterRequest;
import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.entity.User;
import com.hotelbooking.enums.Role;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.exception.UnauthorizedException;
import com.hotelbooking.repository.UserRepository;
import com.hotelbooking.security.JwtService;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

@Service
public class AuthService {

    private static final int MAX_AUTH_ATTEMPTS_PER_MINUTE = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final Map<String, Deque<Instant>> rateLimitWindows = new ConcurrentHashMap<>();

    @Value("${app.admin-bootstrap.email:}")
    private String bootstrapAdminEmail;

    @Value("${app.admin-bootstrap.password:}")
    private String bootstrapAdminPassword;

    @Value("${app.admin-bootstrap.name:System Administrator}")
    private String bootstrapAdminName;

    public AuthService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        AuthenticationManager authenticationManager
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @PostConstruct
    public void bootstrapAdminFromEnvIfConfigured() {
        if (bootstrapAdminEmail == null || bootstrapAdminEmail.isBlank()
            || bootstrapAdminPassword == null || bootstrapAdminPassword.isBlank()) {
            return;
        }
        if (userRepository.countByRole(Role.ADMIN) == 0 && !userRepository.existsByEmailIgnoreCase(bootstrapAdminEmail.trim())) {
            User admin = new User();
            admin.setFullName(bootstrapAdminName != null && !bootstrapAdminName.isBlank() ? bootstrapAdminName.trim() : "System Administrator");
            admin.setEmail(bootstrapAdminEmail.trim().toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(bootstrapAdminPassword));
            admin.setPhone("0000000000");
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }

    public boolean isAdminSetupRequired() {
        return userRepository.countByRole(Role.ADMIN) == 0;
    }

    @Transactional
    public AuthResponse setupInitialAdmin(RegisterRequest request) {
        if (userRepository.countByRole(Role.ADMIN) > 0) {
            throw new UnauthorizedException("An administrator account already exists.");
        }
        if (userRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new BookingException("An account with this email already exists.");
        }
        User admin = new User();
        admin.setFullName(request.getFullName().trim());
        admin.setEmail(request.getEmail().trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        admin.setPhone(request.getPhone().trim());
        admin.setRole(Role.ADMIN);
        admin.setActive(true);

        User saved = userRepository.save(admin);
        String token = jwtService.generateToken(saved);
        return toAuthResponse(saved, token);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String clientKey) {
        enforceRateLimit("register:" + clientKey);

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BookingException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone().trim());
        user.setRole(Role.CUSTOMER);
        user.setActive(true);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return toAuthResponse(saved, token);
    }

    public AuthResponse login(LoginRequest request, String clientKey) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        enforceRateLimit("login:" + clientKey + ":" + normalizedEmail);

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        if (!user.isActive()) {
            throw new UnauthorizedException("This account has been deactivated.");
        }

        String token = jwtService.generateToken(user);
        return toAuthResponse(user, token);
    }

    public AuthResponse getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        return toAuthResponse(user, null);
    }

    @Transactional
    public AuthResponse updateProfile(String email, String fullName, String phone) {
        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        if (fullName != null && !fullName.isBlank()) {
            user.setFullName(fullName.trim());
        }
        if (phone != null && !phone.isBlank()) {
            user.setPhone(phone.trim());
        }
        User updated = userRepository.save(user);
        return toAuthResponse(updated, null);
    }

    private void enforceRateLimit(String key) {
        Instant cutoff = Instant.now().minusSeconds(60);
        Deque<Instant> timestamps = rateLimitWindows.computeIfAbsent(key, k -> new ConcurrentLinkedDeque<>());
        while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
            timestamps.pollFirst();
        }
        if (timestamps.size() >= MAX_AUTH_ATTEMPTS_PER_MINUTE) {
            throw new BookingException("Too many authentication attempts. Please wait a minute before trying again.");
        }
        timestamps.addLast(Instant.now());
    }

    private AuthResponse toAuthResponse(User user, String token) {
        return new AuthResponse(
            token,
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            user.isActive(),
            user.getCreatedAt()
        );
    }
}

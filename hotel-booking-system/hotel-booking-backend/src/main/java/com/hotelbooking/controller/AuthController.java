package com.hotelbooking.controller;

import com.hotelbooking.dto.request.LoginRequest;
import com.hotelbooking.dto.request.RegisterRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.security.JwtAuthenticationFilter;
import com.hotelbooking.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
        @Valid @RequestBody RegisterRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        AuthResponse auth = authService.register(request, resolveClientKey(httpRequest));
        attachAuthCookie(httpResponse, auth.getToken(), httpRequest.isSecure());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Account registered successfully.", auth));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
        @Valid @RequestBody LoginRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        AuthResponse auth = authService.login(request, resolveClientKey(httpRequest));
        attachAuthCookie(httpResponse, auth.getToken(), httpRequest.isSecure());
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully.", auth));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        ResponseCookie cleared = ResponseCookie.from(JwtAuthenticationFilter.AUTH_COOKIE_NAME, "")
            .httpOnly(true)
            .secure(httpRequest.isSecure())
            .path("/")
            .maxAge(0)
            .sameSite("Lax")
            .build();
        httpResponse.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
        return ResponseEntity.ok(ApiResponse.ok("Signed out successfully.", null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> me(Authentication authentication) {
        AuthResponse user = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok(user));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<AuthResponse>> updateProfile(
        Authentication authentication,
        @RequestBody Map<String, String> payload
    ) {
        AuthResponse updated = authService.updateProfile(
            authentication.getName(),
            payload.get("fullName"),
            payload.get("phone")
        );
        return ResponseEntity.ok(ApiResponse.ok("Profile updated.", updated));
    }

    @GetMapping("/setup-status")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> setupStatus() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("adminSetupRequired", authService.isAdminSetupRequired())));
    }

    @PostMapping("/setup-admin")
    public ResponseEntity<ApiResponse<AuthResponse>> setupAdmin(
        @Valid @RequestBody RegisterRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        AuthResponse auth = authService.setupInitialAdmin(request);
        attachAuthCookie(httpResponse, auth.getToken(), httpRequest.isSecure());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Initial administrator account created.", auth));
    }

    private void attachAuthCookie(HttpServletResponse response, String token, boolean secure) {
        if (token == null || token.isBlank()) {
            return;
        }
        ResponseCookie cookie = ResponseCookie.from(JwtAuthenticationFilter.AUTH_COOKIE_NAME, token)
            .httpOnly(true)
            .secure(secure)
            .path("/")
            .maxAge(Duration.ofHours(24))
            .sameSite("Lax")
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private String resolveClientKey(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}

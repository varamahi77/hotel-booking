package com.hotelbooking.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hotelbooking.dto.request.RegisterRequest;
import com.hotelbooking.dto.response.AuthResponse;
import com.hotelbooking.enums.Role;
import com.hotelbooking.security.CustomUserDetailsService;
import com.hotelbooking.security.JwtService;
import com.hotelbooking.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private AuthService authService;
    @MockBean private JwtService jwtService;
    @MockBean private CustomUserDetailsService customUserDetailsService;

    @Test
    void register_ValidInput_Returns201Created() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Clara Bennett");
        req.setEmail("clara@example.com");
        req.setPassword("Password123!");
        req.setPhone("+1 555 234 5678");

        AuthResponse resp = new AuthResponse(
            "mock-jwt", 1L, "Clara Bennett", "clara@example.com", "+1 555 234 5678",
            Role.CUSTOMER, true, OffsetDateTime.now()
        );
        when(authService.register(any(RegisterRequest.class), anyString())).thenReturn(resp);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.email").value("clara@example.com"));
    }

    @Test
    void register_InvalidEmail_Returns400BadRequest() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Clara");
        req.setEmail("not-an-email");
        req.setPassword("short");
        req.setPhone("123");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.success").value(false));
    }
}

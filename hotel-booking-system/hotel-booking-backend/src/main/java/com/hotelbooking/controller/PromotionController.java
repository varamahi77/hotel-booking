package com.hotelbooking.controller;

import com.hotelbooking.dto.request.PromotionRequest;
import com.hotelbooking.dto.response.ApiResponse;
import com.hotelbooking.entity.Promotion;
import com.hotelbooking.service.PromotionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/promotions")
public class PromotionController {

    private final PromotionService promotionService;

    public PromotionController(PromotionService promotionService) {
        this.promotionService = promotionService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Promotion>>> getPromotions(Authentication authentication) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        List<Promotion> result = isAdmin
            ? promotionService.getAllPromotions()
            : promotionService.getActivePromotions();
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Promotion>> createPromotion(@Valid @RequestBody PromotionRequest request) {
        Promotion created = promotionService.createPromotion(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Promotion created.", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Promotion>> updatePromotion(
        @PathVariable Long id,
        @Valid @RequestBody PromotionRequest request
    ) {
        Promotion updated = promotionService.updatePromotion(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Promotion updated.", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePromotion(@PathVariable Long id) {
        promotionService.deletePromotion(id);
        return ResponseEntity.ok(ApiResponse.ok("Promotion deleted.", null));
    }

    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validatePromotion(@RequestBody Map<String, Object> payload) {
        String code = payload.get("code") != null ? payload.get("code").toString() : "";
        BigDecimal subtotal = payload.get("subtotal") != null
            ? new BigDecimal(payload.get("subtotal").toString())
            : BigDecimal.ZERO;

        PromotionService.DiscountCalculation calc = promotionService.validateAndCalculateDiscount(code, subtotal);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("valid", calc.promotion() != null);
        data.put("code", calc.promotion() != null ? calc.promotion().getCode() : null);
        data.put("description", calc.promotion() != null ? calc.promotion().getDescription() : null);
        data.put("discountAmount", calc.discountAmount());
        return ResponseEntity.ok(ApiResponse.ok("Promotional code applied.", data));
    }
}

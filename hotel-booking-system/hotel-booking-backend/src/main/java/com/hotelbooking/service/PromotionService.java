package com.hotelbooking.service;

import com.hotelbooking.dto.request.PromotionRequest;
import com.hotelbooking.entity.Promotion;
import com.hotelbooking.exception.BookingException;
import com.hotelbooking.exception.ResourceNotFoundException;
import com.hotelbooking.repository.PromotionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class PromotionService {

    private final PromotionRepository promotionRepository;

    public PromotionService(PromotionRepository promotionRepository) {
        this.promotionRepository = promotionRepository;
    }

    public record DiscountCalculation(Promotion promotion, BigDecimal discountAmount) {}

    public List<Promotion> getAllPromotions() {
        return promotionRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    public List<Promotion> getActivePromotions() {
        LocalDate today = LocalDate.now();
        return promotionRepository.findAll(Sort.by(Sort.Direction.ASC, "endDate")).stream()
            .filter(p -> p.isActive() && !today.isBefore(p.getStartDate()) && !today.isAfter(p.getEndDate()))
            .toList();
    }

    @Transactional
    public Promotion createPromotion(PromotionRequest request) {
        validateDates(request.getStartDate(), request.getEndDate());
        String normalizedCode = request.getCode().trim().toUpperCase();
        if (promotionRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new BookingException("Promotion code already exists: " + normalizedCode);
        }
        Promotion promotion = new Promotion();
        applyFields(promotion, request, normalizedCode);
        return promotionRepository.save(promotion);
    }

    @Transactional
    public Promotion updatePromotion(Long id, PromotionRequest request) {
        validateDates(request.getStartDate(), request.getEndDate());
        Promotion promotion = promotionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));
        String normalizedCode = request.getCode().trim().toUpperCase();
        promotionRepository.findByCodeIgnoreCase(normalizedCode)
            .filter(existing -> !existing.getId().equals(id))
            .ifPresent(existing -> {
                throw new BookingException("Another promotion already uses code: " + normalizedCode);
            });
        applyFields(promotion, request, normalizedCode);
        return promotionRepository.save(promotion);
    }

    @Transactional
    public void deletePromotion(Long id) {
        Promotion promotion = promotionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));
        promotionRepository.delete(promotion);
    }

    @Transactional(readOnly = true)
    public DiscountCalculation validateAndCalculateDiscount(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) {
            return new DiscountCalculation(null, BigDecimal.ZERO);
        }
        Promotion promotion = promotionRepository.findByCodeIgnoreCase(code.trim())
            .orElseThrow(() -> new BookingException("Promotional code not found: " + code.trim().toUpperCase()));

        LocalDate today = LocalDate.now();
        if (!promotion.isActive()) {
            throw new BookingException("This promotional code is currently inactive.");
        }
        if (today.isBefore(promotion.getStartDate())) {
            throw new BookingException("This promotional code is not active yet.");
        }
        if (today.isAfter(promotion.getEndDate())) {
            throw new BookingException("This promotional code has expired.");
        }
        if (promotion.getMaxUses() != null && promotion.getUsedCount() >= promotion.getMaxUses()) {
            throw new BookingException("This promotional code has reached its usage limit.");
        }
        if (subtotal.compareTo(promotion.getMinBookingAmount()) < 0) {
            throw new BookingException("Minimum booking amount of $" + promotion.getMinBookingAmount() + " is required for this code.");
        }

        BigDecimal discount;
        if (promotion.getDiscountType() == Promotion.DiscountType.PERCENTAGE) {
            discount = subtotal.multiply(promotion.getDiscountValue())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discount = promotion.getDiscountValue();
        }

        if (promotion.getMaxDiscount() != null && discount.compareTo(promotion.getMaxDiscount()) > 0) {
            discount = promotion.getMaxDiscount();
        }
        if (discount.compareTo(subtotal) > 0) {
            discount = subtotal;
        }
        return new DiscountCalculation(promotion, discount.setScale(2, RoundingMode.HALF_UP));
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (endDate.isBefore(startDate)) {
            throw new BookingException("Promotion end date must be on or after start date.");
        }
    }

    private void applyFields(Promotion promotion, PromotionRequest request, String normalizedCode) {
        promotion.setCode(normalizedCode);
        promotion.setDescription(request.getDescription().trim());
        promotion.setDiscountType(request.getDiscountType());
        promotion.setDiscountValue(request.getDiscountValue());
        promotion.setMinBookingAmount(request.getMinBookingAmount() != null ? request.getMinBookingAmount() : BigDecimal.ZERO);
        promotion.setMaxDiscount(request.getMaxDiscount());
        promotion.setStartDate(request.getStartDate());
        promotion.setEndDate(request.getEndDate());
        promotion.setActive(request.isActive());
        promotion.setMaxUses(request.getMaxUses());
    }
}

import api from './api';
import type { ApiResponse } from '../types/User';
import type { Promotion, PromotionRequest } from '../types/Booking';

export interface PromoValidationResult {
  valid: boolean;
  code: string | null;
  description: string | null;
  discountAmount: number;
}

export const promotionService = {
  async getPromotions(): Promise<Promotion[]> {
    const res = await api.get<ApiResponse<Promotion[]>>('/promotions');
    return res.data.data;
  },

  async createPromotion(payload: PromotionRequest): Promise<Promotion> {
    const res = await api.post<ApiResponse<Promotion>>('/promotions', payload);
    return res.data.data;
  },

  async updatePromotion(id: number, payload: PromotionRequest): Promise<Promotion> {
    const res = await api.put<ApiResponse<Promotion>>(`/promotions/${id}`, payload);
    return res.data.data;
  },

  async deletePromotion(id: number): Promise<void> {
    await api.delete(`/promotions/${id}`);
  },

  async validateCode(code: string, subtotal: number): Promise<PromoValidationResult> {
    const res = await api.post<ApiResponse<PromoValidationResult>>('/promotions/validate', {
      code,
      subtotal,
    });
    return res.data.data;
  },
};

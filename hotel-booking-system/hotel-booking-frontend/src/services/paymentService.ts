import api from './api';
import type { ApiResponse } from '../types/User';
import type { Payment, PaymentRequest } from '../types/Booking';

export const paymentService = {
  async processSimulatedPayment(payload: PaymentRequest): Promise<Payment> {
    const res = await api.post<ApiResponse<Payment>>('/payments', payload);
    return res.data.data;
  },

  async getPaymentById(id: number): Promise<Payment> {
    const res = await api.get<ApiResponse<Payment>>(`/payments/${id}`);
    return res.data.data;
  },
};

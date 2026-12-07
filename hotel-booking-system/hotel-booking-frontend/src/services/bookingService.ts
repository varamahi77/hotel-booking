import api from './api';
import type { ApiResponse, PageResponse, User } from '../types/User';
import type { AdminDashboardStats, Booking, BookingRequest, BookingStatus } from '../types/Booking';

export const bookingService = {
  async createBooking(payload: BookingRequest): Promise<Booking> {
    const res = await api.post<ApiResponse<Booking>>('/bookings', payload);
    return res.data.data;
  },

  async getMyBookings(page = 0, size = 10): Promise<PageResponse<Booking>> {
    const res = await api.get<ApiResponse<PageResponse<Booking>>>('/bookings/my', { params: { page, size } });
    return res.data.data;
  },

  async getBookingById(id: number): Promise<Booking> {
    const res = await api.get<ApiResponse<Booking>>(`/bookings/${id}`);
    return res.data.data;
  },

  async cancelBooking(id: number): Promise<Booking> {
    const res = await api.put<ApiResponse<Booking>>(`/bookings/${id}/cancel`);
    return res.data.data;
  },

  async getAllBookingsAdmin(page = 0, size = 20): Promise<PageResponse<Booking>> {
    const res = await api.get<ApiResponse<PageResponse<Booking>>>('/admin/bookings', { params: { page, size } });
    return res.data.data;
  },

  async updateBookingStatusAdmin(id: number, status: BookingStatus): Promise<Booking> {
    const res = await api.put<ApiResponse<Booking>>(`/admin/bookings/${id}/status`, { status });
    return res.data.data;
  },

  async getDashboardStats(): Promise<AdminDashboardStats> {
    const res = await api.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard');
    return res.data.data;
  },

  async getCustomersAdmin(page = 0, size = 20): Promise<PageResponse<User>> {
    const res = await api.get<ApiResponse<PageResponse<User>>>('/admin/customers', { params: { page, size } });
    return res.data.data;
  },

  async toggleCustomerStatus(id: number, active: boolean): Promise<User> {
    const res = await api.put<ApiResponse<User>>(`/admin/customers/${id}/status`, { active });
    return res.data.data;
  },
};

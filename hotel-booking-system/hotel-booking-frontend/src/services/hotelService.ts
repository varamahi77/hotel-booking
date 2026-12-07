import api from './api';
import type { ApiResponse, PageResponse } from '../types/User';
import type { Amenity, Hotel, HotelRequest, HotelSearchParams } from '../types/Hotel';

export const hotelService = {
  async getActiveHotels(page = 0, size = 12): Promise<PageResponse<Hotel>> {
    const res = await api.get<ApiResponse<PageResponse<Hotel>>>('/hotels', { params: { page, size } });
    return res.data.data;
  },

  async getAllHotelsAdmin(page = 0, size = 20): Promise<PageResponse<Hotel>> {
    const res = await api.get<ApiResponse<PageResponse<Hotel>>>('/hotels/admin/all', { params: { page, size } });
    return res.data.data;
  },

  async getHotelById(id: number): Promise<Hotel> {
    const res = await api.get<ApiResponse<Hotel>>(`/hotels/${id}`);
    return res.data.data;
  },

  async createHotel(payload: HotelRequest): Promise<Hotel> {
    const res = await api.post<ApiResponse<Hotel>>('/hotels', payload);
    return res.data.data;
  },

  async updateHotel(id: number, payload: HotelRequest): Promise<Hotel> {
    const res = await api.put<ApiResponse<Hotel>>(`/hotels/${id}`, payload);
    return res.data.data;
  },

  async deleteHotel(id: number): Promise<void> {
    await api.delete(`/hotels/${id}`);
  },

  async searchHotels(params: HotelSearchParams): Promise<PageResponse<Hotel>> {
    const res = await api.get<ApiResponse<PageResponse<Hotel>>>('/search/hotels', {
      params,
      paramsSerializer: {
        indexes: null,
      },
    });
    return res.data.data;
  },

  async getAmenities(): Promise<Amenity[]> {
    const res = await api.get<ApiResponse<Amenity[]>>('/amenities');
    return res.data.data;
  },

  async createAmenity(payload: { name: string; description?: string; iconName?: string }): Promise<Amenity> {
    const res = await api.post<ApiResponse<Amenity>>('/amenities', payload);
    return res.data.data;
  },

  async updateAmenity(id: number, payload: { name: string; description?: string; iconName?: string }): Promise<Amenity> {
    const res = await api.put<ApiResponse<Amenity>>(`/amenities/${id}`, payload);
    return res.data.data;
  },

  async deleteAmenity(id: number): Promise<void> {
    await api.delete(`/amenities/${id}`);
  },
};

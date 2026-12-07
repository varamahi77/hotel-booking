import api from './api';
import type { ApiResponse, PageResponse } from '../types/User';
import type { Room, RoomCategory, RoomRequest } from '../types/Room';

export const roomService = {
  async getRooms(hotelId?: number, page = 0, size = 30): Promise<PageResponse<Room>> {
    const res = await api.get<ApiResponse<PageResponse<Room>>>('/rooms', {
      params: { hotelId, page, size },
    });
    return res.data.data;
  },

  async getRoomsByHotel(hotelId: number, onlyActive = true): Promise<Room[]> {
    const res = await api.get<ApiResponse<Room[]>>(`/rooms/hotel/${hotelId}`, {
      params: { onlyActive },
    });
    return res.data.data;
  },

  async checkAvailability(hotelId: number, checkInDate: string, checkOutDate: string, guests?: number): Promise<Room[]> {
    const res = await api.get<ApiResponse<Room[]>>('/search/availability', {
      params: { hotelId, checkInDate, checkOutDate, guests },
    });
    return res.data.data;
  },

  async getCategories(): Promise<RoomCategory[]> {
    const res = await api.get<ApiResponse<RoomCategory[]>>('/rooms/categories');
    return res.data.data;
  },

  async createCategory(payload: { name: string; description?: string }): Promise<RoomCategory> {
    const res = await api.post<ApiResponse<RoomCategory>>('/rooms/categories', payload);
    return res.data.data;
  },

  async createRoom(payload: RoomRequest): Promise<Room> {
    const res = await api.post<ApiResponse<Room>>('/rooms', payload);
    return res.data.data;
  },

  async updateRoom(id: number, payload: RoomRequest): Promise<Room> {
    const res = await api.put<ApiResponse<Room>>(`/rooms/${id}`, payload);
    return res.data.data;
  },

  async deleteRoom(id: number): Promise<void> {
    await api.delete(`/rooms/${id}`);
  },
};

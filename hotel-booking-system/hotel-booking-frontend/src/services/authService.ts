import api, { setInMemoryAuthToken } from './api';
import type { ApiResponse, AuthResponse, LoginPayload, RegisterPayload } from '../types/User';

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', payload);
    if (res.data.data.token) {
      setInMemoryAuthToken(res.data.data.token);
    }
    return res.data.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', payload);
    if (res.data.data.token) {
      setInMemoryAuthToken(res.data.data.token);
    }
    return res.data.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      setInMemoryAuthToken(null);
    }
  },

  async getCurrentUser(): Promise<AuthResponse> {
    const res = await api.get<ApiResponse<AuthResponse>>('/auth/me');
    return res.data.data;
  },

  async updateProfile(payload: { fullName: string; phone: string }): Promise<AuthResponse> {
    const res = await api.put<ApiResponse<AuthResponse>>('/auth/me', payload);
    return res.data.data;
  },

  async getSetupStatus(): Promise<{ adminSetupRequired: boolean }> {
    const res = await api.get<ApiResponse<{ adminSetupRequired: boolean }>>('/auth/setup-status');
    return res.data.data;
  },

  async setupInitialAdmin(payload: RegisterPayload): Promise<AuthResponse> {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/setup-admin', payload);
    if (res.data.data.token) {
      setInMemoryAuthToken(res.data.data.token);
    }
    return res.data.data;
  },
};

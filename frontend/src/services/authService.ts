import api from './api';
import { ApiResponse, User } from '../types';

interface AuthData {
  token: string;
  user: User;
}

export const authService = {
  register: async (name: string, email: string, password: string, role?: string) => {
    const { data } = await api.post<ApiResponse<AuthData>>('/auth/register', {
      name,
      email,
      password,
      role,
    });
    return data;
  },

  login: async (email: string, password: string) => {
    const { data } = await api.post<ApiResponse<AuthData>>('/auth/login', { email, password });
    return data;
  },

  getProfile: async () => {
    const { data } = await api.get<ApiResponse<{ user: User }>>('/auth/profile');
    return data;
  },
};

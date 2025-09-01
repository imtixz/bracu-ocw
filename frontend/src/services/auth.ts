import { AuthResponse, MagicLinkRequest, User } from '../types/auth';
import { api } from './api';

export const authService = {
  async sendMagicLink(email: string): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>('/auth/send-magic-link', { email });
    return response.data;
  },

  async verifyMagicLink(token: string): Promise<AuthResponse> {
    const response = await api.get<AuthResponse>(`/auth/verify-magic-link?token=${token}`);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await api.get<User>('/auth/profile');
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
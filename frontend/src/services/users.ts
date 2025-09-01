import { api } from './api';

export interface LeaderboardUser {
  id: string;
  email: string;
  score: number;
  uploadCount: number;
}

export interface User {
  _id: string;
  email: string;
  role: string;
  score: number;
  uploadCount: number;
  isBanned: boolean;
  createdAt: string;
  bannedAt?: string;
}

export interface BanUserData {
  reason: string;
}

export interface LeaderboardParams {
  limit?: number;
  offset?: number;
}

export const usersService = {
  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  async getLeaderboard(params: LeaderboardParams = {}): Promise<LeaderboardUser[]> {
    const queryParams = new URLSearchParams();
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params.offset !== undefined) queryParams.append('offset', params.offset.toString());

    const url = `/users/leaderboard${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<LeaderboardUser[]>(url);
    return response.data;
  },

  async banUser(userId: string, data: BanUserData): Promise<void> {
    await api.post(`/users/${userId}/ban`, data);
  },

  async unbanUser(userId: string): Promise<void> {
    await api.delete(`/users/${userId}/ban`);
  },
};
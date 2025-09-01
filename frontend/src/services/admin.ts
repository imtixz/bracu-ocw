import { api } from './api';

export interface AdminStats {
  totalCourses: number;
  totalMaterials: number;
  totalStudents: number;
  activeCourses: number;
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const response = await api.get<AdminStats>('/courses/admin/stats');
    return response.data;
  },
};
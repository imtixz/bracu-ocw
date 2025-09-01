import { api } from './api';

export interface Course {
  _id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCourseData {
  code: string;
  name: string;
  department: string;
  credits: number;
  description?: string;
}

export interface UpdateCourseData {
  code?: string;
  name?: string;
  department?: string;
  credits?: number;
  description?: string;
}

export interface CourseSearchParams {
  q?: string;
  department?: string;
  credits?: number;
  limit?: number;
  offset?: number;
}

export const coursesService = {
  async getAllCourses(): Promise<Course[]> {
    const response = await api.get<Course[]>('/courses');
    return response.data;
  },

  async getCourse(id: string): Promise<Course> {
    const response = await api.get<Course>(`/courses/${id}`);
    return response.data;
  },

  async getCourseByCode(code: string): Promise<Course> {
    const response = await api.get<Course>(`/courses/code/${code}`);
    return response.data;
  },

  async searchCourses(params: CourseSearchParams): Promise<Course[]> {
    const queryParams = new URLSearchParams();
    if (params.q) queryParams.append('q', params.q);
    if (params.department) queryParams.append('department', params.department);
    if (params.credits !== undefined) queryParams.append('credits', params.credits.toString());
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString());
    if (params.offset !== undefined) queryParams.append('offset', params.offset.toString());

    const response = await api.get<Course[]>(`/courses/search?${queryParams.toString()}`);
    return response.data;
  },

  async createCourse(data: CreateCourseData): Promise<Course> {
    const response = await api.post<Course>('/courses', data);
    return response.data;
  },

  async updateCourse(id: string, data: UpdateCourseData): Promise<Course> {
    const response = await api.patch<Course>(`/courses/${id}`, data);
    return response.data;
  },

  async deleteCourse(id: string): Promise<void> {
    await api.delete(`/courses/${id}`);
  },

  async seedDatabase(): Promise<void> {
    await api.post('/courses/database/seed');
  },
};
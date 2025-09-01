import { api } from './api';

export interface Report {
  _id: string;
  materialId: {
    _id: string;
    title: string;
    type: string;
    description?: string;
    courseId: {
      _id: string;
      code: string;
      name: string;
    };
  };
  reportedBy: {
    _id: string;
    email: string;
  };
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: {
    _id: string;
    email: string;
  };
  reviewDate?: string;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportData {
  materialId: string;
  reason: string;
}

export interface UpdateReportData {
  status?: 'pending' | 'approved' | 'rejected';
  reviewNotes?: string;
}

export const reportsService = {
  async createReport(data: CreateReportData): Promise<Report> {
    const response = await api.post<Report>('/reports', data);
    return response.data;
  },

  async getAllReports(): Promise<Report[]> {
    const response = await api.get<Report[]>('/reports');
    return response.data;
  },

  async getReportsByMaterial(materialId: string): Promise<Report[]> {
    const response = await api.get<Report[]>(`/reports/material/${materialId}`);
    return response.data;
  },

  async updateReport(id: string, data: UpdateReportData): Promise<Report> {
    const response = await api.patch<Report>(`/reports/${id}`, data);
    return response.data;
  },

  async deleteReport(id: string): Promise<void> {
    await api.delete(`/reports/${id}`);
  },
};
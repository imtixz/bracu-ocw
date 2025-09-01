import { api } from './api';

export interface Material {
  _id: string;
  courseId: string;
  semester: string;
  faculty: string;
  title: string;
  type: MaterialType;
  description: string;
  files: MaterialFile[];
  uploadedBy: string;
  reportCount: number;
  reportedBy?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface MaterialFile {
  name: string;
  url: string;
  size: string;
}

export type MaterialType = 
  | 'outline' 
  | 'notes' 
  | 'slides' 
  | 'assignment' 
  | 'quiz' 
  | 'midterm' 
  | 'final' 
  | 'code' 
  | 'video';

export interface CreateMaterialData {
  courseId: string;
  semester: string;
  faculty: string;
  title: string;
  type: MaterialType;
  description: string;
  files: MaterialFile[];
}

export interface UpdateMaterialData {
  semester?: string;
  faculty?: string;
  title?: string;
  type?: MaterialType;
  description?: string;
  files?: MaterialFile[];
}

export interface MaterialWithPopulatedData extends Omit<Material, 'courseId' | 'uploadedBy' | 'reportedBy'> {
  courseId: {
    _id: string;
    code: string;
    name: string;
  };
  uploadedBy: {
    _id: string;
    email: string;
  };
  reportedBy?: Array<{
    _id: string;
    email: string;
  }>;
}

export const materialsService = {
  async getMaterialsByCourse(courseId: string): Promise<Material[]> {
    const response = await api.get<Material[]>(`/materials?courseId=${courseId}`);
    return response.data;
  },

  async getMaterial(id: string): Promise<Material> {
    const response = await api.get<Material>(`/materials/${id}`);
    return response.data;
  },

  async createMaterial(data: CreateMaterialData): Promise<Material> {
    const response = await api.post<Material>('/materials', data);
    return response.data;
  },

  async updateMaterial(id: string, data: UpdateMaterialData): Promise<Material> {
    const response = await api.patch<Material>(`/materials/${id}`, data);
    return response.data;
  },

  async deleteMaterial(id: string): Promise<void> {
    await api.delete(`/materials/${id}`);
  },

  async reportMaterial(id: string): Promise<Material> {
    const response = await api.post<Material>(`/materials/${id}/report`);
    return response.data;
  },

  async getReportedMaterials(): Promise<MaterialWithPopulatedData[]> {
    const response = await api.get<MaterialWithPopulatedData[]>('/materials/reports');
    return response.data;
  },
};
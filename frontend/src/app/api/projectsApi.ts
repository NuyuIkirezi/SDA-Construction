import api from './axiosInstance';

export interface Project {
  id: number;
  name: string;
  description: string;
  location: string;
  status: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  startDate: string;
  endDate: string;
  progress: number;
}

export interface ProjectRequest {
  name: string;
  description: string;
  location: string;
  status: Project['status'];
  startDate: string;
  endDate: string;
  progress: number;
}

export const projectsApi = {
  getAll: () => api.get<{ data: Project[] }>('/projects'),
  getById: (id: number) => api.get<{ data: Project }>(`/projects/${id}`),
  create: (data: ProjectRequest) => api.post<{ data: Project }>('/projects', data),
  update: (id: number, data: ProjectRequest) => api.put<{ data: Project }>(`/projects/${id}`, data),
  delete: (id: number) => api.delete(`/projects/${id}`),
};

import api from './axiosInstance';

export interface Material {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalValue: number;
  minimumStock: number;
  supplier: string;
  lowStock: boolean;
}

export interface MaterialRequest {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  minimumStock: number;
  supplier: string;
}

export const materialsApi = {
  getAll: () => api.get<{ data: Material[] }>('/materials'),
  getLowStock: () => api.get<{ data: Material[] }>('/materials/low-stock'),
  getById: (id: number) => api.get<{ data: Material }>(`/materials/${id}`),
  create: (data: MaterialRequest) => api.post<{ data: Material }>('/materials', data),
  update: (id: number, data: MaterialRequest) => api.put<{ data: Material }>(`/materials/${id}`, data),
  delete: (id: number) => api.delete(`/materials/${id}`),
};

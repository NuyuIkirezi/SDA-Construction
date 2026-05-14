import api from './axiosInstance';

export interface Expense {
  id: number;
  projectId: number;
  projectName: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  approvedBy: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface ExpenseRequest {
  projectId: number;
  category: string;
  description: string;
  amount: number;
  date: string;
}

export const expensesApi = {
  getAll: () => api.get<{ data: Expense[] }>('/expenses'),
  getByProject: (projectId: number) => api.get<{ data: Expense[] }>(`/expenses/project/${projectId}`),
  create: (data: ExpenseRequest) => api.post<{ data: Expense }>('/expenses', data),
  updateStatus: (id: number, status: string) =>
    api.patch<{ data: Expense }>(`/expenses/${id}/status?status=${status}`),
  delete: (id: number) => api.delete(`/expenses/${id}`),
};

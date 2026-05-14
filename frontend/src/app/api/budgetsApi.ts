import api from './axiosInstance';

export interface Budget {
  id: number;
  projectId: number;
  projectName: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilizationRate: number;
}

export const budgetsApi = {
  getAll: () => api.get<{ data: Budget[] }>('/budgets'),
  getByProject: (projectId: number) => api.get<{ data: Budget }>(`/budgets/project/${projectId}`),
  create: (projectId: number, allocated: number) =>
    api.post<{ data: Budget }>('/budgets', { projectId, allocated }),
  updateAllocated: (projectId: number, amount: number) =>
    api.patch<{ data: Budget }>(`/budgets/project/${projectId}/allocated?amount=${amount}`),
};

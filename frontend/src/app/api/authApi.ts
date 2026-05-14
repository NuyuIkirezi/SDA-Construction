import api from './axiosInstance';

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ data: AuthResponse }>('/auth/login', { email, password }),

  register: (name: string, email: string, password: string, role: string) =>
    api.post<{ data: AuthResponse }>('/auth/register', { name, email, password, role }),
};

import { createContext, useContext, useState, ReactNode } from 'react';
import { authApi } from '../api/authApi';

export type UserRole = 'ADMIN' | 'ENGINEER' | 'ACCOUNTANT' | 'LEADER';

interface User {
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const storedUser = localStorage.getItem('user');
  const storedToken = localStorage.getItem('token');
  const [user, setUser] = useState<User | null>(storedUser ? JSON.parse(storedUser) : null);
  const isAuthenticated = !!user && !!storedToken;

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const { token, name, role } = res.data.data;
    const userData: User = { name, email, role: role as UserRole };
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

import { createContext } from 'react';

export interface AuthUser {
  userId: string;
  role: 'candidate' | 'employer';
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
}

export interface AuthContextValue extends AuthState {
  login: (token: string, role: 'candidate' | 'employer') => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

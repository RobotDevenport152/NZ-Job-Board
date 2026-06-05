import apiClient from './client';

export interface AuthResponse {
  token: string;
  role: 'candidate' | 'employer';
}

export const register = (email: string, password: string, role: 'candidate' | 'employer') =>
  apiClient.post<AuthResponse>('/auth/register', { email, password, role });

export const login = (email: string, password: string) =>
  apiClient.post<AuthResponse>('/auth/login', { email, password });

import React, { createContext, useContext, useReducer, useEffect } from 'react';

export interface AuthUser {
  userId: string;
  role: 'candidate' | 'employer';
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  loading: boolean;
}

type AuthAction =
  | { type: 'LOGIN'; token: string; user: AuthUser }
  | { type: 'LOGOUT' }
  | { type: 'READY' };

interface AuthContextValue extends AuthState {
  login: (token: string, role: 'candidate' | 'employer') => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { token: action.token, user: action.user, loading: false };
    case 'LOGOUT':
      return { token: null, user: null, loading: false };
    case 'READY':
      return { ...state, loading: false };
    default:
      return state;
  }
}

function decodeJwtPayload(token: string): AuthUser | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { userId: payload.userId as string, role: payload.role as 'candidate' | 'employer' };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { token: null, user: null, loading: true });

  useEffect(() => {
    const token = localStorage.getItem('nzjb_token');
    if (token) {
      const user = decodeJwtPayload(token);
      if (user) {
        dispatch({ type: 'LOGIN', token, user });
        return;
      }
    }
    dispatch({ type: 'READY' });
  }, []);

  const login = (token: string, role: 'candidate' | 'employer') => {
    localStorage.setItem('nzjb_token', token);
    const user = decodeJwtPayload(token) ?? { userId: '', role };
    dispatch({ type: 'LOGIN', token, user });
  };

  const logout = () => {
    localStorage.removeItem('nzjb_token');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

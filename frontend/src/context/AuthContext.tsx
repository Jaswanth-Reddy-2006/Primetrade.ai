import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import type { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role?: 'USER' | 'ADMIN') => Promise<void>;
  logout: () => void;
  clearError: () => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('primetrade_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  const logout = () => {
    localStorage.removeItem('primetrade_token');
    setToken(null);
    setUser(null);
  };

  // Restore session
  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.data);
      } catch (err: any) {
        console.error('Session restoration failed:', err);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  // Listen for global unauthorized events (e.g. from API interceptor)
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth_unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth_unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user: loggedUser, token: authToken } = response.data.data as AuthResponse;

      localStorage.setItem('primetrade_token', authToken);
      setToken(authToken);
      setUser(loggedUser);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, role?: 'USER' | 'ADMIN') => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', { email, password, role });
      const { user: registeredUser, token: authToken } = response.data.data as AuthResponse;

      localStorage.setItem('primetrade_token', authToken);
      setToken(authToken);
      setUser(registeredUser);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed. Try a different email.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        clearError,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

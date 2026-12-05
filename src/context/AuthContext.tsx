import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { api } from '../api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logoutNotification: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (fullName: string, email: string, password: string, confirmPassword?: string) => Promise<void>;
  logout: () => Promise<void>;
  clearLogoutNotification: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [logoutNotification, setLogoutNotification] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.getMe();
      if (data && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const clearLogoutNotification = () => setLogoutNotification(null);

  const login = async (email: string, password: string, rememberMe = false) => {
    setIsLoading(true);
    setLogoutNotification(null);
    try {
      const res = await api.login({ email, password, remember_me: rememberMe });
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (fullName: string, email: string, password: string, confirmPassword?: string) => {
    setIsLoading(true);
    setLogoutNotification(null);
    try {
      const res = await api.register({
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
      });
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.logout();
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      setUser(null);
      setLogoutNotification('You have been securely signed out of SentinelAI.');
      setIsLoading(false);

      if (typeof window !== 'undefined') {
        localStorage.removeItem('sentinel_auth_token');
        sessionStorage.clear();
        // Replace browser history so back button cannot re-access protected state
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        logoutNotification,
        login,
        register,
        logout,
        clearLogoutNotification,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import { createContext, useContext, useEffect, ReactNode, useCallback } from 'react';
import { useAuthStore } from '@/auth/store/authStore';
import { authSyncManager, AuthAction } from '@/auth/AuthSyncManager';
import { authActionService } from '@/auth/services/authActionService';
import type { User } from '@/types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, setAuthenticated, setLoading, reset } = useAuthStore();
  
  useEffect(() => {
    authSyncManager.init();
    
    const unsubscribe = authSyncManager.subscribe((action: AuthAction) => {
      switch (action.type) {
        case 'TOKEN_UPDATED':
          useAuthStore.getState().syncFromStorage();
          break;
        case 'LOGOUT':
          reset();
          break;
        case 'LOGIN':
          useAuthStore.getState().syncFromStorage();
          break;
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [reset]);
  
  const login = useCallback(async (credentials: LoginCredentials) => {
    setLoading(true);
    try {
      await authActionService.login(credentials);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [setLoading]);
  
  const register = useCallback(async (data: RegisterData) => {
    setLoading(true);
    try {
      await authActionService.register(data);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [setLoading]);
  
  const logout = useCallback(async () => {
    await authActionService.logout();
  }, []);
  
  const value: AuthContextValue = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
}

export function useAuth() {
  return useAuthContext();
}

export function useRequireAuth(redirectTo: string = '/login') {
  const { isAuthenticated, isLoading, user } = useAuthContext();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = redirectTo;
    }
  }, [isLoading, isAuthenticated, redirectTo]);
  
  return { isAuthenticated, isLoading, user };
}

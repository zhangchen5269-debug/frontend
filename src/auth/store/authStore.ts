import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, Permission } from '@/types';
import { ROLE_PERMISSIONS } from '@/types/user';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  lastSyncedAt: number | null;
  tokenExpiry: number | null;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthenticated: (user: User | null, tokenExpiry?: number) => void;
  syncFromStorage: () => void;
  reset: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  hasPermission: (permission: Permission | Permission[]) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  isTokenExpired: () => boolean;
  setTokenExpiry: (expiry: number | null) => void;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  lastSyncedAt: null,
  tokenExpiry: null,
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user,
        lastSyncedAt: Date.now(),
      }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      setAuthenticated: (user, tokenExpiry) => set({
        user,
        isAuthenticated: !!user,
        isLoading: false,
        lastSyncedAt: Date.now(),
        tokenExpiry: tokenExpiry ?? null,
      }),
      
      syncFromStorage: () => {
        const state = get();
        set({
          lastSyncedAt: Date.now(),
        });
      },
      
      reset: () => set(initialState),
      
      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;
        
        const roles = Array.isArray(role) ? role : [role];
        return roles.includes(user.role);
      },
      
      hasPermission: (permission) => {
        const { user } = get();
        if (!user) return false;
        
        const permissions = Array.isArray(permission) ? permission : [permission];
        const userPermissions = ROLE_PERMISSIONS[user.role] || [];
        
        return permissions.every(p => userPermissions.includes(p));
      },
      
      hasAnyPermission: (permissions) => {
        const { user } = get();
        if (!user) return false;
        
        const userPermissions = ROLE_PERMISSIONS[user.role] || [];
        return permissions.some(p => userPermissions.includes(p));
      },
      
      hasAllPermissions: (permissions) => {
        const { user } = get();
        if (!user) return false;
        
        const userPermissions = ROLE_PERMISSIONS[user.role] || [];
        return permissions.every(p => userPermissions.includes(p));
      },
      
      isTokenExpired: () => {
        const { tokenExpiry } = get();
        if (!tokenExpiry) return true;
        return Date.now() > tokenExpiry;
      },
      
      setTokenExpiry: (expiry) => set({ tokenExpiry: expiry }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        lastSyncedAt: state.lastSyncedAt,
        tokenExpiry: state.tokenExpiry,
      }),
    }
  )
);

// Selectors for performance optimization
export const selectUser = (state: AuthState) => state.user;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectIsLoading = (state: AuthState) => state.isLoading;
export const selectUserRole = (state: AuthState) => state.user?.role;
export const selectTokenExpiry = (state: AuthState) => state.tokenExpiry;

// Hook-based selectors for convenience
export const useAuthSelectors = () => {
  return useAuthStore((state) => ({
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    userRole: state.user?.role,
    hasRole: state.hasRole,
    hasPermission: state.hasPermission,
    hasAnyPermission: state.hasAnyPermission,
    hasAllPermissions: state.hasAllPermissions,
    isTokenExpired: state.isTokenExpired,
  }));
};

import { authService } from '@/api';
import { tokenManager } from '@/auth/TokenManager';
import { authSyncManager } from '@/auth/AuthSyncManager';
import { useAuthStore } from '@/auth/store/authStore';
import type { LoginRequest, RegisterRequest } from '@/types/user';
import type { ApiError } from '@/types/api';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

class AuthService {
  async login(request: LoginRequest): Promise<void> {
    const response = await authService.login(request);
    const { accessToken, refreshToken, user } = response.data;
    
    const expiresIn = 15 * 60;
    tokenManager.setTokens(accessToken, refreshToken, expiresIn);
    authSyncManager.broadcastLogin({
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresIn * 1000,
    });
    
    useAuthStore.getState().setAuthenticated(user);
  }
  
  async register(request: RegisterRequest): Promise<void> {
    const response = await authService.register(request);
    const { accessToken, refreshToken, user } = response.data;
    
    const expiresIn = 15 * 60;
    tokenManager.setTokens(accessToken, refreshToken, expiresIn);
    authSyncManager.broadcastLogin({
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresIn * 1000,
    });
    
    useAuthStore.getState().setAuthenticated(user);
  }
  
  async logout(): Promise<void> {
    try {
      await authService.logout();
    } catch (error) {
      console.warn('[AuthService] Logout API call failed, continuing with local logout');
    }
    
    tokenManager.clear();
    authSyncManager.broadcastLogout();
    useAuthStore.getState().reset();
  }
  
  async refreshAccessToken(): Promise<string> {
    const newToken = await tokenManager.refresh(async () => {
      const response = await authService.refreshToken();
      return response.data.accessToken;
    });
    
    return newToken;
  }
  
  async forgotPassword(email: string): Promise<void> {
    await authService.forgotPassword({ email });
  }
  
  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<void> {
    await authService.resetPassword({ token, newPassword, confirmPassword });
  }
  
  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<void> {
    await authService.changePassword({ currentPassword, newPassword, confirmPassword });
  }
  
  async verifyEmail(code: string): Promise<void> {
    await authService.verifyEmail(code);
  }
  
  async verifyPhone(code: string): Promise<void> {
    await authService.verifyPhone(code);
  }
}

export const authActionService = new AuthService();

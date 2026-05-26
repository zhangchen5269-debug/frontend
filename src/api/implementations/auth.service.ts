import axios from 'axios';
// 修正导入路径：http.ts 在 src/api/ 目录，而不是 src/api/implementations/ 目录
import { axiosInstance, createFormData } from '@/api/http';
import type {
  ApiSuccessResponse,
} from '@/types/api';
import type {
  AuthService,
  UserService,
} from '@/api/services';
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  UserProfile,
  User,
  UserPublic,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
} from '@/types/user';

export const authService: AuthService = {
  async login(request: LoginRequest): Promise<ApiSuccessResponse<LoginResponse>> {
    const response = await axiosInstance.post<ApiSuccessResponse<LoginResponse>>(
      '/auth/login',
      request
    );
    return response.data;
  },

  async register(request: RegisterRequest): Promise<ApiSuccessResponse<LoginResponse>> {
    const response = await axiosInstance.post<ApiSuccessResponse<LoginResponse>>(
      '/auth/register',
      request
    );
    return response.data;
  },

  async logout(): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>('/auth/logout');
    return response.data;
  },

  async refreshToken(): Promise<string> {
    const response = await axiosInstance.post<ApiSuccessResponse<{ accessToken: string }>>(
      '/auth/refresh'
    );
    return response.data.data.accessToken;
  },

  async verifyEmail(code: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/verify-email',
      { code }
    );
    return response.data;
  },

  async resendVerificationEmail(): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/resend-verification'
    );
    return response.data;
  },

  async verifyPhone(code: string): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/verify-phone',
      { code }
    );
    return response.data;
  },

  async resendVerificationCode(): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/resend-verification-code'
    );
    return response.data;
  },

  async forgotPassword(request: ForgotPasswordRequest): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/forgot-password',
      request
    );
    return response.data;
  },

  async resetPassword(request: ResetPasswordRequest): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/reset-password',
      request
    );
    return response.data;
  },

  async changePassword(request: ChangePasswordRequest): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.post<ApiSuccessResponse<void>>(
      '/auth/change-password',
      request
    );
    return response.data;
  },
};

export const userService: UserService = {
  async getProfile(): Promise<ApiSuccessResponse<UserProfile>> {
    const response = await axiosInstance.get<ApiSuccessResponse<UserProfile>>('/users/profile');
    return response.data;
  },

  async getPublicProfile(userId: string): Promise<ApiSuccessResponse<{ user: UserPublic }>> {
    const response = await axiosInstance.get<ApiSuccessResponse<{ user: UserPublic }>>(
      `/users/${userId}`
    );
    return response.data;
  },

  async updateProfile(request: UpdateProfileRequest): Promise<ApiSuccessResponse<User>> {
    const response = await axiosInstance.patch<ApiSuccessResponse<User>>(
      '/users/profile',
      request
    );
    return response.data;
  },

  async updatePreferences(
    request: UpdatePreferencesRequest
  ): Promise<ApiSuccessResponse<User>> {
    const response = await axiosInstance.patch<ApiSuccessResponse<User>>(
      '/users/profile/preferences',
      request
    );
    return response.data;
  },

  async uploadAvatar(file: File): Promise<ApiSuccessResponse<{ url: string }>> {
    const formData = createFormData({ file });
    const response = await axiosInstance.post<ApiSuccessResponse<{ url: string }>>(
      '/users/profile/avatar',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async deleteAvatar(): Promise<ApiSuccessResponse<void>> {
    const response = await axiosInstance.delete<ApiSuccessResponse<void>>(
      '/users/profile/avatar'
    );
    return response.data;
  },
};

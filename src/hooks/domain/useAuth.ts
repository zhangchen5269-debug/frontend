import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authActionService } from '@/auth/services/authActionService';
import { userService } from '@/api';
import { useAuthContext } from '@/auth';
import { useToastStore } from '@/store';
import { authKeys } from '@/query-keys';
import { useQueryUtils } from '@/hooks/infrastructure/useQueryUtils';
import type {
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
} from '@/types/user';
import type { ApiError } from '@/types/api';

export const useLogin = () => {
  const { login: contextLogin } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (request: LoginRequest) => {
      await contextLogin(request);
    },
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Welcome back!',
        message: 'You have successfully logged in.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Login failed',
        message: error.message || 'Invalid credentials',
      });
    },
  });
};

export const useRegister = () => {
  const { register: contextRegister } = useAuthContext();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (request: RegisterRequest) => {
      await contextRegister(request);
    },
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Welcome!',
        message: 'Your account has been created successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Registration failed',
        message: error.message || 'Could not create account',
      });
    },
  });
};

export const useLogout = () => {
  const { logout: contextLogout } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async () => {
      await contextLogout();
    },
    onMutate: () => {
      invalidator.invalidateEverything();
    },
    onError: () => {
      invalidator.invalidateEverything();
    },
    onSuccess: () => {
      addToast({
        type: 'info',
        title: 'Logged out',
        message: 'You have been logged out successfully.',
      });
    },
  });
};

export const useForgotPassword = () => {
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (request: { email: string }) => {
      await authActionService.forgotPassword(request.email);
    },
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Email sent',
        message: 'Check your email for password reset instructions.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not send reset email',
      });
    },
  });
};

export const useResetPassword = () => {
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async (request: { token: string; newPassword: string; confirmPassword: string }) => {
      await authActionService.resetPassword(request.token, request.newPassword, request.confirmPassword);
    },
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Password reset',
        message: 'Your password has been reset successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not reset password',
      });
    },
  });
};

export const useChangePassword = () => {
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (request: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
      await authActionService.changePassword(request.currentPassword, request.newPassword, request.confirmPassword);
    },
    onSuccess: () => {
      addToast({
        type: 'success',
        title: 'Password changed',
        message: 'Your password has been updated.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Failed',
        message: error.message || 'Could not change password',
      });
    },
  });
};

export const useVerifyEmail = () => {
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (code: string) => {
      await authActionService.verifyEmail(code);
    },
    onSuccess: () => {
      invalidator.auth.invalidateProfile();
      addToast({
        type: 'success',
        title: 'Email verified',
        message: 'Your email has been verified successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Verification failed',
        message: error.message || 'Could not verify email',
      });
    },
  });
};

export const useUserProfile = () => {
  const { user, setAuthenticated } = useAuthContext();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: async () => {
      const response = await userService.getProfile();
      setAuthenticated(response.data);
      return response.data;
    },
    initialData: user,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export const useUpdateProfile = () => {
  const { setAuthenticated } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (request: UpdateProfileRequest) => {
      const response = await userService.updateProfile(request);
      return response.data;
    },
    onSuccess: (data) => {
      setAuthenticated(data);
      invalidator.auth.invalidateProfile();
      addToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your profile has been updated successfully.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: error.message || 'Could not update profile',
      });
    },
  });
};

export const useUpdatePreferences = () => {
  const { setAuthenticated } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (request: UpdatePreferencesRequest) => {
      const response = await userService.updatePreferences(request);
      return response.data;
    },
    onSuccess: (data) => {
      setAuthenticated(data);
      invalidator.auth.invalidateProfile();
      addToast({
        type: 'success',
        title: 'Preferences updated',
        message: 'Your preferences have been saved.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: error.message || 'Could not update preferences',
      });
    },
  });
};

export const useUploadAvatar = () => {
  const { user, setAuthenticated } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async (file: File) => {
      const response = await userService.uploadAvatar(file);
      return response.data;
    },
    onSuccess: (data) => {
      if (user) {
        setAuthenticated({ ...user, avatar: data.url });
      }
      invalidator.auth.invalidateAvatar();
      addToast({
        type: 'success',
        title: 'Avatar updated',
        message: 'Your avatar has been updated.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Upload failed',
        message: error.message || 'Could not upload avatar',
      });
    },
  });
};

export const useDeleteAvatar = () => {
  const { user, setAuthenticated } = useAuthContext();
  const { addToast } = useToastStore();
  const { invalidator } = useQueryUtils();

  return useMutation({
    mutationFn: async () => {
      await userService.deleteAvatar();
    },
    onSuccess: () => {
      if (user) {
        const { avatar, ...rest } = user;
        setAuthenticated(rest as any);
      }
      invalidator.auth.invalidateAvatar();
      addToast({
        type: 'success',
        title: 'Avatar removed',
        message: 'Your avatar has been removed.',
      });
    },
    onError: (error: ApiError) => {
      addToast({
        type: 'error',
        title: 'Delete failed',
        message: error.message || 'Could not delete avatar',
      });
    },
  });
};

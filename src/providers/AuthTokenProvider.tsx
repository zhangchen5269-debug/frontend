import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/auth/store/authStore';
import { useToast } from '@/hooks/infrastructure/useToast';

interface AuthTokenContextType {
  checkTokenExpiry: () => boolean;
  handleTokenExpiry: () => void;
  refreshTokenIfNeeded: () => Promise<void>;
}

const AuthTokenContext = createContext<AuthTokenContextType | undefined>(
  undefined
);

interface AuthTokenProviderProps {
  children: ReactNode;
}

export function AuthTokenProvider({ children }: AuthTokenProviderProps) {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const authStore = useAuthStore();

  // 检查 Token 是否过期
  const checkTokenExpiry = useCallback(() => {
    return authStore.isTokenExpired();
  }, [authStore]);

  // 处理 Token 过期
  const handleTokenExpiry = useCallback(() => {
    // 清除认证状态
    authStore.reset();
    
    // 显示提示
    addToast({
      type: 'info',
      title: '会话已过期',
      message: '请重新登录以继续使用',
    });
    
    // 跳转到登录页
    navigate('/login', { replace: true });
  }, [authStore, addToast, navigate]);

  // 刷新 Token（如果需要）
  const refreshTokenIfNeeded = useCallback(async () => {
    // 这里可以实现 Token 刷新逻辑
    // 例如：调用 API 刷新 Token，然后更新 store
    // 现在先简单检查是否过期
    if (checkTokenExpiry() && authStore.isAuthenticated) {
      handleTokenExpiry();
    }
  }, [checkTokenExpiry, authStore.isAuthenticated, handleTokenExpiry]);

  // 定期检查 Token 过期
  useEffect(() => {
    // 初始检查
    if (authStore.isAuthenticated && checkTokenExpiry()) {
      handleTokenExpiry();
    }

    // 每 30 秒检查一次
    const intervalId = setInterval(() => {
      if (authStore.isAuthenticated) {
        refreshTokenIfNeeded();
      }
    }, 30000);

    return () => clearInterval(intervalId);
  }, [
    authStore.isAuthenticated,
    checkTokenExpiry,
    handleTokenExpiry,
    refreshTokenIfNeeded,
  ]);

  // 监听页面可见性变化，在页面重新可见时检查
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && authStore.isAuthenticated) {
        refreshTokenIfNeeded();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [authStore.isAuthenticated, refreshTokenIfNeeded]);

  const contextValue = {
    checkTokenExpiry,
    handleTokenExpiry,
    refreshTokenIfNeeded,
  };

  return (
    <AuthTokenContext.Provider value={contextValue}>
      {children}
    </AuthTokenContext.Provider>
  );
}

// Hook 用于访问 Token 上下文
export function useAuthToken() {
  const context = useContext(AuthTokenContext);
  if (context === undefined) {
    throw new Error('useAuthToken must be used within an AuthTokenProvider');
  }
  return context;
}

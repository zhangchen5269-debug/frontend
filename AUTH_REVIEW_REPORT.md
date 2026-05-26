# Auth System & Axios Interceptor 安全性审查报告

**审查日期**: 2024年1月15日  
**审查范围**: Auth认证系统、Axios拦截器、Token管理、Store状态管理  
**风险等级**: 🔴 高风险

---

## 目录

1. [风险总览](#1-风险总览)
2. [详细风险分析](#2-详细风险分析)
3. [当前实现缺陷](#3-当前实现缺陷)
4. [修复方案](#4-修复方案)
5. [最佳实践架构](#5-最佳实践架构)
6. [实施优先级](#6-实施优先级)

---

## 1. 风险总览

| 风险类别 | 风险等级 | 影响范围 | 状态 |
|---------|---------|---------|------|
| 并发 refresh token 竞态条件 | 🔴 高 | 认证系统 | ❌ 存在 |
| 无限 retry 风险 | 🔴 高 | 认证系统 | ❌ 存在 |
| 请求队列泄漏 | 🔴 高 | 内存管理 | ❌ 存在 |
| Token 覆盖问题 | 🟠 中 | 数据一致性 | ⚠️ 部分存在 |
| Store 过度耦合 | 🟠 中 | 可维护性 | ❌ 存在 |
| 循环依赖 | 🟠 中 | 模块化 | ❌ 存在 |
| 内存泄漏 | 🔴 高 | 内存管理 | ❌ 存在 |
| Stale Token 问题 | 🟠 中 | 认证状态 | ⚠️ 部分存在 |
| 多标签页同步 | 🔴 高 | 跨标签页 | ❌ 不存在 |
| 生产级架构 | 🟠 中 | 整体架构 | ⚠️ 部分符合 |

---

## 2. 详细风险分析

### 2.1 并发 refresh token 竞态条件 🔴 高风险

**问题代码**:
```typescript
// http.ts:54-80
if (isTokenExpiringSoon(token)) {
  if (!isRefreshing) {           // ← 竞态窗口在这里
    isRefreshing = true;
    useAuthStore.getState().refreshAccessToken()
      .then((newToken) => {
        isRefreshing = false;
        onRefreshed(newToken);
      })
      .catch(() => {
        isRefreshing = false;
        useAuthStore.getState().logout();
      });
  }
  
  return new Promise((resolve) => {
    subscribeTokenRefresh((newToken) => {
      // ...
      resolve(config);
    });
  });
}
```

**问题描述**:
1. **竞态窗口**: 在 `!isRefreshing` 检查和 `isRefreshing = true` 赋值之间存在时间差
2. **React StrictMode 双重调用**: 开发环境下组件会挂载两次，导致 `isRefreshing` 状态被重置
3. **并发请求**: 多个请求同时触发 token 刷新时，可能同时进入刷新逻辑

**影响**:
- 多个 refresh 请求同时发送到服务器
- 服务器可能因此拒绝部分请求（refresh token 一次性使用）
- 浪费服务器资源

---

### 2.2 无限 Retry 风险 🔴 高风险

**问题代码**:
```typescript
// http.ts:95-128
if (error.response?.status === 401 && !originalRequest._retry) {
  originalRequest._retry = true;
  
  if (!isRefreshing) {
    isRefreshing = true;
    try {
      const newToken = await useAuthStore.getState().refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(originalRequest);  // ← 重新发起请求
    } catch (refreshError) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
      return Promise.reject(refreshError);
    }
  }
  // ...
}
```

**问题描述**:
1. **Refresh 失败后重试**: 如果 refresh token API 返回 401，会进入 catch 块，但这本身就是刷新失败，不应该再重试
2. **_retry 标志不持久**: 如果用户重新发起相同的请求，_retry 标志会丢失，可能导致再次重试
3. **无最大重试次数限制**: 没有防止无限重试的保护机制

**影响**:
- Refresh token 失效后，可能陷入无限重试循环
- 用户体验差，界面无响应

---

### 2.3 请求队列泄漏 🔴 高风险

**问题代码**:
```typescript
// http.ts:13-23
let refreshSubscribers: Array<(token: string) => void> = [];

const subscribeTokenRefresh = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);  // ← 只添加，没有清理
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];  // ← 只在成功时清理
};
```

**问题描述**:
1. **失败时未清理**: 如果 refresh 失败，`refreshSubscribers` 数组中的所有回调永远不会被调用或清理
2. **超时未清理**: 如果 refresh 请求超时，回调也会泄漏
3. **浏览器关闭**: 用户在刷新期间关闭浏览器，回调引用泄漏

**影响**:
- 内存泄漏，每次刷新后数组持续增长
- 闭包引用导致相关对象无法被垃圾回收

---

### 2.4 Token 覆盖问题 🟠 中风险

**问题代码**:
```typescript
// http.ts:82-84
if (config.headers) {
  config.headers.Authorization = `Bearer ${token}`;  // ← 直接覆盖，无检查
}

// useAuthStore.ts:42
setToken: (token) => set({ token }),  // ← 直接设置，无合并逻辑
```

**问题描述**:
1. **无合并逻辑**: 多次调用 `setToken` 会直接覆盖，无版本控制
2. **并发更新竞态**: 多个请求同时刷新 token 时，后面的会覆盖前面的
3. **无 token 版本号**: 无法追踪哪个 token 是最新的

**影响**:
- 可能使用已过期的 token
- 后续请求携带错误的 token

---

### 2.5 Store 过度耦合 🟠 中风险

**问题代码**:
```typescript
// useAuthStore.ts
import { authService } from '@/api'  // ← 引入完整 API 模块

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      login: async (email: string, password: string) => {
        const response = await authService.login({ email, password })
        // ...
      },
      refreshAccessToken: async () => {
        const response = await authService.refreshToken()
        // ...
      },
    })
  )
)
```

**问题描述**:
1. **单一职责违反**: Store 负责状态管理、API 调用、业务逻辑
2. **测试困难**: 无法单独测试状态管理逻辑
3. **依赖混乱**: Store 依赖 API，API 依赖 Store，形成耦合

**影响**:
- 代码难以维护和测试
- 状态管理逻辑分散

---

### 2.6 循环依赖 ❌ 存在

**依赖关系**:
```
http.ts → useAuthStore → authService → axios → http.ts (循环!)
```

**详细路径**:
1. `http.ts` imports `useAuthStore` (line 2)
2. `useAuthStore.ts` imports `authService` from `@/api` (line 4)
3. `authService` (在 `implementations/auth.service.ts`) imports `axiosInstance` from `http.ts`

**问题描述**:
- 模块初始化顺序不确定
- 可能导致 `undefined` 引用
- 开发体验差（热更新时可能出错）

---

### 2.7 内存泄漏 🔴 高风险

**问题代码**:
```typescript
// http.ts:16-23
let refreshSubscribers: Array<(token: string) => void> = [];

// useAuthStore.ts - 无清理逻辑
refreshAccessToken: async () => {
  // ...
  const response = await authService.refreshToken()
  const newToken = response.data.accessToken
  set({ token: newToken })  // ← 无清理
  return newToken
}
```

**问题描述**:
1. **refreshSubscribers 数组增长**: 每次刷新失败的请求都会添加回调，但从不清理
2. **Zustand Store 无清理机制**: 没有 `onRehydrateStorage` 或清理逻辑
3. **React Query 缓存未清理**: `useLogout` 中的 `queryClient.clear()` 只在 mutation 中调用

**影响**:
- 长时间运行后内存持续增长
- 性能下降，页面卡顿

---

### 2.8 Stale Token 问题 🟠 中风险

**问题代码**:
```typescript
// http.ts:35-37
const getAccessToken = (): string | null => {
  return useAuthStore.getState().token;  // ← 只返回值，不知道是否过期
};

// useAuthStore.ts - 无 token 过期时间存储
interface AuthState {
  token: string | null
  // ← 缺少: tokenExpiry: number | null
}
```

**问题描述**:
1. **无过期时间追踪**: 只存储 token 字符串，不知道何时过期
2. **依赖 JWT 解码**: 每次请求都要解码 JWT，浪费性能
3. **无主动刷新**: 只能在检测到 401 后被动刷新

**影响**:
- 性能浪费（每次都解码 JWT）
- 用户可能在 token 过期后才感知

---

### 2.9 多标签页同步 ❌ 不存在

**问题描述**:
当前实现完全没有考虑多标签页场景：

1. **无 storage 事件监听**: 没有监听 `localStorage` 或 `sessionStorage` 的变化
2. **各标签页独立状态**: 每个标签页有自己的 `isRefreshing` 状态
3. **无统一登出机制**: 一个标签页登出，其他标签页不知道

**影响**:
- 用户在一个标签页登录/登出，其他标签页状态不一致
- Token 刷新在一个标签页成功，其他标签页继续使用旧 token

---

### 2.10 生产级架构 ⚠️ 部分符合

**缺失的生产级特性**:

| 特性 | 当前状态 | 风险 |
|------|---------|------|
| 错误边界 | ❌ 无 | 高 |
| 重试策略 | ⚠️ 简单 | 中 |
| 超时处理 | ⚠️ 基础 | 中 |
| 日志记录 | ❌ 无 | 高 |
| 监控指标 | ❌ 无 | 高 |
| 安全头 | ❌ 无 | 高 |
| CSRF 保护 | ⚠️ 部分 | 中 |
| Rate Limiting | ❌ 无 | 中 |

---

## 3. 当前实现缺陷

### 3.1 架构缺陷

```
┌─────────────────────────────────────────────────────────┐
│                    http.ts (Axios)                       │
│  ┌─────────────────────────────────────────────────┐   │
│  │  请求拦截器                                      │   │
│  │  - Token 注入                                   │   │
│  │  - Token 过期检测                               │   │
│  │  - 刷新触发 ⚠️竞态条件                          │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  响应拦截器                                      │   │
│  │  - 401 处理 ⚠️无限重试                         │   │
│  │  - 刷新机制 ⚠️队列泄漏                         │   │
│  └─────────────────────────────────────────────────┘   │
│  ⚠️ 直接依赖 useAuthStore (过度耦合)                    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  useAuthStore (Zustand)                  │
│  ┌─────────────────────────────────────────────────┐   │
│  │  State:                                         │   │
│  │  - user, token, refreshToken                    │   │
│  │  - isAuthenticated, isLoading                   │   │
│  │  ⚠️ 缺少: tokenExpiry, refreshPromise           │   │
│  └─────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Actions:                                       │   │
│  │  - login, logout, refreshAccessToken            │   │
│  │  - setUser, setToken                           │   │
│  │  ⚠️ 包含 API 调用 (违反单一职责)                  │   │
│  └─────────────────────────────────────────────────┘   │
│  ⚠️ 依赖 authService → 循环依赖                        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  authService (API Layer)                 │
│  ⚠️ 依赖 axiosInstance → 依赖 http.ts → 循环!          │
└─────────────────────────────────────────────────────────┘
```

### 3.2 数据流缺陷

```
用户操作 → useLogin Hook → useAuthStore.login() 
    ↓
authService.login() → API 调用
    ↓
Store 更新 (set token, set user) ⚠️ 同步问题
    ↓
React 重新渲染 ⚠️ 可能获取到旧 token
    ↓
请求发送 (可能携带过期 token)
```

---

## 4. 修复方案

### 4.1 修复并发刷新问题

```typescript
// 创建 TokenManager 类
class TokenManager {
  private static instance: TokenManager;
  private refreshPromise: Promise<string> | null = null;
  private subscribers: Map<string, (token: string) => void> = new Map();
  
  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }
  
  async refreshToken(refresh: () => Promise<string>): Promise<string> {
    // 如果已有刷新中的 promise，直接返回
    if (this.refreshPromise) {
      return this.refreshPromise;
    }
    
    // 创建新的刷新 promise
    this.refreshPromise = refresh()
      .finally(() => {
        this.refreshPromise = null;
      });
    
    return this.refreshPromise;
  }
  
  subscribe(callback: (token: string) => void): string {
    const id = crypto.randomUUID();
    this.subscribers.set(id, callback);
    return id;
  }
  
  notifySubscribers(token: string): void {
    this.subscribers.forEach(callback => callback(token));
    this.subscribers.clear();
  }
}
```

### 4.2 修复无限重试问题

```typescript
// 添加重试计数器
const MAX_RETRY_COUNT = 1;

axiosInstance.interceptors.response.use(
  response => response,
  async (error) => {
    const config = error.config as any;
    
    // 检查是否已超过最大重试次数
    if (config._retryCount >= MAX_RETRY_COUNT) {
      authStore.logout();
      window.location.href = '/login';
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401 && !config._retry) {
      config._retry = true;
      config._retryCount = (config._retryCount || 0) + 1;
      
      try {
        const newToken = await tokenManager.refreshToken(() => 
          authStore.refreshAccessToken()
        );
        
        config.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(config);
      } catch (refreshError) {
        authStore.logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
```

### 4.3 修复请求队列泄漏

```typescript
// 使用 Map 替代数组 + 超时清理
class TokenRefreshManager {
  private refreshPromise: Promise<string> | null = null;
  private subscribers: Map<string, {
    callback: (token: string) => void;
    timeoutId: NodeJS.Timeout;
  }> = new Map();
  private TIMEOUT_MS = 10000;
  
  async refresh(refreshFn: () => Promise<string>): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }
    
    this.refreshPromise = refreshFn()
      .then(token => {
        this.notifyAll(token);
        return token;
      })
      .catch(error => {
        this.notifyAllWithError();
        throw error;
      })
      .finally(() => {
        this.refreshPromise = null;
      });
    
    return this.refreshPromise;
  }
  
  subscribe(callback: (token: string) => void): () => void {
    const id = crypto.randomUUID();
    const timeoutId = setTimeout(() => {
      this.subscribers.delete(id);
    }, this.TIMEOUT_MS);
    
    this.subscribers.set(id, { callback, timeoutId });
    
    // 返回取消订阅函数
    return () => {
      const entry = this.subscribers.get(id);
      if (entry) {
        clearTimeout(entry.timeoutId);
        this.subscribers.delete(id);
      }
    };
  }
  
  private notifyAll(token: string): void {
    this.subscribers.forEach(({ callback }) => callback(token));
    this.clearSubscribers();
  }
  
  private notifyAllWithError(): void {
    this.subscribers.forEach(({ callback }) => {
      callback(''); // 空字符串表示失败
    });
    this.clearSubscribers();
  }
  
  private clearSubscribers(): void {
    this.subscribers.forEach(({ timeoutId }) => clearTimeout(timeoutId));
    this.subscribers.clear();
  }
}
```

### 4.4 修复 Token 覆盖问题

```typescript
// 使用 token 版本号
interface TokenInfo {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  version: number;
}

// 在 store 中
interface AuthState {
  tokenInfo: TokenInfo | null;
  tokenVersion: number;
}

const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      tokenInfo: null,
      tokenVersion: 0,
      
      refreshAccessToken: async () => {
        const currentVersion = get().tokenVersion;
        
        const response = await authService.refreshToken();
        const newToken = response.data.accessToken;
        
        // 只有最新版本的 token 才会被设置
        if (currentVersion === get().tokenVersion) {
          set({
            tokenInfo: {
              accessToken: newToken,
              refreshToken: get().tokenInfo?.refreshToken || '',
              expiresAt: Date.now() + 15 * 60 * 1000, // 15分钟后过期
              version: currentVersion + 1,
            },
            tokenVersion: currentVersion + 1,
          });
        }
        
        return newToken;
      },
    })
  )
);
```

### 4.5 修复 Store 过度耦合

```typescript
// 分离关注点
// 1. Token Service (专门处理 token)
class TokenService {
  private storage: Storage;
  
  constructor(storage: Storage = localStorage) {
    this.storage = storage;
  }
  
  getAccessToken(): string | null {
    const data = this.storage.getItem('auth-token');
    return data ? JSON.parse(data).accessToken : null;
  }
  
  getExpiresAt(): number | null {
    const data = this.storage.getItem('auth-token');
    return data ? JSON.parse(data).expiresAt : null;
  }
  
  setTokens(tokens: { accessToken: string; refreshToken: string; expiresAt: number }): void {
    this.storage.setItem('auth-token', JSON.stringify(tokens));
  }
  
  clear(): void {
    this.storage.removeItem('auth-token');
  }
}

export const tokenService = new TokenService();

// 2. 纯状态 Store
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setLoading: (isLoading) => set({ isLoading }),
  
  login: (user, tokens) => {
    tokenService.setTokens(tokens);
    set({ user, isAuthenticated: true, isLoading: false });
  },
  
  logout: () => {
    tokenService.clear();
    set({ user: null, isAuthenticated: false, token: null });
  },
}));
```

### 4.6 修复循环依赖

```typescript
// 1. 创建独立 Token Manager (无依赖)
export class TokenManager {
  private static instance: TokenManager;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: number = 0;
  
  // ... 方法实现
  
  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }
}

// 2. Axios 配置只依赖 TokenManager
import { TokenManager } from './tokenManager';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
  const token = TokenManager.getInstance().getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 4.7 修复内存泄漏

```typescript
// 1. Store 清理
export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // ...
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        tokenInfo: state.tokenInfo,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // 检查 token 是否过期
        if (state?.tokenInfo?.expiresAt) {
          if (Date.now() > state.tokenInfo.expiresAt) {
            state.logout();
          }
        }
      },
    }
  )
);

// 2. React Query 清理
export const useLogout = () => {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      await authService.logout();
    },
    onSettled: () => {
      // 确保无论如何都清理
      queryClient.clear();
      queryClient.cancelQueries();
      logout();
    },
  });
};
```

### 4.8 修复 Stale Token 问题

```typescript
export class TokenManager {
  // ...
  
  isTokenExpiringSoon(thresholdMs: number = 5 * 60 * 1000): boolean {
    return Date.now() + thresholdMs > this.expiresAt;
  }
  
  isTokenExpired(): boolean {
    return Date.now() > this.expiresAt;
  }
  
  // 主动刷新
  async ensureValidToken(refreshFn: () => Promise<string>): Promise<string> {
    if (this.isTokenExpired() || this.isTokenExpiringSoon()) {
      return await this.refresh(refreshFn);
    }
    return this.accessToken!;
  }
}

// 请求拦截器
axiosInstance.interceptors.request.use(async (config) => {
  const token = await tokenManager.ensureValidToken(
    () => authStore.refreshAccessToken()
  );
  
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

### 4.9 实现多标签页同步

```typescript
// AuthSyncManager
class AuthSyncManager {
  private static instance: AuthSyncManager;
  private listeners: Set<(event: StorageEvent) => void> = new Set();
  
  static getInstance(): AuthSyncManager {
    if (!AuthSyncManager.instance) {
      AuthSyncManager.instance = new AuthSyncManager();
    }
    return AuthSyncManager.instance;
  }
  
  init(): void {
    window.addEventListener('storage', this.handleStorageChange);
    
    // 定期检查 token 有效性
    setInterval(() => this.checkTokenValidity(), 60000);
  }
  
  destroy(): void {
    window.removeEventListener('storage', this.handleStorageChange);
  }
  
  private handleStorageChange = (event: StorageEvent): void => {
    if (event.key === 'auth-token') {
      if (event.newValue === null) {
        // Token 被清除，登出
        authStore.logout();
        window.location.href = '/login';
      } else {
        // Token 更新，重新加载
        const tokenInfo = JSON.parse(event.newValue);
        authStore.syncToken(tokenInfo);
      }
    }
    
    if (event.key === 'auth-action') {
      // 跨标签页命令
      const action = event.newValue;
      if (action === 'logout') {
        authStore.logout();
        window.location.href = '/login';
      }
    }
  };
  
  // 广播登出到所有标签页
  broadcastLogout(): void {
    localStorage.removeItem('auth-token');
    localStorage.setItem('auth-action', 'logout');
    localStorage.removeItem('auth-action');
  }
  
  private checkTokenValidity(): void {
    const token = tokenManager.getAccessToken();
    if (token && tokenManager.isTokenExpired()) {
      this.broadcastLogout();
    }
  }
}

// 在 App.tsx 中初始化
function App() {
  useEffect(() => {
    AuthSyncManager.getInstance().init();
    return () => AuthSyncManager.getInstance().destroy();
  }, []);
  
  return (
    // ...
  );
}
```

### 4.10 增强生产级特性

```typescript
// 1. 错误边界
class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Auth Error:', error, errorInfo);
    // 上报错误
    reportError(error, errorInfo);
  }
  
  render() {
    return this.props.children;
  }
}

// 2. 增强日志
const logger = {
  info: (message: string, meta?: object) => {
    console.info(`[AUTH] ${message}`, meta);
    analytics.track('auth_info', { message, ...meta });
  },
  
  error: (message: string, error: Error, meta?: object) => {
    console.error(`[AUTH] ${message}`, error, meta);
    reportError(error, { message, ...meta });
  },
  
  warn: (message: string, meta?: object) => {
    console.warn(`[AUTH] ${message}`, meta);
  },
};

// 3. 安全头
axiosInstance.interceptors.request.use((config) => {
  // CSRF Token
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  
  // Request ID
  config.headers['X-Request-ID'] = generateUUID();
  
  return config;
});
```

---

## 5. 最佳实践架构

### 5.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Application                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    QueryProvider                          │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │              AuthSyncManager                        │  │   │
│  │  │  - Storage Event Listener                          │  │   │
│  │  │  - Cross-tab Communication                          │  │   │
│  │  │  - Token Validity Monitor                          │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                         │                                 │   │
│  │  ┌──────────────────────┴──────────────────────────┐   │   │
│  │  │              AuthContext (React)                 │   │   │
│  │  │  - User State                                   │   │   │
│  │  │  - isAuthenticated                              │   │   │
│  │  │  - Login/Logout Methods                          │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         │                                │   │
│  │  ┌──────────────────────┴──────────────────────────┐   │   │
│  │  │              Zustand Store                       │   │   │
│  │  │  - 状态管理（纯状态，不含业务逻辑）              │   │   │
│  │  │  - persist 中间件                               │   │   │
│  │  │  - 订阅机制                                      │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                    │
└────────────────────────────┼────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────┐
│                   Application Layer                             │
├────────────────────────────┼────────────────────────────────────┤
│                             │                                    │
│  ┌──────────────────────────┴──────────────────────────┐       │
│  │                 API Service Layer                     │       │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │       │
│  │  │ AuthService │ │ UserService │ │ItemsService │    │       │
│  │  └─────────────┘ └─────────────┘ └─────────────┘    │       │
│  └─────────────────────────────────────────────────────┘       │
│                            │                                    │
└────────────────────────────┼────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────┐
│                    Infrastructure Layer                         │
├────────────────────────────┼────────────────────────────────────┤
│                             │                                    │
│  ┌──────────────────────────┴──────────────────────────┐       │
│  │               Axios HTTP Client                      │       │
│  │  ┌─────────────────────────────────────────────┐   │       │
│  │  │  Interceptors                                │   │       │
│  │  │  - Request: Token Injection, CSRF           │   │       │
│  │  │  - Response: Error Handling, Token Refresh  │   │       │
│  │  └─────────────────────────────────────────────┘   │       │
│  └─────────────────────────────────────────────────────┘       │
│                            │                                    │
│  ┌──────────────────────────┴──────────────────────────┐       │
│  │               TokenManager                          │       │
│  │  - Token Storage & Retrieval                       │       │
│  │  - Expiration Management                           │       │
│  │  - Refresh Queue Management                        │       │
│  │  - Promise Deduplication                           │       │
│  └─────────────────────────────────────────────────────┘       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 文件结构

```
src/
├── auth/
│   ├── index.ts
│   ├── TokenManager.ts              # Token 管理（独立类）
│   ├── AuthSyncManager.ts           # 多标签页同步
│   ├── tokenStorage.ts              # Token 持久化
│   ├── api/
│   │   ├── auth.service.ts         # 认证 API
│   │   └── user.service.ts         # 用户 API
│   ├── store/
│   │   ├── authStore.ts            # Zustand Store
│   │   └── selectors.ts            # Store 选择器
│   ├── hooks/
│   │   ├── useAuth.ts              # 认证 Hooks
│   │   ├── useUser.ts              # 用户 Hooks
│   │   └── usePermissions.ts       # 权限 Hooks
│   ├── context/
│   │   └── AuthContext.tsx         # React Context
│   ├── components/
│   │   ├── LoginForm.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── AuthGuard.tsx
│   └── utils/
│       ├── tokenDecoder.ts
│       ├── csrf.ts
│       └── logger.ts
├── api/
│   ├── http.ts                     # Axios 实例
│   ├── interceptors/
│   │   ├── requestInterceptor.ts
│   │   └── responseInterceptor.ts
│   ├── services/
│   │   └── apiClient.ts           # API 客户端
│   └── types/
│       └── api.types.ts
└── providers/
    └── QueryProvider.tsx
```

### 5.3 核心实现代码

#### TokenManager (核心)

```typescript
// auth/TokenManager.ts
export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export class TokenManager {
  private static instance: TokenManager;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private expiresAt: number = 0;
  
  private refreshPromise: Promise<string> | null = null;
  private subscribers: Map<string, (token: string) => void> = new Map();
  private TIMEOUT_MS = 10000;
  
  private constructor() {
    this.loadFromStorage();
  }
  
  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }
  
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('auth-tokens');
      if (stored) {
        const data: TokenData = JSON.parse(stored);
        this.accessToken = data.accessToken;
        this.refreshToken = data.refreshToken;
        this.expiresAt = data.expiresAt;
      }
    } catch (error) {
      console.error('Failed to load tokens from storage:', error);
    }
  }
  
  private saveToStorage(): void {
    const data: TokenData = {
      accessToken: this.accessToken!,
      refreshToken: this.refreshToken!,
      expiresAt: this.expiresAt,
    };
    localStorage.setItem('auth-tokens', JSON.stringify(data));
    localStorage.setItem('auth-action', JSON.stringify({ type: 'TOKEN_UPDATED', data }));
    setTimeout(() => localStorage.removeItem('auth-action'), 1000);
  }
  
  private clearStorage(): void {
    localStorage.removeItem('auth-tokens');
    localStorage.setItem('auth-action', JSON.stringify({ type: 'LOGOUT' }));
    setTimeout(() => localStorage.removeItem('auth-action'), 1000);
  }
  
  setTokens(accessToken: string, refreshToken: string, expiresInSeconds: number): void {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.expiresAt = Date.now() + expiresInSeconds * 1000;
    this.saveToStorage();
  }
  
  clear(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = 0;
    this.clearStorage();
  }
  
  getAccessToken(): string | null {
    return this.accessToken;
  }
  
  getRefreshToken(): string | null {
    return this.refreshToken;
  }
  
  isExpired(): boolean {
    return Date.now() >= this.expiresAt;
  }
  
  isExpiringSoon(thresholdSeconds: number = 300): boolean {
    return Date.now() + thresholdSeconds * 1000 >= this.expiresAt;
  }
  
  async refresh(refreshFn: () => Promise<string>): Promise<string> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }
    
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }
    
    this.refreshPromise = refreshFn()
      .then((newToken) => {
        this.accessToken = newToken;
        this.expiresAt = Date.now() + 15 * 60 * 1000; // 15 分钟
        this.saveToStorage();
        this.notifySubscribers(newToken);
        return newToken;
      })
      .catch((error) => {
        this.clear();
        this.notifySubscribersWithError();
        throw error;
      })
      .finally(() => {
        this.refreshPromise = null;
      });
    
    return this.refreshPromise;
  }
  
  subscribe(callback: (token: string) => void): () => void {
    const id = crypto.randomUUID();
    const timeoutId = setTimeout(() => {
      this.subscribers.delete(id);
    }, this.TIMEOUT_MS);
    
    this.subscribers.set(id, callback);
    
    return () => {
      clearTimeout(timeoutId);
      this.subscribers.delete(id);
    };
  }
  
  private notifySubscribers(token: string): void {
    this.subscribers.forEach((callback) => callback(token));
    this.subscribers.clear();
  }
  
  private notifySubscribersWithError(): void {
    this.subscribers.forEach((callback) => callback(''));
    this.subscribers.clear();
  }
  
  syncFromStorage(): void {
    this.loadFromStorage();
  }
}

export const tokenManager = TokenManager.getInstance();
```

#### Axios 拦截器

```typescript
// api/http.ts
import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from '@/auth/TokenManager';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
const REQUEST_TIMEOUT = 15000;
const MAX_RETRY_COUNT = 1;

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _retryCount?: number;
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  async (config: RetryableConfig) => {
    // 检查 token 是否即将过期
    if (tokenManager.isExpiringSoon()) {
      try {
        const newToken = await tokenManager.refresh(() => 
          authService.refreshToken()
        );
        config.headers.Authorization = `Bearer ${newToken}`;
      } catch (error) {
        // 刷新失败，让后续逻辑处理
        console.error('Token refresh failed in request interceptor');
      }
    } else {
      const token = tokenManager.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // 添加请求 ID
    config.headers['X-Request-ID'] = crypto.randomUUID();
    
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig;
    
    if (!config) {
      return Promise.reject(error);
    }
    
    // 检查是否应该重试
    if (error.response?.status === 401 && !config._retry) {
      config._retry = true;
      config._retryCount = (config._retryCount || 0) + 1;
      
      // 防止无限重试
      if (config._retryCount > MAX_RETRY_COUNT) {
        tokenManager.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
      
      // 跳过 refresh token 请求
      if (config.url?.includes('/auth/refresh')) {
        tokenManager.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
      
      try {
        const newToken = await tokenManager.refresh(() => 
          authService.refreshToken()
        );
        
        config.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(config);
      } catch (refreshError) {
        tokenManager.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export { axiosInstance };
export default axiosInstance;
```

#### Zustand Store

```typescript
// auth/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { tokenManager } from '../TokenManager';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  login: (user: User, tokens: { accessToken: string; refreshToken: string; expiresIn: number }) => void;
  logout: () => void;
  syncFromStorage: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setLoading: (isLoading) => set({ isLoading }),
      
      login: (user, tokens) => {
        tokenManager.setTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresIn);
        set({ user, isAuthenticated: true, isLoading: false });
      },
      
      logout: () => {
        tokenManager.clear();
        set({ user: null, isAuthenticated: false, isLoading: false });
      },
      
      syncFromStorage: () => {
        tokenManager.syncFromStorage();
        const hasValidToken = !!tokenManager.getAccessToken();
        set({ isAuthenticated: hasValidToken });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.syncFromStorage();
        }
      },
    }
  )
);
```

#### 多标签页同步

```typescript
// auth/AuthSyncManager.ts
import { tokenManager } from './TokenManager';
import { useAuthStore } from './store/authStore';

type AuthAction = 
  | { type: 'TOKEN_UPDATED'; data: { accessToken: string; refreshToken: string; expiresAt: number } }
  | { type: 'LOGOUT' };

export class AuthSyncManager {
  private static instance: AuthSyncManager;
  private initialized = false;
  
  private constructor() {}
  
  static getInstance(): AuthSyncManager {
    if (!AuthSyncManager.instance) {
      AuthSyncManager.instance = new AuthSyncManager();
    }
    return AuthSyncManager.instance;
  }
  
  init(): void {
    if (this.initialized) return;
    
    window.addEventListener('storage', this.handleStorageChange);
    window.addEventListener('beforeunload', this.handleBeforeUnload);
    
    // 定期检查 token 有效性
    setInterval(() => this.checkTokenValidity(), 60000);
    
    this.initialized = true;
  }
  
  destroy(): void {
    window.removeEventListener('storage', this.handleStorageChange);
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
    this.initialized = false;
  }
  
  private handleStorageChange = (event: StorageEvent): void => {
    if (event.key === 'auth-action' && event.newValue) {
      try {
        const action: AuthAction = JSON.parse(event.newValue);
        
        switch (action.type) {
          case 'TOKEN_UPDATED':
            tokenManager.syncFromStorage();
            useAuthStore.getState().syncFromStorage();
            break;
            
          case 'LOGOUT':
            useAuthStore.getState().logout();
            break;
        }
      } catch (error) {
        console.error('Failed to parse auth action:', error);
      }
    }
  };
  
  private handleBeforeUnload = (): void => {
    // 清理逻辑
  };
  
  private checkTokenValidity(): void {
    if (tokenManager.isExpired()) {
      this.broadcastLogout();
    }
  }
  
  broadcastLogout(): void {
    localStorage.setItem('auth-action', JSON.stringify({ type: 'LOGOUT' }));
    setTimeout(() => localStorage.removeItem('auth-action'), 100);
  }
}

export const authSyncManager = AuthSyncManager.getInstance();
```

#### React Context

```typescript
// auth/context/AuthContext.tsx
import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore } from '../store/authStore';
import { authSyncManager } from '../AuthSyncManager';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, tokens: { accessToken: string; refreshToken: string; expiresIn: number }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const store = useAuthStore();
  
  useEffect(() => {
    authSyncManager.init();
    return () => authSyncManager.destroy();
  }, []);
  
  const value: AuthContextValue = {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    login: store.login,
    logout: store.logout,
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
```

---

## 6. 实施优先级

### Phase 1: 紧急修复 (1-2天)

| 优先级 | 问题 | 修复内容 | 工作量 |
|-------|------|---------|--------|
| P0 | 内存泄漏 | 清理 refreshSubscribers | 2h |
| P0 | 无限重试 | 添加 MAX_RETRY_COUNT | 1h |
| P0 | 循环依赖 | 重构 TokenManager | 4h |
| P1 | 并发刷新 | 使用 Promise deduplication | 2h |
| P1 | 多标签页 | 实现 AuthSyncManager | 4h |

### Phase 2: 架构优化 (3-5天)

| 优先级 | 问题 | 修复内容 | 工作量 |
|-------|------|---------|--------|
| P1 | Store 耦合 | 分离业务逻辑 | 4h |
| P1 | Token 版本 | 添加版本控制 | 2h |
| P2 | 日志系统 | 添加审计日志 | 3h |
| P2 | 错误边界 | 组件错误边界 | 2h |

### Phase 3: 生产级增强 (1周+)

| 优先级 | 问题 | 修复内容 | 工作量 |
|-------|------|---------|--------|
| P2 | CSRF | Token 验证 | 4h |
| P2 | 安全头 | 添加安全头 | 2h |
| P3 | 监控 | 性能监控集成 | 8h |
| P3 | 测试 | 单元测试覆盖 | 16h |

---

## 总结

当前实现存在多个高风险问题，需要立即修复：

1. **最紧急**: 循环依赖、内存泄漏、无限重试
2. **高优先级**: 并发刷新、多标签页同步
3. **中优先级**: Store 耦合、Token 版本控制

建议按照 Phase 1 → Phase 2 → Phase 3 的顺序逐步修复，确保系统稳定性。

import { tokenManager, TokenData } from './TokenManager';

export type AuthAction = 
  | { type: 'TOKEN_UPDATED'; data: TokenData }
  | { type: 'LOGOUT' }
  | { type: 'LOGIN'; data: TokenData };

export type AuthChangeListener = (action: AuthAction) => void;

export class AuthSyncManager {
  private static instance: AuthSyncManager;
  private initialized = false;
  private listeners: Set<AuthChangeListener> = new Set();
  private validityCheckInterval: NodeJS.Timeout | null = null;
  private readonly VALIDITY_CHECK_INTERVAL_MS = 60000;
  
  private constructor() {}
  
  static getInstance(): AuthSyncManager {
    if (!AuthSyncManager.instance) {
      AuthSyncManager.instance = new AuthSyncManager();
    }
    return AuthSyncManager.instance;
  }
  
  init(): void {
    if (this.initialized) {
      console.warn('[AuthSyncManager] Already initialized');
      return;
    }
    
    window.addEventListener('storage', this.handleStorageChange);
    
    this.startValidityCheck();
    
    this.initialized = true;
    console.info('[AuthSyncManager] Initialized');
  }
  
  destroy(): void {
    window.removeEventListener('storage', this.handleStorageChange);
    this.stopValidityCheck();
    this.listeners.clear();
    this.initialized = false;
    console.info('[AuthSyncManager] Destroyed');
  }
  
  private handleStorageChange = (event: StorageEvent): void => {
    if (event.key === 'auth-sync' && event.newValue) {
      this.processStorageEvent(event.newValue);
    }
    
    if (event.key === 'auth-action' && event.newValue) {
      this.processStorageEvent(event.newValue);
    }
  };
  
  private processStorageEvent(value: string): void {
    try {
      const action: AuthAction = JSON.parse(value);
      
      if (!this.isValidAction(action)) {
        return;
      }
      
      console.info('[AuthSyncManager] Received action:', action.type);
      
      switch (action.type) {
        case 'TOKEN_UPDATED':
          this.handleTokenUpdated(action.data);
          break;
          
        case 'LOGOUT':
          this.handleLogout();
          break;
          
        case 'LOGIN':
          this.handleLogin(action.data);
          break;
      }
      
      this.notifyListeners(action);
      
    } catch (error) {
      console.error('[AuthSyncManager] Failed to process storage event:', error);
    }
  }
  
  private isValidAction(action: any): action is AuthAction {
    if (!action || typeof action !== 'object') return false;
    if (!action.type || typeof action.type !== 'string') return false;
    
    switch (action.type) {
      case 'TOKEN_UPDATED':
      case 'LOGIN':
        return action.data && typeof action.data === 'object';
      case 'LOGOUT':
        return true;
      default:
        return false;
    }
  }
  
  private handleTokenUpdated(data: TokenData): void {
    tokenManager.syncFromStorage();
  }
  
  private handleLogout(): void {
    console.info('[AuthSyncManager] Received logout from another tab');
    window.location.href = '/login';
  }
  
  private handleLogin(data: TokenData): void {
    tokenManager.syncFromStorage();
  }
  
  private startValidityCheck(): void {
    this.validityCheckInterval = setInterval(() => {
      this.checkTokenValidity();
    }, this.VALIDITY_CHECK_INTERVAL_MS);
  }
  
  private stopValidityCheck(): void {
    if (this.validityCheckInterval) {
      clearInterval(this.validityCheckInterval);
      this.validityCheckInterval = null;
    }
  }
  
  private checkTokenValidity(): void {
    if (tokenManager.isExpired()) {
      console.warn('[AuthSyncManager] Token expired, broadcasting logout');
      this.broadcastLogout();
    }
  }
  
  broadcastLogout(): void {
    try {
      const action = JSON.stringify({ type: 'LOGOUT', timestamp: Date.now() });
      localStorage.setItem('auth-action', action);
      setTimeout(() => localStorage.removeItem('auth-action'), 100);
      
      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    } catch (error) {
      console.error('[AuthSyncManager] Failed to broadcast logout:', error);
      window.location.href = '/login';
    }
  }
  
  broadcastLogin(data: TokenData): void {
    try {
      const action = JSON.stringify({ type: 'LOGIN', data, timestamp: Date.now() });
      localStorage.setItem('auth-action', action);
      setTimeout(() => localStorage.removeItem('auth-action'), 100);
    } catch (error) {
      console.error('[AuthSyncManager] Failed to broadcast login:', error);
    }
  }
  
  subscribe(listener: AuthChangeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  
  private notifyListeners(action: AuthAction): void {
    this.listeners.forEach((listener) => {
      try {
        listener(action);
      } catch (error) {
        console.error('[AuthSyncManager] Listener error:', error);
      }
    });
  }
  
  isInitialized(): boolean {
    return this.initialized;
  }
}

export const authSyncManager = AuthSyncManager.getInstance();

export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface RefreshResult {
  accessToken: string;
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
      console.error('[TokenManager] Failed to load tokens from storage:', error);
    }
  }
  
  private saveToStorage(): void {
    if (!this.accessToken || !this.refreshToken) return;
    
    const data: TokenData = {
      accessToken: this.accessToken,
      refreshToken: this.refreshToken,
      expiresAt: this.expiresAt,
    };
    
    try {
      localStorage.setItem('auth-tokens', JSON.stringify(data));
      this.broadcastChange('TOKEN_UPDATED', data);
    } catch (error) {
      console.error('[TokenManager] Failed to save tokens to storage:', error);
    }
  }
  
  private clearStorage(): void {
    localStorage.removeItem('auth-tokens');
    this.broadcastChange('LOGOUT', null);
  }
  
  private broadcastChange(type: string, data: TokenData | null): void {
    try {
      const action = JSON.stringify({ type, data, timestamp: Date.now() });
      localStorage.setItem('auth-sync', action);
      setTimeout(() => localStorage.removeItem('auth-sync'), 100);
    } catch (error) {
      console.error('[TokenManager] Failed to broadcast change:', error);
    }
  }
  
  setTokens(accessToken: string, refreshToken: string, expiresInSeconds: number): void {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.expiresAt = Date.now() + expiresInSeconds * 1000;
    this.saveToStorage();
  }
  
  setAccessTokenOnly(accessToken: string, expiresInSeconds: number): void {
    this.accessToken = accessToken;
    this.expiresAt = Date.now() + expiresInSeconds * 1000;
    this.saveToStorage();
  }
  
  clear(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.expiresAt = 0;
    this.refreshPromise = null;
    this.clearStorage();
  }
  
  getAccessToken(): string | null {
    return this.accessToken;
  }
  
  getRefreshToken(): string | null {
    return this.refreshToken;
  }
  
  getExpiresAt(): number {
    return this.expiresAt;
  }
  
  isExpired(): boolean {
    return Date.now() >= this.expiresAt;
  }
  
  isExpiringSoon(thresholdSeconds: number = 300): boolean {
    return Date.now() + thresholdSeconds * 1000 >= this.expiresAt;
  }
  
  hasValidToken(): boolean {
    return !!this.accessToken && !this.isExpired();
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
        this.expiresAt = Date.now() + 15 * 60 * 1000;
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
    this.subscribers.forEach((callback) => {
      try {
        callback(token);
      } catch (error) {
        console.error('[TokenManager] Subscriber callback error:', error);
      }
    });
    this.subscribers.clear();
  }
  
  private notifySubscribersWithError(): void {
    this.subscribers.forEach((callback) => {
      try {
        callback('');
      } catch (error) {
        console.error('[TokenManager] Subscriber callback error:', error);
      }
    });
    this.subscribers.clear();
  }
  
  syncFromStorage(): void {
    this.loadFromStorage();
  }
  
  getTokenInfo(): TokenData | null {
    if (!this.accessToken || !this.refreshToken) return null;
    return {
      accessToken: this.accessToken,
      refreshToken: this.refreshToken,
      expiresAt: this.expiresAt,
    };
  }
  
  getTimeUntilExpiry(): number {
    return Math.max(0, this.expiresAt - Date.now());
  }
  
  decodeToken(token?: string): Record<string, any> | null {
    const tokenToDecode = token || this.accessToken;
    if (!tokenToDecode) return null;
    
    try {
      const base64Url = tokenToDecode.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('[TokenManager] Failed to decode token:', error);
      return null;
    }
  }
}

export const tokenManager = TokenManager.getInstance();

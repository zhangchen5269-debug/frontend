import { QueryKeyFactory, createQueryKeyFactory, KeySuffix } from './queryKeyFactory';
import type { User, UserProfile } from '@/types/user';
import type { PaginationParams } from '@/types/api';

/**
 * Auth Query Key Factory
 */
export const authQueryKeys = createQueryKeyFactory<User, string, never, never>(
  'auth',
  5 * 60 * 1000, // 5 minutes stale time
  10 * 60 * 1000 // 10 minutes cache time
);

// Extend with auth-specific methods
const authKeysExtension = {
  ...authQueryKeys,

  // User profile key
  profile: () => authQueryKeys.custom(KeySuffix.ALL, 'profile'),

  // Avatar keys
  avatar: {
    all: () => authQueryKeys.custom(KeySuffix.ALL, 'avatar'),
    upload: () => authQueryKeys.custom(KeySuffix.ALL, 'avatar', 'upload'),
  },

  // Preferences keys
  preferences: {
    all: () => authQueryKeys.custom(KeySuffix.ALL, 'preferences'),
    update: () => authQueryKeys.custom(KeySuffix.ALL, 'preferences', 'update'),
  },

  // Verification keys
  verification: {
    email: () => authQueryKeys.custom(KeySuffix.ALL, 'verification', 'email'),
    phone: () => authQueryKeys.custom(KeySuffix.ALL, 'verification', 'phone'),
    resend: (type: 'email' | 'phone') => 
      authQueryKeys.custom(KeySuffix.ALL, 'verification', 'resend', type),
  },

  // Password keys
  password: {
    change: () => authQueryKeys.custom(KeySuffix.ALL, 'password', 'change'),
    forgot: () => authQueryKeys.custom(KeySuffix.ALL, 'password', 'forgot'),
    reset: () => authQueryKeys.custom(KeySuffix.ALL, 'password', 'reset'),
  },

  // Session keys
  session: {
    current: () => authQueryKeys.custom(KeySuffix.ALL, 'session', 'current'),
    refresh: () => authQueryKeys.custom(KeySuffix.ALL, 'session', 'refresh'),
    logout: () => authQueryKeys.custom(KeySuffix.ALL, 'session', 'logout'),
  },
};

export const authKeys = authKeysExtension;

export type AuthQueryKeys = typeof authKeys;

export default authKeys;

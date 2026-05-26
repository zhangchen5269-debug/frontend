import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Notification } from '@/types'
import { authService } from '@/api'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  token: string | null
  refreshToken: string | null
}

interface AuthActions {
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setRefreshToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hasPermission: (permission: string) => boolean
  refreshAccessToken: () => Promise<string>
}

const rolePermissions: Record<string, string[]> = {
  admin: ['*'],
  user: ['read', 'write'],
  guest: ['read'],
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      token: null,
      refreshToken: null,

      setUser: (user) => set({ user, isAuthenticated: !!user }),

      setToken: (token) => set({ token }),

      setRefreshToken: (refreshToken) => set({ refreshToken }),

      setLoading: (isLoading) => set({ isLoading }),

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await authService.login({ email, password })
          const { accessToken, refreshToken, user } = response.data
          set({
            user,
            token: accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => set({ user: null, isAuthenticated: false, token: null, refreshToken: null }),

      hasPermission: (permission: string) => {
        const { user } = get()
        if (!user) return false
        const permissions = rolePermissions[user.role] || []
        return permissions.includes('*') || permissions.includes(permission)
      },

      refreshAccessToken: async () => {
        const { refreshToken: storedRefreshToken } = get()
        if (!storedRefreshToken) {
          throw new Error('No refresh token available')
        }
        
        const response = await authService.refreshToken()
        const newToken = response.data.accessToken
        set({ token: newToken })
        return newToken
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

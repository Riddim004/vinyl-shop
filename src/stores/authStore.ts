import { create } from 'zustand'
import { apiFetch } from '@/lib/api'
import type { AdminInfo, UserInfo } from '@/types/models'

type AuthState = {
    user: UserInfo | null
    admin: AdminInfo | null
    loading: boolean
    initialized: boolean
    error: string | null
    refresh: () => Promise<void>
    loginUser: (payload: { usernameOrEmail: string; password: string }) => Promise<void>
    registerUser: (payload: {
        username: string
        email: string
        fullName: string
        password: string
        confirmPassword: string
        ageConfirmed: boolean
        feePaid: boolean
    }) => Promise<void>
    loginAdmin: (payload: { username: string; password: string }) => Promise<void>
    logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    admin: null,
    loading: false,
    initialized: false,
    error: null,
    refresh: async () => {
        set({ loading: true, error: null })
        try {
            const [userRes, adminRes] = await Promise.all([
                apiFetch<{ user: UserInfo | null }>('/api/auth/me'),
                apiFetch<{ admin: AdminInfo | null }>('/api/admin-auth/me'),
            ])
            set({ user: userRes.user, admin: adminRes.admin, loading: false, initialized: true })
        } catch (e) {
            set({
                loading: false,
                initialized: true,
                error: e instanceof Error ? e.message : 'Failed to refresh session.',
            })
        }
    },
    loginUser: async (payload) => {
        set({ loading: true, error: null })
        try {
            await apiFetch<{ user: UserInfo }>('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify(payload),
            })
            await get().refresh()
        } catch (e) {
            set({ loading: false, error: e instanceof Error ? e.message : 'Login failed.' })
            throw e
        }
    },
    registerUser: async (payload) => {
        set({ loading: true, error: null })
        try {
            await apiFetch<{ user: UserInfo }>('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify(payload),
            })
            await get().refresh()
        } catch (e) {
            set({ loading: false, error: e instanceof Error ? e.message : 'Registration failed.' })
            throw e
        }
    },
    loginAdmin: async (payload) => {
        set({ loading: true, error: null })
        try {
            await apiFetch<{ admin: AdminInfo }>('/api/admin-auth/login', {
                method: 'POST',
                body: JSON.stringify(payload),
            })
            await get().refresh()
        } catch (e) {
            set({ loading: false, error: e instanceof Error ? e.message : 'Admin login failed.' })
            throw e
        }
    },
    logout: async () => {
        set({ loading: true, error: null })
        try {
            if (get().admin) {
                await apiFetch<Record<string, never>>('/api/admin-auth/logout', { method: 'POST' })
            } else {
                await apiFetch<Record<string, never>>('/api/auth/logout', { method: 'POST' })
            }
            await get().refresh()
        } catch (e) {
            set({ loading: false, error: e instanceof Error ? e.message : 'Logout failed.' })
            throw e
        }
    },
}))


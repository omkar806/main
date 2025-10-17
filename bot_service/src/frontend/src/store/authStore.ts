import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

interface Decoded { exp?: number; sub?: string; }
interface User { id?: string; email?: string; full_name?: string; role?: string; }
interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  user?: User | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  setTokens: (access: string, refresh?: string, exp?: number) => void;
  setUser: (u: User | null) => void;
  logout: () => void;
  restore: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: undefined,
  refreshToken: undefined,
  expiresAt: undefined,
  user: null,
  isAuthenticated: false,
  hydrated: false,
  setTokens: (access, refresh, exp) => {
    let decoded: Decoded = {};
    try { decoded = jwtDecode(access); } catch { /* noop */ }
    const expiresAt = exp || decoded.exp || Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem('auth_tokens', JSON.stringify({ access, refresh, expiresAt }));
    set({ accessToken: access, refreshToken: refresh, expiresAt, isAuthenticated: true });
  },
  setUser: (u) => set({ user: u }),
  logout: () => { localStorage.removeItem('auth_tokens'); set({ accessToken: undefined, refreshToken: undefined, user: null, isAuthenticated: false }); },
  restore: () => {
    const raw = localStorage.getItem('auth_tokens');
    if (!raw) { set({ hydrated: true }); return; }
    try {
      const { access, refresh, expiresAt } = JSON.parse(raw);
      if (expiresAt * 1000 > Date.now()) {
        set({ accessToken: access, refreshToken: refresh, expiresAt, isAuthenticated: true, hydrated: true });
      } else { localStorage.removeItem('auth_tokens'); set({ hydrated: true }); }
    } catch { /* ignore */ }
    finally { set({ hydrated: true }); }
  },
}));

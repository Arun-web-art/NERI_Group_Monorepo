import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AdminUser, ActiveSession } from '@/types';
import { identifyUser, resetAnalytics } from '@/lib/analytics';
import { TOKEN_KEY, AUTH_STORE_KEY } from '@/lib/constants';

// ─── Auth Store ───────────────────────────────────────────────────────────────
interface AuthStore {
  isAuthenticated: boolean;
  user: AdminUser | null;
  token: string | null;
  sessionId: string | null;
  mfaVerified: boolean;
  login: (token: string, user: AdminUser, sessionId?: string) => void;
  logout: () => void;
  setMfaVerified: (verified: boolean) => void;
  updateUser: (user: Partial<AdminUser>) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      sessionId: null,
      mfaVerified: false,

      login: (token, user, sessionId) => {
        localStorage.setItem(TOKEN_KEY, token);
        set({ isAuthenticated: true, user, token, sessionId: sessionId ?? null, mfaVerified: false });
        // Identify in analytics
        identifyUser(user.id, { email: user.email, role: user.role, name: user.name });
      },

      logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        resetAnalytics();
        set({ isAuthenticated: false, user: null, token: null, sessionId: null, mfaVerified: false });
      },

      setMfaVerified: (verified) => set({ mfaVerified: verified }),

      updateUser: (partial) => {
        const current = get().user;
        if (current) set({ user: { ...current, ...partial } });
      },
    }),
    {
      name: AUTH_STORE_KEY,
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        token: state.token,
        sessionId: state.sessionId,
      }),
    },
  ),
);

// ─── UI Store ─────────────────────────────────────────────────────────────────
interface UIStore {
  sidebarOpen: boolean;
  activeModal: string | null;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (id: string) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  activeModal: null,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),
}));

// ─── Security / Session Store ─────────────────────────────────────────────────
interface SecurityStore {
  sessions: ActiveSession[];
  setSessions: (sessions: ActiveSession[]) => void;
  revokeSession: (sessionId: string) => void;
}

export const useSecurityStore = create<SecurityStore>((set) => ({
  sessions: [],
  setSessions: (sessions) => set({ sessions }),
  revokeSession: (sessionId) =>
    set((s) => ({ sessions: s.sessions.filter((sess) => sess.id !== sessionId) })),
}));

import { normalizeApiBaseUrl } from '@neri/config';
import { supabase } from '@/lib/supabase';
import { TOKEN_KEY } from '@/lib/constants';
import type { ApiResponse, AdminUser, ActiveSession, MFAStatus } from '@/types';

const API_BASE = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL, 'http://localhost:4000');

// ─── Helpers ──────────────────────────────────────────────────────────────────
function mapSupabaseUser(user: any): AdminUser {
  return {
    id: user.id,
    email: user.email ?? '',
    name: user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'Admin',
    role: user.user_metadata?.role ?? user.app_metadata?.role ?? 'admin',
  };
}

// ─── Password Auth ────────────────────────────────────────────────────────────
export const supabaseAuth = {
  async signInWithPassword(
    email: string,
    password: string,
  ): Promise<ApiResponse<{ token: string; user: AdminUser }>> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      return { success: false, error: error?.message || 'Authentication failed' };
    }
    return {
      success: true,
      data: {
        token: data.session.access_token,
        user: mapSupabaseUser(data.user),
      },
    };
  },

  // ─── Google OAuth ────────────────────────────────────────────────────────────
  async signInWithGoogle(): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  // ─── Apple OAuth ─────────────────────────────────────────────────────────────
  async signInWithApple(): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  // ─── OTP (Magic Link) ─────────────────────────────────────────────────────────
  async sendOTP(email: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        shouldCreateUser: false, // only existing admin users
      },
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async verifyOTP(email: string, token: string): Promise<ApiResponse<{ token: string; user: AdminUser }>> {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error || !data.session) {
      return { success: false, error: error?.message || 'Invalid or expired code' };
    }
    return {
      success: true,
      data: {
        token: data.session.access_token,
        user: mapSupabaseUser(data.user),
      },
    };
  },

  // ─── Password Reset ───────────────────────────────────────────────────────────
  async sendPasswordReset(email: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async updatePassword(newPassword: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  // ─── MFA / TOTP ───────────────────────────────────────────────────────────────
  async enrollMFA(): Promise<ApiResponse<{ qrCode: string; secret: string; factorId: string }>> {
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    if (error || !data) return { success: false, error: error?.message || 'MFA enrollment failed' };
    return {
      success: true,
      data: {
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
        factorId: data.id,
      },
    };
  },

  async verifyMFA(factorId: string, code: string): Promise<ApiResponse<void>> {
    const { data: challenge, error: cErr } = await supabase.auth.mfa.challenge({ factorId });
    if (cErr || !challenge) return { success: false, error: cErr?.message || 'Challenge failed' };

    const { error: vErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code,
    });
    if (vErr) return { success: false, error: vErr.message };
    return { success: true };
  },

  async unenrollMFA(factorId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async getMFAStatus(): Promise<ApiResponse<MFAStatus>> {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) return { success: false, error: error.message };
    const totpFactor = data?.totp?.[0];
    return {
      success: true,
      data: {
        enabled: !!totpFactor && totpFactor.status === 'verified',
        type: totpFactor ? 'totp' : undefined,
        enrolledAt: totpFactor?.created_at,
      },
    };
  },

  // ─── Session management ───────────────────────────────────────────────────────
  async getCurrentSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },

  async signOutAllDevices(): Promise<void> {
    await supabase.auth.signOut({ scope: 'global' });
  },

  // ─── Listen to auth state ─────────────────────────────────────────────────────
  onAuthStateChange(callback: (event: string, session: any) => void) {
    const { data } = supabase.auth.onAuthStateChange(callback);
    return data.subscription;
  },
};

// ─── Session tracking (via backend) ──────────────────────────────────────────
export const sessionService = {
  async getActiveSessions(): Promise<ApiResponse<ActiveSession[]>> {
    try {
      // Supabase doesn't expose other sessions directly; this calls our backend
      // which reads supabase_sessions or a custom sessions table
      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(
        `${API_BASE}/api/admin/auth/sessions`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) throw new Error('Failed to load sessions');
      const data = await res.json();
      return { success: true, data: data.sessions };
    } catch {
      // Fall back — return current session only
      const session = await supabaseAuth.getCurrentSession();
      if (!session) return { success: true, data: [] };
      const current: ActiveSession = {
        id: session.access_token.slice(-12),
        userId: session.user.id,
        deviceName: 'Current Device',
        browser: navigator.userAgent.split(') ')[0].split('(')[1] || 'Unknown',
        os: navigator.platform || 'Unknown',
        ipAddress: '—',
        createdAt: new Date(session.user.created_at).toISOString(),
        lastActiveAt: new Date().toISOString(),
        isCurrent: true,
      };
      return { success: true, data: [current] };
    }
  },

  async revokeSession(sessionId: string): Promise<ApiResponse<void>> {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(
        `${API_BASE}/api/admin/auth/sessions/${sessionId}`,
        { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) throw new Error('Revocation failed');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  },
};

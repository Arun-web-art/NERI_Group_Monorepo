import axios from 'axios';
import { normalizeApiBaseUrl } from '@neri/config';
import { TOKEN_KEY } from '@/lib/constants';
import { supabase } from '@/lib/supabase';
import type {
  NeriCard, Pick, ProofSummary, ProofDataPoint,
  Subscriber, EarlyAccessUser, ContactInquiry,
  DashboardStats, ApiResponse, PaginatedResponse,
  CreatePickForm, UpdatePickStatusForm, LoginForm, AdminUser,
} from '@/types';

// Base URL points to the same backend as frontend
const API_BASE = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL, 'http://localhost:4000');
const DASHBOARD_API = normalizeApiBaseUrl(import.meta.env.VITE_DASHBOARD_API_URL, API_BASE);

const client = axios.create({
  baseURL: DASHBOARD_API,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Auth interceptor — reads live Supabase session to avoid stale token on refresh
client.interceptors.request.use(async (config) => {
  try {
    const { data } = await supabase.auth.getSession();
    const liveToken = data.session?.access_token;
    if (liveToken) {
      config.headers.Authorization = `Bearer ${liveToken}`;
      // Keep localStorage in sync for services that read it directly
      localStorage.setItem(TOKEN_KEY, liveToken);
    }
  } catch {
    // Fallback to stored token if Supabase session read fails
    const fallbackToken = localStorage.getItem(TOKEN_KEY);
    if (fallbackToken) config.headers.Authorization = `Bearer ${fallbackToken}`;
  }
  return config;
});

// Response interceptor — auto-logout on 401
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authService = {
  async login(form: LoginForm): Promise<ApiResponse<{ token: string; user: AdminUser }>> {
    try {
      const { data } = await client.post('/api/admin/auth/login', form);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Login failed' };
    }
  },

  async logout(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY);
  },

  async me(): Promise<ApiResponse<AdminUser>> {
    try {
      const { data } = await client.get('/api/admin/auth/me');
      return { success: true, data };
    } catch {
      return { success: false, error: 'Not authenticated' };
    }
  },
};

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export const dashboardService = {
  async getStats(): Promise<ApiResponse<DashboardStats>> {
    try {
      const { data } = await client.get('/api/admin/dashboard/stats');
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load stats' };
    }
  },
};

// ─── Cards / Picks ────────────────────────────────────────────────────────────

export const cardsService = {
  async getTodayCard(): Promise<ApiResponse<NeriCard>> {
    try {
      const { data } = await client.get('/api/cards/today');
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load today\'s card' };
    }
  },

  async getArchive(params?: { page?: number; limit?: number; date?: string }): Promise<ApiResponse<PaginatedResponse<NeriCard>>> {
    try {
      const { data } = await client.get('/api/cards/archive', { params });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load archive' };
    }
  },

  async createPick(cardId: string | null, form: CreatePickForm): Promise<ApiResponse<Pick>> {
    try {
      const { data } = await client.post('/api/admin/picks', { ...form, cardId });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to create pick' };
    }
  },

  async updatePickStatus(pickId: string, form: UpdatePickStatusForm): Promise<ApiResponse<Pick>> {
    try {
      const { data } = await client.patch(`/api/admin/picks/${pickId}/status`, form);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to update pick' };
    }
  },

  async deletePick(pickId: string): Promise<ApiResponse<void>> {
    try {
      await client.delete(`/api/admin/picks/${pickId}`);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to delete pick' };
    }
  },

  async publishCard(cardId: string): Promise<ApiResponse<NeriCard>> {
    try {
      const { data } = await client.post(`/api/admin/cards/${cardId}/publish`);
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to publish card' };
    }
  },
};

// ─── Proof / Analytics ────────────────────────────────────────────────────────

export const proofService = {
  async getSummary(): Promise<ApiResponse<ProofSummary>> {
    try {
      const { data } = await client.get('/api/proof/summary');
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load proof summary' };
    }
  },

  async getHistory(params?: { period?: 'week' | 'month' | 'year' | 'all' }): Promise<ApiResponse<ProofDataPoint[]>> {
    try {
      const { data } = await client.get('/api/proof/history', { params });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load proof history' };
    }
  },
};

// ─── Subscribers ──────────────────────────────────────────────────────────────

export const subscribersService = {
  async getAll(params?: { page?: number; status?: string }): Promise<ApiResponse<PaginatedResponse<Subscriber>>> {
    try {
      const { data } = await client.get('/api/admin/subscribers', { params });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load subscribers' };
    }
  },
};

// ─── Early Access / Waitlist ──────────────────────────────────────────────────

export const waitlistService = {
  async getAll(params?: { page?: number; status?: string }): Promise<ApiResponse<PaginatedResponse<EarlyAccessUser>>> {
    try {
      const { data } = await client.get('/api/admin/waitlist', { params });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load waitlist' };
    }
  },

  async updateStatus(id: string, status: string): Promise<ApiResponse<EarlyAccessUser>> {
    try {
      const { data } = await client.patch(`/api/admin/waitlist/${id}`, { status });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to update status' };
    }
  },

  async exportCSV(): Promise<void> {
    const token = localStorage.getItem(TOKEN_KEY);
    const url = `${DASHBOARD_API}/api/admin/waitlist/export`;
    const a = document.createElement('a');
    a.href = `${url}?token=${token}`;
    a.download = `neri-waitlist-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  },
};

// ─── Contact Inquiries ────────────────────────────────────────────────────────

export const contactService = {
  async getAll(params?: { page?: number; read?: boolean }): Promise<ApiResponse<PaginatedResponse<ContactInquiry>>> {
    try {
      const { data } = await client.get('/api/admin/contacts', { params });
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || 'Failed to load contacts' };
    }
  },

  async markRead(id: string): Promise<ApiResponse<void>> {
    try {
      await client.patch(`/api/admin/contacts/${id}/read`);
      return { success: true };
    } catch {
      return { success: false };
    }
  },
};

export default client;

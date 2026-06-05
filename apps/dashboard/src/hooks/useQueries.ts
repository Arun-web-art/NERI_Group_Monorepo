import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  dashboardService, cardsService, proofService,
  subscribersService, waitlistService, contactService,
} from '@/services/api';
import type { CreatePickForm, UpdatePickStatusForm } from '@/types';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const QK = {
  stats: ['dashboard', 'stats'],
  todayCard: ['cards', 'today'],
  archive: (page: number) => ['cards', 'archive', page],
  proofSummary: ['proof', 'summary'],
  proofHistory: (period: string) => ['proof', 'history', period],
  subscribers: (page: number) => ['subscribers', page],
  waitlist: (page: number) => ['waitlist', page],
  contacts: (page: number) => ['contacts', page],
} as const;

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function useDashboardStats() {
  return useQuery({
    queryKey: QK.stats,
    queryFn: () => dashboardService.getStats(),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
}

// ─── Cards / Picks ────────────────────────────────────────────────────────────
export function useTodayCard() {
  return useQuery({
    queryKey: QK.todayCard,
    queryFn: () => cardsService.getTodayCard(),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useArchive(page = 1) {
  return useQuery({
    queryKey: QK.archive(page),
    queryFn: () => cardsService.getArchive({ page, limit: 10 }),
    staleTime: 120_000,
  });
}

export function useCreatePick() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ cardId, form }: { cardId: string | null; form: CreatePickForm }) =>
      cardsService.createPick(cardId, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.todayCard });
    },
  });
}

export function useUpdatePickStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ pickId, form }: { pickId: string; form: UpdatePickStatusForm }) =>
      cardsService.updatePickStatus(pickId, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.todayCard });
      qc.invalidateQueries({ queryKey: QK.proofSummary });
    },
  });
}

export function useDeletePick() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pickId: string) => cardsService.deletePick(pickId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.todayCard });
    },
  });
}

export function usePublishCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardsService.publishCard(cardId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.todayCard });
    },
  });
}

// ─── Proof ────────────────────────────────────────────────────────────────────
export function useProofSummary() {
  return useQuery({
    queryKey: QK.proofSummary,
    queryFn: () => proofService.getSummary(),
    staleTime: 60_000,
  });
}

export function useProofHistory(period: 'week' | 'month' | 'year' | 'all' = 'month') {
  return useQuery({
    queryKey: QK.proofHistory(period),
    queryFn: () => proofService.getHistory({ period }),
    staleTime: 60_000,
  });
}

// ─── Subscribers ──────────────────────────────────────────────────────────────
export function useSubscribers(page = 1) {
  return useQuery({
    queryKey: QK.subscribers(page),
    queryFn: () => subscribersService.getAll({ page }),
    staleTime: 60_000,
  });
}

// ─── Waitlist ─────────────────────────────────────────────────────────────────
export function useWaitlist(page = 1) {
  return useQuery({
    queryKey: QK.waitlist(page),
    queryFn: () => waitlistService.getAll({ page }),
    staleTime: 60_000,
  });
}

export function useUpdateWaitlistStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      waitlistService.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['waitlist'] });
    },
  });
}

// ─── Contacts ─────────────────────────────────────────────────────────────────
export function useContacts(page = 1) {
  return useQuery({
    queryKey: QK.contacts(page),
    queryFn: () => contactService.getAll({ page }),
    staleTime: 30_000,
  });
}

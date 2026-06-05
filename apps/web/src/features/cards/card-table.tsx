"use client";

import { Clock, Gauge } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/neri-os/empty-state";
import { ErrorState } from "@/components/neri-os/error-state";
import { StatusBadge } from "@/components/neri-os/status-badge";
import { useTodayCards } from "@/hooks/use-cards";
import type { NeriCard } from "@neri/types";
import { formatDateTime, formatUnits } from "@/utils/format";

export function CardTable({ cards, loading }: { cards?: NeriCard[]; loading?: boolean }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-16 rounded-lg bg-white/10" />
        ))}
      </div>
    );
  }

  if (!cards?.length) {
    return <EmptyState title="No published card yet" copy="Once the backend publishes today's intelligence card, it will appear here automatically." />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-white/10">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead>Sport</TableHead>
            <TableHead>Matchup</TableHead>
            <TableHead>Pick</TableHead>
            <TableHead>Odds</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead>Units</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cards.map((card) => (
            <TableRow key={card.id} className="border-white/10">
              <TableCell className="font-medium text-white">{card.sport}</TableCell>
              <TableCell className="min-w-52 text-slate-200">{card.matchup}</TableCell>
              <TableCell className="font-semibold text-orange-200">{card.pick}</TableCell>
              <TableCell className="font-mono">{card.odds}</TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-2"><Gauge className="h-4 w-4 text-blue-300" />{card.confidence}%</span>
              </TableCell>
              <TableCell className="font-mono">{formatUnits(card.units)}</TableCell>
              <TableCell><StatusBadge status={card.status} /></TableCell>
              <TableCell className="text-slate-400">
                <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" />{formatDateTime(card.timestamp)}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function TodayCardPanel() {
  const { data, isLoading, error } = useTodayCards();

  if (error) return <ErrorState error={error} />;

  return <CardTable cards={data} loading={isLoading} />;
}

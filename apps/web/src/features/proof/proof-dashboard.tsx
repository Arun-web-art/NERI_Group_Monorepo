"use client";

import { Award, Percent, Sigma, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/neri-os/empty-state";
import { ErrorState } from "@/components/neri-os/error-state";
import { MetricCard } from "@/components/neri-os/metric-card";
import { UnitChart } from "@/components/neri-os/unit-chart";
import { useProofHistory, useProofSummary } from "@/hooks/use-proof";
import { formatPercent, formatUnits } from "@/utils/format";

export function ProofDashboard({ preview = false }: { preview?: boolean }) {
  const summary = useProofSummary();
  const history = useProofHistory();

  if (summary.error) return <ErrorState error={summary.error} />;

  if (summary.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-lg bg-white/10" />)}
      </div>
    );
  }

  if (!summary.data) {
    return <EmptyState title="Proof wall waiting for backend data" copy="The performance summary endpoint will populate daily, weekly, monthly, yearly, ROI, and streak metrics." />;
  }

  const metrics = [
    { label: "Today", value: `${summary.data.today.record} (${formatUnits(summary.data.today.units)})`, icon: Zap },
    { label: "Week", value: `${summary.data.week.record} (${formatUnits(summary.data.week.units)})`, icon: Award },
    { label: "Month", value: `${summary.data.month.record} (${formatUnits(summary.data.month.units)})`, icon: Sigma },
    { label: "ROI", value: formatPercent(summary.data.roi), icon: Percent },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} label={metric.label} value={metric.value} detail="Publicly tracked performance" />
        ))}
      </div>
      <div className="neri-glass rounded-lg p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Rolling Units</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">{formatUnits(summary.data.totalUnits)} total tracked</h3>
          </div>
          <div className="metric-chip rounded-md px-4 py-2 text-sm text-slate-200">
            {summary.data.streak.label}: {summary.data.streak.count}
          </div>
        </div>
        {history.error ? <ErrorState error={history.error} /> : null}
        {history.data?.length ? (
          <UnitChart data={history.data} compact={preview} />
        ) : (
          <EmptyState title="History feed not loaded" copy="Connect /api/proof/history to render the animated rolling unit graph." />
        )}
      </div>
      {!preview && summary.data.year ? (
        <div className="grid gap-4 md:grid-cols-3">
          <MetricCard label="Year" value={`${summary.data.year.record} (${formatUnits(summary.data.year.units)})`} />
          <MetricCard label="Win Percentage" value={formatPercent(summary.data.winPercentage)} />
          <MetricCard label="Streak System" value={`${summary.data.streak.count}`} detail={summary.data.streak.label} />
        </div>
      ) : null}
    </div>
  );
}

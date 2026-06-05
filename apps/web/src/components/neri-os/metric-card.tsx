import { TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <Card className="neri-glass rounded-lg border-white/10 bg-transparent">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
          <TrendingUp className="h-4 w-4 text-blue-300" />
        </div>
        <p className="mt-4 font-mono text-3xl font-semibold text-white">{value}</p>
        {detail ? <p className="mt-2 text-sm text-slate-400">{detail}</p> : null}
      </CardContent>
    </Card>
  );
}

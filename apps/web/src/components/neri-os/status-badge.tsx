import { Badge } from "@/components/ui/badge";
import type { ResultStatus } from "@neri/types";
import { cn } from "@/lib/utils";

const statusClass: Record<ResultStatus, string> = {
  Pending: "border-blue-300/30 bg-blue-400/10 text-blue-200",
  Win: "border-emerald-300/30 bg-emerald-400/10 text-emerald-200",
  Loss: "border-red-300/30 bg-red-400/10 text-red-200",
  Push: "border-slate-300/30 bg-slate-400/10 text-slate-200",
};

export function StatusBadge({ status }: { status: ResultStatus }) {
  return <Badge className={cn("rounded-md border", statusClass[status])}>{status}</Badge>;
}

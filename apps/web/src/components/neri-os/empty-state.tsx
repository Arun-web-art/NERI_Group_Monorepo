import { Activity } from "lucide-react";

export function EmptyState({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="neri-glass flex min-h-48 flex-col items-center justify-center rounded-lg p-8 text-center">
      <Activity className="h-8 w-8 text-orange-300" />
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-400">{copy}</p>
    </div>
  );
}

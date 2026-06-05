import { AlertTriangle } from "lucide-react";
import { getApiMessage } from "@/services/api-client";

export function ErrorState({ error }: { error: unknown }) {
  return (
    <div className="rounded-lg border border-orange-300/25 bg-orange-500/10 p-5 text-sm text-orange-100">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5" />
        <p className="font-medium">Backend feed unavailable</p>
      </div>
      <p className="mt-2 text-orange-100/75">{getApiMessage(error)}</p>
    </div>
  );
}

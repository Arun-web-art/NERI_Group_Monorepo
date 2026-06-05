"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorState } from "@/components/neri-os/error-state";
import { CardTable } from "@/features/cards/card-table";
import { useArchiveCards } from "@/hooks/use-cards";
import { useFilterStore } from "@/store/filter-store";

export function ArchiveBrowser() {
  const filters = useFilterStore((state) => state.archiveFilters);
  const setFilters = useFilterStore((state) => state.setArchiveFilters);
  const { data, isLoading, error } = useArchiveCards(filters);

  return (
    <div className="space-y-5">
      <div className="neri-glass grid gap-3 rounded-lg p-4 md:grid-cols-[1fr_180px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <Input
            value={filters.query ?? ""}
            onChange={(event) => setFilters({ ...filters, query: event.target.value })}
            className="pl-9"
            placeholder="Search matchup or pick"
          />
        </div>
        <Input
          type="date"
          value={filters.from ?? ""}
          onChange={(event) => setFilters({ ...filters, from: event.target.value })}
        />
        <Select
          value={filters.status ?? "all"}
          onValueChange={(value) =>
            setFilters({
              ...filters,
              status: value === "all" ? undefined : (value as "Pending" | "Win" | "Loss" | "Push"),
            })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Result status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Results</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Win">Win</SelectItem>
            <SelectItem value="Loss">Loss</SelectItem>
            <SelectItem value="Push">Push</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {error ? <ErrorState error={error} /> : <CardTable cards={data} loading={isLoading} />}
    </div>
  );
}

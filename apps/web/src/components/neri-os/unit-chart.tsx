"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ProofPoint } from "@neri/types";

export function UnitChart({ data, compact = false }: { data: ProofPoint[]; compact?: boolean }) {
  return (
    <div className={compact ? "h-44" : "h-80"}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 0, right: 8, top: 16, bottom: 0 }}>
          <defs>
            <linearGradient id="unitGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f26a21" stopOpacity={0.55} />
              <stop offset="95%" stopColor="#4aa3ff" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickLine={false} axisLine={false} width={36} />
          <Tooltip
            contentStyle={{
              background: "#07111f",
              border: "1px solid rgba(255,255,255,.12)",
              borderRadius: 8,
              color: "#fff",
            }}
          />
          <Area
            type="monotone"
            dataKey="cumulativeUnits"
            stroke="#f26a21"
            strokeWidth={2}
            fill="url(#unitGlow)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

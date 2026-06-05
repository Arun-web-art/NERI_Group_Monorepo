import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import type { ProofDataPoint } from '@/types';

// ─── Cumulative Units Area Chart ──────────────────────────────────────────────
interface UnitsChartProps {
  data: ProofDataPoint[];
  height?: number;
}

export function CumulativeUnitsChart({ data, height = 260 }: UnitsChartProps) {
  const isPositive = data.length > 0 && data[data.length - 1].cumulative >= 0;
  const color = isPositive ? '#00D2C6' : '#F06423';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gradUnits" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: '#93A4B4' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: '#93A4B4' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}u`}
        />
        <Tooltip
          contentStyle={{
            background: '#0B1823',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
            color: '#E8EDF2',
            fontSize: 12,
          }}
          formatter={(value: number) => [`${value > 0 ? '+' : ''}${value.toFixed(2)}u`, 'Cumulative']}
          labelStyle={{ color: '#93A4B4', marginBottom: 4 }}
        />
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
        <Area
          type="monotone"
          dataKey="cumulative"
          stroke={color}
          strokeWidth={2}
          fill="url(#gradUnits)"
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: '#07111A', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Daily W/L Bar Chart ──────────────────────────────────────────────────────
export function DailyWLChart({ data, height = 160 }: UnitsChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 9, fill: '#93A4B4' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis hide />
        <Tooltip
          contentStyle={{
            background: '#0B1823',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
            color: '#E8EDF2',
            fontSize: 12,
          }}
          labelStyle={{ color: '#93A4B4', marginBottom: 4 }}
        />
        <Bar dataKey="wins" fill="rgba(0,210,198,0.7)" radius={[3, 3, 0, 0]} maxBarSize={14} />
        <Bar dataKey="losses" fill="rgba(240,100,35,0.6)" radius={[3, 3, 0, 0]} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Daily Units Bar Chart ────────────────────────────────────────────────────
export function DailyUnitsChart({ data, height = 160 }: UnitsChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 9, fill: '#93A4B4' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 9, fill: '#93A4B4' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}`}
        />
        <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
        <Tooltip
          contentStyle={{
            background: '#0B1823',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
            color: '#E8EDF2',
            fontSize: 12,
          }}
          formatter={(v: number) => [`${v > 0 ? '+' : ''}${v.toFixed(2)}u`, 'Daily units']}
          labelStyle={{ color: '#93A4B4', marginBottom: 4 }}
        />
        <Bar
          dataKey="units"
          radius={[3, 3, 0, 0]}
          maxBarSize={14}
          fill="#00D2C6"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

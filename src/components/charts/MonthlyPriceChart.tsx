import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from 'recharts';
import type { MonthlyPricePoint } from '@/lib/konyaPriceHistory';
import { formatTRY, trendColor } from '@/lib/format';
import { cn } from '@/lib/cn';

const periods = [
  { key: '1A', label: '1 Ay', months: 1 },
  { key: '3A', label: '3 Ay', months: 3 },
  { key: '6A', label: '6 Ay', months: 6 },
  { key: '1Y', label: '1 Yıl', months: 12 },
] as const;

type PeriodKey = (typeof periods)[number]['key'];

const chartTheme = {
  grid: '#1b2636',
  axis: '#64748b',
};

function formatMonth(month: string): string {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' });
}

function MonthTooltip({ active, payload, unit }: { active?: boolean; payload?: { value: number; payload: MonthlyPricePoint }[]; unit: string }) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-ink-600 bg-ink-900/95 px-3 py-2 shadow-xl backdrop-blur">
      <div className="tabular text-[10px] text-slate-500">{formatMonth(entry.payload.month)}</div>
      <div className="tabular mt-0.5 text-sm font-semibold text-white">
        {formatTRY(entry.value)} <span className="text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  );
}

interface MonthlyPriceChartProps {
  history: MonthlyPricePoint[];
  unit: string;
  color?: string;
  height?: number;
}

export function MonthlyPriceChart({ history, unit, color = '#10b981', height = 240 }: MonthlyPriceChartProps) {
  const [period, setPeriod] = useState<PeriodKey>('3A');

  const { sliced, startPrice, endPrice, periodChange, min, max } = useMemo(() => {
    const months = periods.find((p) => p.key === period)!.months;
    const sliced = history.slice(Math.max(0, history.length - (months + 1)));
    const startPrice = sliced[0]?.price ?? 0;
    const endPrice = sliced[sliced.length - 1]?.price ?? 0;
    const prices = sliced.map((p) => p.price);
    const periodChange = startPrice > 0 ? ((endPrice - startPrice) / startPrice) * 100 : 0;
    return { sliced, startPrice, endPrice, periodChange, min: Math.min(...prices), max: Math.max(...prices) };
  }, [history, period]);

  const yPad = (max - min) * 0.12 || 1;
  const yDomain: [number, number] = [Number((min - yPad).toFixed(2)), Number((max + yPad).toFixed(2))];
  const lineColor = periodChange >= 0 ? color : '#f43f5e';
  const gradId = `monthly-grad-${color.replace('#', '')}`;
  const hasEnoughData = sliced.length >= 2;

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="tabular text-lg font-bold text-white">
            {formatTRY(endPrice)} <span className="text-xs font-normal text-slate-500">{unit}</span>
          </span>
          <span className={cn('tabular text-sm font-medium', trendColor(periodChange))}>
            {periodChange >= 0 ? '+' : ''}
            {periodChange.toFixed(2)}%
          </span>
          <span className="text-[11px] text-slate-600">seçili dönem</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {periods.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                period === p.key
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                  : 'bg-ink-850 text-slate-500 hover:bg-ink-800 hover:text-slate-300',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {hasEnoughData ? (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer>
            <AreaChart data={sliced} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartTheme.grid} strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tick={{ fill: chartTheme.axis, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: chartTheme.grid }}
              />
              <YAxis
                domain={yDomain}
                tickFormatter={(v: number) => v.toLocaleString('tr-TR')}
                tick={{ fill: chartTheme.axis, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                width={52}
                orientation="right"
              />
              <Tooltip content={<MonthTooltip unit={unit} />} />
              <ReferenceLine y={startPrice} stroke="#3a485c" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="price"
                stroke={lineColor}
                strokeWidth={2}
                fill={`url(#${gradId})`}
                activeDot={{ r: 4, fill: lineColor, stroke: '#0a0f16', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex items-center justify-center text-sm text-slate-500" style={{ height }}>
          Bu dönem için yeterli veri yok.
        </div>
      )}
    </div>
  );
}

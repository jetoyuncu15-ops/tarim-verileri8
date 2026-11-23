import { konyaMonthlyPrices } from '@/lib/konyaPriceHistory';

export interface MonthlyMetric {
  month: string;
  price: number;
  returnPct: number | null;
  cumulativePct: number;
  drawdownPct: number;
}

export interface ExtremeMonth {
  month: string;
  value: number;
}

export interface ProductAnalysis {
  name: string;
  unit: string;
  firstMonth: string;
  lastMonth: string;
  firstPrice: number;
  lastPrice: number;
  months: number;
  returnCount: number;
  arithmeticAvgPct: number;
  geometricMonthlyPct: number;
  cumulativePct: number;
  annualizedPct: number;
  volatilityPct: number;
  maxDrawdownPct: number;
  returnRiskRatio: number;
  bestMonth: ExtremeMonth | null;
  worstMonth: ExtremeMonth | null;
  monthly: MonthlyMetric[];
}

const MONTH_LABELS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function formatMonthLabel(month: string): string {
  const [y, m] = month.split('-');
  const idx = Number(m) - 1;
  return `${MONTH_LABELS[idx] ?? m} ${y?.slice(2) ?? ''}`.trim();
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

export function analyzeSeries(name: string, unit: string, history: { month: string; price: number }[]): ProductAnalysis {
  const points = [...history].sort((a, b) => a.month.localeCompare(b.month));
  const first = points[0];
  const last = points[points.length - 1];

  const returns: { month: string; value: number }[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1].price;
    if (prev > 0) {
      returns.push({ month: points[i].month, value: ((points[i].price - prev) / prev) * 100 });
    }
  }

  const peakValues = points.map((p) => p.price);
  const totalRatio = first.price > 0 ? last.price / first.price : 1;
  const cumulativePct = (totalRatio - 1) * 100;
  const monthsSpan = points.length - 1;

  let cumulative = 0;
  let peak = peakValues[0];
  let maxDrawdown = 0;
  const monthly: MonthlyMetric[] = points.map((p, i) => {
    cumulative = i === 0 ? 0 : cumulative + (returns[i - 1]?.value ?? 0);
    peak = Math.max(peak, p.price);
    const drawdown = peak > 0 ? ((p.price - peak) / peak) * 100 : 0;
    maxDrawdown = Math.min(maxDrawdown, drawdown);
    return {
      month: p.month,
      price: p.price,
      returnPct: i === 0 ? null : (returns[i - 1]?.value ?? 0),
      cumulativePct: i === 0 ? 0 : first.price > 0 ? ((p.price / first.price - 1) * 100) : 0,
      drawdownPct: drawdown,
    };
  });

  const returnValues = returns.map((r) => r.value);
  const arithmeticAvg = returnValues.length > 0 ? returnValues.reduce((a, b) => a + b, 0) / returnValues.length : 0;
  const geometricMonthly = monthsSpan > 0 ? (Math.pow(totalRatio, 1 / monthsSpan) - 1) * 100 : 0;
  const annualized = monthsSpan > 0 ? (Math.pow(totalRatio, 12 / monthsSpan) - 1) * 100 : 0;
  const volatility = stdDev(returnValues);

  const sorted = [...returns].sort((a, b) => b.value - a.value);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  return {
    name,
    unit,
    firstMonth: first.month,
    lastMonth: last.month,
    firstPrice: first.price,
    lastPrice: last.price,
    months: points.length,
    returnCount: returnValues.length,
    arithmeticAvgPct: arithmeticAvg,
    geometricMonthlyPct: geometricMonthly,
    cumulativePct,
    annualizedPct: annualized,
    volatilityPct: volatility,
    maxDrawdownPct: maxDrawdown,
    returnRiskRatio: volatility > 0 ? arithmeticAvg / volatility : 0,
    bestMonth: best ? { month: best.month, value: best.value } : null,
    worstMonth: worst ? { month: worst.month, value: worst.value } : null,
    monthly,
  };
}

export const profitAnalyses: ProductAnalysis[] = Object.entries(konyaMonthlyPrices).map(([name, series]) =>
  analyzeSeries(name, series.unit, series.history),
);

export const CUMULATIVE_COLORS = ['#10b981', '#f59e0b', '#38bdf8', '#f43f5e', '#a3e635'];

import { useMemo, useState } from 'react';
import {
  BarChart3, TrendingUp, TrendingDown, ShieldAlert, Calendar, Info,
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import { profitAnalyses, formatMonthLabel, CUMULATIVE_COLORS, type ProductAnalysis } from '@/lib/profitAnalysis';
import { cn } from '@/lib/cn';

type SortKey = 'cumulativePct' | 'arithmeticAvgPct' | 'volatilityPct' | 'maxDrawdownPct' | 'returnRiskRatio';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'cumulativePct', label: 'Kümülatif Getiri' },
  { key: 'arithmeticAvgPct', label: 'Ort. Aylık Getiri' },
  { key: 'volatilityPct', label: 'Volatilite (Risk)' },
  { key: 'maxDrawdownPct', label: 'Maks. Düşüş' },
  { key: 'returnRiskRatio', label: 'Getiri/Risk Oranı' },
];

export function MonthlyProfit() {
  const [sortKey, setSortKey] = useState<SortKey>('cumulativePct');

  const ranked = useMemo(() => {
    const items = [...profitAnalyses];
    items.sort((a, b) => {
      if (sortKey === 'maxDrawdownPct') return b.maxDrawdownPct - a.maxDrawdownPct;
      return b[sortKey] - a[sortKey];
    });
    return items;
  }, [sortKey]);

  const chartData = useMemo(() => {
    const months = profitAnalyses[0]?.monthly.map((m) => m.month) ?? [];
    return months.map((month) => {
      const row: Record<string, string | number> = { month: formatMonthLabel(month) };
      profitAnalyses.forEach((p) => {
        row[p.name] = Number(profitAnalyses.find((x) => x.name === p.name)?.monthly.find((m) => m.month === month)?.cumulativePct.toFixed(1) ?? 0);
      });
      return row;
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Yönetici Özeti */}
      <div className="card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Info className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">Yönetici Özeti ve Metodoloji</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs leading-relaxed text-slate-400 lg:grid-cols-3">
          <p>
            <span className="font-medium text-slate-200">Veri kaynağı:</span> Konya Ticaret Borsası aylık ortalama
            fiyatları, 2026-01 → 2026-09 (9 ay, ay başına 1 gözlem, YYYY-AA standardı). Tüm seriler ₺/kg cinsindendir;
            birim dönüşümü gerektirmemiştir.
          </p>
          <p>
            <span className="font-medium text-slate-200">Metodoloji:</span> Aylık nominal getiri (Fₜ−Fₜ₋₁)/Fₜ₋₁×100;
            kümülatif getiri bileşik (geometrik) bazda; yıllıklandırma (1+F)¹²ⁿ−1 formülüyle; volatilite aylık getiri
            serisinin örneklem standart sapması; Max Drawdown zirveden en derin düşüş.
          </p>
          <p>
            <span className="font-medium text-slate-200">Varsayımlar:</span> Depolama, finansman ve işlem maliyeti
            %0 varsayılmıştır (net/reel karlılık için TÜFE deflatörü eklenecektir — veri ihtiyacı bölümüne bakınız).
            8 getiri gözlemi kısa dönem sonuçlarıdır; yıllıklandırılmış değerler yorumlanırken temkinli olunmalıdır.
          </p>
        </div>
      </div>

      {/* Kümülatif getiri grafiği */}
      <div className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Kümülatif Getiri Karşılaştırması (%)</h3>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#334155' }} unit="%" />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#e2e8f0' }}
                formatter={(value) => [`${Number(value).toFixed(1)}%`, undefined]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <ReferenceLine y={0} stroke="#475569" />
              {profitAnalyses.map((p, i) => (
                <Line
                  key={p.name}
                  type="monotone"
                  dataKey={p.name}
                  stroke={CUMULATIVE_COLORS[i % CUMULATIVE_COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sıralama + tablo */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Sırala:</span>
          {SORT_OPTIONS.map((o) => (
            <button
              key={o.key}
              onClick={() => setSortKey(o.key)}
              className={cn(
                'rounded-full px-3 py-1 text-xs transition-colors',
                sortKey === o.key ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40' : 'bg-ink-800/60 text-slate-400 hover:text-slate-200',
              )}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-ink-700/60 bg-ink-850/60 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Sıra</th>
                  <th className="px-4 py-2.5 font-medium">Ürün</th>
                  <th className="px-4 py-2.5 text-right font-medium">Kümülatif</th>
                  <th className="px-4 py-2.5 text-right font-medium">Ort. Aylık</th>
                  <th className="px-4 py-2.5 text-right font-medium">Geom. Aylık</th>
                  <th className="px-4 py-2.5 text-right font-medium">Yıllıklandırılmış</th>
                  <th className="px-4 py-2.5 text-right font-medium">Volatilite</th>
                  <th className="px-4 py-2.5 text-right font-medium">Max DD</th>
                  <th className="px-4 py-2.5 text-right font-medium">Getiri/Risk</th>
                  <th className="px-4 py-2.5 text-right font-medium">En İyi / En Kötü Ay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800/50">
                {ranked.map((p, i) => (
                  <tr key={p.name} className="transition-colors hover:bg-ink-800/30">
                    <td className="px-4 py-3">
                      <RankBadge rank={i + 1} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-200">{p.name}</div>
                      <div className="text-[10px] text-slate-600">{p.unit} · {formatMonthLabel(p.firstMonth)} → {formatMonthLabel(p.lastMonth)}</div>
                    </td>
                    <td className={cn('px-4 py-3 text-right tabular font-semibold', pctColor(p.cumulativePct))}>{fmt(p.cumulativePct)}</td>
                    <td className={cn('px-4 py-3 text-right tabular', pctColor(p.arithmeticAvgPct))}>{fmt(p.arithmeticAvgPct)}</td>
                    <td className={cn('px-4 py-3 text-right tabular', pctColor(p.geometricMonthlyPct))}>{fmt(p.geometricMonthlyPct)}</td>
                    <td className={cn('px-4 py-3 text-right tabular', pctColor(p.annualizedPct))}>{fmt(p.annualizedPct)}</td>
                    <td className="px-4 py-3 text-right tabular text-amber-400">{fmt(p.volatilityPct)}</td>
                    <td className={cn('px-4 py-3 text-right tabular', pctColor(p.maxDrawdownPct))}>{fmt(p.maxDrawdownPct)}</td>
                    <td className={cn('px-4 py-3 text-right tabular font-semibold', p.returnRiskRatio >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                      {p.returnRiskRatio.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-[11px]">
                      {p.bestMonth && (
                        <div className="flex items-center justify-end gap-1 text-emerald-400">
                          <TrendingUp className="h-3 w-3" />
                          {formatMonthLabel(p.bestMonth.month)} {p.bestMonth.value > 0 ? '+' : ''}{p.bestMonth.value.toFixed(1)}%
                        </div>
                      )}
                      {p.worstMonth && (
                        <div className="flex items-center justify-end gap-1 text-rose-400">
                          <TrendingDown className="h-3 w-3" />
                          {formatMonthLabel(p.worstMonth.month)} {p.worstMonth.value > 0 ? '+' : ''}{p.worstMonth.value.toFixed(1)}%
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Aylık detay */}
      <div className="card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Aylık Getiri Detayı (%)</h3>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink-700/60 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-4 font-medium">Ay</th>
                {profitAnalyses.map((p, i) => (
                  <th key={p.name} className="py-2 pr-4 text-right font-medium" style={{ color: CUMULATIVE_COLORS[i % CUMULATIVE_COLORS.length] }}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800/50">
              {profitAnalyses[0]?.monthly.map((m, mi) => (
                <tr key={m.month} className="hover:bg-ink-800/30">
                  <td className="py-2 pr-4 text-slate-400">{formatMonthLabel(m.month)}</td>
                  {profitAnalyses.map((p) => {
                    const v = p.monthly[mi]?.returnPct;
                    return (
                      <td key={p.name} className={cn('py-2 pr-4 text-right tabular', v == null ? 'text-slate-600' : pctColor(v))}>
                        {v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk ve veri ihtiyacı */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-semibold text-white">Risk Değerlendirmesi</h3>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-400">
            <li>• En yüksek risk {rankedHigh('volatilityPct')?.name ?? '—'} ürününde: aylık volatilite {fmt(rankedHigh('volatilityPct')?.volatilityPct ?? 0)}. Kısa dönemde fiyat dalgalanması kârlılığı hızla eritebilir.</li>
            <li>• En derin düşüş {rankedLow('maxDrawdownPct')?.name ?? '—'} ürününde: zirveden {fmt(rankedLow('maxDrawdownPct')?.maxDrawdownPct ?? 0)} gerileme görüldü.</li>
            <li>• Getiri/risk oranı 1.00 üzeri olan ürünler risk birim başına pozitif fidye üretmiştir; sıralama tablosunda bu filtreyi göz önünde bulundurun.</li>
          </ul>
        </div>
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Info className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Sonraki Adım / Veri İhtiyacı</h3>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-400">
            <li>• TÜFE (2020=100) aylık seri eklenince tüm getiri serisi reel baza dönüştürülerek net/reel karlılık hesaplanacaktır.</li>
            <li>• BIST tarım-gıda endeksi veya hisse seri eklendiğinde ay bazında "emtia vs borsa" alpha (Getiri_Borsa − Getiri_Emtia) sütunu devreye girecektir.</li>
            <li>• Diğer ticaret borsalarının (Adana, Samsun, Şanlıurfa vb.) aylık arşivleri eklendiğinde borsa-lar-arası spread analizi yapılabilir.</li>
            <li>• Depolama/finansman maliyet katsayıları (aylık %x) bildirilirse brütten net kârlılığa geçilir.</li>
          </ul>
        </div>
      </div>
    </div>
  );

  function rankedHigh(key: 'volatilityPct'): ProductAnalysis | undefined {
    return [...profitAnalyses].sort((a, b) => b[key] - a[key])[0];
  }
  function rankedLow(key: 'maxDrawdownPct'): ProductAnalysis | undefined {
    return [...profitAnalyses].sort((a, b) => a[key] - b[key])[0];
  }
}

function RankBadge({ rank }: { rank: number }) {
  return (
    <span className={cn(
      'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
      rank === 1 ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40' :
      rank === 2 ? 'bg-slate-300/10 text-slate-300 ring-1 ring-slate-400/30' :
      rank === 3 ? 'bg-orange-500/10 text-orange-300 ring-1 ring-orange-500/30' :
      'bg-ink-800/60 text-slate-500',
    )}>
      {rank}
    </span>
  );
}

function pctColor(v: number): string {
  return v > 0 ? 'text-emerald-400' : v < 0 ? 'text-rose-400' : 'text-slate-400';
}

function fmt(v: number): string {
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}%`;
}

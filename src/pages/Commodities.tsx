import { useEffect, useMemo, useState } from 'react';
import { Search, X, TrendingUp, Coins, Gauge, MapPin, Calendar, Wheat, Zap, FileText, Building2, Store } from 'lucide-react';
import * as Icons from 'lucide-react';
import { Sparkline } from '@/components/charts/LineChart';
import { PriceChart } from '@/components/charts/PriceChart';
import { MonthlyPriceChart } from '@/components/charts/MonthlyPriceChart';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useHalCsv } from '@/hooks/useHalCsv';
import type { HalProductSummary } from '@/lib/halCsv';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import type { Commodity, ExchangeMarket, PricePoint } from '@/types';
import { formatPct, formatTRY, trendColor } from '@/lib/format';
import { useMarket } from '@/context/MarketContext';
import { fetchAllBorsalar } from '@/services/borsaData';
import { cn } from '@/lib/cn';

interface LiveCommodity extends Commodity {
  sourceLabel: string;
}

function makeLiveCommodity(name: string, unit: string, price: number, market: string, index: number, history?: PricePoint[]): LiveCommodity {  const now = new Date().toISOString().slice(0, 10);
  const priceHistory = history && history.length >= 2 ? history : [{ date: now, price, volume: 0 }];
  const historyPrices = priceHistory.map((p) => p.price);
  const firstPrice = historyPrices[0] ?? price;
  const dayChange = priceHistory.length >= 2 ? ((price - historyPrices[historyPrices.length - 2]) / historyPrices[historyPrices.length - 2]) * 100 : 0;
  const periodChange = firstPrice > 0 ? ((price - firstPrice) / firstPrice) * 100 : 0;
  return {
    id: `borsa-${market}-${name}-${index}`,
    name,
    category: 'Ticaret Borsası',
    icon: 'Building2',
    unit,
    price,
    changeDay: dayChange,
    changeWeek: priceHistory.length >= 7 ? periodChange : 0,
    changeMonth: periodChange,
    changeYear: periodChange,
    history: historyPrices,
    priceHistory,
    costBreakdown: [],
    yieldPerDekar: 0,
    yieldUnit: 'kg',
    profitabilityRatio: 0,
    efficiencyScore: 0,
    region: market,
    harvestMonths: 'Güncel piyasa verisi',
    sourceLabel: `Ticaret Borsası · ${market}`,
  };
}

function makeHalCommodity(summary: HalProductSummary, index: number): LiveCommodity {
  return {
    id: `halcsv-${summary.urun}-${index}`,
    name: summary.urun,
    category: 'Hal Piyasası',
    icon: 'Store',
    unit: summary.birim,
    price: summary.latestPrice,
    changeDay: summary.changePct ?? 0,
    changeWeek: 0,
    changeMonth: 0,
    changeYear: 0,
    history: summary.series.map((r) => r.ortalama_hal_fiyati_tl),
    priceHistory: summary.series.map((r) => ({ date: r.veri_tarihi, price: r.ortalama_hal_fiyati_tl, volume: r.islem_hacmi })),
    costBreakdown: [],
    yieldPerDekar: 0,
    yieldUnit: summary.birim,
    profitabilityRatio: 0,
    efficiencyScore: 0,
    region: 'HKS Günlük Hal',
    harvestMonths: `Son veri: ${summary.latestDate}`,
    sourceLabel: `Hal Piyasası · ${summary.birim}`,
  };
}
import { ReportModal, type ReportData } from '@/components/ReportModal';

function IconFor({ name }: { name: string }) {
  const Cmp = (Icons as unknown as Record<string, Icons.LucideIcon>)[name.trim()] ?? Wheat;
  return <Cmp className="h-5 w-5" />;
}

export function Commodities() {
  const [query, setQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<'all' | 'borsa' | 'hal'>('all');
  const [selected, setSelected] = useState<LiveCommodity | null>(null);
  const [borsaMarkets, setBorsaMarkets] = useState<ExchangeMarket[]>([]);
  const halCsv = useHalCsv();

  useEffect(() => {
    fetchAllBorsalar().then(setBorsaMarkets);
  }, []);

  const liveProducts = useMemo<LiveCommodity[]>(() => {
    const products: LiveCommodity[] = [];
    borsaMarkets.forEach((market) => {
      market.quotes.forEach((quote, index) => {
        const price = quote.minPrice ?? quote.last;
        if (price <= 1) return;
        products.push(makeLiveCommodity(quote.product, quote.unit, price, `${market.name} · ${market.city}`, index, quote.history));
      });
    });
    return products;
  }, [borsaMarkets]);

  const halProducts = useMemo<LiveCommodity[]>(
    () => halCsv.summaries.map((summary, index) => makeHalCommodity(summary, index)),
    [halCsv.summaries],
  );

  const allProducts = useMemo(() => [...liveProducts, ...halProducts], [liveProducts, halProducts]);

  const filtered = useMemo(
    () =>
      allProducts.filter((product) => {
        const matchesSource =
          selectedSource === 'all' ||
          (selectedSource === 'borsa' ? product.sourceLabel.startsWith('Ticaret') : product.sourceLabel.startsWith('Hal'));
        return matchesSource && product.name.toLocaleLowerCase('tr-TR').includes(query.toLocaleLowerCase('tr-TR'));
      }),
    [allProducts, query, selectedSource],
  );

  return (
    <div className="space-y-5">
      {/* Filtre çubuğu */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/20">
            {filtered.length} ürün
          </span>
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value as 'all' | 'borsa' | 'hal')}
            className="ring-focus rounded-lg border border-ink-700 bg-ink-850 px-3 py-1.5 text-sm text-slate-200"
          >
            <option value="all" className="bg-ink-900">Tüm Kaynaklar</option>
            <option value="borsa" className="bg-ink-900">Ticaret Borsaları</option>
            <option value="hal" className="bg-ink-900">Hal Piyasaları (HKS)</option>
          </select>
        </div>
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ürün ara..."
            className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-600"
          />
        </div>
      </div>

      {/* Ürün kartları */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div
            key={c.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelected(c)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') setSelected(c);
            }}
            className="card card-hover group cursor-pointer p-4 text-left"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
                  <IconFor name={c.icon} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{c.name}</div>
                  <div className="text-xs text-slate-500">{c.category}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ChangeBadge value={c.changeDay} />
              </div>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="tabular text-2xl font-bold text-white">
                {c.price.toLocaleString('tr-TR')}
              </span>
              <span className="text-xs text-slate-500">{c.unit}</span>
              <span className="ml-auto flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold uppercase text-emerald-300 ring-1 ring-emerald-500/20">
                {c.sourceLabel.startsWith('Ticaret') ? <Building2 className="h-2.5 w-2.5" /> : <Store className="h-2.5 w-2.5" />}                {c.sourceLabel}
              </span>
            </div>

            <div className="mt-3">
              <Sparkline data={c.history} color={c.changeDay >= 0 ? '#10b981' : '#f43f5e'} width={280} height={40} />
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              {[
                { l: 'Gün', v: c.changeDay },
                { l: 'Hafta', v: c.changeWeek },
                { l: 'Ay', v: c.changeMonth },
                { l: 'Yıl', v: c.changeYear },
              ].map((x) => (
                <div key={x.l} className="rounded-md bg-ink-850/60 py-1.5">
                  <div className="text-[10px] uppercase text-slate-600">{x.l}</div>
                  <div className={cn('tabular text-xs font-medium', trendColor(x.v))}>{formatPct(x.v)}</div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-ink-700/50 pt-3 text-xs">
              <span className="flex items-center gap-1 text-slate-500">
                <Gauge className="h-3.5 w-3.5" /> Verim: <span className="text-slate-300">{c.efficiencyScore}</span>
              </span>
              <span className="flex items-center gap-1 text-slate-500">
                <Coins className="h-3.5 w-3.5" /> Kâr oranı: <span className="text-emerald-400">{c.profitabilityRatio.toFixed(2)}x</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card p-10 text-center text-slate-500">Aramanızla eşleşen ürün bulunamadı.</div>
      )}

      {selected && <DetailDrawer commodity={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function HalCsvPriceChart({ series, unit, height }: { series: { veri_tarihi: string; ortalama_hal_fiyati_tl: number }[]; unit: string; height: number }) {
  const data = series.map((r) => ({ tarih: r.veri_tarihi.slice(5), fiyat: r.ortalama_hal_fiyati_tl }));
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="halCsvFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="tarih" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={28} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
          <Tooltip
            formatter={(v) => [`${Number(v).toLocaleString('tr-TR')} ${unit}`, 'Ortalama Hal Fiyatı']}
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0', fontSize: 12 }}
          />
          <Area type="monotone" dataKey="fiyat" stroke="#10b981" strokeWidth={2.5} fill="url(#halCsvFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function DetailDrawer({ commodity, onClose }: { commodity: Commodity; onClose: () => void }) {
  const { data } = useMarket();
  const halCsv = useHalCsv();
  const { sulama: sulamaVeri, tohum: tohumVeri, gubre: gubreVeri, mazot: mazotVeri } = data;
  const sulamaCarpan = sulamaVeri.endIndex / 1512.8;
  const tohumCarpan = tohumVeri.endIndex / 1298.8;
  const gubreCarpan = gubreVeri.endIndex / 2234.1;
  const mazotCarpan = mazotVeri.endIndex / 1641.3;

  const adjustedCostBreakdown = useMemo(
    () =>
      commodity.costBreakdown.map((c) => {
        if (c.label === 'Sulama') return { ...c, amount: Math.round(c.amount * sulamaCarpan) };
        if (c.label === 'Tohum') return { ...c, amount: Math.round(c.amount * tohumCarpan) };
        if (c.label === 'Gübre') return { ...c, amount: Math.round(c.amount * gubreCarpan) };
        if (c.label === 'Mazot/Makine') return { ...c, amount: Math.round(c.amount * mazotCarpan) };
        return c;
      }),
    [commodity.costBreakdown, sulamaCarpan, tohumCarpan, gubreCarpan, mazotCarpan],
  );

  const totalCost = adjustedCostBreakdown.reduce((s, c) => s + c.amount, 0);
  const revenuePerDekar =
    commodity.yieldPerDekar > 0 ? commodity.yieldPerDekar * commodity.price : 0;
  const profitPerDekar = revenuePerDekar - totalCost;
  const margin = revenuePerDekar > 0 ? (profitPerDekar / revenuePerDekar) * 100 : 0;

  const [reportOpen, setReportOpen] = useState(false);

  const halCsvSeries = useMemo(() => {
    if (commodity.category !== 'Hal Piyasası') return undefined;
    const found = halCsv.summaries.find((s) => s.urun === commodity.name);
    return found ? found.series : undefined;
  }, [halCsv.summaries, commodity]);

  const reportData: ReportData = {
    commodity,
    costBreakdown: adjustedCostBreakdown,
    totalCost,
    revenuePerDekar,
    profitPerDekar,
    margin,
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-ink-700 bg-ink-900 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-700/60 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
              <IconFor name={commodity.icon} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{commodity.name}</h3>
              <p className="text-xs text-slate-500">{commodity.category}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-ink-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Rapor butonu */}
          <button
            onClick={() => setReportOpen(true)}
            className="ring-focus flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:from-emerald-400 hover:to-emerald-500"
          >
            <FileText className="h-4 w-4" />
            Kapsamlı Ürün Raporu İndir (PDF)
          </button>
          {/* Fiyat + değişim */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="card p-3">
              <div className="stat-label">Güncel Fiyat</div>
              <div className="mt-1 tabular text-lg font-bold text-white">
                {commodity.price.toLocaleString('tr-TR')}
                <span className="ml-1 text-xs text-slate-500">{commodity.unit}</span>
              </div>
            </div>
            <div className="card p-3">
              <div className="stat-label">Aylık</div>
              <div className={cn('mt-1 tabular text-lg font-bold', trendColor(commodity.changeMonth))}>
                {formatPct(commodity.changeMonth)}
              </div>
            </div>
            <div className="card p-3">
              <div className="stat-label">Yıllık</div>
              <div className={cn('mt-1 tabular text-lg font-bold', trendColor(commodity.changeYear))}>
                {formatPct(commodity.changeYear)}
              </div>
            </div>
            <div className="card p-3">
              <div className="stat-label">Kâr Oranı</div>
              <div className="mt-1 tabular text-lg font-bold text-emerald-400">
                {commodity.profitabilityRatio.toFixed(2)}x
              </div>
            </div>
          </div>

          {/* Geçmiş fiyat grafiği — interaktif Recharts */}
          <div className="card p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              Geçmiş Fiyat Değişimi
            </h4>
            {halCsvSeries ? (
              <div className="rounded-xl bg-ink-850/60 p-4 ring-1 ring-ink-700/60">
                <p className="mb-2 text-sm font-semibold text-white">Hal Piyasası Fiyat Trendi (HKS günlük)</p>
                <HalCsvPriceChart series={halCsvSeries} unit={commodity.unit} height={220} />
              </div>
            ) : (
              <PriceChart
                data={commodity.priceHistory}
                unit={commodity.unit}
                color="#10b981"
                height={240}
                defaultRange="3A"
                showBrush
                showVolume
              />
            )}
          </div>

          {/* Meta bilgiler */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-sm">
              <MapPin className="h-4 w-4 text-slate-500" />
              <div>
                <div className="stat-label">Bölge</div>
                <div className="text-slate-200">{commodity.region}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-sm">
              <Calendar className="h-4 w-4 text-slate-500" />
              <div>
                <div className="stat-label">Hasat</div>
                <div className="text-slate-200">{commodity.harvestMonths}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-sm">
              <Gauge className="h-4 w-4 text-slate-500" />
              <div>
                <div className="stat-label">Verimlilik</div>
                <div className="text-slate-200">{commodity.efficiencyScore}/100</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-sm">
              <Wheat className="h-4 w-4 text-slate-500" />
              <div>
                <div className="stat-label">Dekar Verim</div>
                <div className="text-slate-200">
                  {commodity.yieldPerDekar > 0 ? `${commodity.yieldPerDekar} ${commodity.yieldUnit}` : '—'}
                </div>
              </div>
            </div>
          </div>

          {/* Üretim maliyeti dökümü */}
          <div className="card p-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              Üretim Maliyeti Dökümü (dekar başı)
              {sulamaVeri?.isReal && (
                <span className="flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300 ring-1 ring-emerald-500/20">
                  <Zap className="h-2.5 w-2.5" /> Sulama canlı
                </span>
              )}
            </h4>
            <div className="space-y-2.5">
              {adjustedCostBreakdown.map((c) => (
                <div key={c.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{c.label}</span>
                    <span className="tabular text-slate-400">
                      {formatTRY(c.amount)} <span className="text-slate-600">· %{c.sharePct}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                      style={{ width: `${c.sharePct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-ink-700/50 pt-3 text-sm">
              <span className="font-medium text-slate-300">Toplam Maliyet</span>
              <span className="tabular text-base font-bold text-white">{formatTRY(totalCost)}</span>
            </div>
          </div>

          {/* Kârlılık özeti */}
          {revenuePerDekar > 0 && (
            <div className="card bg-emerald-500/5 p-4 ring-1 ring-emerald-500/20">
              <h4 className="mb-3 text-sm font-semibold text-emerald-300">Tahmini Kârlılık (dekar başı)</h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="stat-label">Hasılata</div>
                  <div className="tabular text-base font-bold text-white">{formatTRY(revenuePerDekar)}</div>
                </div>
                <div>
                  <div className="stat-label">Net Kâr</div>
                  <div className="tabular text-base font-bold text-emerald-400">{formatTRY(profitPerDekar)}</div>
                </div>
                <div>
                  <div className="stat-label">Marj</div>
                  <div className="tabular text-base font-bold text-emerald-400">{margin.toFixed(1)}%</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} data={reportData} />
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Calculator, Coins, Gauge, ArrowRight, TrendingUp, Store, Building2 } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fetchAllBorsalar } from '@/services/borsaData';
import { useHalCsv } from '@/hooks/useHalCsv';
import type { PricePoint } from '@/types';
import { cn } from '@/lib/cn';
import { formatTRY } from '@/lib/format';

interface ProductItem {
  id: string;
  name: string;
  unit: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  source: 'borsa' | 'hal' | 'halcsv';
  market: string;
  city: string;
  history?: PricePoint[];
}

export function CalculatorPage() {
  const { summaries: halCsvSummaries } = useHalCsv();
  const [borsaMarkets, setBorsaMarkets] = useState<Awaited<ReturnType<typeof fetchAllBorsalar>>>([]);

  useEffect(() => {
    fetchAllBorsalar().then(setBorsaMarkets);
  }, []);

  const products: ProductItem[] = useMemo(() => {
    const items: ProductItem[] = [];
    const seen = new Set<string>();

    borsaMarkets.forEach((m) => {
      m.quotes.forEach((q) => {
        if (q.last <= 0) return;
        const key = `${q.product}-${m.city}`;
        if (seen.has(key)) return;
        seen.add(key);
        items.push({
          id: `borsa:${key}`,
          name: q.product,
          unit: q.unit,
          price: q.minPrice ?? q.last,
          minPrice: q.minPrice ?? q.last,
          maxPrice: q.maxPrice ?? q.last,
          source: 'borsa',
          market: m.name,
          city: m.city,
          history: q.history,
        });
      });
    });

    halCsvSummaries.forEach((summary) => {
      const key = `${summary.urun}-hks`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push({
        id: `halcsv:${key}`,
        name: summary.urun,
        unit: summary.birim,
        price: summary.latestPrice,
        minPrice: summary.minPrice,
        maxPrice: summary.maxPrice,
        source: 'halcsv',
        market: 'HKS Günlük Hal',
        city: 'Ulusal',
        history: summary.series.map((r) => ({ date: r.veri_tarihi, price: r.ortalama_hal_fiyati_tl, volume: r.islem_hacmi })),
      });
    });

    return items;
  }, [borsaMarkets, halCsvSummaries]);

  return (
    <div className="space-y-6">
      <ProfitSimulator products={products} />
      <ProductList products={products} />
    </div>
  );
}

// Seçili ürünün canlı fiyat trendi — yalnızca en az 2 noktalı seri varsa çizilir.
function LivePriceTrend({ product }: { product?: ProductItem }) {
  if (!product || !product.history || product.history.length < 2) return null;
  const data = product.history.map((p) => ({ date: p.date.slice(5), fiyat: p.price }));
  const first = data[0].fiyat;
  const last = data[data.length - 1].fiyat;
  const change = first > 0 ? ((last - first) / first) * 100 : 0;
  const color = change >= 0 ? '#10b981' : '#f43f5e';
  return (
    <div className="mt-4 rounded-xl border border-ink-700/50 bg-ink-850/40 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
          <TrendingUp className={cn('h-4 w-4', change >= 0 ? 'text-emerald-400' : 'text-rose-400')} />
          {product.name} — Canlı Fiyat Trendi
        </h3>
        <span className={cn('tabular text-sm font-semibold', change >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
          {change >= 0 ? '+' : ''}{change.toFixed(1)}%
        </span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="liveTrendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={{ stroke: '#334155' }} minTickGap={24} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(v) => [`${Number(v).toLocaleString('tr-TR')} ${product.unit}`, 'Ortalama']}
            />
            <Area type="monotone" dataKey="fiyat" stroke={color} strokeWidth={2} fill="url(#liveTrendFill)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ProfitSimulator({ products }: { products: ProductItem[] }) {
  const [productId, setProductId] = useState('');
  const [area, setArea] = useState(100);
  const [yieldPerDekar, setYieldPerDekar] = useState(500);
  const [price, setPrice] = useState(0);
  const [costPerDekar, setCostPerDekar] = useState(5000);

  useEffect(() => {
    if (products.length > 0 && !productId) {
      const first = products[0];
      setProductId(first.id);
      setPrice(first.price);
    }
  }, [products, productId]);

  const product = products.find((p) => p.id === productId);

  const recalc = (id: string) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setProductId(id);
    setPrice(p.price);
  };

  const revenue = area * yieldPerDekar * price;
  const totalCost = area * costPerDekar;
  const netProfit = revenue - totalCost;
  const margin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const roi = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
  const breakEvenYield = price > 0 ? costPerDekar / price : 0;

  if (products.length === 0) {
    return <div className="card p-8 text-center text-sm text-slate-500">Veri yükleniyor...</div>;
  }

  return (
    <div className="card p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
        <Calculator className="h-4 w-4 text-emerald-400" />
        Dekar Başına Karlılık Simülasyonu
      </h3>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <Field label="Ürün Seçimi">
            <select
              value={productId}
              onChange={(e) => recalc(e.target.value)}
              className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-slate-200"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id} className="bg-ink-900">
                  {p.name} — {p.market} · {p.city}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Ekim Alanı (dekar)">
              <NumberInput value={area} onChange={setArea} step={10} />
            </Field>
            <Field label="Dekar Verim (kg/lt)">
              <NumberInput value={yieldPerDekar} onChange={setYieldPerDekar} step={10} />
            </Field>
            <Field label="Satış Fiyatı (₺)">
              <NumberInput value={price} onChange={setPrice} step={0.1} decimals={2} />
            </Field>
            <Field label="Dekar Maliyet (₺)">
              <NumberInput value={costPerDekar} onChange={setCostPerDekar} step={50} />
            </Field>
          </div>

          {product && (
            <div className="rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-xs text-slate-400">
              <div className="mb-1 flex items-center gap-1.5 font-medium text-slate-300">
                {product.source === 'borsa' ? <Building2 className="h-3.5 w-3.5 text-emerald-400" /> : <Store className="h-3.5 w-3.5 text-amber-400" />}
                {product.market} {product.source === 'halcsv' ? 'ortalama fiyatı' : 'canlı taban fiyatı'}
              </div>
              {product.source === 'halcsv'
                ? `${product.name} için HKS günlük hal ortalaması ${product.price.toLocaleString('tr-TR')} ${product.unit} olarak uygulanmıştır. Dönem aralığı: ${product.minPrice.toLocaleString('tr-TR')} — ${product.maxPrice.toLocaleString('tr-TR')} ${product.unit}.`
                : `${product.name} için taban fiyat ${product.minPrice.toLocaleString('tr-TR')} ${product.unit}, tavan fiyat ${product.maxPrice.toLocaleString('tr-TR')} ${product.unit} olarak uygulanmıştır.`}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <ResultTile label="Toplam Hasılat" value={formatTRY(revenue)} icon={<Coins className="h-4 w-4" />} accent="slate" />
            <ResultTile label="Toplam Maliyet" value={formatTRY(totalCost)} icon={<Calculator className="h-4 w-4" />} accent="amber" />
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-4">
            <div className="stat-label text-emerald-300/80">Net Kâr</div>
            <div className={cn('mt-1 tabular text-3xl font-bold', netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
              {formatTRY(netProfit)}
            </div>
            <div className="mt-3 flex gap-4 text-xs">
              <div>
                <span className="text-slate-400">Kâr Marjı </span>
                <span className={cn('tabular font-semibold', margin >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                  {margin.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-slate-400">Yatırım Getirisi (ROI) </span>
                <span className={cn('tabular font-semibold', roi >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                  {roi.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultTile
              label="Başabaş Verim"
              value={`${breakEvenYield.toFixed(0)} kg/dkr`}
              icon={<Gauge className="h-4 w-4" />}
              accent="slate"
              sub="Kâr için gereken min. verim"
            />
            <ResultTile
              label="Dekar Net Kâr"
              value={formatTRY(netProfit / area)}
              icon={<TrendingUp className="h-4 w-4" />}
              accent={netProfit >= 0 ? 'emerald' : 'rose'}
            />
          </div>
        </div>
      </div>
      <LivePriceTrend key={product?.id} product={product} />
    </div>
  );
}

function ProductList({ products }: { products: ProductItem[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Store className="h-4 w-4 text-amber-400" />
        <h3 className="text-sm font-semibold text-white">Tüm Ürünler — Taban & Tavan Fiyatlar</h3>
      </div>
      <div className="card overflow-hidden">
        <div className="grid grid-cols-5 gap-2 border-b border-ink-700/60 bg-ink-850/60 px-4 py-2.5 text-xs uppercase tracking-wider text-slate-500">
          <div className="font-medium">Ürün</div>
          <div className="text-right font-medium">Taban Fiyat</div>
          <div className="text-right font-medium">Tavan Fiyat</div>
          <div className="text-right font-medium">Fiyat Aralığı</div>
          <div className="text-right font-medium">Kaynak</div>
        </div>
        <div className="max-h-96 divide-y divide-ink-800/50 overflow-y-auto thin-scroll">
          {products.map((p) => (
            <div key={p.id} className="grid grid-cols-5 items-center gap-2 px-4 py-3 text-sm transition-colors hover:bg-ink-800/30">
              <div className="min-w-0">
                <div className="truncate font-medium text-slate-200">{p.name}</div>
                <div className="text-[10px] text-slate-600">{p.city}</div>
              </div>
              <div className="text-right tabular text-emerald-400">{p.minPrice.toLocaleString('tr-TR')} <span className="text-[10px] text-slate-600">{p.unit}</span></div>
              <div className="text-right tabular text-rose-400">{p.maxPrice.toLocaleString('tr-TR')} <span className="text-[10px] text-slate-600">{p.unit}</span></div>
              <div className="text-right tabular text-slate-300">{(p.maxPrice - p.minPrice).toLocaleString('tr-TR')} <span className="text-[10px] text-slate-600">{p.unit}</span></div>
              <div className="text-right text-[10px] text-slate-500">
                <span className={cn('rounded px-1.5 py-0.5', p.source === 'borsa' ? 'bg-emerald-500/10 text-emerald-300' : p.source === 'halcsv' ? 'bg-sky-500/10 text-sky-300' : 'bg-amber-500/10 text-amber-300')}>
                  {p.source === 'borsa' ? 'Borsa' : p.source === 'halcsv' ? 'HKS Hal' : 'Hal'}
                </span>
              </div>
            </div>
          ))}
          {products.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-slate-500">Veri yükleniyor...</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 stat-label">{label}</div>
      {children}
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  step = 1,
  decimals = 0,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  decimals?: number;
}) {
  return (
    <div className="relative">
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="ring-focus tabular w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-white"
      />
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col">
        <button
          onClick={() => onChange(Number((value + step).toFixed(decimals)))}
          className="text-slate-600 hover:text-emerald-400"
          aria-label="Artır"
        >
          <ArrowRight className="h-3 w-3 -rotate-90" />
        </button>
        <button
          onClick={() => onChange(Number((value - step).toFixed(decimals)))}
          className="text-slate-600 hover:text-emerald-400"
          aria-label="Azalt"
        >
          <ArrowRight className="h-3 w-3 rotate-90" />
        </button>
      </div>
    </div>
  );
}

function ResultTile({
  label,
  value,
  icon,
  accent,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: 'emerald' | 'rose' | 'amber' | 'slate';
  sub?: string;
}) {
  const colors = {
    emerald: 'text-emerald-400',
    rose: 'text-rose-400',
    amber: 'text-amber-400',
    slate: 'text-slate-200',
  };
  return (
    <div className="rounded-xl border border-ink-700/50 bg-ink-850/50 p-3">
      <div className="flex items-center gap-1.5 text-slate-500">
        {icon}
        <span className="stat-label">{label}</span>
      </div>
      <div className={cn('mt-1 tabular text-lg font-bold', colors[accent])}>{value}</div>
      {sub && <div className="mt-0.5 text-[10px] text-slate-600">{sub}</div>}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GitCompareArrows, Plus, Check, Building2, Store, TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { fetchAllBorsalar } from '@/services/borsaData';
import type { ExchangeMarket, PricePoint } from '@/types';
import { useNav } from '@/App';
import { useHalCsv } from '@/hooks/useHalCsv';
import { cn } from '@/lib/cn';

interface CompareItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  changeDay: number;
  source: 'borsa' | 'hal' | 'halcsv';
  exchange?: string;
  city?: string;
  market?: string;
  history?: PricePoint[];
}

export function Compare() {
  const { goProduct } = useNav();
  const [borsaMarkets, setBorsaMarkets] = useState<ExchangeMarket[]>([]);
  const { summaries: halCsvSummaries } = useHalCsv();

  useEffect(() => {
    fetchAllBorsalar().then(setBorsaMarkets);
  }, []);

  const allItems: CompareItem[] = useMemo(() => {
    const items: CompareItem[] = [];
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
          category: m.name,
          unit: q.unit,
          price: q.minPrice ?? q.last,
          minPrice: q.minPrice ?? q.last,
          maxPrice: q.maxPrice ?? q.last,
          changeDay: q.changePct,
          source: 'borsa',
          exchange: m.name,
          city: m.city,
          market: `${m.name} · ${m.city}`,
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
        category: 'Hal Piyasası (HKS)',
        unit: summary.birim,
        price: summary.latestPrice,
        minPrice: summary.minPrice,
        maxPrice: summary.maxPrice,
        changeDay: summary.changePct ?? 0,
        source: 'halcsv',
        city: 'Ulusal',
        market: `HKS Günlük Hal · ${summary.latestDate}`,
      });
    });

    return items;
  }, [borsaMarkets, halCsvSummaries]);

  const [aId, setAId] = useState('');
  const [bId, setBId] = useState('');

  useEffect(() => {
    if (allItems.length > 0 && !aId) setAId(allItems[0].id);
    if (allItems.length > 1 && (!bId || bId === aId)) {
      setBId(allItems.find((item) => item.id !== aId)?.id ?? allItems[1].id);
    }
  }, [allItems, aId, bId]);

  const a = useMemo(() => allItems.find((c) => c.id === aId) ?? allItems[0], [aId, allItems]);
  const b = useMemo(() => allItems.find((c) => c.id === bId) ?? allItems[1], [bId, allItems]);

  if (allItems.length === 0) {
    return <div className="card p-8 text-center text-sm text-slate-500">Karşılaştırma için veri yükleniyor...</div>;
  }

  return (
    <div className="space-y-5" onClick={(e) => { if (e.target === e.currentTarget) goProduct('', 'compare'); }}>
      <div className="card overflow-visible p-4">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <ProductPicker label="Ürün A" value={aId} onChange={setAId} exclude={bId} accent="emerald" items={allItems} />
          <div className="hidden items-center justify-center sm:flex">
            <GitCompareArrows className="h-6 w-6 text-slate-500" />
          </div>
          <ProductPicker label="Ürün B" value={bId} onChange={setBId} exclude={aId} accent="sky" items={allItems} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CompareHeader c={a} accent="emerald" />
        <CompareHeader c={b} accent="sky" />
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-3 border-b border-ink-700/60 bg-ink-850/60 text-xs uppercase tracking-wider text-slate-500">
          <div className="px-4 py-2.5 font-medium">Ölçüt</div>
          <div className="px-4 py-2.5 text-right font-medium text-emerald-400">{a?.name}</div>
          <div className="px-4 py-2.5 text-right font-medium text-sky-400">{b?.name}</div>
        </div>
        {a && b && (
          <>
            <CompareRow label="Taban Fiyat" a={`${a.price.toLocaleString('tr-TR')} ${a.unit}`} b={`${b.price.toLocaleString('tr-TR')} ${b.unit}`} highlight={a.price < b.price ? 'a' : 'b'} />
            <CompareRow label="Tavan Fiyat" a={`${a.maxPrice.toLocaleString('tr-TR')} ${a.unit}`} b={`${b.maxPrice.toLocaleString('tr-TR')} ${b.unit}`} highlight={a.maxPrice < b.maxPrice ? 'a' : 'b'} />
            <CompareRow label="Fiyat Aralığı" a={`${(a.maxPrice - a.minPrice).toLocaleString('tr-TR')} ${a.unit}`} b={`${(b.maxPrice - b.minPrice).toLocaleString('tr-TR')} ${b.unit}`} />
            <CompareRow label="Günlük Değişim" a={<ChangeBadge value={a.changeDay} />} b={<ChangeBadge value={b.changeDay} />} />
            <CompareRow label="Kaynak" a={a.market ?? a.category} b={b.market ?? b.category} last />
          </>
        )}
      </div>

      {a && b && a.unit === b.unit && (
        <div className="card p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <GitCompareArrows className="h-4 w-4 text-emerald-400" />
            Fiyat Özeti
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="stat-label text-emerald-300/80">{a.name}</div>
              <div className="mt-1 tabular text-xl font-bold text-emerald-400">{a.price.toLocaleString('tr-TR')} {a.unit}</div>
              <div className="mt-0.5 text-[10px] text-slate-500">Tavan: {a.maxPrice.toLocaleString('tr-TR')} {a.unit}</div>
            </div>
            <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-3">
              <div className="stat-label text-sky-300/80">{b.name}</div>
              <div className="mt-1 tabular text-xl font-bold text-sky-400">{b.price.toLocaleString('tr-TR')} {b.unit}</div>
              <div className="mt-0.5 text-[10px] text-slate-500">Tavan: {b.maxPrice.toLocaleString('tr-TR')} {b.unit}</div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-ink-700/50 bg-ink-850/40 px-4 py-2.5 text-sm">
            <span className="text-slate-400">Taban Fiyat Farkı</span>
            <span className={cn('tabular font-semibold', a.price > b.price ? 'text-emerald-400' : 'text-sky-400')}>
              {a.price > b.price ? '+' : ''}{(a.price - b.price).toLocaleString('tr-TR')} {a.unit}
              <span className="ml-2 text-xs text-slate-500">
                ({a.price > b.price ? '+' : ''}{(((a.price - b.price) / b.price) * 100).toFixed(1)}%)
              </span>
            </span>
          </div>
        </div>
      )}

      {a && b && <CompareHistoryChart a={a} b={b} />}
    </div>
  );
}

// Ürün A/B günlük fiyat serilerini aynı eksende karşılaştırır.
// Farklı birimli ürünler için her ürün kendi küçük grafiğinde gösterilir.
function CompareHistoryChart({ a, b }: { a: CompareItem; b: CompareItem }) {
  const hasA = (a.history?.length ?? 0) >= 2;
  const hasB = (b.history?.length ?? 0) >= 2;

  if (!hasA && !hasB) {
    return (
      <div className="card p-5 text-center text-xs text-slate-500">
        Günlük fiyat serisi için arşiv verisi henüz yetersiz. Borsa arşivleri doldukça karşılaştırmalı grafik otomatik oluşacaktır.
      </div>
    );
  }

  if (a.unit !== b.unit || !hasA || !hasB) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {hasA && <MiniHistoryCard item={a} color="#10b981" />}
        {hasB && <MiniHistoryCard item={b} color="#38bdf8" />}
      </div>
    );
  }

  const dates = Array.from(new Set([...(a.history ?? []), ...(b.history ?? [])].map((p) => p.date))).sort();
  const mapA = new Map((a.history ?? []).map((p) => [p.date, p.price]));
  const mapB = new Map((b.history ?? []).map((p) => [p.date, p.price]));
  const data = dates.map((d) => ({
    date: d.slice(5),
    [a.name]: mapA.get(d) ?? null,
    [b.name]: mapB.get(d) ?? null,
  }));

  return (
    <div className="card p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
        <TrendingUp className="h-4 w-4 text-emerald-400" />
        Günlük Fiyat Serisi Karşılaştırması
      </h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="cmpA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="cmpB" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#334155' }} minTickGap={24} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(v) => [`${Number(v).toLocaleString('tr-TR')} ${a.unit}`, undefined]}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey={a.name} stroke="#10b981" strokeWidth={2} fill="url(#cmpA)" connectNulls dot={false} />
            <Area type="monotone" dataKey={b.name} stroke="#38bdf8" strokeWidth={2} fill="url(#cmpB)" connectNulls dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function MiniHistoryCard({ item, color }: { item: CompareItem; color: string }) {
  const data = (item.history ?? []).map((p) => ({ date: p.date.slice(5), fiyat: p.price }));
  return (
    <div className="card p-4">
      <h4 className="mb-3 text-sm font-semibold text-white">{item.name} — Günlük Fiyat Serisi</h4>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={`mini-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={{ stroke: '#334155' }} minTickGap={20} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(v) => [`${Number(v).toLocaleString('tr-TR')} ${item.unit}`, 'Ortalama']}
            />
            <Area type="monotone" dataKey="fiyat" stroke={color} strokeWidth={2} fill={`url(#mini-${color.replace('#', '')})`} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CompareHeader({ c, accent }: { c: CompareItem; accent: 'emerald' | 'sky' }) {
  const ring = accent === 'emerald' ? 'ring-emerald-500/30' : 'ring-sky-500/30';
  const dot = accent === 'emerald' ? 'bg-emerald-400' : 'bg-sky-400';
  return (
    <div className={cn('card p-4 ring-1', ring)}>
      <div className="flex items-center gap-2">
        <span className={cn('h-3 w-3 rounded-full', dot)} />
        <span className="text-sm font-semibold text-white">{c.name}</span>
        <span className="ml-auto text-xs text-slate-500">{c.category}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="tabular text-2xl font-bold text-white">{c.price.toLocaleString('tr-TR')}</span>
        <span className="text-xs text-slate-500">{c.unit}</span>
      </div>
      <div className="mt-1 text-[10px] text-slate-500">Tavan: {c.maxPrice.toLocaleString('tr-TR')} {c.unit}</div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
        {c.source === 'borsa' ? <Building2 className="h-3 w-3" /> : <Store className="h-3 w-3" />}
        {c.source === 'borsa' ? `${c.exchange} · ${c.city}` : c.source === 'halcsv' ? 'HKS Günlük Hal Ortalaması' : `${c.city} Toptancı Hali`}
      </div>
    </div>
  );
}

function CompareRow({
  label,
  a,
  b,
  highlight,
  last,
}: {
  label: string;
  a: React.ReactNode;
  b: React.ReactNode;
  highlight?: 'a' | 'b';
  last?: boolean;
}) {
  return (
    <div className={cn('grid grid-cols-3 items-center text-sm hover:bg-ink-800/20', !last && 'border-b border-ink-800/50')}>
      <div className="px-4 py-3 text-slate-400">{label}</div>
      <div className={cn('px-4 py-3 text-right tabular', highlight === 'a' && 'font-semibold text-emerald-400')}>
        {highlight === 'a' && <Check className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />}
        {a}
      </div>
      <div className={cn('px-4 py-3 text-right tabular', highlight === 'b' && 'font-semibold text-sky-400')}>
        {highlight === 'b' && <Check className="mr-1 inline h-3.5 w-3.5 text-sky-400" />}
        {b}
      </div>
    </div>
  );
}

function ProductPicker({
  label,
  value,
  onChange,
  exclude,
  accent,
  items,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
  exclude: string;
  accent: 'emerald' | 'sky';
  items: CompareItem[];
}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cur = items.find((c) => c.id === value);
  const ring = accent === 'emerald' ? 'ring-emerald-500/40' : 'ring-sky-500/40';

  const filtered = useMemo(() => {
    if (!filter.trim()) return items;
    const q = filter.toLowerCase();
    return items.filter((c) => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }, [filter, items]);

  return (
    <div className="relative flex-1">
      <div className="mb-1 stat-label">{label}</div>
      <button
        ref={buttonRef}
        onClick={() => {
          const rect = buttonRef.current?.getBoundingClientRect();
          if (rect) {
            const menuHeight = Math.min(320, window.innerHeight - 24);
            const left = Math.min(rect.left, Math.max(12, window.innerWidth - rect.width - 12));
            const top = rect.bottom + menuHeight + 4 <= window.innerHeight ? rect.bottom + 4 : Math.max(12, rect.top - menuHeight - 4);
            setMenuPosition({ top, left, width: rect.width });
          }
          setOpen((o) => !o);
        }}
        className={cn('ring-focus flex w-full items-center justify-between rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-left text-sm ring-1', ring)}
      >
        <span className="font-medium text-white">{cur?.name ?? 'Seçiniz'}</span>
        <Plus className={cn('h-4 w-4 text-slate-500 transition-transform', open && 'rotate-45')} />
      </button>
      {open && createPortal(
        <>
          <div className="fixed inset-0 z-[10000]" onClick={() => setOpen(false)} />
          <div
            className="fixed z-[10001] max-h-[min(20rem,calc(100vh-1.5rem))] overflow-hidden rounded-lg border border-ink-700 bg-ink-900 shadow-2xl"
            style={{ top: menuPosition.top, left: menuPosition.left, width: menuPosition.width }}
          >
            <div className="border-b border-ink-700 p-2">
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Ürün ara..."
                className="w-full rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-sm text-slate-200 placeholder:text-slate-600"
                autoFocus
              />
            </div>
            <div className="max-h-64 overflow-y-auto p-1">
              {filtered.filter((c) => c.id !== exclude).map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onChange(c.id);
                    setOpen(false);
                    setFilter('');
                  }}
                  className={cn('flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-ink-800', c.id === value ? 'text-emerald-300' : 'text-slate-300')}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{c.name}</div>
                    <div className="text-[10px] text-slate-600">{c.market ?? c.category}</div>
                  </div>
                  {c.source === 'borsa' ? <Building2 className="h-3 w-3 shrink-0 text-emerald-400" /> : c.source === 'halcsv' ? <Store className="h-3 w-3 shrink-0 text-sky-400" /> : <Store className="h-3 w-3 shrink-0 text-amber-400" />}
                </button>
              ))}
            </div>
          </div>
        </>,
        document.body,
      )}
    </div>
  );
}

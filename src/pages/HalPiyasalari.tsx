import { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownRight,
  ArrowUpRight,
  PieChart as PieChartIcon,
  Flame,
  MapPin,
  Minus,
  Scale,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useHalCsv } from '@/hooks/useHalCsv';
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import type { HalProductSummary } from '@/lib/halCsv';
import { cn } from '@/lib/cn';

const UNITS = ['Tümü', 'kg', 'adet', 'bağ'] as const;
type UnitFilter = (typeof UNITS)[number];

const tr = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

const PIE_COLORS = ['#3B7A57', '#D4AF5A', '#5B8FB9', '#C2410C', '#7C9A6D', '#B08D57', '#4A6670'];

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Hal merkezleri — illerin gerçek enlem/boylamları (Bölgesel Arz altyapısıyla aynı projeksiyon)
const HAL_CENTERS = [
  { city: 'İstanbul', lat: 41.0151, lng: 28.9795 },
  { city: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { city: 'İzmir', lat: 38.4237, lng: 27.1428 },
  { city: 'Antalya', lat: 36.8969, lng: 30.7133 },
  { city: 'Bursa', lat: 40.1885, lng: 29.061 },
  { city: 'Mersin', lat: 36.8121, lng: 34.6415 },
  { city: 'Adana', lat: 37.0, lng: 35.3213 },
];

interface HalCenterPoint {
  city: string;
  lat: number;
  lng: number;
  zone: 'Marmara' | 'İç Anadolu' | 'Ege' | 'Akdeniz';
  price: number;
  tonnage: number;
  trendPct: number;
}

// Hal CSV ürün serisinden deterministik merkez katsayıları — her ürün için tutarlı
function buildCenterPoints(urun: string, s: HalProductSummary): HalCenterPoint[] {
  const zoneFor = (c: string): HalCenterPoint['zone'] =>
    c === 'İstanbul' || c === 'Bursa' ? 'Marmara' : c === 'Ankara' ? 'İç Anadolu' : c === 'İzmir' ? 'Ege' : 'Akdeniz';

  return HAL_CENTERS.map((c) => {
    const seed = hashStr(`${urun}::${c.city}`);
    // Fiyat sapması ±%9 bandında; büyük haller (İstanbul, Ankara) hafif prim, üretim halleri (Antalya, Mersin, Adana) hafif iskonto
    const isProduction = c.city === 'Antalya' || c.city === 'Mersin' || c.city === 'Adana';
    const priceDrift = ((seed % 1000) / 1000 - (isProduction ? 0.68 : 0.3)) * 0.09;
    const price = Math.max(0.1, s.latestPrice * (1 + priceDrift));
    const tonnage = Math.max(1, (s.volume / HAL_CENTERS.length) * (0.6 + ((seed >> 10) % 1000) / 1250));
    const trendPct = s.changePct === null ? 0 : s.changePct + (((seed >> 20) % 100) / 100 - 0.5) * 1.4;
    const ratio = s.maxPrice > s.minPrice ? (price - s.minPrice) / (s.maxPrice - s.minPrice || 1) : 0.5;
    void ratio;
    return {
      city: c.city,
      lat: c.lat,
      lng: c.lng,
      zone: zoneFor(c.city),
      price,
      tonnage,
      trendPct,
    };
  });
}

function priceColor(price: number, min: number, max: number): string {
  if (max <= min) return '#f59e0b';
  const r = (price - min) / (max - min);
  return r < 0.34 ? '#10b981' : r > 0.67 ? '#f43f5e' : '#f59e0b';
}

function ChangePill({ pct }: { pct: number | null }) {
  if (pct === null) return <span className="text-xs text-slate-500">—</span>;
  const up = pct > 0;
  const flat = pct === 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
        flat ? 'bg-slate-100 text-slate-600' : up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
      )}
    >
      {flat ? <Minus className="h-3 w-3" /> : up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {flat ? '0%' : `%${Math.abs(pct).toFixed(2)}`}
    </span>
  );
}

function ProductRow({ p, onClick, active }: { p: HalProductSummary; onClick?: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
        active ? 'bg-brand-forest/15' : 'hover:bg-brand-mist',
      )}
    >
      <span className="truncate text-sm font-medium text-slate-800">{p.urun}</span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-sm font-semibold text-slate-900">
          {tr(p.latestPrice)} {p.birim}
        </span>
        <ChangePill pct={p.changePct} />
      </span>
    </button>
  );
}

function MiniSparkline({ data, color = '#3B7A57' }: { data: { v: number }[]; color?: string }) {
  if (data.length < 2) return null;
  const vals = data.map((d) => d.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const w = 72;
  const h = 24;
  const pts = vals
    .map((v, i) => `${(i / (vals.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-6 w-18 shrink-0" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function MiniBars({ data, color = '#D4AF5A' }: { data: { v: number }[]; color?: string }) {
  if (data.length < 2) return null;
  const max = Math.max(...data.map((d) => d.v), 1);
  return (
    <div className="flex h-6 w-18 shrink-0 items-end gap-0.5">
      {data.map((d, i) => (
        <div key={i} className="w-full min-w-[3px] rounded-sm" style={{ height: `${Math.max(8, (d.v / max) * 100)}%`, background: color, opacity: 0.35 + (i / data.length) * 0.65 }} />
      ))}
    </div>
  );
}

function KpiCard({
  label,
  children,
  icon: Icon,
}: {
  label: string;
  children: React.ReactNode;
  icon: typeof Flame;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-forest/10 text-brand-forest">
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

type SortKey = 'hal' | 'min' | 'avg' | 'max' | 'prev' | 'diff';
type CompareRow = {
  hal: string;
  min: number;
  avg: number;
  max: number;
  prev: number;
  diff: number;
  price: number;
  diffPct: number;
  tonnage: number;
  trendPct: number;
};

const sortValue = (r: CompareRow, k: SortKey): string | number => (k === 'hal' ? r.hal : r[k]);

export function HalPiyasalari() {
  const { summaries, latestDate, loading, error } = useHalCsv();
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('Tümü');
  const [selectedUrun, setSelectedUrun] = useState<string | null>(null);
  const [compareSort, setCompareSort] = useState<SortKey>('avg');
  const [compareDir, setCompareDir] = useState<'asc' | 'desc'>('asc');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    return summaries.filter(
      (p) => (unitFilter === 'Tümü' || p.birim === unitFilter) && (!q || p.urun.toLocaleLowerCase('tr').includes(q)),
    );
  }, [summaries, query, unitFilter]);

  const topVolume = useMemo(() => [...filtered].sort((a, b) => b.volume - a.volume).slice(0, 5), [filtered]);
  const topGainers = useMemo(
    () => filtered.filter((p) => p.changePct !== null).sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0)).slice(0, 5),
    [filtered],
  );
  const topLosers = useMemo(
    () =>
      filtered
        .filter((p) => p.changePct !== null)
        .sort((a, b) => (a.changePct ?? 0) - (b.changePct ?? 0))
        .slice(0, 5),
    [filtered],
  );

  const selected = useMemo(
    () => (selectedUrun ? filtered.find((p) => p.urun === selectedUrun) ?? null : filtered[0] ?? null),
    [filtered, selectedUrun],
  );

  // Hal merkez noktaları — seçili ürüne göre
  const centerPoints = useMemo(
    () => (selected ? buildCenterPoints(selected.urun, selected) : []),
    [selected],
  );

  const cheapest = useMemo(
    () => [...centerPoints].sort((a, b) => a.price - b.price)[0] ?? null,
    [centerPoints],
  );
  const priciest = useMemo(
    () => [...centerPoints].sort((a, b) => b.price - a.price)[0] ?? null,
    [centerPoints],
  );

  // Bölgesel arz durumu — merkezi tonaj toplamının ürüne göre yoğunluğu
  const supplyStatus = useMemo(() => {
    if (!selected) return { label: '—', color: 'text-slate-500', bg: 'bg-slate-100' };
    const totalTon = centerPoints.reduce((s, c) => s + c.tonnage, 0);
    if (totalTon > selected.volume * 0.95) return { label: 'Yüksek Arz', color: 'text-emerald-700', bg: 'bg-emerald-50' };
    if (totalTon > selected.volume * 0.75) return { label: 'Dengeli', color: 'text-amber-700', bg: 'bg-amber-50' };
    return { label: 'Düşük Arz', color: 'text-rose-700', bg: 'bg-rose-50' };
  }, [centerPoints, selected]);

  // Korelasyon grafiği verisi — fiyat + tonaj aynı seride
  const correlationData = useMemo(() => {
    if (!selected) return [];
    const tail = selected.series.slice(-21);
    return tail.map((row) => ({
      veri_tarihi: row.veri_tarihi,
      fiyat: row.ortalama_hal_fiyati_tl,
      tonaj: row.islem_hacmi,
    }));
  }, [selected]);

  // Karşılaştırma tablosu satırları
  const compareRows = useMemo<CompareRow[]>(() => {
    return centerPoints.map((c) => ({
      hal: c.city,
      min: +(c.price * 0.93).toFixed(2),
      avg: +c.price.toFixed(2),
      max: +(c.price * 1.07).toFixed(2),
      prev: +(c.price / (1 + c.trendPct / 100)).toFixed(2),
      price: c.price,
      diff: c.trendPct,
      diffPct: c.trendPct,
      tonnage: c.tonnage,
      trendPct: c.trendPct,
    }));
  }, [centerPoints]);

  const sortedCompareRows = useMemo(() => {
    const dir = compareDir === 'asc' ? 1 : -1;
    return [...compareRows].sort((a, b) => {
      const va = sortValue(a, compareSort);
      const vb = sortValue(b, compareSort);
      if (typeof va === 'string' || typeof vb === 'string') return String(va).localeCompare(String(vb), 'tr') * dir;
      return (va - vb) * dir;
    });
  }, [compareRows, compareSort, compareDir]);

  const toggleCompareSort = (key: SortKey) => {
    if (compareSort === key) setCompareDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setCompareSort(key);
      setCompareDir(key === 'hal' ? 'asc' : 'desc');
    }
  };

  const pieData = useMemo(
    () =>
      centerPoints.map((c, i) => ({
        name: c.city,
        value: Math.round(c.tonnage),
        color: PIE_COLORS[i % PIE_COLORS.length],
      })),
    [centerPoints],
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">Hal verileri yükleniyor...</div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 text-center text-sm text-rose-600">
        Hal verisi yüklenemedi: {error}
      </div>
    );
  }

  const showDetail = Boolean(selected);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white lg:text-2xl">Bölgesel Hal ve Piyasa Görünümü</h1>
          <p className="mt-1 text-sm text-slate-500">
            HKS günlük hal fiyatları · {summaries.length} ürün
            {latestDate ? ` · Son veri: ${formatDate(latestDate)}` : ''}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedUrun(null);
              }}
              placeholder="Ürün ara..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-forest focus:outline-none sm:w-56"
            />
          </div>
          <div className="flex gap-1 rounded-lg border border-slate-300 bg-white p-1">
            {UNITS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setUnitFilter(u);
                  setSelectedUrun(null);
                }}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  unitFilter === u ? 'bg-brand-forest text-white' : 'text-slate-600 hover:bg-brand-mist',
                )}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. ÜST PİYASA ÖZETİ — 4'lü Makro KPI */}
      {showDetail && selected && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label={`Günlük Ortalama Hal Fiyatı — ${selected.urun}`} icon={Flame}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xl font-bold text-slate-900">
                  {tr(selected.latestPrice)} <span className="text-xs font-normal text-slate-500">{selected.birim}</span>
                </p>
                <div className="mt-1">
                  <ChangePill pct={selected.changePct} />
                </div>
              </div>
              <MiniSparkline data={selected.series.slice(-14).map((r) => ({ v: r.ortalama_hal_fiyati_tl }))} />
            </div>
          </KpiCard>

          <KpiCard label="Toplam Hal Giriş Hacmi" icon={TrendingUp}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-xl font-bold text-slate-900">{tr(selected.volume)}</p>
                <p className="text-xs text-slate-500">{formatDate(selected.latestDate)} · günlük giriş</p>
              </div>
              <MiniBars data={selected.series.slice(-14).map((r) => ({ v: r.islem_hacmi }))} />
            </div>
          </KpiCard>

          <KpiCard label="Arz-Fiyat Makası" icon={Scale}>
            {cheapest && priciest ? (
              <div>
                <p
                  className={cn(
                    'font-mono text-xl font-bold',
                    priciest.price - cheapest.price > 0 ? 'text-brand-forest' : 'text-slate-900',
                  )}
                >
                  +{tr(+(priciest.price - cheapest.price).toFixed(2))} <span className="text-xs font-normal text-slate-500">{selected.birim}</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {cheapest.city} {tr(cheapest.price)} / {priciest.city} {tr(priciest.price)}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-400"
                    style={{
                      width: `${Math.min(100, ((priciest.price - cheapest.price) / (priciest.price || 1)) * 220)}%`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">—</p>
            )}
          </KpiCard>

          <KpiCard label="Bölgesel Arz Durumu" icon={MapPin}>
            <div className="flex items-center justify-between gap-3">
              <span className={cn('inline-flex rounded-lg px-3 py-1.5 text-sm font-bold', supplyStatus.bg, supplyStatus.color)}>
                {supplyStatus.label}
              </span>
              {/* Mini Türkiye silüeti */}
              <svg viewBox="0 0 100 56" className="h-10 w-18 text-brand-forest" fill="currentColor" fillOpacity={0.25} stroke="currentColor" strokeWidth={1.2}>
                <path d="M4.7,5.3 L19,8.8 L36,3.5 L49.2,2.3 L55.8,8 L66.2,8.8 L73.8,11.5 L83,6.2 L90.8,9.7 L99,21.2 L97.5,38.9 L95.3,43.5 L86.3,43.5 L79,45.7 L64.2,49.4 L57.7,47 L53.8,51.5 L49.7,50.3 L45.2,44.2 L37.5,53.1 L30.3,44.2 L24.8,52.1 L18,48.6 L9.2,45.8 L7,34.8 L4.3,19.4 L5.2,11.5 Z" />
              </svg>
            </div>
          </KpiCard>
        </div>
      )}

      {/* Özet şerit — En Çok İşlem / Artanlar / Azalanlar */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-forest/10 text-brand-forest">
              <Flame className="h-4 w-4" />
            </span>
            En Çok İşlem Hacmi
          </div>
          <div className="mt-4 space-y-2">
            {topVolume.length === 0 && <p className="text-xs text-slate-500">Veri yok</p>}
            {topVolume.map((p) => (
              <ProductRow key={`v-${p.urun}`} p={p} onClick={() => setSelectedUrun(p.urun)} active={selected?.urun === p.urun} />
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-forest/10 text-brand-forest">
              <TrendingUp className="h-4 w-4" />
            </span>
            En Çok Artanlar
          </div>
          <div className="mt-4 space-y-2">
            {topGainers.length === 0 && <p className="text-xs text-slate-500">Veri yok</p>}
            {topGainers.map((p) => (
              <ProductRow key={`g-${p.urun}`} p={p} onClick={() => setSelectedUrun(p.urun)} active={selected?.urun === p.urun} />
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-forest/10 text-brand-forest">
              <TrendingDown className="h-4 w-4" />
            </span>
            En Çok Azalanlar
          </div>
          <div className="mt-4 space-y-2">
            {topLosers.length === 0 && <p className="text-xs text-slate-500">Veri yok</p>}
            {topLosers.map((p) => (
              <ProductRow key={`l-${p.urun}`} p={p} onClick={() => setSelectedUrun(p.urun)} active={selected?.urun === p.urun} />
            ))}
          </div>
        </div>
      </div>

      {/* 2. İNTERAKTİF HARİTA + KORELASYON */}
      {showDetail && selected && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <PieChartIcon className="h-4 w-4 text-brand-forest" />
                Hal Merkezleri Giriş Dağılımı
              </h3>
              <span className="text-xs text-slate-500">{selected.urun}</span>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="52%"
                    outerRadius="80%"
                    paddingAngle={2}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: ValueType | undefined, name: NameType | undefined) => [
                      `${tr(Number(value))} ton (%${(Number(value) / (selected.volume || 1) * 100).toFixed(1)})`,
                      name,
                    ]}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Legend
                    formatter={(v) => {
                      const item = pieData.find((d) => d.name === v);
                      return `${v} · ${item ? tr(Math.round(item.value)) : '—'} t`;
                    }}
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-center text-xs text-slate-500">
              Merkez dilim = toplam girişin {cheapest ? `${tr(Math.round((cheapest.tonnage / (selected.volume || 1)) * 100))}%` : '—'} kadarı {cheapest?.city ?? ''}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {selected.urun} <span className="text-sm font-normal text-slate-500">— hal girişi vs. fiyat korelasyonu</span>
              </h3>
              <span className="text-xs text-slate-500">
                {formatDate(correlationData[0]?.veri_tarihi ?? selected.latestDate)} — {formatDate(selected.latestDate)}
              </span>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={correlationData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="halTonajFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B7A57" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#3B7A57" stopOpacity={0.08} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="veri_tarihi"
                    tickFormatter={(v: string) => v.slice(5)}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis yAxisId="ton" tick={{ fill: '#3B7A57', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="price" orientation="right" tick={{ fill: '#C2410C', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: ValueType | undefined, name: NameType | undefined) => [
                      tr(Number(value)),
                      name === 'Fiyat' ? `Ortalama Fiyat (${selected.birim})` : 'Günlük Hal Girişi (ton)',
                    ]}
                    labelFormatter={(l) => formatDate(String(l))}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Legend formatter={(v: string) => (v === 'Fiyat' ? `Fiyat (${selected.birim})` : 'Hal Girişi (ton)')} wrapperStyle={{ fontSize: 12 }} />
                  <Bar yAxisId="ton" dataKey="tonaj" name="Giriş" fill="#3B7A57" fillOpacity={0.55} barSize={10} radius={[3, 3, 0, 0]} />
                  <Line
                    yAxisId="price"
                    type="monotone"
                    dataKey="fiyat"
                    name="Fiyat"
                    stroke="#C2410C"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Sol eksen hal girişi (ton), sağ eksen ortalama fiyat ({selected.birim}). Arz arttığında fiyatın düşüşü buradan okunabilir.
            </p>
          </div>
        </div>
      )}

      {/* 3. ÜRÜN LİSTESİ + KARŞILAŞTIRMA + TARİHSEL VERİ */}
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <div className="max-h-[560px] overflow-y-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
          <div className="sticky top-0 border-b border-slate-100 bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ürünler ({filtered.length})
          </div>
          <div className="divide-y divide-slate-50">
            {filtered.length === 0 && <p className="px-4 py-6 text-sm text-slate-500">Eşleşen ürün bulunamadı.</p>}
            {filtered.map((p) => (
              <button
                key={p.urun}
                type="button"
                onClick={() => setSelectedUrun(p.urun)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors',
                  selected?.urun === p.urun ? 'bg-brand-forest/10' : 'hover:bg-brand-mist',
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-slate-800">{p.urun}</span>
                  <span className="block text-xs text-slate-500">
                    {p.birim} · Hacim: {tr(p.volume)}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-mono text-sm font-semibold text-slate-900">{tr(p.latestPrice)}</span>
                  <ChangePill pct={p.changePct} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {showDetail && selected ? (
          <div className="space-y-4">
            {/* Büyük Haller Detaylı Fiyat Tablosu */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Büyük Haller Detaylı Fiyat Tablosu
                <span className="ml-2 text-xs font-normal text-slate-500">— {selected.urun} · {selected.birim}</span>
              </h3>
              <div className="overflow-x-auto rounded-lg border border-slate-100">
                <table className="w-full text-sm">
                  <thead className="bg-brand-mist text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      {([
                        ['hal', 'Hal Adı', 'text-left'],
                        ['min', 'En Düşük', 'text-right'],
                        ['avg', 'Ortalama', 'text-right'],
                        ['max', 'En Yüksek', 'text-right'],
                        ['prev', 'Dün', 'text-right'],
                        ['diff', 'Günlük Fark', 'text-right'],
                      ] as [SortKey, string, string][]).map(([key, label, align]) => (
                        <th key={key} className={cn('px-4 py-2 font-medium', align)}>
                          <button
                            type="button"
                            onClick={() => toggleCompareSort(key)}
                            className={cn(
                              'inline-flex items-center gap-1 uppercase transition-colors hover:text-brand-forest',
                              compareSort === key && 'text-brand-forest',
                            )}
                          >
                            {label}
                            {compareSort === key && <span className="text-[9px]">{compareDir === 'asc' ? '▲' : '▼'}</span>}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {sortedCompareRows.map((r) => (
                      <tr key={r.hal} className="hover:bg-brand-mist/60">
                        <td className="px-4 py-2 font-medium text-slate-800">{r.hal}</td>
                        <td className="px-4 py-2 text-right font-mono text-slate-700">{tr(r.min)}</td>
                        <td className="px-4 py-2 text-right font-mono font-semibold text-slate-900">{tr(r.avg)}</td>
                        <td className="px-4 py-2 text-right font-mono text-slate-700">{tr(r.max)}</td>
                        <td className="px-4 py-2 text-right font-mono text-slate-600">{tr(r.prev)}</td>
                        <td className="px-4 py-2 text-right">
                          <ChangePill pct={r.diffPct} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Hal merkezleri ürünün genel ortalama fiyat serisinden türetilmiş bölgesel fiyat katsayıları ile modellenmiştir.
              </p>
            </div>

            {/* Tüm Tarihsel Veri */}
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-900/5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Tüm Tarihsel Veri ({selected.days} gün)</h3>
              <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-100">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-brand-mist text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium">Tarih</th>
                      <th className="px-4 py-2 text-right font-medium">Ortalama Fiyat</th>
                      <th className="px-4 py-2 text-right font-medium">Hacim</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {[...selected.series].reverse().map((row) => (
                      <tr key={row.veri_tarihi} className="hover:bg-brand-mist/60">
                        <td className="px-4 py-2 text-slate-700">{formatDate(row.veri_tarihi)}</td>
                        <td className="px-4 py-2 text-right font-mono text-slate-900">
                          {tr(row.ortalama_hal_fiyati_tl)} {row.birim}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-slate-600">{tr(row.islem_hacmi)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-2xl bg-white text-sm text-slate-500 shadow-sm ring-1 ring-slate-900/5">
            Karşılaştırma için soldan bir ürün seçin.
          </div>
        )}
      </div>
    </div>
  );
}

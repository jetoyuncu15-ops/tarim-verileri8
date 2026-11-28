import { useMemo, useState } from 'react';
import { Search, Building2, Table2 } from 'lucide-react';
import { useBorsalar } from '@/services/useBorsalar';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';

type SortKey = 'product' | 'exchange' | 'last' | 'changePct' | 'volume';

const FILTER_ORDER = ['Konya', 'Antalya', 'Samsun', 'Bursa', 'Adana', 'Şanlıurfa', 'Edirne'];

interface UnifiedRow {
  key: string;
  product: string;
  exchange: string;
  city: string;
  minPrice: number;
  last: number;
  maxPrice: number;
  volume: number;
  unit: string;
  changePct: number;
}

export function UnifiedBorsalar() {
  const markets = useBorsalar();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<string>('Tümü');
  const [sortKey, setSortKey] = useState<SortKey>('exchange');

  const cityOptions = useMemo(() => {
    const present = new Set(markets.map((m) => m.city));
    const ordered = FILTER_ORDER.filter((c) => present.has(c));
    const rest = [...present].filter((c) => !FILTER_ORDER.includes(c)).sort((a, b) => a.localeCompare(b, 'tr'));
    return [...ordered, ...rest];
  }, [markets]);

  const rows = useMemo<UnifiedRow[]>(() => {
    const out: UnifiedRow[] = [];
    markets.forEach((m) => {
      m.quotes.forEach((q) => {
        out.push({
          key: `${m.city}-${q.product}-${q.symbol}`,
          product: q.product,
          exchange: m.name,
          city: m.city,
          minPrice: q.minPrice ?? 0,
          last: q.last,
          maxPrice: q.maxPrice ?? 0,
          volume: q.volume,
          unit: q.unit,
          changePct: q.changePct,
        });
      });
    });
    return out;
  }, [markets]);

  const filtered = useMemo(() => {
    const q = query.toLocaleLowerCase('tr-TR');
    return rows
      .filter((r) => (cityFilter === 'Tümü' || r.city === cityFilter) && r.product.toLocaleLowerCase('tr-TR').includes(q))
      .sort((a, b) => {
        switch (sortKey) {
          case 'product': return a.product.localeCompare(b.product, 'tr');
          case 'exchange': return a.city.localeCompare(b.city, 'tr') || a.product.localeCompare(b.product, 'tr');
          case 'last': return b.last - a.last;
          case 'changePct': return b.changePct - a.changePct;
          case 'volume': return b.volume - a.volume;
          default: return 0;
        }
      });
  }, [rows, query, cityFilter, sortKey]);

  const loading = rows.length === 0;

  return (
    <div className="space-y-5">
      {/* Filtre çubuğu */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/20">
            {filtered.length} kayıt
          </span>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="ring-focus rounded-lg border border-ink-700 bg-ink-850 px-3 py-1.5 text-sm text-slate-200"
          >
            <option value="Tümü" className="bg-ink-900">Tümü</option>
            {cityOptions.map((c) => (
              <option key={c} value={c} className="bg-ink-900">{c}</option>
            ))}
          </select>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="ring-focus rounded-lg border border-ink-700 bg-ink-850 px-3 py-1.5 text-sm text-slate-200"
          >
            <option value="exchange" className="bg-ink-900">Sırala: Borsa</option>
            <option value="product" className="bg-ink-900">Sırala: Ürün (A-Z)</option>
            <option value="last" className="bg-ink-900">Sırala: Fiyat (yüksek)</option>
            <option value="changePct" className="bg-ink-900">Sırala: Değişim</option>
            <option value="volume" className="bg-ink-900">Sırala: Hacim</option>
          </select>
        </div>
        <div className="relative max-w-xs w-full lg:w-auto">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ürün ara..."
            className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-600"
          />
        </div>
      </div>

      {/* Birleşik tablo */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-ink-700/60 bg-ink-850/60 px-4 py-3">
          <Table2 className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Tüm Borsalar — Birleşik Ürün Tablosu</h3>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-ink-700/60 bg-ink-850/40 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5 font-medium">Ürün</th>
                <th className="px-4 py-2.5 font-medium">Borsa</th>
                <th className="px-4 py-2.5 text-right font-medium">Taban</th>
                <th className="px-4 py-2.5 text-right font-medium">Ortalama</th>
                <th className="px-4 py-2.5 text-right font-medium">Tavan</th>
                <th className="px-4 py-2.5 text-right font-medium">Miktar (kg)</th>
                <th className="px-4 py-2.5 text-right font-medium">% Değişim</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">Borsa verileri yükleniyor...</td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.key} className="transition-colors hover:bg-ink-800/30">
                    <td className="px-4 py-3 font-medium text-slate-200">{r.product}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Building2 className="h-3.5 w-3.5 text-emerald-500/70" />
                        {r.exchange}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular text-slate-400">{r.minPrice.toLocaleString('tr-TR')}</td>
                    <td className="px-4 py-3 text-right tabular font-semibold text-white">{r.last.toLocaleString('tr-TR')} <span className="text-[10px] font-normal text-slate-600">{r.unit}</span></td>
                    <td className="px-4 py-3 text-right tabular text-slate-400">{r.maxPrice.toLocaleString('tr-TR')}</td>
                    <td className="px-4 py-3 text-right tabular text-slate-400">{formatNumber(r.volume)}</td>
                    <td className="px-4 py-3 text-right">
                      <ChangeBadge value={r.changePct} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="px-4 py-10 text-center text-sm text-slate-500">Aramanızla eşleşen ürün bulunamadı.</div>
        )}
      </div>

      <p className={cn('text-center text-[11px] text-slate-600')}>
        % Değişim, güncel ortalama fiyatın önceki işlem günü arşiv ortalamasına göre farkıdır.
      </p>
    </div>
  );
}

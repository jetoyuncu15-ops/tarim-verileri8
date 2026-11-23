import { useMemo, useState, useRef, useEffect } from 'react';
import { Search, TrendingUp, Building2, MapPin } from 'lucide-react';
import { commodities, matchCommodityId } from '@/lib/mockData';
import { useBorsalar } from '@/services/useBorsalar';
import { useNav } from '@/App';
import { cn } from '@/lib/cn';

interface SearchResult {
  type: 'product' | 'borsa' | 'city';
  label: string;
  subtitle: string;
  icon: 'product' | 'borsa' | 'city';
  action: () => void;
}

export function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { goExchange, goProduct } = useNav();
  const exchangeMarkets = useBorsalar();

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const items: SearchResult[] = [];

    commodities.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)) {
        items.push({
          type: 'product',
          label: c.name,
          subtitle: `${c.category} · ${c.price.toLocaleString('tr-TR')} ${c.unit}`,
          icon: 'product',
          action: () => goProduct(c.name, 'commodities'),
        });
      }
    });

    exchangeMarkets.forEach((m) => {
      if (m.name.toLowerCase().includes(q) || m.city.toLowerCase().includes(q)) {
        items.push({
          type: 'borsa',
          label: m.name,
          subtitle: m.city,
          icon: 'borsa',
          action: () => goExchange(m.name),
        });
      }
      m.quotes.forEach((quote) => {
        if (quote.product.toLowerCase().includes(q) && !items.some((i) => i.label === quote.product && i.type === 'product')) {
          items.push({
            type: 'product',
            label: quote.product,
            subtitle: `${m.city} · ${quote.last.toLocaleString('tr-TR')} ${quote.unit}`,
            icon: 'product',
            action: () => goProduct(quote.product, 'commodities'),
          });
        }
      });
    });

    const seenCities = new Set<string>();
    exchangeMarkets.forEach((m) => {
      if (m.city.toLowerCase().includes(q) && !seenCities.has(m.city)) {
        seenCities.add(m.city);
        items.push({
          type: 'city',
          label: m.city,
          subtitle: m.name,
          icon: 'city',
          action: () => goExchange(m.name),
        });
      }
    });

    return items.slice(0, 12);
  }, [query, goExchange, goProduct, exchangeMarkets]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      results[activeIndex].action();
      setQuery('');
      setOpen(false);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Ürün, borsa veya il ara..."
        className="ring-focus w-44 rounded-lg border border-ink-700 bg-ink-850 py-1.5 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-600 lg:w-64"
      />
      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full z-[99999] mt-1 max-h-96 overflow-y-auto rounded-xl border border-slate-600 bg-slate-950 p-1.5 shadow-2xl shadow-black/50 ring-1 ring-white/10">
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-500">Sonuç bulunamadı</div>
          ) : (
            results.map((r, i) => (
              <button
                key={`${r.type}-${r.label}-${i}`}
                onClick={() => {
                  r.action();
                  setQuery('');
                  setOpen(false);
                }}
                onMouseEnter={() => setActiveIndex(i)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors',
                  i === activeIndex ? 'bg-slate-800/80' : 'hover:bg-slate-800/50',
                )}
              >
                <span className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-md ring-1',
                  r.icon === 'product' ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20' :
                  r.icon === 'borsa' ? 'bg-sky-500/10 text-sky-400 ring-sky-500/20' :
                  'bg-amber-500/10 text-amber-400 ring-amber-500/20',
                )}>
                  {r.icon === 'product' ? <TrendingUp className="h-3.5 w-3.5" /> :
                   r.icon === 'borsa' ? <Building2 className="h-3.5 w-3.5" /> :
                   <MapPin className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-slate-100">{r.label}</div>
                  <div className="truncate text-[10px] text-slate-500">{r.subtitle}</div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

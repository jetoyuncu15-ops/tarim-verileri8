import { useTickerBand } from '@/hooks/useTickerBand';
import { useNav } from '@/App';

export function TickerBand() {
  const { items } = useTickerBand(45);
  const { goProduct } = useNav();
  const loop = items.length > 0 ? [...items, ...items] : [];

  return (
    <div className="relative overflow-hidden border-y border-ink-700/60 bg-ink-900/80">
      <div className="mask-fade-x flex">
        <div className="flex animate-ticker whitespace-nowrap py-2 will-change-transform">
          {loop.map((it, i) => (
            <button
              key={i}
              onClick={() => goProduct(it.name, 'commodities')}
              className="flex items-center gap-2 px-5 text-sm transition-colors hover:bg-ink-800/40"
              title={`${it.name} — Emtia Analizi'ne git`}
            >
              <span className="font-medium text-slate-200">{it.displayName}</span>
              <span className="tabular text-slate-400">
                {it.price.toLocaleString('tr-TR')} <span className="text-slate-600">{it.unit}</span>
              </span>
              {it.isHal && (
                <span className="rounded bg-amber-500/10 px-1 py-0.5 text-[8px] font-semibold uppercase text-amber-300 ring-1 ring-amber-500/20">
                  Hal
                </span>
              )}
              {it.isBorsa && (
                <span className="rounded bg-emerald-500/10 px-1 py-0.5 text-[8px] font-semibold uppercase text-emerald-300 ring-1 ring-emerald-500/20">
                  Borsa
                </span>
              )}
              <span className="ml-2 h-3 w-px bg-ink-600" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

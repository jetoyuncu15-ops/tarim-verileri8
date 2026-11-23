import { Activity } from 'lucide-react';
import { useTickerBand } from '@/hooks/useTickerBand';

export function PriceTicker() {
  const { items, loading } = useTickerBand(45);
  const loop = items.length > 0 ? [...items, ...items] : [];

  return (
    <section aria-label="Canlı piyasa fiyatları" className="border-y border-brand-card bg-brand-card">
      <div className="group flex items-center overflow-hidden">
        <div className="flex shrink-0 items-center gap-2 border-r border-brand-forest/60 bg-brand-dark px-4 py-3 sm:px-6">
          <Activity className="h-4 w-4 text-brand-gold" />
          <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-brand-gold">
            Piyasa Fiyatları
          </span>
        </div>
        <div className="relative min-h-[46px] flex-1 overflow-hidden">
          {loading && items.length === 0 ? (
            <div className="flex h-full items-center px-6 text-sm text-brand-subtle">Piyasa verileri yükleniyor...</div>
          ) : (
            <div
              className="animate-ticker flex w-max items-center gap-10 py-3 group-hover:[animation-play-state:paused]"
              style={{ animationDuration: '900s' }}
            >
              {loop.map((item, index) => (
                <div key={`${item.displayName}-${index}`} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="text-sm text-brand-subtle">{item.displayName}</span>
                  <span className="font-mono text-sm font-semibold text-white">
                    {item.price.toLocaleString('tr-TR')} <span className="text-xs text-brand-subtle/80">{item.unit}</span>
                  </span>
                  {item.isHal && (
                    <span className="rounded bg-brand-gold/20 px-1.5 py-0.5 text-[8px] font-semibold uppercase text-brand-dark">
                      Hal
                    </span>
                  )}
                  {item.isBorsa && (
                    <span className="rounded bg-brand-forest px-1.5 py-0.5 text-[8px] font-semibold uppercase text-white">
                      Borsa
                    </span>
                  )}
                  <span className="h-1 w-1 rounded-full bg-brand-gold" aria-hidden />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

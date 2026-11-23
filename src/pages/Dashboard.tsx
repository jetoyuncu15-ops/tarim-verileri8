import { useEffect, useMemo, useState } from 'react';
import { TrendingUp, Building2, Activity, Layers, ArrowRight, Zap, Store } from 'lucide-react';
import { LineChart, Sparkline } from '@/components/charts/LineChart';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { StatCard } from '@/components/ui/StatCard';
import { indexMetrics, inputCostSeries } from '@/lib/mockData';
import { fetchAllBorsalar } from '@/services/borsaData';
import { useHalCsv } from '@/hooks/useHalCsv';
import type { ExchangeMarket } from '@/types';
import { formatNumber, formatPct, formatTRY, trendColor } from '@/lib/format';
import { useNav } from '@/App';
import { useMarket } from '@/context/MarketContext';
import { cn } from '@/lib/cn';

export function Dashboard() {
  const { goExchange, goPage } = useNav();
  const { data } = useMarket();
  const { gubre: gubreVeri, mazot: mazotVeri, tohum: tohumVeri, sulama: sulamaVeri, iscilik: iscilikVeri, girdiMaliyet } = data;

  const [exchangeMarkets, setExchangeMarkets] = useState<ExchangeMarket[]>([]);
  const { summaries: halCsvSummaries, latestDate: halLatestDate } = useHalCsv();

  useEffect(() => {
    fetchAllBorsalar().then(setExchangeMarkets);
  }, []);

  // Günlük seed — her gün farklı rastgele seçim
  const dailySeed = useMemo(() => {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }, []);

  function dailyRandom<T>(arr: T[], count: number, seed: number): T[] {
    let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const pool = [...arr];
    const result: T[] = [];
    for (let i = 0; i < Math.min(count, pool.length); i++) {
      const idx = Math.floor(rnd() * pool.length);
      result.push(pool.splice(idx, 1)[0]);
    }
    return result;
  }

  const inputChart = useMemo(
    () => inputCostSeries.map((p) => (p.gubre + p.mazot + p.tohum + p.iscilik + p.elektrik) / 5),
    [],
  );

  const girdiMaliyetEndeksi = girdiMaliyet.endIndex;
  const girdiMaliyetChange = girdiMaliyet.changePct;

  // Canlı verilerle endeks listesini güncelle
  const canliIndexler = useMemo(() => {
    return indexMetrics.map((m) => {
      if (m.id === 'girdi-maliyet') return { ...m, value: girdiMaliyet.endIndex, changePct: girdiMaliyet.changePct };
      if (m.id === 'gubre') return { ...m, value: gubreVeri.endIndex, changePct: gubreVeri.changePct };
      if (m.id === 'mazot') return { ...m, value: mazotVeri.endIndex, changePct: mazotVeri.changePct };
      if (m.id === 'elektrik') return {
        ...m,
        value: sulamaVeri.endIndex,
        changePct: sulamaVeri.changePct,
        description: sulamaVeri.isReal ? 'EPİAŞ canlı veri · Sulama Elektrik Endeksi' : m.description,
      };
      if (m.id === 'iscilik') return { ...m, value: iscilikVeri.endIndex, changePct: iscilikVeri.changePct };
      if (m.id === 'tohum') return { ...m, value: tohumVeri.endIndex, changePct: tohumVeri.changePct };
      return m;
    });
  }, [sulamaVeri, iscilikVeri, tohumVeri, gubreVeri, mazotVeri, girdiMaliyet]);

  const totalVolume = exchangeMarkets.reduce((s, m) => s + m.totalVolume, 0);

  // Öne çıkan borsalar — her gün rastgele 6 borsa
  const featuredExchanges = useMemo(
    () => exchangeMarkets.length >= 6 ? dailyRandom(exchangeMarkets, 6, dailySeed) : exchangeMarkets,
    [dailySeed, exchangeMarkets],
  );

  // Her borsa kartında rastgele 5 ürün
  const featuredQuotes = useMemo(() => {
    const map: Record<string, ExchangeMarket['quotes']> = {};
    featuredExchanges.forEach((m, i) => {
      map[m.name] = m.quotes.length > 5 ? dailyRandom(m.quotes, 5, dailySeed + i * 17) : m.quotes;
    });
    return map;
  }, [featuredExchanges, dailySeed]);

  const dailyBorsaQuote = useMemo(() => {
    const market = dailyRandom(exchangeMarkets, 1, dailySeed + 101)[0];
    const quote = market ? dailyRandom(market.quotes.filter((item) => item.last > 0), 1, dailySeed + 103)[0] : undefined;
    return market && quote ? { market, quote } : null;
  }, [dailySeed, exchangeMarkets]);

  const dailyHalQuote = useMemo(() => {
    const price = dailyRandom(halCsvSummaries.filter((item) => item.latestPrice > 0), 1, dailySeed + 107)[0];
    return price ? { price } : null;
  }, [dailySeed, halCsvSummaries]);

  // Günün öne çıkan hareketleri — her borsadan rastgele 1 ürün
  const dailyMovers = useMemo(() => {
    return exchangeMarkets.map((m, i) => {
      const q = dailyRandom(m.quotes, 1, dailySeed + i * 31)[0];
      return {
        name: q.product,
        price: q.last,
        unit: q.unit,
        changePct: q.changePct,
        exchange: m.name,
        city: m.city,
      };
    });
  }, [dailySeed, exchangeMarkets]);

  return (
    <div className="space-y-6">
      {/* Üst KPI şeridi */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Girdi Maliyet Endeksi"
          value={girdiMaliyet.endIndex.toFixed(1)}
          unit="puan"
          accent="amber"
          sub={
            <span className="flex items-center gap-1.5">
              <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300 ring-1 ring-amber-500/20">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Canlı
              </span>
              <ChangeBadge value={girdiMaliyet.changePct} />
            </span>
          }
        />
        <StatCard
          label="Toplam Borsa Hacmi"
          value={formatNumber(totalVolume)}
          unit="ton"
          accent="emerald"
          sub={<span className="text-slate-500">{exchangeMarkets.length} borsa · bugün</span>}
        />
        <StatCard
          label="Günün Borsa Ürünü"
          value={dailyBorsaQuote?.quote.product ?? 'Veri bekleniyor'}
          sub={dailyBorsaQuote ? <span className="text-slate-500">{dailyBorsaQuote.market.name} · {dailyBorsaQuote.market.city}</span> : <span className="text-slate-500">Borsa verisi bekleniyor</span>}
          accent="emerald"
        />
        <StatCard
          label="Günün Hal Ürünü"
          value={dailyHalQuote?.price.urun ?? 'Veri bekleniyor'}
          sub={dailyHalQuote ? <span className="text-slate-500">HKS Günlük Hal · {dailyHalQuote.price.latestPrice.toLocaleString('tr-TR')} ₺/{dailyHalQuote.price.birim}</span> : <span className="text-slate-500">Hal verisi bekleniyor</span>}
          accent="amber"
        />
      </div>

      {/* Endeks + Girdi maliyet grafiği */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-emerald-400" />
                Girdi Maliyet Eğilimi 
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">Gübre, mazot, tohum ve işçilik bileşik endeksi</p>
            </div>
            <ChangeBadge value={4.2} size="md" />
          </div>
          <LineChart data={inputChart} color="#f59e0b" height={240} showGrid showAxis />
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            {[
              { label: 'Gübre', color: '#10b981' },
              { label: 'Mazot', color: '#f59e0b' },
              { label: 'Tohum', color: '#38bdf8' },
              { label: 'İşçilik', color: '#a78bfa' },
              { label: 'Elektrik/Sulama', color: '#f472b6' },
            ].map((l) => (
              <span key={l.label} className="flex items-center gap-1.5 text-slate-400">
                <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
            <Layers className="h-4 w-4 text-emerald-400" />
            Tarımsal Endeksler
            <span className="ml-auto text-xs font-normal text-slate-500">Karta tıkla → analiz</span>
          </h3>
          <div className="space-y-3">
            {canliIndexler.map((m) => (
              <button
                key={m.id}
                onClick={() => goPage('commodities')}
                className="group flex w-full items-center justify-between rounded-lg border border-ink-700/50 bg-ink-850/50 p-3 text-left transition-all hover:border-emerald-500/30 hover:ring-1 hover:ring-emerald-500/20"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium text-slate-200">{m.name}</span>
                    {m.id === 'girdi-maliyet' && (
                      <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300 ring-1 ring-amber-500/20">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Canlı
                      </span>
                    )}
                    {m.id === 'gubre' && (
                      <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300 ring-1 ring-amber-500/20">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Canlı
                      </span>
                    )}
                    {m.id === 'mazot' && (
                      <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300 ring-1 ring-amber-500/20">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Canlı
                      </span>
                    )}
                    {m.id === 'elektrik' && sulamaVeri?.isReal && (
                      <span className="flex items-center gap-0.5 rounded bg-emerald-500/15 px-1 py-0.5 text-[9px] font-medium text-emerald-300 ring-1 ring-emerald-500/20">
                        <Zap className="h-2.5 w-2.5" /> Canlı
                      </span>
                    )}
                    {m.id === 'iscilik' && (
                      <span className="flex items-center gap-0.5 rounded bg-violet-500/15 px-1 py-0.5 text-[9px] font-medium text-violet-300 ring-1 ring-violet-500/20">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" /> Canlı
                      </span>
                    )}
                    {m.id === 'tohum' && (
                      <span className="flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300 ring-1 ring-amber-500/20">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Canlı
                      </span>
                    )}
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-400 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="tabular text-base font-semibold text-white">
                      {m.value.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-slate-500">{m.unit}</span>
                    <ChangeBadge value={m.changePct} />
                  </div>
                </div>
                <Sparkline data={m.sparkline} color={m.changePct >= 0 ? '#10b981' : '#f43f5e'} width={70} height={28} />
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-ink-700/50 pt-3 text-[10px] text-slate-600">
            <span>{sulamaVeri.source}</span>
          </div>
        </div>
      </div>

      {/* Borsa piyasaları — öne çıkanlar */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Öne Çıkan Borsalar</h3>
          </div>
          <span className="text-xs text-slate-500">{exchangeMarkets.length} borsadan günlük seçim · Karta tıkla → detay</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featuredExchanges.map((market) => (
            <button
              key={market.name}
              onClick={() => goExchange(market.name)}
              className="card card-hover group w-full p-4 text-left transition-all hover:ring-1 hover:ring-emerald-500/30"
            >
              <div className="mb-3 flex items-center justify-between border-b border-ink-700/50 pb-3">
                <div>
                  <div className="text-sm font-semibold text-white">{market.name}</div>
                  <div className="text-xs text-slate-500">{market.city}</div>
                </div>
                <div className="text-right">
                  <div className="stat-label">Hacim</div>
                  <div className="tabular text-sm font-medium text-slate-300">
                    {formatNumber(market.totalVolume)} <span className="text-xs text-slate-600">ton</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {featuredQuotes[market.name]?.map((q) => (
                  <div key={q.symbol} className="flex items-center justify-between text-sm">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-200">{q.product}</div>
                      <div className="tabular text-[10px] text-slate-600">{q.symbol}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular font-medium text-white">
                        {q.last.toLocaleString('tr-TR')}
                        <span className="ml-1 text-[10px] text-slate-500">{q.unit}</span>
                      </span>
                      <ChangeBadge value={q.changePct} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-end gap-1 border-t border-ink-700/50 pt-2 text-xs font-medium text-emerald-400 transition-transform group-hover:translate-x-0.5">
                Borsa Detayı <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Hal Piyasaları — HKS günlük veri */}
      {halCsvSummaries.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-white">Hal Piyasaları</h3>
            </div>
            <button onClick={() => goPage('hal')} className="flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300">
              Tümü <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((group) => {
              const groupItems = dailyRandom(halCsvSummaries.filter((p) => p.latestPrice > 0), 5, dailySeed + group * 13 + 200).map((summary) => ({
                urun: summary.urun,
                fiyat: summary.latestPrice,
                birim: summary.birim,
                degisim: summary.changePct,
              }));
              return (
                <button
                  key={group}
                  onClick={() => goPage('hal')}
                  className="card card-hover group w-full p-4 text-left transition-all hover:ring-1 hover:ring-amber-500/30"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-ink-700/50 pb-3">
                    <div>
                      <div className="text-sm font-semibold text-white">HKS Günlük Hal</div>
                      <div className="text-xs text-slate-500">{halLatestDate ?? '—'} tarihli veri</div>
                    </div>
                    <span className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300 ring-1 ring-emerald-500/20">
                      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-400" /> Canlı
                    </span>
                  </div>
                  <div className="space-y-2">
                    {groupItems.map((p, i) => (
                      <div key={`${p.urun}-${i}`} className="flex items-center justify-between text-sm">
                        <span className="truncate font-medium text-slate-200">{p.urun}</span>
                        <span className="tabular font-medium text-white">
                          {p.fiyat.toLocaleString('tr-TR')}
                          <span className="ml-1 text-[10px] text-slate-500">₺/{p.birim}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-1 border-t border-ink-700/50 pt-2 text-xs font-medium text-amber-400 transition-transform group-hover:translate-x-0.5">
                    Hal Detayı <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Günün öne çıkan hareketleri — her borsadan rastgele 1 ürün */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            Günün Öne Çıkan Hareketleri
          </h3>
          <span className="flex items-center gap-1 rounded bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-sky-500/20">
            <Store className="h-2.5 w-2.5" /> {exchangeMarkets.length} Borsa · Günlük seçim
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-700/50 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="pb-2 pr-4 font-medium">Ürün</th>
                <th className="pb-2 pr-4 font-medium">Borsa</th>
                <th className="pb-2 pr-4 text-right font-medium">Fiyat</th>
                <th className="pb-2 pr-4 text-right font-medium">Değişim</th>
              </tr>
            </thead>
            <tbody>
              {dailyMovers.map((m, i) => (
                <tr key={`${m.name}-${i}`} className="border-b border-ink-800/50 last:border-0 hover:bg-ink-800/30">
                  <td className="py-2.5 pr-4 font-medium text-slate-200">{m.name}</td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 ring-1 ring-emerald-500/20">
                      {m.exchange}
                    </span>
                    <span className="ml-2 text-[10px] text-slate-600">{m.city}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-right tabular text-white">
                    {m.price.toLocaleString('tr-TR')} <span className="text-xs text-slate-600">{m.unit}</span>
                  </td>
                  <td className={cn('py-2.5 pr-4 text-right tabular font-medium', trendColor(m.changePct))}>
                    {formatPct(m.changePct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-600">
        Sunulan veriler gecikmeli olabilir. — gerçek veri içerir. {formatTRY(0, 0).replace('0,00', '')}
      </p>
    </div>
  );
}

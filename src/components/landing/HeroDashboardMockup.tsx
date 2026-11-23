import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, Bell, Search } from 'lucide-react';
import { heroChartData, heroRegionTiles } from '@/lib/landingContent';

const kpis = [
  { label: 'TZOB Buğday', value: '12.60', unit: 'TL/kg', up: true },
  { label: 'Mazot Ortalama', value: '97.09', unit: 'TL/LT', up: false },
  { label: 'Mısır Borsa', value: '11.20', unit: 'TL/kg', up: true },
];

function tileClass(intensity: number) {
  if (intensity >= 60) return 'border-brand-forest bg-brand-forest text-white';
  if (intensity >= 40) return 'border-brand-gold/60 bg-brand-gold/20 text-brand-dark';
  return 'border-brand-subtle/40 bg-white text-brand-dark';
}

export function HeroDashboardMockup() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="absolute -inset-6 rounded-[2rem] bg-brand-forest/25 blur-3xl" aria-hidden />

      <div className="relative overflow-hidden rounded-2xl border border-brand-card bg-brand-dark shadow-2xl shadow-black/50 transition-transform duration-500 hover:-translate-y-1">
        <div className="flex items-center gap-3 border-b border-brand-card bg-brand-card px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-brand-gold/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-brand-forest" />
          </div>
          <div className="flex flex-1 items-center gap-2 rounded-lg bg-brand-dark/70 px-3 py-1.5 text-xs text-brand-subtle">
            <Search className="h-3.5 w-3.5" />
            <span className="truncate">tarımfinans.com/dashboard</span>
          </div>
          <Bell className="h-4 w-4 text-brand-subtle" />
        </div>

        <div className="grid grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-brand-card bg-brand-card p-2.5 transition-colors duration-300 hover:border-brand-gold/60 sm:p-3"
            >
              <p className="truncate text-[10px] text-brand-subtle sm:text-xs">{kpi.label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-white sm:text-lg">{kpi.value}</p>
              <p className="flex items-center gap-1 font-mono text-[10px] text-brand-subtle/80 sm:text-xs">
                {kpi.unit}
                <ArrowUpRight className={`h-3 w-3 ${kpi.up ? 'text-brand-gold' : 'rotate-90 text-rose-300'}`} />
              </p>
            </div>
          ))}
        </div>

        <div className="px-3 sm:px-4">
          <div className="rounded-xl bg-white p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-brand-dark">Buğday Aylık Fiyat Trendi</p>
              <span className="font-mono text-[11px] text-brand-forest">TL/kg</span>
            </div>
            <div className="h-40 sm:h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={heroChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="heroPriceFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B7A57" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#3B7A57" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="ay" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip
                    contentStyle={{ background: '#132C3C', border: 'none', borderRadius: 8, color: '#FFFFFF', fontSize: 12 }}
                    labelStyle={{ color: '#CBD5E1' }}
                  />
                  <Area type="monotone" dataKey="fiyat" stroke="#3B7A57" strokeWidth={2.5} fill="url(#heroPriceFill)" name="Fiyat" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-white">Bölgesel Arz Yoğunluğu</p>
            <span className="text-[11px] text-brand-gold">Yüksek / Orta</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {heroRegionTiles.map((tile) => (
              <div
                key={tile.name}
                className={`rounded-lg border px-2 py-2 text-center transition-transform duration-300 hover:-translate-y-0.5 ${tileClass(tile.intensity)}`}
              >
                <p className="truncate text-[11px] font-medium">{tile.name}</p>
                <p className="font-mono text-[10px] opacity-80">%{tile.intensity}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

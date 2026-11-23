import { X, Clock, TrendingUp, TrendingDown, AlertTriangle, Minus, CalendarDays, ShieldAlert, Flame, Droplets, ArrowRight, PenLine, MapPin, Target, Gauge, Layers } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatPct } from '@/lib/format';
import type { NewsItem, ImpactSignal, CalendarEvent, RiskBullet } from '@/lib/newsData';
import type { EditorArticle } from '@/services/editorArticles';

function Backdrop({ onClose }: { onClose: () => void }) {
  return <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />;
}

function Shell({ onClose, children, maxW = 'max-w-2xl' }: { onClose: () => void; children: React.ReactNode; maxW?: string }) {
  return (
    <div className="fixed inset-0 z-[30001] flex items-center justify-center p-4">
      <Backdrop onClose={onClose} />
      <div className={cn('relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl', maxW)}>
        <button onClick={onClose} className="absolute right-4 top-4 z-20 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-ink-800 hover:text-slate-300" aria-label="Kapat">
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

function ImpactPill({ impact, label }: { impact: ImpactSignal; label: string }) {
  const config: Record<ImpactSignal, { bg: string; text: string; ring: string; icon: typeof TrendingUp }> = {
    bullish: { bg: 'bg-emerald-500/10', text: 'text-emerald-300', ring: 'ring-emerald-500/30', icon: TrendingUp },
    bearish: { bg: 'bg-rose-500/10', text: 'text-rose-300', ring: 'ring-rose-500/30', icon: TrendingDown },
    warning: { bg: 'bg-amber-500/10', text: 'text-amber-300', ring: 'ring-amber-500/30', icon: AlertTriangle },
    neutral: { bg: 'bg-slate-500/10', text: 'text-slate-300', ring: 'ring-slate-500/30', icon: Minus },
  };
  const c = config[impact];
  const Icon = c.icon;
  return (
    <div className={cn('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ring-1', c.bg, c.text, c.ring)}>
      <Icon className="h-4 w-4" />
      <span className="text-xs font-semibold">{label}</span>
    </div>
  );
}

export function NewsDetailModal({ item, onClose }: { item: NewsItem; onClose: () => void }) {
  return (
    <Shell onClose={onClose}>
      <div className="relative overflow-hidden px-6 pt-6 pb-2">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/8 via-transparent to-rose-500/8" />
        <div className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {item.isHero && <span className="rounded-md bg-rose-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-300 ring-1 ring-rose-500/30">Manşet</span>}
            <span className="rounded-md bg-ink-800 px-2 py-1 text-[10px] font-medium text-slate-400">{item.region}</span>
            <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> {timeAgo(item.publishedMinAgo)}</span>
            <span className="text-[11px] font-medium text-slate-400">{item.source}</span>
          </div>
          <h2 className="mb-2 text-xl font-bold leading-snug text-white lg:text-2xl">{item.title}</h2>
          <div className="mb-4">
            <ImpactPill impact={item.impact} label={item.impactLabel} />
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <p className="mb-4 text-sm leading-relaxed text-slate-300">{item.summary}</p>
        <p className="mb-5 text-sm leading-relaxed text-slate-400">{item.impactDesc}</p>

        <div className="mb-5 rounded-xl border border-ink-700/60 bg-ink-850/50 p-4">
          <h4 className="mb-3 text-xs font-semibold text-slate-300">İlgili Emtia</h4>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-900/60 px-3 py-2">
              <span className="text-xs font-medium text-slate-400">{item.commodityTag}</span>
              <span className="tabular text-base font-bold text-white">{item.commodityPrice.toLocaleString('tr-TR')}</span>
              <span className="text-[11px] text-slate-500">{item.commodityUnit}</span>
              <span className={cn('flex items-center gap-0.5 text-xs font-semibold', item.commodityChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                {item.commodityChangePct >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {formatPct(item.commodityChangePct)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {item.tags.map((t) => <span key={t} className="rounded-md bg-sky-500/10 px-2 py-1 text-[10px] font-medium text-sky-300/80">{t}</span>)}
        </div>
      </div>
    </Shell>
  );
}

export function ArticleDetailModal({ article, onClose }: { article: EditorArticle; onClose: () => void }) {
  const date = article.published_at ? new Date(article.published_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return (
    <Shell onClose={onClose}>
      <div className="relative overflow-hidden px-6 pt-6 pb-2">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent" />
        <div className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
              <PenLine className="h-3 w-3" /> {article.category}
            </span>
            <span className="text-[11px] font-medium text-slate-400">{article.author_name}</span>
            {date && <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> {date}</span>}
          </div>
          <h2 className="mb-2 text-xl font-bold leading-snug text-white lg:text-2xl">{article.title}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <p className="mb-4 text-sm leading-relaxed text-slate-300">{article.summary}</p>
        <div className="whitespace-pre-wrap rounded-xl border border-ink-700/60 bg-ink-850/40 p-4 text-sm leading-7 text-slate-400">
          {article.content}
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.tags.map((t: string) => <span key={t} className="rounded-md bg-sky-500/10 px-2 py-1 text-[10px] font-medium text-sky-300/80">{t}</span>)}
        </div>
      </div>
    </Shell>
  );
}

export function CalendarDetailModal({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const importanceConfig = { high: { text: 'text-rose-300', bg: 'bg-rose-500/10', ring: 'ring-rose-500/30', label: 'Yüksek Önem' }, medium: { text: 'text-amber-300', bg: 'bg-amber-500/10', ring: 'ring-amber-500/30', label: 'Orta Önem' }, low: { text: 'text-slate-300', bg: 'bg-slate-500/10', ring: 'ring-slate-500/30', label: 'Düşük Önem' } };
  const ic = importanceConfig[event.importance];
  return (
    <Shell onClose={onClose} maxW="max-w-lg">
      <div className="relative overflow-hidden px-6 pt-6 pb-2">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/8 via-transparent to-transparent" />
        <div className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={cn('rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ring-1', ic.bg, ic.text, ic.ring)}>{ic.label}</span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400"><CalendarDays className="h-3 w-3" /> {event.source}</span>
            <span className="tabular rounded-md bg-ink-800 px-2 py-1 text-[11px] font-bold text-slate-200">{event.time}</span>
          </div>
          <h2 className="mb-1 text-xl font-bold leading-snug text-white">{event.title}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <p className="mb-5 text-sm leading-relaxed text-slate-400">{event.description}</p>
        <div className="space-y-3">
          <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><Gauge className="h-3.5 w-3.5 text-emerald-400" /> Olası Etki</div>
            <ImpactPill impact={event.impact} label={impactLabel(event.impact)} />
          </div>
          <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><Layers className="h-3.5 w-3.5 text-emerald-400" /> İlgili Ürünler</div>
            <div className="flex flex-wrap gap-1.5">
              {event.relatedCommodities.map((c) => <span key={c} className="rounded-md bg-sky-500/10 px-2 py-1 text-[10px] font-medium text-sky-300/80">{c}</span>)}
            </div>
          </div>
          <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300"><Clock className="h-3.5 w-3.5 text-emerald-400" /> Geri Sayım</div>
            <p className="text-xs text-slate-400">
              {event.countdownMin < 60 ? `${event.countdownMin} dakika sonra` : `${Math.floor(event.countdownMin / 60)} saat ${event.countdownMin % 60} dakika sonra`}
            </p>
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function RiskDetailModal({ risk, onClose }: { risk: RiskBullet; onClose: () => void }) {
  const levelConfig: Record<RiskBullet['level'], { text: string; bg: string; ring: string; icon: typeof Flame; label: string; border: string }> = {
    critical: { text: 'text-rose-300', bg: 'bg-rose-500/10', ring: 'ring-rose-500/30', icon: Flame, label: 'Kritik', border: 'border-rose-500/30' },
    high: { text: 'text-amber-300', bg: 'bg-amber-500/10', ring: 'ring-amber-500/30', icon: AlertTriangle, label: 'Yüksek', border: 'border-amber-500/30' },
    moderate: { text: 'text-sky-300', bg: 'bg-sky-500/10', ring: 'ring-sky-500/30', icon: Droplets, label: 'Orta', border: 'border-sky-500/30' },
  };
  const c = levelConfig[risk.level];
  const Icon = c.icon;
  return (
    <Shell onClose={onClose} maxW="max-w-lg">
      <div className={cn('relative overflow-hidden border-b px-6 pt-6 pb-4', c.border)}>
        <div className={cn('absolute inset-0 opacity-30', c.bg)} />
        <div className="relative">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={cn('flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ring-1', c.bg, c.text, c.ring)}>
              <Icon className="h-3 w-3" /> {c.label}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400"><MapPin className="h-3 w-3" /> {risk.region}</span>
          </div>
          <h2 className="mb-1 text-xl font-bold leading-snug text-white">{risk.risk}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-4">
        <p className="mb-5 text-sm leading-relaxed text-slate-400">{risk.description}</p>
        <div className="space-y-3">
          <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><ArrowRight className="h-3.5 w-3.5 text-emerald-400" /> İlgili Ürünler</div>
            <div className="flex flex-wrap gap-1.5">
              {risk.commodity.split(', ').map((c) => <span key={c} className="rounded-md bg-sky-500/10 px-2 py-1 text-[10px] font-medium text-sky-300/80">{c}</span>)}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300"><Target className="h-3.5 w-3.5 text-emerald-400" /> Gerçekleşme Olasılığı</div>
              <p className="text-xs font-medium text-slate-200">{risk.probability}</p>
            </div>
            <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
              <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-300"><Clock className="h-3.5 w-3.5 text-emerald-400" /> Etki Zaman Aralığı</div>
              <p className="text-xs font-medium text-slate-200">{risk.timeFrame}</p>
            </div>
          </div>
          <div className="rounded-xl border border-ink-700/60 bg-ink-850/50 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><Gauge className="h-3.5 w-3.5 text-emerald-400" /> Piyasa Etkisi</div>
            <ImpactPill impact={risk.impact} label={impactLabel(risk.impact)} />
          </div>
        </div>
      </div>
    </Shell>
  );
}

function impactLabel(impact: ImpactSignal): string {
  const labels: Record<ImpactSignal, string> = {
    bullish: 'Boğa Sinyali — Yükseliş Baskısı',
    bearish: 'Ayı Sinyali — Düşüş Baskısı',
    warning: 'Risk Uyarısı',
    neutral: 'Nötr Etki',
  };
  return labels[impact];
}

function timeAgo(min: number): string {
  if (min < 60) return `${min} dk önce`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h < 24) return `${h} sa ${m} dk önce`;
  const d = Math.floor(h / 24);
  return `${d} gün önce`;
}

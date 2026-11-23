import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Heart, Play, ShieldCheck, Timer, Trophy } from 'lucide-react';
import { useNav } from '@/App';
import { cn } from '@/lib/cn';

const DAILY_LIMIT = 8;
const WATCH_DURATION_MS = 6000;
const STORAGE_KEY = 'tarimfinans-donation-ads';

interface DailyWatchState {
  date: string;
  count: number;
}

function getTodayState(): DailyWatchState {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as DailyWatchState | null;
    const today = new Date().toISOString().slice(0, 10);
    return parsed?.date === today ? parsed : { date: today, count: 0 };
  } catch {
    return { date: new Date().toISOString().slice(0, 10), count: 0 };
  }
}

export function DonationPage() {
  const { goPage } = useNav();
  const [watchState, setWatchState] = useState<DailyWatchState>(getTodayState);
  const [watching, setWatching] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(6);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!watching) return;
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, Math.ceil((WATCH_DURATION_MS - elapsed) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(interval);
        const next = { date: new Date().toISOString().slice(0, 10), count: watchState.count + 1 };
        setWatchState(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setWatching(false);
        setCompleted(true);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [watching, watchState.count]);

  const remaining = DAILY_LIMIT - watchState.count;
  const startWatching = () => {
    if (remaining <= 0 || watching) return;
    setCompleted(false);
    setSecondsLeft(6);
    setWatching(true);
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 via-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <Heart className="h-3.5 w-3.5" /> Tarım&Finans destek alanı
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Bir reklam izleyerek tarım verisine destek olun.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Her tamamlanan kısa reklam, platformun canlı piyasa verileri ve üretici araçlarını sürdürmesine katkı sağlar. Günlük en fazla 8 reklam izleyebilirsiniz.</p>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="stat-label">Bugünkü destek hakkınız</div>
              <div className="mt-2 flex items-end gap-2"><span className="tabular text-4xl font-bold text-white">{watchState.count}</span><span className="mb-1 text-slate-500">/ {DAILY_LIMIT} reklam</span></div>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400"><Trophy className="h-6 w-6" /></div>
          </div>
          <div className="mt-5 grid grid-cols-8 gap-1.5">{Array.from({ length: DAILY_LIMIT }, (_, index) => <div key={index} className={cn('h-2 rounded-full', index < watchState.count ? 'bg-emerald-400' : 'bg-ink-700')} />)}</div>
          <div className="mt-6 rounded-xl border border-ink-700 bg-ink-900/70 p-4">
            {watching ? (
              <div className="text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-400/30 text-emerald-400"><Timer className="h-6 w-6 animate-pulse" /></div><h3 className="mt-3 font-semibold text-white">Sponsor mesajı oynatılıyor</h3><p className="mt-1 text-xs text-slate-500">Tamamlanmasına {secondsLeft} saniye kaldı.</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-700"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${((6 - secondsLeft) / 6) * 100}%` }} /></div></div>
            ) : completed ? (
              <div className="text-center"><CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" /><h3 className="mt-3 font-semibold text-white">Bugünkü desteğiniz kaydedildi</h3><p className="mt-1 text-xs text-slate-500">Kalan hakkınız: {remaining}</p></div>
            ) : remaining > 0 ? (
              <div className="text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400"><Play className="ml-0.5 h-6 w-6" /></div><h3 className="mt-3 font-semibold text-white">Kısa sponsor mesajını izleyin</h3><p className="mt-1 text-xs text-slate-500">İzleme tamamlandığında platform desteğine katkı sağlanır.</p><button onClick={startWatching} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-emerald-400"><Play className="h-4 w-4" /> Reklamı Başlat</button></div>
            ) : (
              <div className="text-center"><ShieldCheck className="mx-auto h-10 w-10 text-slate-500" /><h3 className="mt-3 font-semibold text-white">Günlük sınır doldu</h3><p className="mt-1 text-xs text-slate-500">Yeni haklarınız yarın otomatik olarak açılır.</p></div>
            )}
          </div>
        </section>

        <aside className="card p-5 sm:p-6">
          <div className="stat-label">Şeffaf destek modeli</div>
          <div className="mt-4 space-y-4 text-sm text-slate-400">
            <div className="flex gap-3"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span>Günlük izleme sınırı 8 reklamla korunur.</span></div>
            <div className="flex gap-3"><Timer className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span>Her sponsor mesajı yaklaşık 6 saniye sürer.</span></div>
            <div className="flex gap-3"><Heart className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span>Destekler, üretici odaklı piyasa araçlarının devamına katkı verir.</span></div>
          </div>
          <button onClick={() => goPage('advertise')} className="mt-6 flex w-full items-center justify-between rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-slate-300 transition hover:border-emerald-500/30 hover:text-white">Markanızla destek olun <ArrowRight className="h-4 w-4" /></button>
        </aside>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Bell, TrendingUp, TrendingDown, Newspaper, Check, X, Smartphone } from 'lucide-react';
import { cn } from '@/lib/cn';
import { newsItems } from '@/lib/newsData';
import { commodities } from '@/lib/mockData';
import { useBorsalar } from '@/services/useBorsalar';
import { formatPct } from '@/lib/format';

interface NotifItem {
  id: string;
  type: 'price' | 'news' | 'system';
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

export function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const borsaMarkets = useBorsalar();
  const [items, setItems] = useState<NotifItem[]>(() => buildItems(borsaMarkets.length));

  if (!open) return null;

  // Rebuild when borsa data loads
  const currentItems = items.length === 0 && borsaMarkets.length > 0 ? buildItems(borsaMarkets.length) : items;

  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, read: true })));
  const markRead = (id: string) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));

  const unreadCount = currentItems.filter((i) => !i.read).length;

  return (
    <>
      <div className="fixed inset-0 z-[99997]" onClick={onClose} />
      <div className="absolute right-0 top-full z-[99998] mt-1 w-80 overflow-hidden rounded-xl border border-ink-700 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-700/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-semibold text-white">Bildirimler</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {unreadCount} yeni
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={markAllRead}
              className="rounded-md px-2 py-1 text-[10px] text-slate-400 transition-colors hover:bg-ink-800 hover:text-slate-200"
            >
              Tümünü okundu işaretle
            </button>
            <button onClick={onClose} className="rounded-md p-1 text-slate-500 hover:bg-ink-800 hover:text-slate-300">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto thin-scroll">
          {currentItems.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500">Bildirim yok</div>
          ) : (
            currentItems.map((item) => (
              <button
                key={item.id}
                onClick={() => markRead(item.id)}
                className={cn(
                  'flex w-full items-start gap-3 border-b border-ink-700/40 px-4 py-3 text-left transition-colors hover:bg-ink-800/50',
                  !item.read && 'bg-emerald-500/5',
                )}
              >
                <span className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ring-1',
                  item.type === 'price' && (item.desc.includes('yükseldi') ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20' : 'bg-rose-500/10 text-rose-400 ring-rose-500/20'),
                  item.type === 'news' && 'bg-sky-500/10 text-sky-400 ring-sky-500/20',
                  item.type === 'system' && 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
                )}>
                  {item.type === 'price' && (item.desc.includes('yükseldi') ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />)}
                  {item.type === 'news' && <Newspaper className="h-3.5 w-3.5" />}
                  {item.type === 'system' && <Check className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-medium text-slate-200">{item.title}</span>
                    {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{item.desc}</div>
                  <div className="mt-0.5 text-[9px] text-slate-600">{item.time}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  );
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  let s = seed;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildItems(borsaCount: number = 0): NotifItem[] {
  const now = new Date();
  const dailySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const out: NotifItem[] = [];

  const shuffledCommodities = seededShuffle(commodities, dailySeed).slice(0, 3);
  for (const c of shuffledCommodities) {
    out.push({
      id: `price-${c.id}`,
      type: 'price',
      title: c.name,
      desc: `${c.changeDay >= 0 ? 'yükseldi' : 'düştü'} ${formatPct(c.changeDay)} · ${c.price.toLocaleString('tr-TR')} ${c.unit}`,
      time: 'Bugün',
      read: false,
    });
  }

  const shuffledNews = seededShuffle(newsItems, dailySeed + 7).slice(0, 2);
  for (const n of shuffledNews) {
    out.push({
      id: `news-${n.id}`,
      type: 'news',
      title: n.title,
      desc: n.summary ?? n.category,
      time: n.publishedMinAgo < 60 ? `${n.publishedMinAgo} dk önce` : `${Math.floor(n.publishedMinAgo / 60)} sa önce`,
      read: false,
    });
  }

  out.push({
    id: 'system-sync',
    type: 'system',
    title: 'Borsa verileri senkronize edildi',
    desc: `${borsaCount} borsa · son güncelleme başarılı`,
    time: 'Az önce',
    read: true,
  });

  return out;
}

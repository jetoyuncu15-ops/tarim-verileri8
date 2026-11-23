import { useEffect, useState, useMemo, useCallback } from 'react';
import { Newspaper, Search, Clock, TrendingUp, TrendingDown, AlertTriangle, Minus, CalendarDays, ShieldAlert, Flame, Droplets, ArrowRight, PenLine, Plus, Trash2, Eye, EyeOff, X, Send, CheckCircle2, FileText, Megaphone } from 'lucide-react';
import {
  newsCategories,
  newsRegions,
  type NewsCategory,
  type ImpactSignal,
  type NewsItem,
  type RiskBullet,
  type CalendarEvent,
} from '@/lib/newsData';
import { formatPct } from '@/lib/format';
import { cn } from '@/lib/cn';
import { fetchPublishedArticles, fetchAllArticles, createArticle, deleteArticle, updateArticle, type EditorArticle } from '@/services/editorArticles';
import { fetchPublishedContent, fetchAllContent, createContent, deleteContent, updateContent, type EditorContentItem, type EditorContentType } from '@/services/editorContent';
import { contentToNews, contentToCalendar, contentToRisk } from '@/lib/contentConverter';
import { supabase } from '@/lib/supabase';
import { NewsDetailModal, ArticleDetailModal, CalendarDetailModal, RiskDetailModal } from '@/components/NewsDetailModals';

type CategoryFilter = NewsCategory | 'all';

const QUICK_TAGS = [
  'Boğa Sinyali', 'Ayı Sinyali', 'Yükseliş Baskısı', 'Düşüş Baskısı',
  'Risk Uyarısı', 'Maliyet Baskısı', 'Arz Şoku', 'Talep Artışı',
  'Kritik', 'Yüksek', 'Orta', 'Düşük',
  'Türkiye', 'Global', 'AB', 'ABD', 'Asya', 'Latin Amerika',
];

const ARTICLE_CATEGORIES = ['Gıda', 'Tarım', 'Ekonomi', 'Piyasa', 'Teknoloji', 'Risk Analizi', 'Makro'];

const IMPACT_OPTIONS: { value: ImpactSignal; label: string }[] = [
  { value: 'bullish', label: 'Boğa Sinyali (Yükseliş)' },
  { value: 'bearish', label: 'Ayı Sinyali (Düşüş)' },
  { value: 'warning', label: 'Risk Uyarısı' },
  { value: 'neutral', label: 'Nötr' },
];

const NEWS_CATEGORY_OPTIONS: { value: NewsCategory; label: string }[] = [
  { value: 'son-dakika', label: 'Son Dakika' },
  { value: 'jeopolitik', label: 'Jeopolitik & Riskler' },
  { value: 'usda-makro', label: 'USDA & Makro Veriler' },
  { value: 'borsa-emtia', label: 'Borsa & Emtia' },
  { value: 'hava-kuraklik', label: 'Hava Durumu & Kuraklık' },
];

const IMPORTANCE_OPTIONS = [
  { value: 'high', label: 'Yüksek' },
  { value: 'medium', label: 'Orta' },
  { value: 'low', label: 'Düşük' },
];

const RISK_LEVEL_OPTIONS = [
  { value: 'critical', label: 'Kritik' },
  { value: 'high', label: 'Yüksek' },
  { value: 'moderate', label: 'Orta' },
];

type EditorTab = 'article' | 'news' | 'calendar' | 'risk';

const TAB_CONFIG: { key: EditorTab; label: string; icon: typeof PenLine }[] = [
  { key: 'article', label: 'Makale', icon: FileText },
  { key: 'news', label: 'Haber', icon: Megaphone },
  { key: 'calendar', label: 'Takvim', icon: CalendarDays },
  { key: 'risk', label: 'Risk', icon: ShieldAlert },
];

export function NewsPage() {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [region, setRegion] = useState<string>('Global');
  const [search, setSearch] = useState('');
  const [articles, setArticles] = useState<EditorArticle[]>([]);
  const [editorContent, setEditorContent] = useState<EditorContentItem[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [canEdit, setCanEdit] = useState(false);

  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<EditorArticle | null>(null);
  const [selectedCalendar, setSelectedCalendar] = useState<CalendarEvent | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<RiskBullet | null>(null);

  const refreshAll = useCallback(() => {
    fetchPublishedArticles().then(setArticles);
    fetchPublishedContent().then(setEditorContent);
  }, []);

  useEffect(() => {
    refreshAll();
    supabase?.auth.getUser().then(({ data }) => {
      const email = data.user?.email?.toLowerCase() ?? '';
      setCanEdit(email === 'tarimfinans@kladogram.com' || email === 'editor@kladogram.com');
    });
    const { data: listener } = supabase?.auth.onAuthStateChange(() => {
      supabase?.auth.getUser().then(({ data }) => {
        const email = data.user?.email?.toLowerCase() ?? '';
        setCanEdit(email === 'tarimfinans@kladogram.com' || email === 'editor@kladogram.com');
      });
    }) ?? { data: null };
    return () => listener?.subscription.unsubscribe();
  }, [refreshAll]);

  const editorNews = useMemo(() => editorContent.filter((c) => c.content_type === 'news').map(contentToNews), [editorContent]);
  const editorCalendar = useMemo(() => editorContent.filter((c) => c.content_type === 'calendar').map(contentToCalendar), [editorContent]);
  const editorRisk = useMemo(() => editorContent.filter((c) => c.content_type === 'risk').map(contentToRisk), [editorContent]);

  const allNews = editorNews;
  const allCalendar = editorCalendar;
  const allRisk = editorRisk;

  const filtered = useMemo(() => {
    return allNews.filter((n) => {
      if (category !== 'all' && n.category !== category) return false;
      if (region !== 'Global' && n.region !== region) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!n.title.toLowerCase().includes(q) && !n.summary.toLowerCase().includes(q) && !n.tags.some((t) => t.toLowerCase().includes(q)))
          return false;
      }
      return true;
    });
  }, [allNews, category, region, search]);

  const filteredArticles = useMemo(() => {
    if (!search.trim()) return articles;
    const q = search.toLowerCase();
    return articles.filter((a) => a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q));
  }, [articles, search]);

  const hero = filtered.find((n) => n.isHero) ?? filtered[0] ?? null;
  const feed = filtered.filter((n) => n.id !== hero?.id);

  const editorNewsCount = editorNews.length;
  const editorCalendarCount = editorCalendar.length;
  const editorRiskCount = editorRisk.length;

  return (
    <div className="space-y-5">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {newsCategories.map((c) => (
              <button
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                  category === c.key ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30' : 'bg-ink-850 text-slate-400 hover:bg-ink-800 hover:text-slate-200',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Haberlerde ara..."
                className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-600 lg:w-56"
              />
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="ring-focus rounded-lg border border-ink-700 bg-ink-850 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-200"
              >
                {newsRegions.map((r) => (
                  <option key={r} value={r} className="bg-ink-900">{r}</option>
                ))}
              </select>
            </div>
            {canEdit && (
              <button
                onClick={() => setEditorOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition-colors hover:bg-emerald-500/25"
              >
                <PenLine className="h-3.5 w-3.5" /> Editör Köşesi
              </button>
            )}
          </div>
        </div>
      </div>

      {articles.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <PenLine className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">FoodEcon Editör Köşesi</h3>
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/20">{filteredArticles.length} makale</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredArticles.map((a) => (
              <ArticleCard key={a.id} article={a} onClick={() => setSelectedArticle(a)} />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {hero && <HeroNews item={hero} onClick={() => setSelectedNews(hero)} />}
          {feed.length > 0 ? (
            <div className="space-y-3">
              {feed.map((item) => <NewsCard key={item.id} item={item} onClick={() => setSelectedNews(item)} />)}
            </div>
          ) : (
            !hero && (
              <div className="card p-8 text-center">
                <Newspaper className="mx-auto mb-3 h-8 w-8 text-slate-600" />
                <p className="text-sm text-slate-500">Seçili filtrelere uygun haber bulunamadı.</p>
              </div>
            )
          )}
        </div>
        <div className="space-y-4">
          <EconomicCalendar events={allCalendar} onSelect={setSelectedCalendar} editorCount={editorCalendarCount} />
          <RiskMapSummary risks={allRisk} onSelect={setSelectedRisk} editorCount={editorRiskCount} />
        </div>
      </div>

      {canEdit && editorOpen && <EditorPanel onClose={() => { setEditorOpen(false); refreshAll(); }} />}
      {selectedNews && <NewsDetailModal item={selectedNews} onClose={() => setSelectedNews(null)} />}
      {selectedArticle && <ArticleDetailModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />}
      {selectedCalendar && <CalendarDetailModal event={selectedCalendar} onClose={() => setSelectedCalendar(null)} />}
      {selectedRisk && <RiskDetailModal risk={selectedRisk} onClose={() => setSelectedRisk(null)} />}


    </div>
  );
}

function ArticleCard({ article, onClick }: { article: EditorArticle; onClick: () => void }) {
  const date = article.published_at ? new Date(article.published_at).toLocaleDateString('tr-TR') : '';
  return (
    <div onClick={onClick} className="card card-hover cursor-pointer p-4 transition-transform hover:scale-[1.01]">
      <div className="mb-2 flex items-center gap-2">
        <span className="flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
          <PenLine className="h-3 w-3" /> {article.category}
        </span>
        <span className="text-[11px] text-slate-500">{article.author_name}</span>
        {date && <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> {date}</span>}
      </div>
      <h3 className="mb-1.5 text-sm font-semibold leading-snug text-white">{article.title}</h3>
      <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-500">{article.summary}</p>
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {article.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300/80">{t}</span>
          ))}
        </div>
        <span className="text-[10px] font-medium text-emerald-400">Devamını oku</span>
      </div>
    </div>
  );
}

function HeroNews({ item, onClick }: { item: NewsItem; onClick: () => void }) {
  return (
    <div onClick={onClick} className="card card-hover relative cursor-pointer overflow-hidden p-0 transition-transform hover:scale-[1.005]">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-ink-850/40 to-rose-500/10" />
      <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="relative p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-300 ring-1 ring-rose-500/30">Manşet</span>
          <span className="rounded-md bg-ink-800 px-2 py-1 text-[10px] font-medium text-slate-400">{item.region}</span>
          <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> {timeAgo(item.publishedMinAgo)}</span>
        </div>
        <h2 className="mb-2 text-xl font-bold leading-snug text-white lg:text-2xl">{item.title}</h2>
        <p className="mb-4 text-sm leading-relaxed text-slate-400">{item.summary}</p>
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
          <ImpactBadge item={item} size="md" />
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((t) => <span key={t} className="rounded-md bg-sky-500/10 px-2 py-1 text-[10px] font-medium text-sky-300/80">{t}</span>)}
          </div>
        </div>
        <p className="mt-3 text-[11px] font-medium text-emerald-400">Haberin tamamını okumak için tıklayın</p>
      </div>
    </div>
  );
}

function NewsCard({ item, onClick }: { item: NewsItem; onClick: () => void }) {
  return (
    <div onClick={onClick} className="card card-hover cursor-pointer p-4 transition-transform hover:scale-[1.005]">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400">{item.source}</span>
            <span className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> {timeAgo(item.publishedMinAgo)}</span>
            <span className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] text-slate-500">{item.region}</span>
          </div>
          <h3 className="mb-1.5 text-sm font-semibold leading-snug text-white">{item.title}</h3>
          <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-500">{item.summary}</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {item.tags.map((t) => <span key={t} className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300/80">{t}</span>)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ImpactBadge item={item} size="sm" />
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[11px] text-slate-400">
                <span className="font-medium text-slate-300">{item.commodityTag}</span>
                <span className="tabular font-semibold text-white">{item.commodityPrice.toLocaleString('tr-TR')}</span>
                <span className="text-slate-600">{item.commodityUnit}</span>
                <span className={cn('tabular text-[11px] font-semibold', item.commodityChangePct >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                  {item.commodityChangePct >= 0 ? '+' : ''}{item.commodityChangePct.toFixed(2)}%
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImpactBadge({ item, size = 'sm' }: { item: NewsItem; size?: 'sm' | 'md' }) {
  const config: Record<ImpactSignal, { bg: string; text: string; ring: string; icon: typeof TrendingUp }> = {
    bullish: { bg: 'bg-emerald-500/10', text: 'text-emerald-300', ring: 'ring-emerald-500/30', icon: TrendingUp },
    bearish: { bg: 'bg-rose-500/10', text: 'text-rose-300', ring: 'ring-rose-500/30', icon: TrendingDown },
    warning: { bg: 'bg-amber-500/10', text: 'text-amber-300', ring: 'ring-amber-500/30', icon: AlertTriangle },
    neutral: { bg: 'bg-slate-500/10', text: 'text-slate-300', ring: 'ring-slate-500/30', icon: Minus },
  };
  const c = config[item.impact];
  const Icon = c.icon;
  return (
    <div className={cn('flex items-center gap-1.5 rounded-lg ring-1', c.bg, c.text, c.ring, size === 'md' ? 'px-3 py-2' : 'px-2 py-1')}>
      <Icon className={size === 'md' ? 'h-4 w-4' : 'h-3 w-3'} />
      <div className="min-w-0">
        <div className={cn('font-semibold leading-tight', size === 'md' ? 'text-xs' : 'text-[10px]')}>{item.impactLabel}</div>
      </div>
    </div>
  );
}

function EconomicCalendar({ events, onSelect, editorCount }: { events: CalendarEvent[]; onSelect: (ev: CalendarEvent) => void; editorCount: number }) {
  return (
    <div className="card p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <CalendarDays className="h-4 w-4 text-emerald-400" /> Tarım Ekonomisi Takvimi
        {editorCount > 0 && <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300 ring-1 ring-emerald-500/20">+{editorCount} editör</span>}
      </h3>
      <div className="space-y-2">
        {events.map((ev) => (
          <div
            key={ev.id}
            onClick={() => onSelect(ev)}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-ink-700/50 bg-ink-850/40 p-2.5 transition-colors hover:border-emerald-500/30 hover:bg-ink-850/70"
          >
            <div className="flex flex-col items-center">
              <span className="tabular text-xs font-bold text-slate-200">{ev.time}</span>
              <span className="text-[9px] text-slate-600">{ev.source}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-slate-300">{ev.title}</div>
              <div className="flex items-center gap-1 text-[10px] text-slate-500">
                <Clock className="h-2.5 w-2.5" />
                {ev.countdownMin < 60 ? `${ev.countdownMin} dk sonra` : `${Math.floor(ev.countdownMin / 60)} sa ${ev.countdownMin % 60} dk sonra`}
              </div>
            </div>
            <span className={cn('h-2 w-2 shrink-0 rounded-full', ev.importance === 'high' ? 'bg-rose-500 ring-2 ring-rose-500/30' : ev.importance === 'medium' ? 'bg-amber-500' : 'bg-slate-600')} />
          </div>
        ))}
      </div>
    </div>
  );
}

function RiskMapSummary({ risks, onSelect, editorCount }: { risks: RiskBullet[]; onSelect: (r: RiskBullet) => void; editorCount: number }) {
  const levelConfig: Record<RiskBullet['level'], { text: string; bg: string; ring: string; icon: typeof Flame; label: string }> = {
    critical: { text: 'text-rose-300', bg: 'bg-rose-500/10', ring: 'ring-rose-500/30', icon: Flame, label: 'Kritik' },
    high: { text: 'text-amber-300', bg: 'bg-amber-500/10', ring: 'ring-amber-500/30', icon: AlertTriangle, label: 'Yüksek' },
    moderate: { text: 'text-sky-300', bg: 'bg-sky-500/10', ring: 'ring-sky-500/30', icon: Droplets, label: 'Orta' },
  };
  return (
    <div className="card p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
        <ShieldAlert className="h-4 w-4 text-amber-400" /> Günün Kritik Risk Haritası
        {editorCount > 0 && <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300 ring-1 ring-amber-500/20">+{editorCount} editör</span>}
      </h3>
      <div className="space-y-2">
        {risks.map((r) => {
          const c = levelConfig[r.level];
          const Icon = c.icon;
          return (
            <div
              key={r.id}
              onClick={() => onSelect(r)}
              className={cn('flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 ring-1 transition-transform hover:scale-[1.01]', c.bg, c.ring)}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', c.text)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={cn('text-xs font-bold', c.text)}>{r.region}</span>
                  <span className={cn('rounded px-1.5 py-0.5 text-[9px] font-semibold', c.bg, c.text)}>{c.label}</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{r.risk}</p>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500"><ArrowRight className="h-2.5 w-2.5" /> {r.commodity}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EditorPanel({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<EditorTab>('article');
  const [allArticles, setAllArticles] = useState<EditorArticle[]>([]);
  const [allContent, setAllContent] = useState<EditorContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([fetchAllArticles(), fetchAllContent()]).then(([arts, conts]) => {
      setAllArticles(arts);
      setAllContent(conts);
      setLoading(false);
    });
  }, []);

  const refreshLists = () => {
    fetchAllArticles().then(setAllArticles);
    fetchAllContent().then(setAllContent);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const tabbedContent = allContent.filter((c) => c.content_type === activeTab);

  return (
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-500/20 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-700/60 px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white"><PenLine className="h-5 w-5 text-emerald-400" /> FoodEcon Editör Köşesi</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-ink-800 hover:text-white"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex gap-1 border-b border-ink-700/60 px-5 pt-3">
          {TAB_CONFIG.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => { setActiveTab(t.key); setSelectedTags([]); }}
                className={cn(
                  'flex items-center gap-1.5 rounded-t-lg px-3 py-2 text-xs font-semibold transition-colors',
                  activeTab === t.key
                    ? 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/30 ring-b-0'
                    : 'text-slate-400 hover:bg-ink-850 hover:text-slate-200',
                )}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {successMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              {successMsg}
            </div>
          )}

          {activeTab === 'article' && (
            <ArticleForm
              saving={saving}
              setSaving={setSaving}
              selectedTags={selectedTags}
              setSelectedTags={setSelectedTags}
              toggleTag={toggleTag}
              onSuccess={() => { refreshLists(); showSuccess('Makale başarıyla yayınlandı!'); }}
            />
          )}
          {activeTab === 'news' && (
            <NewsForm
              saving={saving}
              setSaving={setSaving}
              selectedTags={selectedTags}
              setSelectedTags={setSelectedTags}
              toggleTag={toggleTag}
              onSuccess={() => { refreshLists(); showSuccess('Haber başarıyla yayınlandı!'); }}
            />
          )}
          {activeTab === 'calendar' && (
            <CalendarForm
              saving={saving}
              setSaving={setSaving}
              selectedTags={selectedTags}
              setSelectedTags={setSelectedTags}
              toggleTag={toggleTag}
              onSuccess={() => { refreshLists(); showSuccess('Takvim olayı başarıyla eklendi!'); }}
            />
          )}
          {activeTab === 'risk' && (
            <RiskForm
              saving={saving}
              setSaving={setSaving}
              selectedTags={selectedTags}
              setSelectedTags={setSelectedTags}
              toggleTag={toggleTag}
              onSuccess={() => { refreshLists(); showSuccess('Risk haritası girişi başarıyla eklendi!'); }}
            />
          )}

          <ExistingItems
            activeTab={activeTab}
            loading={loading}
            articles={allArticles}
            content={tabbedContent}
            onToggleArticle={async (a) => { await updateArticle(a.id, { is_published: !a.is_published }); refreshLists(); }}
            onToggleContent={async (c) => { await updateContent(c.id, { is_published: !c.is_published }); refreshLists(); }}
            onRemoveArticle={async (id) => { await deleteArticle(id); refreshLists(); }}
            onRemoveContent={async (id) => { await deleteContent(id); refreshLists(); }}
          />
        </div>
      </div>
    </div>
  );
}

function TagSelector({ selectedTags, toggleTag }: { selectedTags: string[]; toggleTag: (t: string) => void }) {
  return (
    <div className="rounded-lg border border-ink-700/60 bg-ink-850/50 p-3">
      <p className="mb-2 text-xs font-semibold text-slate-300">Hızlı Etiket Seç (tıklayarak ekleyin)</p>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => toggleTag(tag)}
            className={cn(
              'rounded-md px-2 py-1 text-[10px] font-medium transition-all',
              selectedTags.includes(tag)
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'bg-ink-800 text-slate-400 hover:bg-ink-700 hover:text-slate-200',
            )}
          >
            {selectedTags.includes(tag) && <CheckCircle2 className="mr-1 inline h-2.5 w-2.5" />}
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-medium text-slate-400">{label}</label>
      {children}
    </div>
  );
}

const inputCls = 'ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-slate-200';
const selectCls = inputCls;

function ArticleForm({ saving, setSaving, selectedTags, setSelectedTags, toggleTag, onSuccess }: {
  saving: boolean; setSaving: (b: boolean) => void; selectedTags: string[]; setSelectedTags: (t: string[]) => void; toggleTag: (t: string) => void; onSuccess: () => void;
}) {
  const [form, setForm] = useState({ title: '', summary: '', content: '', author_name: 'FoodEcon Editör', category: 'Gıda', tags: '', is_published: true });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const manualTags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
    const allTags = [...new Set([...selectedTags, ...manualTags])];
    await createArticle({
      title: form.title, summary: form.summary, content: form.content,
      author_name: form.author_name, category: form.category, tags: allTags,
      is_published: form.is_published,
      published_at: form.is_published ? new Date().toISOString() : null,
    });
    setForm({ title: '', summary: '', content: '', author_name: 'FoodEcon Editör', category: 'Gıda', tags: '', is_published: true });
    setSelectedTags([]);
    setSaving(false);
    onSuccess();
  };

  return (
    <form onSubmit={submit} className="mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-white">Yeni Makale Yayınla</h3>
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Başlık" required className={inputCls} />
      <input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Özet (en fazla 500 karakter)" required maxLength={500} className={inputCls} />
      <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Makale içeriği..." required rows={5} className={cn(inputCls, 'resize-none')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={form.author_name} onChange={(e) => setForm({ ...form, author_name: e.target.value })} placeholder="Yazar adı" className={inputCls} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={selectCls}>
          {ARTICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <TagSelector selectedTags={selectedTags} toggleTag={toggleTag} />
      <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Ek etiketler (virgülle ayırın)" className={inputCls} />
      <PublishCheckbox checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
      <SubmitButton saving={saving} label="Makaleyi Yayınla" />
    </form>
  );
}

function NewsForm({ saving, setSaving, selectedTags, setSelectedTags, toggleTag, onSuccess }: {
  saving: boolean; setSaving: (b: boolean) => void; selectedTags: string[]; setSelectedTags: (t: string[]) => void; toggleTag: (t: string) => void; onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    title: '', summary: '', source: '', region: 'Global', impact: 'neutral' as ImpactSignal,
    category: 'son-dakika' as NewsCategory, commodityTag: '', commodityPrice: '0',
    commodityUnit: '', commodityChangePct: '0', isHero: false, is_published: true,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const data: Record<string, unknown> = {
      source: form.source || 'FoodEcon Editör',
      region: form.region,
      impact: form.impact,
      category: form.category,
      commodityTag: form.commodityTag,
      commodityPrice: parseFloat(form.commodityPrice) || 0,
      commodityUnit: form.commodityUnit,
      commodityChangePct: parseFloat(form.commodityChangePct) || 0,
      isHero: form.isHero,
    };
    await createContent({
      content_type: 'news',
      title: form.title,
      summary: form.summary,
      data,
      tags: selectedTags,
      author_name: 'FoodEcon Editör',
      is_published: form.is_published,
      published_at: form.is_published ? new Date().toISOString() : null,
    });
    setForm({ title: '', summary: '', source: '', region: 'Global', impact: 'neutral', category: 'son-dakika', commodityTag: '', commodityPrice: '0', commodityUnit: '', commodityChangePct: '0', isHero: false, is_published: true });
    setSelectedTags([]);
    setSaving(false);
    onSuccess();
  };

  return (
    <form onSubmit={submit} className="mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-white">Yeni Haber Ekle</h3>
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Haber başlığı" required className={inputCls} />
      <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Haber özeti / detayı" required rows={3} className={cn(inputCls, 'resize-none')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Kaynak">
          <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Reuters, Bloomberg, vb." className={inputCls} />
        </FormField>
        <FormField label="Bölge">
          <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={selectCls}>
            {newsRegions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </FormField>
        <FormField label="Haber Kategorisi">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as NewsCategory })} className={selectCls}>
            {NEWS_CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </FormField>
        <FormField label="Piyasa Etkisi">
          <select value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value as ImpactSignal })} className={selectCls}>
            {IMPACT_OPTIONS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>
        </FormField>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <FormField label="Emtia Adı">
          <input value={form.commodityTag} onChange={(e) => setForm({ ...form, commodityTag: e.target.value })} placeholder="Buğday" className={inputCls} />
        </FormField>
        <FormField label="Fiyat">
          <input type="number" step="0.01" value={form.commodityPrice} onChange={(e) => setForm({ ...form, commodityPrice: e.target.value })} className={inputCls} />
        </FormField>
        <FormField label="Birim">
          <input value={form.commodityUnit} onChange={(e) => setForm({ ...form, commodityUnit: e.target.value })} placeholder="₺/kg" className={inputCls} />
        </FormField>
        <FormField label="Değişim %">
          <input type="number" step="0.01" value={form.commodityChangePct} onChange={(e) => setForm({ ...form, commodityChangePct: e.target.value })} className={inputCls} />
        </FormField>
      </div>
      <TagSelector selectedTags={selectedTags} toggleTag={toggleTag} />
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={form.isHero} onChange={(e) => setForm({ ...form, isHero: e.target.checked })} className="h-4 w-4 rounded border-ink-600 bg-ink-850" />
          Manşet olarak işaretle
        </label>
        <PublishCheckbox checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
      </div>
      <SubmitButton saving={saving} label="Haberi Yayınla" />
    </form>
  );
}

function CalendarForm({ saving, setSaving, selectedTags, setSelectedTags, toggleTag, onSuccess }: {
  saving: boolean; setSaving: (b: boolean) => void; selectedTags: string[]; setSelectedTags: (t: string[]) => void; toggleTag: (t: string) => void; onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    title: '', summary: '', time: '', source: '', importance: 'medium' as 'high' | 'medium' | 'low',
    impact: 'neutral' as ImpactSignal, countdownMin: '60', is_published: true,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const data: Record<string, unknown> = {
      time: form.time,
      source: form.source || 'FoodEcon Editör',
      importance: form.importance,
      impact: form.impact,
      countdownMin: parseInt(form.countdownMin) || 60,
      relatedCommodities: selectedTags,
    };
    await createContent({
      content_type: 'calendar',
      title: form.title,
      summary: form.summary,
      data,
      tags: selectedTags,
      author_name: 'FoodEcon Editör',
      is_published: form.is_published,
      published_at: form.is_published ? new Date().toISOString() : null,
    });
    setForm({ title: '', summary: '', time: '', source: '', importance: 'medium', impact: 'neutral', countdownMin: '60', is_published: true });
    setSelectedTags([]);
    setSaving(false);
    onSuccess();
  };

  return (
    <form onSubmit={submit} className="mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-white">Yeni Takvim Olayı Ekle</h3>
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Olay başlığı (örn: USDA WASDE Raporu)" required className={inputCls} />
      <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Olay açıklaması / detayı" required rows={3} className={cn(inputCls, 'resize-none')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Saat (örn: 15:30)">
          <input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="15:30" className={inputCls} />
        </FormField>
        <FormField label="Kaynak">
          <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="USDA, TCMB, vb." className={inputCls} />
        </FormField>
        <FormField label="Önem Derecesi">
          <select value={form.importance} onChange={(e) => setForm({ ...form, importance: e.target.value as 'high' | 'medium' | 'low' })} className={selectCls}>
            {IMPORTANCE_OPTIONS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>
        </FormField>
        <FormField label="Piyasa Etkisi">
          <select value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value as ImpactSignal })} className={selectCls}>
            {IMPACT_OPTIONS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>
        </FormField>
      </div>
      <FormField label="Geri Sayım (dakika)">
        <input type="number" value={form.countdownMin} onChange={(e) => setForm({ ...form, countdownMin: e.target.value })} className={inputCls} />
      </FormField>
      <TagSelector selectedTags={selectedTags} toggleTag={toggleTag} />
      <PublishCheckbox checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
      <SubmitButton saving={saving} label="Takvim Olayını Yayınla" />
    </form>
  );
}

function RiskForm({ saving, setSaving, selectedTags, setSelectedTags, toggleTag, onSuccess }: {
  saving: boolean; setSaving: (b: boolean) => void; selectedTags: string[]; setSelectedTags: (t: string[]) => void; toggleTag: (t: string) => void; onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    title: '', summary: '', region: '', commodity: '', level: 'moderate' as 'critical' | 'high' | 'moderate',
    impact: 'warning' as ImpactSignal, probability: '', timeFrame: '', is_published: true,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const data: Record<string, unknown> = {
      region: form.region,
      commodity: form.commodity,
      level: form.level,
      impact: form.impact,
      probability: form.probability,
      timeFrame: form.timeFrame,
    };
    await createContent({
      content_type: 'risk',
      title: form.title,
      summary: form.summary,
      data,
      tags: selectedTags,
      author_name: 'FoodEcon Editör',
      is_published: form.is_published,
      published_at: form.is_published ? new Date().toISOString() : null,
    });
    setForm({ title: '', summary: '', region: '', commodity: '', level: 'moderate', impact: 'warning', probability: '', timeFrame: '', is_published: true });
    setSelectedTags([]);
    setSaving(false);
    onSuccess();
  };

  return (
    <form onSubmit={submit} className="mb-6 space-y-3">
      <h3 className="text-sm font-semibold text-white">Yeni Risk Haritası Girişi Ekle</h3>
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Risk başlığı (örn: Kuraklık — arz şoku)" required className={inputCls} />
      <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Risk açıklaması / detayı" required rows={3} className={cn(inputCls, 'resize-none')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Bölge">
          <input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="İç Anadolu, Karadeniz, vb." className={inputCls} />
        </FormField>
        <FormField label="İlgili Ürünler">
          <input value={form.commodity} onChange={(e) => setForm({ ...form, commodity: e.target.value })} placeholder="Buğday, Arpa" className={inputCls} />
        </FormField>
        <FormField label="Risk Seviyesi">
          <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as 'critical' | 'high' | 'moderate' })} className={selectCls}>
            {RISK_LEVEL_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>
        </FormField>
        <FormField label="Piyasa Etkisi">
          <select value={form.impact} onChange={(e) => setForm({ ...form, impact: e.target.value as ImpactSignal })} className={selectCls}>
            {IMPACT_OPTIONS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>
        </FormField>
        <FormField label="Gerçekleşme Olasılığı">
          <input value={form.probability} onChange={(e) => setForm({ ...form, probability: e.target.value })} placeholder="Yüksek (%70)" className={inputCls} />
        </FormField>
        <FormField label="Etki Zaman Aralığı">
          <input value={form.timeFrame} onChange={(e) => setForm({ ...form, timeFrame: e.target.value })} placeholder="Kısa vade (1-3 ay)" className={inputCls} />
        </FormField>
      </div>
      <TagSelector selectedTags={selectedTags} toggleTag={toggleTag} />
      <PublishCheckbox checked={form.is_published} onChange={(v) => setForm({ ...form, is_published: v })} />
      <SubmitButton saving={saving} label="Risk Girişini Yayınla" />
    </form>
  );
}

function PublishCheckbox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-300">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-ink-600 bg-ink-850" />
      Yayınla
    </label>
  );
}

function SubmitButton({ saving, label }: { saving: boolean; label: string }) {
  return (
    <button disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-emerald-400 disabled:opacity-60">
      <Send className="h-4 w-4" />{saving ? 'Kaydediliyor...' : label}
    </button>
  );
}

function ExistingItems({
  activeTab, loading, articles, content,
  onToggleArticle, onToggleContent, onRemoveArticle, onRemoveContent,
}: {
  activeTab: EditorTab;
  loading: boolean;
  articles: EditorArticle[];
  content: EditorContentItem[];
  onToggleArticle: (a: EditorArticle) => void;
  onToggleContent: (c: EditorContentItem) => void;
  onRemoveArticle: (id: string) => void;
  onRemoveContent: (id: string) => void;
}) {
  const label = TAB_CONFIG.find((t) => t.key === activeTab)?.label ?? 'içerik';
  if (activeTab === 'article') {
    return (
      <>
        <h3 className="mb-3 text-sm font-semibold text-white">Mevcut Makaleler</h3>
        {loading ? <p className="text-sm text-slate-500">Yükleniyor...</p> : articles.length === 0 ? <p className="text-sm text-slate-500">Henüz makale yok.</p> : (
          <div className="space-y-2">
            {articles.map((a) => <ItemRow key={a.id} title={a.title} subtitle={`${a.category} · ${a.author_name} · ${a.is_published ? 'Yayında' : 'Taslak'}`} published={a.is_published} onToggle={() => onToggleArticle(a)} onRemove={() => onRemoveArticle(a.id)} />)}
          </div>
        )}
      </>
    );
  }
  return (
    <>
      <h3 className="mb-3 text-sm font-semibold text-white">Mevcut {label} Girişleri</h3>
      {loading ? <p className="text-sm text-slate-500">Yükleniyor...</p> : content.length === 0 ? <p className="text-sm text-slate-500">Henüz {label.toLowerCase()} girişi yok.</p> : (
        <div className="space-y-2">
          {content.map((c) => <ItemRow key={c.id} title={c.title} subtitle={`${c.author_name} · ${c.is_published ? 'Yayında' : 'Taslak'}`} published={c.is_published} onToggle={() => onToggleContent(c)} onRemove={() => onRemoveContent(c.id)} />)}
          </div>
      )}
    </>
  );
}

function ItemRow({ title, subtitle, published, onToggle, onRemove }: { title: string; subtitle: string; published: boolean; onToggle: () => void; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-ink-700/60 bg-ink-850/50 p-3">
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-slate-200">{title}</div>
        <div className="text-[10px] text-slate-600">{subtitle}</div>
      </div>
      <div className="flex items-center gap-1.5">
        <button onClick={onToggle} className={cn('rounded-md p-1.5', published ? 'text-amber-400 hover:bg-ink-800' : 'text-emerald-400 hover:bg-ink-800')} title={published ? 'Yayından kaldır' : 'Yayınla'}>
          {published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
        <button onClick={onRemove} className="rounded-md p-1.5 text-rose-400 hover:bg-ink-800" title="Sil">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function timeAgo(min: number): string {
  if (min < 60) return `${min} dk önce`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h < 24) return `${h} sa ${m} dk önce`;
  const d = Math.floor(h / 24);
  return `${d} gün önce`;
}

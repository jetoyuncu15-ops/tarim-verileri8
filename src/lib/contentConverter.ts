import type { EditorContentItem, EditorContentType } from '@/services/editorContent';
import type { NewsItem, CalendarEvent, RiskBullet, ImpactSignal, NewsCategory } from '@/lib/newsData';

function str(data: Record<string, unknown>, key: string, fallback = ''): string {
  const v = data[key];
  return typeof v === 'string' ? v : fallback;
}

function num(data: Record<string, unknown>, key: string, fallback = 0): number {
  const v = data[key];
  return typeof v === 'number' ? v : fallback;
}

function arr(data: Record<string, unknown>, key: string, fallback: string[] = []): string[] {
  const v = data[key];
  return Array.isArray(v) ? v.map(String) : fallback;
}

export function contentToNews(item: EditorContentItem): NewsItem {
  const impact = (str(item.data, 'impact', 'neutral') as ImpactSignal);
  const impactLabels: Record<ImpactSignal, string> = {
    bullish: 'Boğa Sinyali',
    bearish: 'Ayı Sinyali',
    warning: 'Risk Uyarısı',
    neutral: 'Nötr',
  };
  const impactDescs: Record<ImpactSignal, string> = {
    bullish: 'Yükseliş Baskısı — Fiyatlar yukarı yönlü baskı altında',
    bearish: 'Düşüş Baskısı — Fiyatlar aşağı yönlü baskı altında',
    warning: 'Risk Uyarısı — Üretim veya arz riski bulunuyor',
    neutral: 'Nötr etki — Piyasa üzerinde belirgin baskı yok',
  };
  return {
    id: `ec-${item.id}`,
    title: item.title,
    summary: item.summary,
    source: str(item.data, 'source', item.author_name),
    sourceLogo: str(item.data, 'sourceLogo', 'EDT').slice(0, 5).toUpperCase(),
    publishedMinAgo: 0,
    category: (str(item.data, 'category', 'son-dakika') as NewsCategory),
    region: str(item.data, 'region', 'Global'),
    tags: item.tags,
    impact,
    impactLabel: str(item.data, 'impactLabel', impactLabels[impact]),
    impactDesc: str(item.data, 'impactDesc', impactDescs[impact]),
    commodityTag: str(item.data, 'commodityTag', '-'),
    commodityPrice: num(item.data, 'commodityPrice', 0),
    commodityUnit: str(item.data, 'commodityUnit', ''),
    commodityChangePct: num(item.data, 'commodityChangePct', 0),
  };
}

export function contentToCalendar(item: EditorContentItem): CalendarEvent {
  return {
    id: `ec-${item.id}`,
    time: str(item.data, 'time', '00:00'),
    title: item.title,
    source: str(item.data, 'source', item.author_name),
    importance: (str(item.data, 'importance', 'medium') as 'high' | 'medium' | 'low'),
    countdownMin: num(item.data, 'countdownMin', 60),
    description: item.summary,
    impact: (str(item.data, 'impact', 'neutral') as ImpactSignal),
    relatedCommodities: arr(item.data, 'relatedCommodities', item.tags),
  };
}

export function contentToRisk(item: EditorContentItem): RiskBullet {
  return {
    id: `ec-${item.id}`,
    region: str(item.data, 'region', 'Belirtilmemiş'),
    risk: item.title,
    commodity: str(item.data, 'commodity', item.tags.join(', ')),
    level: (str(item.data, 'level', 'moderate') as 'critical' | 'high' | 'moderate'),
    description: item.summary,
    impact: (str(item.data, 'impact', 'warning') as ImpactSignal),
    probability: str(item.data, 'probability', 'Belirtilmemiş'),
    timeFrame: str(item.data, 'timeFrame', 'Belirtilmemiş'),
  };
}

export function convertContent(item: EditorContentItem): NewsItem | CalendarEvent | RiskBullet {
  switch (item.content_type) {
    case 'news': return contentToNews(item);
    case 'calendar': return contentToCalendar(item);
    case 'risk': return contentToRisk(item);
    default: return contentToNews(item);
  }
}

export type { EditorContentType };

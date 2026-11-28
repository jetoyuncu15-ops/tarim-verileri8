// ─────────────────────────────────────────────────────────────
// BORSA DATA — Ticaret borsası JSON dosyalarını yükler ve
// ExchangeMarket formatına dönüştürür.
//
// GitHub'daki JSON dosyaları güncellendiğinde uygulama otomatik
// en güncel veriyi gösterir. GitHub erişilemezse yerel public/
// klasöründeki dosyaya düşer.
// ─────────────────────────────────────────────────────────────

import type { ExchangeMarket, ExchangeQuote, PricePoint } from '@/types';

const GITHUB_BASE = 'https://raw.githubusercontent.com/jetoyuncu15-ops/tarim-verileri/main';
const LOCAL_BASE = '/';

interface RemoteBorsaSource {
  id: string;
  name: string;
  city: string;
  remoteFile: string | null;
  localFile: string;
}


// remoteFile null olan borsalar için GitHub deposunda dosya yok;
// doğrudan yerel public/ yedek dosyasından yüklenir.
const BORSA_SOURCES: RemoteBorsaSource[] = [
  { id: 'konya', name: 'Konya Ticaret Borsası', city: 'Konya', remoteFile: 'konya_borsa.json', localFile: 'KonyaTicaretBorsası-json.txt' },
  { id: 'antalya', name: 'Antalya Ticaret Borsası', city: 'Antalya', remoteFile: 'borsalar/antalya_borsa.json', localFile: 'AntalyaTicaretBorsası-json.txt' },
  { id: 'samsun', name: 'Samsun Ticaret Borsası', city: 'Samsun', remoteFile: null, localFile: 'SamsunTicaretBorsası-json.txt' },
  { id: 'bursa', name: 'Bursa Ticaret Borsası', city: 'Bursa', remoteFile: 'borsalar/bursa_borsa.json', localFile: 'BursaTicaretBorsası-json.txt' },
  { id: 'adana', name: 'Adana Ticaret Borsası', city: 'Adana', remoteFile: 'borsalar/adana_borsa.json', localFile: 'AdanaTicaretBorsası-json.txt' },
  { id: 'sanliurfa', name: 'Şanlıurfa Ticaret Borsası', city: 'Şanlıurfa', remoteFile: 'borsalar/sanliurfa_borsa.json', localFile: 'ŞanlıurfaTicaretBorsası-json.txt' },
  { id: 'edirne', name: 'Edirne Ticaret Borsası', city: 'Edirne', remoteFile: 'borsalar/edirne_borsa.json', localFile: 'edirneticaretborsası-json.txt' },
  { id: 'tekirdag', name: 'Tekirdağ Ticaret Borsası', city: 'Tekirdağ', remoteFile: null, localFile: 'TekirdağTicaretBorsası-json.txt' },
  { id: 'kayseri', name: 'Kayseri Ticaret Borsası', city: 'Kayseri', remoteFile: null, localFile: 'KayseriTicaretBorsası-json.txt' },
];

function parseTrNumber(value: string | number): number {
  if (typeof value === 'number') return value;
  const raw = String(value).trim().replace(/[^0-9,.-]/g, '');
  const lastComma = raw.lastIndexOf(',');
  const lastDot = raw.lastIndexOf('.');
  const decimalSeparator = lastComma > lastDot ? ',' : lastDot > -1 && raw.indexOf('.') === lastDot ? '.' : null;
  const normalized = decimalSeparator
    ? raw.replace(decimalSeparator === ',' ? /\./g : /,/g, '').replace(',', '.')
    : raw.replace(/[.,]/g, '');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}


function getProductName(r: any, i: number, city: string): string {
  return (
    r.urun_adi_cinsi ??
    r.urun_adi ??
    r.urun ??
    r.urunAdi ??
    (r.islem_adedi != null && r.urun_grubu ? `${r.urun_grubu} ${r.urun_sinifi ?? ''}`.trim() : null) ??
    `Ürün ${i + 1}`
  );
}

// Kayıt tarihini YYYY-MM-DD olarak döndürür; okunamırsa null döner.
function getRecordDate(r: any): string | null {
  const raw = r.bulten_tarihi_iso ?? r.tarih;
  if (raw == null) return null;
  if (Array.isArray(raw) && raw.length > 0 && typeof raw[0] === 'string') return raw[0];
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const trMatch = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (trMatch) return `${trMatch[3]}-${trMatch[2]}-${trMatch[1]}`;
  return null;
}

// Ürün adları borsalar arasında küçük farklılıklar gösterebilir;
// normalleştirerek arşiv ve güncel kayıtları eşleştirir.
function normalizeProductKey(name: string): string {
  return name
    .toLocaleLowerCase('tr-TR')
    .replace(/[ıi̇]/g, 'i')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getUnit(r: any): string {
  const birim = String(r.birim ?? '').toUpperCase();
  if (birim.includes('LITRE') || birim.includes('LT')) return '₺/lt';
  if (birim.includes('ADET')) return '₺/adet';
  if (birim.includes('CUVAL') || birim.includes('CV')) return '₺/çuval';
  return '₺/kg';
}

function parseRecords(records: any[], source: RemoteBorsaSource): ExchangeQuote[] {
  return records.map((r, i) => {
    const product = getProductName(r, i, source.city);
    const unit = getUnit(r);

    let min = parseTrNumber(r.en_dusuk_fiyat ?? r.en_dusuk_fiyat_tl ?? r.en_az ?? r.min_fiyat ?? r.min_deger ?? 0);
    let max = parseTrNumber(r.en_yuksek_fiyat ?? r.en_yuksek_fiyat_tl ?? r.en_cok ?? r.maks_fiyat ?? r.max_deger ?? 0);
    let ort = parseTrNumber(r.ortalama_fiyat ?? r.ortalama_fiyat_tl ?? r.ortalama ?? r.ort ?? 0);

    if (ort === 0 && min > 0 && max > 0) ort = (min + max) / 2;
    if (ort === 0 && max > 0) ort = max;
    if (ort === 0 && min > 0) ort = min;
    if (min === 0 && ort > 0) min = ort;
    if (max === 0 && ort > 0) max = ort;

    if (r.guncel_fiyat != null) {
      ort = parseTrNumber(r.guncel_fiyat);
      min = ort;
      max = ort;
    }

    if (r.fiyat_araligi != null) {
      const parts = String(r.fiyat_araligi).split('-').map((s: string) => parseTrNumber(s.trim()));
      min = parts[0] ?? 0;
      max = parts[1] ?? min;
      ort = parts.length > 1 ? (min + max) / 2 : min;
    }

    const miktar = parseTrNumber(
      r.toplam_islem_miktari ?? r.toplam_miktar_kg ?? r.miktar_kg ?? r.miktar ?? r.miktar_birim ?? 0,
    );

    return {
      symbol: `${product.substring(0, 4).toUpperCase()}-${source.city.substring(0, 2)}`,
      exchange: source.name,
      city: source.city,
      product,
      last: Number(ort.toFixed(2)),
      minPrice: Number(min.toFixed(2)),
      maxPrice: Number(max.toFixed(2)),
      changePct: 0,
      volume: Math.round(miktar),
      unit,
    };
  });
}

async function fetchBorsa(source: RemoteBorsaSource): Promise<ExchangeMarket | null> {
  const urls = [
    ...(source.remoteFile ? [`${GITHUB_BASE}/${source.remoteFile}`] : []),
    `${LOCAL_BASE}/${encodeURI(source.localFile)}`,
  ];

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error('Geçersiz format');
      const quotes = dedupeTodayQuotes(parseRecords(data, source).filter((q) => q.last > 0));
      if (quotes.length === 0) throw new Error('Veri boş');
      // "Güncel" dosyanın gerçek veri tarihi kayıtlardan okunur;
      // arşiv kıyaslaması bu tarihe göre yapılır.
      const recordDate = data.map((r: any) => getRecordDate(r)).find((d: string | null): d is string => d !== null) ?? isoDate(0);
      const totalVolume = quotes.reduce((s, q) => s + q.volume, 0);
      return {
        name: source.name,
        city: source.city,
        quotes,
        totalVolume,
        dataDate: recordDate,
      };
    } catch (error) {
      console.warn(`[BorsaData] ${source.name} (${url}) yüklenemedi:`, error);
    }
  }
  return null;
}

const BORSA_ARCHIVE_PREFIX: Record<string, string> = {
  konya: 'konya_borsa',
  antalya: 'antalya_borsa',
  samsun: 'samsun_borsa',
  bursa: 'bursa_borsa',
  adana: 'adana_borsa',
  sanliurfa: 'sanliurfa_borsa',
  edirne: 'edirne_borsa',
  tekirdag: 'tekirdag_borsa',
  kayseri: 'kayseri_borsa',
};

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}
void isoDate;

// Arşiv dosyasından gün dizisi için ürün bazında ortalama fiyat serisi getirir.
// Her gün için: T-1'den geriye T-10'a kadar dosya aranır (hafta sonu/tatil 404 atlanır);
// borsalar/arsiv sonra kök arsiv klasörü denenir.
async function fetchArchiveHistory(
  source: RemoteBorsaSource,
  referenceDate: string,
  days = 10,
): Promise<{ date: string; prices: Map<string, { sum: number; weight: number }> }[]> {
  const prefix = BORSA_ARCHIVE_PREFIX[source.id];
  if (!prefix || !referenceDate) return [];

  const ref = new Date(`${referenceDate}T00:00:00Z`);
  const dates: string[] = [];
  for (let o = 1; o <= days + 6 && dates.length < days; o++) {
    const d = new Date(ref);
    d.setUTCDate(d.getUTCDate() - o);
    dates.push(d.toISOString().slice(0, 10));
  }

  const series: { date: string; prices: Map<string, { sum: number; weight: number }> }[] = [];
  for (const date of dates) {
    const urls = [
      `${GITHUB_BASE}/borsalar/arsiv/${prefix}_${date}.json`,
      `${GITHUB_BASE}/arsiv/${prefix}_${date}.json`,
    ];
    let fetched: any[] | null = null;
    for (const url of urls) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          fetched = data;
          break;
        }
      } catch {
        continue;
      }
    }
    if (!fetched) continue;

    const totals = new Map<string, { sum: number; weight: number }>();
    for (const r of fetched) {
      const product = getProductName(r, 0, source.city);
      if (!product || product === 'Ürün Adı') continue;
      let ort = parseTrNumber(r.ortalama_fiyat_tl ?? r.ortalama_fiyat ?? 0);
      if (ort <= 0) {
        const min = parseTrNumber(r.en_dusuk_fiyat_tl ?? r.en_dusuk_fiyat ?? 0);
        const max = parseTrNumber(r.en_yuksek_fiyat_tl ?? r.en_yuksek_fiyat ?? 0);
        if (min > 0 && max > 0) ort = (min + max) / 2;
        else if (max > 0) ort = max;
        else if (min > 0) ort = min;
      }
      if (ort <= 0) continue;
      const miktar = parseTrNumber(r.toplam_miktar_kg ?? r.miktar_kg ?? 0);
      addArchiveEntry(totals, normalizeProductKey(product), ort, Math.max(miktar, 1));
    }
    if (totals.size > 0) {
      series.push({ date, prices: totals });
    }
  }
  return series;
}

function addArchiveEntry(
  totals: Map<string, { sum: number; weight: number }>,
  product: string,
  price: number,
  weight: number,
): void {
  const existing = totals.get(product);
  if (existing) {
    existing.sum += price * weight;
    existing.weight += weight;
  } else {
    totals.set(product, { sum: price * weight, weight });
  }
}

// Bugün gelen kayıtlar ürün/satış şekli bazında çok satır olabilir;
// ürün bazında hacim ağırlıklı ortalamaya indirger.
function dedupeTodayQuotes(quotes: ExchangeQuote[]): ExchangeQuote[] {
  const grouped = new Map<string, ExchangeQuote[]>();
  for (const q of quotes) {
    const list = grouped.get(q.product);
    if (list) list.push(q);
    else grouped.set(q.product, [q]);
  }
  return Array.from(grouped.values()).map((list) => {
    if (list.length === 1) return list[0];
    const totalWeight = list.reduce((s, q) => s + Math.max(q.volume, 1), 0);
    const last = list.reduce((s, q) => s + q.last * Math.max(q.volume, 1), 0) / totalWeight;
    const mins = list.map((q) => q.minPrice ?? 0).filter((v) => v > 0);
    return {
      ...list[0],
      last: Number(last.toFixed(2)),
      minPrice: mins.length > 0 ? Number(Math.min(...mins).toFixed(2)) : (list[0].minPrice ?? last),
      maxPrice: Number(Math.max(...list.map((q) => q.maxPrice ?? 0)).toFixed(2)),
      volume: list.reduce((s, q) => s + q.volume, 0),
    };
  });
}

const CACHE_KEY = 'borsa_data_cache_v6';
const CACHE_TTL_MS = 1000 * 60 * 15;

interface BorsaCache {
  markets: ExchangeMarket[];
  timestamp: string;
}

function readCache(): BorsaCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BorsaCache;
    if (!parsed.markets) return null;
    const age = Date.now() - new Date(parsed.timestamp).getTime();
    if (age > CACHE_TTL_MS) return null;
    return {
      ...parsed,
      markets: parsed.markets.map((market) => ({
        ...market,
        quotes: market.quotes.map((quote) => ({
          ...quote,
          minPrice: Number.isFinite(quote.minPrice) ? quote.minPrice : quote.last,
          maxPrice: Number.isFinite(quote.maxPrice) ? quote.maxPrice : quote.last,
        })),
      })),
    };
  } catch {
    return null;
  }
}

function writeCache(data: BorsaCache): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // yoksay
  }
}

export async function fetchAllBorsalar(): Promise<ExchangeMarket[]> {
  const cached = readCache();
  if (cached) {
    fetchFreshBorsalar();
    return cached.markets;
  }
  return fetchFreshBorsalar();
}

async function fetchFreshBorsalar(): Promise<ExchangeMarket[]> {
  const results = await Promise.all(BORSA_SOURCES.map(fetchBorsa));
  const base = results.filter((m): m is ExchangeMarket => m !== null);

  // % değişim + fiyat serisi: arşivden önceki işlem günlerine ait ortalamalar.
  // Arşiv hedefi, dosyanın kendi veri tarihidir (bugünden bağımsız).
  const markets = await Promise.all(
    base.map(async (m) => {
      const source = BORSA_SOURCES.find((s) => s.name === m.name);
      if (!source) return m;
      const series = await fetchArchiveHistory(source, m.dataDate ?? '', 10);
      const prevDay = series[series.length - 1];
      const quotes = m.quotes.map((q) => {
        const key = normalizeProductKey(q.product);
        let changePct = 0;
        if (prevDay) {
          const prev = prevDay.prices.get(key);
          if (prev && prev.weight > 0) {
            const prevAvg = prev.sum / prev.weight;
            if (prevAvg > 0) changePct = Number((((q.last - prevAvg) / prevAvg) * 100).toFixed(2));
          }
        }
        // Seri: arşiv günleri (eskiden yeniye) + bugün
        const history: PricePoint[] = [];
        for (const day of series) {
          const e = day.prices.get(key);
          if (e && e.weight > 0) {
            history.push({ date: day.date, price: Number((e.sum / e.weight).toFixed(2)), volume: Math.round(e.weight) });
          }
        }
        history.push({ date: m.dataDate ?? isoDate(0), price: q.last, volume: Math.max(q.volume, 1) });
        return { ...q, changePct, history: history.length >= 2 ? history : undefined };
      });
      return { ...m, quotes };
    }),
  );

  if (markets.length > 0) {
    writeCache({ markets, timestamp: new Date().toISOString() });
  }

  return markets;
}

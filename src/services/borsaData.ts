// ─────────────────────────────────────────────────────────────
// BORSA DATA — Ticaret borsası JSON dosyalarını yükler ve
// ExchangeMarket formatına dönüştürür.
//
// GitHub'daki JSON dosyaları güncellendiğinde uygulama otomatik
// en güncel veriyi gösterir. GitHub erişilemezse yerel public/
// klasöründeki dosyaya düşer.
// ─────────────────────────────────────────────────────────────

import type { ExchangeMarket, ExchangeQuote } from '@/types';

const GITHUB_BASE = 'https://raw.githubusercontent.com/jetoyuncu15-ops/prices.jsontarimveri/refs/heads/main/public';
const LOCAL_BASE = '/';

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

interface BorsaSource {
  id: string;
  name: string;
  city: string;
  fileName: string;
}

const BORSA_SOURCES: BorsaSource[] = [
  { id: 'konya', name: 'Konya Ticaret Borsası', city: 'Konya', fileName: 'KonyaTicaretBorsası-json.txt' },
  { id: 'bursa', name: 'Bursa Ticaret Borsası', city: 'Bursa', fileName: 'BursaTicaretBorsası-json.txt' },
  { id: 'sanliurfa', name: 'Şanlıurfa Ticaret Borsası', city: 'Şanlıurfa', fileName: 'ŞanlıurfaTicaretBorsası-json.txt' },
  { id: 'adana', name: 'Adana Ticaret Borsası', city: 'Adana', fileName: 'AdanaTicaretBorsası-json.txt' },
  { id: 'tekirdag', name: 'Tekirdağ Ticaret Borsası', city: 'Tekirdağ', fileName: 'TekirdağTicaretBorsası-json.txt' },
  { id: 'edirne', name: 'Edirne Ticaret Borsası', city: 'Edirne', fileName: 'edirneticaretborsası-json.txt' },
  { id: 'samsun', name: 'Samsun Ticaret Borsası', city: 'Samsun', fileName: 'SamsunTicaretBorsası-json.txt' },
  { id: 'kayseri', name: 'Kayseri Ticaret Borsası', city: 'Kayseri', fileName: 'KayseriTicaretBorsası-json.txt' },
  { id: 'antalya', name: 'Antalya Ticaret Borsası', city: 'Antalya', fileName: 'AntalyaTicaretBorsası-json.txt' },
];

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

function getUnit(r: any): string {
  const birim = String(r.birim ?? '').toUpperCase();
  if (birim.includes('LITRE') || birim.includes('LT')) return '₺/lt';
  if (birim.includes('ADET')) return '₺/adet';
  if (birim.includes('CUVAL') || birim.includes('CV')) return '₺/çuval';
  return '₺/kg';
}

function parseRecords(records: any[], source: BorsaSource): ExchangeQuote[] {
  return records.map((r, i) => {
    const product = getProductName(r, i, source.city);
    const unit = getUnit(r);

    let min = parseTrNumber(r.en_dusuk_fiyat ?? r.en_az ?? r.min_fiyat ?? 0);
    let max = parseTrNumber(r.en_yuksek_fiyat ?? r.en_cok ?? r.maks_fiyat ?? 0);
    let ort = parseTrNumber(r.ortalama_fiyat ?? r.ortalama ?? r.ort ?? 0);

    if (ort === 0 && min > 0 && max > 0) ort = (min + max) / 2;
    if (ort === 0 && max > 0) ort = max;
    if (ort === 0 && min > 0) ort = min;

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
      r.toplam_islem_miktari ?? r.miktar_kg ?? r.miktar ?? r.miktar_birim ?? 0,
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

async function fetchBorsa(source: BorsaSource): Promise<ExchangeMarket | null> {
  const urls = [
    `${GITHUB_BASE}/${encodeURIComponent(source.fileName)}`,
    `${LOCAL_BASE}/${encodeURI(source.fileName)}`,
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
      const quotes = parseRecords(data, source).filter((q) => q.last > 0);
      if (quotes.length === 0) throw new Error('Veri boş');
      const totalVolume = quotes.reduce((s, q) => s + q.volume, 0);
      return {
        name: source.name,
        city: source.city,
        quotes,
        totalVolume,
      };
    } catch (error) {
      console.warn(`[BorsaData] ${source.name} (${url}) yüklenemedi:`, error);
    }
  }
  return null;
}

const CACHE_KEY = 'borsa_data_cache_v4';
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
  const markets = results.filter((m): m is ExchangeMarket => m !== null);

  if (markets.length > 0) {
    writeCache({ markets, timestamp: new Date().toISOString() });
  }

  return markets;
}

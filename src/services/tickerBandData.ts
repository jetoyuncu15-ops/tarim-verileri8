// ─────────────────────────────────────────────────────────────
// TICKER BAND DATA — tickerband-json.txt dosyasından gelen
// günlük tarım ürün fiyatları (₺/kg + günlük değişim %)
// ─────────────────────────────────────────────────────────────

const GITHUB_BASE = 'https://raw.githubusercontent.com/jetoyuncu15-ops/prices.jsontarimveri/refs/heads/main/public';
const LOCAL_FALLBACK = '/tickerband-json.txt';

export interface TickerProduct {
  name: string;
  price: number;
  unit: string;
  changePct: number;
}

interface RawTickerItem {
  urun_adi: string;
  guncel_fiyat: number;
  birim: string;
  gunluk_degisim_yuzde: number;
}

const CACHE_KEY = 'tickerband_cache_v1';
const CACHE_TTL_MS = 1000 * 60 * 30;

function readCache(): TickerProduct[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { items: TickerProduct[]; ts: number };
    return parsed.items;
  } catch {
    return null;
  }
}

function writeCache(items: TickerProduct[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ items, ts: Date.now() }));
  } catch {
    // yoksay
  }
}

export async function fetchTickerProducts(): Promise<TickerProduct[]> {
  const cached = readCache();
  if (cached) return cached;

  const urls = [`${GITHUB_BASE}/tickerband-json.txt`, LOCAL_FALLBACK];

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: RawTickerItem[] = await res.json();
      if (!Array.isArray(data)) throw new Error('Geçersiz format');

      const items: TickerProduct[] = data.map((d) => ({
        name: d.urun_adi,
        price: d.guncel_fiyat,
        unit: d.birim,
        changePct: d.gunluk_degisim_yuzde,
      }));

      if (items.length > 0) writeCache(items);
      return items;
    } catch (error) {
      console.warn(`[TickerBand] ${url} yüklenemedi:`, error);
    }
  }

  return [];
}

// ─────────────────────────────────────────────────────────────
// KARKAS DATA — karkaset-json.txt dosyasından bölgesel
// karkas et fiyatlarını yükler.
//
// GitHub güncellendiğinde otomatik en güncel veriyi gösterir.
// ─────────────────────────────────────────────────────────────

const GITHUB_URL = 'https://raw.githubusercontent.com/jetoyuncu15-ops/prices.jsontarimveri/refs/heads/main/public/karkaset-json.txt';
const LOCAL_URL = '/karkaset-json.txt';

const CACHE_KEY = 'karkas_data_cache_v1';
const CACHE_TTL_MS = 1000 * 60 * 60;

export interface KarkasRegion {
  bolge: string;
  danaKarkas: number;
  kuzuKarkas: number;
}

export interface KarkasData {
  regions: KarkasRegion[];
  turkeyAvg: { dana: number; kuzu: number };
  monthlyChange: { dana: number; kuzu: number };
  yearlyChange: { dana: number; kuzu: number };
  timestamp: string;
  isReal: boolean;
}

interface KarkasCache {
  data: KarkasData;
  ts: number;
}

function readCache(): KarkasCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as KarkasCache;
  } catch {
    return null;
  }
}

function writeCache(data: KarkasData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // yoksay
  }
}

export async function fetchKarkasData(): Promise<KarkasData> {
  const cached = readCache();
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  const urls = [
    { url: GITHUB_URL, isReal: true },
    { url: LOCAL_URL, isReal: false },
  ];

  for (const { url, isReal } of urls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const raw = await res.json();
      const bolgeBazli = raw.bolge_bazli_fiyatlar ?? [];
      const genel = raw.genel_istatistikler ?? {};

      const regions: KarkasRegion[] = bolgeBazli.map((b: any) => ({
        bolge: b.bolge,
        danaKarkas: Number(b.dana_karkas_tl_kg ?? 0),
        kuzuKarkas: Number(b.kuzu_karkas_tl_kg ?? 0),
      }));

      const turkeyAvg = {
        dana: Number(genel.turkiye_ortalamasi?.dana_karkas_tl_kg ?? 0),
        kuzu: Number(genel.turkiye_ortalamasi?.kuzu_karkas_tl_kg ?? 0),
      };

      const monthlyChange = {
        dana: Number(genel.gecen_aya_gore_degisim_yuzde?.dana_karkas ?? 0),
        kuzu: Number(genel.gecen_aya_gore_degisim_yuzde?.kuzu_karkas ?? 0),
      };

      const yearlyChange = {
        dana: Number(genel.gecen_yila_gore_degisim_yuzde?.dana_karkas ?? 0),
        kuzu: Number(genel.gecen_yila_gore_degisim_yuzde?.kuzu_karkas ?? 0),
      };

      const data: KarkasData = {
        regions,
        turkeyAvg,
        monthlyChange,
        yearlyChange,
        timestamp: new Date().toISOString(),
        isReal,
      };

      writeCache(data);
      return data;
    } catch (error) {
      console.warn(`[KarkasData] ${url} yüklenemedi:`, error);
    }
  }

  if (cached) return cached.data;

  return {
    regions: [],
    turkeyAvg: { dana: 0, kuzu: 0 },
    monthlyChange: { dana: 0, kuzu: 0 },
    yearlyChange: { dana: 0, kuzu: 0 },
    timestamp: new Date().toISOString(),
    isReal: false,
  };
}

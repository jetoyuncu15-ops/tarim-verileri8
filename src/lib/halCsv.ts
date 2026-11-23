export interface HalCsvRow {
  urun: string;
  veri_tarihi: string;
  ortalama_hal_fiyati_tl: number;
  islem_hacmi: number;
  birim: string;
}

export interface HalProductSeries {
  urun: string;
  birim: string;
  rows: HalCsvRow[];
}

export interface HalProductSummary {
  urun: string;
  birim: string;
  latestDate: string;
  latestPrice: number;
  prevPrice: number | null;
  changePct: number | null;
  volume: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  days: number;
  series: HalCsvRow[];
}

const CSV_URL = '/hks-gunluk-hal-fiyatlari.csv';

function parseCsv(text: string): HalCsvRow[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const rows: HalCsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const [urun, veri_tarihi, fiyatStr, hacimStr, birim] = line.split(',');
    const fiyat = Number(fiyatStr);
    const hacim = Number(hacimStr);
    if (!urun || !veri_tarihi || !Number.isFinite(fiyat)) continue;
    rows.push({
      urun: urun.trim(),
      veri_tarihi: veri_tarihi.trim(),
      ortalama_hal_fiyati_tl: fiyat,
      islem_hacmi: Number.isFinite(hacim) ? hacim : 0,
      birim: (birim ?? 'kg').trim(),
    });
  }

  return rows;
}

let cache: HalCsvRow[] | null = null;
let cachePromise: Promise<HalCsvRow[]> | null = null;

export function loadHalCsv(): Promise<HalCsvRow[]> {
  if (cache) return Promise.resolve(cache);
  if (cachePromise) return cachePromise;

  cachePromise = fetch(CSV_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Hal CSV yüklenemedi (${res.status})`);
      return res.text();
    })
    .then((text) => {
      cache = parseCsv(text);
      return cache;
    })
    .finally(() => {
      cachePromise = null;
    });

  return cachePromise;
}

function pickBirim(rows: HalCsvRow[]): string {
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.birim, (counts.get(r.birim) ?? 0) + 1);
  let best = 'kg';
  let bestCount = -1;
  for (const [birim, count] of counts) {
    if (count > bestCount) {
      best = birim;
      bestCount = count;
    }
  }
  return best;
}

export function buildProductSummaries(rows: HalCsvRow[]): HalProductSummary[] {
  const byProduct = new Map<string, HalCsvRow[]>();
  for (const row of rows) {
    const list = byProduct.get(row.urun);
    if (list) list.push(row);
    else byProduct.set(row.urun, [row]);
  }

  const summaries: HalProductSummary[] = [];

  for (const [urun, productRows] of byProduct) {
    const sorted = [...productRows].sort((a, b) => a.veri_tarihi.localeCompare(b.veri_tarihi));
    const latest = sorted[sorted.length - 1];
    const prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;

    const prices = sorted.map((r) => r.ortalama_hal_fiyati_tl);
    const avg = prices.reduce((sum, p) => sum + p, 0) / prices.length;

    summaries.push({
      urun,
      birim: pickBirim(sorted),
      latestDate: latest.veri_tarihi,
      latestPrice: latest.ortalama_hal_fiyati_tl,
      prevPrice: prev ? prev.ortalama_hal_fiyati_tl : null,
      changePct: prev && prev.ortalama_hal_fiyati_tl > 0
        ? ((latest.ortalama_hal_fiyati_tl - prev.ortalama_hal_fiyati_tl) / prev.ortalama_hal_fiyati_tl) * 100
        : null,
      volume: latest.islem_hacmi,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      avgPrice: avg,
      days: sorted.length,
      series: sorted,
    });
  }

  return summaries.sort((a, b) => a.urun.localeCompare(b.urun, 'tr'));
}

export function latestDateAcross(rows: HalCsvRow[]): string | null {
  let max: string | null = null;
  for (const r of rows) {
    if (!max || r.veri_tarihi > max) max = r.veri_tarihi;
  }
  return max;
}

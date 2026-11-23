// Hayvan kesim fiyatları — karkaset-json.txt'den bölgesel karkas et fiyatları
// 7 coğrafi bölge için dana ve kuzu karkas fiyatları (₺/kg) + aylık/yıllık değişim

import { fetchKarkasData, type KarkasData } from '@/services/karkasData';

export interface LivestockPrice {
  city: string;
  zone: string;
  cattlePrice: number;
  sheepPrice: number;
  cattleChange: number;
  sheepChange: number;
  cattleHistory: number[];
  sheepHistory: number[];
}

// 7 coğrafi bölge — karkas verisindeki bölge adlarına birebir karşılık gelir
const REGIONS = [
  'Ege Bölgesi',
  'Akdeniz Bölgesi',
  'Marmara Bölgesi',
  'İç Anadolu Bölgesi',
  'Doğu Anadolu Bölgesi',
  'Güneydoğu Anadolu Bölgesi',
  'Karadeniz Bölgesi',
];

function makeHistory(base: number, monthlyChange: number, yearlyChange: number): number[] {
  const months: number[] = [];
  const monthlyRate = monthlyChange / 100;
  const yearlyRate = yearlyChange / 100;
  for (let i = 11; i >= 0; i--) {
    const fraction = i / 12;
    // Aylık ve yıllık değişim oranlarına göre geriye dönük fiyat hesapla
    const factor = 1 - yearlyRate * fraction + monthlyRate * (i === 0 ? 0 : 0.3 * (i / 11));
    months.push(Math.round(base * factor * 10) / 10);
  }
  months[11] = base;
  return months;
}

let cachedRegions: LivestockPrice[] | null = null;
let cachedAvg: { cattle: number; sheep: number } = { cattle: 0, sheep: 0 };
let cachedExtremes: any = null;
let cachedChange: { dana: number; kuzu: number } = { dana: 0, kuzu: 0 };
let cachedYearlyChange: { dana: number; kuzu: number } = { dana: 0, kuzu: 0 };

export async function loadLivestockData(): Promise<void> {
  const data = await fetchKarkasData();

  cachedRegions = data.regions.map((r) => {
    const cattlePrice = r.danaKarkas;
    const sheepPrice = r.kuzuKarkas;
    return {
      city: r.bolge.replace(' Bölgesi', ''),
      zone: r.bolge,
      cattlePrice,
      sheepPrice,
      cattleChange: data.monthlyChange.dana,
      sheepChange: data.monthlyChange.kuzu,
      cattleHistory: makeHistory(cattlePrice, data.monthlyChange.dana, data.yearlyChange.dana),
      sheepHistory: makeHistory(sheepPrice, data.monthlyChange.kuzu, data.yearlyChange.kuzu),
    };
  });

  cachedAvg = {
    cattle: data.turkeyAvg.dana,
    sheep: data.turkeyAvg.kuzu,
  };

  cachedChange = data.monthlyChange;
  cachedYearlyChange = data.yearlyChange;

  if (cachedRegions.length > 0) {
    cachedExtremes = {
      cattleHighest: [...cachedRegions].sort((a, b) => b.cattlePrice - a.cattlePrice)[0],
      cattleLowest: [...cachedRegions].sort((a, b) => a.cattlePrice - b.cattlePrice)[0],
      sheepHighest: [...cachedRegions].sort((a, b) => b.sheepPrice - a.sheepPrice)[0],
      sheepLowest: [...cachedRegions].sort((a, b) => a.sheepPrice - b.sheepPrice)[0],
    };
  }
}

export function getLivestockPrices(): LivestockPrice[] {
  return cachedRegions ?? [];
}

export function getTurkeyAverage() {
  return cachedAvg;
}

export function getPriceExtremes() {
  return cachedExtremes ?? {
    cattleHighest: { city: '', cattlePrice: 0 },
    cattleLowest: { city: '', cattlePrice: 0 },
    sheepHighest: { city: '', sheepPrice: 0 },
    sheepLowest: { city: '', sheepPrice: 0 },
  };
}

export function getMonthlyChange() {
  return cachedChange;
}

export function getYearlyChange() {
  return cachedYearlyChange;
}

export function isLivestockDataLoaded(): boolean {
  return cachedRegions !== null;
}

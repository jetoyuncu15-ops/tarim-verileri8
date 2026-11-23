export interface MonthlyPricePoint {
  month: string;
  price: number;
}

export interface MonthlyPriceSeries {
  unit: string;
  history: MonthlyPricePoint[];
}

export const KONYA_MARKET_NAME = 'Konya Ticaret Borsası';

export const konyaMonthlyPrices: Record<string, MonthlyPriceSeries> = {
  'Makarnalık Buğday': {
    unit: '₺/kg',
    history: [
      { month: '2026-01', price: 13.95 },
      { month: '2026-02', price: 14.15 },
      { month: '2026-03', price: 14.28 },
      { month: '2026-04', price: 14.68 },
      { month: '2026-05', price: 14.94 },
      { month: '2026-06', price: 15.14 },
      { month: '2026-07', price: 15.26 },
      { month: '2026-08', price: 15.49 },
      { month: '2026-09', price: 15.83 },
    ],
  },
  Arpa: {
    unit: '₺/kg',
    history: [
      { month: '2026-01', price: 13.57 },
      { month: '2026-02', price: 13.94 },
      { month: '2026-03', price: 14.14 },
      { month: '2026-04', price: 13.02 },
      { month: '2026-05', price: 14.99 },
      { month: '2026-06', price: 12.56 },
      { month: '2026-07', price: 12.72 },
      { month: '2026-08', price: 12.72 },
      { month: '2026-09', price: 14.15 },
    ],
  },
  Mısır: {
    unit: '₺/kg',
    history: [
      { month: '2026-01', price: 11.61 },
      { month: '2026-02', price: 12.33 },
      { month: '2026-03', price: 13.18 },
      { month: '2026-04', price: 14.69 },
      { month: '2026-05', price: 14.36 },
      { month: '2026-06', price: 13.71 },
      { month: '2026-07', price: 13.41 },
      { month: '2026-08', price: 14.40 },
      { month: '2026-09', price: 15.77 },
    ],
  },
  Nohut: {
    unit: '₺/kg',
    history: [
      { month: '2026-01', price: 36.82 },
      { month: '2026-02', price: 38.54 },
      { month: '2026-03', price: 40.48 },
      { month: '2026-04', price: 38.43 },
      { month: '2026-05', price: 38.43 },
      { month: '2026-06', price: 43.01 },
      { month: '2026-07', price: 33.01 },
      { month: '2026-08', price: 33.01 },
      { month: '2026-09', price: 32.56 },
    ],
  },
  'Kuru Fasulye': {
    unit: '₺/kg',
    history: [
      { month: '2026-01', price: 35.56 },
      { month: '2026-02', price: 50.62 },
      { month: '2026-03', price: 43.30 },
      { month: '2026-04', price: 47.29 },
      { month: '2026-05', price: 55.86 },
      { month: '2026-06', price: 65.27 },
      { month: '2026-07', price: 67.52 },
      { month: '2026-08', price: 65.27 },
      { month: '2026-09', price: 67.52 },
    ],
  },
};

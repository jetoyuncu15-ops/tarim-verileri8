import { useEffect, useState } from 'react';
import type { ExchangeMarket } from '@/types';
import { fetchAllBorsalar } from '@/services/borsaData';

let cachedMarkets: ExchangeMarket[] | null = null;
let fetchPromise: Promise<ExchangeMarket[]> | null = null;

export function useBorsalar(): ExchangeMarket[] {
  const [markets, setMarkets] = useState<ExchangeMarket[]>(cachedMarkets ?? []);

  useEffect(() => {
    if (cachedMarkets && cachedMarkets.length > 0) {
      setMarkets(cachedMarkets);
      return;
    }
    if (!fetchPromise) {
      fetchPromise = fetchAllBorsalar().then((m) => {
        cachedMarkets = m;
        return m;
      }).catch(() => [] as ExchangeMarket[]);
    }
    fetchPromise.then((m) => setMarkets(m));
  }, []);

  return markets;
}

export function getBorsalarSync(): ExchangeMarket[] {
  return cachedMarkets ?? [];
}

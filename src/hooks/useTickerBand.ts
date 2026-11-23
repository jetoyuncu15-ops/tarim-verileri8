import { useEffect, useMemo, useState } from 'react';
import { useHalCsv } from '@/hooks/useHalCsv';
import { fetchAllBorsalar } from '@/services/borsaData';
import type { ExchangeMarket } from '@/types';

export interface TickerBandItem {
  name: string;
  displayName: string;
  price: number;
  unit: string;
  isHal: boolean;
  isBorsa: boolean;
}

export function useTickerBand(limit = 45): { items: TickerBandItem[]; loading: boolean } {
  const { summaries: halCsvSummaries, loading: halLoading } = useHalCsv();
  const [borsaMarkets, setBorsaMarkets] = useState<ExchangeMarket[]>([]);
  const [borsaLoading, setBorsaLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchAllBorsalar()
      .then((markets) => {
        if (active) setBorsaMarkets(markets);
      })
      .finally(() => {
        if (active) setBorsaLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const items = useMemo<TickerBandItem[]>(() => {
    const halMapped: TickerBandItem[] = halCsvSummaries.slice(0, limit).map((summary) => ({
      name: summary.urun,
      displayName: `${summary.urun} (Hal)`,
      price: summary.latestPrice,
      unit: summary.birim,
      isHal: true,
      isBorsa: false,
    }));

    const borsaMapped: TickerBandItem[] = borsaMarkets.flatMap((market) =>
      market.quotes.slice(0, 6).map((quote) => ({
        name: quote.product,
        displayName: `${quote.product} (${market.city})`,
        price: quote.minPrice ?? quote.last,
        unit: quote.unit,
        isHal: false,
        isBorsa: true,
      })),
    );

    return [...halMapped, ...borsaMapped];
  }, [halCsvSummaries, limit, borsaMarkets]);

  return { items, loading: halLoading || borsaLoading };
}

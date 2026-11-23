import { useEffect, useMemo, useState } from 'react';
import { buildProductSummaries, loadHalCsv, latestDateAcross, type HalCsvRow, type HalProductSummary } from '@/lib/halCsv';

interface HalCsvState {
  rows: HalCsvRow[];
  summaries: HalProductSummary[];
  latestDate: string | null;
  loading: boolean;
  error: string | null;
}

export function useHalCsv(): HalCsvState {
  const [rows, setRows] = useState<HalCsvRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadHalCsv()
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'Hal verisi yüklenemedi');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const summaries = useMemo(() => (rows.length > 0 ? buildProductSummaries(rows) : []), [rows]);
  const latestDate = useMemo(() => (rows.length > 0 ? latestDateAcross(rows) : null), [rows]);

  return { rows, summaries, latestDate, loading, error };
}

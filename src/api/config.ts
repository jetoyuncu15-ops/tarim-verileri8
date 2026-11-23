const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '');
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const isApiConfigured = Boolean(supabaseUrl && anonKey);

export function getApiConfig(): { url: string; anonKey: string } {
  if (!isApiConfigured) throw new Error('Sunucu yapılandırması eksik');
  return { url: supabaseUrl, anonKey };
}

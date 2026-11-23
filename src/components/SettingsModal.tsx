import { useState, useEffect } from 'react';
import { X, Settings, Bell, Globe, Palette, LogOut, Check, Heart } from 'lucide-react';
import type { AuthUser } from '@/components/AuthModal';
import { cn } from '@/lib/cn';

export interface UserSettings {
  name: string;
  email: string;
  notifPrices: boolean;
  notifNews: boolean;
  notifExchange: boolean;
  theme: 'dark' | 'light' | 'system' | 'emerald';
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser;
  initialTheme: UserSettings['theme'];
  onSave: (s: UserSettings) => void;
  onDonate: () => void;
  onLogout: () => void;
}

export function SettingsModal({ open, onClose, user, initialTheme, onSave, onDonate, onLogout }: SettingsModalProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [notifPrices, setNotifPrices] = useState(true);
  const [notifNews, setNotifNews] = useState(true);
  const [notifExchange, setNotifExchange] = useState(false);
  const [theme, setTheme] = useState<UserSettings['theme']>(initialTheme);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setName(user.name);
      setEmail(user.email);
      setTheme(initialTheme);
      setSaved(false);
    }
  }, [open, user, initialTheme]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    onSave({ name, email, notifPrices, notifNews, notifExchange, theme });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg overflow-visible rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-700/60 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Hesap Ayarları</h2>
              <p className="text-[11px] text-slate-500">Profil ve bildirim tercihlerinizi yönetin</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-ink-800 hover:text-slate-300">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 thin-scroll">
          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Profil Bilgileri</h3>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Ad Soyad</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">E-posta</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-slate-200"
                />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Bell className="h-3.5 w-3.5" /> Bildirim Tercihleri
            </h3>
            <div className="space-y-2">
              <ToggleRow label="Fiyat Alarmları" desc="Ürün fiyat değişimlerinde bildirim al" checked={notifPrices} onChange={setNotifPrices} />
              <ToggleRow label="Tarım Haberleri" desc="Önemli tarım haberlerinden anında haberdar ol" checked={notifNews} onChange={setNotifNews} />
              <ToggleRow label="Borsa Güncellemeleri" desc="Borsa işlem açılış/kapanış bildirimleri" checked={notifExchange} onChange={setNotifExchange} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Palette className="h-3.5 w-3.5" /> Görünüm
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {(['dark', 'light', 'system', 'emerald'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    'rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    theme === t
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-ink-700 bg-ink-850 text-slate-400 hover:border-ink-600 hover:text-slate-200',
                  )}
                >
                  {t === 'dark' ? 'Koyu' : t === 'light' ? 'Açık' : t === 'system' ? 'Sistem' : 'Yeşil'}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Globe className="h-3.5 w-3.5" /> Hesap
            </h3>
            <button
              onClick={onDonate}
              className="mb-2 flex w-full items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Heart className="h-4 w-4" />
              Bağış Yap
            </button>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              Hesaptan Çıkış Yap
            </button>
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-ink-700/60 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-ink-700 bg-ink-850 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-ink-800"
          >
            İptal
          </button>
          <button
            onClick={handleSave}
            className={cn(
              'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-lg transition-all',
              saved
                ? 'bg-emerald-600 shadow-emerald-500/20'
                : 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/20 hover:from-emerald-400 hover:to-emerald-500',
            )}
          >
            {saved ? (
              <>
                <Check className="h-4 w-4" /> Kaydedildi
              </>
            ) : (
              'Değişiklikleri Kaydet'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-ink-700 bg-ink-850/50 px-3 py-2.5">
      <div>
        <div className="text-xs font-medium text-slate-200">{label}</div>
        <div className="text-[10px] text-slate-500">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-emerald-500' : 'bg-ink-700',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}

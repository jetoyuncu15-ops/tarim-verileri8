import { Twitter, Mail, Youtube, Instagram, Music2, Shield, Database, TrendingUp, LayoutDashboard } from 'lucide-react';
import { useNav } from '@/App';
import type { PageId } from '@/components/Sidebar';

const socialLinks = {
  twitter: '',
  youtube: '',
  instagram: '',
  tiktok: '',
};

const linkGroups: { title: string; links: { label: string; page: PageId }[] }[] = [
  {
    title: 'Piyasalar',
    links: [
      { label: 'Gösterge Paneli', page: 'dashboard' },
      { label: 'Borsa Detay', page: 'exchange' },
      { label: 'Hal Piyasaları', page: 'hal' },
      { label: 'Emtia Analizi', page: 'commodities' },
    ],
  },
  {
    title: 'Araçlar',
    links: [
      { label: 'Karşılaştırma', page: 'compare' },
      { label: 'Karlılık Hesapla', page: 'calculator' },
      { label: 'Bölgesel Arz', page: 'regions' },
      { label: 'Kesim Fiyatları', page: 'livestock' },
      { label: 'Bağış Yap', page: 'donation' },
      { label: 'Reklam Ver', page: 'advertise' },
    ],
  },
  {
    title: 'Veri & Kaynaklar',
    links: [
      { label: 'Foodecon', page: 'news' },
    ],
  },
];

function SocialLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-700 bg-ink-850 text-slate-400 transition-colors hover:border-emerald-500/30 hover:text-emerald-400">
      {icon}
    </a>
  ) : (
    <span aria-label={`${label} bağlantısı bekleniyor`} title={`${label} kanal bağlantısı eklenecek`} className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-700/60 bg-ink-850/60 text-slate-600">
      {icon}
    </span>
  );
}

export function Footer() {
  const { goPage } = useNav();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 border-t border-ink-700/60 bg-ink-900/50">
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 md:col-span-1 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/101554.png" alt="Tarım&Finans logosu" className="h-10 w-10 rounded-lg object-cover" />
              <div>
                <div className="text-base font-bold tracking-tight"><span className="text-emerald-400">Tarım&</span><span className="text-red-400">Finans</span></div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-500/80">Kladogram</div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-500/80">version 1.11.19</div>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              Türkiye'nin tarım borsaları, hal piyasaları ve emtia verilerini tek çatı altında toplayan analiz platformu.
              Canlı fiyatlar, teknik analiz ve kârlılık hesaplama araçları.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <SocialLink href={socialLinks.twitter} label="Twitter" icon={<Twitter className="h-4 w-4" />} />
              <SocialLink href={socialLinks.youtube} label="YouTube" icon={<Youtube className="h-4 w-4" />} />
              <SocialLink href={socialLinks.instagram} label="Instagram" icon={<Instagram className="h-4 w-4" />} />
              <SocialLink href={socialLinks.tiktok} label="TikTok" icon={<Music2 className="h-4 w-4" />} />
              <a href="mailto:tarimfinans@kladogram.com" aria-label="E-posta" className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-700 bg-ink-850 text-slate-400 transition-colors hover:border-emerald-500/30 hover:text-emerald-400">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {linkGroups.map((group) => (
            <div key={group.title}>
              <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.title}</h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => goPage(link.page)}
                      className="text-xs text-slate-500 transition-colors hover:text-emerald-400"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-ink-700/60 pt-5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Database className="h-3.5 w-3.5 text-emerald-500/70" />
            Veri Kaynakları:
          </div>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">Konya Ticaret Borsası</span>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">Antalya Ticaret Borsası</span>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">İzmir Ticaret Borsası</span>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">Bursa Ticaret Borsası</span>
           <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">Kladogram Veri Sistemi</span>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">EPİAŞ</span>
          <span className="rounded-md bg-ink-850 px-2 py-1 text-[10px] text-slate-400 ring-1 ring-ink-700/50">TÜİK</span>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-ink-700/60 pt-5 sm:flex-row">
          <div className="flex items-center gap-3 text-[11px] text-slate-600">
            <span>© {year} Tarım&Finans</span>
            <span className="h-3 w-px bg-ink-700" />
            <button onClick={() => goPage('privacy')} className="transition-colors hover:text-slate-400">Gizlilik Politikası</button>
            <span className="h-3 w-px bg-ink-700" />
            <button onClick={() => goPage('terms')} className="transition-colors hover:text-slate-400">Kullanım Şartları</button>
            <span className="h-3 w-px bg-ink-700" />
            <button onClick={() => goPage('contact')} className="transition-colors hover:text-slate-400">İletişim</button>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-600">
            <span className="flex items-center gap-1">
              <LayoutDashboard className="h-3 w-3 text-emerald-500/60" />
              Kladogram
            </span>
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3 text-emerald-500/60" />
              Supabase altyapısı
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500/60" />
              Canlı piyasa verisi
            </span>
          </div>
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-700">
          Sunulan veriler ortalama fiyat etiketine sahiptir — gerçek işlem yapılamaz. Yatırım kararları için profesyonel danışmanlık alın.
        </p>
        <p className="mt-2 text-center text-[10px] text-slate-700">
          <a href="mailto:tarimfinans@kladogram.com" className="transition-colors hover:text-slate-500">tarimfinans@kladogram.com</a>
        </p>
      </div>
    </footer>
  );
}

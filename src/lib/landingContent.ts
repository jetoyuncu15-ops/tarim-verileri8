import { Calculator, Landmark, Wallet, Globe, Monitor, Smartphone, type LucideIcon } from 'lucide-react';

export const PLACEHOLDER_LINK = '#';

export const navLinks: { label: string; href: string }[] = [
  { label: 'Ana Sayfa', href: '/' },
  { label: 'Terminal', href: '/dashboard' },
  { label: 'Haberler (Foodecon)', href: '/foodecon' },
  { label: 'Destekler', href: '/bagis' },
  { label: 'İndir', href: '#platformlar' },
  { label: 'İletişim', href: '/iletisim' },
];

export interface FeatureHighlight {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const featureHighlights: FeatureHighlight[] = [
  {
    title: 'Girdi Maliyeti & Zamanlama Simülatörü',
    description: 'Gübre, mazot ve tohum maliyetlerini dekar bazında hesaplayın, satış zamanlamanızı buna göre planlayın.',
    icon: Calculator,
  },
  {
    title: 'ÇKS & Sübvansiyeli Kredi Motoru',
    description: 'Çiftçi kayıt bilgilerinize göre destek ödemelerini ve sübvansiyonlu kredi seçeneklerini karşılaştırın.',
    icon: Landmark,
  },
  {
    title: 'Nakit Akışı & Working Capital',
    description: 'Ekim ve hasat dönemlerinin nakit ihtiyacını öngörün, işletme sermayenizi önceden planlayın.',
    icon: Wallet,
  },
];

export interface ArticleCard {
  category: string;
  title: string;
  excerpt: string;
  href: string;
}

export const foodeconArticles: ArticleCard[] = [
  {
    category: 'Girdi Enflasyonu',
    title: 'Girdi fiyatları üretici maliyetlerine nasıl yansıyor?',
    excerpt: 'Gübre, yem ve mazot kalemlerindeki aylık değişimin dekar başı maliyetlere etkisini inceliyoruz.',
    href: '/foodecon',
  },
  {
    category: 'TÜİK TGFE Raporu',
    title: 'Tarım-gıda fiyat endeksinde bu dönemin öne çıkan kırılımları',
    excerpt: 'TÜİK TGFE verilerini ürün grupları bazında okuyor, hangi kalemlerin yükseldiğini özetliyoruz.',
    href: '/foodecon',
  },
  {
    category: 'Piyasa Fiyat Makası',
    title: 'Üretici ile tüketici arasındaki fiyat farkı nereye gidiyor?',
    excerpt: 'Borsa ve hal fiyatlarını karşılaştırarak ürün bazında fiyat makasını ortaya koyuyoruz.',
    href: '/foodecon',
  },
];

export interface PlatformCard {
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  actionLabel: string;
  href: string;
  external: boolean;
}

export const platformCards: PlatformCard[] = [
  {
    title: 'Web Terminal',
    description: 'Tarayıcınızdan anında erişin. Kurulum gerektirmez, tüm cihazlarda aynı veriler.',
    badge: 'Hemen Kullan',
    icon: Globe,
    actionLabel: 'Terminali Aç',
    href: '/dashboard',
    external: false,
  },
  {
    title: 'Masaüstü Uygulaması',
    description: 'Windows ve Mac için masaüstü sürümü. Grafikler ve fiyat takibi tek pencerede.',
    badge: 'Windows & Mac',
    icon: Monitor,
    actionLabel: 'Masaüstü Uygulamasını İndir',
    href: '',
    external: true,
  },
  {
    title: 'Mobil Uygulama',
    description: 'iOS ve Android cihazlarınızda cebinizdeki terminal. Piyasa hareketlerini her yerden izleyin.',
    badge: 'iOS & Android',
    icon: Smartphone,
    actionLabel: 'Çok yakında hazır olacak',
    href: PLACEHOLDER_LINK,
    external: true,
  },
];

export const footerLinkGroups: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Platform',
    links: [
      { label: 'Terminal', href: '/dashboard' },
      { label: 'Haberler (Foodecon)', href: '/foodecon' },
      { label: 'Destekler', href: '/bagis' },
      { label: 'Reklam Ver', href: '/reklam-ver' },
    ],
  },
  {
    title: 'Kurumsal',
    links: [
      { label: 'İletişim', href: '/iletisim' },
      { label: 'Gizlilik Politikası', href: '/gizlilik-politikasi' },
      { label: 'Kullanım Şartları', href: '/kullanim-sartlari' },
    ],
  },
];

export const heroRegionTiles: { name: string; intensity: number }[] = [
  { name: 'Konya', intensity: 92 },
  { name: 'Ankara', intensity: 74 },
  { name: 'Adana', intensity: 68 },
  { name: 'Şanlıurfa', intensity: 61 },
  { name: 'Samsun', intensity: 55 },
  { name: 'Bursa', intensity: 47 },
  { name: 'Edirne', intensity: 38 },
  { name: 'Antalya', intensity: 30 },
];

export const heroChartData: { ay: string; fiyat: number }[] = [
  { ay: 'Oca', fiyat: 8.9 },
  { ay: 'Şub', fiyat: 9.3 },
  { ay: 'Mar', fiyat: 9.1 },
  { ay: 'Nis', fiyat: 9.8 },
  { ay: 'May', fiyat: 10.4 },
  { ay: 'Haz', fiyat: 10.1 },
  { ay: 'Tem', fiyat: 10.9 },
  { ay: 'Ağu', fiyat: 11.5 },
  { ay: 'Eyl', fiyat: 11.2 },
  { ay: 'Eki', fiyat: 12.1 },
  { ay: 'Kas', fiyat: 12.6 },
];

export const socialLinks: { label: string; href: string; icon: 'twitter' | 'instagram' | 'linkedin' | 'youtube' }[] = [
  { label: 'X (Twitter)', href: PLACEHOLDER_LINK, icon: 'twitter' },
  { label: 'Instagram', href: PLACEHOLDER_LINK, icon: 'instagram' },
  { label: 'LinkedIn', href: PLACEHOLDER_LINK, icon: 'linkedin' },
  { label: 'YouTube', href: PLACEHOLDER_LINK, icon: 'youtube' },
];

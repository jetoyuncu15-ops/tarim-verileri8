import { Shield, FileText, Mail, ArrowLeft, Lock, Eye, Scale, Phone } from 'lucide-react';
import { useNav } from '@/App';

export function LegalPages({ page }: { page: 'privacy' | 'terms' | 'contact' }) {
  const { goPage } = useNav();

  const content = page === 'privacy' ? <PrivacyContent /> : page === 'terms' ? <TermsContent /> : <ContactContent />;
  const icon = page === 'privacy' ? <Lock className="h-7 w-7" /> : page === 'terms' ? <Scale className="h-7 w-7" /> : <Mail className="h-7 w-7" />;
  const title = page === 'privacy' ? 'Gizlilik Politikası' : page === 'terms' ? 'Kullanım Şartları' : 'İletişim';
  const subtitle = page === 'privacy' ? 'Verilerinizin nasıl işlendiğini ve korunduğunu açıklar' : page === 'terms' ? 'Platform kullanım koşulları ve sorumluluk sınırları' : 'Bizimle iletişime geçin';

  return (
    <div className="space-y-5">
      <button onClick={() => goPage('dashboard')} className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Geri
      </button>
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
            {icon}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="mt-6 space-y-4 text-sm leading-6 text-slate-400">{content}</div>
      </div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-ink-700/60 bg-ink-850/40 p-5">
      <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-white">{icon}{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function PrivacyContent() {
  return (
    <>
      <p className="text-slate-500">Son güncelleme: Ekim 2026. Bu gizlilik politikası, Tarım&Finans platformunun kullanıcı verilerini nasıl topladığını, kullandığını ve koruduğunu açıklar.</p>
      <Section icon={<Eye className="h-4 w-4 text-emerald-400" />} title="Toplanan Veriler">
        <p>Tarım&Finans, piyasa verilerini görüntülemek için minimum düzeyde veri toplar. Hesap oluşturduğunuzda adınız ve e-posta adresiniz kaydedilir. Fiyat tercihlerinize ve görüntülediğiniz sayfalara ilişkin bilgiler tarayıcınızda yerel olarak saklanır.</p>
      </Section>
      <Section icon={<Lock className="h-4 w-4 text-emerald-400" />} title="Veri Kullanımı">
        <p>Toplanan veriler yalnızca platform hizmetlerinin sunulması, içerik kişiselleştirme ve sistem iyileştirme amacıyla kullanılır. Verileriniz üçüncü taraflara satılmaz veya pazarlanmaz.</p>
      </Section>
      <Section icon={<Shield className="h-4 w-4 text-emerald-400" />} title="Veri Güvenliği">
        <p>Veriler Supabase altyapısı üzerinde şifreli olarak saklanır. Tüm veri iletişimi HTTPS üzerinden yapılır. Erişim, satır düzeyinde güvenlik politikalarıyla sınırlandırılmıştır.</p>
      </Section>
      <Section icon={<FileText className="h-4 w-4 text-emerald-400" />} title="Çerezler">
        <p>Platform, kullanıcı tercihlerini ve önbellek verilerini saklamak için yerel depolama (localStorage) kullanır. Üçüncü taraf çerezler kullanılmaz.</p>
      </Section>
      <Section icon={<Eye className="h-4 w-4 text-emerald-400" />} title="Kullanıcı Hakları">
        <p>Kullanıcılar, hesap verilerine erişme, düzeltme veya silme hakkına sahiptir. Bu hakların kullanımı için tarimfinans@kladogram.com adresine başvurabilirsiniz.</p>
      </Section>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <p className="text-slate-500">Son güncelleme: Ekim 2026. Bu kullanım şartları, Tarım&Finans platformunun kullanımına ilişkin kuralları ve sorumluluk sınırlarını belirler.</p>
      <Section icon={<Scale className="h-4 w-4 text-emerald-400" />} title="Hizmetin Kapsamı">
        <p>Tarım&Finans, tarım emtia fiyatları, borsa verileri, hal fiyatları ve tarımsal analiz araçları sunan bir bilgi platformudur. Platform bilgi amaçlıdır ve yatırım tavsiyesi içermez.</p>
      </Section>
      <Section icon={<FileText className="h-4 w-4 text-emerald-400" />} title="Verilerin Doğruluğu">
        <p>Platformda sunulan fiyat verileri ticaret borsalarından, toptancı hallerinden ve açık veri kaynaklarından alınmıştır. Veriler gecikmeli veya ortalama değerler olabilir. Gerçek işlem yapılamaz.</p>
      </Section>
      <Section icon={<Lock className="h-4 w-4 text-emerald-400" />} title="Kullanıcı Sorumlulukları">
        <p>Kullanıcılar, platformu yalnızca yasal amaçlarla kullanmakla yükümlüdür. Hesap güvenliğinden kullanıcı sorumludur. Otomatik veri toplama veya scraping yapılamaz.</p>
      </Section>
      <Section icon={<Shield className="h-4 w-4 text-emerald-400" />} title="Sorumluluğun Sınırlandırılması">
        <p>Tarım&Finans, verilerin doğruluğu veya güncelliği konusunda garanti vermez. Platformun kullanımı sonucu oluşacak herhangi bir maddi kayıptan Tarım&Finans sorumlu tutulamaz.</p>
      </Section>
      <Section icon={<FileText className="h-4 w-4 text-emerald-400" />} title="İçerik Telif Hakkı">
        <p>Platformdaki analizler, grafikler ve özgün içerikler Tarım&Finans'a aittir. Kaynak gösterilmeden kopyalanamaz veya çoğaltılamaz.</p>
      </Section>
    </>
  );
}

function ContactContent() {
  return (
    <>
      <p className="text-slate-500">Tarım&Finans ekibine ulaşmak için aşağıdaki iletişim kanallarını kullanabilirsiniz.</p>
      <Section icon={<Mail className="h-4 w-4 text-emerald-400" />} title="E-posta">
        <p>Sorularınız, önerileriniz ve iş birliği talepleriniz için: <a href="mailto:tarimfinans@kladogram.com" className="font-medium text-emerald-400 hover:text-emerald-300">tarimfinans@kladogram.com</a></p>
      </Section>
      <Section icon={<FileText className="h-4 w-4 text-emerald-400" />} title="Reklam ve İş Birlikleri">
        <p>Markanızı Tarım&Finans'ta görünür kılmak için Reklam Ver sayfamızdan başvuru formunu doldurabilir veya doğrudan e-posta ile ulaşabilirsiniz.</p>
      </Section>
      <Section icon={<Phone className="h-4 w-4 text-emerald-400" />} title="Geri Bildirim">
        <p>Platformun iyileştirilmesine katkıda bulunmak için tüm geri bildirimlerinizi tarimfinans@kladogram.com adresine iletebilirsiniz. Geliştirme ekibimiz geri bildirimlerinizi değerlendirir.</p>
      </Section>
      <Section icon={<Shield className="h-4 w-4 text-emerald-400" />} title="Veri İstekleri">
        <p>Kişisel verilerinize erişme, düzeltme veya silme talepleriniz için aynı e-posta adresine başvurabilirsiniz. Talepleriniz 30 iş günü içinde yanıtlanır.</p>
      </Section>
    </>
  );
}

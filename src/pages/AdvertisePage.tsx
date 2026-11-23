import { useState } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, Mail, Megaphone, Send, Target, Users } from 'lucide-react';
import { submitAdvertisingInquiry } from '@/services/advertising';
import { cn } from '@/lib/cn';

const placements = [
  { name: 'Ana sayfa vitrin alanı', detail: 'Geniş görünürlük ve ilk izlenim', price: '- / ay', color: 'emerald' },
  { name: 'Piyasa akışı sponsorluğu', detail: 'Canlı veri ekranlarında bağlamlı erişim', price: '- / ay', color: 'sky' },
  { name: 'Footer marka alanı', detail: 'Tüm sayfalarda kalıcı marka görünürlüğü', price: '- / ay', color: 'amber' },
];

const faqs = [
  ['Hangi kitleye ulaşıyorum?', 'Tarım&Finans; üreticiler, tüccarlar, kooperatifler ve tarım piyasalarını takip eden karar vericiler tarafından kullanılır.'],
  ['Reklam alanları ne zaman yayına alınır?', 'Başvurunuz incelendikten ve içerik onaylandıktan sonra uygun alan ve yayın tarihi birlikte netleştirilir.'],
  ['Fiyatlara neler dahil?', 'Listelenen fiyatlara ilgili alanın aylık yayını ve temel görünürlük raporu dahildir. Özel kampanya ihtiyaçları için formdan bize ulaşabilirsiniz.'],
  ['Başvuru sonrası nasıl iletişim kurulur?', 'Formdaki e-posta adresinize dönüş yapılır. Kampanya hedefi, süre ve tasarım ihtiyaçlarını birlikte planlarız.'],
];

export function AdvertisePage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', brand_name: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    try {
      await submitAdvertisingInquiry(form);
      setStatus('success');
      setForm({ name: '', email: '', brand_name: '', message: '' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/15 via-ink-850 to-ink-900 p-6 sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />
        <div className="relative max-w-3xl"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1.5 text-xs font-semibold text-sky-300"><Megaphone className="h-3.5 w-3.5" /> Advertise With Us</div><h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">Tarım kararlarının alındığı yerde markanızı görünür kılın.</h2><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">Tarım&Finans’ın canlı piyasa ekranlarında, üretici araçlarında ve veri akışlarında hedef kitlenizle buluşun.</p><a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-sky-300">Kampanya planlayın <ArrowRight className="h-4 w-4" /></a></div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3"><Stat icon={<Users />} label="Aylık ziyaretçi" value="-" note="Son 30 gün" /><Stat icon={<Target />} label="Hedef kitle" value="Üretici & tüccar" note="Nitelikli trafik" /><Stat icon={<BarChart3 />} label="Ortalama oturum" value="-" note="-" /></section>

      <section><div className="mb-4"><div className="stat-label">Reklam seçenekleri</div><h3 className="mt-1 text-xl font-semibold text-white">İhtiyacınıza uygun görünürlük alanını seçin</h3></div><div className="grid gap-4 lg:grid-cols-3">{placements.map((placement) => <div key={placement.name} className="card card-hover p-5"><div className={cn('mb-6 h-2 w-12 rounded-full', placement.color === 'emerald' ? 'bg-emerald-400' : placement.color === 'sky' ? 'bg-sky-400' : 'bg-amber-400')} /><h4 className="font-semibold text-white">{placement.name}</h4><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{placement.detail}</p><div className="mt-5 border-t border-ink-700/60 pt-4 text-lg font-bold text-slate-200">{placement.price}</div><a href="#contact" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300">Teklif isteyin <ArrowRight className="h-3.5 w-3.5" /></a></div>)}</div></section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]"><div><div className="stat-label">Sıkça sorulanlar</div><h3 className="mt-1 text-xl font-semibold text-white">Merak edilenler</h3><div className="mt-4 space-y-2">{faqs.map(([question, answer], index) => <div key={question} className="rounded-xl border border-ink-700/70 bg-ink-850/60"><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-medium text-slate-200">{question}<ChevronDown className={cn('h-4 w-4 shrink-0 text-slate-500 transition-transform', openFaq === index && 'rotate-180')} /></button>{openFaq === index && <p className="border-t border-ink-700/60 px-4 py-3 text-sm leading-6 text-slate-500">{answer}</p>}</div>)}</div></div>
        <div id="contact" className="card p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><div className="stat-label">İletişim formu</div><h3 className="mt-1 text-xl font-semibold text-white">Hazır değildir geliştirilme sürecinde</h3></div><Mail className="h-5 w-5 text-sky-400" /></div><form onSubmit={submit} className="mt-5 space-y-3"><div className="grid gap-3 sm:grid-cols-2"><Input label="Ad Soyad" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required /><Input label="E-posta" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} required /></div><Input label="Marka / şirket adı" value={form.brand_name} onChange={(value) => setForm({ ...form, brand_name: value })} required /><label className="block"><span className="mb-1.5 block text-[11px] font-medium text-slate-400">Mesajınız</span><textarea required minLength={10} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} rows={4} className="ring-focus w-full resize-none rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600" placeholder="Hedefiniz, kampanya süreniz ve beklentiniz..." /></label>{status === 'success' && <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Başvurunuz alındı, en kısa sürede dönüş yapacağız.</div>}{status === 'error' && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300">Form gönderilemedi. Lütfen bilgilerinizi kontrol edip tekrar deneyin.</div>}<button disabled={status === 'sending'} className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-sky-300 disabled:cursor-wait disabled:opacity-60"><Send className="h-4 w-4" />{status === 'sending' ? 'Gönderiliyor...' : 'Başvuru gönder'}</button></form></div></section>
    </div>
  );
}

function Stat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) { return <div className="card p-4"><div className="flex items-center gap-2 text-slate-500">{icon}<span className="stat-label">{label}</span></div><div className="mt-3 text-xl font-bold text-white">{value}</div><div className="mt-1 text-xs text-slate-600">{note}</div></div>; }
function Input({ label, value, onChange, type = 'text', required = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean }) { return <label className="block"><span className="mb-1.5 block text-[11px] font-medium text-slate-400">{label}</span><input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="ring-focus w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-sm text-slate-200" /></label>; }

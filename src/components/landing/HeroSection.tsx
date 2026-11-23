import { ArrowRight } from 'lucide-react';
import { featureHighlights } from '@/lib/landingContent';
import { SiteLink } from '@/components/landing/LandingShared';
import { HeroDashboardMockup } from '@/components/landing/HeroDashboardMockup';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-brand-dark">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #CBD5E1 1px, transparent 1px), linear-gradient(to bottom, #CBD5E1 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-brand-forest/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-8 lg:pb-28 lg:pt-36">
        <div className="animate-fade-in">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-xs font-medium text-brand-gold">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-brand-gold" />
            Tarım finansmanında yeni nesil terminal
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Türkiye'nin Akıllı Tarım ve{' '}
            <span className="text-brand-gold">Emtia Finansmanı</span> Terminali
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-brand-subtle sm:text-lg">
            Canlı girdi maliyetlerini, devlet desteklerini ve piyasa analizlerini tek ekranda takip edin. Ekim planından
            nakit akışınıza kadar her finansal kararınızı veriyle destekleyin.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <SiteLink
              href="/dashboard"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-dark shadow-[0_0_28px_rgba(212,175,90,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E0BE6E] hover:shadow-[0_0_36px_rgba(212,175,90,0.55)]"
            >
              Terminal'e Giriş Yap
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </SiteLink>
            <a
              href="#platformlar"
              className="inline-flex items-center justify-center rounded-xl border border-brand-subtle/50 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:border-brand-gold hover:text-brand-gold"
            >
              Platformları İncele
            </a>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {featureHighlights.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-brand-card bg-brand-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-lg hover:shadow-black/30"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-forest text-white transition-colors duration-300 group-hover:bg-brand-gold group-hover:text-brand-dark">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold leading-snug text-white">{feature.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-brand-subtle">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <HeroDashboardMockup />
      </div>
    </section>
  );
}

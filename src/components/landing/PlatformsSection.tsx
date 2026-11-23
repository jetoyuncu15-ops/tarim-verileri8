import { Download } from 'lucide-react';
import { platformCards } from '@/lib/landingContent';
import { SiteLink } from '@/components/landing/LandingShared';

export function PlatformsSection() {
  return (
    <section id="platformlar" className="scroll-mt-20 bg-brand-mist px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-forest">Erişim</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">Platformlar Arası Erişim</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Verileriniz web, masaüstü ve mobilde aynı anda güncel kalır. Size en uygun platformdan devam edin.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {platformCards.map((platform) => {
            const Icon = platform.icon;
            return (
              <article
                key={platform.title}
                className="group flex flex-col rounded-2xl bg-white p-7 shadow-sm ring-1 ring-brand-dark/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-dark/10"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-forest text-white transition-all duration-300 group-hover:bg-brand-dark">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold text-brand-dark">
                    {platform.badge}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-semibold text-brand-dark">{platform.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{platform.description}</p>
                <SiteLink
                  href={platform.href}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-5 py-3 text-sm font-semibold text-brand-dark shadow-[0_0_20px_rgba(212,175,90,0.3)] transition-all duration-300 hover:bg-[#E0BE6E] hover:shadow-[0_0_28px_rgba(212,175,90,0.5)]"
                >
                  {platform.external && <Download className="h-4 w-4" />}
                  {platform.actionLabel}
                </SiteLink>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

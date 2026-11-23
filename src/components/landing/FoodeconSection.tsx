import { ArrowUpRight, Newspaper } from 'lucide-react';
import { foodeconArticles } from '@/lib/landingContent';
import { SiteLink } from '@/components/landing/LandingShared';

export function FoodeconSection() {
  return (
    <section className="bg-brand-mist px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-brand-forest">
              <Newspaper className="h-4 w-4" />
              Foodecon
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">Foodecon Haber & Analiz</h2>
          </div>
          <SiteLink
            href="/foodecon"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-forest transition-colors hover:text-brand-dark"
          >
            Tüm yazılar
            <ArrowUpRight className="h-4 w-4" />
          </SiteLink>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {foodeconArticles.map((article) => (
            <SiteLink
              key={article.title}
              href={article.href}
              className="group flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-dark/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-dark/10"
            >
              <span className="inline-flex w-fit rounded-full bg-brand-gold/20 px-3 py-1 text-xs font-semibold text-brand-dark">
                {article.category}
              </span>
              <h3 className="mt-5 text-lg font-semibold leading-snug text-brand-dark transition-colors group-hover:text-brand-forest">
                {article.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{article.excerpt}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-forest">
                Devamını oku
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  );
}

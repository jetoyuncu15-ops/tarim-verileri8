import { Instagram, Linkedin, Twitter, Youtube, type LucideIcon } from 'lucide-react';
import { footerLinkGroups, socialLinks } from '@/lib/landingContent';
import { BrandLogo, SiteLink } from '@/components/landing/LandingShared';

const socialIcons: Record<(typeof socialLinks)[number]['icon'], LucideIcon> = {
  twitter: Twitter,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
};

export function LandingFooter() {
  return (
    <footer className="border-t border-brand-card bg-brand-dark px-4 pb-10 pt-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-subtle">
            Tarım üreticileri, tüccarlar ve finans kuruluşları için emtia fiyatları, girdi maliyetleri ve finansman
            araçlarını tek bir terminalde buluşturan platform.
          </p>
          <div className="mt-6 flex items-center gap-2">
            {socialLinks.map((social) => {
              const Icon = socialIcons[social.icon];
              return (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-subtle/30 text-brand-subtle transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold hover:text-brand-gold"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        {footerLinkGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm font-semibold text-white">{group.title}</h3>
            <ul className="mt-5 space-y-3">
              {group.links.map((link) => (
                <li key={link.label}>
                  <SiteLink href={link.href} className="text-sm text-brand-subtle transition-colors duration-200 hover:text-brand-gold">
                    {link.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-14 flex max-w-7xl flex-col gap-2 border-t border-brand-card pt-8 text-sm text-brand-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>tarımfinans.com - © 2026 Kladogram Teknoloji ve Danışmanlık</p>
        <p>Kladogram ekosisteminin bir parçasıdır</p>
      </div>
    </footer>
  );
}

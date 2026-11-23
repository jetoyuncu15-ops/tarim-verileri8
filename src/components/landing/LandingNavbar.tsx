import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navLinks } from '@/lib/landingContent';
import { BrandLogo, SiteLink } from '@/components/landing/LandingShared';

const ctaClass =
  'inline-flex items-center justify-center rounded-xl bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-dark shadow-[0_0_24px_rgba(212,175,90,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E0BE6E] hover:shadow-[0_0_32px_rgba(212,175,90,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white';

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-brand-card bg-brand-dark/95 shadow-lg shadow-black/20 backdrop-blur-md'
          : 'border-b border-transparent bg-brand-dark'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <SiteLink href="/" className="shrink-0 transition-opacity hover:opacity-90" onClick={closeMenu}>
          <BrandLogo />
        </SiteLink>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Ana menü">
          {navLinks.map((link) => (
            <SiteLink
              key={link.label}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-brand-subtle transition-colors duration-200 hover:bg-brand-card hover:text-brand-gold"
            >
              {link.label}
            </SiteLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <SiteLink href="/dashboard" className={ctaClass}>
            Terminal'e Giriş Yap
          </SiteLink>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-card text-white transition-colors hover:border-brand-gold hover:text-brand-gold lg:hidden"
          aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="animate-fade-in border-t border-brand-card bg-brand-dark px-4 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobil menü">
            {navLinks.map((link) => (
              <SiteLink
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-base font-medium text-brand-subtle transition-colors hover:bg-brand-card hover:text-brand-gold"
              >
                {link.label}
              </SiteLink>
            ))}
          </nav>
          <SiteLink href="/dashboard" onClick={closeMenu} className={`mt-4 w-full ${ctaClass}`}>
            Terminal'e Giriş Yap
          </SiteLink>
        </div>
      )}
    </header>
  );
}

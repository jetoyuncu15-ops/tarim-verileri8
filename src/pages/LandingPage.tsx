import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PriceTicker } from '@/components/landing/PriceTicker';
import { HeroSection } from '@/components/landing/HeroSection';
import { FoodeconSection } from '@/components/landing/FoodeconSection';
import { PlatformsSection } from '@/components/landing/PlatformsSection';
import { LandingFooter } from '@/components/landing/LandingFooter';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-dark text-brand-subtle antialiased">
      <LandingNavbar />
      <main>
        <HeroSection />
        <PriceTicker />
        <FoodeconSection />
        <PlatformsSection />
      </main>
      <LandingFooter />
    </div>
  );
}

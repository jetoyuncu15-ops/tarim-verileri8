import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface SiteLinkProps {
  href: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}

export function SiteLink({ href, className, onClick, children }: SiteLinkProps) {
  if (href.startsWith('/')) {
    return (
      <Link to={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-[0_0_18px_rgba(212,175,90,0.35)]">
        <img src="/image%20copy%206.png" alt="TarımFinans logosu" className="h-full w-full object-contain" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Tarım<span className="text-brand-gold">Finans</span>
      </span>
    </span>
  );
}

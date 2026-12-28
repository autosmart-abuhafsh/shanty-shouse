import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Accommodation', href: '#accommodation' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Location', href: '#location' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#151515]/95 backdrop-blur-md border-b border-white/10'
            : 'bg-gradient-to-b from-[#151515]/75 via-[#151515]/30 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1380px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#home"
            className="font-serif-display text-lg font-medium tracking-[0.14em] text-white uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 sm:text-xl"
          >
            {SITE_CONFIG.brandName}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 xl:flex 2xl:gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[13px] font-medium tracking-[0.06em] text-white/85 whitespace-nowrap shrink-0 transition-colors hover:text-[#B99A68] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#B99A68] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#reservation"
              className="hidden rounded-[2px] border border-[#B99A68] bg-[#B99A68] px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#151515] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#d0b589] hover:border-[#d0b589] sm:inline-flex"
            >
              Reserve Now
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] text-white transition-colors hover:bg-white/10 xl:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 xl:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-[#151515]/75 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
        <nav
          aria-label="Mobile navigation"
          className={`absolute inset-y-0 right-0 flex w-full max-w-xs flex-col justify-between bg-[#151515] p-8 text-white transition-transform duration-300 ease-out border-l border-white/10 ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <span className="font-serif-display text-lg tracking-[0.14em] uppercase">
              {SITE_CONFIG.brandName}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center text-white/80 transition-colors hover:text-[#B99A68]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex flex-col gap-1 py-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-serif-display border-b border-white/5 py-3 text-2xl tracking-wide text-white/90 transition-colors hover:text-[#B99A68]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="space-y-4 border-t border-white/10 pt-6">
            <a
              href="#reservation"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-[2px] bg-[#B99A68] px-6 py-3.5 text-xs font-semibold tracking-[0.15em] text-[#151515] uppercase transition-colors hover:bg-[#d0b589]"
            >
              Reserve Now
            </a>
            <p className="text-center text-xs tracking-wide text-white/55">
              {SITE_CONFIG.locationShort}
            </p>
          </div>
        </nav>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { Globe, Lock, Menu, Moon, Sun, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const { siteConfig, openAdminModal, adminSession } = useSiteData();

  const navLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.experience, href: '#experience' },
    { label: t.nav.accommodation, href: '#accommodation' },
    { label: t.nav.facilities, href: '#facilities' },
    { label: t.nav.gallery, href: '#gallery' },
    { label: t.nav.location, href: '#location' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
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
            : 'bg-gradient-to-b from-[#151515]/80 via-[#151515]/35 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          {/* Zone 1: Brand crest + single-line wordmark */}
          <a
            href="#home"
            aria-label={siteConfig.brandName}
            className="shrink-0 transition-opacity hover:opacity-85"
          >
            <BrandLogo
              size={30}
              showWordmark
              wordmarkClassName="text-base sm:text-lg text-white"
            />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 xl:flex 2xl:gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[12.5px] font-medium tracking-[0.06em] text-white/85 whitespace-nowrap shrink-0 transition-colors hover:text-[#B99A68] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#B99A68] after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Compact controls + Primary CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language between English and Indonesian"
              className="inline-flex h-9 items-center gap-1 rounded-[2px] px-2.5 text-[11px] font-semibold tracking-[0.1em] text-white/85 uppercase transition-colors hover:bg-white/10 hover:text-[#B99A68]"
            >
              <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{lang === 'en' ? 'EN' : 'ID'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-white/85 transition-colors hover:bg-white/10 hover:text-[#B99A68]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={openAdminModal}
              aria-label={t.nav.admin}
              title={t.nav.admin}
              className={`hidden h-9 w-9 items-center justify-center rounded-[2px] transition-colors hover:bg-white/10 sm:inline-flex ${
                adminSession.authenticated
                  ? 'text-[#B99A68]'
                  : 'text-white/80 hover:text-[#B99A68]'
              }`}
            >
              <Lock className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <a
              href="#reservation"
              className="ml-1 hidden rounded-[2px] border border-[#B99A68] bg-[#B99A68] px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-[#151515] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#d0b589] hover:border-[#d0b589] md:inline-flex"
            >
              {t.nav.reserveNow}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.openMenu}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] text-white transition-colors hover:bg-white/10 xl:hidden"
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
          className={`absolute inset-y-0 right-0 flex w-full max-w-xs flex-col justify-between bg-[#151515] p-7 text-white transition-transform duration-300 ease-out border-l border-white/10 ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <BrandLogo size={26} showWordmark wordmarkClassName="text-base text-white" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={t.nav.closeMenu}
              className="inline-flex h-10 w-10 items-center justify-center text-white/80 transition-colors hover:text-[#B99A68]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex flex-col gap-1 py-6 overflow-y-auto">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-serif-display border-b border-white/5 py-2.5 text-2xl tracking-wide text-white/90 transition-colors hover:text-[#B99A68]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/20 py-2.5 text-xs font-medium uppercase text-white/85"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/20 py-2.5 text-xs font-medium uppercase text-white/85"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'en' ? 'Bahasa' : 'English'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAdminModal();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-[2px] border border-white/25 py-2.5 text-xs font-medium tracking-[0.12em] text-white/90 uppercase"
            >
              <Lock className="h-3.5 w-3.5 text-[#B99A68]" />
              <span>{t.nav.admin}</span>
            </button>
            <a
              href="#reservation"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-[2px] bg-[#B99A68] px-6 py-3.5 text-xs font-semibold tracking-[0.15em] text-[#151515] uppercase transition-colors hover:bg-[#d0b589]"
            >
              {t.nav.reserveNow}
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}

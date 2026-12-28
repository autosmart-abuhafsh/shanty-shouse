import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { wrapIndex } from '../utils/gallery';
import { SafeImage } from './SafeImage';

export function HeroSection() {
  const { lang, t } = useLanguage();
  const { content, gallery, siteConfig } = useSiteData();
  const [activeIndex, setActiveIndex] = useState(0);
  const [parallaxY, setParallaxY] = useState(0);

  const heroPhotos = useMemo(() => {
    const preferred = gallery.filter((p) =>
      ['terrace-blue-hour', 'facade-night', 'porch-lantern-lights'].includes(p.id)
    );
    return preferred.length > 0 ? preferred : gallery.slice(0, 3);
  }, [gallery]);

  useEffect(() => {
    if (heroPhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => wrapIndex(prev + 1, heroPhotos.length));
    }, 6500);
    return () => window.clearInterval(timer);
  }, [heroPhotos.length]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => setParallaxY(Math.min(window.scrollY, 900) * 0.16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const safeIndex = wrapIndex(activeIndex, heroPhotos.length);
  const currentSlide = heroPhotos[safeIndex];
  const headline = lang === 'id' ? content.heroHeadlineId : content.heroHeadlineEn;
  const subheadline = lang === 'id' ? content.heroSubheadlineId : content.heroSubheadlineEn;

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#151515] text-white"
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
      >
        {heroPhotos.map((photo, index) => (
          <div
            key={photo.id}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              index === safeIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <SafeImage
              src={photo.src}
              alt={photo.alt}
              loading={index === 0 ? 'eager' : 'lazy'}
              darkSurface
              className="h-full w-full object-cover object-center"
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151515]/92 via-[#151515]/50 to-[#151515]/40" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#151515]/60 via-transparent to-[#151515]/25" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pt-32 pb-28 sm:px-8 sm:pb-24 lg:px-12 lg:pb-28">
        <div className="max-w-3xl">
          <div className="animate-hero-in mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium tracking-[0.22em] text-[#d0b589] uppercase sm:text-xs">
            <span>{siteConfig.categoryLabel}</span>
            <span aria-hidden="true" className="hidden text-white/40 sm:inline">
              ·
            </span>
            <span>{siteConfig.locationShort}</span>
          </div>

          <h1 className="animate-hero-in-delay-1 headline-balance font-serif-display text-[clamp(2.35rem,5.2vw,4.75rem)] font-medium leading-[1.06] tracking-[-0.01em] text-white">
            {headline}
          </h1>

          <p className="animate-hero-in-delay-2 mt-6 max-w-xl text-base leading-relaxed text-[#F3EFE7]/86 sm:text-lg">
            {subheadline}
          </p>

          <div className="animate-hero-in-delay-2 mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#reservation"
              className="inline-flex items-center justify-center rounded-[2px] border border-[#B99A68] bg-[#B99A68] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#151515] uppercase whitespace-nowrap transition-colors duration-200 hover:bg-[#d0b589] hover:border-[#d0b589]"
            >
              {t.hero.ctaReserve}
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center justify-center rounded-[2px] border border-white/40 bg-[#151515]/25 px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase whitespace-nowrap backdrop-blur-[2px] transition-colors duration-200 hover:border-[#B99A68] hover:text-[#d0b589]"
            >
              {t.hero.ctaExplore}
            </a>
          </div>
        </div>

        <div className="mt-14 flex items-end justify-between gap-6 border-t border-white/15 pt-6 sm:mt-16">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => wrapIndex(prev - 1, heroPhotos.length))}
                aria-label="Previous hero photograph"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/25 text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#B99A68]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => wrapIndex(prev + 1, heroPhotos.length))}
                aria-label="Next hero photograph"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/25 text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#B99A68]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            {currentSlide && (
              <div className="hidden sm:block">
                <p className="text-xs font-medium tracking-[0.06em] text-white/90">
                  {currentSlide.title}
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums tracking-[0.14em] text-white/55">
                  0{safeIndex + 1} / 0{heroPhotos.length}
                </p>
              </div>
            )}
          </div>

          <a
            href="#about"
            aria-label={t.hero.scrollHint}
            className="group inline-flex items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-white/75 uppercase transition-colors hover:text-[#B99A68]"
          >
            <span className="hidden sm:inline">{t.hero.scrollHint}</span>
            <span className="animate-scroll-hint inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 group-hover:border-[#B99A68]">
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

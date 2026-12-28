import { useEffect, useState } from 'react';
import { ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { HERO_PHOTOS } from '../data/galleryData';
import { wrapIndex } from '../utils/gallery';
import { SafeImage } from './SafeImage';

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => wrapIndex(prev + 1, HERO_PHOTOS.length));
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => {
      const y = Math.min(window.scrollY, 900);
      setParallaxY(y * 0.16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentSlide = HERO_PHOTOS[activeIndex];

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#151515] text-white"
    >
      {/* Crossfading background photography with subtle scroll parallax */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
      >
        {HERO_PHOTOS.map((photo, index) => (
          <div
            key={photo.id}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              index === activeIndex ? 'opacity-100' : 'opacity-0'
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

      {/* Measured contrast scrims for crisp readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151515]/92 via-[#151515]/48 to-[#151515]/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#151515]/60 via-transparent to-[#151515]/25" />

      {/* Main Hero Copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pt-32 pb-20 sm:px-8 sm:pb-24 lg:px-12 lg:pb-28">
        <div className="max-w-3xl">
          <div className="animate-hero-in mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium tracking-[0.22em] text-[#d0b589] uppercase sm:text-xs">
            <span>{SITE_CONFIG.categoryLabel}</span>
            <span aria-hidden="true" className="text-white/40">
              ·
            </span>
            <span>{SITE_CONFIG.locationShort}</span>
          </div>

          <h1 className="animate-hero-in-delay-1 headline-balance font-serif-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-medium leading-[1.06] tracking-[-0.01em] text-white">
            Experience The Beauty of Batu, Beyond Expectations.
          </h1>

          <p className="animate-hero-in-delay-2 mt-6 max-w-xl text-base leading-relaxed text-[#F3EFE7]/85 sm:text-lg">
            An intimate private retreat where nature, comfort, and unforgettable moments come
            together.
          </p>

          <div className="animate-hero-in-delay-2 mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#reservation"
              className="inline-flex items-center justify-center rounded-[2px] border border-[#B99A68] bg-[#B99A68] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#151515] uppercase whitespace-nowrap transition-colors duration-200 hover:bg-[#d0b589] hover:border-[#d0b589]"
            >
              Reserve Your Stay
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center justify-center rounded-[2px] border border-white/40 bg-[#151515]/25 px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase whitespace-nowrap backdrop-blur-[2px] transition-colors duration-200 hover:border-[#B99A68] hover:text-[#d0b589]"
            >
              Explore The Villa
            </a>
          </div>
        </div>

        {/* Bottom bar: slide indicator & scroll cue */}
        <div className="mt-14 flex items-end justify-between gap-6 border-t border-white/15 pt-6 sm:mt-16">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => wrapIndex(prev - 1, HERO_PHOTOS.length))}
                aria-label="Previous hero photograph"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/25 text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#B99A68]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => wrapIndex(prev + 1, HERO_PHOTOS.length))}
                aria-label="Next hero photograph"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/25 text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#B99A68]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium tracking-[0.06em] text-white/90">
                {currentSlide.title}
              </p>
              <p className="mt-0.5 text-[11px] tabular-nums tracking-[0.14em] text-white/55">
                0{activeIndex + 1} / 0{HERO_PHOTOS.length}
              </p>
            </div>
          </div>

          <a
            href="#about"
            aria-label="Scroll down to discover Shanty's House"
            className="group inline-flex items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-white/75 uppercase transition-colors hover:text-[#B99A68]"
          >
            <span className="hidden sm:inline">Scroll to Discover</span>
            <span className="animate-scroll-hint inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 group-hover:border-[#B99A68]">
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

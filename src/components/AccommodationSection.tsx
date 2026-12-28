import { useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { VillaPhoto } from '../data/galleryData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface AccommodationSectionProps {
  onOpenCollection: (photos: VillaPhoto[], index: number) => void;
}

export function AccommodationSection({ onOpenCollection }: AccommodationSectionProps) {
  const { t } = useLanguage();
  const { gallery, siteConfig } = useSiteData();
  const scrollTrackRef = useRef<HTMLDivElement>(null);

  const previewPhotos = useMemo(() => {
    const slotted = gallery.filter((p) => p.accommodationSlot);
    return slotted.length > 0 ? slotted : gallery;
  }, [gallery]);

  const scrollByCard = (direction: 'prev' | 'next') => {
    const el = scrollTrackRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const { accommodation } = siteConfig;

  return (
    <section
      id="accommodation"
      className="scroll-mt-12 bg-[#FFFFFF] py-20 text-[#151515] transition-colors duration-300 dark:bg-[#191919] dark:text-[#F3EFE7] sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 border-b border-[#151515]/10 pb-12 dark:border-white/10 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase dark:text-[#B99A68]">
              {t.accommodation.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515] dark:text-white">
              {t.accommodation.title}
            </h2>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#151515]/75 dark:text-[#F3EFE7]/76">
              {t.accommodation.desc}
            </p>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
              <div className="border-t border-[#B99A68] pt-3">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase dark:text-white/55">
                  {t.accommodation.propertyType}
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515] dark:text-white">
                  {accommodation.propertyType}
                </p>
              </div>
              <div className="border-t border-[#B99A68] pt-3">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase dark:text-white/55">
                  {t.accommodation.bedrooms}
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515] tabular-nums dark:text-white">
                  {accommodation.bedrooms} {t.accommodation.roomsUnit}
                </p>
              </div>
              <div className="col-span-2 border-t border-[#B99A68] pt-3 sm:col-span-1">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase dark:text-white/55">
                  {t.accommodation.refArea}
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515] tabular-nums dark:text-white">
                  {accommodation.referenceAreaSqm}
                </p>
              </div>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-[#151515]/55 dark:text-white/50">
              {accommodation.areaNote} {accommodation.bedConfigurationNote}
            </p>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.06em] text-[#151515]/70 dark:text-[#F3EFE7]/72">
            {accommodation.spaces.map((space, idx) => (
              <span key={space} className="inline-flex items-center gap-3">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#B99A68]">
                    ·
                  </span>
                )}
                <span>{space}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="mr-2 hidden text-[11px] tracking-[0.14em] text-[#151515]/50 uppercase dark:text-white/50 md:inline">
              {t.accommodation.slideHint}
            </span>
            <button
              type="button"
              onClick={() => scrollByCard('prev')}
              aria-label="Slide accommodation spaces left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#151515]/20 text-[#151515] transition-colors hover:border-[#B99A68] hover:text-[#34483D] dark:border-white/25 dark:text-[#F3EFE7] dark:hover:border-[#B99A68] dark:hover:text-[#d0b589]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('next')}
              aria-label="Slide accommodation spaces right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#151515]/20 text-[#151515] transition-colors hover:border-[#B99A68] hover:text-[#34483D] dark:border-white/25 dark:text-[#F3EFE7] dark:hover:border-[#B99A68] dark:hover:text-[#d0b589]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div
          ref={scrollTrackRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 no-scrollbar"
        >
          {previewPhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onOpenCollection(previewPhotos, index)}
              aria-label={`Preview ${photo.accommodationSlot ?? photo.title} fullscreen`}
              className="group relative flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden text-left sm:w-[44vw] lg:w-[30vw] xl:w-[380px]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#ebe5d9] dark:bg-[#222222]">
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  darkSurface
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#151515]/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
                </div>
              </div>
              <div className="pt-4">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#34483D] uppercase dark:text-[#B99A68]">
                  {photo.accommodationSlot ?? t.gallery.categories[photo.primaryType]}
                </p>
                <h3 className="font-serif-display mt-1 text-2xl font-medium text-[#151515] transition-colors group-hover:text-[#34483D] dark:text-white dark:group-hover:text-[#d0b589]">
                  {photo.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#151515]/65 dark:text-[#F3EFE7]/68">
                  {photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

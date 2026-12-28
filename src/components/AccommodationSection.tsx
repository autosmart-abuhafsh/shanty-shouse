import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { ACCOMMODATION_PREVIEW_PHOTOS, type VillaPhoto } from '../data/galleryData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface AccommodationSectionProps {
  onOpenCollection: (photos: VillaPhoto[], index: number) => void;
}

export function AccommodationSection({ onOpenCollection }: AccommodationSectionProps) {
  const scrollTrackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: 'prev' | 'next') => {
    const el = scrollTrackRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const { accommodation } = SITE_CONFIG;

  return (
    <section id="accommodation" className="bg-[#FFFFFF] py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Header & Verified Specifications */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#151515]/10 pb-12 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase">
              Villa Accommodation
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515]">
              Your Private Space of Comfort.
            </h2>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#151515]/75">
              Reserved exclusively for your group, Shanty&apos;s House brings together quiet bedrooms,
              generous shared living areas, a traditional wooden kitchen, and open terraces framed
              by nature.
            </p>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
              <div className="border-t border-[#B99A68] pt-3">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase">
                  Property Type
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515]">
                  {accommodation.propertyType}
                </p>
              </div>
              <div className="border-t border-[#B99A68] pt-3">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase">
                  Bedrooms
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515] tabular-nums">
                  {accommodation.bedrooms} Rooms
                </p>
              </div>
              <div className="col-span-2 border-t border-[#B99A68] pt-3 sm:col-span-1">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#151515]/55 uppercase">
                  Ref. Area
                </p>
                <p className="font-serif-display mt-1.5 text-2xl font-medium text-[#151515] tabular-nums">
                  {accommodation.referenceAreaSqm}
                </p>
              </div>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-[#151515]/55">
              {accommodation.areaNote} {accommodation.bedConfigurationNote}
            </p>
          </Reveal>
        </div>

        {/* Shared Spaces list + Carousel Controls */}
        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.06em] text-[#151515]/70">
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
            <span className="mr-2 hidden text-[11px] tracking-[0.14em] text-[#151515]/50 uppercase md:inline">
              Slide to preview
            </span>
            <button
              type="button"
              onClick={() => scrollByCard('prev')}
              aria-label="Slide accommodation spaces left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#151515]/20 text-[#151515] transition-colors hover:border-[#B99A68] hover:text-[#34483D]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('next')}
              aria-label="Slide accommodation spaces right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#151515]/20 text-[#151515] transition-colors hover:border-[#B99A68] hover:text-[#34483D]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Horizontal Swipeable Room Preview Strip */}
        <div
          ref={scrollTrackRef}
          className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 no-scrollbar"
        >
          {ACCOMMODATION_PREVIEW_PHOTOS.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onOpenCollection(ACCOMMODATION_PREVIEW_PHOTOS, index)}
              aria-label={`Preview ${photo.accommodationSlot ?? photo.title} fullscreen`}
              className="group relative flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden text-left sm:w-[44vw] lg:w-[30vw] xl:w-[380px]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#ebe5d9]">
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#151515]/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" strokeWidth={1.5} />
                </div>
              </div>
              <div className="pt-4">
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#34483D] uppercase">
                  {photo.accommodationSlot}
                </p>
                <h3 className="font-serif-display mt-1 text-2xl font-medium text-[#151515] transition-colors group-hover:text-[#34483D]">
                  {photo.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#151515]/65">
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

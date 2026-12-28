import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { VillaPhoto } from '../data/galleryData';
import { resolveSwipeDirection, wrapIndex } from '../utils/gallery';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface NightViewSectionProps {
  onOpenCollection: (photos: VillaPhoto[], index: number) => void;
}

export function NightViewSection({ onOpenCollection }: NightViewSectionProps) {
  const { lang, t } = useLanguage();
  const { content, gallery } = useSiteData();

  const nightPhotos = useMemo(() => {
    const filtered = gallery.filter((p) => p.featuredNight || p.categories.includes('Night View'));
    return filtered.length > 0 ? filtered : gallery;
  }, [gallery]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const movedDuringDrag = useRef(false);

  const safeIndex = wrapIndex(activeIndex, nightPhotos.length);
  const activePhoto = nightPhotos[safeIndex];
  const quote = lang === 'id' ? content.nightQuoteId : content.nightQuoteEn;

  const goPrev = () => setActiveIndex((prev) => wrapIndex(prev - 1, nightPhotos.length));
  const goNext = () => setActiveIndex((prev) => wrapIndex(prev + 1, nightPhotos.length));

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    movedDuringDrag.current = false;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 8) movedDuringDrag.current = true;
    setDragOffset(dx * 0.25);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    const dir = resolveSwipeDirection(dx, 45);
    if (dir === 'next') goNext();
    if (dir === 'prev') goPrev();
    pointerStartX.current = null;
    setDragOffset(0);
  };

  if (!activePhoto) return null;

  return (
    <section id="experience" className="scroll-mt-12 bg-[#151515] py-20 text-white sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <Reveal className="mb-8 flex flex-col justify-between gap-5 border-b border-white/10 pb-7 lg:mb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.22em] text-[#B99A68] uppercase">
              {t.night.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-3 text-[clamp(2.15rem,4vw,3.6rem)] font-medium leading-[1.06] text-white">
              {t.night.title}
            </h2>
          </div>

          <div className="max-w-sm lg:text-right">
            <p className="headline-balance text-sm leading-relaxed text-[#F3EFE7]/82 sm:text-base">
              {t.night.subtitle}
            </p>
            <p className="headline-balance mt-1.5 text-xs text-white/55">{t.night.hint}</p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="relative overflow-hidden rounded-[2px] bg-[#0e0e0e]">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={() => {
                pointerStartX.current = null;
                setDragOffset(0);
              }}
              className="relative aspect-[4/3] w-full cursor-grab select-none overflow-hidden touch-pan-y active:cursor-grabbing sm:aspect-[16/9] lg:aspect-auto lg:h-[54vh] lg:min-h-[420px] lg:max-h-[540px]"
            >
              <div
                className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  transform: `translate3d(calc(-${safeIndex * 100}% + ${dragOffset}px), 0, 0)`,
                }}
              >
                {nightPhotos.map((photo, idx) => (
                  <div key={photo.id} className="relative h-full w-full shrink-0">
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      darkSurface
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                ))}
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#151515]/90 via-[#151515]/35 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-8 lg:p-10">
                <div className="max-w-xl">
                  <p className="text-[11px] font-medium tracking-[0.18em] text-[#d0b589] uppercase tabular-nums">
                    0{safeIndex + 1} / 0{nightPhotos.length} · {t.gallery.categories[activePhoto.primaryType]}
                  </p>
                  <h3 className="font-serif-display mt-1.5 text-2xl font-medium text-white sm:text-3xl">
                    {activePhoto.title}
                  </h3>
                  <p className="mt-1.5 hidden text-sm leading-relaxed text-[#F3EFE7]/82 sm:block">
                    {activePhoto.caption}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!movedDuringDrag.current) {
                        onOpenCollection(nightPhotos, safeIndex);
                      }
                    }}
                    aria-label={`View ${activePhoto.title} fullscreen`}
                    className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-white/30 bg-[#151515]/55 px-4 text-xs font-medium tracking-[0.12em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{t.night.fullView}</span>
                  </button>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous night photograph"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/30 bg-[#151515]/55 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next night photograph"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/30 bg-[#151515]/55 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {nightPhotos.map((photo, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show night photo: ${photo.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`group relative h-20 w-32 shrink-0 overflow-hidden rounded-[2px] transition-all duration-200 sm:h-24 sm:w-40 ${
                    isActive ? 'ring-2 ring-[#B99A68] opacity-100' : 'opacity-55 hover:opacity-90'
                  }`}
                >
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    darkSurface
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delayMs={120} className="mt-14 grid grid-cols-1 gap-8 border-t border-white/10 pt-10 lg:grid-cols-12 lg:items-center">
          <p className="font-serif-display text-2xl italic leading-snug text-[#F3EFE7]/92 lg:col-span-8 lg:text-3xl">
            &ldquo;{quote}&rdquo;
          </p>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <a
              href="#reservation"
              className="inline-flex items-center justify-center rounded-[2px] border border-[#B99A68] px-7 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#d0b589] uppercase transition-colors hover:bg-[#B99A68] hover:text-[#151515]"
            >
              {t.night.cta}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

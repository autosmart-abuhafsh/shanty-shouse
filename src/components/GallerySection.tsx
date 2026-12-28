import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Expand, Grid2X2, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type VillaPhoto,
} from '../data/galleryData';
import {
  countPhotosByCategory,
  filterPhotosByCategory,
  resolveSwipeDirection,
  wrapIndex,
} from '../utils/gallery';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  onOpenCollection: (photos: VillaPhoto[], index: number) => void;
}

export function GallerySection({ onOpenCollection }: GallerySectionProps) {
  const { t } = useLanguage();
  const { gallery } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All Photos');
  const [viewMode, setViewMode] = useState<'grid' | 'slider'>('grid');
  const [slideIndex, setSlideIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);

  const pointerStartX = useRef<number | null>(null);
  const movedDuringDrag = useRef(false);

  const categoryCounts = useMemo(
    () => countPhotosByCategory(gallery, GALLERY_CATEGORIES),
    [gallery]
  );

  const filteredPhotos = useMemo(
    () => filterPhotosByCategory(gallery, selectedCategory),
    [gallery, selectedCategory]
  );

  const handleSelectCategory = (category: GalleryCategory) => {
    setSelectedCategory(category);
    setSlideIndex(0);
  };

  const safeSlideIndex = wrapIndex(slideIndex, filteredPhotos.length);
  const activeSlidePhoto = filteredPhotos[safeSlideIndex];

  const goPrev = () => setSlideIndex((prev) => wrapIndex(prev - 1, filteredPhotos.length));
  const goNext = () => setSlideIndex((prev) => wrapIndex(prev + 1, filteredPhotos.length));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
    movedDuringDrag.current = false;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    if (Math.abs(dx) > 8) movedDuringDrag.current = true;
    setDragOffset(dx * 0.25);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    const dir = resolveSwipeDirection(dx, 45);
    if (dir === 'next') goNext();
    if (dir === 'prev') goPrev();
    pointerStartX.current = null;
    setDragOffset(0);
  };

  return (
    <section
      id="gallery"
      className="scroll-mt-12 bg-[#FFFFFF] py-20 text-[#151515] transition-colors duration-300 dark:bg-[#191919] dark:text-[#F3EFE7] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase dark:text-[#B99A68]">
              {t.gallery.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515] dark:text-white">
              {t.gallery.title}
            </h2>
            <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-[#151515]/70 dark:text-[#F3EFE7]/72 sm:text-base">
              {t.gallery.desc}
            </p>
          </div>

          <div
            role="group"
            aria-label="Gallery display mode"
            className="inline-flex w-fit items-center gap-1 rounded-[2px] border border-[#151515]/15 bg-[#F3EFE7]/70 p-1 dark:border-white/15 dark:bg-[#111111]"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 text-xs font-medium tracking-[0.08em] uppercase whitespace-nowrap transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#151515] text-white dark:bg-[#B99A68] dark:text-[#151515]'
                  : 'text-[#151515]/70 hover:text-[#151515] dark:text-white/70 dark:hover:text-white'
              }`}
            >
              <Grid2X2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.gallery.gridBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('slider')}
              aria-pressed={viewMode === 'slider'}
              className={`inline-flex items-center gap-2 rounded-[2px] px-3.5 py-2 text-xs font-medium tracking-[0.08em] uppercase whitespace-nowrap transition-colors ${
                viewMode === 'slider'
                  ? 'bg-[#151515] text-white dark:bg-[#B99A68] dark:text-[#151515]'
                  : 'text-[#151515]/70 hover:text-[#151515] dark:text-white/70 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.gallery.sliderBtn}</span>
            </button>
          </div>
        </Reveal>

        <div
          role="tablist"
          aria-label="Filter gallery photos by type"
          className="mt-10 flex gap-2 overflow-x-auto border-b border-[#151515]/12 pb-3 no-scrollbar dark:border-white/12"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(category)}
                className={`relative px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#151515] dark:text-white'
                    : 'text-[#151515]/55 hover:text-[#151515] dark:text-white/55 dark:hover:text-white'
                }`}
              >
                <span>{t.gallery.categories[category]}</span>
                <span className="ml-1.5 text-[11px] tabular-nums text-[#B99A68]">
                  {categoryCounts[category]}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#B99A68]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {viewMode === 'slider' && activeSlidePhoto ? (
          <div className="mt-10">
            <div className="relative overflow-hidden rounded-[2px] bg-[#151515]">
              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                onPointerLeave={() => {
                  pointerStartX.current = null;
                  setDragOffset(0);
                }}
                className="relative aspect-[4/3] w-full cursor-grab select-none overflow-hidden touch-pan-y active:cursor-grabbing sm:aspect-[16/10] lg:aspect-[16/9]"
              >
                <div
                  className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transform: `translate3d(calc(-${safeSlideIndex * 100}% + ${dragOffset}px), 0, 0)`,
                  }}
                >
                  {filteredPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="flex h-full w-full shrink-0 items-center justify-center bg-[#151515]"
                    >
                      <SafeImage
                        src={photo.src}
                        alt={photo.alt}
                        darkSurface
                        className="h-full w-full object-contain sm:object-cover"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous gallery photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#151515]/55 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589] sm:left-5"
                >
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next gallery photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#151515]/55 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589] sm:right-5"
                >
                  <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                </button>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#151515]/90 via-[#151515]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-8">
                  <div className="max-w-xl text-white">
                    <p className="text-[11px] font-medium tracking-[0.16em] text-[#d0b589] uppercase tabular-nums">
                      {safeSlideIndex + 1} / {filteredPhotos.length} ·{' '}
                      {t.gallery.categories[activeSlidePhoto.primaryType]}
                    </p>
                    <h3 className="font-serif-display mt-1 text-2xl font-medium sm:text-3xl">
                      {activeSlidePhoto.title}
                    </h3>
                    <p className="mt-1 hidden text-sm text-white/80 sm:block">
                      {activeSlidePhoto.caption}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!movedDuringDrag.current) {
                        onOpenCollection(filteredPhotos, safeSlideIndex);
                      }
                    }}
                    aria-label={`Open full-screen view for ${activeSlidePhoto.title}`}
                    className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/30 bg-[#151515]/60 px-4 text-xs font-medium tracking-[0.12em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589] shrink-0"
                  >
                    <Expand className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span className="hidden sm:inline">{t.gallery.viewFull}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {filteredPhotos.map((photo, idx) => {
                const isActive = idx === safeSlideIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Jump to ${photo.title}`}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[2px] transition-all sm:h-20 sm:w-28 ${
                      isActive ? 'ring-2 ring-[#B99A68] opacity-100' : 'opacity-50 hover:opacity-85'
                    }`}
                  >
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {filteredPhotos.map((photo, idx) => (
              <div key={photo.id} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => onOpenCollection(filteredPhotos, idx)}
                  aria-label={`Open full preview: ${photo.title} (${photo.primaryType})`}
                  className="group relative block w-full overflow-hidden rounded-[2px] bg-[#ebe5d9] text-left focus-visible:outline-offset-4 dark:bg-[#222222]"
                >
                  <div
                    className={`relative w-full overflow-hidden ${
                      photo.orientation === 'portrait'
                        ? 'aspect-[3/4]'
                        : idx % 3 === 0
                        ? 'aspect-[4/3]'
                        : 'aspect-[16/11]'
                    }`}
                  >
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      darkSurface
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151515]/80 via-[#151515]/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    <div className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[2px] bg-[#151515]/60 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <Expand className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <p className="text-[10px] font-medium tracking-[0.16em] text-[#d0b589] uppercase">
                        {t.gallery.categories[photo.primaryType]}
                      </p>
                      <p className="font-serif-display mt-0.5 text-xl font-medium">{photo.title}</p>
                    </div>
                  </div>
                </button>
                <div className="flex items-baseline justify-between gap-4 pt-2.5">
                  <p className="font-serif-display text-lg font-medium text-[#151515] dark:text-[#F3EFE7]">
                    {photo.title}
                  </p>
                  <span className="text-[11px] tracking-[0.1em] text-[#151515]/55 uppercase shrink-0 dark:text-white/50">
                    {t.gallery.categories[photo.primaryType]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { VillaPhoto } from '../data/galleryData';
import { resolveSwipeDirection, wrapIndex } from '../utils/gallery';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  photos: VillaPhoto[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export function LightboxModal({
  photos,
  currentIndex,
  isOpen,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const safeIndex = wrapIndex(currentIndex, photos.length);
  const activePhoto = photos[safeIndex];

  useEffect(() => {
    setZoomed(false);
  }, [safeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex(wrapIndex(safeIndex + 1, photos.length));
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex(wrapIndex(safeIndex - 1, photos.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, onChangeIndex, safeIndex, photos.length]);

  if (!isOpen || !activePhoto) return null;

  const goPrev = () => onChangeIndex(wrapIndex(safeIndex - 1, photos.length));
  const goNext = () => onChangeIndex(wrapIndex(safeIndex + 1, photos.length));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoomed) return;
    pointerStartX.current = e.clientX;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (zoomed || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    setDragOffset(dx * 0.3);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (zoomed || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    const dir = resolveSwipeDirection(dx, 45);
    if (dir === 'next') goNext();
    if (dir === 'prev') goPrev();
    pointerStartX.current = null;
    setDragOffset(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen photo viewer: ${activePhoto.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#0f0f0f]/97 text-white backdrop-blur-md"
    >
      {/* Top Toolbar */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 sm:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-medium tracking-[0.16em] text-[#d0b589] uppercase tabular-nums shrink-0">
            {safeIndex + 1} / {photos.length}
          </span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="truncate text-xs tracking-[0.08em] text-white/75 uppercase">
            {activePhoto.primaryType}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? 'Zoom out to fit screen' : 'Zoom in for closer detail'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
          >
            {zoomed ? (
              <ZoomOut className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <ZoomIn className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen gallery"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 text-white transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Main Swipeable Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={`relative flex flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-16 ${
          zoomed ? 'cursor-zoom-out overflow-auto' : 'cursor-grab touch-pan-y active:cursor-grabbing'
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !zoomed) onClose();
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
          style={{
            transform: zoomed ? 'scale(1.65)' : `translate3d(${dragOffset}px, 0, 0)`,
          }}
        >
          <SafeImage
            src={activePhoto.src}
            alt={activePhoto.alt}
            loading="eager"
            darkSurface
            className="max-h-full max-w-full select-none object-contain shadow-2xl"
          />
        </div>

        {/* Left / Right Slide Arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#151515]/70 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589] sm:left-6 sm:h-12 sm:w-12"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 bg-[#151515]/70 text-white backdrop-blur-sm transition-colors hover:border-[#B99A68] hover:text-[#d0b589] sm:right-6 sm:h-12 sm:w-12"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>

      {/* Caption & Thumbnail Strip */}
      <div className="shrink-0 border-t border-white/10 bg-[#151515]/95 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h3 className="font-serif-display text-xl font-medium text-white sm:text-2xl">
              {activePhoto.title}
            </h3>
            <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-white/70 sm:text-sm">
              {activePhoto.caption}
            </p>
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:max-w-md lg:justify-end">
              {photos.map((photo, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => onChangeIndex(idx)}
                    aria-label={`Select photo ${idx + 1}: ${photo.title}`}
                    className={`h-12 w-16 shrink-0 overflow-hidden rounded-[2px] transition-all ${
                      isActive ? 'ring-2 ring-[#B99A68] opacity-100' : 'opacity-45 hover:opacity-85'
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
          )}
        </div>
      </div>
    </div>
  );
}

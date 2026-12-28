import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileImage, FileText, X } from 'lucide-react';
import type { BookingRecord } from '../services/appsScriptClient';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  downloadVoucherJpg,
  downloadVoucherPdf,
  downloadVoucherPng,
  renderBookingVoucherCanvas,
} from '../utils/voucherRenderer';

interface BookingVoucherModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
}

export function BookingVoucherModal({ booking, onClose }: BookingVoucherModalProps) {
  const { lang, t } = useLanguage();
  const { siteConfig } = useSiteData();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const meta = useMemo(
    () => ({
      brandName: siteConfig.brandName,
      tagline: siteConfig.tagline,
      fullAddress: siteConfig.fullAddress,
      googleMapsUrl: siteConfig.googleMapsUrl,
      whatsappDisplay: siteConfig.whatsappDisplay,
    }),
    [siteConfig]
  );

  useEffect(() => {
    if (!booking) return;
    const canvas = renderBookingVoucherCanvas(booking, meta, lang);
    canvasRef.current = canvas;
    setPreviewUrl(canvas.toDataURL('image/png'));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [booking, meta, lang, onClose]);

  if (!booking) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.booking.voucherTitle}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0f0f0f]/85 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[3px] border border-[#B99A68]/40 bg-[#F3EFE7] text-[#151515] shadow-2xl dark:bg-[#1a1a1a] dark:text-[#F3EFE7]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#151515]/10 bg-[#151515] px-5 py-4 text-white">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] text-[#B99A68] uppercase">
              {booking.bookingRef}
            </p>
            <h3 className="font-serif-display text-xl font-medium sm:text-2xl">
              {t.booking.voucherTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.booking.closeVoucher}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 text-white transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Preview Stage */}
        <div className="flex-1 overflow-auto bg-[#e6dfd1] p-4 dark:bg-[#111111] sm:p-6">
          {previewUrl && (
            <img
              src={previewUrl}
              alt={`${t.booking.voucherTitle} ${booking.bookingRef}`}
              className="mx-auto w-full max-w-md rounded-[2px] shadow-xl"
            />
          )}
        </div>

        {/* Download Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 border-t border-[#151515]/12 bg-[#FFFFFF] px-5 py-4 dark:border-white/10 dark:bg-[#151515]">
          <button
            type="button"
            onClick={() => canvasRef.current && downloadVoucherPdf(canvasRef.current, booking.bookingRef)}
            className="inline-flex items-center gap-2 rounded-[2px] bg-[#B99A68] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#151515] uppercase whitespace-nowrap transition-colors hover:bg-[#d0b589]"
          >
            <FileText className="h-4 w-4" strokeWidth={1.75} />
            <span>{t.booking.downloadPdf}</span>
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && downloadVoucherPng(canvasRef.current, booking.bookingRef)}
            className="inline-flex items-center gap-2 rounded-[2px] border border-[#151515]/25 px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#151515] uppercase whitespace-nowrap transition-colors hover:border-[#B99A68] hover:text-[#34483D] dark:border-white/25 dark:text-[#F3EFE7] dark:hover:border-[#B99A68] dark:hover:text-[#d0b589]"
          >
            <FileImage className="h-4 w-4" strokeWidth={1.5} />
            <span>{t.booking.downloadPng}</span>
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && downloadVoucherJpg(canvasRef.current, booking.bookingRef)}
            className="inline-flex items-center gap-2 rounded-[2px] border border-[#151515]/25 px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#151515] uppercase whitespace-nowrap transition-colors hover:border-[#B99A68] hover:text-[#34483D] dark:border-white/25 dark:text-[#F3EFE7] dark:hover:border-[#B99A68] dark:hover:text-[#d0b589]"
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            <span>{t.booking.downloadJpg}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

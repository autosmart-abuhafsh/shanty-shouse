import { jsPDF } from 'jspdf';
import type { BookingRecord } from '../services/appsScriptClient';
import { formatReadableDate } from './booking';

export function generateBookingRef(checkInDate: string): string {
  const datePart = (checkInDate || '').replace(/-/g, '') || 'DATE';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SH-${datePart}-${rand}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export interface VoucherMeta {
  brandName: string;
  tagline: string;
  fullAddress: string;
  googleMapsUrl: string;
  whatsappDisplay?: string;
}

/**
 * Draws a luxury printable booking inquiry voucher directly onto an HTML5 Canvas
 * so PNG, JPG, and PDF exports remain crisp and immune to CSS oklch parsing issues.
 */
export function renderBookingVoucherCanvas(
  booking: BookingRecord,
  meta: VoucherMeta,
  language: 'en' | 'id'
): HTMLCanvasElement {
  const W = 1200;
  const H = 1580;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const isId = language === 'id';

  // Background (warm ivory paper)
  ctx.fillStyle = '#F3EFE7';
  ctx.fillRect(0, 0, W, H);

  // Subtle inner gold border frame
  ctx.strokeStyle = '#B99A68';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = 0.45;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.globalAlpha = 1;

  // Header Midnight Black band
  ctx.fillStyle = '#151515';
  ctx.fillRect(42, 42, W - 84, 300);

  // Draw bespoke Shanty's House architectural logo crest centered
  ctx.save();
  ctx.translate(W / 2 - 48, 86);
  ctx.scale(1.5, 1.5);
  ctx.strokeStyle = '#B99A68';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(12, 29);
  ctx.lineTo(32, 13);
  ctx.lineTo(52, 29);
  ctx.stroke();

  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(7, 31.5);
  ctx.lineTo(32, 11.5);
  ctx.lineTo(57, 31.5);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Hanging lantern diamond
  ctx.strokeStyle = '#D0B589';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(32, 13);
  ctx.lineTo(32, 23);
  ctx.stroke();
  ctx.fillStyle = '#B99A68';
  ctx.beginPath();
  ctx.moveTo(32, 23.5);
  ctx.lineTo(35, 28);
  ctx.lineTo(32, 32.5);
  ctx.lineTo(29, 28);
  ctx.closePath();
  ctx.fill();

  // Pillars + mountain ridge
  ctx.strokeStyle = '#B99A68';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(18, 29);
  ctx.lineTo(18, 46);
  ctx.moveTo(46, 29);
  ctx.lineTo(46, 46);
  ctx.stroke();

  ctx.strokeStyle = '#D0B589';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(18, 44);
  ctx.lineTo(26, 36.5);
  ctx.lineTo(33, 41.5);
  ctx.lineTo(39, 36);
  ctx.lineTo(46, 44);
  ctx.stroke();

  ctx.strokeStyle = '#B99A68';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 46.5);
  ctx.lineTo(52, 46.5);
  ctx.stroke();
  ctx.restore();

  // Brand name & tagline inside dark header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 50px Georgia, "Times New Roman", serif';
  ctx.fillText(meta.brandName.toUpperCase(), W / 2, 232);

  ctx.fillStyle = '#D0B589';
  ctx.font = '500 18px Arial, Helvetica, sans-serif';
  ctx.fillText(
    isId ? 'VILLA PRIBADI MEWAH · BUMIAJI, KOTA BATU' : 'LUXURY PRIVATE VILLA · BUMIAJI, KOTA BATU',
    W / 2,
    270
  );

  ctx.fillStyle = 'rgba(243,239,231,0.7)';
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText(meta.tagline, W / 2, 310);

  // Title & Ref Strip
  ctx.fillStyle = '#34483D';
  ctx.font = '600 18px Arial, Helvetica, sans-serif';
  ctx.fillText(
    isId ? 'RINGKASAN FORMULIR RESERVASI LANGSUNG' : 'DIRECT RESERVATION INQUIRY SUMMARY',
    W / 2,
    404
  );

  ctx.fillStyle = '#151515';
  ctx.font = '500 38px Georgia, "Times New Roman", serif';
  ctx.fillText(booking.bookingRef, W / 2, 456);

  // Status badge text (clean unboxed typographic separator)
  ctx.fillStyle = '#B99A68';
  ctx.font = '600 16px Arial, Helvetica, sans-serif';
  const statusLabel =
    booking.status === 'Confirmed'
      ? isId
        ? 'DIKONFIRMASI'
        : 'CONFIRMED'
      : booking.status === 'Cancelled'
      ? isId
        ? 'DIBATALKAN'
        : 'CANCELLED'
      : isId
      ? 'MENUNGGU KONFIRMASI VIA WHATSAPP'
      : 'AWAITING WHATSAPP CONFIRMATION';
  ctx.fillText(statusLabel, W / 2, 492);

  // Divider line
  ctx.strokeStyle = 'rgba(21,21,21,0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 526);
  ctx.lineTo(W - 110, 526);
  ctx.stroke();

  // Detail rows
  const rows: [string, string][] = [
    [isId ? 'NAMA TAMU' : 'GUEST NAME', booking.fullName],
    [isId ? 'NOMOR WHATSAPP' : 'WHATSAPP NUMBER', booking.whatsappNumber],
    [isId ? 'TANGGAL CHECK-IN' : 'CHECK-IN DATE', formatReadableDate(booking.checkInDate)],
    [isId ? 'TANGGAL CHECK-OUT' : 'CHECK-OUT DATE', formatReadableDate(booking.checkOutDate)],
    [
      isId ? 'DURASI MENGINAP' : 'LENGTH OF STAY',
      booking.nights > 0
        ? `${booking.nights} ${isId ? 'Malam' : booking.nights === 1 ? 'Night' : 'Nights'}`
        : '-',
    ],
    [
      isId ? 'JUMLAH TAMU' : 'TOTAL GUESTS',
      `${booking.guests} ${isId ? 'Orang' : 'Guests'}`,
    ],
    [
      isId ? 'TANGGAL PENGAJUAN' : 'INQUIRY CREATED',
      new Date(booking.createdAt).toLocaleString(isId ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    ],
  ];

  ctx.textAlign = 'left';
  let y = 572;
  for (const [label, value] of rows) {
    ctx.fillStyle = '#34483D';
    ctx.font = '600 15px Arial, Helvetica, sans-serif';
    ctx.fillText(label, 120, y);

    ctx.fillStyle = '#151515';
    ctx.font = '500 28px Georgia, "Times New Roman", serif';
    ctx.fillText(value, 120, y + 33);

    ctx.strokeStyle = 'rgba(21,21,21,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(120, y + 49);
    ctx.lineTo(W - 120, y + 49);
    ctx.stroke();

    y += 78;
  }

  // Notes section
  ctx.fillStyle = '#34483D';
  ctx.font = '600 15px Arial, Helvetica, sans-serif';
  ctx.fillText(isId ? 'CATATAN / PERMINTAAN KHUSUS' : 'SPECIAL REQUEST / NOTES', 120, y + 8);

  ctx.fillStyle = '#151515';
  ctx.font = '400 21px Arial, Helvetica, sans-serif';
  const noteLines = wrapCanvasText(ctx, booking.notes.trim() || '-', W - 240).slice(0, 3);
  noteLines.forEach((line, i) => {
    ctx.fillText(line, 120, y + 40 + i * 28);
  });
  const notesBottomY = y + 40 + Math.max(0, noteLines.length - 1) * 28;

  // Important notice box (dynamically positioned below notes with generous clearance)
  const boxY = Math.max(1228, notesBottomY + 42);
  ctx.fillStyle = '#EAE3D5';
  ctx.fillRect(110, boxY, W - 220, 126);
  ctx.strokeStyle = '#B99A68';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(110, boxY, W - 220, 126);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#34483D';
  ctx.font = '600 15px Arial, Helvetica, sans-serif';
  ctx.fillText(
    isId ? 'INFORMASI PENTING' : 'IMPORTANT NOTICE',
    W / 2,
    boxY + 38
  );
  ctx.fillStyle = '#151515';
  ctx.font = '400 17px Arial, Helvetica, sans-serif';
  const noticeText = isId
    ? 'Dokumen ini adalah ringkasan pengajuan reservasi langsung. Ketersediaan villa dan tarif final akan dikonfirmasi oleh pengelola melalui WhatsApp.'
    : 'This document is a direct reservation inquiry summary. Villa availability and final rates will be confirmed directly by the host via WhatsApp.';
  wrapCanvasText(ctx, noticeText, W - 290).forEach((line, idx) => {
    ctx.fillText(line, W / 2, boxY + 68 + idx * 24);
  });

  // Footer address
  ctx.fillStyle = 'rgba(21,21,21,0.68)';
  ctx.font = '400 16px Arial, Helvetica, sans-serif';
  const addrLines = wrapCanvasText(ctx, meta.fullAddress, W - 220);
  addrLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, W / 2, boxY + 178 + idx * 24);
  });

  ctx.fillStyle = '#B99A68';
  ctx.font = '500 14px Arial, Helvetica, sans-serif';
  ctx.fillText(meta.googleMapsUrl, W / 2, boxY + 230);

  return canvas;
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadVoucherPng(canvas: HTMLCanvasElement, bookingRef: string) {
  triggerDownload(canvas.toDataURL('image/png'), `${bookingRef}.png`);
}

export function downloadVoucherJpg(canvas: HTMLCanvasElement, bookingRef: string) {
  triggerDownload(canvas.toDataURL('image/jpeg', 0.94), `${bookingRef}.jpg`);
}

export function downloadVoucherPdf(canvas: HTMLCanvasElement, bookingRef: string) {
  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const ratio = canvas.height / canvas.width;
  let drawWidth = pageWidth - 16;
  let drawHeight = drawWidth * ratio;
  if (drawHeight > pageHeight - 16) {
    drawHeight = pageHeight - 16;
    drawWidth = drawHeight / ratio;
  }
  const offsetX = (pageWidth - drawWidth) / 2;
  const offsetY = (pageHeight - drawHeight) / 2;
  pdf.addImage(imgData, 'JPEG', offsetX, offsetY, drawWidth, drawHeight);
  pdf.save(`${bookingRef}.pdf`);
}

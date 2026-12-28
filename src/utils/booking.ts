import type { SiteConfig } from '../config/siteConfig';

export interface BookingFormValues {
  fullName: string;
  whatsappNumber: string;
  checkInDate: string;
  checkOutDate: string;
  guests: string;
  notes: string;
}

export type BookingFieldErrors = Partial<Record<keyof BookingFormValues, string>>;

export function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function validateBookingForm(values: BookingFormValues): BookingFieldErrors {
  const errors: BookingFieldErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const digits = sanitizePhoneDigits(values.whatsappNumber);
  if (!digits || digits.length < 8 || digits.length > 16) {
    errors.whatsappNumber = 'Please enter a valid WhatsApp number (8–16 digits).';
  }

  if (!values.checkInDate) {
    errors.checkInDate = 'Please select a check-in date.';
  }

  if (!values.checkOutDate) {
    errors.checkOutDate = 'Please select a check-out date.';
  } else if (values.checkInDate && values.checkOutDate <= values.checkInDate) {
    errors.checkOutDate = 'Check-out date must be after check-in date.';
  }

  const guestCount = Number(values.guests);
  if (!values.guests.trim() || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 40) {
    errors.guests = 'Please enter a valid number of guests (1–40).';
  }

  return errors;
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function calculateNights(checkInDate: string, checkOutDate: string): number {
  if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) return 0;
  const start = Date.parse(`${checkInDate}T00:00:00Z`);
  const end = Date.parse(`${checkOutDate}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

export function buildWhatsAppMessage(
  values: BookingFormValues,
  config: Pick<SiteConfig, 'bookingInfo'>
): string {
  const nights = calculateNights(values.checkInDate, values.checkOutDate);
  const nightSuffix = nights > 0 ? ` (${nights} malam)` : '';
  const cleanNotes = values.notes.trim() || '-';

  return [
    config.bookingInfo.greeting,
    '',
    'Saya ingin melakukan reservasi villa dengan informasi berikut:',
    '',
    `Nama: ${values.fullName.trim()}`,
    `Nomor WhatsApp: ${values.whatsappNumber.trim()}`,
    `Tanggal Check-in: ${formatReadableDate(values.checkInDate)}`,
    `Tanggal Check-out: ${formatReadableDate(values.checkOutDate)}${nightSuffix}`,
    `Jumlah Tamu: ${values.guests.trim()} orang`,
    `Catatan: ${cleanNotes}`,
    '',
    config.bookingInfo.closing,
  ].join('\n');
}

export function buildWhatsAppUrl(rawOwnerNumber: string, message: string): string | null {
  const digits = sanitizePhoneDigits(rawOwnerNumber);
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

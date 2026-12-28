import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateNights,
  validateBookingForm,
  type BookingFieldErrors,
  type BookingFormValues,
} from '../utils/booking';
import { Reveal } from './Reveal';

const INITIAL_VALUES: BookingFormValues = {
  fullName: '',
  whatsappNumber: '',
  checkInDate: '',
  checkOutDate: '',
  guests: '',
  notes: '',
};

export function BookingSection() {
  const [values, setValues] = useState<BookingFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<BookingFieldErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [whatsappHref, setWhatsappHref] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const nights = calculateNights(values.checkInDate, values.checkOutDate);

  const updateField = (field: keyof BookingFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateBookingForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmittedMessage(null);
      return;
    }

    const message = buildWhatsAppMessage(values, SITE_CONFIG);
    const url = buildWhatsAppUrl(SITE_CONFIG.whatsappNumber, message);
    setSubmittedMessage(message);
    setWhatsappHref(url);
    setCopied(false);

    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopyMessage = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const inputBaseClass =
    'w-full rounded-[2px] border bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#B99A68] focus:outline-none';

  return (
    <section id="reservation" className="bg-[#151515] py-24 text-white sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Direct Booking Intro */}
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.22em] text-[#B99A68] uppercase">
              Direct Reservation · WhatsApp
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.2rem,3.8vw,3.5rem)] font-medium leading-[1.08] text-white">
              Reserve Your Private Stay Directly.
            </h2>

            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#F3EFE7]/78">
              {SITE_CONFIG.bookingInfo.directBookingNote}
            </p>

            <div className="mt-10 space-y-5 border-t border-white/12 pt-8 text-sm text-[#F3EFE7]/75">
              <div>
                <p className="text-[11px] font-medium tracking-[0.16em] text-[#d0b589] uppercase">
                  How It Works
                </p>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed">
                  <li>1. Complete your preferred stay dates and guest count.</li>
                  <li>2. Your inquiry is formatted automatically in Indonesian.</li>
                  <li>3. Confirm availability, bed setup, and final rates directly with the host.</li>
                </ol>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-xs text-white/55">
                  {SITE_CONFIG.bookingInfo.checkInOutNote} No online payment is collected on this
                  page.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Inquiry Form */}
          <Reveal delayMs={90} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[2px] border border-white/12 bg-white/[0.03] p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Full Name */}
                <div className="sm:col-span-1">
                  <label
                    htmlFor="booking-fullName"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    Full Name *
                  </label>
                  <input
                    id="booking-fullName"
                    type="text"
                    required
                    value={values.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="e.g. Budi Santoso"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'error-fullName' : undefined}
                    className={`${inputBaseClass} ${
                      errors.fullName ? 'border-amber-400' : 'border-white/20'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="error-fullName" className="mt-1.5 text-xs text-amber-300">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* WhatsApp Number */}
                <div className="sm:col-span-1">
                  <label
                    htmlFor="booking-whatsapp"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    WhatsApp Number *
                  </label>
                  <input
                    id="booking-whatsapp"
                    type="tel"
                    required
                    value={values.whatsappNumber}
                    onChange={(e) => updateField('whatsappNumber', e.target.value)}
                    placeholder="e.g. 0812 3456 7890"
                    aria-invalid={Boolean(errors.whatsappNumber)}
                    aria-describedby={errors.whatsappNumber ? 'error-whatsapp' : undefined}
                    className={`${inputBaseClass} tabular-nums ${
                      errors.whatsappNumber ? 'border-amber-400' : 'border-white/20'
                    }`}
                  />
                  {errors.whatsappNumber && (
                    <p id="error-whatsapp" className="mt-1.5 text-xs text-amber-300">
                      {errors.whatsappNumber}
                    </p>
                  )}
                </div>

                {/* Check-in Date */}
                <div>
                  <label
                    htmlFor="booking-checkin"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    Check-in Date *
                  </label>
                  <input
                    id="booking-checkin"
                    type="date"
                    required
                    value={values.checkInDate}
                    onChange={(e) => updateField('checkInDate', e.target.value)}
                    aria-invalid={Boolean(errors.checkInDate)}
                    aria-describedby={errors.checkInDate ? 'error-checkin' : undefined}
                    className={`${inputBaseClass} tabular-nums [color-scheme:dark] ${
                      errors.checkInDate ? 'border-amber-400' : 'border-white/20'
                    }`}
                  />
                  {errors.checkInDate && (
                    <p id="error-checkin" className="mt-1.5 text-xs text-amber-300">
                      {errors.checkInDate}
                    </p>
                  )}
                </div>

                {/* Check-out Date */}
                <div>
                  <label
                    htmlFor="booking-checkout"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    Check-out Date *
                    {nights > 0 && (
                      <span className="ml-2 text-[#B99A68] tabular-nums">
                        ({nights} {nights === 1 ? 'night' : 'nights'})
                      </span>
                    )}
                  </label>
                  <input
                    id="booking-checkout"
                    type="date"
                    required
                    min={values.checkInDate || undefined}
                    value={values.checkOutDate}
                    onChange={(e) => updateField('checkOutDate', e.target.value)}
                    aria-invalid={Boolean(errors.checkOutDate)}
                    aria-describedby={errors.checkOutDate ? 'error-checkout' : undefined}
                    className={`${inputBaseClass} tabular-nums [color-scheme:dark] ${
                      errors.checkOutDate ? 'border-amber-400' : 'border-white/20'
                    }`}
                  />
                  {errors.checkOutDate && (
                    <p id="error-checkout" className="mt-1.5 text-xs text-amber-300">
                      {errors.checkOutDate}
                    </p>
                  )}
                </div>

                {/* Number of Guests */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="booking-guests"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    Number of Guests *
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    min={1}
                    max={40}
                    step={1}
                    required
                    value={values.guests}
                    onChange={(e) => updateField('guests', e.target.value)}
                    placeholder="Enter total adults and children"
                    aria-invalid={Boolean(errors.guests)}
                    aria-describedby={errors.guests ? 'error-guests' : undefined}
                    className={`${inputBaseClass} tabular-nums ${
                      errors.guests ? 'border-amber-400' : 'border-white/20'
                    }`}
                  />
                  {errors.guests && (
                    <p id="error-guests" className="mt-1.5 text-xs text-amber-300">
                      {errors.guests}
                    </p>
                  )}
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="booking-notes"
                    className="mb-2 block text-[11px] font-medium tracking-[0.14em] text-[#F3EFE7]/80 uppercase"
                  >
                    Special Request / Notes
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={values.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="Estimated arrival time, BBQ inquiry, or family arrangement notes"
                    className={`${inputBaseClass} border-white/20 resize-y`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-[2px] border border-[#B99A68] bg-[#B99A68] px-6 py-4 text-xs font-semibold tracking-[0.16em] text-[#151515] uppercase transition-colors duration-200 hover:bg-[#d0b589] hover:border-[#d0b589]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                <span>Check Availability via WhatsApp</span>
              </button>

              {/* Formatted Message Preview after Valid Submission */}
              {submittedMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-8 border-t border-[#B99A68]/40 pt-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-medium tracking-[0.14em] text-[#d0b589] uppercase">
                      Inquiry Message Ready
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 transition-colors hover:text-[#d0b589]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#B99A68]" strokeWidth={1.75} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="mt-3 whitespace-pre-wrap rounded-[2px] border border-white/10 bg-[#0d0d0d] p-4 font-sans text-xs leading-relaxed text-[#F3EFE7]/85">
                    {submittedMessage}
                  </pre>

                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-[#d0b589] uppercase hover:underline"
                    >
                      <span>Open WhatsApp Again</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-amber-200/85">
                      Owner WhatsApp number is not yet configured in{' '}
                      <code className="text-[#d0b589]">src/config/siteConfig.ts</code>. Once added,
                      this button will open WhatsApp directly with the message above.
                    </p>
                  )}
                </div>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

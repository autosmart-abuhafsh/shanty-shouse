import { ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { buildWhatsAppUrl } from '../utils/booking';

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Accommodation', href: '#accommodation' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Location', href: '#location' },
  { label: 'Reservation', href: '#reservation' },
];

export function Footer() {
  const directWa = buildWhatsAppUrl(
    SITE_CONFIG.whatsappNumber,
    SITE_CONFIG.bookingInfo.greeting
  );

  return (
    <footer className="border-t border-white/10 bg-[#0f0f0f] text-[#F3EFE7]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#home"
              className="font-serif-display text-2xl font-medium tracking-[0.14em] text-white uppercase"
            >
              {SITE_CONFIG.brandName}
            </a>
            <p className="font-serif-display mt-3 text-lg italic text-[#d0b589]">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/55">
              {SITE_CONFIG.regionLine}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#d0b589] uppercase">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-white/75">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#d0b589]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#d0b589] uppercase">
              Contact &amp; Location
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li>
                {directWa ? (
                  <a
                    href={directWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#d0b589]"
                  >
                    <span>WhatsApp Reservation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                ) : (
                  <a href="#reservation" className="transition-colors hover:text-[#d0b589]">
                    WhatsApp Reservation Inquiry
                  </a>
                )}
              </li>
              <li>
                <a
                  href={SITE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#d0b589]"
                >
                  <span>Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </li>
              {SITE_CONFIG.instagramUrl && (
                <li>
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#d0b589]"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                </li>
              )}
              <li className="pt-2 text-xs leading-relaxed text-white/48">
                {SITE_CONFIG.fullAddress}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>
            © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.brandName}. All Rights Reserved.
          </p>
          <p>{SITE_CONFIG.categoryLabel} · Kota Batu, East Java</p>
        </div>
      </div>
    </footer>
  );
}

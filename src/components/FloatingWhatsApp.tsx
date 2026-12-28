import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { buildWhatsAppUrl } from '../utils/booking';

export function FloatingWhatsApp() {
  const directUrl = buildWhatsAppUrl(
    SITE_CONFIG.whatsappNumber,
    SITE_CONFIG.bookingInfo.greeting
  );

  if (directUrl) {
    return (
      <a
        href={directUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Inquire via WhatsApp"
        className="group fixed bottom-5 right-5 z-30 inline-flex h-12 items-center gap-2 rounded-full border border-[#B99A68]/70 bg-[#151515]/92 px-4 text-xs font-medium tracking-[0.1em] text-[#F3EFE7] uppercase shadow-xl backdrop-blur-md transition-colors duration-200 hover:bg-[#B99A68] hover:text-[#151515] sm:bottom-6 sm:right-6"
      >
        <MessageCircle className="h-4 w-4 text-[#B99A68] transition-colors group-hover:text-[#151515]" strokeWidth={1.75} />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    );
  }

  return (
    <a
      href="#reservation"
      aria-label="Jump to WhatsApp reservation inquiry form"
      className="group fixed bottom-5 right-5 z-30 inline-flex h-12 items-center gap-2 rounded-full border border-[#B99A68]/80 bg-[#151515] px-4 text-xs font-medium tracking-[0.1em] text-[#F3EFE7] uppercase shadow-xl transition-colors duration-200 hover:bg-[#B99A68] hover:text-[#151515] sm:bottom-6 sm:right-6"
    >
      <MessageCircle
        className="h-4 w-4 text-[#B99A68] transition-colors group-hover:text-[#151515]"
        strokeWidth={1.75}
      />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}

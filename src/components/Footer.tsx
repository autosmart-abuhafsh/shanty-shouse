import { ArrowUpRight, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { buildWhatsAppUrl } from '../utils/booking';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { t } = useLanguage();
  const { siteConfig, openAdminModal } = useSiteData();

  const quickLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.accommodation, href: '#accommodation' },
    { label: t.nav.gallery, href: '#gallery' },
    { label: t.nav.location, href: '#location' },
    { label: t.nav.reserveNow, href: '#reservation' },
  ];

  const directWa = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    siteConfig.bookingInfo.greeting
  );

  return (
    <footer className="border-t border-white/10 bg-[#0f0f0f] text-[#F3EFE7]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#home" aria-label={siteConfig.brandName}>
              <BrandLogo
                size={40}
                showWordmark
                wordmarkClassName="text-xl text-white"
                subtitle="Bumiaji · Batu"
              />
            </a>
            <p className="font-serif-display mt-4 text-lg italic text-[#d0b589]">
              {siteConfig.tagline}
            </p>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/55">
              {siteConfig.regionLine}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#d0b589] uppercase">
              {t.footer.quickLinks}
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-white/75">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-[#d0b589]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#d0b589] uppercase">
              {t.footer.contact}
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
                    <span>{t.footer.waLink}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                ) : (
                  <a href="#reservation" className="transition-colors hover:text-[#d0b589]">
                    {t.footer.waInquiry}
                  </a>
                )}
              </li>
              <li>
                <a
                  href={siteConfig.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#d0b589]"
                >
                  <span>Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </li>
              {siteConfig.instagramUrl && (
                <li>
                  <a
                    href={siteConfig.instagramUrl}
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
                {siteConfig.fullAddress}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.brandName}. {t.footer.rights}
          </p>
          <div className="flex items-center gap-5">
            <span>{siteConfig.categoryLabel} · Kota Batu</span>
            <button
              type="button"
              onClick={openAdminModal}
              className="inline-flex items-center gap-1.5 text-white/55 transition-colors hover:text-[#d0b589]"
            >
              <Lock className="h-3 w-3" strokeWidth={1.5} />
              <span>{t.nav.admin}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { ArrowUpRight, MapPin, Navigation } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { Reveal } from './Reveal';

export function LocationSection() {
  return (
    <section id="location" className="bg-[#FFFFFF] py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Address & Surroundings Copy */}
          <Reveal className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase">
              Location &amp; Surroundings
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515]">
              Discover Bumiaji, Discover Batu.
            </h2>

            <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-[#151515]/74">
              Situated in the tranquil Bumiaji district of Kota Batu, Shanty&apos;s House offers
              cool highland air, green rural scenery, and an elevated vantage overlooking the town
              below.
            </p>

            <div className="mt-8 border-t border-[#151515]/12 pt-6">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-1 h-4 w-4 shrink-0 text-[#B99A68]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <address className="not-italic text-sm leading-relaxed text-[#151515]/82">
                  <strong className="block font-medium text-[#151515]">
                    {SITE_CONFIG.brandName}
                  </strong>
                  <span>{SITE_CONFIG.addressParts.street}</span>
                  <br />
                  <span>
                    {SITE_CONFIG.addressParts.village}, {SITE_CONFIG.addressParts.city}
                  </span>
                  <br />
                  <span>
                    {SITE_CONFIG.addressParts.province} {SITE_CONFIG.addressParts.postalCode},{' '}
                    {SITE_CONFIG.addressParts.country}
                  </span>
                </address>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={SITE_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#151515] bg-[#151515] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#F3EFE7] uppercase whitespace-nowrap transition-colors hover:bg-[#34483D] hover:border-[#34483D]"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
              <a
                href={SITE_CONFIG.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#151515]/25 px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase whitespace-nowrap transition-colors hover:border-[#B99A68] hover:text-[#34483D]"
              >
                <Navigation className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Get Directions</span>
              </a>
            </div>
          </Reveal>

          {/* Google Maps Embed Frame */}
          <Reveal delayMs={90} className="lg:col-span-7">
            <div className="relative h-[360px] w-full overflow-hidden rounded-[2px] border border-[#151515]/12 bg-[#ebe5d9] sm:h-[420px] lg:h-full lg:min-h-[460px]">
              <iframe
                title="Shanty's House location map in Bumiaji, Kota Batu"
                src={SITE_CONFIG.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale-[20%] contrast-[1.03]"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

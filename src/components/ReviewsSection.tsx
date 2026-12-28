import { ArrowUpRight, Star } from 'lucide-react';
import { RATING_PILLARS } from '../config/siteConfig';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { Reveal } from './Reveal';

export function ReviewsSection() {
  const { t } = useLanguage();
  const { siteConfig } = useSiteData();
  const { referenceRating } = siteConfig;

  return (
    <section className="bg-[#F3EFE7] py-20 text-[#151515] transition-colors duration-300 dark:bg-[#141414] dark:text-[#F3EFE7] sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase dark:text-[#B99A68]">
              {t.reviews.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515] dark:text-white">
              {t.reviews.title}
            </h2>

            <div className="mt-8 border-t border-[#151515]/12 pt-7 dark:border-white/12">
              <div className="flex items-end gap-4">
                <span className="font-serif-display text-6xl font-medium leading-none text-[#151515] tabular-nums dark:text-white">
                  {referenceRating.score}
                </span>
                <div className="pb-1">
                  <div
                    className="flex items-center gap-1 text-[#B99A68]"
                    aria-label={`${referenceRating.score} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" strokeWidth={1.25} />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs font-medium tracking-[0.06em] text-[#151515]/70 tabular-nums dark:text-[#F3EFE7]/72">
                    {t.reviews.outOf} · {referenceRating.reviewCount} {t.reviews.sourceSuffix}
                  </p>
                </div>
              </div>

              <p className="mt-5 max-w-[44ch] text-xs leading-relaxed text-[#151515]/58 dark:text-white/55">
                {referenceRating.verificationNote} {t.reviews.verifySuffix}
              </p>

              <a
                href={siteConfig.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-[2px] border border-[#151515] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase transition-colors hover:bg-[#151515] hover:text-[#F3EFE7] dark:border-[#B99A68] dark:text-[#d0b589] dark:hover:bg-[#B99A68] dark:hover:text-[#151515]"
              >
                <span>{t.reviews.cta}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-7 lg:pl-10">
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2">
              {RATING_PILLARS.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="border-t border-[#151515]/15 pt-5 dark:border-white/15"
                >
                  <p className="font-serif-display text-sm text-[#B99A68] tabular-nums">
                    0{idx + 1}.
                  </p>
                  <h3 className="font-serif-display mt-2 text-2xl font-medium text-[#151515] dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#151515]/72 dark:text-[#F3EFE7]/72">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

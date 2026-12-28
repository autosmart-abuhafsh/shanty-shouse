import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { VillaPhoto } from '../data/galleryData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  onOpenPhoto: (photo: VillaPhoto) => void;
}

export function AboutSection({ onOpenPhoto }: AboutSectionProps) {
  const { lang, t } = useLanguage();
  const { content, gallery } = useSiteData();

  const entrancePhoto = gallery.find((p) => p.id === 'entrance-doorway') ?? gallery[0];
  const gardenPhoto = gallery.find((p) => p.id === 'exterior-day') ?? gallery[1] ?? gallery[0];

  const title = lang === 'id' ? content.aboutTitleId : content.aboutTitleEn;
  const p1 = lang === 'id' ? content.aboutParagraphId : content.aboutParagraphEn;

  return (
    <section
      id="about"
      className="bg-[#F3EFE7] py-20 text-[#151515] transition-colors duration-300 dark:bg-[#141414] dark:text-[#F3EFE7] sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-12">
              {entrancePhoto && (
                <button
                  type="button"
                  onClick={() => onOpenPhoto(entrancePhoto)}
                  aria-label={`View full photo: ${entrancePhoto.title}`}
                  className="group relative overflow-hidden rounded-[2px] text-left sm:col-span-8 aspect-[3/4] sm:aspect-auto sm:min-h-[500px]"
                >
                  <SafeImage
                    src={entrancePhoto.src}
                    alt={entrancePhoto.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#151515]/75 via-[#151515]/20 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="text-xs tracking-[0.12em] text-white uppercase">
                      {t.about.hoverHint}
                    </span>
                  </div>
                </button>
              )}

              <div className="flex flex-col justify-between gap-4 sm:col-span-4">
                <div className="border-t border-[#151515]/15 pt-4 dark:border-white/15">
                  <p className="font-serif-display text-3xl text-[#34483D] dark:text-[#d0b589]">
                    {t.about.locationCardTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#151515]/65 dark:text-[#F3EFE7]/65">
                    {t.about.locationCardDesc}
                  </p>
                </div>

                {gardenPhoto && (
                  <button
                    type="button"
                    onClick={() => onOpenPhoto(gardenPhoto)}
                    aria-label={`View full photo: ${gardenPhoto.title}`}
                    className="group relative overflow-hidden rounded-[2px] text-left aspect-[4/3] sm:aspect-[3/4] sm:flex-1"
                  >
                    <SafeImage
                      src={gardenPhoto.src}
                      alt={gardenPhoto.alt}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </button>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase dark:text-[#B99A68]">
              {t.about.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515] dark:text-white">
              {title}
            </h2>

            <p className="mt-6 max-w-[58ch] text-base leading-[1.75] text-[#151515]/78 dark:text-[#F3EFE7]/80">
              {p1}
            </p>

            <p className="mt-4 max-w-[58ch] text-base leading-[1.75] text-[#151515]/72 dark:text-[#F3EFE7]/72">
              {t.about.p2}
            </p>

            <div className="mt-10 border-t border-[#151515]/12 pt-8 dark:border-white/12">
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                {t.about.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-snug text-[#151515]/82 dark:text-[#F3EFE7]/85"
                  >
                    <span aria-hidden="true" className="mt-2 h-px w-4 shrink-0 bg-[#B99A68]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href="#accommodation"
                className="inline-flex items-center justify-center rounded-[2px] border border-[#151515] bg-[#151515] px-7 py-3.5 text-xs font-semibold tracking-[0.15em] text-[#F3EFE7] uppercase transition-colors hover:bg-[#34483D] hover:border-[#34483D] dark:border-[#B99A68] dark:bg-[#B99A68] dark:text-[#151515] dark:hover:bg-[#d0b589]"
              >
                {t.about.ctaSpaces}
              </a>
              <a
                href="#experience"
                className="border-b border-[#B99A68] pb-1 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase transition-colors hover:text-[#34483D] dark:text-[#F3EFE7] dark:hover:text-[#d0b589]"
              >
                {t.about.ctaNight}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

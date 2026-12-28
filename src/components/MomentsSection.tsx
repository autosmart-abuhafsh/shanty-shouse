import { MOMENTS_LIST } from '../config/siteConfig';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type { VillaPhoto } from '../data/galleryData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface MomentsSectionProps {
  onOpenPhoto: (photo: VillaPhoto) => void;
}

export function MomentsSection({ onOpenPhoto }: MomentsSectionProps) {
  const { t } = useLanguage();
  const { gallery } = useSiteData();

  return (
    <section className="bg-[#F3EFE7] py-20 text-[#151515] transition-colors duration-300 dark:bg-[#141414] dark:text-[#F3EFE7] sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <Reveal className="mb-14 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase dark:text-[#B99A68]">
              {t.moments.eyebrow}
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515] dark:text-white">
              {t.moments.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#151515]/68 dark:text-[#F3EFE7]/68">
            {t.moments.desc}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-y-16">
          {MOMENTS_LIST.map((moment, idx) => {
            const photo = gallery.find((p) => p.id === moment.imageId) ?? gallery[idx % gallery.length];
            if (!photo) return null;
            return (
              <Reveal key={moment.number} delayMs={idx * 70}>
                <article className="group flex h-full flex-col border-t border-[#151515]/12 pt-6 dark:border-white/12">
                  <button
                    type="button"
                    onClick={() => onOpenPhoto(photo)}
                    aria-label={`View photo for ${moment.title}`}
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#dfd8c8] text-left dark:bg-[#222222]"
                  >
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      darkSurface
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="mt-5 flex items-baseline gap-4">
                    <span className="font-serif-display text-lg text-[#B99A68] tabular-nums">
                      {moment.number}.
                    </span>
                    <div>
                      <h3 className="font-serif-display text-2xl font-medium text-[#151515] dark:text-white sm:text-[1.75rem]">
                        {moment.title}
                      </h3>
                      <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[#151515]/72 dark:text-[#F3EFE7]/72">
                        {moment.description}
                      </p>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

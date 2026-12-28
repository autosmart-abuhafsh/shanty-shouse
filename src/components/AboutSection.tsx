import { getPhotoById, type VillaPhoto } from '../data/galleryData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  onOpenPhoto: (photo: VillaPhoto) => void;
}

const HIGHLIGHTS = [
  'Balinese & Javanese Architectural Character',
  'Tranquil Rural Setting in Bumiaji',
  'Frangipani Garden & Mountain Air',
  'Warm Shared Spaces for Families',
  'Privacy & Unhurried Comfort',
  'Day-to-Night Panorama of Batu',
];

export function AboutSection({ onOpenPhoto }: AboutSectionProps) {
  const entrancePhoto = getPhotoById('entrance-doorway');
  const gardenPhoto = getPhotoById('exterior-day');

  return (
    <section id="about" className="bg-[#F3EFE7] py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Photo Composition */}
          <Reveal className="lg:col-span-6">
            <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-12">
              <button
                type="button"
                onClick={() => onOpenPhoto(entrancePhoto)}
                aria-label={`View full photo: ${entrancePhoto.title}`}
                className="group relative overflow-hidden rounded-[2px] text-left sm:col-span-8 aspect-[3/4] sm:aspect-auto sm:min-h-[520px]"
              >
                <SafeImage
                  src={entrancePhoto.src}
                  alt={entrancePhoto.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#151515]/75 via-[#151515]/20 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-xs tracking-[0.12em] text-white uppercase">
                    Click to view full photo
                  </span>
                </div>
              </button>

              <div className="flex flex-col justify-between gap-4 sm:col-span-4">
                <div className="border-t border-[#151515]/15 pt-4">
                  <p className="font-serif-display text-3xl text-[#34483D] tabular-nums">
                    Bumiaji
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#151515]/65">
                    Cool highland air above Kota Batu, East Java.
                  </p>
                </div>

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
              </div>
            </div>
          </Reveal>

          {/* Narrative Column */}
          <Reveal delayMs={100} className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
            <p className="text-xs font-medium tracking-[0.2em] text-[#34483D] uppercase">
              About Shanty&apos;s House
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-[#151515]">
              A Place to Slow Down, A Place to Belong.
            </h2>

            <p className="mt-6 max-w-[58ch] text-base leading-[1.75] text-[#151515]/78">
              Nestled in the peaceful surroundings of Bumiaji, Shanty&apos;s House invites you to
              experience a different side of Batu. A place where traditional charm, natural
              surroundings, and thoughtful comfort create a memorable stay.
            </p>

            <p className="mt-4 max-w-[58ch] text-base leading-[1.75] text-[#151515]/72">
              Blending Balinese and Javanese architectural character — carved wooden double doors,
              terracotta floors, natural stone masonry, and airy pitched ceilings — the villa opens
              seamlessly to cool mountain breezes and quiet garden greenery. When sunset falls,
              evening lamps illuminate the terrace looking out toward the lights of Kota Batu.
            </p>

            <div className="mt-10 border-t border-[#151515]/12 pt-8">
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                {HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-snug text-[#151515]/82"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-px w-4 shrink-0 bg-[#B99A68]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href="#accommodation"
                className="inline-flex items-center justify-center rounded-[2px] border border-[#151515] bg-[#151515] px-7 py-3.5 text-xs font-semibold tracking-[0.15em] text-[#F3EFE7] uppercase transition-colors hover:bg-[#34483D] hover:border-[#34483D]"
              >
                Explore the Spaces
              </a>
              <a
                href="#experience"
                className="border-b border-[#B99A68] pb-1 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase transition-colors hover:text-[#34483D]"
              >
                Discover the Night View
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

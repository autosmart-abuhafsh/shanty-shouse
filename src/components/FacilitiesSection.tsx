import {
  Car,
  CookingPot,
  CupSoda,
  Droplets,
  Flame,
  Home,
  Refrigerator,
  Sparkles,
  Trees,
  Tv,
  Utensils,
  Wifi,
} from 'lucide-react';
import { FACILITY_CATEGORIES, type FacilityCategory } from '../config/siteConfig';
import { Reveal } from './Reveal';

const ICON_MAP: Record<FacilityCategory['items'][number]['icon'], typeof Home> = {
  home: Home,
  droplets: Droplets,
  wifi: Wifi,
  tv: Tv,
  utensils: Utensils,
  refrigerator: Refrigerator,
  flame: Flame,
  cookingPot: CookingPot,
  cupSoda: CupSoda,
  trees: Trees,
  car: Car,
  sparkles: Sparkles,
};

export function FacilitiesSection() {
  return (
    <section id="facilities" className="bg-[#34483D] py-20 text-[#F3EFE7] sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#d0b589] uppercase">
              Facilities &amp; Amenities
            </p>
            <h2 className="headline-balance font-serif-display mt-4 text-[clamp(2.15rem,3.6vw,3.35rem)] font-medium leading-[1.1] text-white">
              Everything You Need for a Comfortable Stay.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#F3EFE7]/75">
            Thoughtful everyday essentials prepared for families and small groups seeking warmth,
            convenience, and calm. Please confirm specific amenities when inquiring.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:mt-16 xl:grid-cols-4">
          {FACILITY_CATEGORIES.map((category, idx) => (
            <Reveal key={category.id} delayMs={idx * 70}>
              <div className="border-t border-[#B99A68]/60 pt-5">
                <h3 className="text-xs font-semibold tracking-[0.18em] text-[#d0b589] uppercase">
                  {category.title}
                </h3>

                <ul className="mt-6 space-y-5">
                  {category.items.map((item) => {
                    const Icon = ICON_MAP[item.icon];
                    return (
                      <li key={item.name} className="flex items-start gap-3.5">
                        <Icon
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#d0b589]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-medium text-white">{item.name}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#F3EFE7]/68">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

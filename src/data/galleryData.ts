/**
 * Authentic Shanty's House photography catalog.
 * Every image path references an uploaded local photograph in /public/assets/aistudio/.
 */

export type GalleryCategory =
  | 'All Photos'
  | 'Night View'
  | 'Villa Exterior'
  | 'Interior'
  | 'Bedroom'
  | 'Kitchen & Dining'
  | 'Garden'
  | 'Day View';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All Photos',
  'Night View',
  'Villa Exterior',
  'Interior',
  'Bedroom',
  'Kitchen & Dining',
  'Garden',
  'Day View',
];

export interface VillaPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  alt: string;
  primaryType: Exclude<GalleryCategory, 'All Photos'>;
  categories: Exclude<GalleryCategory, 'All Photos'>[];
  orientation: 'landscape' | 'portrait';
  featuredNight?: boolean;
  accommodationSlot?: string;
}

export const VILLA_PHOTOS: VillaPhoto[] = [
  {
    id: 'terrace-blue-hour',
    src: '/assets/aistudio/200195165_c295742d.jpg',
    title: 'Twilight City-Light Terrace',
    caption:
      'Signature rattan lounge on the covered porch looking out across Batu city lights under a hanging lantern.',
    alt: "Shanty's House covered terrace with two rattan chairs overlooking Batu city lights at twilight",
    primaryType: 'Night View',
    categories: ['Night View', 'Villa Exterior', 'Garden'],
    orientation: 'landscape',
    featuredNight: true,
    accommodationSlot: 'Outdoor Lounge',
  },
  {
    id: 'batu-night-panorama',
    src: '/assets/aistudio/200198043_15aa2e4e.jpg',
    title: 'Panorama of Batu at Night',
    caption:
      'Sweeping evening vista of illuminated hills and valley lights visible from the elevated villa surroundings.',
    alt: "Panoramic night view of Kota Batu city lights and misty hills from Shanty's House",
    primaryType: 'Night View',
    categories: ['Night View'],
    orientation: 'landscape',
    featuredNight: true,
  },
  {
    id: 'porch-lantern-lights',
    src: '/assets/aistudio/58101369_a52b3616.jpg',
    title: 'Lantern View & Garden Edge',
    caption:
      'Warm eaves and Balinese-Javanese stone columns framing the night lawn and glowing hillside horizon.',
    alt: "Warm illuminated porch columns and garden lawn framing Batu's night skyline",
    primaryType: 'Night View',
    categories: ['Night View', 'Garden', 'Villa Exterior'],
    orientation: 'landscape',
    featuredNight: true,
    accommodationSlot: 'Garden Terrace',
  },
  {
    id: 'facade-night',
    src: '/assets/aistudio/200194191_148df733.jpg',
    title: 'Evening Villa Facade',
    caption:
      'Stone staircase, timber architectural screen, and illuminated frangipani tree welcoming guests after dusk.',
    alt: "Night exterior facade of Shanty's House showing stone steps, warm lighting, and lit frangipani tree",
    primaryType: 'Villa Exterior',
    categories: ['Villa Exterior', 'Night View', 'Garden'],
    orientation: 'landscape',
    featuredNight: true,
    accommodationSlot: 'Exterior Villa',
  },
  {
    id: 'terrace-corner-night',
    src: '/assets/aistudio/200198049_a93ce53f.jpg',
    title: 'Carved Eaves & Valley Glow',
    caption:
      'Side perspective along the stone porch pillars and manicured lawn opening toward the distant mountain silhouette.',
    alt: "Corner view of the lit villa veranda, bamboo blinds, and night valley panorama",
    primaryType: 'Night View',
    categories: ['Night View', 'Garden', 'Villa Exterior'],
    orientation: 'landscape',
    featuredNight: true,
  },
  {
    id: 'exterior-day',
    src: '/assets/aistudio/63351456_83ff4bf6.jpg',
    title: 'Daytime Garden & Exterior',
    caption:
      'Terracotta roof tiles, natural stone cladding, hardwood bay windows, and flowering frangipani in the front garden.',
    alt: "Daytime exterior of Shanty's House with terracotta roof, stone wall, wooden windows, and garden",
    primaryType: 'Villa Exterior',
    categories: ['Villa Exterior', 'Garden', 'Day View'],
    orientation: 'landscape',
    accommodationSlot: 'Garden & Exterior',
  },
  {
    id: 'entrance-doorway',
    src: '/assets/aistudio/200191874_5ee51eb6.jpg',
    title: 'Carved Doors to the Hills',
    caption:
      'Terracotta-tiled foyer with a wooden Ganesha sculpture and carved double doors opening toward the mountain porch.',
    alt: "Interior foyer with carved double wooden doors and Ganesha statue opening to daytime mountain terrace",
    primaryType: 'Interior',
    categories: ['Interior', 'Day View'],
    orientation: 'portrait',
    accommodationSlot: 'Foyer & Porch',
  },
  {
    id: 'living-hall-wide',
    src: '/assets/aistudio/200191857_e9979914.jpg',
    title: 'Central Living Hall',
    caption:
      'High-ceilinged family space featuring polished wood flooring, timber beam detail, TV console, and adjoining bedrooms.',
    alt: "Spacious central living room with wooden floor, wall-mounted TV, console cabinet, and doorways to bedrooms",
    primaryType: 'Interior',
    categories: ['Interior', 'Day View'],
    orientation: 'landscape',
    accommodationSlot: 'Living Room',
  },
  {
    id: 'living-hall-porch-view',
    src: '/assets/aistudio/200209155_180229fb.jpg',
    title: 'Living Room Toward the Terrace',
    caption:
      'Open sightline connecting the bright interior lounge directly through the double doors out to the breezy mountain veranda.',
    alt: "Living room looking out through carved double doors to rattan seating and daytime hills",
    primaryType: 'Interior',
    categories: ['Interior', 'Day View'],
    orientation: 'landscape',
  },
  {
    id: 'bedroom-warm-floral',
    src: '/assets/aistudio/200191883_d2db2a5b.jpg',
    title: 'Twin Bedroom — Garden Window',
    caption:
      'Airy twin bedroom dressed in soft cream linens with a louvered hardwood window framing greenery and hillside skies.',
    alt: "Twin bedroom with wooden beds, cream floral quilts, timber wardrobe, and garden-facing window",
    primaryType: 'Bedroom',
    categories: ['Bedroom', 'Interior', 'Day View'],
    orientation: 'landscape',
    accommodationSlot: 'Bedroom Suite I',
  },
  {
    id: 'bedroom-batik-art',
    src: '/assets/aistudio/200191877_c83d4293.jpg',
    title: 'Twin Bedroom — Traditional Accent',
    caption:
      'High-ceilinged sleeping quarters accented with carved Indonesian wall relief, batik throws, and wide mountain-view windows.',
    alt: "Second twin bedroom with teal batik-patterned bedding, traditional wall carvings, and hillside window view",
    primaryType: 'Bedroom',
    categories: ['Bedroom', 'Interior', 'Day View'],
    orientation: 'landscape',
    accommodationSlot: 'Bedroom Suite II',
  },
  {
    id: 'dining-evening',
    src: '/assets/aistudio/200198039_4f56fb75.jpg',
    title: 'Stone-Walled Evening Dining',
    caption:
      'Sheltered outdoor dining table for six with warm stone pillar lamps, hand basin, and wooden pass-through kitchen window.',
    alt: "Covered evening dining area with wooden table, six chairs, stone walls, and warm sconce lighting",
    primaryType: 'Kitchen & Dining',
    categories: ['Kitchen & Dining', 'Night View', 'Interior'],
    orientation: 'landscape',
    accommodationSlot: 'Dining Area',
  },
  {
    id: 'kitchen-wood',
    src: '/assets/aistudio/200194192_1a224728.jpg',
    title: 'Traditional Solid-Wood Kitchen',
    caption:
      'Generous L-shaped wooden cabinetry paired with tiled countertops, double sink, and dual-burner stove for home cooking.',
    alt: "Villa kitchen featuring warm solid wood cabinets, tiled counters, gas stove, and terracotta floor",
    primaryType: 'Kitchen & Dining',
    categories: ['Kitchen & Dining', 'Interior', 'Day View'],
    orientation: 'landscape',
    accommodationSlot: 'Kitchen',
  },
];

export const HERO_PHOTOS = VILLA_PHOTOS.filter((p) =>
  ['terrace-blue-hour', 'facade-night', 'porch-lantern-lights'].includes(p.id)
);

export const NIGHT_VIEW_PHOTOS = VILLA_PHOTOS.filter((p) => p.featuredNight);

export const ACCOMMODATION_PREVIEW_PHOTOS = VILLA_PHOTOS.filter((p) => p.accommodationSlot);

export function getPhotoById(id: string): VillaPhoto {
  return VILLA_PHOTOS.find((p) => p.id === id) ?? VILLA_PHOTOS[0];
}

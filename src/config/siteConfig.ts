/**
 * Centralized Owner Configuration for Shanty's House.
 * Update contact numbers, links, and verified details here without editing UI components.
 */

export interface SiteConfig {
  brandName: string;
  tagline: string;
  categoryLabel: string;
  locationShort: string;
  regionLine: string;
  fullAddress: string;
  addressParts: {
    street: string;
    village: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  };
  /**
   * Enter the owner's WhatsApp number in international format WITHOUT '+' or spaces,
   * e.g. "6281234567890". Leave empty until confirmed by the property owner.
   */
  whatsappNumber: string;
  /**
   * Optional display phone number once confirmed by the property owner.
   */
  whatsappDisplay: string;
  /**
   * Optional Instagram URL once confirmed by the property owner.
   */
  instagramUrl: string;
  /**
   * Official Google Maps reference link provided in the brief.
   */
  googleMapsUrl: string;
  googleMapsDirectionsUrl: string;
  googleMapsEmbedUrl: string;
  referenceRating: {
    score: string;
    reviewCount: number;
    sourceLabel: string;
    verificationNote: string;
  };
  accommodation: {
    propertyType: string;
    bedrooms: number;
    referenceAreaSqm: string;
    areaNote: string;
    bedConfigurationNote: string;
    spaces: string[];
  };
  bookingInfo: {
    greeting: string;
    closing: string;
    checkInOutNote: string;
    directBookingNote: string;
  };
  copyrightYear: number;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: "Shanty's House",
  tagline: 'Where Luxury Meets Nature.',
  categoryLabel: 'Luxury Private Villa',
  locationShort: 'Bumiaji — Batu, East Java',
  regionLine: 'Bumiaji, Batu, East Java, Indonesia',
  fullAddress:
    'Jl. Nitijayin No.31, Dusun Grinting, Bulukerto, Batu, Bumiaji, Kota Batu, Jawa Timur 65334, Indonesia',
  addressParts: {
    street: 'Jl. Nitijayin No.31, Dusun Grinting',
    village: 'Bulukerto, Bumiaji',
    city: 'Kota Batu',
    province: 'Jawa Timur',
    postalCode: '65334',
    country: 'Indonesia',
  },
  // Owner configuration: add verified WhatsApp number (e.g. "62812xxxxxxxx") before launch.
  whatsappNumber: '',
  whatsappDisplay: 'Configure in siteConfig.ts',
  instagramUrl: '',
  googleMapsUrl: 'https://share.google/MRC1gHnC9wGysRH3V',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Jl.+Nitijayin+No.31,+Dusun+Grinting,+Bulukerto,+Bumiaji,+Kota+Batu,+Jawa+Timur+65334',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Jl.+Nitijayin+No.31,+Bulukerto,+Bumiaji,+Kota+Batu,+Jawa+Timur+65334&t=&z=14&ie=UTF8&iwloc=&output=embed',
  referenceRating: {
    score: '4.7',
    reviewCount: 111,
    sourceLabel: 'Google Reviews',
    verificationNote:
      'Reference rating based on provided listing data. Verify latest figures before public launch.',
  },
  accommodation: {
    propertyType: 'Private Villa',
    bedrooms: 3,
    referenceAreaSqm: '~120 m²',
    areaNote: 'Reference floor area — confirm final measurement with owner prior to publication.',
    bedConfigurationNote: 'Bed arrangements vary by room setup; confirm directly when reserving.',
    spaces: [
      'Living Room',
      'Dining Area',
      'Kitchen',
      'Private Terrace',
      'Garden Courtyard',
    ],
  },
  bookingInfo: {
    greeting: "Assalamu'alaikum Shanty's House.",
    closing: 'Mohon informasi ketersediaan villa dan harga terbaik untuk tanggal tersebut.\n\nTerima kasih.',
    checkInOutNote: 'Reservations are handled directly with the property host via WhatsApp.',
    directBookingNote:
      'No third-party booking commissions. Confirm dates, room setup, and exact rates directly with our team.',
  },
  copyrightYear: 2027,
};

export interface FacilityCategory {
  id: string;
  title: string;
  items: {
    name: string;
    detail: string;
    icon:
      | 'home'
      | 'droplets'
      | 'wifi'
      | 'tv'
      | 'utensils'
      | 'refrigerator'
      | 'flame'
      | 'cookingPot'
      | 'cupSoda'
      | 'trees'
      | 'car'
      | 'sparkles';
  }[];
}

export const FACILITY_CATEGORIES: FacilityCategory[] = [
  {
    id: 'interior-comfort',
    title: 'Interior Comfort',
    items: [
      {
        name: 'Hot Water',
        detail: 'Warm water access suited to cool Batu evenings',
        icon: 'droplets',
      },
      {
        name: 'WiFi Connectivity',
        detail: 'Stay connected throughout your private retreat',
        icon: 'wifi',
      },
      {
        name: 'Drinking Water',
        detail: 'Prepared for guest convenience on arrival',
        icon: 'cupSoda',
      },
    ],
  },
  {
    id: 'kitchen-dining',
    title: 'Kitchen & Dining',
    items: [
      {
        name: 'Fully Equipped Kitchen',
        detail: 'Traditional solid wood cabinetry and prep counter',
        icon: 'utensils',
      },
      {
        name: 'Refrigerator',
        detail: 'Keep family groceries and beverages chilled',
        icon: 'refrigerator',
      },
      {
        name: 'Cooking Equipment',
        detail: 'Dual-burner stove and essential cookware',
        icon: 'cookingPot',
      },
      {
        name: 'Rice Cooker',
        detail: 'Practical home-style dining convenience',
        icon: 'sparkles',
      },
      {
        name: 'Dining Area',
        detail: 'Covered stone-walled terrace dining table',
        icon: 'home',
      },
    ],
  },
  {
    id: 'entertainment',
    title: 'Entertainment',
    items: [
      {
        name: 'TV / Android TV',
        detail: 'Relaxed family viewing in the main living hall',
        icon: 'tv',
      },
      {
        name: 'BBQ Equipment',
        detail: 'Evening grilling setup for gatherings',
        icon: 'flame',
      },
    ],
  },
  {
    id: 'outdoor-experience',
    title: 'Outdoor Experience',
    items: [
      {
        name: 'Garden & Terrace',
        detail: 'Elevated porch with night lights and greenery',
        icon: 'trees',
      },
      {
        name: 'Private Parking',
        detail: 'Dedicated on-site vehicle parking area',
        icon: 'car',
      },
    ],
  },
];

export interface MomentItem {
  number: string;
  title: string;
  description: string;
  imageId: string;
}

export const MOMENTS_LIST: MomentItem[] = [
  {
    number: '01',
    title: 'Family Getaway',
    description:
      'Spend unhurried mornings and cool evenings together across shared living, dining, and garden spaces crafted for comfort.',
    imageId: 'dining-evening',
  },
  {
    number: '02',
    title: 'Private Retreat',
    description:
      'Step away from city noise into the calm hills of Bumiaji, where fresh mountain air and warm timber interiors invite quiet rest.',
    imageId: 'entrance-doorway',
  },
  {
    number: '03',
    title: 'Friends Gathering',
    description:
      'Share warm conversations under the hanging lantern as the distant lights of Batu glow across the night horizon.',
    imageId: 'terrace-blue-hour',
  },
  {
    number: '04',
    title: 'Special Moments',
    description:
      'Mark intimate milestones, quiet anniversaries, or long-awaited reunions with the privacy of a home surrounded by nature.',
    imageId: 'facade-night',
  },
];

export const RATING_PILLARS = [
  {
    title: 'Cleanliness',
    description: 'Thoughtfully maintained bedrooms, kitchen, and living spaces prepared for every arrival.',
  },
  {
    title: 'Hospitality',
    description: 'Direct, responsive communication with the villa host from first inquiry through departure.',
  },
  {
    title: 'Comfort',
    description: 'Cool highland climate balanced by warm wooden interiors and peaceful sleeping quarters.',
  },
  {
    title: 'Night Atmosphere',
    description: 'Elevated terrace framing the tranquil glow of Batu city lights beneath evening skies.',
  },
];

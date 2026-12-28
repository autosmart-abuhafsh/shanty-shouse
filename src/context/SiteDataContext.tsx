import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { SITE_CONFIG, type SiteConfig } from '../config/siteConfig';
import { VILLA_PHOTOS, type VillaPhoto } from '../data/galleryData';
import {
  fetchRemoteSiteData,
  remoteCreateBooking,
  remoteListBookings,
  remoteLogout,
  remoteSaveGallery,
  remoteSaveSiteData,
  remoteUpdateBookingStatus,
  type BookingRecord,
} from '../services/appsScriptClient';
import { isValidAppsScriptUrl, resolveAssetPath } from '../utils/assetPath';

export interface EditableContent {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramUrl: string;
  fullAddress: string;
  googleMapsUrl: string;
  googleMapsDirectionsUrl: string;
  ratingScore: string;
  ratingCount: number;
  propertyType: string;
  bedrooms: number;
  referenceAreaSqm: string;
  heroHeadlineEn: string;
  heroHeadlineId: string;
  heroSubheadlineEn: string;
  heroSubheadlineId: string;
  aboutTitleEn: string;
  aboutTitleId: string;
  aboutParagraphEn: string;
  aboutParagraphId: string;
  nightQuoteEn: string;
  nightQuoteId: string;
}

export const DEFAULT_EDITABLE_CONTENT: EditableContent = {
  brandName: SITE_CONFIG.brandName,
  tagline: SITE_CONFIG.tagline,
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappDisplay: SITE_CONFIG.whatsappDisplay,
  instagramUrl: SITE_CONFIG.instagramUrl,
  fullAddress: SITE_CONFIG.fullAddress,
  googleMapsUrl: SITE_CONFIG.googleMapsUrl,
  googleMapsDirectionsUrl: SITE_CONFIG.googleMapsDirectionsUrl,
  ratingScore: SITE_CONFIG.referenceRating.score,
  ratingCount: SITE_CONFIG.referenceRating.reviewCount,
  propertyType: SITE_CONFIG.accommodation.propertyType,
  bedrooms: SITE_CONFIG.accommodation.bedrooms,
  referenceAreaSqm: SITE_CONFIG.accommodation.referenceAreaSqm,
  heroHeadlineEn: 'Experience The Beauty of Batu, Beyond Expectations.',
  heroHeadlineId: 'Rasakan Keindahan Batu, Melampaui Ekspektasi.',
  heroSubheadlineEn:
    'An intimate private retreat where nature, comfort, and unforgettable moments come together.',
  heroSubheadlineId:
    'Tempat istirahat pribadi yang hangat, di mana alam, kenyamanan, dan momen tak terlupakan berpadu.',
  aboutTitleEn: 'A Place to Slow Down, A Place to Belong.',
  aboutTitleId: 'Tempat untuk Melambat, Tempat untuk Pulang.',
  aboutParagraphEn:
    "Nestled in the peaceful surroundings of Bumiaji, Shanty's House invites you to experience a different side of Batu. A place where traditional charm, natural surroundings, and thoughtful comfort create a memorable stay.",
  aboutParagraphId:
    "Terletak di lingkungan asri Bumiaji, Shanty's House mengundang Anda merasakan sisi berbeda dari Kota Batu. Pesona arsitektur tradisional, udara sejuk, dan kenyamanan hangat menciptakan pengalaman menginap yang berkesan.",
  nightQuoteEn:
    'Beyond the beauty of the day, discover a different atmosphere when the city lights begin to shine. Enjoy peaceful evenings surrounded by the charm of Batu.',
  nightQuoteId:
    'Di balik keindahan siang hari, temukan suasana berbeda saat lampu-lampu kota mulai bersinar. Nikmati malam damai di tengah pesona Kota Batu.',
};

// Local salted SHA-256 digests used ONLY when Apps Script backend URL is not yet connected.
export const LOCAL_AUTH_DIGESTS = {
  idHash: '22f48d0616c5b79462ca13e6341dd91c3febe47d342ae228f464eff20bdf8a3b',
  passHash: '3a687188ca26ef453f4007202eaa2903f084f06916b443f7ffb6ab38d9e9a567',
  mfaHash: '73fe98873f60a7e3182b483cb549eab27b6a5ce192bb9d4874f44a1be7408941',
  pinHash: 'bf8c66e8aee21b8a52275434b75963bbd3eab0b95ff2bc1f98ec22136ba71127',
};

const KEYS = {
  content: 'shantys-site-content-v1',
  gallery: 'shantys-gallery-v1',
  bookings: 'shantys-bookings-v1',
  scriptUrl: 'shantys-apps-script-url-v1',
};

interface AdminSession {
  authenticated: boolean;
  adminId: string | null;
  token: string | null;
  mode: 'local' | 'remote';
}

interface SiteDataContextValue {
  content: EditableContent;
  gallery: VillaPhoto[];
  bookings: BookingRecord[];
  appsScriptUrl: string;
  siteConfig: SiteConfig;
  adminSession: AdminSession;
  adminModalOpen: boolean;
  openAdminModal: () => void;
  closeAdminModal: () => void;
  setAdminSession: (session: AdminSession) => void;
  logoutAdmin: () => Promise<void>;
  setAppsScriptUrl: (url: string) => void;
  saveContent: (next: EditableContent) => Promise<{ ok: boolean; synced: boolean; error?: string }>;
  saveGallery: (next: VillaPhoto[]) => Promise<{ ok: boolean; synced: boolean; error?: string }>;
  addBooking: (booking: BookingRecord) => Promise<{ ok: boolean; synced: boolean }>;
  updateBookingStatus: (
    bookingRef: string,
    status: BookingRecord['status']
  ) => Promise<{ ok: boolean; synced: boolean }>;
  refreshFromRemote: () => Promise<{ ok: boolean; error?: string }>;
  resetDefaults: () => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

function normalizePhotoPaths(photos: VillaPhoto[]): VillaPhoto[] {
  return photos.map((p) => ({
    ...p,
    src: resolveAssetPath(p.src),
  }));
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<EditableContent>(() => {
    try {
      const raw = window.localStorage.getItem(KEYS.content);
      if (raw) return { ...DEFAULT_EDITABLE_CONTENT, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_EDITABLE_CONTENT;
  });

  const [gallery, setGallery] = useState<VillaPhoto[]>(() => {
    try {
      const raw = window.localStorage.getItem(KEYS.gallery);
      if (raw) {
        const parsed = JSON.parse(raw) as VillaPhoto[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return normalizePhotoPaths(parsed);
        }
      }
    } catch {
      // ignore
    }
    return normalizePhotoPaths(VILLA_PHOTOS);
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const raw = window.localStorage.getItem(KEYS.bookings);
      if (raw) return JSON.parse(raw) as BookingRecord[];
    } catch {
      // ignore
    }
    return [];
  });

  const [appsScriptUrl, setAppsScriptUrlState] = useState<string>(() => {
    try {
      return window.localStorage.getItem(KEYS.scriptUrl) || '';
    } catch {
      return '';
    }
  });

  // Session stays strictly in React memory (never persisted to localStorage)
  const [adminSession, setAdminSession] = useState<AdminSession>({
    authenticated: false,
    adminId: null,
    token: null,
    mode: 'local',
  });

  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const openAdminModal = useCallback(() => setAdminModalOpen(true), []);
  const closeAdminModal = useCallback(() => setAdminModalOpen(false), []);

  const setAppsScriptUrl = useCallback((url: string) => {
    const clean = url.trim();
    setAppsScriptUrlState(clean);
    try {
      if (clean) window.localStorage.setItem(KEYS.scriptUrl, clean);
      else window.localStorage.removeItem(KEYS.scriptUrl);
    } catch {
      // ignore
    }
  }, []);

  const refreshFromRemote = useCallback(async () => {
    if (!isValidAppsScriptUrl(appsScriptUrl)) {
      return { ok: false, error: 'Apps Script URL not configured.' };
    }
    const res = await fetchRemoteSiteData(appsScriptUrl);
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error };
    }
    if (res.data.config && Object.keys(res.data.config).length > 0) {
      setContent((prev) => {
        const merged = { ...prev, ...res.data!.config } as EditableContent;
        try {
          window.localStorage.setItem(KEYS.content, JSON.stringify(merged));
        } catch {
          // ignore
        }
        return merged;
      });
    }
    if (res.data.gallery && res.data.gallery.length > 0) {
      const normalized = normalizePhotoPaths(res.data.gallery);
      setGallery(normalized);
      try {
        window.localStorage.setItem(KEYS.gallery, JSON.stringify(normalized));
      } catch {
        // ignore
      }
    }
    return { ok: true };
  }, [appsScriptUrl]);

  // Pull remote site data on initial boot if Apps Script URL is configured
  useEffect(() => {
    if (isValidAppsScriptUrl(appsScriptUrl)) {
      void refreshFromRemote();
    }
  }, [appsScriptUrl, refreshFromRemote]);

  // Load remote bookings when admin authenticates in remote mode
  useEffect(() => {
    if (
      adminSession.authenticated &&
      adminSession.mode === 'remote' &&
      adminSession.token &&
      isValidAppsScriptUrl(appsScriptUrl)
    ) {
      void remoteListBookings(appsScriptUrl, adminSession.token).then((res) => {
        if (res.ok && res.data?.bookings) {
          setBookings(res.data.bookings);
        }
      });
    }
  }, [adminSession, appsScriptUrl]);

  const logoutAdmin = useCallback(async () => {
    if (adminSession.mode === 'remote' && adminSession.token && isValidAppsScriptUrl(appsScriptUrl)) {
      await remoteLogout(appsScriptUrl, adminSession.token);
    }
    setAdminSession({ authenticated: false, adminId: null, token: null, mode: 'local' });
  }, [adminSession, appsScriptUrl]);

  const saveContent = useCallback(
    async (next: EditableContent) => {
      setContent(next);
      try {
        window.localStorage.setItem(KEYS.content, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (
        adminSession.mode === 'remote' &&
        adminSession.token &&
        isValidAppsScriptUrl(appsScriptUrl)
      ) {
        const res = await remoteSaveSiteData(
          appsScriptUrl,
          adminSession.token,
          next as unknown as Record<string, unknown>
        );
        if (!res.ok) return { ok: true, synced: false, error: res.error };
        return { ok: true, synced: true };
      }
      return { ok: true, synced: false };
    },
    [adminSession, appsScriptUrl]
  );

  const saveGallery = useCallback(
    async (next: VillaPhoto[]) => {
      const normalized = normalizePhotoPaths(next);
      setGallery(normalized);
      try {
        window.localStorage.setItem(KEYS.gallery, JSON.stringify(normalized));
      } catch {
        // ignore
      }
      if (
        adminSession.mode === 'remote' &&
        adminSession.token &&
        isValidAppsScriptUrl(appsScriptUrl)
      ) {
        const res = await remoteSaveGallery(appsScriptUrl, adminSession.token, normalized);
        if (!res.ok) return { ok: true, synced: false, error: res.error };
        return { ok: true, synced: true };
      }
      return { ok: true, synced: false };
    },
    [adminSession, appsScriptUrl]
  );

  const addBooking = useCallback(
    async (booking: BookingRecord) => {
      setBookings((prev) => {
        const updated = [booking, ...prev];
        try {
          window.localStorage.setItem(KEYS.bookings, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
      if (isValidAppsScriptUrl(appsScriptUrl)) {
        const res = await remoteCreateBooking(appsScriptUrl, booking);
        return { ok: true, synced: res.ok };
      }
      return { ok: true, synced: false };
    },
    [appsScriptUrl]
  );

  const updateBookingStatus = useCallback(
    async (bookingRef: string, status: BookingRecord['status']) => {
      setBookings((prev) => {
        const updated = prev.map((b) => (b.bookingRef === bookingRef ? { ...b, status } : b));
        try {
          window.localStorage.setItem(KEYS.bookings, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
      if (
        adminSession.mode === 'remote' &&
        adminSession.token &&
        isValidAppsScriptUrl(appsScriptUrl)
      ) {
        const res = await remoteUpdateBookingStatus(
          appsScriptUrl,
          adminSession.token,
          bookingRef,
          status
        );
        return { ok: true, synced: res.ok };
      }
      return { ok: true, synced: false };
    },
    [adminSession, appsScriptUrl]
  );

  const resetDefaults = useCallback(() => {
    setContent(DEFAULT_EDITABLE_CONTENT);
    setGallery(normalizePhotoPaths(VILLA_PHOTOS));
    try {
      window.localStorage.removeItem(KEYS.content);
      window.localStorage.removeItem(KEYS.gallery);
    } catch {
      // ignore
    }
  }, []);

  const derivedSiteConfig: SiteConfig = {
    ...SITE_CONFIG,
    brandName: content.brandName,
    tagline: content.tagline,
    whatsappNumber: content.whatsappNumber,
    whatsappDisplay: content.whatsappDisplay,
    instagramUrl: content.instagramUrl,
    fullAddress: content.fullAddress,
    googleMapsUrl: content.googleMapsUrl,
    googleMapsDirectionsUrl: content.googleMapsDirectionsUrl,
    referenceRating: {
      ...SITE_CONFIG.referenceRating,
      score: content.ratingScore,
      reviewCount: Number(content.ratingCount) || SITE_CONFIG.referenceRating.reviewCount,
    },
    accommodation: {
      ...SITE_CONFIG.accommodation,
      propertyType: content.propertyType,
      bedrooms: Number(content.bedrooms) || SITE_CONFIG.accommodation.bedrooms,
      referenceAreaSqm: content.referenceAreaSqm,
    },
  };

  return (
    <SiteDataContext.Provider
      value={{
        content,
        gallery,
        bookings,
        appsScriptUrl,
        siteConfig: derivedSiteConfig,
        adminSession,
        adminModalOpen,
        openAdminModal,
        closeAdminModal,
        setAdminSession,
        logoutAdmin,
        setAppsScriptUrl,
        saveContent,
        saveGallery,
        addBooking,
        updateBookingStatus,
        refreshFromRemote,
        resetDefaults,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}

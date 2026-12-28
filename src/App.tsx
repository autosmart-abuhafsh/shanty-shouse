import { useCallback, useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { ThemeProvider } from './context/ThemeContext';
import type { VillaPhoto } from './data/galleryData';
import type { BookingRecord } from './services/appsScriptClient';
import { SplashScreen } from './components/SplashScreen';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { NightViewSection } from './components/NightViewSection';
import { AccommodationSection } from './components/AccommodationSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { MomentsSection } from './components/MomentsSection';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import { LocationSection } from './components/LocationSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { LightboxModal } from './components/LightboxModal';
import { BookingVoucherModal } from './components/BookingVoucherModal';
import { AdminPortalModal } from './components/AdminPortalModal';

function ShantysHouseApp() {
  const { gallery, siteConfig } = useSiteData();
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    photos: VillaPhoto[];
    index: number;
  }>({
    isOpen: false,
    photos: [],
    index: 0,
  });

  const [voucherBooking, setVoucherBooking] = useState<BookingRecord | null>(null);

  const openCollection = useCallback((photos: VillaPhoto[], index: number) => {
    setLightboxState({ isOpen: true, photos, index });
  }, []);

  const openSinglePhoto = useCallback(
    (photo: VillaPhoto) => {
      const idx = gallery.findIndex((item) => item.id === photo.id);
      setLightboxState({
        isOpen: true,
        photos: gallery,
        index: idx >= 0 ? idx : 0,
      });
    },
    [gallery]
  );

  const closeLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const changeLightboxIndex = useCallback((newIndex: number) => {
    setLightboxState((prev) => ({ ...prev, index: newIndex }));
  }, []);

  return (
    <div className="min-h-screen bg-[#F3EFE7] text-[#151515] transition-colors duration-300 dark:bg-[#111111] dark:text-[#F3EFE7]">
      <SplashScreen brandName={siteConfig.brandName} tagline={siteConfig.tagline} />
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection onOpenPhoto={openSinglePhoto} />
        <NightViewSection onOpenCollection={openCollection} />
        <AccommodationSection onOpenCollection={openCollection} />
        <FacilitiesSection />
        <MomentsSection onOpenPhoto={openSinglePhoto} />
        <GallerySection onOpenCollection={openCollection} />
        <ReviewsSection />
        <LocationSection />
        <BookingSection onPreviewVoucher={setVoucherBooking} />
      </main>
      <Footer />
      <FloatingWhatsApp />

      <LightboxModal
        photos={lightboxState.photos}
        currentIndex={lightboxState.index}
        isOpen={lightboxState.isOpen}
        onClose={closeLightbox}
        onChangeIndex={changeLightboxIndex}
      />

      <BookingVoucherModal
        booking={voucherBooking}
        onClose={() => setVoucherBooking(null)}
      />

      <AdminPortalModal onPreviewVoucher={setVoucherBooking} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SiteDataProvider>
          <ShantysHouseApp />
        </SiteDataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

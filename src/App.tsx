import { useCallback, useState } from 'react';
import { VILLA_PHOTOS, type VillaPhoto } from './data/galleryData';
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

export default function App() {
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    photos: VillaPhoto[];
    index: number;
  }>({
    isOpen: false,
    photos: VILLA_PHOTOS,
    index: 0,
  });

  const openCollection = useCallback((photos: VillaPhoto[], index: number) => {
    setLightboxState({
      isOpen: true,
      photos,
      index,
    });
  }, []);

  const openSinglePhoto = useCallback((photo: VillaPhoto) => {
    const idx = VILLA_PHOTOS.findIndex((item) => item.id === photo.id);
    setLightboxState({
      isOpen: true,
      photos: VILLA_PHOTOS,
      index: idx >= 0 ? idx : 0,
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const changeLightboxIndex = useCallback((newIndex: number) => {
    setLightboxState((prev) => ({ ...prev, index: newIndex }));
  }, []);

  return (
    <div className="min-h-screen bg-[#F3EFE7] text-[#151515]">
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
        <BookingSection />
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
    </div>
  );
}

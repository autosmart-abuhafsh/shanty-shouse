import { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface SplashScreenProps {
  brandName: string;
  tagline: string;
  onFinish?: () => void;
}

const SPLASH_DURATION_MS = 3500; // Within 3–5 seconds as requested
const FADE_OUT_MS = 550;

export function SplashScreen({ brandName, tagline, onFinish }: SplashScreenProps) {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'done';
    return 'visible';
  });

  useEffect(() => {
    if (phase === 'done') {
      onFinish?.();
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, SPLASH_DURATION_MS);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onFinish?.();
    }, SPLASH_DURATION_MS + FADE_OUT_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase, onFinish]);

  const handleSkip = () => {
    setPhase('fading');
    window.setTimeout(() => {
      setPhase('done');
      onFinish?.();
    }, 320);
  };

  if (phase === 'done') return null;

  return (
    <div
      role="status"
      aria-label={`Loading ${brandName}`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#121212] text-white transition-opacity duration-500 ease-out ${
        phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="animate-splash-scale flex flex-col items-center px-6 text-center">
        <BrandLogo size={92} animated />

        <h1 className="font-serif-display mt-6 text-3xl font-medium tracking-[0.2em] text-white uppercase sm:text-4xl">
          {brandName}
        </h1>

        <p className="mt-2.5 text-[11px] font-medium tracking-[0.28em] text-[#B99A68] uppercase">
          Bumiaji · Batu · East Java
        </p>

        <p className="font-serif-display mt-4 text-base italic text-[#F3EFE7]/70 sm:text-lg">
          {tagline}
        </p>

        {/* Minimalist hairline progress bar */}
        <div className="mt-8 h-px w-48 overflow-hidden bg-white/15 sm:w-56">
          <div className="animate-splash-bar h-full w-full bg-[#B99A68]" />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 text-[11px] font-medium tracking-[0.2em] text-white/45 uppercase transition-colors hover:text-[#B99A68]"
      >
        Skip
      </button>
    </div>
  );
}

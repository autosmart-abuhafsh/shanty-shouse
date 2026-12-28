import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  draggable?: boolean;
  darkSurface?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  draggable = false,
  darkSurface = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 p-6 text-center ${
          darkSurface
            ? 'bg-gradient-to-br from-[#1f1f1f] to-[#151515] text-[#F3EFE7]/60'
            : 'bg-gradient-to-br from-[#ebe5d9] to-[#dfd7c6] text-[#151515]/55'
        } ${className}`}
      >
        <ImageOff className="h-6 w-6 opacity-60" strokeWidth={1.25} aria-hidden="true" />
        <span className="max-w-[20ch] text-xs tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

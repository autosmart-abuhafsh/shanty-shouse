interface BrandLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  subtitle?: string;
}

/**
 * Bespoke architectural crest for Shanty's House.
 * Evokes the Balinese-Javanese pitched roofline, stone porch pillars,
 * hanging twilight lantern, and Batu highland horizon.
 */
export function BrandLogo({
  className = '',
  size = 38,
  animated = false,
  showWordmark = false,
  wordmarkClassName = '',
  subtitle,
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer architectural frame */}
        <path
          d="M12 29L32 13L52 29"
          stroke="#B99A68"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animated ? 'animate-splash-draw' : undefined}
        />
        {/* Upper Balinese-Javanese double-tier roof accent */}
        <path
          d="M7 31.5L32 11.5L57 31.5"
          stroke="#B99A68"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.6"
          className={animated ? 'animate-splash-draw' : undefined}
        />
        {/* Hanging evening lantern / star glow */}
        <line x1="32" y1="13" x2="32" y2="23" stroke="#D0B589" strokeWidth="1.25" />
        <path
          d="M32 23.5L35 28L32 32.5L29 28L32 23.5Z"
          fill="#B99A68"
          opacity="0.92"
        />
        {/* Villa stone pillars & terrace base */}
        <line
          x1="18"
          y1="29"
          x2="18"
          y2="46"
          stroke="#B99A68"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line
          x1="46"
          y1="29"
          x2="46"
          y2="46"
          stroke="#B99A68"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Subtle mountain ridge framing Batu valley */}
        <path
          d="M18 44L26 36.5L33 41.5L39 36L46 44"
          stroke="#D0B589"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        {/* Foundation double hairline */}
        <line x1="12" y1="46.5" x2="52" y2="46.5" stroke="#B99A68" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="51" x2="44" y2="51" stroke="#B99A68" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif-display font-medium tracking-[0.14em] uppercase whitespace-nowrap ${wordmarkClassName}`}
          >
            Shanty&apos;s House
          </span>
          {subtitle && (
            <span className="mt-1 text-[9px] font-medium tracking-[0.24em] text-[#B99A68] uppercase whitespace-nowrap">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

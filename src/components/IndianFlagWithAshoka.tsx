import type { SupportedLanguage } from '../types/compliance';
import { AshokaStambhaEmblem } from './AshokaStambhaEmblem';

interface IndianFlagWithAshokaProps {
  language: SupportedLanguage;
}

/**
 * Lightweight GPU-composited centerpiece pairing the stylized moving
 * Ashoka Stambha emblem with a gently flowing Indian National Flag
 * (Tiranga) and flowing "Vande Mataram" lettering beneath the flag.
 */
export function IndianFlagWithAshoka({ language }: IndianFlagWithAshokaProps) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  const localizedSubtitle =
    language === 'hi-IN'
      ? 'वन्दे मातरम्'
      : language === 'bn-IN'
        ? 'বন্দে মাতরম্'
        : null;

  return (
    <div className="flex flex-col items-center">
      {/* Unified flowing stage: Ashoka Stambha + Indian National Flag */}
      <div className="relative flex flex-col items-center justify-center gap-4 sm:flex-row sm:items-center sm:gap-6">
        {/* Moving Ashoka Stambha emblem flowing gently in rhythm with the flag */}
        <div className="flag-edge-ripple relative flex shrink-0 items-center justify-center">
          <div
            className="pointer-events-none absolute inset-1.5 rounded-full border border-[#E6CCD3]/90 bg-[#FDF2F4]/85 shadow-layer-sm"
            aria-hidden="true"
          />
          <AshokaStambhaEmblem size={132} variant="hero" />
        </div>

        {/* Flowing Indian National Flag + "Vande Mataram" directly underneath */}
        <div className="flex flex-col items-center">
          <div
            className="relative flex items-start select-none"
            role="img"
            aria-label="Flowing Indian National Flag with 24-spoke Ashoka Chakra"
          >
            {/* Brass/burgundy flagpole with finial */}
            <div className="relative z-10 flex flex-col items-center shrink-0">
              <div className="h-3 w-3 rounded-full border border-[#8A5A2B] bg-gradient-to-br from-[#FDE68A] to-[#B45309] shadow-xs" />
              <div className="h-[132px] w-1.5 rounded-full bg-gradient-to-r from-[#5A1E31] via-[#8E5B69] to-[#3B0A1A]" />
              <div className="h-1.5 w-4 rounded-full bg-[#3B0A1A]" />
            </div>

            {/* Waving 3:2 Tiranga cloth */}
            <div className="flag-cloth-wave relative -ml-0.5 mt-2 h-[106px] w-[159px] overflow-hidden rounded-r-md border border-[#3B0A1A]/15 shadow-layer-md sm:h-[112px] sm:w-[168px]">
              {/* Saffron top band */}
              <div className="h-1/3 w-full bg-[#FF9933]" />

              {/* White middle band with crisp rotating 24-spoke Ashoka Chakra */}
              <div className="relative flex h-1/3 w-full items-center justify-center bg-white">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="chakra-spin-gentle"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="32" r="24" stroke="#000080" strokeWidth="3.2" />
                  <circle cx="32" cy="32" r="4.2" fill="#000080" />
                  {spokes.map((deg) => (
                    <line
                      key={deg}
                      x1="32"
                      y1="8"
                      x2="32"
                      y2="32"
                      stroke="#000080"
                      strokeWidth="1.45"
                      transform={`rotate(${deg} 32 32)`}
                    />
                  ))}
                  {spokes.map((deg) => (
                    <circle
                      key={`dot-${deg}`}
                      cx="32"
                      cy="10"
                      r="1"
                      fill="#000080"
                      transform={`rotate(${deg + 7.5} 32 32)`}
                    />
                  ))}
                </svg>
              </div>

              {/* India Green bottom band */}
              <div className="h-1/3 w-full bg-[#138808]" />

              {/* Dual lightweight silk wave sheen overlays (zero blur, pure transform) */}
              <div
                className="flag-fold-shimmer pointer-events-none absolute inset-y-0 w-1/2"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 46%, rgba(15,23,42,0.12) 72%, rgba(255,255,255,0) 100%)',
                }}
                aria-hidden="true"
              />
              <div
                className="flag-fold-shimmer-delayed pointer-events-none absolute inset-y-0 w-2/5"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0) 100%)',
                }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Flowing "Vande Mataram" centered directly under the flag cloth */}
          <div className="mt-2 flex flex-col items-center pl-3">
            <span className="vande-mataram-flow font-display text-base font-semibold tracking-[0.14em] uppercase sm:text-lg">
              Vande Mataram
            </span>
            <div className="mt-0.5 flex h-0.5 w-28 overflow-hidden rounded-full bg-[#EAD8DD]" aria-hidden="true">
              <div className="h-full w-1/3 bg-[#FF9933]" />
              <div className="h-full w-1/3 bg-white" />
              <div className="h-full w-1/3 bg-[#138808]" />
            </div>
            {localizedSubtitle && (
              <span className="mt-1 text-xs font-medium tracking-wider text-[#5A1E31]">
                {localizedSubtitle}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

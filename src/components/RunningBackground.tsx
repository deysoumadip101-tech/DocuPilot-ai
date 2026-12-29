import { ASHOKA_STAMBH_IMAGE } from './AshokaStambhaEmblem';

/**
 * Lightweight, 60fps GPU-composited ambient background behind all pages.
 * Includes a softly animated Ashok Stambh watermark with pure pre-softened
 * radial gradients and transform-only motion (zero blur() filters).
 */
export function RunningBackground() {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#FFFBFA]"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      {/* Pre-softened warm blush radial glow layers (no blur() filter!) */}
      <div
        className="bg-orb-drift absolute -top-40 -left-40 h-[560px] w-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(249,206,218,0.52) 0%, rgba(252,232,236,0.22) 45%, transparent 72%)',
        }}
      />
      <div
        className="bg-orb-drift-slow absolute top-[30%] -right-44 h-[600px] w-[600px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,216,178,0.34) 0%, rgba(253,242,244,0.18) 48%, transparent 72%)',
        }}
      />
      <div
        className="bg-orb-drift-slow absolute -bottom-44 left-[22%] h-[520px] w-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(252,225,232,0.46) 0%, rgba(255,251,250,0.1) 50%, transparent 72%)',
        }}
      />

      {/* Transform-based smooth panning grid (never animates background-position) */}
      <div className="bg-grid-pan absolute -inset-12 opacity-60" />

      {/* Centered animated Ashok Stambh watermark behind all pages */}
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="relative flex h-[460px] w-[460px] items-center justify-center sm:h-[560px] sm:w-[560px]">
          <svg
            viewBox="0 0 320 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="ashoka-spin-slow absolute inset-0 h-full w-full opacity-[0.16]"
          >
            <circle cx="160" cy="160" r="146" stroke="#D97706" strokeWidth="1.2" strokeDasharray="5 5" />
            <circle cx="160" cy="160" r="126" stroke="#B91C3C" strokeWidth="1.6" />
            {spokes.map((deg) => (
              <line
                key={deg}
                x1="160"
                y1="34"
                x2="160"
                y2="52"
                stroke="#B91C3C"
                strokeWidth="1.4"
                strokeLinecap="round"
                transform={`rotate(${deg} 160 160)`}
              />
            ))}
          </svg>
          <div className="ashoka-bg-watermark-drift relative flex h-[74%] w-[74%] items-center justify-center opacity-[0.14] mix-blend-multiply">
            <img
              src={ASHOKA_STAMBH_IMAGE}
              alt=""
              draggable={false}
              className="h-full w-full object-contain"
              style={{
                clipPath: 'inset(1% 5% 1% 8%)',
                filter: 'brightness(1.14) contrast(1.28) saturate(1.18)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Gentle flowing blush sheen stripe */}
      <div className="bg-ribbon-run absolute -inset-[25%] opacity-45" />
    </div>
  );
}

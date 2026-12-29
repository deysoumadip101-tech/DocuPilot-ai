/**
 * Moving Ashok Stambh / Chakra emblem component using the user-provided
 * Ashok Stambh artwork for the hero centerpiece and subtle page watermarks.
 */
export const ASHOKA_STAMBH_IMAGE =
  '/assets/aistudio/500_F_1175125784_7sqvqOlcCfwPQTopmJr8oYZ9p4zoPRjj_338425c2.jpg';

interface AshokaStambhaEmblemProps {
  className?: string;
  size?: number;
  variant?: 'hero' | 'compact';
  imageOpacity?: number;
}

export function AshokaStambhaEmblem({
  className = '',
  size = 240,
  variant = 'hero',
  imageOpacity = 0.96,
}: AshokaStambhaEmblemProps) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);

  if (variant === 'compact') {
    return (
      <div
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full mix-blend-multiply ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <img
          src={ASHOKA_STAMBH_IMAGE}
          alt=""
          className="h-[118%] w-[118%] max-w-none object-cover object-center"
          style={{
            clipPath: 'inset(2% 6% 18% 8%)',
            filter: 'brightness(1.14) contrast(1.3) saturate(1.2)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none select-none relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Outer rotating Dharma-wheel inspired ring */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="ashoka-spin-slow absolute inset-0"
      >
        <circle cx="160" cy="160" r="148" stroke="#D97706" strokeOpacity="0.24" strokeWidth="1.5" />
        <circle cx="160" cy="160" r="134" stroke="#B91C3C" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="6 6" />
        <circle cx="160" cy="160" r="120" stroke="#B91C3C" strokeOpacity="0.22" strokeWidth="2" />

        {spokes.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 160 160)`}>
            <line
              x1="160"
              y1="42"
              x2="160"
              y2="136"
              stroke="#B91C3C"
              strokeOpacity="0.11"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="160" cy="40" r="2.4" fill="#D97706" fillOpacity="0.34" />
          </g>
        ))}
      </svg>

      {/* Center animated Ashok Stambh artwork (multiply on outer animated layer melts cream bg cleanly!) */}
      <div
        className="ashoka-stambh-breathe relative flex items-center justify-center mix-blend-multiply"
        style={{
          width: Math.round(size * 0.74),
          height: Math.round(size * 0.74),
          opacity: imageOpacity,
        }}
      >
        <img
          src={ASHOKA_STAMBH_IMAGE}
          alt="Ashok Stambh emblem"
          draggable={false}
          className="h-full w-full object-contain"
          style={{
            clipPath: 'inset(1% 5% 1% 8%)',
            filter: 'brightness(1.14) contrast(1.28) saturate(1.18)',
          }}
        />
      </div>
    </div>
  );
}

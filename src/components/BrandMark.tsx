import React, { useId } from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'color' | 'mono';
  framed?: boolean;
}

/**
 * Precision-constructed vector `B` monogram modeled on the uploaded brand sheet:
 * - Chamfered top wing flowing into optically balanced upper & lower bowls
 * - Parallel 58° forward-momentum diagonal slash strokes
 * - Hyperbolic 4-point golden impact spark
 * - Dual hairline cyan-to-amber frame with subtle obsidian ambient depth
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'h-7 w-7',
  variant = 'color',
  framed = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `bm-rim-${uid}`;
  const monoGrad = `bm-mono-${uid}`;
  const slashGrad = `bm-slash-${uid}`;
  const sparkGrad = `bm-spark-${uid}`;
  const glowTL = `bm-gtl-${uid}`;
  const glowBR = `bm-gbr-${uid}`;

  const isColor = variant === 'color';

  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {isColor && (
        <defs>
          <linearGradient id={rimGrad} x1="10" y1="10" x2="118" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="38%" stopColor="#2563EB" />
            <stop offset="68%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FDE047" />
          </linearGradient>
          <linearGradient id={monoGrad} x1="20" y1="30" x2="104" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="32%" stopColor="#3B82F6" />
            <stop offset="58%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <linearGradient id={slashGrad} x1="22" y1="106" x2="72" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="55%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id={sparkGrad} x1="90" y1="14" x2="114" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <radialGradient id={glowTL} cx="0%" cy="15%" r="65%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050811" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={glowBR} cx="100%" cy="85%" r="65%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#050811" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {framed && (
        <>
          <rect
            width="128"
            height="128"
            rx="30"
            fill={isColor ? '#060A14' : 'currentColor'}
            fillOpacity={isColor ? 1 : 0.08}
          />
          {isColor && (
            <>
              <rect width="128" height="128" rx="30" fill={`url(#${glowTL})`} />
              <rect width="128" height="128" rx="30" fill={`url(#${glowBR})`} />
            </>
          )}
          <rect
            x="3"
            y="3"
            width="122"
            height="122"
            rx="27"
            stroke={isColor ? `url(#${rimGrad})` : 'currentColor'}
            strokeWidth="2.5"
            strokeOpacity={isColor ? 0.92 : 0.25}
          />
          {isColor && (
            <rect
              x="8"
              y="8"
              width="112"
              height="112"
              rx="22"
              stroke="#FFFFFF"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
          )}
        </>
      )}

      <path
        d="M32 30 H73.5 C88.5 30 98 38.5 98 51.5 C98 59.8 92.6 66 84 68.5 C95.4 70.6 102.5 78.2 102.5 89 C102.5 102.6 91.2 110 74.5 110 H47 L56.5 96.5 H73.5 C81.6 96.5 86.8 92.8 86.8 86.2 C86.8 79.4 81.2 75.5 72.2 75.5 H64.2 L71.5 62.6 H73 C79.5 62.6 83.6 59 83.6 53 C83.6 46.8 79.2 43.2 72.2 43.2 H42.5 L32 30 Z"
        fill={isColor ? `url(#${monoGrad})` : 'currentColor'}
      />
      <path
        d="M21 108.5 L51.5 52.5 H63.2 L32.2 108.5 Z"
        fill={isColor ? `url(#${slashGrad})` : 'currentColor'}
      />
      <path
        d="M37.5 108.5 L63.2 61.5 H72.5 L46.2 108.5 Z"
        fill={isColor ? `url(#${monoGrad})` : 'currentColor'}
      />
      <path
        d="M101 13 C102.2 22.8 104.2 24.8 114 26 C104.2 27.2 102.2 29.2 101 39 C99.8 29.2 97.8 27.2 88 26 C97.8 24.8 99.8 22.8 101 13 Z"
        fill={isColor ? `url(#${sparkGrad})` : 'currentColor'}
      />
    </svg>
  );
};

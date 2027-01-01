import React, { useId } from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'color' | 'mono';
  framed?: boolean;
}

/**
 * Balamurugan S — Spiral Starlight Infinity Emblem
 * Bold Emerald Green (#10B981) & Cobalt Blue (#2563EB / #38BDF8) Infinity (∞)
 * wrapped by a continuous S-spiral starlight ribbon and graduated 4-point stars.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'h-7 w-7',
  variant = 'color',
  framed = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const greenLoop = `sp-g-${uid}`;
  const blueLoop = `sp-b-${uid}`;
  const spiralGrad = `sp-s-${uid}`;

  const isColor = variant === 'color';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {isColor && (
        <defs>
          <linearGradient id={greenLoop} x1="8" y1="18" x2="34" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>

          <linearGradient id={blueLoop} x1="30" y1="18" x2="56" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id={spiralGrad} x1="6" y1="48" x2="58" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="80%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#A7F3D0" />
          </linearGradient>
        </defs>
      )}

      {framed && (
        <rect
          width="64"
          height="64"
          rx="16"
          fill={isColor ? '#0B0D10' : 'currentColor'}
          fillOpacity={isColor ? 1 : 0.08}
        />
      )}

      {/* Back sweep of continuous spiral motion wrapping behind the Infinity */}
      <path
        d="M12 45 C4 36 8 20 20 14 C32 8 46 11 54 20"
        stroke={isColor ? `url(#${spiralGrad})` : 'currentColor'}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity={isColor ? 0.62 : 0.35}
      />

      {/* Left Sculpted Infinity Loop (Emerald Green) */}
      <path
        d="M32 32 C25 19.2 12.6 18.8 9.2 28.4 C5.8 38 14 48 25.4 41 C28.4 39.2 30.4 35.8 32 32 Z"
        stroke={isColor ? `url(#${greenLoop})` : 'currentColor'}
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right Sculpted Infinity Loop (Cobalt & Sky Blue) */}
      <path
        d="M32 32 C39 44.8 51.4 45.2 54.8 35.6 C58.2 26 50 16 38.6 23 C35.6 24.8 33.6 28.2 32 32 Z"
        stroke={isColor ? `url(#${blueLoop})` : 'currentColor'}
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Front helical spiral motion coiling across the Infinity */}
      <path
        d="M54 20 C61 29 56 44 43 50 C31 55 19 52 12 45"
        stroke={isColor ? `url(#${spiralGrad})` : 'currentColor'}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeOpacity={isColor ? 0.85 : 0.55}
      />
      <path
        d="M20 22 C28 16 39 18 46 26"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity={isColor ? 0.45 : 0.25}
      />

      {/* Graduated stars trailing along the spiral orbit */}
      <path
        d="M52 11 C52.5 14.2 53.3 15 56.5 15.5 C53.3 16 52.5 16.8 52 20 C51.5 16.8 50.7 16 47.5 15.5 C50.7 15 51.5 14.2 52 11 Z"
        fill={isColor ? '#FBBF24' : 'currentColor'}
      />
      <path
        d="M14 45 C14.4 47.5 15 48.1 17.5 48.5 C15 48.9 14.4 49.5 14 52 C13.6 49.5 13 48.9 10.5 48.5 C13 48.1 13.6 47.5 14 45 Z"
        fill={isColor ? '#34D399' : 'currentColor'}
      />
      <circle cx="38" cy="11.5" r="1.9" fill={isColor ? '#38BDF8' : 'currentColor'} />
      <circle cx="28" cy="53" r="1.8" fill={isColor ? '#FBBF24' : 'currentColor'} />
      <circle cx="56.5" cy="36" r="1.6" fill={isColor ? '#38BDF8' : 'currentColor'} />
      <circle cx="8" cy="24" r="1.5" fill={isColor ? '#34D399' : 'currentColor'} />
    </svg>
  );
};

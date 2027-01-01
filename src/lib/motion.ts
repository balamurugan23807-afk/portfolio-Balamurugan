export const EMPHASIZED_EASE = [0.2, 0, 0, 1] as const;

export const EMPHASIZED_TRANSITION = {
  duration: 0.25,
  ease: EMPHASIZED_EASE,
} as const;

export const LAYOUT_TRANSITION = {
  duration: 0.3,
  ease: EMPHASIZED_EASE,
} as const;

// Zero-bounce weighted springs (better-motion)
export const UI_SPRING = {
  type: 'spring' as const,
  duration: 0.32,
  bounce: 0,
};

export const TAB_SPRING = {
  type: 'spring' as const,
  duration: 0.38,
  bounce: 0,
};

export const PANEL_SPRING = {
  type: 'spring' as const,
  duration: 0.42,
  bounce: 0,
};

export const TACTILE_SPRING = {
  type: 'spring' as const,
  duration: 0.26,
  bounce: 0,
};

export const SPATIAL_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 28,
} as const;

export const TILT_SPRING = {
  type: 'spring',
  stiffness: 260,
  damping: 24,
} as const;

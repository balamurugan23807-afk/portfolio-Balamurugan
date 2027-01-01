import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { EMPHASIZED_TRANSITION, SPATIAL_SPRING } from '../lib/motion';
import { usePhysics } from '../context/PhysicsContext';

export type ExpressiveVariant = 'primary' | 'tonal' | 'emerald-tonal' | 'cobalt-tonal';
export type ExpressiveSize = 'sm' | 'md';

interface ExpressiveButtonBaseProps {
  children: React.ReactNode;
  variant?: ExpressiveVariant;
  size?: ExpressiveSize;
  className?: string;
  ariaLabel?: string;
  testId?: string;
}

interface ExpressiveButtonAsButton extends ExpressiveButtonBaseProps {
  href?: undefined;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

interface ExpressiveButtonAsLink extends ExpressiveButtonBaseProps {
  href: string;
  target?: string;
  rel?: string;
  download?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export type ExpressiveButtonProps = ExpressiveButtonAsButton | ExpressiveButtonAsLink;

const VARIANT_STYLES: Record<ExpressiveVariant, string> = {
  primary:
    'bg-[var(--accent-emerald)] text-[var(--accent-emerald-fg)] border border-transparent shadow-sm',
  tonal:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)]',
  'emerald-tonal':
    'bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)] border border-[var(--accent-emerald-border)]',
  'cobalt-tonal':
    'bg-[var(--accent-cobalt-bg)] text-[var(--accent-cobalt)] border border-[var(--accent-cobalt-border)]',
};

const SIZE_STYLES: Record<ExpressiveSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
};

export const ExpressiveButton: React.FC<ExpressiveButtonProps> = (props) => {
  const {
    children,
    variant = 'tonal',
    size = 'md',
    className = '',
    ariaLabel,
    testId,
  } = props;
  const { prefersReducedMotion } = usePhysics();
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const morphedRadius = prefersReducedMotion ? 28 : hovered || pressed ? 16 : 28;

  const commonClassName = `relative inline-flex items-center justify-center overflow-hidden font-medium select-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-emerald)]/40 ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}`;

  const stateLayer = (
    <motion.span
      aria-hidden="true"
      animate={{ opacity: pressed ? 0.14 : hovered ? 0.08 : 0 }}
      transition={EMPHASIZED_TRANSITION}
      className="pointer-events-none absolute inset-0 bg-current"
    />
  );

  if (typeof props.href === 'string') {
    return (
      <motion.a
        href={props.href}
        target={props.target}
        rel={props.rel}
        download={props.download}
        onClick={props.onClick}
        aria-label={ariaLabel}
        data-testid={testId}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          setPressed(false);
        }}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        animate={{ borderRadius: morphedRadius }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={SPATIAL_SPRING}
        style={{ borderRadius: 28 }}
        className={commonClassName}
      >
        {stateLayer}
        <span className="relative z-10 inline-flex items-center gap-[inherit]">
          {children}
        </span>
      </motion.a>
    );
  }

  return (
    <motion.button
      type={props.type ?? 'button'}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-label={ariaLabel}
      data-testid={testId}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      animate={{ borderRadius: morphedRadius }}
      whileTap={prefersReducedMotion || props.disabled ? undefined : { scale: 0.96 }}
      transition={SPATIAL_SPRING}
      style={{ borderRadius: 28 }}
      className={`${commonClassName} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {stateLayer}
      <span className="relative z-10 inline-flex items-center gap-[inherit]">
        {children}
      </span>
    </motion.button>
  );
};

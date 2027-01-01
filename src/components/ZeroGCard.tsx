import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePhysics } from '../context/PhysicsContext';
import { RoleZone } from '../data/portfolioData';
import { EMPHASIZED_EASE, SPATIAL_SPRING, TILT_SPRING } from '../lib/motion';
import { useSafeReveal } from './MotionPrimitives';

interface ZeroGCardProps {
  children: React.ReactNode;
  className?: string;
  roleZone?: RoleZone;
  driftOffset?: number;
  maxTilt?: number;
  interactive?: boolean;
  onClick?: () => void;
}

const ROLE_HOVER_BORDER: Record<RoleZone, string> = {
  emerald: 'hover:border-[var(--accent-emerald-border)]',
  cobalt: 'hover:border-[var(--accent-cobalt-border)]',
  amber: 'hover:border-[var(--accent-amber-border)]',
  violet: 'hover:border-[var(--accent-violet-border)]',
};

const ROLE_SPECULAR_GLOW: Record<RoleZone, string> = {
  emerald: 'var(--accent-emerald-bg)',
  cobalt: 'var(--accent-cobalt-bg)',
  amber: 'var(--accent-amber-bg)',
  violet: 'var(--accent-violet-bg)',
};

export const ZeroGCard: React.FC<ZeroGCardProps> = ({
  children,
  className = '',
  roleZone = 'emerald',
  driftOffset = 0,
  maxTilt = 4.2,
  interactive = false,
  onClick,
}) => {
  const { prefersReducedMotion } = usePhysics();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(wrapperRef);

  const tiltEnabled = !prefersReducedMotion;

  // MotionValues keep hover tilt & lift at 60-120fps with zero React re-renders
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawLiftY = useMotionValue(0);
  const rawGlowOpacity = useMotionValue(0);

  const springRotateX = useSpring(rawRotateX, TILT_SPRING);
  const springRotateY = useSpring(rawRotateY, TILT_SPRING);
  const springLiftY = useSpring(rawLiftY, TILT_SPRING);
  const springGlowOpacity = useSpring(rawGlowOpacity, { stiffness: 280, damping: 30 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    const tiltY = (relX - 0.5) * 2 * maxTilt;
    const tiltX = -(relY - 0.5) * 2 * maxTilt;

    rawRotateX.set(tiltX);
    rawRotateY.set(tiltY);
    rawLiftY.set(-4);
    rawGlowOpacity.set(0.8);

    cardRef.current.style.setProperty('--glow-x', `${(relX * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--glow-y', `${(relY * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawLiftY.set(0);
    rawGlowOpacity.set(0);
  };

  return (
    <motion.div
      ref={wrapperRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={
        prefersReducedMotion || visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 18, scale: 0.985 }
      }
      transition={{
        ...SPATIAL_SPRING,
        opacity: { duration: 0.32, ease: EMPHASIZED_EASE },
        delay: prefersReducedMotion ? 0 : Math.min(Math.sqrt(Math.max(0, driftOffset)) * 0.055, 0.2),
      }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileTap={interactive && tiltEnabled ? { scale: 0.985 } : undefined}
        style={
          {
            transformStyle: 'preserve-3d',
            rotateX: tiltEnabled ? springRotateX : 0,
            rotateY: tiltEnabled ? springRotateY : 0,
            y: tiltEnabled ? springLiftY : 0,
            '--glow-x': '50%',
            '--glow-y': '50%',
          } as React.CSSProperties
        }
        className={`group/zerocard relative h-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 shadow-[var(--shadow-card)] backdrop-blur-sm transition-[background-color,border-color,box-shadow] duration-250 ease-[cubic-bezier(0.2,0,0,1)] hover:shadow-[var(--shadow-card-hover)] ${ROLE_HOVER_BORDER[roleZone]} ${className}`}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            opacity: tiltEnabled ? springGlowOpacity : 0,
            background: `radial-gradient(320px circle at var(--glow-x) var(--glow-y), ${ROLE_SPECULAR_GLOW[roleZone]}, transparent 68%)`,
          }}
        />
        {/* Delicate top specular edge hairline (Google Material 3 Expressive surface polish) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px rounded-full"
          style={{
            opacity: tiltEnabled ? springGlowOpacity : 0,
            background: `linear-gradient(90deg, transparent, var(--border-hairline-strong), transparent)`,
          }}
        />
        <div
          className="relative z-10 h-full"
          style={{ transform: 'translateZ(0px)' }}
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
};

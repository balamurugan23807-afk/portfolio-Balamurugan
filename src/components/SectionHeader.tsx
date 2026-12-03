import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { RoleZone } from '../data/portfolioData';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_EASE } from '../lib/motion';
import { useSafeReveal } from './MotionPrimitives';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  roleZone: RoleZone;
}

const EYEBROW_STYLE: Record<RoleZone, string> = {
  emerald:
    'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]',
  cobalt:
    'border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] text-[var(--accent-cobalt)]',
  amber:
    'border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]',
  violet:
    'border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] text-[var(--accent-violet)]',
};

const LINE_STYLE: Record<RoleZone, string> = {
  emerald: 'bg-[var(--accent-emerald)]',
  cobalt: 'bg-[var(--accent-cobalt)]',
  amber: 'bg-[var(--accent-amber)]',
  violet: 'bg-[var(--accent-violet)]',
};

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  roleZone,
}) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(ref);

  const show = prefersReducedMotion || visible;

  return (
    <div ref={ref} className="mb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.34, ease: EMPHASIZED_EASE }}
            className={`inline-block rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-widest uppercase ${EYEBROW_STYLE[roleZone]}`}
          >
            {eyebrow}
          </motion.span>
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, filter: 'blur(5px)' }}
            animate={
              show
                ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                : { opacity: 0, y: 18, filter: 'blur(5px)' }
            }
            transition={{ duration: 0.44, ease: EMPHASIZED_EASE, delay: 0.055 }}
            className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            {title}
          </motion.h2>
        </div>

        {subtitle && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.38, ease: EMPHASIZED_EASE, delay: 0.115 }}
            className="font-mono text-xs text-[var(--text-secondary)]"
          >
            {subtitle}
          </motion.p>
        )}
      </div>

      {/* Coordinated accent hairline sweep */}
      <motion.div
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={show ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.52, ease: EMPHASIZED_EASE, delay: 0.13 }}
        style={{ transformOrigin: '0% 50%' }}
        className={`mt-4 h-[2px] w-28 rounded-full ${LINE_STYLE[roleZone]}`}
      />
    </div>
  );
};

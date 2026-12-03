import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RoleZone } from '../data/portfolioData';
import { EMPHASIZED_EASE, SPATIAL_SPRING } from '../lib/motion';
import { LivingStageId, useLivingCurrent } from '../context/LivingCurrentContext';
import { usePhysics } from '../context/PhysicsContext';

interface JourneyStep {
  id: LivingStageId;
  num: string;
  label: string;
  roleZone: RoleZone;
}

const STEPS: JourneyStep[] = [
  { id: 'top', num: '01', label: 'Hero', roleZone: 'emerald' },
  { id: 'story', num: '02', label: 'About', roleZone: 'violet' },
  { id: 'experience', num: '03', label: 'Experience', roleZone: 'cobalt' },
  { id: 'projects', num: '04', label: 'Projects', roleZone: 'emerald' },
  { id: 'skills', num: '05', label: 'Skills', roleZone: 'cobalt' },
  { id: 'leadership', num: '06', label: 'Leadership', roleZone: 'amber' },
  { id: 'vault', num: '07', label: 'Vault', roleZone: 'violet' },
  { id: 'connect', num: '08', label: 'Connect', roleZone: 'amber' },
];

const ACTIVE_PILL_STYLE: Record<RoleZone, string> = {
  emerald:
    'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]',
  cobalt:
    'border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] text-[var(--accent-cobalt)]',
  amber:
    'border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]',
  violet:
    'border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] text-[var(--accent-violet)]',
};

const DOT_STYLE: Record<RoleZone, string> = {
  emerald: 'bg-[var(--accent-emerald)]',
  cobalt: 'bg-[var(--accent-cobalt)]',
  amber: 'bg-[var(--accent-amber)]',
  violet: 'bg-[var(--accent-violet)]',
};

export const GuidedRail: React.FC = () => {
  const { activeStage, jumpToStage } = useLivingCurrent();
  const { prefersReducedMotion } = usePhysics();

  return (
    <aside
      aria-label="Guided journey navigation"
      data-testid="guided-rail"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 lg:flex xl:right-6"
    >
      {STEPS.map((step) => {
        const isActive = activeStage === step.id;
        return (
          <motion.button
            key={step.id}
            type="button"
            layout
            onClick={() => jumpToStage(step.id)}
            transition={SPATIAL_SPRING}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            aria-current={isActive ? 'step' : undefined}
            data-testid={`rail-step-${step.id}`}
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-wider shadow-xs backdrop-blur-md transition-colors duration-200 ${
              isActive
                ? ACTIVE_PILL_STYLE[step.roleZone]
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 text-[var(--text-secondary)] hover:border-[var(--border-hairline-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-transform duration-200 ${
                isActive ? `scale-125 ${DOT_STYLE[step.roleZone]}` : 'bg-[var(--text-secondary)]/40'
              }`}
            />
            <span>{step.num}</span>
            <AnimatePresence initial={false}>
              {isActive && (
                <motion.span
                  key="rail-label"
                  initial={prefersReducedMotion ? false : { opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, width: 0 }}
                  transition={{ duration: 0.22, ease: EMPHASIZED_EASE }}
                  className="overflow-hidden whitespace-nowrap uppercase"
                >
                  {step.label}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </aside>
  );
};

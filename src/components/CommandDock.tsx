import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, FileText, Github, Linkedin, Search } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { EMPHASIZED_EASE, SPATIAL_SPRING } from '../lib/motion';
import { usePhysics } from '../context/PhysicsContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';

interface CommandDockProps {
  onOpenResume: () => void;
  onOpenSearch: () => void;
}

export const CommandDock: React.FC<CommandDockProps> = ({
  onOpenResume,
  onOpenSearch,
}) => {
  const { prefersReducedMotion } = usePhysics();
  const { jumpToStage } = useLivingCurrent();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setVisible(window.scrollY > 320);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.28, ease: EMPHASIZED_EASE }
          }
          data-testid="command-dock"
          className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-center justify-center px-4"
        >
          {/* Frosted Glass Pill Dock */}
          <nav
            aria-label="Quick command dock"
            className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 p-1.5 shadow-2xl backdrop-blur-md sm:gap-2 sm:px-2.5"
          >
            <motion.a
              whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={SPATIAL_SPRING}
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
            >
              <Github className="h-4 w-4 text-[var(--text-primary)]" />
              <span className="hidden sm:inline">GitHub</span>
            </motion.a>

            <motion.a
              whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={SPATIAL_SPRING}
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
            >
              <Linkedin className="h-4 w-4 text-[var(--text-primary)]" />
              <span className="hidden sm:inline">LinkedIn</span>
            </motion.a>

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={SPATIAL_SPRING}
              onClick={onOpenResume}
              aria-label="Open Resume PDF"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
            >
              <FileText className="h-4 w-4 text-[var(--text-primary)]" />
              <span className="hidden sm:inline">Resume</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={SPATIAL_SPRING}
              onClick={onOpenSearch}
              aria-label="Quick jump search"
              data-testid="dock-search-btn"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
            >
              <Search className="h-4 w-4 text-[var(--text-primary)]" />
            </motion.button>

            <div className="h-5 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={SPATIAL_SPRING}
              onClick={() => jumpToStage('connect')}
              aria-label="Jump to Let's Connect section"
              data-testid="dock-connect-btn"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--accent-emerald)] transition-colors duration-200"
            >
              <span>Connect</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </motion.button>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

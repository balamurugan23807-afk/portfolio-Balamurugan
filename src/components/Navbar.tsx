import React, { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { LivingStageId, useLivingCurrent } from '../context/LivingCurrentContext';
import { SPATIAL_SPRING } from '../lib/motion';
import { BrandMark } from './BrandMark';

const NAV_SECTIONS: Array<{ id: LivingStageId; label: string }> = [
  { id: 'story', label: 'About' },
  { id: 'experience', label: 'Internships' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'vault', label: 'Credentials' },
];

export const Navbar: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const { theme, toggleTheme } = useTheme();
  const { activeStage, jumpToStage } = useLivingCurrent();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  const handleThemeSwitch = (
    target: 'light' | 'dark',
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (theme === target) return;
    toggleTheme({ x: e.clientX, y: e.clientY });
  };

  const handleNavClick = (id: LivingStageId) => {
    setMobileMenuOpen(false);
    // Wait for mobile menu height collapse to start so sticky header reflow never cancels scroll
    window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      jumpToStage(id);
    }, 120);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/88 backdrop-blur-md transition-colors duration-250">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left Wordmark */}
        <a
          href="#top"
          className="group inline-flex shrink-0 items-center gap-2.5 font-mono text-xs font-semibold tracking-wider text-[var(--text-primary)] transition-transform duration-150 active:scale-[0.98] sm:text-sm"
        >
          <BrandMark className="h-7 w-7 transition-transform duration-200 group-hover:scale-105" />
          <span>{PROFILE.handle}</span>
        </a>

        {/* Desktop Center Section Links with Active Sliding Pill */}
        <nav aria-label="Primary sections" className="hidden items-center gap-1 lg:flex">
          {NAV_SECTIONS.map((sec) => {
            const isActive = activeStage === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={`relative rounded-full px-3 py-1.5 text-xs font-medium tracking-wide transition-colors active:scale-[0.98] ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-section"
                    transition={SPATIAL_SPRING}
                    className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xs"
                  />
                )}
                <span className="relative z-10">{sec.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Clean Light/Dark Switch + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Color theme switcher"
            className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-track)] p-1"
          >
            <button
              type="button"
              onClick={(e) => handleThemeSwitch('light', e)}
              aria-pressed={theme === 'light'}
              aria-label="Switch to Light Mode"
              data-testid="theme-light-btn"
              className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-200 active:scale-[0.96] ${
                theme === 'light'
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {theme === 'light' && (
                <motion.span
                  layoutId="theme-active-pill"
                  transition={SPATIAL_SPRING}
                  className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xs"
                />
              )}
              <Sun className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10 hidden sm:inline">Light</span>
            </button>

            <button
              type="button"
              onClick={(e) => handleThemeSwitch('dark', e)}
              aria-pressed={theme === 'dark'}
              aria-label="Switch to Dark Mode"
              data-testid="theme-dark-btn"
              className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-200 active:scale-[0.96] ${
                theme === 'dark'
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {theme === 'dark' && (
                <motion.span
                  layoutId="theme-active-pill"
                  transition={SPATIAL_SPRING}
                  className="absolute inset-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-xs"
                />
              )}
              <Moon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10 hidden sm:inline">Dark</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            data-testid="mobile-menu-btn"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs transition-colors hover:bg-[var(--bg-inset)] active:scale-[0.96] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.nav
            key="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
            aria-label="Mobile sections"
            className="overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 px-4 py-3.5">
              {NAV_SECTIONS.map((sec) => {
                const isActive = activeStage === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleNavClick(sec.id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left font-mono text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                      isActive
                        ? 'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)]'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Scroll Progress Hairline */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-gradient-to-r from-[var(--accent-emerald)] via-[var(--accent-cobalt)] to-[var(--accent-emerald)]"
        />
      )}
    </header>
  );
};

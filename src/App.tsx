import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { LayoutGroup } from 'framer-motion';
import { PhysicsProvider, usePhysics } from './context/PhysicsContext';
import { ThemeProvider } from './context/ThemeContext';
import { LivingCurrentProvider } from './context/LivingCurrentContext';
import { CursorSpotlight } from './components/CursorSpotlight';
import { SwarmIntro } from './components/SwarmIntro';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { ProjectBento } from './components/ProjectBento';
import { LeadershipGrid } from './components/LeadershipGrid';
import { CertificateVault } from './components/CertificateVault';
import { ConnectSection } from './components/ConnectSection';
import { GuidedRail } from './components/GuidedRail';
import { CommandDock } from './components/CommandDock';
import { CommandPalette } from './components/CommandPalette';
import { ResumeModal } from './components/ResumeModal';
import { BrandMark } from './components/BrandMark';
import { PortfolioBot } from './components/PortfolioBot';
import { PROFILE } from './data/portfolioData';

// Lazy-load secondary 3D scenes to keep initial interactive bundle light
const LivingCurrentCanvas = lazy(() =>
  import('./components/LivingCurrentCanvas').then((m) => ({ default: m.LivingCurrentCanvas }))
);
const AboutStory = lazy(() =>
  import('./components/AboutStory').then((m) => ({ default: m.AboutStory }))
);
const SkillsSection = lazy(() =>
  import('./components/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);

const PortfolioShell: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  // Mandatory automatic Swarm Intro on every page load (respects reduced motion)
  const [introActive, setIntroActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (prefersReducedMotion && introActive) {
      setIntroActive(false);
    }
  }, [prefersReducedMotion, introActive]);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  const handleCompleteIntro = useCallback(() => {
    setIntroActive(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (prefersReducedMotion) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      setIntroActive(true);
    }, 260);
  }, [prefersReducedMotion]);

  return (
    <LayoutGroup>
      <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Keyboard Skip-to-Content Link (WCAG 2.2) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:border focus:border-[var(--accent-emerald-border)] focus:bg-[var(--bg-surface)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[var(--text-primary)] focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>

        {/* Pastel atmosphere + touch-safe GPU cursor ambient spotlight */}
        <CursorSpotlight />

        {/* THE LIVING CURRENT — Shared continuous 3D energy pathway across all 8 sections */}
        <Suspense fallback={null}>
          <LivingCurrentCanvas />
        </Suspense>

        {/* Mandatory Swarm Assembly Intro -> Hero Central Portrait Glide */}
        <SwarmIntro active={introActive} onComplete={handleCompleteIntro} />

        <div className="relative z-10">
          <Navbar />

          <main id="main-content" tabIndex={-1} className="focus:outline-none">
            <Hero introDone={!introActive} />
            <Suspense fallback={<div className="h-48" />}>
              <AboutStory />
            </Suspense>
            <ExperienceTimeline />
            <ProjectBento />
            <Suspense fallback={<div className="h-64" />}>
              <SkillsSection />
            </Suspense>
            <LeadershipGrid />
            <CertificateVault />
            <ConnectSection />
          </main>

          <footer className="border-t border-[var(--border-hairline)] pb-36 pt-10">
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 font-mono text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
              <div className="inline-flex items-center gap-2.5">
                <BrandMark className="h-6 w-6" />
                <span className="font-semibold text-[var(--text-primary)]">
                  {PROFILE.handle}
                </span>{' '}
                • <span>KANIYUR, TAMIL NADU, INDIA</span>
              </div>
              <div>
                <span>JAVA • PYTHON • SQL • N8N WORKFLOW AUTOMATION • </span>
                <span className="font-semibold text-[var(--accent-emerald)]">
                  SYSTEMS ONLINE
                </span>
              </div>
            </div>
          </footer>
        </div>

        <GuidedRail />
        <CommandDock
          onOpenResume={() => setResumeOpen(true)}
          onOpenSearch={() => setPaletteOpen(true)}
        />
        <PortfolioBot onOpenResume={() => setResumeOpen(true)} />
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onOpenResume={() => setResumeOpen(true)}
          onReplayIntro={handleReplayIntro}
        />
        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      </div>
    </LayoutGroup>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PhysicsProvider>
        <LivingCurrentProvider>
          <PortfolioShell />
        </LivingCurrentProvider>
      </PhysicsProvider>
    </ThemeProvider>
  );
};

export default App;

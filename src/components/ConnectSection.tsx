import React from 'react';
import { motion } from 'framer-motion';
import { Download, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';
import { ExpressiveButton } from './ExpressiveButton';
import { ScrollReveal } from './MotionPrimitives';
import { EMPHASIZED_EASE } from '../lib/motion';

export const ConnectSection: React.FC = () => {
  const { isLight } = useTheme();
  const { prefersReducedMotion } = usePhysics();
  const { activeStage } = useLivingCurrent();
  const isArrived = activeStage === 'connect';
  const breatheClass = prefersReducedMotion ? '' : 'animate-mesh-breathe';
  const spinClass = prefersReducedMotion ? '' : 'animate-conic-spin';

  return (
    <section
      id="connect"
      className="relative overflow-hidden py-16 sm:py-24"
    >
      {/* Slow-breathing colorful pastel mesh gradient in Light Mode */}
      {isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className={`${breatheClass} absolute left-10 top-6 h-64 w-64 rounded-full bg-[#D1FAE5]/40 blur-3xl`} />
          <div
            className={`${breatheClass} absolute right-12 top-4 h-72 w-72 rounded-full bg-[#DBEAFE]/40 blur-3xl`}
            style={{ animationDelay: '3s' }}
          />
          <div
            className={`${breatheClass} absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#FEF3C7]/35 blur-3xl`}
            style={{ animationDelay: '6s' }}
          />
          <div
            className={`${breatheClass} absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-[#EDE9FE]/40 blur-3xl`}
            style={{ animationDelay: '9s' }}
          />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal yOffset={24}>
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: isArrived ? 1.008 : 1,
                  }
            }
            transition={{ duration: 0.65, ease: EMPHASIZED_EASE }}
            className="relative overflow-hidden rounded-3xl p-[2px] shadow-[var(--shadow-card-hover)]"
          >
            {/* Animated colorful gradient border */}
            {isLight ? (
              <div
                aria-hidden="true"
                className={`conic-role-ring ${spinClass} pointer-events-none absolute -inset-[80%]`}
              />
            ) : (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-500 ${
                  isArrived ? 'bg-emerald-400/20 opacity-100' : 'bg-white/[0.12] opacity-85'
                }`}
              />
            )}

            <div className="relative rounded-[22px] bg-[var(--bg-surface)] px-6 py-10 text-center sm:px-10 sm:py-14">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] px-3.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-[var(--accent-amber)] uppercase">
                Open To Collaborations &amp; Software Roles
              </span>

              <h2 className="mx-auto mt-4 max-w-[22ch] text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Let&apos;s Connect &amp; Build Something Real.
              </h2>

              <p className="mx-auto mt-3 max-w-[54ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Reach out directly for software engineering internships, Python &amp; SQL projects, or n8n AI workflow automation systems.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3.5 py-1 font-mono text-xs text-[var(--text-primary)]">
                <Mail className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
                <span>{PROFILE.email}</span>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <ExpressiveButton
                  href={`mailto:${PROFILE.email}`}
                  variant="primary"
                  testId="connect-email-btn"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Me</span>
                </ExpressiveButton>

                <ExpressiveButton
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="cobalt-tonal"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                </ExpressiveButton>

                <ExpressiveButton
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="tonal"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                </ExpressiveButton>

                <ExpressiveButton
                  href={PROFILE.resumeUrl}
                  download="Balamurugan_S_Resume.pdf"
                  variant="emerald-tonal"
                  className="font-mono"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume</span>
                </ExpressiveButton>
              </div>
            </div>
          </motion.div>
        </ScrollReveal>
      </div>
    </section>
  );
};

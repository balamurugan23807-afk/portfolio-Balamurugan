import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolioData';
import { ZeroGCard } from './ZeroGCard';
import { SectionHeader } from './SectionHeader';
import { SectionAmbient, useSafeReveal } from './MotionPrimitives';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_EASE } from '../lib/motion';

export const ExperienceTimeline: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineVisible = useSafeReveal(timelineRef);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.78', 'end 0.52'],
  });

  const smoothSpine = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx =
      latest >= 0.68 ? 2 : latest >= 0.34 ? 1 : latest >= 0.05 ? 0 : -1;
    setActiveMilestoneIdx((prev) => (prev === idx ? prev : idx));
  });

  return (
    <section
      id="experience"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <SectionAmbient variant="cobalt" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Industry Internships"
          title="Applied Engineering Experience"
          subtitle="R2C ACADEMY • ZEBOTO TECHNOLOGIES • NEELAVATH SOFTWARE SOLUTIONS"
          roleZone="cobalt"
        />

        {/* Centered Vertical Timeline connected by Progressive Cobalt Rail */}
        <div ref={timelineRef} className="mx-auto max-w-3xl">
          <div className="relative space-y-6 pl-6 sm:pl-9">
            {/* Subtle base rail track */}
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-[9px] top-3 w-0.5 rounded-full bg-[var(--accent-cobalt-border)]/45"
            />

            {/* Scroll-linked forward/reverse progressive energy spine */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? { scaleY: 1, transformOrigin: '50% 0%' }
                  : { scaleY: smoothSpine, transformOrigin: '50% 0%' }
              }
              className="absolute bottom-3 left-[9px] top-3 w-0.5 rounded-full bg-[var(--accent-cobalt)]"
            />

            {EXPERIENCES.map((exp, idx) => {
              const isMilestoneReached =
                prefersReducedMotion || (timelineVisible && activeMilestoneIdx >= idx);

              return (
                <div key={exp.id} className="relative">
                  <motion.span
                    aria-hidden="true"
                    initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                    animate={
                      prefersReducedMotion || timelineVisible
                        ? {
                            scale: isMilestoneReached ? 1.12 : 1,
                            opacity: 1,
                          }
                        : { scale: 0.5, opacity: 0 }
                    }
                    transition={{ duration: 0.35, ease: EMPHASIZED_EASE, delay: idx * 0.08 }}
                    className={`absolute -left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full border bg-[var(--bg-surface)] shadow-sm transition-colors duration-300 sm:-left-9 ${
                      isMilestoneReached
                        ? 'border-[var(--accent-cobalt)]'
                        : 'border-[var(--accent-cobalt-border)]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full transition-transform duration-300 ${
                        isMilestoneReached
                          ? 'scale-110 bg-[var(--accent-cobalt)]'
                          : 'scale-90 bg-[var(--accent-cobalt)]/45'
                      }`}
                    />
                  </motion.span>

                  <ZeroGCard roleZone="cobalt" driftOffset={idx} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--accent-cobalt)]">
                        {exp.period}
                      </span>
                      <span className="rounded-full border border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-cobalt)]">
                        {exp.moduleTag}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold text-[var(--text-primary)] sm:text-xl">
                      {exp.role}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
                      <Briefcase className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
                      <span>{exp.company}</span>
                    </p>

                    <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {exp.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {exp.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </ZeroGCard>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

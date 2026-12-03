import React from 'react';
import { ShieldCheck, TerminalSquare, Users } from 'lucide-react';
import { LEADERSHIP } from '../data/portfolioData';
import { ZeroGCard } from './ZeroGCard';
import { SectionHeader } from './SectionHeader';
import { SectionAmbient } from './MotionPrimitives';

const ICONS = [TerminalSquare, Users, ShieldCheck];

export const LeadershipGrid: React.FC = () => {
  return (
    <section
      id="leadership"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <SectionAmbient variant="amber" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Leadership & Technical Workshops"
          title="Developer Enablement & Peer Mentorship"
          subtitle="WORKSHOPS • MASTERCLASSES • SECURITY LABS"
          roleZone="amber"
        />

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
          {LEADERSHIP.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <ZeroGCard
                key={item.id}
                roleZone="amber"
                driftOffset={idx + 1}
                className="group min-h-[220px] p-5 sm:p-6"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--accent-amber)]">
                        {item.code}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)] transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                      {item.organization}
                    </p>
                    <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </ZeroGCard>
            );
          })}
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarCheck2,
  Database,
  Gauge,
  GitPullRequest,
  Play,
  Workflow,
} from 'lucide-react';
import { PROJECTS, ProjectItem, RoleZone } from '../data/portfolioData';
import { ZeroGCard } from './ZeroGCard';
import { ExpressiveButton } from './ExpressiveButton';
import { AnimatedCounter } from './AnimatedCounter';
import { SectionHeader } from './SectionHeader';
import { SectionAmbient } from './MotionPrimitives';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_TRANSITION, SPATIAL_SPRING } from '../lib/motion';

const BADGE_ROLE_STYLE: Record<RoleZone, string> = {
  emerald: 'text-[var(--accent-emerald)]',
  cobalt: 'text-[var(--accent-cobalt)]',
  amber: 'text-[var(--accent-amber)]',
  violet: 'text-[var(--accent-violet)]',
};

const QueryMindExplainPanel: React.FC = () => {
  const [indexed, setIndexed] = useState(false);

  return (
    <div
      className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5 font-mono text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
          <span className="text-[11px] font-semibold tracking-wider text-[var(--text-primary)]">
            SIMULATED EXPLAIN DEMONSTRATION
          </span>
        </div>

        {/* Connected Pill Group with layoutId */}
        <div
          role="group"
          aria-label="QueryMind index optimization toggle"
          className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5"
        >
          <button
            type="button"
            onClick={() => setIndexed(false)}
            aria-pressed={!indexed}
            data-testid="querymind-before-btn"
            className={`relative rounded-full px-2.5 py-1 text-[11px] transition-colors duration-200 active:scale-[0.96] ${
              !indexed
                ? 'font-semibold text-[var(--accent-amber)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {!indexed && (
              <motion.span
                layoutId="querymind-active-pill"
                transition={SPATIAL_SPRING}
                className="absolute inset-0 rounded-full border border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)]"
              />
            )}
            <span className="relative z-10">Before Index</span>
          </button>

          <button
            type="button"
            onClick={() => setIndexed(true)}
            aria-pressed={indexed}
            data-testid="querymind-after-btn"
            className={`relative rounded-full px-2.5 py-1 text-[11px] transition-colors duration-200 active:scale-[0.96] ${
              indexed
                ? 'font-semibold text-[var(--accent-emerald)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {indexed && (
              <motion.span
                layoutId="querymind-active-pill"
                transition={SPATIAL_SPRING}
                className="absolute inset-0 rounded-full border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)]"
              />
            )}
            <span className="relative z-10">After Index</span>
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            data-testid="querymind-status"
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-250 ${
              indexed
                ? 'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]'
                : 'border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
            }`}
          >
            <Gauge className="h-3 w-3" />
            <span>
              {indexed ? 'COMPOSITE INDEX • ' : 'FULL TABLE SCAN • '}
              <AnimatedCounter
                value={indexed ? 1.8 : 142}
                decimals={indexed ? 1 : 0}
                duration={0.5}
                suffix="ms"
              />
            </span>
          </span>

          <span className="text-[11px] text-[var(--text-secondary)]">
            {indexed ? 'COST: 1.42 • -98.7% LATENCY' : 'COST: 842.60 • GUARDRAIL ALERT'}
          </span>
        </div>

        {/* Latency Comparison Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
          <motion.div
            initial={false}
            animate={{
              width: indexed ? '4%' : '100%',
              backgroundColor: indexed ? 'var(--accent-emerald)' : 'var(--accent-amber)',
            }}
            transition={EMPHASIZED_TRANSITION}
            className="h-full rounded-full"
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={indexed ? 'indexed' : 'scan'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={EMPHASIZED_TRANSITION}
            className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]"
          >
            <div>
              <span className="font-semibold text-[var(--accent-emerald)]">EXPLAIN</span> SELECT
              id, status, amount FROM orders WHERE tenant_id = 42 AND created_at &gt;=
              &apos;2026-09-01&apos;;
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2 border-t border-[var(--border-hairline)] pt-2 text-[10px] uppercase">
              <div>
                <span className="block text-[var(--text-secondary)]/80">type</span>
                <span
                  className={`font-semibold ${
                    indexed ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-amber)]'
                  }`}
                >
                  {indexed ? 'range (ref)' : 'ALL'}
                </span>
              </div>
              <div>
                <span className="block text-[var(--text-secondary)]/80">key</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {indexed ? 'idx_tenant_created' : 'NULL'}
                </span>
              </div>
              <div>
                <span className="block text-[var(--text-secondary)]/80">rows</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {indexed ? '38' : '482,190'}
                </span>
              </div>
              <div>
                <span className="block text-[var(--text-secondary)]/80">guardrail</span>
                <span
                  className={`font-semibold ${
                    indexed ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-amber)]'
                  }`}
                >
                  {indexed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const StudyPlannerSimulatorPanel: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const [runCount, setRunCount] = useState(0);
  const activePreset = runCount % 2 === 0 ? 'dsa' : 'sql';

  const payload =
    activePreset === 'dsa'
      ? {
          prompt: 'Prompt: "DSA + OS Prep"',
          tasks: [
            '18:00 • Trees & Graph Traversal Drill',
            '19:30 • CPU Scheduling & Deadlocks',
            '21:00 • Timed Practice Quiz',
          ],
        }
      : {
          prompt: 'Prompt: "Java + SQL Sprint"',
          tasks: [
            '17:30 • Java OOP & Collections Lab',
            '19:00 • SQL Joins & Indexing Practice',
            '20:30 • Mock Code Review',
          ],
        };

  return (
    <div
      className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5 font-mono text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <div className="flex items-center gap-2">
          <Workflow className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
          <span className="text-[11px] font-semibold tracking-wider text-[var(--text-primary)]">
            N8N ORCHESTRATION FLOW
          </span>
        </div>

        <ExpressiveButton
          onClick={() => setRunCount((c) => c + 1)}
          variant="cobalt-tonal"
          size="sm"
          testId="n8n-simulate-btn"
          className="font-mono text-[11px]"
        >
          <Play className="h-3 w-3" />
          <span>Simulate Prompt → Schedule</span>
        </ExpressiveButton>
      </div>

      {/* Animated Glowing SVG Connectors between 3 n8n Pipeline Nodes */}
      <div className="mt-3">
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="rounded-lg border border-[var(--accent-cobalt-border)] bg-[var(--bg-surface)] px-2.5 py-2 text-[10px] font-semibold text-[var(--text-primary)]">
            {payload.prompt}
          </div>

          {/* Animated SVG Connector 1 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 12"
            className="hidden h-3 w-8 shrink-0 sm:block"
          >
            <line
              x1="0"
              y1="6"
              x2="36"
              y2="6"
              stroke="var(--accent-cobalt-border)"
              strokeWidth="2"
            />
            <motion.circle
              key={`pulse-1-${runCount}`}
              r="3"
              cy="6"
              fill="var(--accent-cobalt)"
              initial={{ cx: 2, opacity: 1 }}
              animate={prefersReducedMotion ? { cx: 18, opacity: 0.7 } : { cx: 34, opacity: [0.4, 1, 0.4] }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
              }
            />
          </svg>

          <div className="rounded-lg border border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] px-2.5 py-2 text-center text-[10px] font-semibold text-[var(--accent-cobalt)]">
            n8n LLM Node
          </div>

          {/* Animated SVG Connector 2 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 36 12"
            className="hidden h-3 w-8 shrink-0 sm:block"
          >
            <line
              x1="0"
              y1="6"
              x2="36"
              y2="6"
              stroke="var(--accent-cobalt-border)"
              strokeWidth="2"
            />
            <motion.circle
              key={`pulse-2-${runCount}`}
              r="3"
              cy="6"
              fill="var(--accent-cobalt)"
              initial={{ cx: 2, opacity: 1 }}
              animate={prefersReducedMotion ? { cx: 18, opacity: 0.7 } : { cx: 34, opacity: [0.4, 1, 0.4] }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 1.1, delay: 0.35, repeat: Infinity, ease: 'easeInOut' }
              }
            />
          </svg>

          <div className="rounded-lg border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] px-2.5 py-2 text-[10px] font-semibold text-[var(--accent-emerald)]">
            Calendar: 3 Time-Blocked Tasks
          </div>
        </div>

        {/* Scheduled Output Preview */}
        <AnimatePresence mode="wait">
          <motion.div
            key={runCount}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={EMPHASIZED_TRANSITION}
            data-testid="n8n-output-card"
            className="mt-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 text-[11px]"
          >
            <div className="mb-1.5 flex items-center justify-between text-[10px] text-[var(--accent-cobalt)]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <CalendarCheck2 className="h-3 w-3" />
                SCHEDULE PAYLOAD READY
              </span>
              <span className="text-[var(--text-secondary)]">RUN #{runCount + 1}</span>
            </div>
            <div className="space-y-1">
              {payload.tasks.map((task) => (
                <div key={task} className="truncate text-[10px] text-[var(--text-primary)]">
                  • {task}
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const CompactVisualPreview: React.FC<{ id: string }> = ({ id }) => {
  const { prefersReducedMotion } = usePhysics();

  if (id === 'careeros') {
    return (
      <div className="mt-4 rounded-xl border border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)]/45 p-3 font-mono text-[10px]">
        <div className="flex items-center justify-between gap-1 text-[var(--accent-cobalt)]">
          <span className="rounded bg-[var(--bg-surface)] px-2 py-1 font-semibold">
            Goals
          </span>
          <span>→</span>
          <span className="rounded bg-[var(--bg-surface)] px-2 py-1 font-semibold">
            Flask API
          </span>
          <span>→</span>
          <span className="rounded bg-[var(--accent-cobalt)] px-2 py-1 font-semibold text-white">
            Roadmap
          </span>
        </div>
      </div>
    );
  }

  if (id === 'sign-language') {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)]/45 p-3 font-mono text-[10px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 60 28"
          className="h-7 w-14 shrink-0 text-[var(--accent-violet)]"
        >
          <motion.polyline
            points="6,22 14,10 22,18 30,6 38,16 48,12 54,22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            initial={prefersReducedMotion ? false : { pathLength: 0.2, opacity: 0.6 }}
            animate={prefersReducedMotion ? { pathLength: 1, opacity: 1 } : { pathLength: [0.35, 1, 0.35], opacity: [0.65, 1, 0.65] }}
            transition={prefersReducedMotion ? { duration: 0.01 } : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {[6, 14, 22, 30, 38, 48, 54].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={[22, 10, 18, 6, 16, 12, 22][i]}
              r="2.4"
              fill="currentColor"
            />
          ))}
        </svg>
        <span className="truncate font-semibold text-[var(--accent-violet)]">
          21-PT LANDMARKS • REAL-TIME
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)]/50 p-3 font-mono text-[10px]">
      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-amber)]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-amber)]" />
        ESP32 LIVE
      </span>
      <span className="truncate text-[var(--text-primary)]">
        28°C • SOIL 64% • TELEGRAM OK
      </span>
    </div>
  );
};

const ProjectCard: React.FC<{ project: ProjectItem; index: number }> = ({
  project,
  index,
}) => {
  return (
    <ZeroGCard
      roleZone={project.roleZone}
      driftOffset={index}
      className="flex flex-col justify-between p-5 sm:p-6"
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4">
            <span
              className={`font-mono text-[11px] font-semibold tracking-wider ${BADGE_ROLE_STYLE[project.roleZone]}`}
            >
              {project.badge}
            </span>
            <ExpressiveButton
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              ariaLabel={`Open ${project.title} on GitHub`}
              variant="tonal"
              size="sm"
              className="shrink-0 font-mono"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </ExpressiveButton>
          </div>

          <h3 className="mt-3 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--accent-emerald)]"
            >
              {project.title}
            </a>
          </h3>

          <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.summary}
          </p>

          <p className="mt-2 max-w-[60ch] text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-mono font-semibold text-[var(--text-primary)]">
              Problem Solved:
            </strong>{' '}
            {project.problemSolved}
          </p>

          {project.previewNote && <CompactVisualPreview id={project.id} />}

          {project.id === 'querymind' && <QueryMindExplainPanel />}
          {project.id === 'study-planner' && <StudyPlannerSimulatorPanel />}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`project-live-${project.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-emerald)] transition-colors hover:brightness-95 active:scale-[0.98]"
              >
                <span>Live ↗</span>
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-emerald)] active:scale-[0.98]"
            >
              <GitPullRequest className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
              <span>Source ↗</span>
            </a>
          </div>
        </div>
      </div>
    </ZeroGCard>
  );
};

export const ProjectBento: React.FC = () => {
  const interactivePair = PROJECTS.slice(0, 2);
  const systemsRow = PROJECTS.slice(2);

  return (
    <section
      id="projects"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <SectionAmbient variant="emerald" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Flagship Systems Bento"
          title="Interactive Engineering Projects"
          subtitle="SQL OPTIMIZATION • N8N AGENTS • FLASK • CV • IOT"
          roleZone="emerald"
        />

        {/* Top Row: 2 Matched-Height Interactive Cards */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
          {interactivePair.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>

        {/* Bottom Row: 3 Matched-Height Compact Cards */}
        <div className="mt-5 grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
          {systemsRow.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx + 2} />
          ))}
        </div>
      </div>
    </section>
  );
};

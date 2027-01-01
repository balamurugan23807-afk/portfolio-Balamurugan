import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowDownRight,
  Cpu,
  Database,
  Download,
  GitBranch,
  Mail,
  Terminal,
  Workflow,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { ExpressiveButton } from './ExpressiveButton';
import { NeuralNetwork3D } from './NeuralNetwork3D';
import { EMPHASIZED_EASE, SPATIAL_SPRING, TILT_SPRING } from '../lib/motion';

interface HeroProps {
  introDone: boolean;
}

interface GitHubTelemetry {
  repoCount: number;
  latestRepo: string;
  pushedAt: string;
  live: boolean;
}

/**
 * Explicit 5-phase state machine for the portrait click experience:
 * idle -> powering (700ms) -> revealing (1000ms) -> holding (4000ms) -> retracting (800ms) -> idle
 */
export type PortraitThoughtState =
  | 'idle'
  | 'powering'
  | 'revealing'
  | 'holding'
  | 'retracting';

const POWER_UP_MS = 340;
const REVEAL_FALLBACK_MS = 820;
const HOLD_MS = 4000;
const RETRACT_MS = 380;

const FALLBACK_TELEMETRY: GitHubTelemetry = {
  repoCount: 12,
  latestRepo: 'QueryMind',
  pushedAt: 'ACTIVE',
  live: false,
};

export const Hero: React.FC<HeroProps> = ({ introDone }) => {
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const [telemetry, setTelemetry] = useState<GitHubTelemetry>(FALLBACK_TELEMETRY);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [neuralActivated, setNeuralActivated] = useState(false);
  const [thoughtState, setThoughtState] = useState<PortraitThoughtState>('idle');
  const [portraitHovered, setPortraitHovered] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });

  // Concurrency-safe state machine guards
  const stateRef = useRef<PortraitThoughtState>('idle');
  const sequenceIdRef = useRef<number>(0);
  const lastClickMsRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const springRotateX = useSpring(rawRotateX, TILT_SPRING);
  const springRotateY = useSpring(rawRotateY, TILT_SPRING);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const setMachineState = useCallback((next: PortraitThoughtState) => {
    stateRef.current = next;
    setThoughtState(next);
  }, []);

  const schedule = useCallback(
    (seq: number, delayMs: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (seq !== sequenceIdRef.current) return;
        fn();
      }, delayMs);
      timersRef.current.push(id);
    },
    []
  );

  // Sync image load state cleanly and reset thought interaction on intro replay
  useEffect(() => {
    if (!introDone) {
      sequenceIdRef.current += 1;
      clearAllTimers();
      setMachineState('idle');
    }
    if (imgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, [introDone, clearAllTimers, setMachineState]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const CACHE_KEY = 'balamurugan_gh_telemetry_v1';
    const TTL_MS = 10 * 60 * 1000;

    try {
      const raw = window.sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: GitHubTelemetry };
        if (parsed && Date.now() - parsed.ts < TTL_MS && parsed.data?.repoCount > 0) {
          setTelemetry(parsed.data);
          return;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    const controller = new AbortController();
    fetch(`${PROFILE.githubApiUrl}?sort=pushed&per_page=100`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((repos: Array<{ name: string; pushed_at: string }>) => {
        if (!Array.isArray(repos) || repos.length === 0) return;
        const sorted = [...repos].sort(
          (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
        );
        const latest = sorted[0];
        const formattedDate = latest?.pushed_at
          ? new Date(latest.pushed_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : 'RECENT';
        const fresh: GitHubTelemetry = {
          repoCount: repos.length,
          latestRepo: latest?.name ?? FALLBACK_TELEMETRY.latestRepo,
          pushedAt: formattedDate.toUpperCase(),
          live: true,
        };
        setTelemetry(fresh);
        try {
          window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: fresh }));
        } catch {
          // Ignore quota errors
        }
      })
      .catch(() => setTelemetry(FALLBACK_TELEMETRY));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!introDone || prefersReducedMotion) return;
    const t1 = window.setTimeout(() => setNeuralActivated(true), 620);
    const t2 = window.setTimeout(() => setNeuralActivated(false), 1850);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [introDone, prefersReducedMotion]);

  // Cleanup all timers cleanly on unmount
  useEffect(() => {
    return () => {
      sequenceIdRef.current += 1;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Transition into Phase 4: Retract (800ms) -> Idle
  const enterRetracting = useCallback(
    (seq: number) => {
      if (seq !== sequenceIdRef.current) return;
      clearAllTimers();

      if (prefersReducedMotion) {
        setMachineState('idle');
        return;
      }

      setMachineState('retracting');
      schedule(seq, RETRACT_MS, () => {
        setMachineState('idle');
      });
    },
    [clearAllTimers, prefersReducedMotion, schedule, setMachineState]
  );

  // Transition into Phase 3: Full Quote Hold — stays open so visitors can read comfortably at their own pace.
  // Click the portrait again, click the card's close button, or press Esc to dismiss smoothly.
  const enterHolding = useCallback(
    (seq: number) => {
      if (seq !== sequenceIdRef.current) return;
      if (stateRef.current !== 'revealing' && !prefersReducedMotion) return;

      clearAllTimers();
      setMachineState('holding');
    },
    [clearAllTimers, prefersReducedMotion, setMachineState]
  );

  const startPortraitSequence = useCallback(() => {
    clearAllTimers();
    sequenceIdRef.current += 1;
    const seq = sequenceIdRef.current;

    if (prefersReducedMotion) {
      setMachineState('holding');
      schedule(seq, HOLD_MS, () => {
        setMachineState('idle');
      });
      return;
    }

    // PHASE 1 — POWER UP (700ms)
    setMachineState('powering');

    schedule(seq, POWER_UP_MS, () => {
      // PHASE 2 — QUOTE EMERGENCE (~1000ms staggered across 3 layers)
      setMachineState('revealing');

      // Fallback timer guarantees transition to holding once full quote is visible (1000ms)
      schedule(seq, REVEAL_FALLBACK_MS, () => {
        if (stateRef.current === 'revealing') {
          enterHolding(seq);
        }
      });
    });
  }, [clearAllTimers, enterHolding, prefersReducedMotion, schedule, setMachineState]);

  const dismissSequence = useCallback(() => {
    clearAllTimers();
    sequenceIdRef.current += 1;
    const seq = sequenceIdRef.current;
    enterRetracting(seq);
  }, [clearAllTimers, enterRetracting]);

  // Escape dismisses active sequence cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        (stateRef.current === 'powering' ||
          stateRef.current === 'revealing' ||
          stateRef.current === 'holding')
      ) {
        dismissSequence();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismissSequence]);

  const handlePortraitClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    // Prevent accidental rapid bounce within 160ms while ensuring quick intentional second-click dismiss works
    const now = performance.now();
    if (now - lastClickMsRef.current < 160) return;
    lastClickMsRef.current = now;

    if (stateRef.current === 'idle') {
      startPortraitSequence();
    } else if (
      stateRef.current === 'powering' ||
      stateRef.current === 'revealing' ||
      stateRef.current === 'holding'
    ) {
      dismissSequence();
    } else if (stateRef.current === 'retracting') {
      // Allow seamless replay right away if visitor clicks again while retracting
      startPortraitSequence();
    }
  };

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current = { x: nx, y: ny, inside: true };

    if (!prefersReducedMotion) {
      rawRotateX.set(ny * 8);
      rawRotateY.set(nx * 8);
    }
  };

  const handleStageLeave = () => {
    pointerRef.current = { x: 0, y: 0, inside: false };
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const stepReveal = (delay: number, useBlur = false) => {
    if (prefersReducedMotion) return {};
    const hiddenState = useBlur
      ? { opacity: 0, y: 16, filter: 'blur(5px)' }
      : { opacity: 0, y: 14 };
    const shownState = useBlur
      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
      : { opacity: 1, y: 0 };

    if (!introDone) {
      return {
        initial: hiddenState,
        animate: hiddenState,
      };
    }
    return {
      initial: hiddenState,
      animate: shownState,
      transition: { duration: 0.45, ease: EMPHASIZED_EASE, delay },
    };
  };

  const isPoweredUp =
    thoughtState === 'powering' ||
    thoughtState === 'revealing' ||
    thoughtState === 'holding';
  const showQuotePanel =
    thoughtState === 'revealing' ||
    thoughtState === 'holding' ||
    thoughtState === 'retracting';
  const isRetracting = thoughtState === 'retracting';
  const quoteVariantKey =
    thoughtState === 'retracting' ? 'retract' : 'visible';
  const activeSequenceSnapshot = sequenceIdRef.current;

  return (
    <section
      id="top"
      ref={stageRef}
      onPointerMove={handleStageMove}
      onPointerLeave={handleStageLeave}
      className="relative overflow-x-clip border-b border-[var(--border-hairline)]"
    >
      {/* Background Atmosphere */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: introDone ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EMPHASIZED_EASE }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--bg-canvas)]/55"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-7 text-center sm:px-6 sm:pb-16 sm:pt-10 lg:px-8">
        {/* Name & Title Composition */}
        <motion.div
          {...stepReveal(0.06, true)}
          animate={
            introDone
              ? {
                  opacity: isPoweredUp ? 0.65 : 1,
                  y: 0,
                  filter: 'blur(0px)',
                }
              : { opacity: 0, y: 16, filter: 'blur(5px)' }
          }
          transition={{
            duration: 0.4,
            ease: EMPHASIZED_EASE,
            delay: thoughtState === 'idle' ? 0.06 : 0,
          }}
          className="mx-auto max-w-3xl"
        >
          <p className="font-mono text-xs font-semibold tracking-[0.22em] text-[var(--accent-emerald)] uppercase">
            Aspiring Software Engineer
          </p>
          <h1 className="mt-2 font-mono text-3xl font-bold tracking-[0.12em] text-[var(--text-primary)] sm:text-5xl">
            BALAMURUGAN S
          </h1>
          <p className="mt-2 font-mono text-xs font-medium tracking-wide text-[var(--text-secondary)] sm:text-sm">
            Computer Science &amp; Engineering Student
          </p>
          <p className="mx-auto mt-3 max-w-[58ch] text-base font-medium leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            &ldquo;Building practical solutions through code, creativity, and continuous learning.&rdquo;
          </p>
        </motion.div>

        {/* Central 3D Portrait Stage (Corner Pills Safely Separate from Lower Quote Flow) */}
        <div
          style={{ perspective: 1100 }}
          className="relative mx-auto mt-5 flex min-h-[270px] max-w-5xl flex-col items-center justify-center sm:min-h-[300px]"
        >
          {/* Ambient Neural Backdrop (dims softly during powered/quote reveal) */}
          {!isMobile && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{
                opacity: introDone ? 1 : 0,
                scale: introDone ? 1 : 0.95,
              }}
              transition={{ duration: 0.6, delay: 0.45, ease: EMPHASIZED_EASE }}
              className="pointer-events-none absolute inset-0 z-0"
            >
              <NeuralNetwork3D
                activated={neuralActivated}
                depthDim={isPoweredUp}
                pointerRef={pointerRef}
              />
            </motion.div>
          )}

          {/* Soft Emerald/Cyan Power-Up Ambient Aura behind Portrait */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: thoughtState === 'powering' ? 1.28 : isPoweredUp ? 1.18 : 1,
              opacity: thoughtState === 'powering' ? 0.95 : isPoweredUp ? 0.85 : 0.68,
            }}
            transition={{
              duration: thoughtState === 'powering' ? 0.65 : 0.55,
              ease: EMPHASIZED_EASE,
            }}
            className="pointer-events-none absolute z-0 h-56 w-56 rounded-full blur-2xl"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(5,150,105,0.34), rgba(6,182,212,0.22), rgba(16,185,129,0.14), transparent 72%)'
                : 'radial-gradient(circle, rgba(16,185,129,0.38), rgba(34,211,238,0.20), transparent 72%)',
            }}
          />

          {/* Interactive Central 3D Portrait Button */}
          <div style={{ perspective: 1000 }} className="relative z-20 flex flex-col items-center">
            {introDone && (
              <motion.button
                type="button"
                layoutId="hero-portrait"
                data-testid="hero-spatial-portrait"
                data-thought-state={thoughtState}
                onClick={handlePortraitClick}
                onMouseEnter={() => setPortraitHovered(true)}
                onMouseLeave={() => setPortraitHovered(false)}
                onFocus={() => setPortraitHovered(true)}
                onBlur={() => setPortraitHovered(false)}
                aria-expanded={thoughtState !== 'idle'}
                aria-controls="thought-in-depth-quote"
                aria-label={
                  isPoweredUp
                    ? 'Dismiss personal quotation'
                    : 'Power up portrait and reveal personal quotation'
                }
                animate={{
                  scale: isPoweredUp ? 1.07 : 1,
                  y: isPoweredUp ? -6 : 0,
                  z: isPoweredUp && !prefersReducedMotion ? 28 : 0,
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { scale: isPoweredUp ? 1.08 : 1.025 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={
                  thoughtState === 'powering'
                    ? { duration: 0.65, ease: EMPHASIZED_EASE }
                    : thoughtState === 'retracting'
                      ? { duration: 0.72, ease: EMPHASIZED_EASE }
                      : SPATIAL_SPRING
                }
                style={{
                  transformStyle: 'preserve-3d',
                  rotateX: prefersReducedMotion ? 0 : springRotateX,
                  rotateY: prefersReducedMotion ? 0 : springRotateY,
                }}
                className="group relative flex h-44 w-44 cursor-pointer items-center justify-center rounded-full p-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-emerald)]/80 sm:h-52 sm:w-52"
              >
                {/* Phase 1 Energy Power-Up Accent Ring */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    rotate: thoughtState === 'powering' ? 42 : isPoweredUp ? 28 : 0,
                    scale: thoughtState === 'powering' ? 1.12 : isPoweredUp ? 1.07 : 1,
                    opacity: thoughtState === 'powering' ? 1 : isPoweredUp ? 0.9 : 0.7,
                  }}
                  transition={{
                    duration: thoughtState === 'powering' ? 0.68 : 0.55,
                    ease: EMPHASIZED_EASE,
                  }}
                  className={`pointer-events-none absolute inset-0 rounded-full border transition-colors duration-300 ${
                    isPoweredUp
                      ? 'border-[var(--accent-emerald)] shadow-[0_0_24px_rgba(16,185,129,0.35)]'
                      : 'border-dashed border-[var(--accent-emerald-border)]'
                  }`}
                />

                {/* Rotating Emerald & Cyan Conic Frame + Refined Brightness Enhancement */}
                <div
                  className="relative h-full w-full overflow-hidden rounded-full p-[3.5px] shadow-[var(--shadow-card-hover)] transition-[filter] duration-500"
                  style={{
                    filter: isPoweredUp ? 'brightness(1.09) contrast(1.04)' : 'brightness(1)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="conic-emerald-mint-ring animate-conic-spin pointer-events-none absolute -inset-[60%]"
                  />
                  <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[var(--bg-surface)] bg-[var(--bg-surface)]">
                    {!imgLoaded && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 animate-pulse bg-[var(--bg-pill-track)]"
                      />
                    )}
                    <img
                      ref={imgRef}
                      src="/profile.jpg"
                      alt={`${PROFILE.name} portrait`}
                      onLoad={() => setImgLoaded(true)}
                      className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
                        imgLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                </div>
              </motion.button>
            )}

            {/* Understated Interactive Affordance Label */}
            <div className="mt-3 flex h-6 items-center justify-center">
              <span
                className={`font-mono text-[10px] tracking-widest uppercase transition-opacity duration-200 ${
                  thoughtState !== 'idle'
                    ? 'text-[var(--accent-emerald)] opacity-100'
                    : portraitHovered
                      ? 'text-[var(--text-primary)] opacity-100'
                      : 'text-[var(--text-secondary)] opacity-85'
                }`}
              >
                {thoughtState === 'powering'
                  ? 'Activating...'
                  : thoughtState === 'revealing' || thoughtState === 'holding'
                    ? 'Click Portrait • Dismiss Now'
                    : thoughtState === 'retracting'
                      ? 'Returning...'
                      : 'Click Portrait • A Thought in Depth'}
              </span>
            </div>
          </div>

          {/* Supporting Floating Glass Badges (Positioned cleanly inside fixed portrait stage) */}
          <motion.div
            {...stepReveal(0.28)}
            animate={
              introDone
                ? { opacity: isPoweredUp ? 0.3 : 1, y: 0, scale: isPoweredUp ? 0.96 : 1 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.38,
              ease: EMPHASIZED_EASE,
              delay: thoughtState === 'idle' ? 0.28 : 0,
            }}
            className="pointer-events-auto absolute left-2 top-3 z-20 hidden items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-3.5 py-2 font-mono text-[11px] text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-md md:inline-flex"
          >
            <Cpu className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
            <span>Software Engineering • Java • Python</span>
          </motion.div>

          <motion.div
            {...stepReveal(0.32)}
            animate={
              introDone
                ? { opacity: isPoweredUp ? 0.3 : 1, y: 0, scale: isPoweredUp ? 0.96 : 1 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.38,
              ease: EMPHASIZED_EASE,
              delay: thoughtState === 'idle' ? 0.32 : 0,
            }}
            className="pointer-events-auto absolute right-2 top-3 z-20 hidden items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-3.5 py-2 font-mono text-[11px] text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-md md:inline-flex"
          >
            <Database className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
            <span>SQL Optimization • AI / ML</span>
          </motion.div>

          <motion.a
            {...stepReveal(0.36)}
            animate={
              introDone
                ? { opacity: isPoweredUp ? 0.3 : 1, y: 0, scale: isPoweredUp ? 0.96 : 1 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.38,
              ease: EMPHASIZED_EASE,
              delay: thoughtState === 'idle' ? 0.36 : 0,
            }}
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto absolute bottom-3 left-2 z-20 hidden items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-3.5 py-2 font-mono text-[11px] text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-md transition-colors hover:border-[var(--accent-emerald-border)] md:inline-flex"
          >
            <Terminal className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
            <span>GitHub: {telemetry.repoCount} Repos</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-emerald-bg)] px-2 py-0.5 text-[9px] font-semibold text-[var(--accent-emerald)]">
              <GitBranch className="h-2.5 w-2.5" />
              {telemetry.latestRepo}
            </span>
          </motion.a>

          <motion.div
            {...stepReveal(0.4)}
            animate={
              introDone
                ? { opacity: isPoweredUp ? 0.3 : 1, y: 0, scale: isPoweredUp ? 0.96 : 1 }
                : { opacity: 0, y: 14 }
            }
            transition={{
              duration: 0.38,
              ease: EMPHASIZED_EASE,
              delay: thoughtState === 'idle' ? 0.4 : 0,
            }}
            className="pointer-events-auto absolute bottom-3 right-2 z-20 hidden items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-3.5 py-2 font-mono text-[11px] text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-md md:inline-flex"
          >
            <Workflow className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
            <span>n8n Workflow Automation</span>
          </motion.div>
        </div>

        {/* Dedicated Emerging Quote Stage Directly Below Portrait (Smooth Height Expand/Collapse — Zero Layout Jump) */}
        <AnimatePresence initial={false}>
          {showQuotePanel && (
            <motion.div
              id="thought-in-depth-quote"
              data-testid="thought-in-depth-quote"
              aria-live="polite"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, height: 'auto' }
                  : { opacity: 0, height: 0, scale: 0.96, y: 8 }
              }
              animate={
                isRetracting
                  ? { opacity: 0, height: 0, scale: 0.97, y: -6 }
                  : { opacity: 1, height: 'auto', scale: 1, y: 0 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, height: 0, scale: 0.97, y: -6 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      duration: isRetracting ? 0.36 : 0.42,
                      ease: EMPHASIZED_EASE,
                    }
              }
              className="relative z-30 mx-auto mt-2 w-full max-w-2xl overflow-hidden px-2 sm:px-4"
            >
              {/* Delicate luminous energy filament stemming smoothly from portrait into quote */}
              <motion.div
                aria-hidden="true"
                initial={prefersReducedMotion ? false : { scaleY: 0, opacity: 0 }}
                animate={
                  isRetracting
                    ? { scaleY: 0, opacity: 0 }
                    : { scaleY: 1, opacity: 1 }
                }
                transition={{ duration: 0.28, ease: EMPHASIZED_EASE }}
                style={{ transformOrigin: '50% 0%' }}
                className="mx-auto mb-2 h-4 w-px bg-gradient-to-b from-[var(--accent-emerald)] to-[var(--accent-cobalt)]"
              />

              <div className="relative overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-6 py-5 shadow-[var(--shadow-card-hover)] backdrop-blur-md sm:px-8 sm:py-6">
                {/* Subtle top gradient accent hairline */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--accent-emerald)] via-[var(--accent-cobalt)] to-[var(--accent-violet)] opacity-75"
                />

                {/* Unobtrusive close button so users can dismiss anytime after reading */}
                <button
                  type="button"
                  onClick={dismissSequence}
                  aria-label="Close quote"
                  className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  ×
                </button>

                {/* Layer 1 */}
                <motion.p
                  data-testid="thought-layer-1"
                  initial={
                    prefersReducedMotion
                      ? 'visible'
                      : { opacity: 0, y: 12, filter: 'blur(4px)' }
                  }
                  animate={quoteVariantKey}
                  variants={{
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.38, delay: 0.04, ease: EMPHASIZED_EASE },
                    },
                    retract: {
                      opacity: 0,
                      y: -8,
                      filter: 'blur(3px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.22, delay: 0.0, ease: EMPHASIZED_EASE },
                    },
                  }}
                  className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--accent-emerald)] uppercase sm:text-sm"
                >
                  &ldquo;Every thing I learn
                </motion.p>

                {/* Layer 2 */}
                <motion.p
                  data-testid="thought-layer-2"
                  initial={
                    prefersReducedMotion
                      ? 'visible'
                      : { opacity: 0, y: 14, filter: 'blur(4px)' }
                  }
                  animate={quoteVariantKey}
                  variants={{
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.4, delay: 0.14, ease: EMPHASIZED_EASE },
                    },
                    retract: {
                      opacity: 0,
                      y: -8,
                      filter: 'blur(3px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.2, delay: 0.0, ease: EMPHASIZED_EASE },
                    },
                  }}
                  className="mt-2 text-base font-medium leading-snug text-[var(--text-primary)] sm:text-lg"
                >
                  changes what I can{' '}
                  <span className="font-semibold text-[var(--accent-emerald)]">build.</span>{' '}
                  Every thing I{' '}
                  <span className="font-semibold text-[var(--accent-cobalt)]">build</span>
                </motion.p>

                {/* Layer 3 */}
                <motion.p
                  data-testid="thought-layer-3"
                  initial={
                    prefersReducedMotion
                      ? 'visible'
                      : { opacity: 0, y: 16, filter: 'blur(4px)' }
                  }
                  animate={quoteVariantKey}
                  variants={{
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.42, delay: 0.24, ease: EMPHASIZED_EASE },
                    },
                    retract: {
                      opacity: 0,
                      y: -8,
                      filter: 'blur(3px)',
                      transition: prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.18, delay: 0.0, ease: EMPHASIZED_EASE },
                    },
                  }}
                  onAnimationComplete={(def) => {
                    if (def === 'visible' && stateRef.current === 'revealing') {
                      enterHolding(activeSequenceSnapshot);
                    }
                  }}
                  className="mt-1.5 text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl"
                >
                  reminds me how much there is{' '}
                  <span className="text-[var(--accent-emerald)]">left to learn.</span>&rdquo;
                </motion.p>

                <p className="mt-3 font-mono text-[10px] tracking-[0.16em] text-[var(--text-secondary)] uppercase opacity-75">
                  Click portrait or press Esc to close
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Supporting Indicator Pills */}
        <motion.div
          {...stepReveal(0.3)}
          className="mt-4 flex flex-wrap items-center justify-center gap-2 md:hidden"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[10px] font-medium text-[var(--text-primary)] shadow-xs">
            Java • Python • SQL
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[10px] font-medium text-[var(--text-primary)] shadow-xs">
            AI/ML • n8n Automation
          </span>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] px-3 py-1 font-mono text-[10px] font-semibold text-[var(--accent-emerald)]"
          >
            GitHub: {telemetry.repoCount} Repos • {telemetry.latestRepo}
          </a>
        </motion.div>

        {/* Expressive M3 Action Buttons */}
        <motion.div
          {...stepReveal(0.38)}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <div className="relative inline-flex overflow-hidden rounded-full">
            <ExpressiveButton href="#projects" variant="primary" testId="hero-explore-btn">
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </ExpressiveButton>
            {introDone && !prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-120%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 0.9, delay: 0.55, ease: EMPHASIZED_EASE }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-white/35 blur-[2px]"
              />
            )}
          </div>

          <ExpressiveButton
            href={PROFILE.resumeUrl}
            download="Balamurugan_S_Resume.pdf"
            variant="tonal"
            testId="hero-download-resume-btn"
          >
            <Download className="h-4 w-4 text-[var(--accent-emerald)]" />
            <span>Download Resume</span>
          </ExpressiveButton>

          <ExpressiveButton
            href="#connect"
            variant="cobalt-tonal"
            testId="hero-connect-btn"
          >
            <Mail className="h-4 w-4" />
            <span>Let&apos;s Connect</span>
          </ExpressiveButton>
        </motion.div>
      </div>
    </section>
  );
};

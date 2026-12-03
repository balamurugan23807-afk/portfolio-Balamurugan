import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { RoleZone } from '../data/portfolioData';
import { usePhysics } from './PhysicsContext';

export type LivingStageId =
  | 'top'
  | 'story'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'leadership'
  | 'vault'
  | 'connect';

export interface StageDefinition {
  id: LivingStageId;
  roleZone: RoleZone;
  anchorX: number;
}

export const LIVING_STAGES: StageDefinition[] = [
  { id: 'top', roleZone: 'emerald', anchorX: 0 },
  { id: 'story', roleZone: 'violet', anchorX: -0.78 },
  { id: 'experience', roleZone: 'cobalt', anchorX: 0.72 },
  { id: 'projects', roleZone: 'emerald', anchorX: -0.74 },
  { id: 'skills', roleZone: 'cobalt', anchorX: 0.78 },
  { id: 'leadership', roleZone: 'amber', anchorX: -0.7 },
  { id: 'vault', roleZone: 'violet', anchorX: 0.72 },
  { id: 'connect', roleZone: 'amber', anchorX: 0 },
];

export interface StageBound {
  id: LivingStageId;
  roleZone: RoleZone;
  start: number;
  end: number;
  center: number;
}

interface LivingCurrentContextValue {
  targetProgressRef: React.MutableRefObject<number>;
  smoothedProgressRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  handoffIntensityRef: React.MutableRefObject<number>;
  stageBoundsRef: React.MutableRefObject<StageBound[]>;
  activeStage: LivingStageId;
  activeRole: RoleZone;
  getStageActivation: (id: LivingStageId) => number;
  jumpToStage: (id: LivingStageId) => void;
}

const LivingCurrentContext = createContext<LivingCurrentContextValue | null>(null);

const DEFAULT_BOUNDS: StageBound[] = LIVING_STAGES.map((stage, idx) => {
  const count = LIVING_STAGES.length;
  const start = idx / count;
  const end = (idx + 1) / count;
  return {
    id: stage.id,
    roleZone: stage.roleZone,
    start,
    end,
    center: (start + end) * 0.5,
  };
});

export const LivingCurrentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { prefersReducedMotion } = usePhysics();

  const targetProgressRef = useRef<number>(0);
  const smoothedProgressRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const handoffIntensityRef = useRef<number>(0);
  const stageBoundsRef = useRef<StageBound[]>(DEFAULT_BOUNDS);
  const activeStageRef = useRef<LivingStageId>('top');

  const [activeStage, setActiveStage] = useState<LivingStageId>('top');
  const [activeRole, setActiveRole] = useState<RoleZone>('emerald');

  const computeScrollTarget = useCallback(() => {
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const maxScroll = Math.max(1, docHeight - winHeight);
    const normalized = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    targetProgressRef.current = normalized;
    return normalized;
  }, []);

  const measureSectionBounds = useCallback(() => {
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const maxScroll = Math.max(1, docHeight - winHeight);

    const measured: StageBound[] = [];
    for (let i = 0; i < LIVING_STAGES.length; i++) {
      const stage = LIVING_STAGES[i];
      const el = document.getElementById(stage.id);
      if (!el) {
        measured.push(DEFAULT_BOUNDS[i]);
        continue;
      }
      const rect = el.getBoundingClientRect();
      const topDoc = rect.top + window.scrollY;
      const centerDoc = topDoc + rect.height * 0.42 - winHeight * 0.35;
      const start = Math.max(0, Math.min(1, (topDoc - winHeight * 0.45) / maxScroll));
      const end = Math.max(
        start + 0.04,
        Math.min(1, (topDoc + rect.height - winHeight * 0.25) / maxScroll)
      );
      const center = Math.max(0, Math.min(1, centerDoc / maxScroll));
      measured.push({
        id: stage.id,
        roleZone: stage.roleZone,
        start,
        end,
        center,
      });
    }
    stageBoundsRef.current = measured;
  }, []);

  const syncDiscreteStage = useCallback((progress: number) => {
    const bounds = stageBoundsRef.current;
    let best = bounds[0];
    let bestDist = Infinity;

    if (progress <= 0.025) {
      best = bounds[0];
    } else if (progress >= 0.96) {
      best = bounds[bounds.length - 1];
    } else {
      for (const b of bounds) {
        if (progress >= b.start && progress <= b.end) {
          best = b;
          bestDist = 0;
          break;
        }
        const dist = Math.abs(progress - b.center);
        if (dist < bestDist) {
          bestDist = dist;
          best = b;
        }
      }
    }

    if (best && best.id !== activeStageRef.current) {
      activeStageRef.current = best.id;
      setActiveStage(best.id);
      setActiveRole(best.roleZone);
    }

    // Boundary proximity triggers subtle energy amplification during handoff
    let minBoundaryDist = 1;
    for (let i = 1; i < bounds.length; i++) {
      const d = Math.abs(progress - bounds[i].start);
      if (d < minBoundaryDist) minBoundaryDist = d;
    }
    handoffIntensityRef.current = Math.max(0, 1 - minBoundaryDist / 0.045);
  }, []);

  useEffect(() => {
    computeScrollTarget();
    measureSectionBounds();
    smoothedProgressRef.current = targetProgressRef.current;
    syncDiscreteStage(smoothedProgressRef.current);

    const onScroll = () => {
      const next = computeScrollTarget();
      if (prefersReducedMotion) {
        smoothedProgressRef.current = next;
        velocityRef.current = 0;
        syncDiscreteStage(next);
      }
    };

    const onResize = () => {
      measureSectionBounds();
      computeScrollTarget();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const mainEl = document.querySelector('main');
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && mainEl
        ? new ResizeObserver(() => {
            measureSectionBounds();
            computeScrollTarget();
          })
        : null;
    if (resizeObserver && mainEl) {
      resizeObserver.observe(mainEl);
    }

    // Re-measure briefly after lazy sections mount
    const settleTimer = window.setTimeout(() => {
      measureSectionBounds();
      computeScrollTarget();
    }, 650);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgressRef.current;
      const current = smoothedProgressRef.current;
      const diff = target - current;

      // Exponential critically-damped smoothing handles both slow scroll & fast direct jumps
      const factor = 1 - Math.exp(-9.5 * dt);
      const next = Math.abs(diff) < 0.00015 ? target : current + diff * factor;
      const instVel = (next - current) / dt;

      smoothedProgressRef.current = next;
      velocityRef.current = velocityRef.current + (instVel - velocityRef.current) * (1 - Math.exp(-12 * dt));
      syncDiscreteStage(next);

      rafId = window.requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [computeScrollTarget, measureSectionBounds, prefersReducedMotion, syncDiscreteStage]);

  const getStageActivation = useCallback((id: LivingStageId) => {
    const p = smoothedProgressRef.current;
    const bound = stageBoundsRef.current.find((b) => b.id === id);
    if (!bound) return 0;
    const halfSpan = Math.max(0.08, (bound.end - bound.start) * 0.65);
    const dist = Math.abs(p - bound.center);
    return Math.max(0, Math.min(1, 1 - dist / (halfSpan * 1.45)));
  }, []);

  const jumpToStage = useCallback((id: LivingStageId) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [prefersReducedMotion]);

  const value = useMemo<LivingCurrentContextValue>(
    () => ({
      targetProgressRef,
      smoothedProgressRef,
      velocityRef,
      handoffIntensityRef,
      stageBoundsRef,
      activeStage,
      activeRole,
      getStageActivation,
      jumpToStage,
    }),
    [activeStage, activeRole, getStageActivation, jumpToStage]
  );

  return (
    <LivingCurrentContext.Provider value={value}>
      {children}
    </LivingCurrentContext.Provider>
  );
};

export function useLivingCurrent(): LivingCurrentContextValue {
  const ctx = useContext(LivingCurrentContext);
  if (!ctx) {
    throw new Error('useLivingCurrent must be used within LivingCurrentProvider');
  }
  return ctx;
}

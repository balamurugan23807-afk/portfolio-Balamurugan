import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { EMPHASIZED_EASE, SPATIAL_SPRING } from '../lib/motion';

/**
 * Bulletproof viewport visibility hook that triggers once an element enters
 * or passes above the viewport—never leaving sections stuck at opacity: 0
 * in Dark Mode, on direct reload, or after fast GuidedRail/CommandPalette jumps.
 * Listeners clean up immediately upon reveal so scrolled sections hold zero overhead.
 */
export function useSafeReveal(ref: React.RefObject<HTMLElement | null>): boolean {
  const { prefersReducedMotion } = usePhysics();
  const inView = useInView(ref, { once: true, amount: 0.02 });
  const [revealed, setRevealed] = useState<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion || inView) {
      if (!revealed) setRevealed(true);
      return;
    }
    if (revealed) return;

    const checkPosition = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (rect.height > 0 && rect.top <= window.innerHeight * 0.98) {
        setRevealed(true);
      }
    };

    checkPosition();
    const rafId = window.requestAnimationFrame(checkPosition);
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(checkPosition)
        : null;
    if (resizeObserver && document.body) {
      resizeObserver.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
      resizeObserver?.disconnect();
    };
  }, [inView, prefersReducedMotion, ref, revealed]);

  return prefersReducedMotion || revealed;
}

export const ScrollReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  className?: string;
}> = ({ children, delay = 0, yOffset = 18, className = '' }) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(ref);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{ duration: 0.44, ease: EMPHASIZED_EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const AnimatedHeading: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(ref);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20, filter: 'blur(5px)' }}
      animate={
        visible
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y: 20, filter: 'blur(5px)' }
      }
      transition={{ duration: 0.48, ease: EMPHASIZED_EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(ref);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={visible ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.08, delayChildren: 0.04 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const RevealCard: React.FC<{
  children: React.ReactNode;
  index?: number;
  className?: string;
}> = ({ children, index = 0, className = '' }) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useSafeReveal(ref);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18, scale: 0.975 }}
      animate={
        visible
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 18, scale: 0.975 }
      }
      transition={{
        ...SPATIAL_SPRING,
        opacity: { duration: 0.32, ease: EMPHASIZED_EASE },
        delay: Math.min(Math.sqrt(Math.max(0, index)) * 0.055, 0.2),
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const RevealImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const visible = useSafeReveal(ref);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <motion.div
      ref={ref}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, scale: 1.035, clipPath: 'inset(5% 0% 5% 0% round 12px)' }
      }
      animate={
        prefersReducedMotion || visible
          ? { opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 12px)' }
          : { opacity: 0, scale: 1.035, clipPath: 'inset(5% 0% 5% 0% round 12px)' }
      }
      transition={{ duration: 0.5, ease: EMPHASIZED_EASE }}
      className={`relative overflow-hidden ${className}`}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[var(--bg-pill-track)]"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </motion.div>
  );
};

export const SectionAmbient: React.FC<{
  variant: 'emerald' | 'cobalt' | 'amber' | 'violet';
}> = ({ variant }) => {
  const { isLight } = useTheme();

  const orbClasses = isLight
    ? {
        emerald: {
          a: 'bg-[#D1FAE5]/45 -left-24 top-8',
          b: 'bg-[#CFFAFE]/35 -right-24 bottom-8',
        },
        cobalt: {
          a: 'bg-[#DBEAFE]/45 -right-24 top-8',
          b: 'bg-[#E0F2FE]/35 -left-24 bottom-8',
        },
        amber: {
          a: 'bg-[#FEF3C7]/45 -left-24 top-8',
          b: 'bg-[#FFEDD5]/40 -right-24 bottom-8',
        },
        violet: {
          a: 'bg-[#EDE9FE]/45 -left-20 top-10',
          b: 'bg-[#D1FAE5]/30 -right-20 bottom-10',
        },
      }[variant]
    : {
        emerald: {
          a: 'bg-[#10B981]/8 -left-24 top-8',
          b: 'bg-[#22D3EE]/6 -right-24 bottom-8',
        },
        cobalt: {
          a: 'bg-[#3B82F6]/8 -right-24 top-8',
          b: 'bg-[#06B6D4]/6 -left-24 bottom-8',
        },
        amber: {
          a: 'bg-[#EA580C]/8 -left-24 top-8',
          b: 'bg-[#F59E0B]/6 -right-24 bottom-8',
        },
        violet: {
          a: 'bg-[#7C3AED]/8 -left-20 top-10',
          b: 'bg-[#10B981]/6 -right-20 bottom-10',
        },
      }[variant];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute h-72 w-72 rounded-full blur-3xl ${orbClasses.a}`} />
      <div className={`absolute h-72 w-72 rounded-full blur-3xl ${orbClasses.b}`} />
    </div>
  );
};

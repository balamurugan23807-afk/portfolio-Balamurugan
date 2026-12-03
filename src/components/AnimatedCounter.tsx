import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_EASE } from '../lib/motion';
import { useSafeReveal } from './MotionPrimitives';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 0.75,
  className = '',
}) => {
  const { prefersReducedMotion } = usePhysics();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useSafeReveal(ref);
  const prevValueRef = useRef<number>(0);
  const [display, setDisplay] = useState<string>(value.toFixed(decimals));

  useEffect(() => {
    if (!inView) return;

    if (prefersReducedMotion) {
      prevValueRef.current = value;
      setDisplay(value.toFixed(decimals));
      return;
    }

    const start = prevValueRef.current;
    const controls = animate(start, value, {
      duration,
      ease: EMPHASIZED_EASE,
      onUpdate: (latest) => {
        setDisplay(latest.toFixed(decimals));
      },
      onComplete: () => {
        prevValueRef.current = value;
        setDisplay(value.toFixed(decimals));
      },
    });

    return () => {
      controls.stop();
    };
  }, [value, decimals, duration, inView, prefersReducedMotion]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};

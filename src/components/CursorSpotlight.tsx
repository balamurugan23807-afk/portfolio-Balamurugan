import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';

/**
 * Rich pastel canvas atmosphere (Mint, Cyan, Lavender, Peach, subtle Pink ambient orbs)
 * paired with a GPU-accelerated cursor ambient spotlight (disabled on touch/reduced motion).
 */
export const CursorSpotlight: React.FC = () => {
  const { isLight } = useTheme();
  const { prefersReducedMotion } = usePhysics();
  const spotRef = useRef<HTMLDivElement>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const { scrollY } = useScroll();
  const orbParallaxSlow = useTransform(scrollY, [0, 3000], [0, -160]);
  const orbParallaxMid = useTransform(scrollY, [0, 3000], [0, 140]);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const touchCapable = coarse || 'ontouchstart' in window;
    setIsTouchDevice(touchCapable);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isTouchDevice || !spotRef.current) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;
    let currentX = targetX;
    let currentY = targetY;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${currentX - 260}px, ${currentY - 260}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, isTouchDevice]);

  const breatheClass = prefersReducedMotion ? '' : 'animate-mesh-breathe';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural dot-grid + ambient pastel orbs */}
      <div className="bg-architectural-dots absolute inset-0" />

      {isLight ? (
        <>
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxSlow }}
            className={`${breatheClass} absolute -left-24 top-16 h-96 w-96 rounded-full bg-[#D1FAE5]/45 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxMid }}
            className={`${breatheClass} absolute -right-24 top-28 h-[26rem] w-[26rem] rounded-full bg-[#CFFAFE]/40 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxSlow }}
            className={`${breatheClass} absolute left-[22%] top-[44%] h-80 w-80 rounded-full bg-[#FEF3C7]/35 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxMid }}
            className={`${breatheClass} absolute right-[15%] top-[62%] h-96 w-96 rounded-full bg-[#EDE9FE]/45 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxSlow }}
            className={`${breatheClass} absolute bottom-10 left-[10%] h-72 w-72 rounded-full bg-[#FCE7F3]/30 blur-3xl`}
          />
        </>
      ) : (
        <>
          <div className="absolute -left-24 top-16 h-96 w-96 rounded-full bg-[#10B981]/8 blur-3xl" />
          <div className="absolute -right-24 top-44 h-96 w-96 rounded-full bg-[#2563EB]/8 blur-3xl" />
          <div className="absolute bottom-12 left-1/3 h-80 w-80 rounded-full bg-[#7C3AED]/8 blur-3xl" />
        </>
      )}

      {/* GPU-accelerated mouse-reactive ambient spotlight (desktop mouse only) */}
      {!prefersReducedMotion && !isTouchDevice && (
        <div
          ref={spotRef}
          className="h-[520px] w-[520px] rounded-full will-change-transform blur-3xl transition-opacity duration-300"
          style={{
            opacity: isLight ? 0.52 : 0.24,
            background: isLight
              ? 'radial-gradient(circle, rgba(5,150,105,0.16) 0%, rgba(6,182,212,0.13) 34%, rgba(124,58,237,0.10) 68%, transparent 100%)'
              : 'radial-gradient(circle, rgba(16,185,129,0.16) 0%, rgba(59,130,246,0.10) 55%, transparent 100%)',
          }}
        />
      )}
    </div>
  );
};

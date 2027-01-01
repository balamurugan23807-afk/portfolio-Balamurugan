import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  color: string;
}

/**
 * Lightweight offscreen-baked Milky Way starry sky for Dark Mode.
 * Zero heavy gradient redraws per frame — just subtle twinkling stars + soft cursor parallax.
 */
const CosmicStarfieldCanvas: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nebulaCanvas = document.createElement('canvas');
    const nCtx = nebulaCanvas.getContext('2d');

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars: Star[] = [];
    let rafId = 0;
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;

    const starColors = ['#F8FAFC', '#E0F2FE', '#BAE6FD', '#C7D2FE', '#DDD6FE'];

    const bakeNebula = () => {
      nebulaCanvas.width = w;
      nebulaCanvas.height = h;
      if (!nCtx) return;
      nCtx.clearRect(0, 0, w, h);

      // Soft diagonal Milky Way band
      const band1 = nCtx.createRadialGradient(w * 0.25, h * 0.2, 20, w * 0.25, h * 0.2, w * 0.55);
      band1.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
      band1.addColorStop(0.5, 'rgba(76, 29, 149, 0.08)');
      band1.addColorStop(1, 'rgba(5, 7, 14, 0)');
      nCtx.fillStyle = band1;
      nCtx.fillRect(0, 0, w, h);

      const band2 = nCtx.createRadialGradient(w * 0.78, h * 0.72, 20, w * 0.78, h * 0.72, w * 0.5);
      band2.addColorStop(0, 'rgba(14, 165, 233, 0.10)');
      band2.addColorStop(0.55, 'rgba(124, 58, 237, 0.07)');
      band2.addColorStop(1, 'rgba(5, 7, 14, 0)');
      nCtx.fillStyle = band2;
      nCtx.fillRect(0, 0, w, h);

      const band3 = nCtx.createRadialGradient(w * 0.55, h * 0.12, 10, w * 0.55, h * 0.12, w * 0.35);
      band3.addColorStop(0, 'rgba(16, 185, 129, 0.06)');
      band3.addColorStop(1, 'rgba(5, 7, 14, 0)');
      nCtx.fillStyle = band3;
      nCtx.fillRect(0, 0, w, h);
    };

    const seedStars = () => {
      const count = w < 768 ? 95 : 190;
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.12 ? 1.5 + Math.random() * 0.7 : 0.6 + Math.random() * 0.85,
        baseAlpha: 0.25 + Math.random() * 0.6,
        speed: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      }));
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bakeNebula();
      seedStars();
    };
    resize();

    const draw = (now: number) => {
      const t = now * 0.001;
      px += (targetPx - px) * 0.06;
      py += (targetPy - py) * 0.06;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(nebulaCanvas, 0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = reducedMotion ? 1 : 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
        const depth = s.r > 1.3 ? 12 : 5;
        const sx = s.x + px * depth;
        const sy = s.y + py * depth;

        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPx = (e.clientX / w - 0.5) * -1;
      targetPy = (e.clientY / h - 0.5) * -1;
    };

    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

/**
 * Dual-atmosphere canvas:
 * - Light Mode: Clean Warm Alabaster dot-grid + soft pastel orbs + subtle spotlight.
 * - Dark Mode: Refined obsidian void + offscreen-baked Milky Way starry sky.
 */
export const CursorSpotlight: React.FC = () => {
  const { isLight } = useTheme();
  const { prefersReducedMotion } = usePhysics();
  const spotRef = useRef<HTMLDivElement>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const { scrollY } = useScroll();
  const orbParallaxSlow = useTransform(scrollY, [0, 3000], [0, -140]);
  const orbParallaxMid = useTransform(scrollY, [0, 3000], [0, 120]);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    setIsTouchDevice(coarse || 'ontouchstart' in window);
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
        spotRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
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
      <div className="bg-architectural-dots absolute inset-0" />

      {isLight ? (
        <>
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxSlow }}
            className={`${breatheClass} absolute -left-24 top-16 h-96 w-96 rounded-full bg-[#D1FAE5]/42 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxMid }}
            className={`${breatheClass} absolute -right-24 top-28 h-[26rem] w-[26rem] rounded-full bg-[#CFFAFE]/38 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxSlow }}
            className={`${breatheClass} absolute left-[22%] top-[44%] h-80 w-80 rounded-full bg-[#FEF3C7]/32 blur-3xl`}
          />
          <motion.div
            style={prefersReducedMotion ? undefined : { y: orbParallaxMid }}
            className={`${breatheClass} absolute right-[15%] top-[62%] h-96 w-96 rounded-full bg-[#EDE9FE]/42 blur-3xl`}
          />
        </>
      ) : (
        <CosmicStarfieldCanvas reducedMotion={prefersReducedMotion} />
      )}

      {!prefersReducedMotion && !isTouchDevice && (
        <div
          ref={spotRef}
          className="h-[480px] w-[480px] rounded-full blur-3xl will-change-transform transition-opacity duration-300"
          style={{
            opacity: isLight ? 0.48 : 0.22,
            background: isLight
              ? 'radial-gradient(circle, rgba(5,150,105,0.14) 0%, rgba(6,182,212,0.11) 36%, rgba(124,58,237,0.08) 70%, transparent 100%)'
              : 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, rgba(34,211,238,0.10) 50%, transparent 100%)',
          }}
        />
      )}
    </div>
  );
};

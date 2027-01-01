import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FigureProps {
  isLight: boolean;
  reducedMotion: boolean;
  hovered?: boolean;
  peeking?: boolean;
  sleepy?: boolean;
  burstId?: number;
}

interface InnerProps {
  reducedMotion: boolean;
  hovered: boolean;
  peeking: boolean;
  sleepy: boolean;
  burstId: number;
}

const usePointerGaze = (reducedMotion: boolean) => {
  const pointerRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);
  return pointerRef;
};

/* ──────────────────────────────────────────────────────────────
   LUO FENG — Swallowed Star Donghua Rounded 3D Chibi Figurine
   • Short sharp black hair (layered swept locks, visible face!)
   • Sleek Black God Suit (matte obsidian + silver/gold seams)
   • Iconic golden Soaring Shuttle (6 orbiting golden blade shards)
   • Smooth 3D head gaze, blinking eyes, swinging arms & spin-hop
   ────────────────────────────────────────────────────────────── */
const LuoFengChibi3D: React.FC<InnerProps> = ({
  reducedMotion,
  hovered,
  peeking,
  sleepy,
  burstId,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Group>(null);
  const eyeRRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const wingsRef = useRef<THREE.Group>(null);
  const pointerRef = usePointerGaze(reducedMotion);
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) spinTimerRef.current = 0.68;
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.1;
      rootRef.current.rotation.set(0, -0.16, 0);
      return;
    }

    let spin = 0;
    let hopY = 0;
    let sx = 1;
    let sy = 1;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.68;
      spin = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.22;
      if (p < 0.16) {
        const s = Math.sin((p / 0.16) * Math.PI);
        sy = 1 - s * 0.13;
        sx = 1 + s * 0.09;
      } else if (p < 0.78) {
        const s = Math.sin(((p - 0.16) / 0.62) * Math.PI);
        sy = 1 + s * 0.1;
        sx = 1 - s * 0.06;
      } else {
        const s = Math.sin(((p - 0.78) / 0.22) * Math.PI);
        sy = 1 - s * 0.09;
        sx = 1 + s * 0.06;
      }
    }

    const k = 1 - Math.exp(-12 * dt);
    rootRef.current.scale.set(
      THREE.MathUtils.lerp(rootRef.current.scale.x, 0.92 * sx, k),
      THREE.MathUtils.lerp(rootRef.current.scale.y, 0.92 * sy, k),
      THREE.MathUtils.lerp(rootRef.current.scale.z, 0.92 * sx, k)
    );
    rootRef.current.position.y = Math.sin(t * (hovered ? 3.8 : 2.3)) * 0.055 - 0.14 + hopY;
    rootRef.current.rotation.y = (peeking ? -0.38 : -0.14) + Math.sin(t * 0.85) * 0.18 + spin;
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      peeking ? -0.12 : Math.sin(t * 1.3) * 0.028,
      k
    );

    if (headRef.current) {
      // Blend pointer gaze with gentle curious left-right scanning when idle
      const curiousScan = Math.sin(t * 0.72) * 0.22;
      const gazeY = Math.abs(pointerRef.current.x) > 0.05 ? pointerRef.current.x * 0.34 : curiousScan;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        gazeY,
        k
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.08 : peeking ? -0.04 : pointerRef.current.y * 0.14 + Math.sin(t * 0.9) * 0.04,
        k
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        hovered ? 0.08 : peeking ? 0.1 : Math.sin(t * 1.1) * 0.035,
        k
      );
    }

    if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 2.8) * 0.14;
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.z,
        peeking ? -1.42 : -0.24 - Math.sin(t * (hovered ? 7.2 : 3.2)) * 0.18,
        k
      );
      rightArmRef.current.rotation.x = peeking ? -0.3 : -0.1;
    }

    const blink = t % 3.9;
    const eyeY = sleepy ? 0.22 : blink > 3.74 ? 0.12 : 1.0;
    if (eyeLRef.current) eyeLRef.current.scale.y = THREE.MathUtils.lerp(eyeLRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
    if (eyeRRef.current) eyeRRef.current.scale.y = THREE.MathUtils.lerp(eyeRRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));

    // Majestic breathing Shi Wu Wings (Chaotic Golden Wings)
    if (wingsRef.current) {
      wingsRef.current.rotation.z = Math.sin(t * (hovered ? 4.5 : 2.1)) * 0.06;
      wingsRef.current.rotation.y = Math.sin(t * (hovered ? 5.2 : 2.4)) * 0.14;
    }
  });

  const featherSpecs = [
    { len: 0.56, y: 0.24, ang: -0.32, col: '#F8FAFC', tip: '#FBBF24' },
    { len: 0.48, y: 0.1, ang: -0.58, col: '#E2E8F0', tip: '#10B981' },
    { len: 0.38, y: -0.05, ang: -0.84, col: '#CBD5E1', tip: '#38BDF8' },
  ];

  return (
    <group ref={rootRef} scale={0.9}>
      {/* Shi Wu Wings (Chaotic Golden Wings — Celestial Silver + Gold/Emerald Energy Feathers) */}
      <group ref={wingsRef} position={[0, 0.16, -0.28]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.16, 0, 0]}>
            {/* Shoulder wing hinge gold crest */}
            <mesh position={[side * 0.06, 0.12, 0.02]}>
              <octahedronGeometry args={[0.07, 0]} />
              <meshStandardMaterial color="#FBBF24" emissive="#D97706" emissiveIntensity={0.42} metalness={0.85} roughness={0.18} />
            </mesh>
            {featherSpecs.map((f, idx) => (
              <group
                key={idx}
                position={[side * 0.12, f.y, -0.02]}
                rotation={[0, side * -0.22, side * f.ang]}
              >
                <mesh position={[side * (f.len * 0.5), 0, 0]} rotation={[0, 0, side * -Math.PI / 2]}>
                  <capsuleGeometry args={[0.042, f.len, 6, 10]} />
                  <meshStandardMaterial color={f.col} metalness={0.62} roughness={0.2} />
                </mesh>
                <mesh position={[side * (f.len * 0.96), 0, 0]} rotation={[0, 0, side * -Math.PI / 2]}>
                  <coneGeometry args={[0.045, 0.16, 4]} />
                  <meshStandardMaterial color={f.tip} emissive={f.tip} emissiveIntensity={0.45} metalness={0.75} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* ── CUTE ROUNDED CHIBI HEAD (Short Black Anime Hair) ── */}
      <group ref={headRef} position={[0, 0.62, 0]}>
        {/* Soft warm chibi face */}
        <mesh>
          <sphereGeometry args={[0.42, 28, 24]} />
          <meshStandardMaterial color="#F7D7C2" roughness={0.65} metalness={0.0} />
        </mesh>

        {/* Ears */}
        <mesh position={[-0.41, -0.02, 0]}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial color="#F2C8AE" roughness={0.65} />
        </mesh>
        <mesh position={[0.41, -0.02, 0]}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial color="#F2C8AE" roughness={0.65} />
        </mesh>

        {/* Short sharp black hair dome */}
        <mesh position={[0, 0.1, -0.07]} scale={[1.05, 0.98, 1.04]}>
          <sphereGeometry args={[0.425, 24, 20]} />
          <meshStandardMaterial color="#18181B" roughness={0.5} metalness={0.18} />
        </mesh>

        {/* Sculpted layered swept bangs (framing forehead, eyes clearly visible!) */}
        {[
          { x: -0.25, y: 0.26, z: 0.28, rz: 0.32, s: 0.13, h: 0.3 },
          { x: -0.1, y: 0.27, z: 0.33, rz: 0.16, s: 0.125, h: 0.32 },
          { x: 0.08, y: 0.26, z: 0.33, rz: -0.14, s: 0.12, h: 0.29 },
          { x: 0.24, y: 0.24, z: 0.28, rz: -0.34, s: 0.12, h: 0.28 },
        ].map((b, i) => (
          <mesh
            key={i}
            position={[b.x, b.y, b.z]}
            rotation={[Math.PI * 0.85, 0, b.rz]}
          >
            <coneGeometry args={[b.s, b.h, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#18181B' : '#27272A'} roughness={0.48} metalness={0.15} />
          </mesh>
        ))}

        {/* Top subtle swept hair spikes */}
        <mesh position={[-0.18, 0.48, -0.02]} rotation={[0.15, 0, 0.35]}>
          <coneGeometry args={[0.12, 0.28, 7]} />
          <meshStandardMaterial color="#18181B" roughness={0.48} metalness={0.15} />
        </mesh>
        <mesh position={[0.12, 0.5, 0.04]} rotation={[0.2, 0, -0.26]}>
          <coneGeometry args={[0.13, 0.3, 7]} />
          <meshStandardMaterial color="#27272A" roughness={0.48} metalness={0.15} />
        </mesh>

        {/* Sharp determined eyebrows */}
        <mesh position={[-0.15, 0.12, 0.385]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.14, 0.026, 0.02]} />
          <meshBasicMaterial color="#18181B" />
        </mesh>
        <mesh position={[0.15, 0.12, 0.385]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.14, 0.026, 0.02]} />
          <meshBasicMaterial color="#18181B" />
        </mesh>

        {/* Expressive dark eyes with emerald-gold spirit iris & dual catchlights */}
        <group ref={eyeLRef} position={[-0.145, -0.01, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.058, 0.046, 8, 12]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.018, 0.042]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshBasicMaterial color="#059669" />
          </mesh>
          <mesh position={[0.022, 0.032, 0.054]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.018, -0.028, 0.054]}>
            <sphereGeometry args={[0.011, 6, 6]} />
            <meshBasicMaterial color="#A7F3D0" />
          </mesh>
        </group>
        <group ref={eyeRRef} position={[0.145, -0.01, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.058, 0.046, 8, 12]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.018, 0.042]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshBasicMaterial color="#059669" />
          </mesh>
          <mesh position={[0.022, 0.032, 0.054]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.018, -0.028, 0.054]}>
            <sphereGeometry args={[0.011, 6, 6]} />
            <meshBasicMaterial color="#A7F3D0" />
          </mesh>
        </group>

        {/* Subtle confident smile */}
        <mesh position={[0, -0.17, 0.395]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.055, 0.01, 6, 16, Math.PI]} />
          <meshBasicMaterial color="#8C5A44" />
        </mesh>

        {/* Soft warm blush */}
        <mesh position={[-0.25, -0.1, 0.34]}>
          <sphereGeometry args={[0.034, 8, 8]} />
          <meshBasicMaterial color="#F2A699" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0.25, -0.1, 0.34]}>
          <sphereGeometry args={[0.034, 8, 8]} />
          <meshBasicMaterial color="#F2A699" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* ── SHI WU DIVINE SILVER-WHITE ARMOR (Matches Light Mode Palette) ── */}
      {/* Gleaming champagne-gold high collar */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.036, 10, 24]} />
        <meshStandardMaterial color="#FBBF24" roughness={0.22} metalness={0.78} />
      </mesh>
      {/* Sleek silver-white divine armor torso */}
      <mesh position={[0, -0.05, 0]}>
        <capsuleGeometry args={[0.255, 0.28, 10, 20]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.22} metalness={0.42} />
      </mesh>
      {/* Portfolio-matched emerald & sky-cobalt celestial V-seams + gold core */}
      <mesh position={[-0.1, 0.03, 0.24]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.032, 0.26, 0.026]} />
        <meshStandardMaterial color="#059669" emissive="#10B981" emissiveIntensity={0.35} metalness={0.65} roughness={0.2} />
      </mesh>
      <mesh position={[0.1, 0.03, 0.24]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.032, 0.26, 0.026]} />
        <meshStandardMaterial color="#2563EB" emissive="#38BDF8" emissiveIntensity={0.35} metalness={0.65} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.06, 0.255]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.072, 0]} />
        <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.45} metalness={0.85} roughness={0.18} />
      </mesh>
      {/* Subtle silver shoulder guards */}
      <mesh position={[-0.31, 0.14, 0]}>
        <sphereGeometry args={[0.105, 12, 12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.62} roughness={0.24} />
      </mesh>
      <mesh position={[0.31, 0.14, 0]}>
        <sphereGeometry args={[0.105, 12, 12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.62} roughness={0.24} />
      </mesh>
      {/* Belt */}
      <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.026, 8, 22]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.78} roughness={0.22} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.32, 0.09, 0]}>
        <mesh position={[-0.03, -0.19, 0.03]}>
          <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.5} />
        </mesh>
        <mesh position={[-0.03, -0.35, 0.03]}>
          <sphereGeometry args={[0.072, 12, 12]} />
          <meshStandardMaterial color="#F7D7C2" roughness={0.65} />
        </mesh>
      </group>

      {/* Right Arm (Waves/Points!) */}
      <group ref={rightArmRef} position={[0.32, 0.09, 0]}>
        <mesh position={[0.03, -0.19, 0.03]}>
          <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.5} />
        </mesh>
        <mesh position={[0.03, -0.35, 0.03]}>
          <sphereGeometry args={[0.072, 12, 12]} />
          <meshStandardMaterial color="#F7D7C2" roughness={0.65} />
        </mesh>
      </group>

      {/* Silver-White Combat Leg Greaves */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.125, -0.45, 0]}>
          <mesh>
            <capsuleGeometry args={[0.082, 0.18, 8, 12]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.13, 0.03]}>
            <boxGeometry args={[0.13, 0.09, 0.19]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.78} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ──────────────────────────────────────────────────────────────
   BABATA — Swallowed Star Donghua Rounded 3D Chibi AI Spirit
   • Vibrant cyan-blue bob hair + soft rounded anime bangs
   • Iconic neon-cyan & violet curved mechanical horns
   • Big sparkling cyan-blue eyes, gold forehead star gem
   • Dark indigo galaxy bodysuit, flapping mini cyan-violet wings
   ────────────────────────────────────────────────────────────── */
const BabataChibi3D: React.FC<InnerProps> = ({
  reducedMotion,
  hovered,
  peeking,
  sleepy,
  burstId,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Group>(null);
  const eyeRRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const wingsRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pointerRef = usePointerGaze(reducedMotion);
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) spinTimerRef.current = 0.68;
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.08;
      rootRef.current.rotation.set(0, -0.16, 0);
      return;
    }

    let spin = 0;
    let hopY = 0;
    let sx = 1;
    let sy = 1;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.68;
      spin = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.22;
      if (p < 0.16) {
        const s = Math.sin((p / 0.16) * Math.PI);
        sy = 1 - s * 0.13;
        sx = 1 + s * 0.09;
      } else if (p < 0.78) {
        const s = Math.sin(((p - 0.16) / 0.62) * Math.PI);
        sy = 1 + s * 0.1;
        sx = 1 - s * 0.06;
      } else {
        const s = Math.sin(((p - 0.78) / 0.22) * Math.PI);
        sy = 1 - s * 0.09;
        sx = 1 + s * 0.06;
      }
    }

    const k = 1 - Math.exp(-12 * dt);
    rootRef.current.scale.set(
      THREE.MathUtils.lerp(rootRef.current.scale.x, 0.92 * sx, k),
      THREE.MathUtils.lerp(rootRef.current.scale.y, 0.92 * sy, k),
      THREE.MathUtils.lerp(rootRef.current.scale.z, 0.92 * sx, k)
    );
    rootRef.current.position.y = Math.sin(t * (hovered ? 4.2 : 2.6)) * 0.08 - 0.1 + hopY;
    rootRef.current.rotation.y = (peeking ? -0.4 : -0.14) + Math.sin(t * 1.0) * 0.22 + spin;
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      peeking ? -0.14 : Math.cos(t * 1.5) * 0.036,
      k
    );

    if (headRef.current) {
      const curiousScan = Math.sin(t * 0.85 + 1.2) * 0.26;
      const gazeY = Math.abs(pointerRef.current.x) > 0.05 ? pointerRef.current.x * 0.36 : curiousScan;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        gazeY,
        k
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.07 : peeking ? -0.04 : pointerRef.current.y * 0.14 + Math.cos(t * 0.95) * 0.045,
        k
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        hovered ? 0.09 : peeking ? 0.12 : Math.sin(t * 1.35) * 0.045,
        k
      );
    }

    if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 3.4) * 0.16;
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.z,
        peeking ? -1.48 : -0.32 - Math.abs(Math.sin(t * (hovered ? 7.8 : 4.2))) * 0.38,
        k
      );
    }
    if (wingsRef.current) wingsRef.current.rotation.y = Math.sin(t * 4.8) * 0.18;
    if (ringRef.current) ringRef.current.rotation.z += dt * (hovered ? 2.4 : 1.15);

    const blink = t % 3.2;
    const eyeY = sleepy ? 0.2 : blink > 3.04 ? 0.12 : 1.0;
    if (eyeLRef.current) eyeLRef.current.scale.y = THREE.MathUtils.lerp(eyeLRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
    if (eyeRRef.current) eyeRRef.current.scale.y = THREE.MathUtils.lerp(eyeRRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
  });

  return (
    <group ref={rootRef} scale={0.92}>
      {/* Holographic Data Ring below Babata */}
      <mesh ref={ringRef} position={[0, -0.58, 0]} rotation={[Math.PI * 0.46, 0.1, 0]}>
        <torusGeometry args={[0.56, 0.015, 8, 40]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.72} />
      </mesh>

      {/* Multi-Feather Translucent Holographic Spirit Wings (paired with Luo Feng!) */}
      <group ref={wingsRef} position={[0, 0.08, -0.28]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.17, 0, 0]} rotation={[0, side * -0.22, side * -0.26]}>
            <mesh position={[side * 0.04, 0.12, 0.02]}>
              <octahedronGeometry args={[0.058, 0]} />
              <meshBasicMaterial color="#22D3EE" />
            </mesh>
            <mesh position={[side * 0.25, 0.14, 0]} rotation={[0, 0, side * -0.26]}>
              <capsuleGeometry args={[0.048, 0.36, 6, 10]} />
              <meshBasicMaterial color="#22D3EE" transparent opacity={0.62} />
            </mesh>
            <mesh position={[side * 0.21, 0.0, 0]} rotation={[0, 0, side * -0.02]}>
              <capsuleGeometry args={[0.04, 0.28, 6, 10]} />
              <meshBasicMaterial color="#A78BFA" transparent opacity={0.56} />
            </mesh>
            <mesh position={[side * 0.15, -0.13, 0]} rotation={[0, 0, side * 0.22]}>
              <capsuleGeometry args={[0.032, 0.18, 6, 10]} />
              <meshBasicMaterial color="#FBBF24" transparent opacity={0.48} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ── CUTE ROUNDED CHIBI BABATA HEAD ── */}
      <group ref={headRef} position={[0, 0.6, 0]}>
        {/* Porcelain cute face */}
        <mesh>
          <sphereGeometry args={[0.41, 28, 24]} />
          <meshStandardMaterial color="#F1E6E0" roughness={0.62} />
        </mesh>

        {/* Vibrant cyan-blue hair dome */}
        <mesh position={[0, 0.08, -0.07]} scale={[1.07, 1.0, 1.05]}>
          <sphereGeometry args={[0.43, 24, 20]} />
          <meshStandardMaterial color="#0EA5E9" emissive="#0369A1" emissiveIntensity={0.22} roughness={0.35} metalness={0.28} />
        </mesh>

        {/* Cute blunt rounded anime bangs */}
        {[-0.22, -0.08, 0.06, 0.2].map((x, i) => (
          <mesh key={i} position={[x, 0.24, 0.33]} rotation={[Math.PI * 0.86, 0, -x * 0.55]}>
            <coneGeometry args={[0.11, 0.28, 8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#38BDF8' : '#0EA5E9'}
              emissive="#0284C7"
              emissiveIntensity={0.28}
              roughness={0.32}
            />
          </mesh>
        ))}

        {/* Side bob hair curtains */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.37, -0.06, 0.16]} rotation={[0.08, 0, side * 0.18]}>
            <capsuleGeometry args={[0.095, 0.34, 8, 12]} />
            <meshStandardMaterial color="#0284C7" emissive="#4C1D95" emissiveIntensity={0.2} roughness={0.35} />
          </mesh>
        ))}

        {/* Iconic Neon-Cyan & Violet Mechanical Horns */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.32, 0.36, 0.02]} rotation={[0.12, 0, side * -0.5]}>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.095, 0.12, 0.1, 12]} />
              <meshStandardMaterial color="#7C3AED" metalness={0.68} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <coneGeometry args={[0.088, 0.42, 8]} />
              <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={0.55} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* Gold forehead star gem & glowing cyan hairband arc */}
        <mesh position={[0, 0.26, 0.18]} rotation={[0.5, 0, 0]}>
          <torusGeometry args={[0.38, 0.014, 8, 28, Math.PI]} />
          <meshBasicMaterial color="#22D3EE" />
        </mesh>
        <mesh position={[0, 0.24, 0.42]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.066, 0]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>

        {/* Pointed anime spirit ears + cyan studs */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.41, -0.03, 0.06]} rotation={[0, 0, side * -0.4]}>
            <mesh>
              <coneGeometry args={[0.055, 0.16, 6]} />
              <meshStandardMaterial color="#F1E6E0" roughness={0.62} />
            </mesh>
            <mesh position={[side * 0.02, -0.04, 0.03]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color="#22D3EE" />
            </mesh>
          </group>
        ))}

        {/* Playful smug smile */}
        <mesh position={[0, -0.17, 0.39]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.05, 0.01, 6, 14, Math.PI]} />
          <meshBasicMaterial color="#9D5C6E" />
        </mesh>

        {/* Big sparkling anime eyes with dual catchlights */}
        <group ref={eyeLRef} position={[-0.145, -0.02, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.064, 0.054, 8, 12]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.01, 0.035]}>
            <capsuleGeometry args={[0.045, 0.036, 8, 10]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          <mesh position={[0.024, 0.032, 0.064]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.02, -0.028, 0.062]}>
            <sphereGeometry args={[0.012, 6, 6]} />
            <meshBasicMaterial color="#E0F2FE" />
          </mesh>
        </group>
        <group ref={eyeRRef} position={[0.145, -0.02, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.064, 0.054, 8, 12]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.01, 0.035]}>
            <capsuleGeometry args={[0.045, 0.036, 8, 10]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          <mesh position={[0.024, 0.032, 0.064]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.02, -0.028, 0.062]}>
            <sphereGeometry args={[0.012, 6, 6]} />
            <meshBasicMaterial color="#E0F2FE" />
          </mesh>
        </group>

        {/* Cute soft violet blush */}
        <mesh position={[-0.24, -0.1, 0.34]}>
          <sphereGeometry args={[0.036, 8, 8]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.5} />
        </mesh>
        <mesh position={[0.24, -0.1, 0.34]}>
          <sphereGeometry args={[0.036, 8, 8]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.5} />
        </mesh>
      </group>

      {/* Gold choker */}
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.028, 8, 22]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Galaxy bodysuit cyan seam lines, gold star clasp & spirit skirt */}
      <mesh position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.35, 0.84, 22]} />
        <meshStandardMaterial color="#1E1B4B" emissive="#4C1D95" emissiveIntensity={0.35} roughness={0.32} metalness={0.45} />
      </mesh>
      <mesh position={[-0.1, -0.04, 0.25]} rotation={[0, 0, 0.26]}>
        <boxGeometry args={[0.024, 0.32, 0.02]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>
      <mesh position={[0.1, -0.04, 0.25]} rotation={[0, 0, -0.26]}>
        <boxGeometry args={[0.024, 0.32, 0.02]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>
      <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.022, 8, 22]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.31, 0.016, 8, 28]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>
      <mesh position={[0, 0.02, 0.27]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.088, 0]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.31, 0.06, 0]}>
        <mesh position={[-0.03, -0.18, 0.04]}>
          <capsuleGeometry args={[0.065, 0.22, 8, 10]} />
          <meshStandardMaterial color="#7C3AED" emissive="#5B21B6" emissiveIntensity={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[-0.03, -0.32, 0.04]}>
          <sphereGeometry args={[0.068, 10, 10]} />
          <meshStandardMaterial color="#F1E6E0" roughness={0.62} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.31, 0.06, 0]}>
        <mesh position={[0.03, -0.18, 0.04]}>
          <capsuleGeometry args={[0.065, 0.22, 8, 10]} />
          <meshStandardMaterial color="#7C3AED" emissive="#5B21B6" emissiveIntensity={0.3} roughness={0.35} />
        </mesh>
        <mesh position={[0.03, -0.32, 0.04]}>
          <sphereGeometry args={[0.068, 10, 10]} />
          <meshStandardMaterial color="#F1E6E0" roughness={0.62} />
        </mesh>
      </group>
    </group>
  );
};

class FigureBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const ActionFigure3D: React.FC<FigureProps> = ({
  isLight,
  reducedMotion,
  hovered = false,
  peeking = false,
  sleepy = false,
  burstId = 0,
}) => {
  const [tabVisible, setTabVisible] = useState(
    () => (typeof document === 'undefined' ? true : !document.hidden)
  );
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div
      className="pointer-events-none relative h-full w-full shrink-0 overflow-hidden"
      style={{
        width: '100%',
        height: '100%',
        maxWidth: '100%',
        maxHeight: '100%',
        contain: 'strict',
      }}
    >
      <FigureBoundary>
        <Suspense fallback={null}>
          <Canvas
            frameloop={tabVisible && !reducedMotion ? 'always' : 'demand'}
            dpr={[1, 1.25]}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
            camera={{ position: [0, 0.14, 3.65], fov: 35 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'low-power',
            }}
          >
            <hemisphereLight
              color={isLight ? '#FFFFFF' : '#E0F2FE'}
              groundColor={isLight ? '#CBD5E1' : '#312E81'}
              intensity={isLight ? 1.1 : 0.8}
            />
            <directionalLight position={[3, 4, 4]} intensity={1.45} color="#FFFFFF" />
            <directionalLight
              position={[-3, 1, -2]}
              intensity={0.55}
              color={isLight ? '#FBBF24' : '#22D3EE'}
            />
            {isLight ? (
              <LuoFengChibi3D
                reducedMotion={reducedMotion}
                hovered={hovered}
                peeking={peeking}
                sleepy={sleepy}
                burstId={burstId}
              />
            ) : (
              <BabataChibi3D
                reducedMotion={reducedMotion}
                hovered={hovered}
                peeking={peeking}
                sleepy={sleepy}
                burstId={burstId}
              />
            )}
          </Canvas>
        </Suspense>
      </FigureBoundary>
    </div>
  );
};

import React, { Component, Suspense, useEffect, useRef } from 'react';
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

interface InnerFigureProps {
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
   LUO FENG (Light Mode) — High-Detail Chibi Battle Armor
   Pearl-white & gunmetal layered plating, emerald energy seams,
   champagne-gold V-crest, layered iris visor & 4 orbiting blades.
   ────────────────────────────────────────────────────────────── */
const LuoFeng3D: React.FC<InnerFigureProps> = ({
  reducedMotion,
  hovered,
  peeking,
  sleepy,
  burstId,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const waveArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const bladesRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Group>(null);
  const eyeRRef = useRef<THREE.Group>(null);
  const thrustLRef = useRef<THREE.Mesh>(null);
  const thrustRRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);
  const pointerRef = usePointerGaze(reducedMotion);
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) spinTimerRef.current = 0.72;
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.05;
      rootRef.current.rotation.set(0, -0.1, peeking ? -0.1 : 0);
      return;
    }

    // Celebratory 360° spin-hop with classic squash-and-stretch
    let spinAngle = 0;
    let hopY = 0;
    let sx = 1;
    let sy = 1;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.72;
      spinAngle = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.2;
      // Anticipation squash -> apex stretch -> soft landing squash
      if (p < 0.16) {
        const s = Math.sin((p / 0.16) * Math.PI);
        sy = 1 - s * 0.14;
        sx = 1 + s * 0.1;
      } else if (p < 0.75) {
        const s = Math.sin(((p - 0.16) / 0.59) * Math.PI);
        sy = 1 + s * 0.11;
        sx = 1 - s * 0.07;
      } else {
        const s = Math.sin(((p - 0.75) / 0.25) * Math.PI);
        sy = 1 - s * 0.1;
        sx = 1 + s * 0.07;
      }
      if (burstRingRef.current) {
        burstRingRef.current.visible = true;
        const s = 0.5 + p * 1.15;
        burstRingRef.current.scale.set(s, s, 1);
        (burstRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
      }
    } else if (burstRingRef.current) {
      burstRingRef.current.visible = false;
    }

    const k = 1 - Math.exp(-11 * dt);
    rootRef.current.scale.set(
      THREE.MathUtils.lerp(rootRef.current.scale.x, 0.78 * sx, k),
      THREE.MathUtils.lerp(rootRef.current.scale.y, 0.78 * sy, k),
      THREE.MathUtils.lerp(rootRef.current.scale.z, 0.78 * sx, k)
    );
    const bob = Math.sin(t * (hovered ? 3.8 : 2.3)) * (hovered ? 0.08 : 0.06);
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, bob - 0.05 + hopY, k);
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      (peeking ? -0.16 : 0) + Math.sin(t * 1.3) * 0.035,
      k
    );
    rootRef.current.rotation.y = (peeking ? -0.3 : -0.08) + Math.sin(t * 0.85) * 0.2 + spinAngle;

    if (headRef.current) {
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        peeking ? 0.1 : hovered ? 0.07 : Math.sin(t * 1.7) * 0.035,
        k
      );
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        pointerRef.current.x * 0.26,
        k
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.06 : pointerRef.current.y * 0.12,
        k
      );
    }

    if (waveArmRef.current) {
      const targetZ = peeking
        ? -1.62
        : -2.26 + Math.sin(t * (hovered ? 7.6 : 4.8)) * (hovered ? 0.42 : 0.3);
      waveArmRef.current.rotation.z = THREE.MathUtils.lerp(waveArmRef.current.rotation.z, targetZ, k);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.26 + Math.sin(t * 2.1 + 1) * 0.06;
    }

    // Orbiting mini psychic flying blades (Soaring Shuttle homage)
    if (bladesRef.current) {
      bladesRef.current.rotation.z += dt * (hovered ? 1.5 : 0.65);
    }

    // Expressive eyes blink + sleepy droop
    const blinkCycle = t % 3.6;
    const eyeY =
      spinTimerRef.current > 0.2 ? 0.4 : sleepy ? 0.22 : blinkCycle > 3.45 ? 0.12 : 1.0;
    if (eyeLRef.current) eyeLRef.current.scale.y = THREE.MathUtils.lerp(eyeLRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
    if (eyeRRef.current) eyeRRef.current.scale.y = THREE.MathUtils.lerp(eyeRRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));

    const thrust = (hovered ? 1.06 : 0.85) + Math.sin(t * 17) * 0.2;
    if (thrustLRef.current) thrustLRef.current.scale.set(1, thrust, 1);
    if (thrustRRef.current) thrustRRef.current.scale.set(1, thrust, 1);
    if (haloRef.current) haloRef.current.rotation.z += dt * (hovered ? 2.4 : 1.0);
  });

  const bladeAngles = [0.6, 2.55, 3.75, 5.65];

  return (
    <group ref={rootRef} scale={0.78}>
      {/* Burst ring on click/slogan */}
      <mesh ref={burstRingRef} visible={false} position={[0, 0.05, 0.15]}>
        <torusGeometry args={[0.76, 0.03, 10, 36]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0} />
      </mesh>

      {/* 4 Mini Orbiting Psychic Blades behind shoulders */}
      <group ref={bladesRef} position={[0, 0.2, -0.34]}>
        {bladeAngles.map((a, i) => (
          <group key={i} rotation={[0, 0, a]}>
            <mesh position={[0.78, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.052, 0.34, 4]} />
              <meshPhysicalMaterial
                color="#34D399"
                emissive="#059669"
                emissiveIntensity={0.65}
                roughness={0.12}
                metalness={0.7}
                transparent
                opacity={0.9}
              />
            </mesh>
            <mesh position={[0.64, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.034, 0.14, 4]} />
              <meshStandardMaterial color="#FBBF24" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Flight halo under boots */}
      <mesh ref={haloRef} position={[0, -0.84, 0]} rotation={[Math.PI * 0.46, 0, 0]}>
        <torusGeometry args={[0.42, 0.015, 8, 36]} />
        <meshBasicMaterial color="#059669" transparent opacity={0.55} />
      </mesh>

      {/* ── SCULPTED CHIBI BATTLE-ARMOR HELMET ── */}
      <group ref={headRef} position={[0, 0.64, 0]}>
        {/* Primary pearl helmet dome */}
        <mesh>
          <sphereGeometry args={[0.46, 32, 28]} />
          <meshPhysicalMaterial
            color="#F8FAFC"
            roughness={0.14}
            metalness={0.28}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>
        {/* Helmet crown ridge seam */}
        <mesh position={[0, 0.18, -0.02]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.1, 0.46, 0.72]} />
          <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.25} />
        </mesh>
        {/* Gunmetal lower cheek guards */}
        <mesh position={[-0.29, -0.18, 0.2]} rotation={[0, 0.45, -0.18]}>
          <boxGeometry args={[0.24, 0.17, 0.24]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.29, -0.18, 0.2]} rotation={[0, -0.45, 0.18]}>
          <boxGeometry args={[0.24, 0.17, 0.24]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Chin guard */}
        <mesh position={[0, -0.26, 0.34]}>
          <boxGeometry args={[0.26, 0.1, 0.16]} />
          <meshStandardMaterial color="#059669" metalness={0.65} roughness={0.22} />
        </mesh>
        {/* Ear comms pods + emerald LED rings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.46, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.13, 0.11, 0.13, 18]} />
              <meshStandardMaterial color="#1E293B" metalness={0.72} roughness={0.25} />
            </mesh>
            <mesh position={[0, side * -0.068, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.02, 16]} />
              <meshBasicMaterial color="#10B981" />
            </mesh>
          </group>
        ))}

        {/* Curved glossy visor */}
        <mesh position={[0, -0.02, 0.33]} scale={[1.1, 0.72, 0.56]}>
          <sphereGeometry args={[0.37, 28, 22]} />
          <meshPhysicalMaterial color="#090D16" roughness={0.05} metalness={0.86} clearcoat={1} />
        </mesh>
        {/* Subtle emerald visor brow rim */}
        <mesh position={[0, 0.16, 0.36]} rotation={[Math.PI * 0.52, 0, 0]} scale={[1.14, 0.65, 1]}>
          <torusGeometry args={[0.32, 0.018, 8, 28, Math.PI]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>

        {/* Detailed Luminous Eyes with Iris & White Glint */}
        <group ref={eyeLRef} position={[-0.145, -0.01, 0.535]}>
          <mesh>
            <capsuleGeometry args={[0.055, 0.048, 8, 14]} />
            <meshBasicMaterial color="#34D399" />
          </mesh>
          <mesh position={[0.022, 0.026, 0.048]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
        <group ref={eyeRRef} position={[0.145, -0.01, 0.535]}>
          <mesh>
            <capsuleGeometry args={[0.055, 0.048, 8, 14]} />
            <meshBasicMaterial color="#34D399" />
          </mesh>
          <mesh position={[0.022, 0.026, 0.048]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Swept Twin Emerald V-Fin Crests + Gold Centerpiece */}
        <mesh position={[-0.24, 0.42, 0.2]} rotation={[-0.22, 0.18, 0.72]}>
          <coneGeometry args={[0.068, 0.48, 4]} />
          <meshStandardMaterial color="#059669" metalness={0.7} roughness={0.18} />
        </mesh>
        <mesh position={[0.24, 0.42, 0.2]} rotation={[-0.22, -0.18, -0.72]}>
          <coneGeometry args={[0.068, 0.48, 4]} />
          <meshStandardMaterial color="#059669" metalness={0.7} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.34, 0.32]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.092, 0]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.48}
            metalness={0.82}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* ── LAYERED MECHA TORSO & ARMOR ── */}
      {/* Armored Collar */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.048, 10, 24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Core chest block */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.31, 0.24, 0.46, 12]} />
        <meshPhysicalMaterial
          color="#F8FAFC"
          roughness={0.16}
          metalness={0.34}
          clearcoat={0.95}
        />
      </mesh>
      {/* Angled left/right breastplate segments */}
      <mesh position={[-0.14, 0.04, 0.24]} rotation={[0.14, 0.28, 0]}>
        <boxGeometry args={[0.2, 0.22, 0.1]} />
        <meshStandardMaterial color="#059669" metalness={0.62} roughness={0.22} />
      </mesh>
      <mesh position={[0.14, 0.04, 0.24]} rotation={[0.14, -0.28, 0]}>
        <boxGeometry args={[0.2, 0.22, 0.1]} />
        <meshStandardMaterial color="#059669" metalness={0.62} roughness={0.22} />
      </mesh>
      {/* Reactor Hex Core */}
      <mesh position={[0, 0.03, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.088, 0.088, 0.06, 6]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.82} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.03, 0.345]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.052, 0.052, 0.02, 6]} />
        <meshBasicMaterial color="#34D399" />
      </mesh>

      {/* Waist Belt + Gold Buckle */}
      <mesh position={[0, -0.27, 0]}>
        <cylinderGeometry args={[0.24, 0.26, 0.12, 12]} />
        <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.27, 0.25]}>
        <boxGeometry args={[0.13, 0.09, 0.05]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.85} roughness={0.16} />
      </mesh>

      {/* Tiered Shoulder Pauldrons */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.4, 0.09, 0]}>
          <mesh rotation={[0, 0, side * -0.25]}>
            <sphereGeometry args={[0.155, 16, 14]} />
            <meshStandardMaterial color="#059669" metalness={0.62} roughness={0.22} />
          </mesh>
          <mesh position={[side * 0.08, 0.08, 0]} rotation={[0, 0, side * -0.7]}>
            <boxGeometry args={[0.18, 0.05, 0.18]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.82} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Left Arm with Gauntlet Cuff */}
      <group ref={leftArmRef} position={[-0.4, 0.04, 0]}>
        <mesh position={[-0.04, -0.2, 0.05]}>
          <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
          <meshStandardMaterial color="#1E293B" metalness={0.58} roughness={0.28} />
        </mesh>
        <mesh position={[-0.04, -0.29, 0.05]}>
          <cylinderGeometry args={[0.09, 0.082, 0.1, 10]} />
          <meshStandardMaterial color="#059669" metalness={0.65} roughness={0.22} />
        </mesh>
        <mesh position={[-0.04, -0.37, 0.05]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.4} roughness={0.2} />
        </mesh>
      </group>

      {/* Right Waving / Pointing Arm with Gold Gauntlet */}
      <group ref={waveArmRef} position={[0.4, 0.04, 0]}>
        <mesh position={[0, -0.2, 0.05]}>
          <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
          <meshStandardMaterial color="#1E293B" metalness={0.58} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.29, 0.05]}>
          <cylinderGeometry args={[0.09, 0.082, 0.1, 10]} />
          <meshStandardMaterial color="#059669" metalness={0.65} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.38, 0.05]}>
          <sphereGeometry args={[0.078, 12, 12]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.32}
            metalness={0.7}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Mini Armored Legs, Knee Pads & Thruster Boots */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.16, -0.52, 0]}>
          <mesh>
            <capsuleGeometry args={[0.095, 0.2, 8, 12]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.04, 0.095]}>
            <boxGeometry args={[0.1, 0.09, 0.06]} />
            <meshStandardMaterial color="#059669" metalness={0.65} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.15, 0.03]}>
            <boxGeometry args={[0.15, 0.11, 0.22]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.38} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh ref={thrustLRef} position={[-0.16, -0.82, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.058, 0.2, 10]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.85} />
      </mesh>
      <mesh ref={thrustRRef} position={[0.16, -0.82, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.058, 0.2, 10]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.85} />
      </mesh>
    </group>
  );
};

/* ──────────────────────────────────────────────────────────────
   BABATA (Dark Mode) — High-Detail Chibi AI Spirit (Planet Yun Mo)
   Sculpted cyan-blue anime bangs, neon mechanical horns, large
   sparkling eyes, mini holographic wings, galaxy bodysuit & data rings.
   ────────────────────────────────────────────────────────────── */
const Babata3D: React.FC<InnerFigureProps> = ({
  reducedMotion,
  hovered,
  peeking,
  sleepy,
  burstId,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const waveArmRef = useRef<THREE.Group>(null);
  const wingsRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const eyeLRef = useRef<THREE.Group>(null);
  const eyeRRef = useRef<THREE.Group>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);
  const pointerRef = usePointerGaze(reducedMotion);
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) spinTimerRef.current = 0.72;
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.04;
      rootRef.current.rotation.set(0, -0.08, peeking ? -0.1 : 0);
      return;
    }

    let spinAngle = 0;
    let hopY = 0;
    let sx = 1;
    let sy = 1;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.72;
      spinAngle = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.22;
      if (p < 0.16) {
        const s = Math.sin((p / 0.16) * Math.PI);
        sy = 1 - s * 0.14;
        sx = 1 + s * 0.1;
      } else if (p < 0.75) {
        const s = Math.sin(((p - 0.16) / 0.59) * Math.PI);
        sy = 1 + s * 0.11;
        sx = 1 - s * 0.07;
      } else {
        const s = Math.sin(((p - 0.75) / 0.25) * Math.PI);
        sy = 1 - s * 0.1;
        sx = 1 + s * 0.07;
      }
      if (burstRingRef.current) {
        burstRingRef.current.visible = true;
        const s = 0.5 + p * 1.2;
        burstRingRef.current.scale.set(s, s, 1);
        (burstRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.88;
      }
    } else if (burstRingRef.current) {
      burstRingRef.current.visible = false;
    }

    const k = 1 - Math.exp(-11 * dt);
    rootRef.current.scale.set(
      THREE.MathUtils.lerp(rootRef.current.scale.x, 0.78 * sx, k),
      THREE.MathUtils.lerp(rootRef.current.scale.y, 0.78 * sy, k),
      THREE.MathUtils.lerp(rootRef.current.scale.z, 0.78 * sx, k)
    );
    const bob = Math.sin(t * (hovered ? 4.0 : 2.6)) * (hovered ? 0.095 : 0.075);
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, bob - 0.04 + hopY, k);
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      (peeking ? -0.16 : 0) + Math.cos(t * 1.5) * 0.04,
      k
    );
    rootRef.current.rotation.y = (peeking ? -0.32 : -0.08) + Math.sin(t * 1.0) * 0.24 + spinAngle;

    if (headRef.current) {
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        peeking ? 0.1 : hovered ? 0.07 : Math.sin(t * 1.9) * 0.04,
        k
      );
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        pointerRef.current.x * 0.28,
        k
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.06 : pointerRef.current.y * 0.12,
        k
      );
    }

    if (waveArmRef.current) {
      const targetZ = peeking
        ? -1.6
        : -2.14 + Math.sin(t * (hovered ? 8.2 : 5.4)) * 0.4;
      waveArmRef.current.rotation.z = THREE.MathUtils.lerp(waveArmRef.current.rotation.z, targetZ, k);
    }
    if (wingsRef.current) {
      wingsRef.current.rotation.y = Math.sin(t * 4.2) * 0.16;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.y += dt * (hovered ? 2.5 : 1.3);
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * (hovered ? 2.0 : 0.95);
    if (shardsRef.current) shardsRef.current.rotation.y -= dt * (hovered ? 1.8 : 0.9);

    const blinkCycle = t % 3.2;
    const eyeY =
      spinTimerRef.current > 0.2 ? 0.4 : sleepy ? 0.2 : blinkCycle > 3.04 ? 0.12 : 1.0;
    if (eyeLRef.current) eyeLRef.current.scale.y = THREE.MathUtils.lerp(eyeLRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
    if (eyeRRef.current) eyeRRef.current.scale.y = THREE.MathUtils.lerp(eyeRRef.current.scale.y, eyeY, 1 - Math.exp(-26 * dt));
  });

  return (
    <group ref={rootRef} scale={0.78}>
      {/* Burst ring on click/slogan */}
      <mesh ref={burstRingRef} visible={false} position={[0, 0.05, 0.15]}>
        <torusGeometry args={[0.76, 0.03, 10, 36]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0} />
      </mesh>

      {/* Orbiting Holographic Data Ring + Satellite Gems */}
      <group ref={ring1Ref} position={[0, -0.5, 0]} rotation={[0.24, 0, 0.18]}>
        <mesh rotation={[Math.PI * 0.48, 0, 0]}>
          <torusGeometry args={[0.56, 0.016, 10, 48]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.8} />
        </mesh>
        <mesh position={[0.56, 0, 0]}>
          <octahedronGeometry args={[0.056, 0]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        <mesh position={[-0.56, 0, 0]}>
          <octahedronGeometry args={[0.048, 0]} />
          <meshBasicMaterial color="#A78BFA" />
        </mesh>
      </group>

      {/* Counter-Rotating Violet Energy Ring */}
      <mesh ref={ring2Ref} position={[0, 0.18, -0.06]} rotation={[Math.PI * 0.4, -0.22, 0]}>
        <torusGeometry args={[0.64, 0.012, 8, 40]} />
        <meshBasicMaterial color="#A78BFA" transparent opacity={0.48} />
      </mesh>

      {/* 3 Floating Holographic Data Shards */}
      <group ref={shardsRef} position={[0, 0.35, 0]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.72, Math.sin(i * 1.4) * 0.2, Math.sin(a) * 0.72]}
          >
            <octahedronGeometry args={[0.048, 0]} />
            <meshBasicMaterial color={i === 0 ? '#22D3EE' : i === 1 ? '#C084FC' : '#FBBF24'} />
          </mesh>
        ))}
      </group>

      {/* Mini Translucent Holographic AI Spirit Wings */}
      <group ref={wingsRef} position={[0, 0.08, -0.28]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.22, 0, 0]} rotation={[0, side * -0.25, side * -0.35]}>
            <mesh position={[side * 0.24, 0.1, 0]} rotation={[0, 0, side * -0.3]}>
              <boxGeometry args={[0.42, 0.14, 0.025]} />
              <meshBasicMaterial color="#22D3EE" transparent opacity={0.55} />
            </mesh>
            <mesh position={[side * 0.19, -0.08, 0]} rotation={[0, 0, side * 0.15]}>
              <boxGeometry args={[0.3, 0.1, 0.02]} />
              <meshBasicMaterial color="#A78BFA" transparent opacity={0.48} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ── SCULPTED CHIBI BABATA HEAD & ANIME HAIR ── */}
      <group ref={headRef} position={[0, 0.62, 0]}>
        {/* Porcelain cute face */}
        <mesh>
          <sphereGeometry args={[0.41, 32, 28]} />
          <meshPhysicalMaterial
            color="#E2E8F0"
            roughness={0.35}
            metalness={0.05}
            clearcoat={0.3}
          />
        </mesh>

        {/* Main vibrant cyan-blue hair dome */}
        <mesh position={[0, 0.06, -0.06]}>
          <sphereGeometry args={[0.445, 32, 24]} />
          <meshPhysicalMaterial
            color="#0EA5E9"
            emissive="#1D4ED8"
            emissiveIntensity={0.28}
            roughness={0.25}
            metalness={0.38}
            clearcoat={0.9}
          />
        </mesh>

        {/* Sculpted blunt anime front bangs */}
        {[-0.22, -0.09, 0.05, 0.19].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 0.24, 0.34]}
            rotation={[0.35, 0, -x * 0.6]}
          >
            <coneGeometry args={[0.105, 0.28, 6]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#38BDF8' : '#0EA5E9'}
              emissive="#0284C7"
              emissiveIntensity={0.3}
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
        ))}
        {/* Side framing hair locks */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.37, -0.06, 0.18]}
            rotation={[0.1, 0, side * 0.18]}
          >
            <capsuleGeometry args={[0.09, 0.34, 6, 12]} />
            <meshStandardMaterial
              color="#0284C7"
              emissive="#4C1D95"
              emissiveIntensity={0.22}
              roughness={0.24}
              metalness={0.35}
            />
          </mesh>
        ))}

        {/* Iconic Neon-Cyan Mechanical Horns with Violet Collars */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.32, 0.38, 0.02]} rotation={[0.12, 0, side * -0.52]}>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.1, 0.13, 0.1, 10]} />
              <meshStandardMaterial color="#7C3AED" metalness={0.7} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
              <coneGeometry args={[0.095, 0.44, 6]} />
              <meshStandardMaterial
                color="#22D3EE"
                emissive="#06B6D4"
                emissiveIntensity={0.62}
                metalness={0.55}
                roughness={0.18}
              />
            </mesh>
          </group>
        ))}

        {/* Forehead Gold Star Gem */}
        <mesh position={[0, 0.25, 0.42]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>

        {/* Expressive Large Sparkling Eyes */}
        <group ref={eyeLRef} position={[-0.145, -0.02, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.06, 0.055, 8, 14]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.008, 0.032]}>
            <capsuleGeometry args={[0.044, 0.036, 8, 12]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          <mesh position={[0.024, 0.032, 0.064]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
        <group ref={eyeRRef} position={[0.145, -0.02, 0.39]}>
          <mesh>
            <capsuleGeometry args={[0.06, 0.055, 8, 14]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, -0.008, 0.032]}>
            <capsuleGeometry args={[0.044, 0.036, 8, 12]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          <mesh position={[0.024, 0.032, 0.064]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Cute soft violet blush ticks */}
        <mesh position={[-0.24, -0.1, 0.34]}>
          <sphereGeometry args={[0.034, 8, 8]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.24, -0.1, 0.34]}>
          <sphereGeometry args={[0.034, 8, 8]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* ── GALAXY BODYSUIT & SPIRIT CLOAK ── */}
      {/* Metallic Gold Choker Collar */}
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.032, 10, 24]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.82} roughness={0.16} />
      </mesh>
      {/* Tapered Indigo Galaxy Dress/Cloak */}
      <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.37, 0.88, 22]} />
        <meshPhysicalMaterial
          color="#1E1B4B"
          emissive="#4C1D95"
          emissiveIntensity={0.4}
          roughness={0.18}
          metalness={0.55}
          clearcoat={0.95}
        />
      </mesh>
      {/* Glowing Cyan Hemline Ring */}
      <mesh position={[0, -0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.33, 0.018, 8, 32]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>
      {/* Chest Cyber-Core Diamond */}
      <mesh position={[0, 0.0, 0.29]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.095, 0]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>

      {/* Left Spirit Arm */}
      <mesh position={[-0.36, -0.12, 0.07]} rotation={[0.25, 0, 0.32]}>
        <capsuleGeometry args={[0.068, 0.22, 8, 12]} />
        <meshStandardMaterial
          color="#A78BFA"
          emissive="#7C3AED"
          emissiveIntensity={0.35}
          roughness={0.22}
          metalness={0.48}
        />
      </mesh>

      {/* Right Waving / Pointing Spirit Arm */}
      <group ref={waveArmRef} position={[0.34, 0.06, 0]}>
        <mesh position={[0, -0.19, 0.06]}>
          <capsuleGeometry args={[0.068, 0.22, 8, 12]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#7C3AED"
            emissiveIntensity={0.35}
            roughness={0.22}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[0, -0.34, 0.06]}>
          <sphereGeometry args={[0.078, 12, 12]} />
          <meshBasicMaterial color="#22D3EE" />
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
  const [tabVisible, setTabVisible] = React.useState(
    () => (typeof document === 'undefined' ? true : !document.hidden)
  );
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div className="pointer-events-none h-full w-full overflow-hidden">
      <FigureBoundary>
        <Suspense fallback={null}>
          <Canvas
            frameloop={tabVisible && !reducedMotion ? 'always' : 'demand'}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.1, 3.25], fov: 36 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'default',
            }}
          >
          <hemisphereLight
            color={isLight ? '#FFFFFF' : '#E0F2FE'}
            groundColor={isLight ? '#CBD5E1' : '#312E81'}
            intensity={isLight ? 1.1 : 0.75}
          />
          <directionalLight position={[3, 4, 4]} intensity={1.85} color="#FFFFFF" />
          <pointLight
            position={[-2.2, 1.3, 2.2]}
            intensity={isLight ? 4.5 : 8.5}
            color={isLight ? '#059669' : '#22D3EE'}
          />
          <pointLight
            position={[2.2, -1.2, -1.4]}
            intensity={isLight ? 3 : 5.5}
            color={isLight ? '#38BDF8' : '#A78BFA'}
          />
          {isLight ? (
            <LuoFeng3D
              reducedMotion={reducedMotion}
              hovered={hovered}
              peeking={peeking}
              sleepy={sleepy}
              burstId={burstId}
            />
          ) : (
            <Babata3D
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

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
  const eyeLRef = useRef<THREE.Mesh>(null);
  const eyeRRef = useRef<THREE.Mesh>(null);
  const thrustLRef = useRef<THREE.Mesh>(null);
  const thrustRRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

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

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) {
        spinTimerRef.current = 0.72;
      }
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.06;
      rootRef.current.rotation.set(0, 0, peeking ? -0.1 : 0);
      return;
    }

    // Celebratory 360 spin-hop on click/slogan trigger
    let spinAngle = 0;
    let hopY = 0;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.72;
      const eased = 1 - Math.pow(1 - p, 3);
      spinAngle = eased * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.24;

      if (burstRingRef.current) {
        burstRingRef.current.visible = true;
        const s = 0.55 + p * 1.15;
        burstRingRef.current.scale.set(s, s, 1);
        const mat = burstRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.85;
      }
    } else if (burstRingRef.current) {
      burstRingRef.current.visible = false;
    }

    const k = 1 - Math.exp(-10 * dt);
    const bobSpeed = hovered ? 3.8 : 2.3;
    const bobAmp = hovered ? 0.1 : 0.075;
    const targetY = Math.sin(t * bobSpeed) * bobAmp - 0.08 + hopY;
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, k);

    const peekTilt = peeking ? -0.18 : 0;
    const idleZ = Math.sin(t * 1.35) * 0.045;
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      peekTilt + idleZ,
      k
    );

    const peekYaw = peeking ? -0.34 : 0;
    const idleYaw = Math.sin(t * 0.9) * 0.24;
    rootRef.current.rotation.y = peekYaw + idleYaw + spinAngle;

    // Subtle adorable head bob/tilt + gentle gaze toward pointer
    if (headRef.current) {
      const headTilt = peeking ? 0.12 : hovered ? 0.08 : Math.sin(t * 1.8) * 0.04;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headTilt, k);
      const gazeY = pointerRef.current.x * 0.28 - 0.1;
      const gazeX = pointerRef.current.y * 0.14;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, gazeY, k);
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.06 : gazeX,
        k
      );
    }

    // Cheerful waving right arm, or pointing toward content when peeking
    if (waveArmRef.current) {
      const waveRate = hovered || peeking ? 7.8 : 4.8;
      const waveAmp = hovered || peeking ? 0.45 : 0.34;
      const targetZ = peeking ? -1.65 : -2.28 + Math.sin(t * waveRate) * waveAmp;
      waveArmRef.current.rotation.z = THREE.MathUtils.lerp(waveArmRef.current.rotation.z, targetZ, k);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.24 + Math.sin(t * 2.2 + 1) * 0.08;
    }

    // Expressive blink cycle (droopy when sleepy, happy squint on spin-hop)
    const blinkCycle = t % 3.6;
    const targetEyeScaleY =
      spinTimerRef.current > 0.2
        ? 0.42
        : sleepy
        ? 0.22
        : blinkCycle > 3.44
        ? 0.12
        : 1.0;
    if (eyeLRef.current) {
      eyeLRef.current.scale.y = THREE.MathUtils.lerp(
        eyeLRef.current.scale.y,
        targetEyeScaleY,
        1 - Math.exp(-26 * dt)
      );
    }
    if (eyeRRef.current) {
      eyeRRef.current.scale.y = THREE.MathUtils.lerp(
        eyeRRef.current.scale.y,
        targetEyeScaleY,
        1 - Math.exp(-26 * dt)
      );
    }

    // Jet-boot thruster flicker & flight halo spin
    const thrust = (hovered ? 1.08 : 0.86) + Math.sin(t * 16) * 0.22;
    if (thrustLRef.current) thrustLRef.current.scale.set(1, thrust, 1);
    if (thrustRRef.current) thrustRRef.current.scale.set(1, thrust, 1);
    if (haloRef.current) haloRef.current.rotation.z += dt * (hovered ? 2.4 : 1.05);
  });

  return (
    <group ref={rootRef} scale={0.92}>
      {/* Expanding click/slogan energy burst ring */}
      <mesh ref={burstRingRef} visible={false} position={[0, 0.05, 0.15]}>
        <torusGeometry args={[0.72, 0.032, 10, 40]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0} />
      </mesh>

      {/* Subtle floating flight halo under jet-boots */}
      <mesh ref={haloRef} position={[0, -0.78, 0]} rotation={[Math.PI * 0.46, 0, 0]}>
        <torusGeometry args={[0.42, 0.016, 10, 36]} />
        <meshBasicMaterial color="#059669" transparent opacity={0.55} />
      </mesh>

      {/* Chibi Head / Battle-Armor Helmet */}
      <group ref={headRef} position={[0, 0.62, 0]}>
        <mesh>
          <sphereGeometry args={[0.46, 28, 28]} />
          <meshPhysicalMaterial
            color="#F8FAFC"
            roughness={0.16}
            metalness={0.28}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {/* Emerald Ear-Pods */}
        <mesh position={[-0.44, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#059669" metalness={0.6} roughness={0.24} />
        </mesh>
        <mesh position={[0.44, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#059669" metalness={0.6} roughness={0.24} />
        </mesh>

        {/* Dark Glossy Visor */}
        <mesh position={[0, -0.02, 0.34]} scale={[1.08, 0.72, 0.56]}>
          <sphereGeometry args={[0.36, 24, 20]} />
          <meshPhysicalMaterial color="#0F172A" roughness={0.06} metalness={0.82} clearcoat={1} />
        </mesh>

        {/* Blinking Emerald Eyes */}
        <mesh ref={eyeLRef} position={[-0.145, -0.01, 0.525]}>
          <capsuleGeometry args={[0.052, 0.045, 6, 12]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>
        <mesh ref={eyeRRef} position={[0.145, -0.01, 0.525]}>
          <capsuleGeometry args={[0.052, 0.045, 6, 12]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>

        {/* Cute soft cheek highlights */}
        <mesh position={[-0.24, -0.1, 0.45]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#6EE7B7" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.24, -0.1, 0.45]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#6EE7B7" transparent opacity={0.55} />
        </mesh>

        {/* Emerald Helmet Crest Wings */}
        <mesh position={[-0.25, 0.42, 0.08]} rotation={[0.12, 0, 0.52]}>
          <coneGeometry args={[0.1, 0.38, 4]} />
          <meshStandardMaterial color="#059669" roughness={0.22} metalness={0.65} />
        </mesh>
        <mesh position={[0.25, 0.42, 0.08]} rotation={[0.12, 0, -0.52]}>
          <coneGeometry args={[0.1, 0.38, 4]} />
          <meshStandardMaterial color="#059669" roughness={0.22} metalness={0.65} />
        </mesh>
        {/* Golden Crest Diamond */}
        <mesh position={[0, 0.36, 0.29]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.5}
            metalness={0.75}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Collar Trim */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.04, 10, 24]} />
        <meshStandardMaterial color="#059669" metalness={0.55} roughness={0.25} />
      </mesh>

      {/* Armored Torso */}
      <mesh position={[0, -0.08, 0]}>
        <capsuleGeometry args={[0.31, 0.28, 12, 20]} />
        <meshPhysicalMaterial
          color="#F8FAFC"
          roughness={0.18}
          metalness={0.32}
          clearcoat={0.95}
        />
      </mesh>

      {/* Emerald Chest Plate & Gold Core */}
      <mesh position={[0, -0.02, 0.28]} rotation={[0, Math.PI / 4, 0]}>
        <octahedronGeometry args={[0.115, 0]} />
        <meshStandardMaterial
          color="#059669"
          emissive="#10B981"
          emissiveIntensity={0.5}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, -0.02, 0.365]}>
        <sphereGeometry args={[0.046, 12, 12]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>

      {/* Shoulder Pauldrons */}
      <mesh position={[-0.4, 0.08, 0]}>
        <sphereGeometry args={[0.145, 16, 16]} />
        <meshStandardMaterial color="#059669" metalness={0.55} roughness={0.25} />
      </mesh>
      <mesh position={[0.4, 0.08, 0]}>
        <sphereGeometry args={[0.145, 16, 16]} />
        <meshStandardMaterial color="#059669" metalness={0.55} roughness={0.25} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.4, 0.06, 0]}>
        <mesh position={[-0.04, -0.22, 0.06]}>
          <capsuleGeometry args={[0.075, 0.25, 8, 12]} />
          <meshStandardMaterial color="#0F172A" roughness={0.32} metalness={0.55} />
        </mesh>
        <mesh position={[-0.04, -0.37, 0.06]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#059669" metalness={0.55} roughness={0.25} />
        </mesh>
      </group>

      {/* Right Waving Arm */}
      <group ref={waveArmRef} position={[0.4, 0.08, 0]}>
        <mesh position={[0, -0.22, 0.06]}>
          <capsuleGeometry args={[0.075, 0.25, 8, 12]} />
          <meshStandardMaterial color="#0F172A" roughness={0.32} metalness={0.55} />
        </mesh>
        <mesh position={[0, -0.38, 0.06]}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#F59E0B"
            emissiveIntensity={0.35}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Armored Boots + Jet Thrusters */}
      <mesh position={[-0.17, -0.56, 0]}>
        <capsuleGeometry args={[0.1, 0.18, 8, 12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.28} metalness={0.58} />
      </mesh>
      <mesh position={[0.17, -0.56, 0]}>
        <capsuleGeometry args={[0.1, 0.18, 8, 12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.28} metalness={0.58} />
      </mesh>
      <mesh ref={thrustLRef} position={[-0.17, -0.78, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.062, 0.2, 10]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.85} />
      </mesh>
      <mesh ref={thrustRRef} position={[0.17, -0.78, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.062, 0.2, 10]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.85} />
      </mesh>
    </group>
  );
};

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
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const eyeLRef = useRef<THREE.Mesh>(null);
  const eyeRRef = useRef<THREE.Mesh>(null);
  const burstRingRef = useRef<THREE.Mesh>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const spinTimerRef = useRef(0);
  const lastBurstRef = useRef(burstId);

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

  useEffect(() => {
    if (burstId !== lastBurstRef.current) {
      lastBurstRef.current = burstId;
      if (!reducedMotion) {
        spinTimerRef.current = 0.72;
      }
    }
  }, [burstId, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (reducedMotion) {
      rootRef.current.position.y = -0.04;
      rootRef.current.rotation.set(0, 0, peeking ? -0.1 : 0);
      return;
    }

    let spinAngle = 0;
    let hopY = 0;
    if (spinTimerRef.current > 0) {
      spinTimerRef.current = Math.max(0, spinTimerRef.current - dt);
      const p = 1 - spinTimerRef.current / 0.72;
      const eased = 1 - Math.pow(1 - p, 3);
      spinAngle = eased * Math.PI * 2;
      hopY = Math.sin(p * Math.PI) * 0.25;

      if (burstRingRef.current) {
        burstRingRef.current.visible = true;
        const s = 0.55 + p * 1.2;
        burstRingRef.current.scale.set(s, s, 1);
        const mat = burstRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.88;
      }
    } else if (burstRingRef.current) {
      burstRingRef.current.visible = false;
    }

    const k = 1 - Math.exp(-10 * dt);
    const bobSpeed = hovered ? 4.0 : 2.6;
    const bobAmp = hovered ? 0.115 : 0.095;
    const targetY = Math.sin(t * bobSpeed) * bobAmp - 0.05 + hopY;
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, k);

    const peekTilt = peeking ? -0.19 : 0;
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      peekTilt + Math.cos(t * 1.55) * 0.05,
      k
    );
    rootRef.current.rotation.y = (peeking ? -0.35 : 0) + Math.sin(t * 1.05) * 0.3 + spinAngle;

    if (headRef.current) {
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        peeking ? 0.12 : hovered ? 0.08 : Math.sin(t * 2) * 0.05,
        k
      );
      const gazeY = pointerRef.current.x * 0.3 - 0.1;
      const gazeX = pointerRef.current.y * 0.14;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, gazeY, k);
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        hovered ? -0.06 : gazeX,
        k
      );
    }

    if (waveArmRef.current) {
      const rate = hovered || peeking ? 8.2 : 5.4;
      const targetZ = peeking ? -1.62 : -2.14 + Math.sin(t * rate) * 0.44;
      waveArmRef.current.rotation.z = THREE.MathUtils.lerp(waveArmRef.current.rotation.z, targetZ, k);
    }
    if (ring1Ref.current) ring1Ref.current.rotation.y += dt * (hovered ? 2.6 : 1.35);
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * (hovered ? 2.1 : 1.0);

    const blinkCycle = t % 3.2;
    const targetEyeScaleY =
      spinTimerRef.current > 0.2
        ? 0.4
        : sleepy
        ? 0.2
        : blinkCycle > 3.04
        ? 0.12
        : 1.0;
    if (eyeLRef.current) {
      eyeLRef.current.scale.y = THREE.MathUtils.lerp(
        eyeLRef.current.scale.y,
        targetEyeScaleY,
        1 - Math.exp(-26 * dt)
      );
    }
    if (eyeRRef.current) {
      eyeRRef.current.scale.y = THREE.MathUtils.lerp(
        eyeRRef.current.scale.y,
        targetEyeScaleY,
        1 - Math.exp(-26 * dt)
      );
    }
  });

  return (
    <group ref={rootRef} scale={0.92}>
      {/* Expanding click/slogan energy burst ring */}
      <mesh ref={burstRingRef} visible={false} position={[0, 0.05, 0.15]}>
        <torusGeometry args={[0.72, 0.032, 10, 40]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0} />
      </mesh>

      {/* Orbiting Holographic Spirit Ring + Mini Satellite Beads */}
      <group ref={ring1Ref} position={[0, -0.44, 0]} rotation={[0.25, 0, 0.2]}>
        <mesh rotation={[Math.PI * 0.48, 0, 0]}>
          <torusGeometry args={[0.58, 0.018, 10, 48]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.78} />
        </mesh>
        <mesh position={[0.58, 0, 0]}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        <mesh position={[-0.58, 0, 0]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshBasicMaterial color="#A78BFA" />
        </mesh>
      </group>

      {/* Secondary Counter-Rotating Violet Halo */}
      <mesh ref={ring2Ref} position={[0, 0.22, -0.08]} rotation={[Math.PI * 0.38, -0.25, 0]}>
        <torusGeometry args={[0.64, 0.012, 8, 40]} />
        <meshBasicMaterial color="#A78BFA" transparent opacity={0.48} />
      </mesh>

      {/* Oversized Cute Obsidian Head */}
      <group ref={headRef} position={[0, 0.58, 0]}>
        <mesh>
          <sphereGeometry args={[0.45, 28, 28]} />
          <meshPhysicalMaterial
            color="#0B101C"
            roughness={0.12}
            metalness={0.62}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        {/* Pointed Violet Spirit Horns / Ears */}
        <mesh position={[-0.31, 0.4, 0]} rotation={[0.1, 0, 0.46]}>
          <coneGeometry args={[0.13, 0.42, 4]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#7C3AED"
            emissiveIntensity={0.48}
            metalness={0.55}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0.31, 0.4, 0]} rotation={[0.1, 0, -0.46]}>
          <coneGeometry args={[0.13, 0.42, 4]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#7C3AED"
            emissiveIntensity={0.48}
            metalness={0.55}
            roughness={0.2}
          />
        </mesh>
        {/* Gold Forehead Star Crystal */}
        <mesh position={[0, 0.24, 0.4]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.072, 0]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        {/* Blinking Cyan Spirit Eyes */}
        <mesh ref={eyeLRef} position={[-0.15, -0.02, 0.425]}>
          <capsuleGeometry args={[0.055, 0.048, 6, 12]} />
          <meshBasicMaterial color="#22D3EE" />
        </mesh>
        <mesh ref={eyeRRef} position={[0.15, -0.02, 0.425]}>
          <capsuleGeometry args={[0.055, 0.048, 6, 12]} />
          <meshBasicMaterial color="#22D3EE" />
        </mesh>
        {/* Cute soft violet cheek glows */}
        <mesh position={[-0.25, -0.1, 0.36]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0.25, -0.1, 0.36]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Gold Spirit Collar Ring */}
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.03, 10, 24]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.75} roughness={0.2} />
      </mesh>

      {/* Tapered Floating Spirit Cloak Body */}
      <mesh position={[0, -0.18, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.38, 0.9, 20]} />
        <meshPhysicalMaterial
          color="#1E1B4B"
          emissive="#4C1D95"
          emissiveIntensity={0.38}
          roughness={0.2}
          metalness={0.5}
          clearcoat={0.95}
        />
      </mesh>
      {/* Glowing Cyan Spirit Core */}
      <mesh position={[0, -0.02, 0.315]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>

      {/* Left Spirit Arm */}
      <mesh position={[-0.38, -0.12, 0.08]} rotation={[0.25, 0, 0.3]}>
        <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
        <meshStandardMaterial
          color="#A78BFA"
          emissive="#7C3AED"
          emissiveIntensity={0.35}
          roughness={0.25}
          metalness={0.4}
        />
      </mesh>

      {/* Right Waving Spirit Arm */}
      <group ref={waveArmRef} position={[0.36, 0.06, 0]}>
        <mesh position={[0, -0.2, 0.06]}>
          <capsuleGeometry args={[0.07, 0.24, 8, 12]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#7C3AED"
            emissiveIntensity={0.35}
            roughness={0.25}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0, -0.35, 0.06]}>
          <sphereGeometry args={[0.082, 12, 12]} />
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
}) => (
  <div className="pointer-events-none h-full w-full">
    <FigureBoundary>
      <Suspense fallback={null}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.08, 3.55], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={isLight ? 1.25 : 0.85} />
          <directionalLight position={[3, 4, 4]} intensity={1.75} color="#FFFFFF" />
          <pointLight
            position={[-2, 1.2, 2.2]}
            intensity={isLight ? 4.5 : 8}
            color={isLight ? '#059669' : '#22D3EE'}
          />
          <pointLight
            position={[2, -1.5, -1.5]}
            intensity={isLight ? 2.5 : 4.5}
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

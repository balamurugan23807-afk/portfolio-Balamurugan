import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_EASE } from '../lib/motion';

interface SwarmIntroProps {
  active: boolean;
  onComplete: () => void;
}

const NAME_CHARS = 'BALAMURUGAN S'.split('');
const FRAGMENT_COUNT = 96;

function sampleIntroInfinity(u: number, scale = 1, target = new THREE.Vector3()): THREE.Vector3 {
  const x = 2.85 * scale * Math.cos(u);
  const y = 1.28 * scale * Math.sin(2 * u);
  const z = 0.56 * scale * Math.sin(u);
  return target.set(x, y, z);
}

/**
 * Glassy fluted sculptural 3D infinity body for Phase 3 Assembly & Phase 4 Fast 3D Rotation.
 */
function buildIntroInfinitySculpture(isLight: boolean): THREE.BufferGeometry {
  const sampleCount = 120;
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i < sampleCount; i++) {
    curvePts.push(sampleIntroInfinity((i / sampleCount) * Math.PI * 2));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts, true, 'catmullrom', 0.5);

  const uSegs = 168;
  const vSegs = 36;
  const baseRadius = 0.25;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const emerald = new THREE.Color(isLight ? '#059669' : '#10B981');
  const cyan = new THREE.Color(isLight ? '#0891B2' : '#22D3EE');
  const violet = new THREE.Color(isLight ? '#7C3AED' : '#A78BFA');
  const pearl = new THREE.Color(isLight ? '#FFFFFF' : '#E2E8F0');

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const norm = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const zRef = new THREE.Vector3(0, 0, 1);
  const vert = new THREE.Vector3();
  const col = new THREE.Color();
  const hue = new THREE.Color();

  for (let i = 0; i <= uSegs; i++) {
    const tU = i / uSegs;
    curve.getPointAt(tU % 1, pt);
    curve.getTangentAt(tU % 1, tan);

    norm.crossVectors(tan, zRef).normalize();
    binorm.crossVectors(tan, norm).normalize();

    const xNorm = THREE.MathUtils.clamp((pt.x + 2.85) / 5.7, 0, 1);
    if (xNorm < 0.5) {
      hue.lerpColors(emerald, cyan, xNorm * 2);
    } else {
      hue.lerpColors(cyan, violet, (xNorm - 0.5) * 2);
    }

    const twistPhase = tU * Math.PI * 4;
    for (let j = 0; j <= vSegs; j++) {
      const phi = (j / vSegs) * Math.PI * 2;
      const flute = 0.04 * Math.cos(10 * phi + twistPhase) + 0.018 * Math.sin(16 * phi + twistPhase);
      const rN = (baseRadius + flute) * 1.24;
      const rB = (baseRadius + flute * 0.8) * 0.72;

      vert
        .copy(pt)
        .addScaledVector(norm, Math.cos(phi) * rN)
        .addScaledVector(binorm, Math.sin(phi) * rB);
      positions.push(vert.x, vert.y, vert.z);

      col.copy(hue);
      if (flute > 0) {
        col.lerp(pearl, flute * 9.5);
      }
      colors.push(col.r, col.g, col.b);
    }
  }

  const stride = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function easeInOutQuart(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

interface FragmentSeed {
  scatterPos: THREE.Vector3;
  uOffset: number;
  radialAmp: number;
  radialPhase: number;
  baseScale: number;
  identityPos: THREE.Vector3;
  ringAngle: number;
  rotSpeed: THREE.Vector3;
  color: THREE.Color;
}

const InfinityAssembly3DScene: React.FC<{ isLight: boolean; startMsRef: React.MutableRefObject<number> }> = ({
  isLight,
  startMsRef,
}) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const sculptureGroupRef = useRef<THREE.Group>(null);
  const sculptureMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const pulseOrbRef = useRef<THREE.Mesh>(null);
  const pulseHaloRef = useRef<THREE.Mesh>(null);

  const { infinityGeo, infinityCurve, fragmentGeo, seeds, palette } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 120; i++) {
      pts.push(sampleIntroInfinity((i / 120) * Math.PI * 2));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    const geo = buildIntroInfinitySculpture(isLight);
    const frag = new THREE.OctahedronGeometry(0.085, 0);

    const pal = [
      new THREE.Color(isLight ? '#059669' : '#10B981'),
      new THREE.Color(isLight ? '#0891B2' : '#22D3EE'),
      new THREE.Color(isLight ? '#7C3AED' : '#A78BFA'),
    ];

    const list: FragmentSeed[] = Array.from({ length: FRAGMENT_COUNT }, (_, i) => {
      const goldenAngle = i * 2.3999632;
      const rScatter = 3.2 + (i % 7) * 0.48;
      const scatterPos = new THREE.Vector3(
        Math.cos(goldenAngle) * rScatter * 1.35,
        Math.sin(goldenAngle * 1.3) * rScatter * 0.85,
        ((i % 9) - 4) * 0.65
      );

      // Name horizon target band (Phase 5 Identity Formation)
      const normX = (i / (FRAGMENT_COUNT - 1)) * 2 - 1;
      const identityPos = new THREE.Vector3(
        normX * 2.4 + Math.sin(i * 1.7) * 0.14,
        0.52 + Math.cos(i * 2.1) * 0.16,
        0.4
      );

      return {
        scatterPos,
        uOffset: i / FRAGMENT_COUNT,
        radialAmp: 0.24 + (i % 5) * 0.08,
        radialPhase: i * 0.63,
        baseScale: 0.65 + (i % 4) * 0.24,
        identityPos,
        ringAngle: (i / FRAGMENT_COUNT) * Math.PI * 2,
        rotSpeed: new THREE.Vector3(1.2 + (i % 3), 1.6 + (i % 4) * 0.4, 0.9),
        color: pal[i % pal.length],
      };
    });

    return {
      infinityGeo: geo,
      infinityCurve: curve,
      fragmentGeo: frag,
      seeds: list,
      palette: pal,
    };
  }, [isLight]);

  useEffect(() => {
    if (!instancedRef.current) return;
    seeds.forEach((s, idx) => {
      instancedRef.current!.setColorAt(idx, s.color);
    });
    if (instancedRef.current.instanceColor) {
      instancedRef.current.instanceColor.needsUpdate = true;
    }
  }, [seeds]);

  useEffect(() => {
    return () => {
      infinityGeo.dispose();
      fragmentGeo.dispose();
    };
  }, [infinityGeo, fragmentGeo]);

  // Pre-allocated scratch helpers (zero per-frame GC allocations)
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pCurve = useMemo(() => new THREE.Vector3(), []);
  const pTan = useMemo(() => new THREE.Vector3(), []);
  const pNorm = useMemo(() => new THREE.Vector3(), []);
  const pRing = useMemo(() => new THREE.Vector3(), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const elapsed = (performance.now() - startMsRef.current) / 1000;

    // Aspect-invariant framing ensures infinity fits cleanly inside 390px mobile AND 1440px desktop
    const aspect = state.size.width / Math.max(1, state.size.height);
    const camZ = Math.max(5.8, 6.8 / (0.82 * 2 * 0.3443 * aspect));
    state.camera.position.set(0, 0.12, camZ);
    state.camera.lookAt(0, 0, 0);

    // ------------------------------------------------------------------
    // PHASES 3 & 4: Unified Sculpted Infinity Assembly & Fast 3D Rotation
    // ------------------------------------------------------------------
    const assemblyIn = THREE.MathUtils.clamp((elapsed - 1.25) / 0.65, 0, 1);
    const dissolveOut = THREE.MathUtils.clamp((elapsed - 2.95) / 0.45, 0, 1);
    const solidAlpha = easeOutCubic(assemblyIn) * (1 - easeOutCubic(dissolveOut));

    // PHASE 4 (2.00s -> 2.90s): Rapid cinematic full ~360 rotation + tilt burst of COMPLETED sculpture
    const rotProgress = THREE.MathUtils.clamp((elapsed - 2.0) / 0.9, 0, 1);
    const rotEased = easeInOutQuart(rotProgress);

    if (sculptureGroupRef.current && sculptureMatRef.current) {
      sculptureGroupRef.current.visible = solidAlpha > 0.01;
      const breathScale = 0.92 + easeOutCubic(assemblyIn) * 0.08;
      sculptureGroupRef.current.scale.setScalar(breathScale * (1 - dissolveOut * 0.08));

      // Single powerful rotational burst around Y axis with revealing X/Z tilt that settles square to camera
      sculptureGroupRef.current.rotation.y = rotEased * Math.PI * 2;
      sculptureGroupRef.current.rotation.x = 0.08 + Math.sin(rotEased * Math.PI) * 0.36;
      sculptureGroupRef.current.rotation.z = Math.sin(rotEased * Math.PI * 2) * 0.14;

      sculptureMatRef.current.opacity = solidAlpha * 0.96;
    }

    // Subtle energy pulse circling the assembled sculpture
    const showOrb = elapsed > 1.55 && elapsed < 3.15;
    if (pulseOrbRef.current && pulseHaloRef.current && sculptureGroupRef.current) {
      pulseOrbRef.current.visible = showOrb;
      pulseHaloRef.current.visible = showOrb;
      if (showOrb) {
        const orbT = ((elapsed - 1.55) * 0.68) % 1;
        infinityCurve.getPointAt(orbT, pCurve);
        // Transform orb coordinates along with rotating assembled infinity group
        pCurve.applyEuler(sculptureGroupRef.current.rotation);
        pCurve.multiplyScalar(sculptureGroupRef.current.scale.x);
        pulseOrbRef.current.position.copy(pCurve);
        pulseHaloRef.current.position.copy(pCurve);
        pulseHaloRef.current.scale.setScalar(1 + Math.sin(elapsed * 8) * 0.14);
      }
    }

    // ------------------------------------------------------------------
    // PHASES 1, 2, 3, 5 & 6: 96 3D Geometric Fragments Timeline
    // ------------------------------------------------------------------
    if (!instancedRef.current) return;

    // Scatter -> Infinity Flow -> Combine into Solid -> Re-emit into BALAMURUGAN S -> Portrait Halo Ring
    const flowMix = easeOutCubic((elapsed - 0.35) / 0.85); // 0 scatter -> 1 infinity stream
    const lockIntoSolid = easeInOutQuart((elapsed - 1.25) / 0.65); // shrinks into solid infinity
    const emitToName = easeOutCubic((elapsed - 2.92) / 0.62); // lifts into BALAMURUGAN S
    const convergeToRing = easeInOutQuart((elapsed - 3.5) / 0.62); // sweeps onto portrait circle
    const finalFade = 1 - THREE.MathUtils.clamp((elapsed - 4.05) / 0.38, 0, 1);

    // Responsive ring anchor below BALAMURUGAN S text
    const ringCenterY = -0.34;
    const ringRadius = aspect < 1 ? 0.95 : 1.08;

    for (let i = 0; i < FRAGMENT_COUNT; i++) {
      const s = seeds[i];

      // Trajectory around 3D infinity curve
      const streamT = (s.uOffset + elapsed * (0.48 + flowMix * 0.28)) % 1;
      infinityCurve.getPointAt(streamT, pCurve);
      infinityCurve.getTangentAt(streamT, pTan);
      pNorm.crossVectors(pTan, zAxis).normalize();

      const swirl = s.radialAmp * (1 - lockIntoSolid) * 0.85;
      pCurve.addScaledVector(pNorm, Math.cos(s.radialPhase + elapsed * 3.5) * swirl);
      pCurve.z += Math.sin(s.radialPhase + elapsed * 3.5) * swirl * 0.7;

      // Blend scatter -> infinity path
      dummy.position.lerpVectors(s.scatterPos, pCurve, flowMix);

      // Phase 5: Lift outward smoothly from assembled infinity into BALAMURUGAN S horizon
      if (emitToName > 0) {
        dummy.position.lerp(s.identityPos, emitToName);
      }

      // Phase 6: Pull cleanly onto circular portrait perimeter
      if (convergeToRing > 0) {
        const ang = s.ringAngle + elapsed * 0.9;
        pRing.set(
          Math.cos(ang) * ringRadius,
          ringCenterY + Math.sin(ang) * ringRadius,
          0.45
        );
        dummy.position.lerp(pRing, convergeToRing);
      }

      // Orientation: aligns streak cleanly with curve velocity during Phase 2 Flow!
      if (flowMix > 0.15 && emitToName < 0.15) {
        lookTarget.copy(dummy.position).add(pTan);
        dummy.lookAt(lookTarget);
      } else {
        dummy.rotation.set(
          elapsed * s.rotSpeed.x + s.radialPhase,
          elapsed * s.rotSpeed.y,
          elapsed * s.rotSpeed.z
        );
      }

      // Elongate shards subtly during high-velocity Infinity Flow, hide cleanly during Phase 4 solid rotation,
      // then re-emerge in Phase 5 -> fade after locking onto portrait ring in Phase 6
      let scaleVal = s.baseScale;
      if (elapsed >= 1.75 && elapsed < 2.92) {
        scaleVal *= Math.max(0, 1 - (elapsed - 1.75) / 0.25);
      } else if (elapsed >= 2.92 && elapsed < 3.15) {
        scaleVal *= (elapsed - 2.92) / 0.23;
      }
      scaleVal *= finalFade;

      const stretchZ = 1 + flowMix * (1 - lockIntoSolid) * 2.2 * (emitToName > 0 ? 0 : 1);
      dummy.scale.set(scaleVal, scaleVal, scaleVal * stretchZ);

      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, dummy.matrix);
    }

    instancedRef.current.instanceMatrix.needsUpdate = true;
    void palette;
  });

  return (
    <group>
      {/* Dynamic 96 3D Geometric Fragments (Phases 1, 2, 5, 6) */}
      <instancedMesh ref={instancedRef} args={[fragmentGeo, undefined, FRAGMENT_COUNT]}>
        <meshStandardMaterial
          roughness={0.18}
          metalness={0.45}
          emissive={isLight ? '#059669' : '#10B981'}
          emissiveIntensity={0.35}
        />
      </instancedMesh>

      {/* Assembled Unified Glassy 3D Infinity Sculpture (Phase 3 & Phase 4 Fast Rotation) */}
      <group ref={sculptureGroupRef} visible={false}>
        <mesh geometry={infinityGeo}>
          <meshPhysicalMaterial
            ref={sculptureMatRef}
            vertexColors
            roughness={isLight ? 0.18 : 0.2}
            metalness={isLight ? 0.2 : 0.32}
            clearcoat={1}
            clearcoatRoughness={0.1}
            reflectivity={0.92}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* Luminous Travelling Energy Spark on Completed Infinity Loop */}
      <mesh ref={pulseOrbRef} visible={false}>
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshBasicMaterial color={isLight ? '#0891B2' : '#22D3EE'} />
      </mesh>
      <mesh ref={pulseHaloRef} visible={false}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshBasicMaterial color={isLight ? '#059669' : '#10B981'} transparent opacity={0.28} />
      </mesh>
    </group>
  );
};

class IntroWebGLBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const SwarmIntro: React.FC<SwarmIntroProps> = ({ active, onComplete }) => {
  const { isLight } = useTheme();
  const { prefersReducedMotion } = usePhysics();
  const [phase, setPhase] = useState<'infinity' | 'identity' | 'portrait' | 'handoff'>('infinity');
  const startMsRef = useRef<number>(performance.now());

  useEffect(() => {
    if (!active) {
      setPhase('infinity');
      return;
    }

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    startMsRef.current = performance.now();
    setPhase('infinity');

    // Phase 5 (2.92s): Infinity settles & releases fragments into BALAMURUGAN S identity
    const idTimer = window.setTimeout(() => {
      setPhase('identity');
    }, 2920);

    // Phase 6 (3.55s): Converging particles reveal portrait aperture with shared layoutId
    const portraitTimer = window.setTimeout(() => {
      setPhase('portrait');
    }, 3550);

    // Phase 7 prelude (4.18s): Typography recedes gently ahead of Hero handoff
    const handoffTimer = window.setTimeout(() => {
      setPhase('handoff');
    }, 4180);

    // Phase 7 (4.48s): Seamless layoutId="hero-portrait" transfer to Hero
    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 4480);

    return () => {
      window.clearTimeout(idTimer);
      window.clearTimeout(portraitTimer);
      window.clearTimeout(handoffTimer);
      window.clearTimeout(completeTimer);
    };
  }, [active, prefersReducedMotion, onComplete]);

  return (
    <>
      {/* Dissolving Canvas Curtain */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="swarm-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EMPHASIZED_EASE }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 bg-[var(--bg-canvas)] bg-architectural-dots"
          />
        )}
      </AnimatePresence>

      {/* Active 7-Phase Infinity Particle Assembly Stage */}
      {active && !prefersReducedMotion && (
        <div
          role="region"
          aria-label="Portfolio Infinity Assembly Introduction"
          data-testid="swarm-intro"
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center px-4"
        >
          {/* Full-Viewport Three.js Infinity Assembly & Fast Rotation Layer */}
          <div className="pointer-events-none fixed inset-0 z-0">
            <IntroWebGLBoundary fallback={null}>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [0, 0.12, 6.2], fov: 38 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              >
                <ambientLight intensity={isLight ? 1.1 : 0.78} />
                <directionalLight position={[4, 6, 5]} intensity={1.7} color="#FFFFFF" />
                <directionalLight position={[-4, -2, -3]} intensity={0.75} color={isLight ? '#A7F3D0' : '#059669'} />
                <pointLight position={[-3, 1.5, 3]} intensity={9} color={isLight ? '#059669' : '#10B981'} />
                <pointLight position={[0, -1.5, 3]} intensity={8} color={isLight ? '#0891B2' : '#22D3EE'} />
                <pointLight position={[3, 1.5, 3]} intensity={9} color={isLight ? '#7C3AED' : '#A78BFA'} />
                <InfinityAssembly3DScene isLight={isLight} startMsRef={startMsRef} />
              </Canvas>
            </IntroWebGLBoundary>
          </div>

          {/* Phase 5: BALAMURUGAN S Identity Typography */}
          {(phase === 'identity' || phase === 'portrait' || phase === 'handoff') && (
            <motion.div
              animate={phase === 'handoff' ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EMPHASIZED_EASE }}
              data-testid="intro-identity-block"
              className="relative z-10 flex flex-col items-center"
            >
              <div className="flex flex-wrap items-center justify-center gap-x-[2px] font-mono text-xl font-bold tracking-[0.18em] text-[var(--text-primary)] sm:text-3xl">
                {NAME_CHARS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.32,
                      ease: EMPHASIZED_EASE,
                      delay: idx * 0.024,
                    }}
                    className={char === ' ' ? 'w-3 sm:w-4' : ''}
                  >
                    {char}
                  </motion.span>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: EMPHASIZED_EASE, delay: 0.28 }}
                className="mt-2 font-mono text-[11px] font-medium tracking-widest text-[var(--text-secondary)] uppercase"
              >
                ASPIRING SOFTWARE ENGINEER • BALAMURUGAN.S
              </motion.div>
            </motion.div>
          )}

          {/* Phase 6: 3D Portrait Reveal with Shared layoutId="hero-portrait" */}
          <div
            style={{ perspective: 950 }}
            className="relative z-10 mt-7 flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44"
          >
            {(phase === 'portrait' || phase === 'handoff') && (
              <motion.div
                layoutId="hero-portrait"
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 320,
                  damping: 29,
                  mass: 0.85,
                }}
                className="relative h-full w-full overflow-hidden rounded-full p-[3.5px] shadow-2xl"
              >
                <div
                  aria-hidden="true"
                  className="conic-emerald-mint-ring animate-conic-spin pointer-events-none absolute -inset-[60%]"
                />
                <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[var(--bg-surface)] bg-[var(--bg-surface)]">
                  <img
                    src="/profile.jpg"
                    alt="Balamurugan S"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

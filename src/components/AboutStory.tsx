import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import * as THREE from 'three';
import { Compass, GraduationCap, Hammer, Sparkles } from 'lucide-react';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';
import { SectionHeader } from './SectionHeader';
import {
  AnimatedHeading,
  ScrollReveal,
  SectionAmbient,
} from './MotionPrimitives';
import { ZeroGCard } from './ZeroGCard';
import { useWebGLInView } from '../lib/useWebGLInView';

const INFINITY_STAGES = [
  {
    id: 'build',
    code: 'BUILD',
    eyebrow: '01 • Left Loop',
    description: 'Turning ideas into working solutions.',
    icon: Hammer,
    targetFraction: 0.19,
    roleClass: 'text-[var(--accent-emerald)] border-[var(--accent-emerald)] bg-[var(--accent-emerald-bg)]',
    accentText: 'text-[var(--accent-emerald)]',
    idleClass: 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/55 text-[var(--text-secondary)]',
    positionClass: 'left-[24%] top-1/2 -translate-x-1/2 -translate-y-1/2',
  },
  {
    id: 'explore',
    code: 'EXPLORE',
    eyebrow: '02 • Crossover',
    description: 'Curiosity, experimentation & new possibilities.',
    icon: Compass,
    targetFraction: 0.50,
    roleClass: 'text-[var(--accent-cobalt)] border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-bg)]',
    accentText: 'text-[var(--accent-cobalt)]',
    idleClass: 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/78 text-[var(--text-secondary)]',
    positionClass: 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
  },
  {
    id: 'improve',
    code: 'IMPROVE',
    eyebrow: '03 • Right Loop',
    description: 'Learning from experience & continuous growth.',
    icon: Sparkles,
    targetFraction: 0.86,
    roleClass: 'text-[var(--accent-violet)] border-[var(--accent-violet)] bg-[var(--accent-violet-bg)]',
    accentText: 'text-[var(--accent-violet)]',
    idleClass: 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/55 text-[var(--text-secondary)]',
    positionClass: 'left-[76%] top-1/2 -translate-x-1/2 -translate-y-1/2',
  },
] as const;

const PULSE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PULSE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uScrollT;
  uniform float uIdleT;
  uniform float uIdleMix;
  uniform float uIsLight;
  uniform float uGlobalEnergy;
  uniform vec3 uEmerald;
  uniform vec3 uCyan;
  uniform vec3 uViolet;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float wrapDist(float a, float b) {
    float d = abs(a - b);
    return min(d, 1.0 - d);
  }

  float wrapBehind(float pos, float head) {
    return mod(head - pos + 1.0, 1.0);
  }

  vec3 infinityPalette(float t) {
    // 0.50 = left outer loop (Emerald), 0.25/0.75 = crossover (Cyan), 0.00/1.00 = right outer loop (Violet)
    float leftWeight = exp(-pow(wrapDist(t, 0.50) / 0.22, 2.0));
    float rightWeight = exp(-pow(wrapDist(t, 0.00) / 0.22, 2.0));
    float centerWeight = max(
      exp(-pow(wrapDist(t, 0.25) / 0.16, 2.0)),
      exp(-pow(wrapDist(t, 0.75) / 0.16, 2.0))
    );
    vec3 sumCol = uEmerald * leftWeight + uCyan * centerWeight + uViolet * rightWeight;
    float norm = max(0.001, leftWeight + centerWeight + rightWeight);
    return sumCol / norm;
  }

  void main() {
    float s = vUv.x;
    vec3 tint = infinityPalette(s);

    // Primary scroll-controlled focus wave along the infinity loop
    float dScroll = wrapDist(s, uScrollT);
    float scrollHead = exp(-pow(dScroll / 0.048, 2.0));
    float scrollBehind = wrapBehind(s, uScrollT);
    float scrollWake = exp(-scrollBehind * 6.5) * step(scrollBehind, 0.28);

    // Gentle continuous ambient micro-pulse when idle without overriding scroll state
    float dIdle = wrapDist(s, uIdleT);
    float idleWave = exp(-pow(dIdle / 0.042, 2.0)) * uIdleMix * 0.42;

    float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 1.8);

    float intensity = scrollHead * 1.25 + scrollWake * 0.55 + idleWave + uGlobalEnergy * 0.12;
    vec3 col = mix(tint, vec3(1.0), clamp(scrollHead * mix(0.32, 0.58, 1.0 - uIsLight), 0.0, 0.65));

    float alpha = clamp(intensity * mix(0.55, 0.78, 1.0 - uIsLight) + fresnel * 0.18, 0.0, 0.94);
    gl_FragColor = vec4(col, alpha);
  }
`;

function sampleInfinityPoint(u: number, target = new THREE.Vector3()): THREE.Vector3 {
  // Smooth symmetric lemniscate with crisp over/under depth separation at central crossover
  const x = 3.25 * Math.cos(u);
  const y = 1.48 * Math.sin(2 * u);
  const z = 0.58 * Math.sin(u);
  return target.set(x, y, z);
}

/**
 * Generates one closed, seamless, multi-fluted 3D infinity sculpture with custom vertex colors,
 * smooth periodic twist ridges, and twist-free continuous framing across both loops & crossover.
 */
function buildSculptedInfinityGeometry(
  curve: THREE.CatmullRomCurve3,
  uSegs: number,
  vSegs: number,
  baseRadius: number,
  isLight: boolean
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const emerald = new THREE.Color(isLight ? '#059669' : '#10B981');
  const cobalt = new THREE.Color(isLight ? '#0891B2' : '#22D3EE');
  const violet = new THREE.Color(isLight ? '#7C3AED' : '#A78BFA');
  const pearl = new THREE.Color(isLight ? '#F8FAFC' : '#E2E8F0');
  const shadowTint = new THREE.Color(isLight ? '#1E293B' : '#090D16');

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const norm = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const zRef = new THREE.Vector3(0, 0, 1);
  const vertPos = new THREE.Vector3();
  const col = new THREE.Color();

  for (let i = 0; i <= uSegs; i++) {
    const tU = i / uSegs;
    curve.getPointAt(tU % 1, pt);
    curve.getTangentAt(tU % 1, tan);

    // Twist-free orthogonal frame using XY-plane reference (continuous across u = 0..1)
    norm.crossVectors(tan, zRef).normalize();
    binorm.crossVectors(tan, norm).normalize();

    // Base hue transition matching Left Loop (Emerald BUILD), Crossover (Cyan EXPLORE), Right Loop (Violet IMPROVE)
    const xNorm = THREE.MathUtils.clamp((pt.x + 3.25) / 6.5, 0, 1);
    const baseHue = new THREE.Color();
    if (xNorm < 0.5) {
      baseHue.lerpColors(emerald, cobalt, xNorm * 2);
    } else {
      baseHue.lerpColors(cobalt, violet, (xNorm - 0.5) * 2);
    }

    const twistPhase = tU * Math.PI * 4; // integer periodicity wraps seamlessly

    for (let j = 0; j <= vSegs; j++) {
      const tV = j / vSegs;
      const phi = tV * Math.PI * 2;

      // Multi-strand fluted ribbon cross-section inspired by stacked architectural strands
      const fluteA = Math.cos(10 * phi + twistPhase);
      const fluteB = Math.sin(16 * phi + twistPhase);
      const fluteDepth = 0.044 * fluteA + 0.022 * fluteB;

      // Slightly wide sculpted flat-oval profile with prominent parallel ridges
      const nWeight = Math.cos(phi);
      const bWeight = Math.sin(phi);
      const ovalScaleN = 1.24;
      const ovalScaleB = 0.72;
      const rN = (baseRadius + fluteDepth) * ovalScaleN;
      const rB = (baseRadius + fluteDepth * 0.85) * ovalScaleB;

      vertPos
        .copy(pt)
        .addScaledVector(norm, nWeight * rN)
        .addScaledVector(binorm, bWeight * rB);

      positions.push(vertPos.x, vertPos.y, vertPos.z);

      // Subtle pearl gleam on upper ridges & rich tinted shadow inside recessed grooves
      col.copy(baseHue);
      if (fluteA > 0) {
        col.lerp(pearl, fluteA * (isLight ? 0.42 : 0.28));
      } else {
        col.lerp(shadowTint, Math.abs(fluteA) * (isLight ? 0.14 : 0.28));
      }
      colors.push(col.r, col.g, col.b);
    }
  }

  const rowStride = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Blend boundary normals seamlessly between i = 0 and i = uSegs
  const normAttr = geo.attributes.normal as THREE.BufferAttribute;
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  for (let j = 0; j <= vSegs; j++) {
    const idx0 = j;
    const idx1 = uSegs * rowStride + j;
    n0.fromBufferAttribute(normAttr, idx0);
    n1.fromBufferAttribute(normAttr, idx1);
    n0.add(n1).normalize();
    normAttr.setXYZ(idx0, n0.x, n0.y, n0.z);
    normAttr.setXYZ(idx1, n0.x, n0.y, n0.z);
  }
  normAttr.needsUpdate = true;

  return geo;
}

const SHADOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADOW_FRAGMENT = /* glsl */ `
  uniform float uIsLight;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    // Soft twin elliptical ground shadow pools directly below left & right infinity bellies
    float dLeft = length(vec2((p.x + 0.56) * 2.2, p.y * 3.4));
    float dRight = length(vec2((p.x - 0.56) * 2.2, p.y * 3.4));
    float sLeft = exp(-dLeft * dLeft * 2.6);
    float sRight = exp(-dRight * dRight * 2.6);
    float shadow = clamp(sLeft + sRight, 0.0, 1.0) * mix(0.28, 0.14, uIsLight);
    gl_FragColor = vec4(vec3(0.05, 0.08, 0.14), shadow);
  }
`;

interface InfinitySceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  lastScrollTimeRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isLight: boolean;
  isCompact: boolean;
}

const InfinitySculptureScene: React.FC<InfinitySceneProps> = ({
  scrollProgressRef,
  lastScrollTimeRef,
  reducedMotion,
  isLight,
  isCompact,
}) => {
  const { getStageActivation } = useLivingCurrent();
  const groupRef = useRef<THREE.Group>(null);
  const scrollOrbRef = useRef<THREE.Mesh>(null);
  const scrollHaloRef = useRef<THREE.Mesh>(null);
  const trailRefs = useRef<Array<THREE.Mesh | null>>([]);
  const trailMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  const smoothedScrollRef = useRef<number>(reducedMotion ? 0.5 : 0);
  const idleTRef = useRef<number>(0);
  const idleMixRef = useRef<number>(1);

  const { infinityCurve, sculptedGeo, pulseTubeGeo } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const sampleCount = 128;
    for (let i = 0; i < sampleCount; i++) {
      const u = (i / sampleCount) * Math.PI * 2;
      pts.push(sampleInfinityPoint(u));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);

    const uSegs = isCompact ? 132 : 220;
    const vSegs = isCompact ? 32 : 52;
    const solid = buildSculptedInfinityGeometry(curve, uSegs, vSegs, 0.285, isLight);

    // Subtle energy sheath slightly enclosing core for fluid travelling illumination
    const pulseTube = new THREE.TubeGeometry(curve, uSegs, 0.315, isCompact ? 16 : 24, true);

    return {
      infinityCurve: curve,
      sculptedGeo: solid,
      pulseTubeGeo: pulseTube,
    };
  }, [isCompact, isLight]);

  const palette = useMemo(
    () => ({
      emerald: new THREE.Color(isLight ? '#059669' : '#10B981'),
      cyan: new THREE.Color(isLight ? '#0891B2' : '#22D3EE'),
      violet: new THREE.Color(isLight ? '#7C3AED' : '#A78BFA'),
      scratchColor: new THREE.Color(),
      scratchPos: new THREE.Vector3(),
      scratchTan: new THREE.Vector3(),
      scratchNorm: new THREE.Vector3(),
      zAxis: new THREE.Vector3(0, 0, 1),
    }),
    [isLight]
  );

  const shadowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHADOW_VERTEX,
        fragmentShader: SHADOW_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uIsLight: { value: isLight ? 1.0 : 0.0 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const pulseShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PULSE_VERTEX_SHADER,
        fragmentShader: PULSE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uScrollT: { value: 0.36 },
          uIdleT: { value: 0 },
          uIdleMix: { value: 1 },
          uIsLight: { value: isLight ? 1.0 : 0.0 },
          uGlobalEnergy: { value: 0 },
          uEmerald: { value: palette.emerald.clone() },
          uCyan: { value: palette.cyan.clone() },
          uViolet: { value: palette.violet.clone() },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    pulseShaderMat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0;
    pulseShaderMat.uniforms.uEmerald.value.copy(palette.emerald);
    pulseShaderMat.uniforms.uCyan.value.copy(palette.cyan);
    pulseShaderMat.uniforms.uViolet.value.copy(palette.violet);
    shadowMat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0;
  }, [isLight, palette, pulseShaderMat, shadowMat]);

  useEffect(() => {
    return () => {
      sculptedGeo.dispose();
      pulseTubeGeo.dispose();
      pulseShaderMat.dispose();
      shadowMat.dispose();
    };
  }, [sculptedGeo, pulseTubeGeo, pulseShaderMat, shadowMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-8.5 * dt);

    const targetP = reducedMotion ? 0.5 : THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const p = reducedMotion
      ? 0.5
      : THREE.MathUtils.lerp(smoothedScrollRef.current, targetP, damp);
    smoothedScrollRef.current = p;

    // Map 0..1 scroll smoothly along Left Loop (BUILD, t~0.50) -> Crossover (EXPLORE, t~0.75) -> Right Loop (IMPROVE, t~0.00/1.00)
    const scrollCurveT = (0.34 + p * 0.72) % 1;

    // Smooth idle transition when scroll stops (> 180ms calm dwell) without ever overriding scroll position
    const timeSinceScroll = performance.now() - lastScrollTimeRef.current;
    const wantsIdle = !reducedMotion && timeSinceScroll > 180;
    idleMixRef.current = THREE.MathUtils.lerp(idleMixRef.current, wantsIdle ? 1 : 0.25, 1 - Math.exp(-2.8 * dt));
    if (!reducedMotion) {
      idleTRef.current = (idleTRef.current + dt * 0.085) % 1;
    }

    const globalEnergy = getStageActivation('story');

    pulseShaderMat.uniforms.uScrollT.value = scrollCurveT;
    pulseShaderMat.uniforms.uIdleT.value = idleTRef.current;
    pulseShaderMat.uniforms.uIdleMix.value = idleMixRef.current;
    pulseShaderMat.uniforms.uGlobalEnergy.value = globalEnergy;

    // Subtle spatial breathing of entire infinity sculpture aligned to scroll progress
    if (groupRef.current) {
      const targetRotY = (p - 0.5) * 0.16 + (reducedMotion ? 0 : Math.sin(elapsed * 0.4) * 0.045);
      const targetRotX = 0.08 + Math.sin(p * Math.PI) * 0.06;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, damp * 0.7);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, damp * 0.7);
    }

    // Active focal color matching active zone
    if (p < 0.34) {
      palette.scratchColor.lerpColors(palette.emerald, palette.cyan, p / 0.34);
    } else if (p < 0.66) {
      palette.scratchColor.lerpColors(palette.cyan, palette.violet, (p - 0.34) / 0.32);
    } else {
      palette.scratchColor.copy(palette.violet);
    }

    // Primary scroll-locked focal energy orb travelling directly on geometry surface
    infinityCurve.getPointAt(scrollCurveT, palette.scratchPos);
    infinityCurve.getTangentAt(scrollCurveT, palette.scratchTan);
    palette.scratchNorm.crossVectors(palette.scratchTan, palette.zAxis).normalize();

    if (scrollOrbRef.current && scrollHaloRef.current) {
      scrollOrbRef.current.position.copy(palette.scratchPos);
      scrollHaloRef.current.position.copy(palette.scratchPos);
      const haloScale = 1 + Math.sin(elapsed * 3.4) * 0.1;
      scrollHaloRef.current.scale.setScalar(haloScale);
      (scrollOrbRef.current.material as THREE.MeshBasicMaterial).color.copy(palette.scratchColor);
      (scrollHaloRef.current.material as THREE.MeshBasicMaterial).color.copy(palette.scratchColor);
    }

    // Delicate trailing micro-particles riding behind the focal head along curve normal
    for (let i = 0; i < 12; i++) {
      const mesh = trailRefs.current[i];
      const mat = trailMatRefs.current[i];
      if (!mesh || !mat) continue;
      if (reducedMotion) {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      const lag = (i + 1) * 0.016;
      const sampleT = (scrollCurveT - lag + 1) % 1;
      infinityCurve.getPointAt(sampleT, palette.scratchPos);
      infinityCurve.getTangentAt(sampleT, palette.scratchTan);
      palette.scratchNorm.set(-palette.scratchTan.y, palette.scratchTan.x, 0.3).normalize();

      const orbitAngle = elapsed * 2.2 + i * 0.9;
      const radius = 0.36 + (i % 3) * 0.03;
      palette.scratchPos.addScaledVector(palette.scratchNorm, Math.cos(orbitAngle) * radius);
      palette.scratchPos.z += Math.sin(orbitAngle) * 0.22;

      mesh.position.copy(palette.scratchPos);
      mat.color.copy(palette.scratchColor);
      mat.opacity = (1 - i / 12) * 0.65;
    }

    // Aspect-invariant framing keeps the full infinity prominent & centered on any screen width
    const aspect = state.size.width / Math.max(1, state.size.height);
    const targetCamZ = Math.max(5.55, 7.25 / (0.86 * 2 * 0.3443 * aspect));
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, damp);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, (p - 0.5) * 0.14, damp);
    state.camera.lookAt(0, 0, 0);
  });

  const emeraldHex = isLight ? '#059669' : '#10B981';

  return (
    <group>
      {/* Grounded Studio Contact Shadow Plane beneath infinity loops */}
      <mesh position={[0, -1.96, 0]} rotation={[-Math.PI * 0.5, 0, 0]} material={shadowMat}>
        <planeGeometry args={[8.4, 2.4]} />
      </mesh>

      <group ref={groupRef}>
      {/* Soft Bottom Studio Bounce Light so lower Infinity curves stay luminous */}
      <hemisphereLight
        args={[isLight ? '#FFFFFF' : '#BAE6FD', isLight ? '#ECFDF5' : '#1E293B', isLight ? 0.85 : 0.65]}
      />

      {/* Sculpted Multi-Fluted Museum-Glass 3D Infinity Ribbon */}
      <mesh geometry={sculptedGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          vertexColors
          roughness={isLight ? 0.16 : 0.17}
          metalness={isLight ? 0.24 : 0.42}
          clearcoat={1}
          clearcoatRoughness={0.06}
          reflectivity={0.95}
        />
      </mesh>

      {/* Delicate Dual Architectural Framing Arcs around the Infinity Sculpture */}
      <mesh rotation={[1.18, 0.22, 0.12]}>
        <torusGeometry args={[3.72, 0.009, 10, 128]} />
        <meshBasicMaterial
          color={isLight ? '#059669' : '#3B82F6'}
          transparent
          opacity={isLight ? 0.14 : 0.24}
        />
      </mesh>
      <mesh rotation={[-1.08, -0.28, -0.1]}>
        <torusGeometry args={[3.35, 0.007, 10, 112]} />
        <meshBasicMaterial
          color={isLight ? '#7C3AED' : '#22D3EE'}
          transparent
          opacity={isLight ? 0.12 : 0.2}
        />
      </mesh>

      {/* Luminous Energy Current Sheath Gliding Along the Infinity */}
      <mesh geometry={pulseTubeGeo} material={pulseShaderMat} />

      {/* Scroll-Driven Travelling Energy Core & Soft Halo */}
      <mesh ref={scrollOrbRef}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color={emeraldHex} />
      </mesh>
      <mesh ref={scrollHaloRef}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshBasicMaterial color={emeraldHex} transparent opacity={0.22} />
      </mesh>

      {/* Subtle Orbiting Trail Particles */}
      {Array.from({ length: 12 }, (_, idx) => (
        <mesh
          key={`inf-trail-${idx}`}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshBasicMaterial
            ref={(el) => {
              trailMatRefs.current[idx] = el;
            }}
            color={emeraldHex}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
      </group>
    </group>
  );
};

class InfinityWebGLBoundary extends Component<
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

export const AboutStory: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const infinityTrackRef = useRef<HTMLDivElement>(null);
  const infinityInView = useWebGLInView(infinityTrackRef, '220px');
  const scrollProgressRef = useRef<number>(prefersReducedMotion ? 0.5 : 0);
  const lastScrollTimeRef = useRef<number>(0);
  const lastDiscretePctRef = useRef<number>(prefersReducedMotion ? 50 : 0);
  const [scrollPct, setScrollPct] = useState<number>(prefersReducedMotion ? 50 : 0);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: infinityTrackRef,
    offset: ['start 80px', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (prefersReducedMotion) return;
    scrollProgressRef.current = latest;
    lastScrollTimeRef.current = performance.now();
    const rounded = Math.round(latest * 100);
    if (rounded !== lastDiscretePctRef.current) {
      lastDiscretePctRef.current = rounded;
      setScrollPct(rounded);
    }
  });

  const activeStageId =
    scrollPct < 34 ? 'build' : scrollPct < 66 ? 'explore' : 'improve';

  const handleSelectStage = (fraction: number) => {
    if (!infinityTrackRef.current) return;
    const rect = infinityTrackRef.current.getBoundingClientRect();
    const trackTopDoc = rect.top + window.scrollY;
    const scrollableDist = Math.max(0, infinityTrackRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: trackTopDoc + scrollableDist * fraction,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="story"
      className="relative overflow-x-clip border-b border-[var(--border-hairline)] py-16 sm:py-24"
    >
      <SectionAmbient variant="violet" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Beyond the Code"
          title="Beyond the Code."
          subtitle="Curiosity drives me. Building defines me."
          roleZone="violet"
        />

        {/* THE INFINITE JOURNEY (∞) — Sticky Scroll-Driven 3D Sculpture Centerpiece */}
        <div
          ref={infinityTrackRef}
          data-testid="infinite-journey-track"
          className="relative mb-14 min-h-[165vh] lg:min-h-[205vh]"
        >
          {/* Sticky Viewport Pinned Below Header */}
          <div className="sticky top-20 z-10 rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/75 p-4 shadow-[var(--shadow-card)] backdrop-blur-md sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <div>
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[var(--accent-violet)] uppercase">
                  The Infinite Journey (∞)
                </span>
              </div>
              <span
                data-testid="infinite-journey-pct"
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-primary)] shadow-xs"
              >
                JOURNEY: {scrollPct}%
              </span>
            </div>

            {/* Dominant Responsive 3D Canvas + Interior Stages */}
            <div
              data-testid="infinite-journey-stage"
              className="relative h-[265px] w-full sm:h-[400px] lg:h-[min(520px,calc(100dvh-14.5rem))]"
            >
              <InfinityWebGLBoundary
                fallback={
                  <div className="flex h-full items-center justify-center rounded-2xl border border-[var(--border-hairline)] font-mono text-xs text-[var(--text-secondary)]">
                    BUILD (∞) EXPLORE (∞) IMPROVE
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--text-secondary)]">
                      SCULPTING INFINITE JOURNEY...
                    </div>
                  }
                >
                  <Canvas
                    frameloop={infinityInView ? 'always' : 'demand'}
                    className="h-full w-full"
                    dpr={isCompact ? [1, 1.25] : [1, 1.75]}
                    camera={{ position: [0, 0.08, isCompact ? 8.3 : 5.95], fov: 38 }}
                    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                  >
                    <ambientLight intensity={isLight ? 1.15 : 0.78} />
                    <directionalLight position={[4, 6, 6]} intensity={1.75} color="#FFFFFF" />
                    <directionalLight position={[-4, -2, -4]} intensity={0.75} color={isLight ? '#A7F3D0' : '#059669'} />
                    <pointLight position={[-3.2, 1.2, 2.5]} intensity={10} color={isLight ? '#059669' : '#10B981'} />
                    <pointLight position={[0, 1.6, 2.8]} intensity={9} color={isLight ? '#0891B2' : '#22D3EE'} />
                    <pointLight position={[3.2, 1.2, 2.5]} intensity={10} color={isLight ? '#7C3AED' : '#A78BFA'} />
                    <InfinitySculptureScene
                      scrollProgressRef={scrollProgressRef}
                      lastScrollTimeRef={lastScrollTimeRef}
                      reducedMotion={prefersReducedMotion}
                      isLight={isLight}
                      isCompact={isCompact}
                    />
                  </Canvas>
                </Suspense>
              </InfinityWebGLBoundary>

              {/* DESKTOP / TABLET: Three Stages Positioned DIRECTLY INSIDE the Open Infinity Spaces */}
              <div className="pointer-events-none absolute inset-0 hidden md:block">
                {INFINITY_STAGES.map((stage) => {
                  const Icon = stage.icon;
                  const isActive = activeStageId === stage.id;
                  const isCrossover = stage.id === 'explore';

                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => handleSelectStage(stage.targetFraction)}
                      data-testid={`infinity-stage-${stage.id}`}
                      aria-pressed={isActive}
                      className={`pointer-events-auto absolute ${stage.positionClass} ${
                        isCrossover ? 'w-[175px] rounded-2xl px-3.5 py-3 shadow-md backdrop-blur-md lg:w-[196px]' : 'w-[162px] rounded-2xl px-3 py-2.5 lg:w-[188px]'
                      } cursor-pointer border text-center transition-all duration-300 ${
                        isActive ? stage.roleClass : stage.idleClass
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider opacity-85">
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{stage.code}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium leading-snug text-[var(--text-primary)] lg:text-xs">
                        {stage.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MOBILE ADAPTATION: Loop Interior Alignment Pins + Clean Synchronized Stage Switcher */}
            <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
              {INFINITY_STAGES.map((stage) => {
                const Icon = stage.icon;
                const isActive = activeStageId === stage.id;
                return (
                  <button
                    key={`mob-${stage.id}`}
                    type="button"
                    onClick={() => handleSelectStage(stage.targetFraction)}
                    data-testid={`infinity-mobile-stage-${stage.id}`}
                    className={`rounded-xl border p-2 text-center transition-all duration-300 ${
                      isActive
                        ? stage.roleClass
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold">
                      <Icon className="h-3 w-3 shrink-0" />
                      <span>{stage.code}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-[var(--text-primary)]">
                      {stage.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual Connector Line into Personal Philosophy Quote */}
        <div aria-hidden="true" className="mx-auto flex justify-center">
          <div className="h-8 w-px bg-gradient-to-b from-[var(--accent-violet)] to-[var(--accent-emerald)] opacity-60" />
        </div>

        {/* PERSONAL PHILOSOPHY — Oversized Editorial Quote Composition */}
        <AnimatedHeading className="mx-auto my-2 max-w-4xl rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-6 py-8 text-center shadow-[var(--shadow-card)] sm:px-10 sm:py-10">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[var(--text-secondary)] uppercase">
            Personal Philosophy
          </p>
          <blockquote className="mx-auto mt-4 max-w-[36ch] text-xl font-semibold leading-snug tracking-tight text-[var(--text-primary)] sm:text-2xl lg:text-[1.75rem]">
            &ldquo;What I{' '}
            <span className="text-[var(--accent-emerald)]">build</span> teaches me what I
            still don&apos;t know. I want to stay curious enough to{' '}
            <span className="text-[var(--accent-cobalt)]">question</span> it, disciplined
            enough to <span className="text-[var(--accent-violet)]">improve</span> it, and
            humble enough to{' '}
            <span className="text-[var(--accent-amber)]">begin again</span>.&rdquo;
          </blockquote>
        </AnimatedHeading>

        {/* Authentic Personal Summary & Education Composition */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ZeroGCard roleZone="violet" className="p-6 sm:p-8">
              <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                <ScrollReveal delay={0.04}>
                  <p className="max-w-[65ch]">
                    I&apos;m{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Balamurugan S
                    </strong>
                    , a Computer Science and Engineering student at{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      Jai Shriram Engineering College
                    </strong>
                    , graduating in 2028. I&apos;m passionate about{' '}
                    <span className="rounded bg-[var(--accent-emerald-bg)] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[var(--accent-emerald)]">
                      software development
                    </span>
                    , problem-solving,{' '}
                    <span className="rounded bg-[var(--accent-cobalt-bg)] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[var(--accent-cobalt)]">
                      Artificial Intelligence
                    </span>
                    , and{' '}
                    <span className="rounded bg-[var(--accent-violet-bg)] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[var(--accent-violet)]">
                      workflow automation
                    </span>
                    .
                  </p>
                </ScrollReveal>

                <ScrollReveal delay={0.1}>
                  <p className="max-w-[65ch]">
                    I enjoy transforming ideas into practical applications, experimenting with
                    technologies, and understanding how systems work behind the scenes. Through
                    internships, academic projects, technical workshops, and hands-on development,
                    I&apos;m continuously strengthening my engineering foundation.
                  </p>
                </ScrollReveal>

                <ScrollReveal delay={0.16}>
                  <p className="max-w-[65ch]">
                    I believe in{' '}
                    <span className="rounded bg-[var(--accent-emerald-bg)] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[var(--accent-emerald)]">
                      learning by building
                    </span>
                    , improving through{' '}
                    <span className="rounded bg-[var(--accent-amber-bg)] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[var(--accent-amber)]">
                      consistency
                    </span>
                    , and creating technology that solves meaningful problems. My ambition is to
                    become a capable software engineer who combines technical depth, creativity,
                    and a strong sense of responsibility.
                  </p>
                </ScrollReveal>
              </div>
            </ZeroGCard>
          </div>

          {/* Genuine Education Details Card */}
          <div className="lg:col-span-4">
            <ZeroGCard roleZone="emerald" driftOffset={1} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-[var(--accent-emerald)] uppercase">
                    Education
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                </div>

                <h3 className="mt-4 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  B.E. Computer Science &amp; Engineering
                </h3>
                <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
                  2024 – 2028 (Class of 2028)
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Jai Shriram Engineering College (Autonomous), Tiruppur — Anna University
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">ACADEMIC CGPA</span>
                  <span className="rounded-full border border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] px-2.5 py-0.5 font-semibold text-[var(--accent-emerald)]">
                    9.22
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  HSC &amp; SSLC: Sri Venkata Krishna Higher Secondary School, Kaniyur
                </div>
              </div>
            </ZeroGCard>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';
import { EMPHASIZED_EASE, PANEL_SPRING } from '../lib/motion';

interface SwarmIntroProps {
  active: boolean;
  onComplete: () => void;
}

const NAME_CHARS = 'BALAMURUGAN S'.split('');
const FRAGMENT_COUNT = 96;
const DUST_COUNT = 96;

// Snappy timeline constants (seconds) — single WebGL clock, zero cutoffs
const T_FLOW_START = 0.16;
const T_FLOW_DUR = 0.72;
const T_LOCK_START = 0.82;
const T_LOCK_DUR = 0.56;
const T_SPIN_START = 1.38;
const T_SPIN_DUR = 0.82;
const T_IDENTITY = 2.2;
const T_PORTRAIT = 2.75;
const T_HANDOFF = 3.42;
const T_COMPLETE = 3.8;

function sampleIntroInfinity(u: number, scale = 1, target = new THREE.Vector3()): THREE.Vector3 {
  return target.set(
    2.85 * scale * Math.cos(u),
    1.28 * scale * Math.sin(2 * u),
    0.58 * scale * Math.sin(u)
  );
}

/**
 * Glassy fluted sculptural 3D infinity body for Assembly & 360° Holographic Spin.
 */
function buildIntroInfinitySculpture(isLight: boolean): THREE.BufferGeometry {
  const sampleCount = 140;
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i < sampleCount; i++) {
    curvePts.push(sampleIntroInfinity((i / sampleCount) * Math.PI * 2));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts, true, 'catmullrom', 0.5);

  const uSegs = 168;
  const vSegs = 32;
  const baseRadius = 0.24;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const emerald = new THREE.Color(isLight ? '#059669' : '#3B82F6');
  const cyan = new THREE.Color(isLight ? '#0891B2' : '#22D3EE');
  const violet = new THREE.Color(isLight ? '#7C3AED' : '#A78BFA');
  const pearl = new THREE.Color(isLight ? '#FFFFFF' : '#F8FAFC');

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
    if (xNorm < 0.5) hue.lerpColors(emerald, cyan, xNorm * 2);
    else hue.lerpColors(cyan, violet, (xNorm - 0.5) * 2);

    const twistPhase = tU * Math.PI * 4;
    for (let j = 0; j <= vSegs; j++) {
      const phi = (j / vSegs) * Math.PI * 2;
      const flute =
        0.036 * Math.cos(10 * phi + twistPhase) +
        0.015 * Math.sin(16 * phi + twistPhase);
      const rN = (baseRadius + flute) * 1.24;
      const rB = (baseRadius + flute * 0.78) * 0.72;

      vert
        .copy(pt)
        .addScaledVector(norm, Math.cos(phi) * rN)
        .addScaledVector(binorm, Math.sin(phi) * rB);
      positions.push(vert.x, vert.y, vert.z);

      col.copy(hue);
      if (flute > 0) col.lerp(pearl, flute * 10);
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

interface DustSeed {
  uOffset: number;
  speed: number;
  radius: number;
  phase: number;
  zAmp: number;
}

const DUST_VERTEX_SHADER = /* glsl */ `
  uniform float uPixelRatio;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (180.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float glow = exp(-d * d * 4.5);
    gl_FragColor = vec4(vColor, glow * uOpacity);
  }
`;

const InfinityAssembly3DScene: React.FC<{
  isLight: boolean;
  onMilestone: (phase: 'identity' | 'portrait' | 'handoff' | 'complete') => void;
}> = ({ isLight, onMilestone }) => {
  const startMsRef = useRef<number | null>(null);
  const firedRef = useRef({ identity: false, portrait: false, handoff: false, complete: false });
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const sculptureGroupRef = useRef<THREE.Group>(null);
  const sculptureMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const gimbalARef = useRef<THREE.Mesh>(null);
  const gimbalAMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const gimbalBRef = useRef<THREE.Mesh>(null);
  const gimbalBMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const sparkARef = useRef<THREE.Mesh>(null);
  const sparkAHaloRef = useRef<THREE.Mesh>(null);
  const sparkBRef = useRef<THREE.Mesh>(null);
  const sparkBHaloRef = useRef<THREE.Mesh>(null);

  const {
    infinityGeo,
    infinityCurve,
    fragmentGeo,
    seeds,
    dustGeo,
    dustPosAttr,
    dustSeeds,
    dustMat,
  } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 120; i++) {
      pts.push(sampleIntroInfinity((i / 120) * Math.PI * 2));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    const geo = buildIntroInfinitySculpture(isLight);
    const frag = new THREE.OctahedronGeometry(0.082, 0);

    const pal = isLight
      ? [
          new THREE.Color('#059669'),
          new THREE.Color('#2563EB'),
          new THREE.Color('#0891B2'),
          new THREE.Color('#7C3AED'),
        ]
      : [
          new THREE.Color('#3B82F6'),
          new THREE.Color('#22D3EE'),
          new THREE.Color('#A78BFA'),
          new THREE.Color('#E2E8F0'),
        ];

    const list: FragmentSeed[] = Array.from({ length: FRAGMENT_COUNT }, (_, i) => {
      const goldenAngle = i * 2.3999632;
      const rScatter = 3.1 + (i % 7) * 0.45;
      const scatterPos = new THREE.Vector3(
        Math.cos(goldenAngle) * rScatter * 1.32,
        Math.sin(goldenAngle * 1.3) * rScatter * 0.82,
        ((i % 9) - 4) * 0.62
      );
      const normX = (i / (FRAGMENT_COUNT - 1)) * 2 - 1;
      const identityPos = new THREE.Vector3(
        normX * 2.35 + Math.sin(i * 1.7) * 0.14,
        0.5 + Math.cos(i * 2.1) * 0.16,
        0.35
      );
      return {
        scatterPos,
        uOffset: i / FRAGMENT_COUNT,
        radialAmp: 0.22 + (i % 5) * 0.08,
        radialPhase: i * 0.63,
        baseScale: 0.58 + (i % 4) * 0.22,
        identityPos,
        ringAngle: (i / FRAGMENT_COUNT) * Math.PI * 2,
        rotSpeed: new THREE.Vector3(1.1 + (i % 3) * 0.7, 1.5 + (i % 4) * 0.35, 0.85),
        color: pal[i % pal.length],
      };
    });

    // Swirling holographic micro-starlight cloud
    const dGeo = new THREE.BufferGeometry();
    const dPositions = new Float32Array(DUST_COUNT * 3);
    const dSizes = new Float32Array(DUST_COUNT);
    const dColors = new Float32Array(DUST_COUNT * 3);
    const dSeeds: DustSeed[] = [];

    for (let i = 0; i < DUST_COUNT; i++) {
      const c = pal[i % pal.length];
      dColors[i * 3] = c.r;
      dColors[i * 3 + 1] = c.g;
      dColors[i * 3 + 2] = c.b;
      dSizes[i] = 0.26 + (i % 5) * 0.11;
      dSeeds.push({
        uOffset: i / DUST_COUNT,
        speed: 0.34 + (i % 4) * 0.08,
        radius: 0.18 + (i % 7) * 0.075,
        phase: i * 1.13,
        zAmp: 0.18 + (i % 5) * 0.08,
      });
    }

    const posAttr = new THREE.BufferAttribute(dPositions, 3);
    dGeo.setAttribute('position', posAttr);
    dGeo.setAttribute('aSize', new THREE.BufferAttribute(dSizes, 1));
    dGeo.setAttribute('aColor', new THREE.BufferAttribute(dColors, 3));

    const dMat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uOpacity: { value: 0 },
      },
    });

    return {
      infinityGeo: geo,
      infinityCurve: curve,
      fragmentGeo: frag,
      seeds: list,
      dustGeo: dGeo,
      dustPosAttr: posAttr,
      dustSeeds: dSeeds,
      dustMat: dMat,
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
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [infinityGeo, fragmentGeo, dustGeo, dustMat]);

  // Pre-allocated scratch helpers (zero per-frame GC allocations)
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pCurve = useMemo(() => new THREE.Vector3(), []);
  const pTan = useMemo(() => new THREE.Vector3(), []);
  const pNorm = useMemo(() => new THREE.Vector3(), []);
  const pRing = useMemo(() => new THREE.Vector3(), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    // Anchor real-time clock on the FIRST rendered WebGL frame:
    // - Zero skipped frames during shader compilation (starts strictly at t=0.00s)
    // - Real wall-clock speed on 15fps–144fps GPUs (never slows down or gets cut off!)
    if (startMsRef.current === null) {
      startMsRef.current = performance.now();
    }
    const elapsed = (performance.now() - startMsRef.current) / 1000;
    const clampedDt = Math.min(delta, 0.05);

    // Fire React UI phase transitions strictly from this single timeline
    const fired = firedRef.current;
    if (elapsed >= T_IDENTITY && !fired.identity) {
      fired.identity = true;
      onMilestone('identity');
    }
    if (elapsed >= T_PORTRAIT && !fired.portrait) {
      fired.portrait = true;
      onMilestone('portrait');
    }
    if (elapsed >= T_HANDOFF && !fired.handoff) {
      fired.handoff = true;
      onMilestone('handoff');
    }
    if (elapsed >= T_COMPLETE && !fired.complete) {
      fired.complete = true;
      onMilestone('complete');
    }

    // Aspect-invariant damped framing with subtle cinematic dolly-in
    const aspect = state.size.width / Math.max(1, state.size.height);
    const baseCamZ = Math.max(6.2, 6.9 / (0.8 * 2 * 0.3443 * aspect));
    const dolly = easeOutCubic(elapsed / 2.2) * 0.55;
    const targetCamZ = baseCamZ - dolly;
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      1 - Math.exp(-8 * clampedDt)
    );
    state.camera.position.y = 0.08;
    state.camera.lookAt(0, 0, 0);

    // ------------------------------------------------------------------
    // PHASES 3 & 4: Solid Sculpted Infinity + Holographic Gimbal Rings
    // ------------------------------------------------------------------
    const assemblyIn = easeOutCubic((elapsed - T_LOCK_START) / T_LOCK_DUR);
    const dissolveOut = easeOutCubic((elapsed - T_IDENTITY) / 0.56);
    const solidAlpha = assemblyIn * (1 - dissolveOut);

    const rotP = THREE.MathUtils.clamp((elapsed - T_SPIN_START) / T_SPIN_DUR, 0, 1);
    const rotEased = easeInOutQuart(rotP);

    if (sculptureGroupRef.current && sculptureMatRef.current) {
      sculptureGroupRef.current.visible = solidAlpha > 0.01;
      const breathScale = 0.88 + assemblyIn * 0.12 - dissolveOut * 0.06;
      sculptureGroupRef.current.scale.setScalar(breathScale);
      sculptureGroupRef.current.rotation.y = rotEased * Math.PI * 2;
      sculptureGroupRef.current.rotation.x = 0.08 + Math.sin(rotEased * Math.PI) * 0.32;
      sculptureGroupRef.current.rotation.z = Math.sin(rotEased * Math.PI * 2) * 0.12;
      sculptureMatRef.current.opacity = solidAlpha * 0.96;
    }

    // Dual counter-rotating JARVIS gimbal rings around the locked sculpture
    const ringShow = Math.sin(THREE.MathUtils.clamp((elapsed - 1.35) / 1.85, 0, 1) * Math.PI);
    if (gimbalARef.current && gimbalAMatRef.current) {
      gimbalARef.current.visible = ringShow > 0.01;
      gimbalARef.current.scale.setScalar(0.84 + ringShow * 0.32);
      gimbalARef.current.rotation.set(0.75 + elapsed * 0.45, elapsed * 0.55, 0.2);
      gimbalAMatRef.current.opacity = ringShow * (isLight ? 0.24 : 0.42);
    }
    if (gimbalBRef.current && gimbalBMatRef.current) {
      gimbalBRef.current.visible = ringShow > 0.01;
      gimbalBRef.current.scale.setScalar(0.92 + ringShow * 0.28);
      gimbalBRef.current.rotation.set(-0.62 - elapsed * 0.38, -elapsed * 0.42, 0.4);
      gimbalBMatRef.current.opacity = ringShow * (isLight ? 0.18 : 0.32);
    }

    // Paired luminous energy sparks racing along the completed infinity loop
    const showSparks = elapsed > 1.25 && elapsed < 3.05;
    const updateSpark = (
      orb: THREE.Mesh | null,
      halo: THREE.Mesh | null,
      phaseOffset: number
    ) => {
      if (!orb || !halo || !sculptureGroupRef.current) return;
      orb.visible = showSparks;
      halo.visible = showSparks;
      if (!showSparks) return;
      const orbT = ((elapsed - 1.25) * 0.72 + phaseOffset) % 1;
      infinityCurve.getPointAt(orbT, pCurve);
      pCurve.applyEuler(sculptureGroupRef.current.rotation);
      pCurve.multiplyScalar(sculptureGroupRef.current.scale.x);
      orb.position.copy(pCurve);
      halo.position.copy(pCurve);
      halo.scale.setScalar(1 + Math.sin(elapsed * 9 + phaseOffset * 6) * 0.16);
    };
    updateSpark(sparkARef.current, sparkAHaloRef.current, 0);
    updateSpark(sparkBRef.current, sparkBHaloRef.current, 0.5);

    // ------------------------------------------------------------------
    // Swirling Volumetric Starlight Dust Cloud
    // ------------------------------------------------------------------
    const dustFadeIn = easeOutCubic(elapsed / 0.55);
    const dustFadeOut = 1 - easeOutCubic((elapsed - 3.35) / 0.75);
    dustMat.uniforms.uOpacity.value = dustFadeIn * dustFadeOut * (isLight ? 0.52 : 0.85);

    const dustArr = dustPosAttr.array as Float32Array;
    for (let i = 0; i < DUST_COUNT; i++) {
      const ds = dustSeeds[i];
      const u = (ds.uOffset + elapsed * ds.speed) % 1;
      infinityCurve.getPointAt(u, pCurve);
      infinityCurve.getTangentAt(u, pTan);
      pNorm.crossVectors(pTan, zAxis).normalize();

      const sw = ds.radius * (1.25 - assemblyIn * 0.45 + dissolveOut * 0.8);
      const ang = ds.phase + elapsed * 3.1;
      dustArr[i * 3] = pCurve.x + pNorm.x * Math.cos(ang) * sw;
      dustArr[i * 3 + 1] = pCurve.y + pNorm.y * Math.cos(ang) * sw;
      dustArr[i * 3 + 2] = pCurve.z + Math.sin(ang) * ds.zAmp;
    }
    dustPosAttr.needsUpdate = true;

    // ------------------------------------------------------------------
    // 128 3D Geometric Fragments (Scatter -> Flow -> Solid -> Name -> Portrait Ring)
    // ------------------------------------------------------------------
    if (!instancedRef.current) return;

    const flowMix = easeOutCubic((elapsed - T_FLOW_START) / T_FLOW_DUR);
    const lockIntoSolid = easeInOutQuart((elapsed - T_LOCK_START) / T_LOCK_DUR);
    const emitToName = easeOutCubic((elapsed - T_IDENTITY) / 0.58);
    const convergeToRing = easeInOutQuart((elapsed - T_PORTRAIT) / 0.62);
    const finalFade = 1 - easeOutCubic((elapsed - 3.68) / 0.52);

    const ringCenterY = -0.34;
    const ringRadius = aspect < 1 ? 0.96 : 1.1;

    for (let i = 0; i < FRAGMENT_COUNT; i++) {
      const s = seeds[i];
      const streamT = (s.uOffset + elapsed * (0.48 + flowMix * 0.28)) % 1;
      infinityCurve.getPointAt(streamT, pCurve);
      infinityCurve.getTangentAt(streamT, pTan);
      pNorm.crossVectors(pTan, zAxis).normalize();

      const swirl = s.radialAmp * (1 - lockIntoSolid) * 0.88;
      pCurve.addScaledVector(pNorm, Math.cos(s.radialPhase + elapsed * 3.4) * swirl);
      pCurve.z += Math.sin(s.radialPhase + elapsed * 3.4) * swirl * 0.72;

      dummy.position.lerpVectors(s.scatterPos, pCurve, flowMix);

      if (emitToName > 0) {
        dummy.position.lerp(s.identityPos, emitToName);
      }

      if (convergeToRing > 0) {
        const ang = s.ringAngle + elapsed * 0.95;
        pRing.set(
          Math.cos(ang) * ringRadius,
          ringCenterY + Math.sin(ang) * ringRadius,
          0.42
        );
        dummy.position.lerp(pRing, convergeToRing);
      }

      if (flowMix > 0.12 && emitToName < 0.15) {
        lookTarget.copy(dummy.position).add(pTan);
        dummy.lookAt(lookTarget);
      } else {
        dummy.rotation.set(
          elapsed * s.rotSpeed.x + s.radialPhase,
          elapsed * s.rotSpeed.y,
          elapsed * s.rotSpeed.z
        );
      }

      // Smooth fade-in/out around solid infinity lock
      let scaleVal = s.baseScale;
      if (elapsed >= 1.55 && elapsed < T_IDENTITY) {
        scaleVal *= Math.max(0, 1 - (elapsed - 1.55) / 0.26);
      } else if (elapsed >= T_IDENTITY && elapsed < T_IDENTITY + 0.24) {
        scaleVal *= easeOutCubic((elapsed - T_IDENTITY) / 0.24);
      }
      scaleVal *= finalFade;

      const stretchZ = 1 + flowMix * (1 - lockIntoSolid) * 2.15 * (emitToName > 0 ? 0 : 1);
      dummy.scale.set(scaleVal, scaleVal, scaleVal * stretchZ);
      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i, dummy.matrix);
    }

    instancedRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Swirling Micro-Starlight Dust Cloud */}
      <points geometry={dustGeo} material={dustMat} />

      {/* 128 3D Geometric Fragments */}
      <instancedMesh ref={instancedRef} args={[fragmentGeo, undefined, FRAGMENT_COUNT]}>
        <meshStandardMaterial
          roughness={0.16}
          metalness={0.5}
          emissive={isLight ? '#059669' : '#3B82F6'}
          emissiveIntensity={isLight ? 0.28 : 0.48}
        />
      </instancedMesh>

      {/* Assembled Unified Glassy 3D Infinity Sculpture */}
      <group ref={sculptureGroupRef} visible={false}>
        <mesh geometry={infinityGeo}>
          <meshPhysicalMaterial
            ref={sculptureMatRef}
            vertexColors
            roughness={isLight ? 0.16 : 0.14}
            metalness={isLight ? 0.22 : 0.45}
            clearcoat={1}
            clearcoatRoughness={0.08}
            reflectivity={0.95}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* Dual Counter-Rotating Holographic Gimbal Rings */}
      <mesh ref={gimbalARef} visible={false}>
        <torusGeometry args={[2.35, 0.012, 10, 96]} />
        <meshBasicMaterial
          ref={gimbalAMatRef}
          color={isLight ? '#059669' : '#22D3EE'}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh ref={gimbalBRef} visible={false}>
        <torusGeometry args={[2.68, 0.0085, 10, 96]} />
        <meshBasicMaterial
          ref={gimbalBMatRef}
          color={isLight ? '#7C3AED' : '#A78BFA'}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Paired Luminous Travelling Energy Sparks */}
      <mesh ref={sparkARef} visible={false}>
        <sphereGeometry args={[0.12, 14, 14]} />
        <meshBasicMaterial color={isLight ? '#0891B2' : '#22D3EE'} />
      </mesh>
      <mesh ref={sparkAHaloRef} visible={false}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshBasicMaterial color={isLight ? '#059669' : '#3B82F6'} transparent opacity={0.28} />
      </mesh>
      <mesh ref={sparkBRef} visible={false}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshBasicMaterial color={isLight ? '#7C3AED' : '#A78BFA'} />
      </mesh>
      <mesh ref={sparkBHaloRef} visible={false}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshBasicMaterial color={isLight ? '#2563EB' : '#E2E8F0'} transparent opacity={0.22} />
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
  const completedRef = useRef(false);

  const handleMilestone = React.useCallback(
    (next: 'identity' | 'portrait' | 'handoff' | 'complete') => {
      if (next === 'complete') {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
        return;
      }
      setPhase(next);
    },
    [onComplete]
  );

  useEffect(() => {
    if (!active) {
      setPhase('infinity');
      completedRef.current = false;
      return;
    }

    if (prefersReducedMotion) {
      completedRef.current = true;
      onComplete();
      return;
    }

    completedRef.current = false;
    setPhase('infinity');

    // Safety fallback ONLY if WebGL context fails to mount/render at all
    const safetyTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 8500);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, [active, prefersReducedMotion, onComplete]);

  return (
    <>
      <AnimatePresence>
        {active && !prefersReducedMotion && (
          <motion.div
            key="swarm-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: EMPHASIZED_EASE }}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 bg-[var(--bg-canvas)] bg-architectural-dots"
          />
        )}
      </AnimatePresence>

      {active && !prefersReducedMotion && (
        <div
          role="region"
          aria-label="Portfolio Infinity Assembly Introduction"
          data-testid="swarm-intro"
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center px-4 py-8"
        >
          <div className="pointer-events-none fixed inset-0 z-0">
            <IntroWebGLBoundary fallback={null}>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [0, 0.08, 8.4], fov: 38 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              >
                <ambientLight intensity={isLight ? 1.15 : 0.78} />
                <directionalLight position={[4, 6, 5]} intensity={1.85} color="#FFFFFF" />
                <directionalLight
                  position={[-4, -2, -3]}
                  intensity={0.8}
                  color={isLight ? '#A7F3D0' : '#3B82F6'}
                />
                <pointLight position={[-3, 1.5, 3]} intensity={9} color={isLight ? '#059669' : '#3B82F6'} />
                <pointLight position={[0, -1.5, 3]} intensity={8} color={isLight ? '#0891B2' : '#22D3EE'} />
                <pointLight position={[3, 1.5, 3]} intensity={9} color={isLight ? '#7C3AED' : '#A78BFA'} />
                <InfinityAssembly3DScene isLight={isLight} onMilestone={handleMilestone} />
              </Canvas>
            </IntroWebGLBoundary>
          </div>

          {/* Identity Lockup */}
          {(phase === 'identity' || phase === 'portrait' || phase === 'handoff') && (
            <motion.div
              animate={phase === 'handoff' ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EMPHASIZED_EASE }}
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
                      duration: 0.3,
                      ease: EMPHASIZED_EASE,
                      delay: idx * 0.02,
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
                transition={{ duration: 0.32, ease: EMPHASIZED_EASE, delay: 0.2 }}
                className="mt-2 font-mono text-[11px] font-medium tracking-widest text-[var(--text-secondary)] uppercase"
              >
                ASPIRING SOFTWARE ENGINEER • BALAMURUGAN.S
              </motion.div>
            </motion.div>
          )}

          {/* Shared layoutId Portrait Aperture */}
          <div
            style={{ perspective: 950 }}
            className="relative z-10 mt-7 flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44"
          >
            {(phase === 'portrait' || phase === 'handoff') && (
              <motion.div
                layoutId="hero-portrait"
                initial={{ scale: 0.82, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={PANEL_SPRING}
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

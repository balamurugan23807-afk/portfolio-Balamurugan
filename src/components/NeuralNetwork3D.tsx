import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';
import { useWebGLInView } from '../lib/useWebGLInView';

const PARTICLE_COUNT = 380;

const HALO_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uActivated;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aYOffset;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vFade;

  void main() {
    vColor = aColor;
    float spin = aAngle + uTime * (0.085 + (1.0 / max(1.2, aRadius)) * 0.045);
    float breath = sin(uTime * 0.8 + aAngle * 2.0) * 0.065;
    float r = aRadius + breath + uActivated * 0.14;

    vec3 pos = vec3(
      cos(spin) * r * 1.18,
      sin(spin * 2.0 + uTime * 0.25) * 0.28 + aYOffset,
      sin(spin) * r * 0.62 - 0.25
    );

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (185.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;

    // Gentle front/back atmospheric depth fade
    vFade = smoothstep(-2.4, 1.2, pos.z);
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uPresence;
  uniform float uIsLight;
  varying vec3 vColor;
  varying float vFade;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 5.2);
    float alpha = core * mix(0.28, 0.88, vFade) * uPresence * mix(0.92, 0.65, uIsLight);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface OrbitalHaloSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
  reducedMotion: boolean;
  isLight: boolean;
  introActivated: boolean;
  depthDim: boolean;
}

const OrbitalHaloScene: React.FC<OrbitalHaloSceneProps> = ({
  pointerRef,
  reducedMotion,
  isLight,
  introActivated,
  depthDim,
}) => {
  const { getStageActivation } = useLivingCurrent();
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const activatedSmooth = useRef(0);

  const palette = useMemo(
    () =>
      isLight
        ? [
            new THREE.Color('#059669'),
            new THREE.Color('#2563EB'),
            new THREE.Color('#0891B2'),
            new THREE.Color('#7C3AED'),
          ]
        : [
            new THREE.Color('#E2E8F0'),
            new THREE.Color('#3B82F6'),
            new THREE.Color('#22D3EE'),
            new THREE.Color('#A78BFA'),
          ],
    [isLight]
  );

  // Outer toroidal particle halo — leaves center completely clean behind portrait
  const particleGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3); // placeholder for bounding sphere
    const radii = new Float32Array(PARTICLE_COUNT);
    const angles = new Float32Array(PARTICLE_COUNT);
    const yOffsets = new Float32Array(PARTICLE_COUNT);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Distribute cleanly in outer bands [1.85 .. 3.45] with zero clutter behind portrait
      const band = i % 3;
      const r =
        band === 0
          ? 1.9 + Math.random() * 0.45
          : band === 1
          ? 2.45 + Math.random() * 0.5
          : 2.95 + Math.random() * 0.55;
      const ang = (i / PARTICLE_COUNT) * Math.PI * 2 + Math.random() * 0.3;
      const yOff = (Math.random() - 0.5) * 0.72;
      const col = palette[i % palette.length];

      radii[i] = r;
      angles[i] = ang;
      yOffsets[i] = yOff;
      sizes[i] = (i % 7 === 0 ? 0.36 : 0.16 + Math.random() * 0.12);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
    geo.setAttribute('aYOffset', new THREE.BufferAttribute(yOffsets, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [palette]);

  const particleMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERTEX_SHADER,
        fragmentShader: HALO_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uActivated: { value: 0 },
          uPresence: { value: 1 },
          uIsLight: { value: isLight ? 1 : 0 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    particleMat.uniforms.uIsLight.value = isLight ? 1 : 0;
    particleMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    particleMat.needsUpdate = true;
  }, [isLight, particleMat]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [particleGeo, particleMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-3.6 * dt);
    const heroPresence = (0.5 + getStageActivation('top') * 0.5) * (depthDim ? 0.35 : 1);

    activatedSmooth.current = THREE.MathUtils.lerp(
      activatedSmooth.current,
      introActivated ? 1 : 0,
      damp
    );

    particleMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    particleMat.uniforms.uActivated.value = activatedSmooth.current;
    particleMat.uniforms.uPresence.value = heroPresence;

    if (!groupRef.current) return;

    if (!reducedMotion) {
      const targetRotY = pointerRef.current.inside ? pointerRef.current.x * 0.28 : 0;
      const targetRotX = pointerRef.current.inside ? -pointerRef.current.y * 0.16 : 0;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        damp
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        damp
      );
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        depthDim ? -0.55 : 0,
        damp
      );

      if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.09;
      if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.07;
      if (ring3Ref.current) ring3Ref.current.rotation.z = t * 0.055;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Clean Outer Toroidal Particle Halo (1 draw call, zero clutter behind portrait) */}
      <points geometry={particleGeo} material={particleMat} />

      {/* 3 Minimalist Interlocking Architectural Hairline Rings */}
      <mesh ref={ring1Ref} rotation={[1.22, 0.24, 0]}>
        <torusGeometry args={[2.35, 0.009, 10, 128]} />
        <meshBasicMaterial
          color={isLight ? '#059669' : '#3B82F6'}
          transparent
          opacity={isLight ? 0.26 : 0.34}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-1.08, -0.32, 0]}>
        <torusGeometry args={[2.95, 0.0075, 10, 128]} />
        <meshBasicMaterial
          color={isLight ? '#2563EB' : '#22D3EE'}
          transparent
          opacity={isLight ? 0.2 : 0.26}
        />
      </mesh>
      <mesh ref={ring3Ref} rotation={[0.42, 1.15, 0.18]}>
        <torusGeometry args={[3.4, 0.006, 10, 128]} />
        <meshBasicMaterial
          color={isLight ? '#7C3AED' : '#A78BFA'}
          transparent
          opacity={isLight ? 0.16 : 0.2}
        />
      </mesh>
    </group>
  );
};

class WebGLBoundary extends Component<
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

export interface NeuralNetwork3DProps {
  activated?: boolean;
  depthDim?: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
}

export const NeuralNetwork3D: React.FC<NeuralNetwork3DProps> = ({
  activated = false,
  depthDim = false,
  pointerRef,
}) => {
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const [supported, setSupported] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useWebGLInView(wrapRef, '180px');

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) setSupported(false);
    } catch {
      setSupported(false);
    }
  }, []);

  const fallback = (
    <div
      aria-hidden="true"
      className="h-full w-full rounded-full bg-[radial-gradient(circle,rgba(5,150,105,0.14),rgba(37,99,235,0.08),transparent_70%)]"
    />
  );

  if (!supported) return fallback;

  return (
    <div ref={wrapRef} className="h-full w-full">
      <WebGLBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <Canvas
            frameloop={inView ? 'always' : 'demand'}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 5.2], fov: 44 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <OrbitalHaloScene
              pointerRef={pointerRef}
              reducedMotion={prefersReducedMotion}
              isLight={isLight}
              introActivated={activated}
              depthDim={depthDim}
            />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  );
};

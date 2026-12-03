import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { LIVING_STAGES, useLivingCurrent } from '../context/LivingCurrentContext';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';

const TUBE_VERTEX_SHADER = /* glsl */ `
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

const TUBE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulsePos;
  uniform float uVelocity;
  uniform float uHandoff;
  uniform float uIsLight;
  uniform vec3 uEmerald;
  uniform vec3 uCobalt;
  uniform vec3 uViolet;
  uniform vec3 uAmber;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  vec3 samplePalette(float t) {
    if (t < 0.25) {
      return mix(uEmerald, uViolet, smoothstep(0.0, 0.25, t));
    } else if (t < 0.50) {
      return mix(uViolet, uCobalt, smoothstep(0.25, 0.50, t));
    } else if (t < 0.72) {
      return mix(uCobalt, uEmerald, smoothstep(0.50, 0.62, t));
    } else if (t < 0.88) {
      return mix(uEmerald, uAmber, smoothstep(0.72, 0.86, t));
    }
    return mix(uAmber, uViolet, smoothstep(0.86, 1.0, t));
  }

  void main() {
    float s = vUv.x;
    vec3 baseColor = samplePalette(s);

    // Signed distance along spline relative to leading energy pulse
    float signedDist = s - uPulsePos;
    float absDist = abs(signedDist);

    // Direction-aware trailing wake (extends behind travel direction, flips naturally on reverse scroll)
    float dir = uVelocity >= -0.005 ? 1.0 : -1.0;
    float behind = -signedDist * dir;
    float trailLen = 0.22 + min(0.18, abs(uVelocity) * 0.45);
    float trail = behind > 0.0
      ? exp(-behind / trailLen) * smoothstep(trailLen * 1.4, 0.0, behind)
      : exp(-absDist * 28.0);

    // Bright leading energy head + harmonic living carrier shimmer
    float head = exp(-pow(absDist / 0.042, 2.0));
    float harmonic = 0.5 + 0.5 * sin(s * 64.0 - uTime * 3.4 * dir + vUv.y * 6.2831);
    float coreEnergy = clamp(head * (1.2 + uHandoff * 0.35) + trail * (0.55 + harmonic * 0.25), 0.0, 1.4);

    // Fresnel rim gives organic translucent 3D depth without flat neon lines
    float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 1.8);

    // Soft continuity baseline so pathway remains subtly palpable between pulses
    float basePath = mix(0.09, 0.14, uIsLight) + harmonic * 0.03;

    // Gentle fade near top/bottom tips
    float endCap = smoothstep(0.0, 0.03, s) * smoothstep(1.0, 0.97, s);

    float alpha = (basePath + coreEnergy * mix(0.42, 0.68, 1.0 - uIsLight) + fresnel * coreEnergy * 0.22) * endCap;
    vec3 finalColor = mix(baseColor, vec3(1.0), head * mix(0.28, 0.48, 1.0 - uIsLight));

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.88));
  }
`;

const PARTICLE_COUNT = 32;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (260.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;

const LivingCurrentScene: React.FC<{ isLight: boolean; isCompact: boolean }> = ({
  isLight,
  isCompact,
}) => {
  const {
    smoothedProgressRef,
    velocityRef,
    handoffIntensityRef,
    stageBoundsRef,
  } = useLivingCurrent();

  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const pulseHeadRef = useRef<THREE.Mesh>(null);
  const pulseHeadMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const paletteColors = useMemo(
    () => ({
      emerald: new THREE.Color(isLight ? '#059669' : '#10B981'),
      cobalt: new THREE.Color(isLight ? '#2563EB' : '#60A5FA'),
      violet: new THREE.Color(isLight ? '#7C3AED' : '#A78BFA'),
      amber: new THREE.Color(isLight ? '#EA580C' : '#FB923C'),
    }),
    [isLight]
  );

  // Continuous asymmetric organic Catmull-Rom 3D spine framing the entire 8-stage site
  const { curve, tubeGeo, particleGeo, particlePosAttr, particleAlphaAttr, particleColorAttr, particleSeeds } =
    useMemo(() => {
      const spanScale = isCompact ? 0.55 : 1.0;
      const controlPoints = [
        new THREE.Vector3(0.0, 9.2, -0.4),
        new THREE.Vector3(-3.8 * spanScale, 6.4, 0.5),
        new THREE.Vector3(4.15 * spanScale, 4.1, -0.7),
        new THREE.Vector3(-4.2 * spanScale, 1.8, 0.45),
        new THREE.Vector3(4.1 * spanScale, -0.5, -0.55),
        new THREE.Vector3(-4.0 * spanScale, -2.9, 0.55),
        new THREE.Vector3(4.15 * spanScale, -5.2, -0.5),
        new THREE.Vector3(-3.4 * spanScale, -7.2, 0.35),
        new THREE.Vector3(0.0, -9.2, -0.2),
      ];

      const spline = new THREE.CatmullRomCurve3(controlPoints, false, 'catmullrom', 0.55);
      const segments = isCompact ? 160 : 280;
      const tube = new THREE.TubeGeometry(spline, segments, isCompact ? 0.045 : 0.055, 10, false);

      // Particle buffers updated in-place every frame (zero GC pressure)
      const pGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(PARTICLE_COUNT * 3);
      const sizes = new Float32Array(PARTICLE_COUNT);
      const alphas = new Float32Array(PARTICLE_COUNT);
      const colors = new Float32Array(PARTICLE_COUNT * 3);
      const seeds = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        offset: i / PARTICLE_COUNT,
        orbitRadius: 0.09 + (i % 5) * 0.045,
        phase: i * 1.37,
        speed: 0.7 + (i % 4) * 0.25,
      }));

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        sizes[i] = (i % 3 === 0 ? 0.24 : 0.16) * (isCompact ? 0.85 : 1.0);
        alphas[i] = 0;
      }

      const posAttr = new THREE.BufferAttribute(positions, 3);
      const sizeAttr = new THREE.BufferAttribute(sizes, 1);
      const alphaAttr = new THREE.BufferAttribute(alphas, 1);
      const colorAttr = new THREE.BufferAttribute(colors, 3);

      pGeo.setAttribute('position', posAttr);
      pGeo.setAttribute('aSize', sizeAttr);
      pGeo.setAttribute('aAlpha', alphaAttr);
      pGeo.setAttribute('aColor', colorAttr);

      return {
        curve: spline,
        tubeGeo: tube,
        particleGeo: pGeo,
        particlePosAttr: posAttr,
        particleAlphaAttr: alphaAttr,
        particleColorAttr: colorAttr,
        particleSeeds: seeds,
      };
    }, [isCompact]);

  const tubeShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TUBE_VERTEX_SHADER,
        fragmentShader: TUBE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPulsePos: { value: 0 },
          uVelocity: { value: 0 },
          uHandoff: { value: 0 },
          uIsLight: { value: isLight ? 1.0 : 0.0 },
          uEmerald: { value: paletteColors.emerald.clone() },
          uCobalt: { value: paletteColors.cobalt.clone() },
          uViolet: { value: paletteColors.violet.clone() },
          uAmber: { value: paletteColors.amber.clone() },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const particleShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  // Synchronize theme uniforms smoothly without recreating WebGL context
  useEffect(() => {
    tubeShaderMat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0;
    tubeShaderMat.uniforms.uEmerald.value.copy(paletteColors.emerald);
    tubeShaderMat.uniforms.uCobalt.value.copy(paletteColors.cobalt);
    tubeShaderMat.uniforms.uViolet.value.copy(paletteColors.violet);
    tubeShaderMat.uniforms.uAmber.value.copy(paletteColors.amber);
  }, [isLight, paletteColors, tubeShaderMat]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      particleGeo.dispose();
      tubeShaderMat.dispose();
      particleShaderMat.dispose();
    };
  }, [tubeGeo, particleGeo, tubeShaderMat, particleShaderMat]);

  // Pre-allocated scratch vectors for zero-GC useFrame execution
  const scratchPoint = useMemo(() => new THREE.Vector3(), []);
  const scratchTangent = useMemo(() => new THREE.Vector3(), []);
  const scratchNormal = useMemo(() => new THREE.Vector3(), []);
  const scratchColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(smoothedProgressRef.current, 0.001, 0.999);
    const vel = velocityRef.current;
    const handoff = handoffIntensityRef.current;
    const elapsed = state.clock.elapsedTime;

    tubeShaderMat.uniforms.uTime.value = elapsed;
    tubeShaderMat.uniforms.uPulsePos.value = p;
    tubeShaderMat.uniforms.uVelocity.value = vel;
    tubeShaderMat.uniforms.uHandoff.value = handoff;

    // Position camera smoothly along spline vertical progression
    curve.getPointAt(p, scratchPoint);
    const damp = 1 - Math.exp(-5.5 * dt);
    const targetCamY = THREE.MathUtils.clamp(scratchPoint.y, -7.2, 7.2);
    const targetCamX = -scratchPoint.x * 0.14;
    const targetCamZ = 7.4 - handoff * 0.25;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, damp);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, damp);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, damp);
    state.camera.lookAt(scratchPoint.x * 0.08, state.camera.position.y, 0);

    // Color for leading pulse & secondary particles
    if (p < 0.25) {
      scratchColor.lerpColors(paletteColors.emerald, paletteColors.violet, p / 0.25);
    } else if (p < 0.5) {
      scratchColor.lerpColors(paletteColors.violet, paletteColors.cobalt, (p - 0.25) / 0.25);
    } else if (p < 0.72) {
      scratchColor.lerpColors(paletteColors.cobalt, paletteColors.emerald, (p - 0.5) / 0.22);
    } else if (p < 0.88) {
      scratchColor.lerpColors(paletteColors.emerald, paletteColors.amber, (p - 0.72) / 0.16);
    } else {
      scratchColor.lerpColors(paletteColors.amber, paletteColors.violet, (p - 0.88) / 0.12);
    }

    if (pulseHeadRef.current && pulseHeadMatRef.current) {
      pulseHeadRef.current.position.copy(scratchPoint);
      const headScale = 0.9 + handoff * 0.45 + Math.sin(elapsed * 4.2) * 0.08;
      pulseHeadRef.current.scale.setScalar(headScale);
      pulseHeadMatRef.current.color.copy(scratchColor);
      pulseHeadMatRef.current.opacity = isLight ? 0.55 + handoff * 0.2 : 0.78 + handoff * 0.18;
    }

    // Update trailing secondary particles along spline (directional wake)
    const dir = vel >= -0.005 ? 1 : -1;
    const spread = 0.16 + Math.min(0.14, Math.abs(vel) * 0.35);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const seed = particleSeeds[i];
      const trailDist = seed.offset * spread;
      const sampleT = THREE.MathUtils.clamp(p - trailDist * dir, 0.001, 0.999);
      curve.getPointAt(sampleT, scratchPoint);
      curve.getTangentAt(sampleT, scratchTangent);
      scratchNormal.set(-scratchTangent.y, scratchTangent.x, scratchTangent.z * 0.5).normalize();

      const angle = seed.phase + elapsed * seed.speed;
      const radial = seed.orbitRadius * (0.5 + seed.offset * 0.8);
      scratchPoint.addScaledVector(scratchNormal, Math.cos(angle) * radial);
      scratchPoint.z += Math.sin(angle) * radial;

      particlePosAttr.setXYZ(i, scratchPoint.x, scratchPoint.y, scratchPoint.z);
      const fade = (1 - seed.offset) * (0.42 + Math.min(0.35, Math.abs(vel) * 0.8));
      particleAlphaAttr.setX(i, isLight ? fade * 0.85 : fade);
      particleColorAttr.setXYZ(i, scratchColor.r, scratchColor.g, scratchColor.b);
    }
    particlePosAttr.needsUpdate = true;
    particleAlphaAttr.needsUpdate = true;
    particleColorAttr.needsUpdate = true;

    // Update 8 section transition beacon rings along spline
    const bounds = stageBoundsRef.current;
    for (let i = 0; i < LIVING_STAGES.length; i++) {
      const mesh = nodeRefs.current[i];
      const mat = nodeMatRefs.current[i];
      if (!mesh || !mat) continue;

      const stageBound = bounds[i];
      const tPos = stageBound ? THREE.MathUtils.clamp(stageBound.center, 0.03, 0.97) : (i + 0.5) / LIVING_STAGES.length;
      curve.getPointAt(tPos, scratchPoint);
      mesh.position.copy(scratchPoint);
      mesh.rotation.x = elapsed * 0.45 + i * 0.8;
      mesh.rotation.y = elapsed * 0.35;

      const dist = Math.abs(p - tPos);
      const proximity = Math.max(0, 1 - dist / 0.14);
      const targetScale = 0.72 + proximity * 0.65;
      mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, damp));
      mat.opacity = isLight ? 0.16 + proximity * 0.42 : 0.2 + proximity * 0.52;
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo} material={tubeShaderMat} />
      <points geometry={particleGeo} material={particleShaderMat} />

      {/* Travelling luminous core */}
      <mesh ref={pulseHeadRef}>
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshBasicMaterial ref={pulseHeadMatRef} color={paletteColors.emerald} transparent opacity={0.65} />
      </mesh>

      {/* 8 subtle transition anchor rings positioned along spline */}
      {LIVING_STAGES.map((stage, idx) => (
        <mesh
          key={stage.id}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
        >
          <torusGeometry args={[0.18, 0.014, 8, 32]} />
          <meshBasicMaterial
            ref={(el) => {
              nodeMatRefs.current[idx] = el;
            }}
            color={paletteColors[stage.roleZone]}
            transparent
            opacity={0.22}
          />
        </mesh>
      ))}
    </group>
  );
};

class CurrentWebGLBoundary extends Component<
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

export const LivingCurrentCanvas: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="living-current-layer"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      <CurrentWebGLBoundary>
        <Suspense fallback={null}>
          <Canvas
            dpr={isCompact ? [1, 1] : [1, 1.5]}
            camera={{ position: [0, 7.2, 7.4], fov: 44 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <LivingCurrentScene isLight={isLight} isCompact={isCompact} />
          </Canvas>
        </Suspense>
      </CurrentWebGLBoundary>
    </div>
  );
};

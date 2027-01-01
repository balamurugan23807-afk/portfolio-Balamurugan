import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { RoleZone, SKILLS, SkillCategory, SkillItem } from '../data/portfolioData';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';
import { SectionHeader } from './SectionHeader';
import { ScrollReveal, SectionAmbient } from './MotionPrimitives';
import { TAB_SPRING, UI_SPRING } from '../lib/motion';
import { useWebGLInView } from '../lib/useWebGLInView';

const CATEGORIES: SkillCategory[] = [
  'All',
  'Languages',
  'AI & Automation',
  'Domains',
  'Tools',
];

const CATEGORY_ROLE: Record<SkillCategory, RoleZone> = {
  All: 'emerald',
  Languages: 'emerald',
  'AI & Automation': 'cobalt',
  Domains: 'violet',
  Tools: 'amber',
};

const ROLE_CHIP_STYLE: Record<RoleZone, string> = {
  emerald:
    'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]',
  cobalt:
    'border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] text-[var(--accent-cobalt)]',
  violet:
    'border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] text-[var(--accent-violet)]',
  amber:
    'border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]',
};

const ROLE_HEX_LIGHT: Record<RoleZone, string> = {
  emerald: '#059669',
  cobalt: '#2563EB',
  violet: '#7C3AED',
  amber: '#EA580C',
};

const ROLE_HEX_DARK: Record<RoleZone, string> = {
  emerald: '#10B981',
  cobalt: '#3B82F6',
  violet: '#A78BFA',
  amber: '#22D3EE',
};

type OrbitCategory = Exclude<SkillCategory, 'All'>;

interface OrbitConfig {
  category: OrbitCategory;
  role: RoleZone;
  radius: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
}

const ORBIT_CONFIGS: OrbitConfig[] = [
  { category: 'Languages', role: 'emerald', radius: 0.92, tiltX: 0.36, tiltZ: 0.14, speed: 0.28 },
  { category: 'AI & Automation', role: 'cobalt', radius: 1.24, tiltX: -0.44, tiltZ: 0.32, speed: -0.22 },
  { category: 'Domains', role: 'violet', radius: 1.56, tiltX: 0.62, tiltZ: -0.38, speed: 0.17 },
  { category: 'Tools', role: 'amber', radius: 1.88, tiltX: -0.26, tiltZ: -0.46, speed: -0.14 },
];

interface AstrolabeSceneProps {
  activeCategory: SkillCategory;
  activeSkill: string | null;
  onHoverSkill: (skillName: string | null) => void;
  onSelectSkill: (skillName: string) => void;
  reducedMotion: boolean;
  isLight: boolean;
  isCompact: boolean;
  dragSpinRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
}

const SkillsAstrolabeScene: React.FC<AstrolabeSceneProps> = ({
  activeCategory,
  activeSkill,
  onHoverSkill,
  onSelectSkill,
  reducedMotion,
  isLight,
  isCompact,
  dragSpinRef,
}) => {
  const { gl } = useThree();
  const { getStageActivation } = useLivingCurrent();
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreRingRef = useRef<THREE.Mesh>(null);
  const orbitGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const orbitRingMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const nodeRefs = useRef<Map<string, THREE.Mesh>>(new Map());
  const nodeMatRefs = useRef<Map<string, THREE.MeshPhysicalMaterial>>(new Map());

  const palette = isLight ? ROLE_HEX_LIGHT : ROLE_HEX_DARK;

  const grouped = useMemo(() => {
    const map: Record<OrbitCategory, SkillItem[]> = {
      Languages: [],
      'AI & Automation': [],
      Domains: [],
      Tools: [],
    };
    SKILLS.forEach((s) => map[s.category].push(s));
    return map;
  }, []);

  useEffect(() => {
    return () => {
      gl.domElement.style.cursor = 'auto';
    };
  }, [gl]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-7.5 * dt);
    const skillsEnergy = 0.65 + getStageActivation('skills') * 0.35;

    if (rootRef.current && !reducedMotion) {
      rootRef.current.rotation.y += dt * 0.08 + dragSpinRef.current.yaw;
      dragSpinRef.current.yaw *= Math.exp(-5 * dt);
      const targetPitch = Math.sin(t * 0.35) * 0.08 + dragSpinRef.current.pitch;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetPitch,
        damp
      );
      dragSpinRef.current.pitch *= Math.exp(-3.5 * dt);
    }

    // Subtle gentle camera distance adaptation
    const targetZ = isCompact ? 5.35 : activeCategory !== 'All' || activeSkill ? 4.45 : 4.85;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, damp * 0.6);

    if (coreRef.current && !reducedMotion) {
      coreRef.current.rotation.y -= dt * 0.35;
      coreRef.current.rotation.x += dt * 0.16;
    }
    if (coreRingRef.current && !reducedMotion) {
      coreRingRef.current.rotation.z += dt * 0.25;
    }

    for (let i = 0; i < ORBIT_CONFIGS.length; i++) {
      const cfg = ORBIT_CONFIGS[i];
      const oGroup = orbitGroupRefs.current[i];
      const ringMat = orbitRingMatRefs.current[i];
      const isCatMatch = activeCategory === 'All' || activeCategory === cfg.category;
      const isCatFocused = activeCategory === cfg.category;

      if (oGroup && !reducedMotion) {
        const speedMul = isCatFocused ? 0.55 : activeSkill ? 0.22 : 1.0;
        oGroup.rotation.y += dt * cfg.speed * speedMul;
      }

      if (ringMat) {
        const targetOpacity = isCatFocused
          ? 0.78 * skillsEnergy
          : isCatMatch
          ? (isLight ? 0.34 : 0.42) * skillsEnergy
          : 0.09;
        ringMat.opacity = THREE.MathUtils.lerp(ringMat.opacity, targetOpacity, damp);
      }

      const items = grouped[cfg.category];
      for (let j = 0; j < items.length; j++) {
        const skill = items[j];
        const mesh = nodeRefs.current.get(skill.name);
        const mat = nodeMatRefs.current.get(skill.name);
        if (!mesh || !mat) continue;

        const isHighlighted = activeSkill === skill.name;
        const dimmed = !isCatMatch || (activeSkill !== null && !isHighlighted);

        const targetScale = isHighlighted ? 1.75 : isCatFocused ? 1.18 : dimmed ? 0.68 : 1.0;
        mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, damp));

        mat.opacity = THREE.MathUtils.lerp(mat.opacity, dimmed ? 0.28 : 0.96, damp);
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          isHighlighted ? 0.95 : isCatFocused ? 0.5 : dimmed ? 0.06 : 0.32,
          damp
        );
      }
    }
  });

  return (
    <group>
      <Environment resolution={128} frames={2} environmentIntensity={isLight ? 1.05 : 1.15}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFFFFF"
          position={[0, 6, 4]}
          rotation={[0.45, 0, 0]}
          scale={[10, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color={isLight ? '#ECFDF5' : '#1E293B'}
          position={[0, -5, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color={isLight ? '#BFDBFE' : '#60A5FA'}
          position={[-4, -1, 3]}
          scale={[4, 4, 1]}
        />
      </Environment>

      <group ref={rootRef}>
        {/* Smooth frosted ceramic-glass core (Pixel/Material 3 tactile aesthetic) */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[0.31, 48, 48]} />
          <meshPhysicalMaterial
            color={isLight ? '#FFFFFF' : '#E2E8F0'}
            emissive={isLight ? '#059669' : '#3B82F6'}
            emissiveIntensity={isLight ? 0.1 : 0.28}
            roughness={0.18}
            metalness={isLight ? 0.22 : 0.55}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh ref={coreRingRef} rotation={[Math.PI * 0.42, 0.3, 0]}>
          <torusGeometry args={[0.48, 0.011, 16, 80]} />
          <meshStandardMaterial
            color={isLight ? '#64748B' : '#CBD5E1'}
            roughness={0.28}
            metalness={0.85}
            transparent
            opacity={isLight ? 0.42 : 0.52}
          />
        </mesh>

        {/* 4 Tilted Orbital Rings + Precision Satellite Skill Nodes */}
        {ORBIT_CONFIGS.map((cfg, idx) => {
          const color = palette[cfg.role];
          const items = grouped[cfg.category];
          return (
            <group key={cfg.category} rotation={[cfg.tiltX, 0, cfg.tiltZ]}>
              {/* Static precision orbital track */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[cfg.radius, 0.0075, 12, 96]} />
                <meshBasicMaterial
                  ref={(el) => {
                    orbitRingMatRefs.current[idx] = el;
                  }}
                  color={color}
                  transparent
                  opacity={isLight ? 0.34 : 0.42}
                />
              </mesh>

              {/* Rotating satellite group */}
              <group
                ref={(el) => {
                  orbitGroupRefs.current[idx] = el;
                }}
              >
                {items.map((skill, j) => {
                  const angle = (j / items.length) * Math.PI * 2 + idx * 0.7;
                  const x = Math.cos(angle) * cfg.radius;
                  const z = Math.sin(angle) * cfg.radius;
                  return (
                    <mesh
                      key={skill.name}
                      ref={(el) => {
                        if (el) nodeRefs.current.set(skill.name, el);
                        else nodeRefs.current.delete(skill.name);
                      }}
                      position={[x, 0, z]}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectSkill(skill.name);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        gl.domElement.style.cursor = 'pointer';
                        onHoverSkill(skill.name);
                      }}
                      onPointerOut={(e) => {
                        e.stopPropagation();
                        gl.domElement.style.cursor = 'auto';
                        onHoverSkill(null);
                      }}
                    >
                      <sphereGeometry args={[0.095, 24, 24]} />
                      <meshPhysicalMaterial
                        ref={(el) => {
                          if (el) nodeMatRefs.current.set(skill.name, el);
                          else nodeMatRefs.current.delete(skill.name);
                        }}
                        color={color}
                        emissive={color}
                        emissiveIntensity={0.32}
                        roughness={0.14}
                        metalness={0.55}
                        clearcoat={1}
                        clearcoatRoughness={0.12}
                        transparent
                        opacity={0.96}
                      />
                    </mesh>
                  );
                })}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

class SkillsWebGLBoundary extends Component<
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

export const SkillsSection: React.FC = () => {
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [isCompact, setIsCompact] = useState(false);

  const astrolabeWrapRef = useRef<HTMLDivElement>(null);
  const astrolabeInView = useWebGLInView(astrolabeWrapRef, '200px');
  const dragSpinRef = useRef({ yaw: 0, pitch: 0 });
  const pointerDownRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return SKILLS;
    return SKILLS.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const activeSkill = hoveredSkill ?? selectedSkill;
  const activeDetail = useMemo(
    () => SKILLS.find((s) => s.name === activeSkill) ?? null,
    [activeSkill]
  );

  const toggleSelectSkill = (name: string) => {
    setSelectedSkill((prev) => (prev === name ? null : name));
  };

  return (
    <section
      id="skills"
      className="relative overflow-x-clip px-4 py-16 sm:px-6 sm:py-20"
    >
      <SectionAmbient variant="cobalt" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="3D ORBITAL SKILLS ASTROLABE"
          title="Verified Technical Stack"
          roleZone="cobalt"
          subtitle="JAVA • PYTHON • SQL • N8N • FLASK • TKINTER • CV • IOT"
        />

        {/* Category Filter Tabs */}
        <ScrollReveal delay={0.04}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-pill-track)] p-1 shadow-inner"
            >
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(cat);
                      setSelectedSkill(null);
                    }}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-tab-pill"
                        transition={TAB_SPRING}
                        className={`absolute inset-0 rounded-full border bg-[var(--bg-surface)] shadow-xs ${
                          ROLE_CHIP_STYLE[CATEGORY_ROLE[cat]].split(' ')[0]
                        }`}
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              DRAG / CLICK ORBIT NODE OR PILL
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08} yOffset={20}>
          <div className="grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6 lg:grid-cols-12">
            {/* Interactive 3D Orbital Astrolabe */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3 lg:col-span-5">
              <div
                ref={astrolabeWrapRef}
                className="h-64 w-full touch-pan-y select-none sm:h-72"
                onPointerDown={(e) => {
                  pointerDownRef.current = { active: true, x: e.clientX, y: e.clientY };
                }}
                onPointerMove={(e) => {
                  if (!pointerDownRef.current.active) return;
                  const dx = e.clientX - pointerDownRef.current.x;
                  const dy = e.clientY - pointerDownRef.current.y;
                  pointerDownRef.current.x = e.clientX;
                  pointerDownRef.current.y = e.clientY;
                  dragSpinRef.current.yaw += dx * 0.008;
                  dragSpinRef.current.pitch = THREE.MathUtils.clamp(
                    dragSpinRef.current.pitch + dy * 0.005,
                    -0.55,
                    0.55
                  );
                }}
                onPointerUp={() => {
                  pointerDownRef.current.active = false;
                }}
                onPointerLeave={() => {
                  pointerDownRef.current.active = false;
                }}
              >
                <SkillsWebGLBoundary
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--text-secondary)]">
                      4 ORBITS • {SKILLS.length} VERIFIED SKILLS
                    </div>
                  }
                >
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--text-secondary)]">
                        LOADING 3D ASTROLABE...
                      </div>
                    }
                  >
                    <Canvas
                      frameloop={astrolabeInView ? 'always' : 'demand'}
                      dpr={[1, 1.75]}
                      camera={{ position: [0, 0.2, isCompact ? 5.35 : 4.85], fov: 42 }}
                      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                    >
                      <ambientLight intensity={isLight ? 1.05 : 0.65} />
                      <directionalLight position={[4, 6, 4]} intensity={1.35} />
                      <SkillsAstrolabeScene
                        activeCategory={activeCategory}
                        activeSkill={activeSkill}
                        onHoverSkill={setHoveredSkill}
                        onSelectSkill={toggleSelectSkill}
                        reducedMotion={prefersReducedMotion}
                        isLight={isLight}
                        isCompact={isCompact}
                        dragSpinRef={dragSpinRef}
                      />
                    </Canvas>
                  </Suspense>
                </SkillsWebGLBoundary>
              </div>

              {/* Active-Skill Detail Strip — clean 2-line wrap on mobile, zero truncation */}
              <div
                data-testid="active-skill-strip"
                className="mt-2 flex flex-col justify-between gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px] sm:flex-row sm:items-center sm:gap-2"
              >
                {activeDetail ? (
                  <>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {activeDetail.name}
                    </span>
                    <span className="text-[var(--accent-cobalt)]">
                      {activeDetail.category.toUpperCase()} • {activeDetail.detail}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-[var(--text-primary)]">
                      ORBIT: {activeCategory.toUpperCase()}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {filtered.length} ACTIVE NODES
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Filterable Color-Coded Verified Skill Pills */}
            <motion.div
              layout
              className="flex flex-wrap content-start gap-2.5 lg:col-span-7"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((skill) => {
                  const isHighlighted = activeSkill === skill.name;
                  return (
                    <motion.button
                      layout
                      type="button"
                      key={skill.name}
                      onClick={() => toggleSelectSkill(skill.name)}
                      onMouseEnter={() => setHoveredSkill(skill.name)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      onFocus={() => setHoveredSkill(skill.name)}
                      onBlur={() => setHoveredSkill(null)}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: isHighlighted ? 1.03 : 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                      transition={UI_SPRING}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-left transition-shadow ${
                        ROLE_CHIP_STYLE[skill.roleZone]
                      } ${isHighlighted ? 'shadow-md ring-2 ring-current/25' : 'shadow-xs'}`}
                    >
                      <span className="text-sm font-semibold">{skill.name}</span>
                      <span className="hidden font-mono text-[11px] opacity-80 sm:inline">
                        • {skill.detail}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

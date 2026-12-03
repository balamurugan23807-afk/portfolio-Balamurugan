import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { RoleZone, SKILLS, SkillCategory, SkillItem } from '../data/portfolioData';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';
import { SectionHeader } from './SectionHeader';
import { ScrollReveal, SectionAmbient } from './MotionPrimitives';
import { SPATIAL_SPRING } from '../lib/motion';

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
  cobalt: '#60A5FA',
  violet: '#A78BFA',
  amber: '#FB923C',
};

type DomainHub = Exclude<SkillCategory, 'All'>;

const HUB_POSITIONS: Record<DomainHub, [number, number, number]> = {
  Languages: [-1.15, 0.9, 0.3],
  'AI & Automation': [1.15, 0.85, -0.25],
  Domains: [-1.05, -0.85, -0.3],
  Tools: [1.1, -0.9, 0.3],
};

const HUB_ROLE: Record<DomainHub, RoleZone> = {
  Languages: 'emerald',
  'AI & Automation': 'cobalt',
  Domains: 'violet',
  Tools: 'amber',
};

interface SkillNode3D {
  skill: SkillItem;
  pos: [number, number, number];
  hubPos: [number, number, number];
}

function buildSkillGraph(): SkillNode3D[] {
  const byCategory: Record<DomainHub, SkillItem[]> = {
    Languages: [],
    'AI & Automation': [],
    Domains: [],
    Tools: [],
  };
  SKILLS.forEach((s) => byCategory[s.category].push(s));

  const nodes: SkillNode3D[] = [];
  (Object.keys(byCategory) as DomainHub[]).forEach((hub) => {
    const items = byCategory[hub];
    const [hx, hy, hz] = HUB_POSITIONS[hub];
    items.forEach((skill, idx) => {
      const angle = (idx / items.length) * Math.PI * 2 + 0.4;
      const radius = 0.72 + (idx % 2) * 0.16;
      const px = hx + Math.cos(angle) * radius;
      const py = hy + Math.sin(angle) * radius * 0.82;
      const pz = hz + Math.sin(angle * 1.5) * 0.48;
      nodes.push({
        skill,
        pos: [px, py, pz],
        hubPos: [hx, hy, hz],
      });
    });
  });
  return nodes;
}

interface SkillsGraphSceneProps {
  activeCategory: SkillCategory;
  activeSkill: string | null;
  onHoverSkill: (skillName: string | null) => void;
  onSelectSkill: (skillName: string) => void;
  reducedMotion: boolean;
  isLight: boolean;
}

const SkillsGraphScene: React.FC<SkillsGraphSceneProps> = ({
  activeCategory,
  activeSkill,
  onHoverSkill,
  onSelectSkill,
  reducedMotion,
  isLight,
}) => {
  const { getStageActivation } = useLivingCurrent();
  const groupRef = useRef<THREE.Group>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const hubMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const hubMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const skillMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const skillMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const skillNodes = useMemo(() => buildSkillGraph(), []);
  const hubs = useMemo(() => Object.keys(HUB_POSITIONS) as DomainHub[], []);
  const palette = isLight ? ROLE_HEX_LIGHT : ROLE_HEX_DARK;

  const lineObjects = useMemo(() => {
    return skillNodes.map((n) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...n.hubPos),
        new THREE.Vector3(...n.pos),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: palette[n.skill.roleZone],
        transparent: true,
        opacity: 0.6,
      });
      return new THREE.Line(geo, mat);
    });
  }, [skillNodes, palette]);

  // Inter-hub core ring lines
  const hubCrossLines = useMemo(() => {
    const positions = Object.values(HUB_POSITIONS);
    const lines: THREE.Line[] = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(...positions[i]),
          new THREE.Vector3(...positions[j]),
        ]);
        const mat = new THREE.LineBasicMaterial({
          color: isLight ? '#94A3B8' : '#475569',
          transparent: true,
          opacity: 0.25,
        });
        lines.push(new THREE.Line(geo, mat));
      }
    }
    return lines;
  }, [isLight]);

  useEffect(() => {
    return () => {
      lineObjects.forEach((l) => {
        l.geometry.dispose();
        (l.material as THREE.Material).dispose();
      });
      hubCrossLines.forEach((l) => {
        l.geometry.dispose();
        (l.material as THREE.Material).dispose();
      });
    };
  }, [lineObjects, hubCrossLines]);

  useEffect(() => {
    skillNodes.forEach((n, idx) => {
      const mat = lineObjects[idx].material as THREE.LineBasicMaterial;
      mat.color.set(palette[n.skill.roleZone]);
    });
  }, [skillNodes, lineObjects, palette]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    const damp = 1 - Math.exp(-8.5 * dt);
    const skillsEnergy = 0.55 + getStageActivation('skills') * 0.45;

    if (!reducedMotion) {
      const targetSpeed = activeSkill ? 0.14 : 0.22;
      groupRef.current.rotation.y += dt * targetSpeed;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.14;

      // Smooth camera movement tracking active category hub
      const camTargetX =
        activeCategory === 'All'
          ? 0
          : HUB_POSITIONS[activeCategory][0] * 0.45;
      const camTargetY =
        activeCategory === 'All'
          ? 0
          : HUB_POSITIONS[activeCategory][1] * 0.45;
      const camDamp = 1 - Math.exp(-3.4 * dt);
      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camTargetX, camDamp);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camTargetY, camDamp);
      state.camera.lookAt(0, 0, 0);

      const elapsed = state.clock.elapsedTime;
      for (let i = 0; i < skillNodes.length; i++) {
        const n = skillNodes[i];
        const inCategory =
          activeCategory === 'All' || n.skill.category === activeCategory;
        const isHighlighted = activeSkill === n.skill.name;
        const dimmed = !inCategory || (activeSkill !== null && !isHighlighted);
        const isMatch = inCategory && (!activeSkill || isHighlighted);

        // Smooth edge opacity transition
        const lineMat = lineObjects[i].material as THREE.LineBasicMaterial;
        const targetLineOpacity = (isHighlighted ? 0.95 : isMatch ? 0.65 : 0.12) * skillsEnergy;
        lineMat.opacity = THREE.MathUtils.lerp(lineMat.opacity, targetLineOpacity, damp);

        // Smooth node scale, emissive & opacity transition
        const mesh = skillMeshRefs.current[i];
        const mat = skillMatRefs.current[i];
        if (mesh && mat) {
          const targetScale = isHighlighted ? 1.62 : dimmed ? 0.65 : 1.06;
          const nextScale = THREE.MathUtils.lerp(mesh.scale.x, targetScale, damp);
          mesh.scale.setScalar(nextScale);
          mat.emissiveIntensity = THREE.MathUtils.lerp(
            mat.emissiveIntensity,
            (isHighlighted ? 1.15 : dimmed ? 0.08 : 0.52) * skillsEnergy,
            damp
          );
          mat.opacity = THREE.MathUtils.lerp(
            mat.opacity,
            (dimmed ? 0.25 : 0.96) * (0.65 + skillsEnergy * 0.35),
            damp
          );
        }

        // Travelling light pulse along matched clusters
        const pulse = pulseRefs.current[i];
        if (!pulse) continue;
        pulse.visible = isMatch && skillsEnergy > 0.35;
        if (!pulse.visible) continue;
        const t = (elapsed * 0.55 + i * 0.17) % 1;
        pulse.position.set(
          THREE.MathUtils.lerp(n.hubPos[0], n.pos[0], t),
          THREE.MathUtils.lerp(n.hubPos[1], n.pos[1], t),
          THREE.MathUtils.lerp(n.hubPos[2], n.pos[2], t)
        );
      }

      // Smoothly animate the 4 Domain Cluster Hubs
      for (let i = 0; i < hubs.length; i++) {
        const hub = hubs[i];
        const mesh = hubMeshRefs.current[i];
        const mat = hubMatRefs.current[i];
        if (!mesh || !mat) continue;

        const isHubActive = activeCategory === 'All' || activeCategory === hub;
        const targetScale = isHubActive ? 1.15 : 0.72;
        const curScale = THREE.MathUtils.lerp(mesh.scale.x, targetScale, damp);
        mesh.scale.setScalar(curScale);
        mesh.rotation.y += dt * (isHubActive ? 0.55 : 0.15);
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          (isHubActive ? 0.68 : 0.1) * skillsEnergy,
          damp
        );
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, isHubActive ? 0.95 : 0.28, damp);
      }
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={0.1} floatIntensity={0.18}>
      <group ref={groupRef}>
        {hubCrossLines.map((line, i) => (
          <primitive key={`hub-line-${i}`} object={line} />
        ))}
        {lineObjects.map((line, i) => (
          <primitive key={`skill-line-${i}`} object={line} />
        ))}

        {/* 4 Domain Cluster Hubs */}
        {hubs.map((hub, idx) => {
          const color = palette[HUB_ROLE[hub]];
          return (
            <mesh
              key={hub}
              ref={(el) => {
                hubMeshRefs.current[idx] = el;
              }}
              position={HUB_POSITIONS[hub]}
              scale={1.15}
            >
              <octahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial
                ref={(el) => {
                  hubMatRefs.current[idx] = el;
                }}
                color={color}
                emissive={color}
                emissiveIntensity={0.65}
                roughness={0.25}
                metalness={0.4}
                transparent
                opacity={0.95}
              />
            </mesh>
          );
        })}

        {/* 15 Verified Skill Nodes */}
        {skillNodes.map((n, idx) => {
          const color = palette[n.skill.roleZone];
          return (
            <mesh
              key={n.skill.name}
              ref={(el) => {
                skillMeshRefs.current[idx] = el;
              }}
              position={n.pos}
              scale={1.05}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSkill(n.skill.name);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverSkill(n.skill.name);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverSkill(null);
              }}
            >
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshStandardMaterial
                ref={(el) => {
                  skillMatRefs.current[idx] = el;
                }}
                color={color}
                emissive={color}
                emissiveIntensity={0.5}
                roughness={0.25}
                metalness={0.35}
                transparent
                opacity={0.96}
              />
            </mesh>
          );
        })}

        {/* Animated light pulses along connections */}
        {!reducedMotion &&
          skillNodes.map((n, i) => (
            <mesh
              key={`skill-pulse-${n.skill.name}`}
              ref={(el) => {
                pulseRefs.current[i] = el;
              }}
            >
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshBasicMaterial color={palette[n.skill.roleZone]} />
            </mesh>
          ))}
      </group>
    </Float>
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
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const activeSkill = hoveredSkill ?? selectedSkill;

  const filtered =
    activeCategory === 'All'
      ? SKILLS
      : SKILLS.filter((skill) => skill.category === activeCategory);

  const activeDetail = activeSkill
    ? SKILLS.find((s) => s.name === activeSkill) ?? null
    : null;

  const toggleSelectSkill = (name: string) => {
    setSelectedSkill((prev) => (prev === name ? null : name));
  };

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <SectionAmbient variant="cobalt" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="3D Connecting Skills Network"
          title="Verified Technical Stack"
          subtitle="JAVA • PYTHON • SQL • N8N • FLASK • TKINTER • CV • IOT"
          roleZone="cobalt"
        />

        {/* Category Filter Connected Pill Group */}
        <ScrollReveal yOffset={16}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter skills by category"
              className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-pill-track)] p-1 sm:rounded-full"
            >
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                const role = CATEGORY_ROLE[category];
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={isActive}
                    data-testid={`skill-filter-${category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors duration-200 active:scale-[0.96] ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-filter-pill"
                        transition={SPATIAL_SPRING}
                        className={`absolute inset-0 rounded-full border ${ROLE_CHIP_STYLE[role]}`}
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-[var(--text-secondary)]">
              HOVER NODE OR PILL TO ISOLATE CLUSTER
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08} yOffset={22}>
          <div className="grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6 lg:grid-cols-12">
          {/* Interactive 3D Connecting Skills Network (with mobile/reduced-motion fallback) */}
          <div className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3 lg:col-span-5">
            {isMobile || prefersReducedMotion ? (
              <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[var(--border-hairline-strong)] p-4 text-center">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-emerald)]" />
                  <span className="h-px w-6 bg-[var(--border-hairline-strong)]" />
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-cobalt)]" />
                  <span className="h-px w-6 bg-[var(--border-hairline-strong)]" />
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-violet)]" />
                  <span className="h-px w-6 bg-[var(--border-hairline-strong)]" />
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-amber)]" />
                </div>
                <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  4 DOMAIN HUBS • {SKILLS.length} VERIFIED SKILLS
                </p>
                <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                  Tap any skill pill to inspect details
                </p>
              </div>
            ) : (
              <div className="h-64 w-full sm:h-72">
                <SkillsWebGLBoundary
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--text-secondary)]">
                      4 DOMAIN HUBS • {SKILLS.length} VERIFIED SKILLS
                    </div>
                  }
                >
                  <Suspense
                    fallback={
                      <div className="flex h-full items-center justify-center font-mono text-xs text-[var(--text-secondary)]">
                        INITIALIZING 3D SKILL GRAPH...
                      </div>
                    }
                  >
                    <Canvas
                      dpr={[1, 1.5]}
                      camera={{ position: [0, 0, 4.4], fov: 44 }}
                      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                    >
                      <ambientLight intensity={isLight ? 0.95 : 0.6} />
                      <directionalLight position={[4, 5, 4]} intensity={1.1} />
                      <SkillsGraphScene
                        activeCategory={activeCategory}
                        activeSkill={activeSkill}
                        onHoverSkill={setHoveredSkill}
                        onSelectSkill={toggleSelectSkill}
                        reducedMotion={prefersReducedMotion}
                        isLight={isLight}
                      />
                    </Canvas>
                  </Suspense>
                </SkillsWebGLBoundary>
              </div>
            )}

            {/* Active-Skill Detail Strip */}
            <div
              data-testid="active-skill-strip"
              className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px]"
            >
              {activeDetail ? (
                <>
                  <span className="truncate font-semibold text-[var(--text-primary)]">
                    {activeDetail.name}
                  </span>
                  <span className="shrink-0 text-[var(--accent-cobalt)]">
                    {activeDetail.category.toUpperCase()} • {activeDetail.detail}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-[var(--text-primary)]">
                    CLUSTER: {activeCategory.toUpperCase()}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {filtered.length} CONNECTED NODES
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Filterable Color-Coded Semantic Skill Pills */}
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
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: isHighlighted ? 1.04 : 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
                    transition={SPATIAL_SPRING}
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

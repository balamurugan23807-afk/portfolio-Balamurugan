import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { useLivingCurrent } from '../context/LivingCurrentContext';

interface NeuralNodeDef {
  id: number;
  pos: [number, number, number];
  isEmerald: boolean;
  depthFactor: number;
  baseScale: number;
}

interface SynapseEdge {
  a: number;
  b: number;
  isEmerald: boolean;
}

function generateOrderedNodes(): NeuralNodeDef[] {
  const nodes: NeuralNodeDef[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const total = 20;

  for (let i = 0; i < total; i++) {
    const t = i / (total - 1);
    const y = (1 - t * 2) * 1.45;
    const angle = goldenAngle * i;
    const ringRadius = 2.35 + (i % 3) * 0.42;
    const x = Math.cos(angle) * ringRadius * 1.32;
    const z = Math.sin(angle) * ringRadius * 0.72 - 0.35;
    const depthFactor = THREE.MathUtils.clamp((z + 2.2) / 3.2, 0.35, 1.0);

    nodes.push({
      id: i,
      pos: [x, y, z],
      isEmerald: i % 2 === 0,
      depthFactor,
      baseScale: 0.72 + depthFactor * 0.52,
    });
  }
  return nodes;
}

interface NeuralSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number; inside: boolean }>;
  hoveredNode: number | null;
  onHoverNode: (id: number | null) => void;
  reducedMotion: boolean;
  isLight: boolean;
  introActivated: boolean;
  depthDim: boolean;
}

const NeuralScene: React.FC<NeuralSceneProps> = ({
  pointerRef,
  hoveredNode,
  onHoverNode,
  reducedMotion,
  isLight,
  introActivated,
  depthDim,
}) => {
  const { getStageActivation } = useLivingCurrent();
  const groupRef = useRef<THREE.Group>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nodeMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const haloMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const haloMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const velocityRef = useRef({ x: 0.04, y: 0.12 });

  const nodes = useMemo(() => generateOrderedNodes(), []);

  const emeraldColor = isLight ? '#059669' : '#10B981';
  const cyanColor = isLight ? '#0891B2' : '#22D3EE';
  const emeraldThree = useMemo(() => new THREE.Color(emeraldColor), [emeraldColor]);
  const cyanThree = useMemo(() => new THREE.Color(cyanColor), [cyanColor]);

  const edges = useMemo<SynapseEdge[]>(() => {
    const result: SynapseEdge[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].pos[0] - nodes[j].pos[0];
        const dy = nodes[i].pos[1] - nodes[j].pos[1];
        const dz = nodes[i].pos[2] - nodes[j].pos[2];
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 2.25) {
          result.push({
            a: i,
            b: j,
            isEmerald: nodes[i].isEmerald,
          });
        }
      }
    }
    return result;
  }, [nodes]);

  const connectedToHovered = useMemo(() => {
    const set = new Set<number>();
    if (hoveredNode === null) return set;
    set.add(hoveredNode);
    edges.forEach((e) => {
      if (e.a === hoveredNode) set.add(e.b);
      if (e.b === hoveredNode) set.add(e.a);
    });
    return set;
  }, [hoveredNode, edges]);

  const pulseEdges = useMemo(() => edges.slice(0, 14), [edges]);

  const edgeObjects = useMemo(() => {
    return edges.map((edge) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...nodes[edge.a].pos),
        new THREE.Vector3(...nodes[edge.b].pos),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: edge.isEmerald ? emeraldColor : cyanColor,
        transparent: true,
        opacity: 0.32,
      });
      return new THREE.Line(geo, mat);
    });
  }, [edges, nodes, emeraldColor, cyanColor]);

  useEffect(() => {
    return () => {
      edgeObjects.forEach((line) => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      });
    };
  }, [edgeObjects]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    if (!reducedMotion) {
      // Smooth Living Current presence weighting + calm depth fade during Thought in Depth
      const heroPresence = (0.42 + getStageActivation('top') * 0.58) * (depthDim ? 0.36 : 1);

      const targetVelY = pointerRef.current.inside
        ? 0.08 + pointerRef.current.x * 0.34
        : 0.1;
      const targetVelX = pointerRef.current.inside ? -pointerRef.current.y * 0.18 : 0.02;

      const damping = 1 - Math.exp(-3.4 * dt);
      velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, targetVelX, damping);
      velocityRef.current.y = THREE.MathUtils.lerp(velocityRef.current.y, targetVelY, damping);

      groupRef.current.rotation.y += velocityRef.current.y * dt;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        velocityRef.current.x * 0.26,
        damping
      );

      // Pull network subtly further in Z when Thought in Depth opens foreground/mid planes
      const targetZ = depthDim ? -0.55 : 0;
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, damping);

      const targetCamX = pointerRef.current.inside ? pointerRef.current.x * 0.35 : 0;
      const targetCamY = pointerRef.current.inside ? pointerRef.current.y * 0.22 : 0;
      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, damping);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, damping);
      state.camera.lookAt(0, 0, 0);

      edges.forEach((edge, idx) => {
        const mat = edgeObjects[idx].material as THREE.LineBasicMaterial;
        const isHoveredEdge =
          hoveredNode !== null && (edge.a === hoveredNode || edge.b === hoveredNode);

        mat.color.lerp(edge.isEmerald ? emeraldThree : cyanThree, damping);
        const targetOpacity =
          (isHoveredEdge
            ? 0.88
            : introActivated
              ? 0.54
              : hoveredNode !== null
                ? 0.14
                : isLight
                  ? 0.32
                  : 0.3) * heroPresence;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, damping * 1.4);
      });

      nodes.forEach((node, idx) => {
        const mat = nodeMatRefs.current[idx];
        const halo = haloMatRefs.current[idx];
        const nodeMesh = nodeMeshRefs.current[idx];
        const haloMesh = haloMeshRefs.current[idx];
        if (!mat || !nodeMesh || !haloMesh) return;

        const isActiveGroup =
          introActivated || hoveredNode === node.id || connectedToHovered.has(node.id);
        const isHov = hoveredNode === node.id;
        const targetEmissive =
          (isHov ? 0.95 : introActivated ? 0.78 : 0.32 + node.depthFactor * 0.26) * heroPresence;
        const targetOpacity = (0.52 + node.depthFactor * 0.45) * heroPresence;
        const targetScale =
          isHov
            ? node.baseScale * 1.42
            : isActiveGroup
              ? node.baseScale * 1.15
              : node.baseScale;

        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, damping);
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, damping);
        const curScale = THREE.MathUtils.lerp(nodeMesh.scale.x, targetScale, damping * 1.4);
        nodeMesh.scale.setScalar(curScale);
        haloMesh.scale.setScalar(curScale * (isHov ? 1.7 : 1.55));
        if (halo) {
          halo.opacity = THREE.MathUtils.lerp(
            halo.opacity,
            (isHov ? 0.26 : 0.11) * heroPresence,
            damping
          );
        }
      });

      // Calm idle ambient synapse pulses
      const elapsed = state.clock.elapsedTime;
      for (let i = 0; i < pulseEdges.length; i++) {
        const mesh = pulseRefs.current[i];
        if (!mesh) continue;
        mesh.visible = heroPresence > 0.22;
        if (!mesh.visible) continue;
        const edge = pulseEdges[i];
        const t = (elapsed * (0.28 + (i % 4) * 0.05) + i * 0.21) % 1;
        const pA = nodes[edge.a].pos;
        const pB = nodes[edge.b].pos;
        mesh.position.set(
          THREE.MathUtils.lerp(pA[0], pB[0], t),
          THREE.MathUtils.lerp(pA[1], pB[1], t),
          THREE.MathUtils.lerp(pA[2], pB[2], t)
        );
      }
    }
  });

  return (
    <group ref={groupRef}>
      {edgeObjects.map((line, idx) => (
        <primitive key={`nn-edge-${idx}`} object={line} />
      ))}

      {nodes.map((node, idx) => {
        const color = node.isEmerald ? emeraldColor : cyanColor;
        return (
          <group key={node.id} position={node.pos}>
            <mesh
              ref={(el) => {
                nodeMeshRefs.current[idx] = el;
              }}
              scale={node.baseScale}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHoverNode(node.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                onHoverNode(null);
              }}
            >
              <sphereGeometry args={[0.09, 14, 14]} />
              <meshStandardMaterial
                ref={(el) => {
                  nodeMatRefs.current[idx] = el;
                }}
                color={color}
                emissive={color}
                emissiveIntensity={0.45}
                roughness={0.25}
                metalness={0.35}
                transparent
                opacity={0.55 + node.depthFactor * 0.45}
              />
            </mesh>

            <mesh
              ref={(el) => {
                haloMeshRefs.current[idx] = el;
              }}
              scale={node.baseScale * 1.55}
            >
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshBasicMaterial
                ref={(el) => {
                  haloMatRefs.current[idx] = el;
                }}
                color={color}
                transparent
                opacity={0.12}
              />
            </mesh>
          </group>
        );
      })}

      {!reducedMotion &&
        pulseEdges.map((edge, idx) => (
          <mesh
            key={`nn-pulse-${edge.a}-${edge.b}`}
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshBasicMaterial color={edge.isEmerald ? emeraldColor : cyanColor} />
          </mesh>
        ))}
    </group>
  );
};

class WebGLErrorBoundary extends Component<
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

const StaticNeuralFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center opacity-40">
    <div className="h-64 w-64 rounded-full border border-dashed border-[var(--accent-emerald-border)]" />
  </div>
);

interface NeuralNetwork3DProps {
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
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  return (
    <WebGLErrorBoundary fallback={<StaticNeuralFallback />}>
      <Suspense fallback={<StaticNeuralFallback />}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 44 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={isLight ? 0.9 : 0.55} />
          <directionalLight position={[4, 5, 4]} intensity={1.1} />
          <pointLight
            position={[-3, 2, 3]}
            intensity={8}
            color={isLight ? '#059669' : '#10B981'}
          />
          <pointLight
            position={[3, -2, 3]}
            intensity={8}
            color={isLight ? '#0891B2' : '#22D3EE'}
          />
          <NeuralScene
            pointerRef={pointerRef}
            hoveredNode={hoveredNode}
            onHoverNode={setHoveredNode}
            reducedMotion={prefersReducedMotion}
            isLight={isLight}
            introActivated={activated}
            depthDim={depthDim}
          />
        </Canvas>
      </Suspense>
    </WebGLErrorBoundary>
  );
};

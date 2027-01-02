"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, PerformanceMonitor, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { RealityEntity, useRealityStore } from "../../lib/eldraven/store";

type RoomKey = "now" | "next" | "projects" | "memory" | "intelligence" | "agents" | "learning" | "effect" | "identity";
type RoomTheme = { core: string; aura: string; ring: string; stars: string; fog: string };
const roomThemes: Record<RoomKey, RoomTheme> = {
  now: { core: "#d4e1ff", aura: "#7669d9", ring: "#8fe7ed", stars: "#b7c9ff", fog: "#050711" },
  next: { core: "#c5fff3", aura: "#168e9b", ring: "#8fe7d7", stars: "#9dd9e7", fog: "#041014" },
  projects: { core: "#e3d4ff", aura: "#8159c9", ring: "#b4a0ff", stars: "#c8b9ff", fog: "#0b0717" },
  memory: { core: "#f1d8ff", aura: "#9955c9", ring: "#e0a7ff", stars: "#d6b7ff", fog: "#100719" },
  intelligence: { core: "#c8f5ff", aura: "#287da9", ring: "#80e7ff", stars: "#a7dfff", fog: "#04101a" },
  agents: { core: "#ffe6c9", aura: "#b66b32", ring: "#ffd08f", stars: "#e7c39e", fog: "#130b06" },
  learning: { core: "#d9ffe4", aura: "#398b68", ring: "#a6f2bd", stars: "#b8e8cf", fog: "#06120d" },
  effect: { core: "#ffe0e5", aura: "#a44e73", ring: "#ff9db7", stars: "#e8b8cc", fog: "#140710" },
  identity: { core: "#e2e5ff", aura: "#5b70b8", ring: "#b5c8ff", stars: "#c3d2ff", fog: "#070b18" },
};

function hashPosition(id: string): [number, number, number] {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  const a = ((hash >>> 0) % 10000) / 10000;
  const b = (((hash >>> 8) >>> 0) % 10000) / 10000;
  const radius = 1.4 + a * 2.8;
  return [Math.cos(a * Math.PI * 2) * radius, (b - 0.5) * 2.5, Math.sin(a * Math.PI * 2) * radius * 0.72];
}

function Starfield({ mobile, color }: { mobile: boolean; color: string }) {
  const ref = useRef<THREE.Points>(null);
  const count = mobile ? 4200 : 16000;
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 7 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const z = Math.random() * 2 - 1;
      const ring = Math.sqrt(1 - z * z);
      values[i * 3] = radius * ring * Math.cos(theta);
      values[i * 3 + 1] = radius * ring * Math.sin(theta);
      values[i * 3 + 2] = radius * z;
    }
    return values;
  }, [count]);
  return <points ref={ref} frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]}/></bufferGeometry>
    <pointsMaterial color={color} size={0.018} sizeAttenuation transparent opacity={0.72} depthWrite={false}/>
  </points>;
}

function EntityObject({ entity, index, reduced }: { entity: RealityEntity; index: number; reduced: boolean }) {
  const selected = useRealityStore(state => state.selectedId === entity.id);
  const activity = useRealityStore(state => state.activity);
  const [x, y, z] = hashPosition(entity.id || String(index));
  const size = 0.12 + Math.max(0, Math.min(1, entity.salience)) * 0.22;
  const color = entity.kind === "goal" ? "#83e8df" : entity.kind === "project" ? "#b9a0ff" : "#a4b7ff";
  return <Float speed={activity === "idle" ? 0 : reduced ? 0.4 : 1.15} rotationIntensity={activity === "idle" ? 0 : reduced ? 0.05 : 0.18} floatIntensity={activity === "idle" ? 0 : reduced ? 0.04 : 0.14}>
    <group position={[x, y, z]}>
      <mesh onClick={() => useRealityStore.getState().select(entity.id)}>
        <icosahedronGeometry args={[size * (selected ? 1.3 : 1), 2]}/>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={selected ? 2.1 : 0.85 + entity.salience * 0.5} metalness={0.55} roughness={0.22}/>
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 1.65, 0.006, 6, 48]}/>
        <meshBasicMaterial color={color} transparent opacity={selected ? 0.95 : 0.34}/>
      </mesh>
      {selected && <Sparkles count={14} scale={size * 5} size={2.2} speed={0.22} color={color}/>}
    </group>
  </Float>;
}

function PresenceCore({ theme }: { theme: RoomTheme }) {
  const mesh = useRef<THREE.Mesh>(null);
  const activity = useRealityStore(state => state.activity);
  useFrame((state, delta) => {
    if (!mesh.current) return;
    const breath = 1 + Math.sin(state.clock.elapsedTime * 0.52) * 0.018;
    mesh.current.scale.setScalar(breath);
    mesh.current.rotation.y += delta * (activity === "idle" ? 0.012 : 0.12);
    mesh.current.rotation.z += delta * (activity === "idle" ? 0.006 : 0.06);
  });
  return <group position={[0, 0, 0]}>
    <mesh ref={mesh}>
      <icosahedronGeometry args={[0.78, 5]}/>
      <meshPhysicalMaterial color={theme.core} emissive={theme.aura} emissiveIntensity={activity === "idle" ? 0.7 : 1.65} roughness={0.12} metalness={0.12} transmission={0.18} thickness={0.6} clearcoat={1}/>
    </mesh>
    <mesh>
      <sphereGeometry args={[1.02, 48, 48]}/>
      <meshBasicMaterial color={theme.aura} transparent opacity={0.055} side={THREE.BackSide}/>
    </mesh>
    <mesh rotation={[Math.PI / 2.2, 0.1, 0]}>
      <torusGeometry args={[1.38, 0.008, 8, 160]}/>
      <meshBasicMaterial color={theme.ring} transparent opacity={0.46}/>
    </mesh>
    <mesh rotation={[0.72, 0.18, 0.32]}>
      <torusGeometry args={[1.64, 0.004, 6, 160]}/>
      <meshBasicMaterial color={theme.core} transparent opacity={0.24}/>
    </mesh>
    <mesh rotation={[1.18, 0.42, -0.24]}>
      <torusGeometry args={[1.9, 0.003, 6, 160]}/>
      <meshBasicMaterial color={theme.aura} transparent opacity={0.2}/>
    </mesh>
    <Sparkles count={18} scale={[1.9, 1.9, 1.9]} size={1.4} speed={0.12} opacity={0.5} color={theme.ring}/>
    <pointLight color={theme.aura} intensity={activity === "idle" ? 14 : 25} distance={9}/>
  </group>;
}

function EdgeLink({ edge, entities }: { edge: { from_id: string; to_id: string; strength: number }; entities: RealityEntity[] }) {
  const from = entities.find(entity => entity.id === edge.from_id);
  const to = entities.find(entity => entity.id === edge.to_id);
  const line = useMemo(() => {
    if (!from || !to) return null;
    const a = new THREE.Vector3(...hashPosition(from.id));
    const b = new THREE.Vector3(...hashPosition(to.id));
    const geometry = new THREE.BufferGeometry().setFromPoints([a, b]);
    const material = new THREE.LineBasicMaterial({ color: "#8fe7ed", transparent: true, opacity: Math.max(0.16, Math.min(0.72, edge.strength)), depthWrite: false });
    return new THREE.Line(geometry, material);
  }, [from, to, edge.strength]);
  useEffect(() => () => { line?.geometry.dispose(); (line?.material as THREE.Material | undefined)?.dispose(); }, [line]);
  return line ? <primitive object={line} /> : null;
}

function FocusCamera({ entities }: { entities: RealityEntity[] }) {
  const selectedId = useRealityStore(state => state.selectedId);
  const { camera } = useThree();
  useFrame((_, delta) => {
    const selected = entities.find(entity => entity.id === selectedId);
    const point = selected ? new THREE.Vector3(...hashPosition(selected.id)) : new THREE.Vector3(0, 0, 0);
    const desired = selected ? new THREE.Vector3(point.x * 0.42, point.y * 0.42, 10 + point.z * 0.3) : new THREE.Vector3(0, 0, 10);
    camera.position.lerp(desired, 1 - Math.exp(-delta * 1.35));
    camera.lookAt(point);
  });
  return null;
}

function SceneContents({ mobile, reduced, theme, entities, edges }: { mobile: boolean; reduced: boolean; theme: RoomTheme; entities: RealityEntity[]; edges: { id: string; from_id: string; to_id: string; strength: number }[] }) {
  const { gl } = useThree();
  const setRenderer = useRealityStore(state => state.setRenderer);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current % 45 === 0) setRenderer(gl.info.render.calls);
  });
  return <>
    <color attach="background" args={[theme.fog]}/>
    <fog attach="fog" args={[theme.fog, 13, 36]}/>
    <ambientLight intensity={0.48}/>
    <directionalLight position={[3, 5, 4]} intensity={1.2} color="#c3d6ff"/>
    <Starfield mobile={mobile} color={theme.stars}/>
    <PresenceCore theme={theme}/>
    {edges.map(edge => <EdgeLink key={edge.id} edge={edge} entities={entities}/>)}
    {entities.map((entity, index) => <EntityObject key={entity.id} entity={entity} index={index} reduced={reduced}/>)}
    <Sparkles count={reduced ? (mobile ? 18 : 32) : (mobile ? 35 : 70)} scale={[12, 8, 12]} size={1.2} speed={reduced ? 0 : 0.08} opacity={0.28} color={theme.ring}/>
  </>;
}

export function EldravenWorld({ room = "now" }: { room?: RoomKey }) {
  const theme = roomThemes[room];
  const entities = useRealityStore(state => state.entities);
  const edges = useRealityStore(state => state.edges);
  const selectedId = useRealityStore(state => state.selectedId);
  const [mobile, setMobile] = useState(false);
  const tier = useRealityStore(state => state.rendererTier);
  const setTier = (next: "FULL" | "REDUCED" | "STATIC") => useRealityStore.getState().setRenderer(0, next);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setMobile(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => { useRealityStore.getState().setRenderer(0, tier); }, [tier]);
  const visibleEntities = useMemo(() => {
    const limit = mobile ? 32 : 72;
    const ranked = [...entities].sort((a, b) => b.salience - a.salience);
    const visible = ranked.slice(0, limit);
    const selected = entities.find(entity => entity.id === selectedId);
    if (selected && !visible.some(entity => entity.id === selected.id)) visible[visible.length - 1] = selected;
    return visible;
  }, [entities, mobile, selectedId]);
  const visibleIds = useMemo(() => new Set(visibleEntities.map(entity => entity.id)), [visibleEntities]);
  const visibleEdges = useMemo(() => edges.filter(edge => visibleIds.has(edge.from_id) && visibleIds.has(edge.to_id)).slice(0, mobile ? 24 : 60), [edges, mobile, visibleIds]);
  if (tier === "STATIC") return <div className="world-static" aria-label="Interactive reality view">
    <div className="static-core"/>{entities.map((entity, index) => <button key={entity.id} className="static-entity" style={{ left: `${50 + Math.sin(index * 2.4) * (18 + index * 1.5)}%`, top: `${50 + Math.cos(index * 2.1) * (13 + index * 1.2)}%` }} onClick={() => useRealityStore.getState().select(entity.id)}>{entity.label}</button>)}
  </div>;
  return <div className="eldraven-world">
    <Canvas dpr={mobile || tier !== "FULL" ? [1, 1] : [1, 1.5]} camera={{ position: [0, 0, 10], fov: 47 }} gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }} onCreated={({ gl }) => useRealityStore.getState().setRenderer(gl.info.render.calls, tier)} fallback={<div className="world-static"><div className="static-core"/></div>}>
      <Suspense fallback={null}>
        <PerformanceMonitor flipflops={3} onDecline={() => setTier("REDUCED")} onIncline={() => setTier("FULL")} onFallback={() => setTier("STATIC")}/>
        <SceneContents mobile={mobile} reduced={tier !== "FULL"} theme={theme} entities={visibleEntities} edges={visibleEdges}/>
      </Suspense>
    </Canvas>
    <div className="world-vignette" aria-hidden="true"/>
  </div>;
}

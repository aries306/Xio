"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, PerformanceMonitor, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { RealityEntity, useRealityStore } from "../../lib/eldraven/store";

function hashPosition(id: string): [number, number, number] {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  const a = ((hash >>> 0) % 10000) / 10000;
  const b = (((hash >>> 8) >>> 0) % 10000) / 10000;
  const radius = 1.4 + a * 2.8;
  return [Math.cos(a * Math.PI * 2) * radius, (b - 0.5) * 2.5, Math.sin(a * Math.PI * 2) * radius * 0.72];
}

function Starfield({ mobile }: { mobile: boolean }) {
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
    <pointsMaterial color="#b7c9ff" size={0.018} sizeAttenuation transparent opacity={0.72} depthWrite={false}/>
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

function PresenceCore() {
  const mesh = useRef<THREE.Mesh>(null);
  const activity = useRealityStore(state => state.activity);
  useFrame((_, delta) => {
    if (!mesh.current || activity === "idle") return;
    mesh.current.rotation.y += delta * 0.12;
    mesh.current.rotation.z += delta * 0.06;
  });
  return <group position={[0, 0, 0]}>
    <mesh ref={mesh}>
      <icosahedronGeometry args={[0.78, 5]}/>
      <meshPhysicalMaterial color="#c7d4ff" emissive="#7669d9" emissiveIntensity={activity === "idle" ? 0.7 : 1.65} roughness={0.12} metalness={0.12} transmission={0.18} thickness={0.6} clearcoat={1}/>
    </mesh>
    <mesh>
      <sphereGeometry args={[1.02, 48, 48]}/>
      <meshBasicMaterial color="#8d82ff" transparent opacity={0.055} side={THREE.BackSide}/>
    </mesh>
    <mesh rotation={[Math.PI / 2.2, 0.1, 0]}>
      <torusGeometry args={[1.38, 0.008, 8, 160]}/>
      <meshBasicMaterial color="#8fe7ed" transparent opacity={0.46}/>
    </mesh>
    <pointLight color="#9b8cff" intensity={activity === "idle" ? 14 : 25} distance={9}/>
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

function SceneContents({ mobile, reduced, entities, edges }: { mobile: boolean; reduced: boolean; entities: RealityEntity[]; edges: { id: string; from_id: string; to_id: string; strength: number }[] }) {
  const { gl } = useThree();
  const setRenderer = useRealityStore(state => state.setRenderer);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current % 45 === 0) setRenderer(gl.info.render.calls);
  });
  return <>
    <color attach="background" args={["#050711"]}/>
    <fog attach="fog" args={["#050711", 13, 36]}/>
    <ambientLight intensity={0.48}/>
    <directionalLight position={[3, 5, 4]} intensity={1.2} color="#c3d6ff"/>
    <Starfield mobile={mobile}/>
    <PresenceCore/>
    {edges.map(edge => <EdgeLink key={edge.id} edge={edge} entities={entities}/>)}
    {entities.map((entity, index) => <EntityObject key={entity.id} entity={entity} index={index} reduced={reduced}/>)}
    <Sparkles count={reduced ? (mobile ? 18 : 32) : (mobile ? 35 : 70)} scale={[12, 8, 12]} size={1.2} speed={reduced ? 0 : 0.08} opacity={0.28} color="#7f8cff"/>
  </>;
}

export function EldravenWorld() {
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
        <SceneContents mobile={mobile} reduced={tier !== "FULL"} entities={visibleEntities} edges={visibleEdges}/>
      </Suspense>
    </Canvas>
    <div className="world-vignette" aria-hidden="true"/>
  </div>;
}

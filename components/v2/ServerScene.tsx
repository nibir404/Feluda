"use client";
import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Interactive GPU server (Feluda 1.0 hero).
 * Idle: LEDs blink, packets travel node → chip. Hover a GPU: it lifts out and
 * reports its load. "Run a case": cores light wave by wave.
 */
const LAV = new THREE.Color("#B0B3FC");
const EDGE = "#4a4c42";

function Edges({ w, h, d, color = EDGE }: { w: number; h: number; d: number; color?: string }) {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), [w, h, d]);
  return <lineSegments geometry={geo}><lineBasicMaterial color={color} /></lineSegments>;
}

function Gpu({ i, pos, hot, wave, onHover }: { i: number; pos: [number, number, number]; hot: boolean; wave: number; onHover: (i: number | null) => void }) {
  const g = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((st, dt) => {
    if (!g.current || !mat.current) return;
    const lift = hot ? 0.9 : 0;
    g.current.position.y += (pos[1] + lift - g.current.position.y) * Math.min(1, dt * 8);
    const t = st.clock.elapsedTime;
    const lit = wave >= 0 ? Math.max(0, 1 - Math.abs(wave - i * 0.35) * 1.4) : 0;
    const idle = 0.25 + 0.15 * Math.sin(t * 2 + i * 0.7);
    mat.current.emissiveIntensity = THREE.MathUtils.lerp(mat.current.emissiveIntensity, hot ? 1.4 : idle + lit * 1.6, Math.min(1, dt * 6));
  });
  return (
    <group ref={g} position={pos}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(i); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}>
      <mesh>
        <boxGeometry args={[0.9, 0.7, 1.5]} />
        <meshStandardMaterial ref={mat} color="#c9cbff" emissive={LAV} emissiveIntensity={0.3} roughness={0.35} metalness={0.2} transparent opacity={0.92} />
      </mesh>
      <Edges w={0.9} h={0.7} d={1.5} color="#8f92e6" />
      {/* heat-sink fins */}
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.38, 0]}><boxGeometry args={[0.04, 0.06, 1.4]} /><meshStandardMaterial color="#e3e4ff" emissive={LAV} emissiveIntensity={0.2} /></mesh>
      ))}
    </group>
  );
}

function Packets() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = 18;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    for (let k = 0; k < n; k++) {
      const p = (clock.elapsedTime * 0.35 + k / n) % 1;
      dummy.position.set(-5.2 + p * 7.6, 0.25, ((k % 4) - 1.5) * 1.1);
      dummy.scale.setScalar(0.06 + 0.04 * Math.sin(p * Math.PI));
      dummy.updateMatrix();
      ref.current.setMatrixAt(k, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, n]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color={LAV} /></instancedMesh>;
}

function Leds() {
  const refs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, k) => { if (m) m.opacity = (Math.floor(clock.elapsedTime * 4) + k) % 6 === 0 ? 1 : 0.25; });
  });
  return (
    <group position={[-5.6, -0.1, 0]}>
      {Array.from({ length: 6 }).map((_, k) => (
        <mesh key={k} position={[0, 0, (k - 2.5) * 0.45]}><boxGeometry args={[0.05, 0.08, 0.2]} />
          <meshBasicMaterial ref={(m) => { refs.current[k] = m; }} color={k % 3 === 0 ? "#94C7A0" : "#B0B3FC"} transparent />
        </mesh>
      ))}
    </group>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!g.current) return;
    g.current.rotation.y += (-0.6 + pointer.x * 0.25 - g.current.rotation.y) * Math.min(1, dt * 3);
    g.current.rotation.x += (0.18 - pointer.y * 0.08 - g.current.rotation.x) * Math.min(1, dt * 3);
  });
  return <group ref={g}>{children}</group>;
}

export default function ServerScene({ onState }: { onState?: (s: { gpu: number | null; running: boolean }) => void }) {
  const [hot, setHot] = useState<number | null>(null);
  const [wave, setWave] = useState(-1);
  const waveRef = useRef(-1);
  const gpus = useMemo(() => Array.from({ length: 8 }, (_, i) => [((i % 4) - 1.5) * 1.15 + 0.8, 0.1, i < 4 ? -0.95 : 0.95] as [number, number, number]), []);

  const run = () => {
    if (waveRef.current >= 0) return;
    const start = performance.now();
    onState?.({ gpu: hot, running: true });
    const step = () => {
      const w = (performance.now() - start) / 1000 * 1.6;
      waveRef.current = w; setWave(w);
      if (w < 4.2) requestAnimationFrame(step); else { waveRef.current = -1; setWave(-1); onState?.({ gpu: hot, running: false }); }
    };
    requestAnimationFrame(step);
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Canvas camera={{ position: [0, 7, 11], fov: 34 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)} aria-label="Interactive GPU server. Hover an accelerator to inspect it.">
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 8, 6]} intensity={1.1} />
        <pointLight position={[0, 3, 0]} color="#B0B3FC" intensity={8} distance={10} />
        <Rig>
          {/* chassis */}
          <mesh position={[0, -0.35, 0]}><boxGeometry args={[11.6, 0.3, 4.6]} /><meshStandardMaterial color="#1c1d1a" roughness={0.8} /></mesh>
          <Edges w={11.6} h={1.6} d={4.6} />
          <group position={[0, 0.3, 0]}><Edges w={11.6} h={0.02} d={4.6} color="#34362e" /></group>
          {/* CPU / board */}
          {[-3.2, -4.4].map((x) => (
            <group key={x} position={[x, -0.05, 0]}><mesh><boxGeometry args={[0.9, 0.3, 0.9]} /><meshStandardMaterial color="#242620" /></mesh><Edges w={0.9} h={0.3} d={0.9} /></group>
          ))}
          {gpus.map((p, i) => (
            <Gpu key={i} i={i} pos={p} hot={hot === i} wave={wave} onHover={(g) => { setHot(g); onState?.({ gpu: g, running: wave >= 0 }); }} />
          ))}
          <Packets />
          <Leds />
        </Rig>
      </Canvas>
      <button type="button" onClick={run} className="run-case" disabled={wave >= 0}>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M7 4v16l13-8z" fill="#242449" /></svg>
        {wave >= 0 ? "Running case…" : "Run a case"}
      </button>
    </div>
  );
}

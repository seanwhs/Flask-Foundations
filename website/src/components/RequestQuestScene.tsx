// The 3D scene: five gates along a corridor, one per lifecycle stage.
// Loaded lazily from Game3DPage; kept dependency-light (no HDRI fetch,
// no troika text — labels use drei's DOM overlay so no remote font loads).
// MIT License.
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";

interface Gate {
  id: number;
  x: number;
  label: string;
  color: string;
}

const GATES: Gate[] = [
  { id: 1, x: -8, label: "1 · Request", color: "#5b6b7d" },
  { id: 2, x: -4, label: "2 · Router", color: "#c49b72" },
  { id: 3, x: 0, label: "3 · View", color: "#529286" },
  { id: 4, x: 4, label: "4 · Template", color: "#44607c" },
  { id: 5, x: 8, label: "5 · Response", color: "#1f7a3d" },
];

function GateMesh({ gate, active, onSelect }: { gate: Gate; active: boolean; onSelect: (id: number) => void }) {
  const group = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const scale = active ? 1.35 : hovered ? 1.15 : 1;

  useFrame((_, delta) => {
    if (!group.current) return;
    const target = active ? 1.35 : hovered ? 1.12 : 1;
    const cur = group.current.scale.x;
    const next = cur + (target - cur) * Math.min(delta * 8, 1);
    group.current.scale.setScalar(next);
    group.current.rotation.y += delta * 0.3;
  });

  return (
    <group position={[gate.x, 1.1, 0]}>
      <group ref={group} scale={scale}>
        <mesh
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelect(gate.id);
          }}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <torusGeometry args={[0.85, 0.22, 24, 48]} />
          <meshStandardMaterial color={gate.color} metalness={0.25} roughness={0.4} />
        </mesh>
        <mesh position={[0, -1.15, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 1.4, 12]} />
          <meshStandardMaterial color="#dbe2ea" />
        </mesh>
      </group>
      <Html center distanceFactor={10} position={[0, 1.6, 0]}>
        <button
          onClick={() => onSelect(gate.id)}
          style={{
            background: active ? "#529286" : "rgba(255,255,255,0.12)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.25)",
            borderRadius: 8,
            padding: "4px 10px",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {gate.label}
        </button>
      </Html>
    </group>
  );
}

export default function RequestQuestScene({ active, onSelect }: { active: number; onSelect: (id: number) => void }) {
  return (
    <group>
      {/* Corridor floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 8]} />
        <meshStandardMaterial color="#0f2a3d" />
      </mesh>
      {/* Path strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[20, 1.2]} />
        <meshStandardMaterial color="#16354d" />
      </mesh>
      {GATES.map((gate) => (
        <GateMesh key={gate.id} gate={gate} active={gate.id === active} onSelect={onSelect} />
      ))}
    </group>
  );
}

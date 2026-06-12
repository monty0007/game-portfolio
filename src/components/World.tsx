import { useGLTF } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Glb } from "./Glb";

// ── world dressing: beach + endless ocean (east) and villages/forests (CC0) ──

const N = (n: string) => `/models/nature/${n}.glb`;
const S = (n: string) => `/models/suburban/${n}.glb`;

const PALMS = ["tree_palm", "tree_palmBend", "tree_palmDetailedTall", "tree_palmTall", "tree_palmDetailedShort"];
const HOUSE_TYPES = ["a", "b", "c", "d", "e", "f", "g", "h"];

PALMS.forEach((p) => useGLTF.preload(N(p)));
["rock_largeA", "rock_largeB", "rock_smallA", "rock_smallB", "grass_large", "tree_default", "tree_detailed", "tree_oak", "tree_fat", "tree_pineTallA", "tree_pineTallB", "tree_pineRoundA", "tree_pineRoundB"].forEach((p) => useGLTF.preload(N(p)));
HOUSE_TYPES.forEach((t) => useGLTF.preload(S(`building-type-${t}`)));
["tree-large", "fence-low", "driveway-short"].forEach((p) => useGLTF.preload(S(p)));

// deterministic pseudo-random
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A tree/palm with a thin trunk collider so the car can't drive through it */
function Tree({ model, x, z, scale, rot = 0 }: { model: string; x: number; z: number; scale: number; rot?: number }) {
  return (
    <>
      <Glb url={N(model)} position={[x, 0, z]} rotationY={rot} scale={scale} />
      <RigidBody type="fixed">
        <CuboidCollider args={[0.22, 2.2, 0.22]} position={[x, 2.2, z]} />
      </RigidBody>
    </>
  );
}

/** Suburban house with a tree, on a fixed cuboid collider */
function House({ type, x, z, rot = 0 }: { type: string; x: number; z: number; rot?: number }) {
  return (
    <>
      <Glb url={S(`building-type-${type}`)} position={[x, 0, z]} rotationY={rot} scale={6} collider="cuboid" />
      <Glb url={S("tree-large")} position={[x + 6.4, 0, z + 1.5]} scale={6} />
    </>
  );
}

// ── beach (east, x 94..136) ──────────────────────────────────────
function Beach() {
  const palms: React.ReactNode[] = [];
  for (let i = 0; i < 20; i++) {
    const z = -86 + i * 13 + rnd(i) * 6;
    const x = 99 + rnd(i + 50) * 22;
    palms.push(
      <Tree
        key={i}
        model={PALMS[i % PALMS.length]}
        x={x}
        z={z}
        scale={5 + rnd(i + 100) * 2.5}
        rot={rnd(i + 150) * Math.PI * 2}
      />,
    );
  }
  const rocks: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const z = -70 + i * 26 + rnd(i + 200) * 10;
    const x = 124 + rnd(i + 250) * 8;
    rocks.push(
      <Glb
        key={i}
        url={N(i % 3 === 0 ? "rock_largeA" : i % 3 === 1 ? "rock_largeB" : "rock_smallA")}
        position={[x, 0, z]}
        rotationY={rnd(i + 300) * Math.PI * 2}
        scale={2.5 + rnd(i + 350) * 2}
        collider="hull"
      />,
    );
  }
  const tufts: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    tufts.push(
      <Glb
        key={i}
        url={N("grass_large")}
        position={[96 + rnd(i + 400) * 14, 0, -80 + i * 18 + rnd(i + 450) * 8]}
        rotationY={rnd(i + 500) * Math.PI * 2}
        scale={3}
        shadow={false}
      />,
    );
  }
  return (
    <>
      {/* sand strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[115, -0.015, 40]} receiveShadow>
        <planeGeometry args={[42, 800]} />
        <meshStandardMaterial color="#eed9a4" roughness={1} />
      </mesh>
      {/* shallow water band along the shore */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[141, -0.25, 40]}>
        <planeGeometry args={[14, 800]} />
        <meshStandardMaterial color="#8fdbe8" roughness={0.35} transparent opacity={0.9} />
      </mesh>
      {/* foam line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[134.6, -0.1, 40]}>
        <planeGeometry args={[1.6, 800]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} transparent opacity={0.75} />
      </mesh>
      {palms}
      {rocks}
      {tufts}
    </>
  );
}

// ── endless ocean ────────────────────────────────────────────────
function Ocean() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[116, -0.45, 40]}>
      <planeGeometry args={[4000, 4000]} />
      <meshStandardMaterial color="#3aa7d9" roughness={0.25} metalness={0.05} />
    </mesh>
  );
}

// ── villages ─────────────────────────────────────────────────────
// [x, z, rotY, houseType]
const HOUSES: [number, number, number, string][] = [
  // northwest village (between playground and race track)
  [-74, 40, 0, "a"], [-63, 40, 0, "b"], [-52, 42, 0, "c"],
  [-74, 56, Math.PI, "d"], [-62, 57, Math.PI, "e"], [-50, 56, Math.PI, "f"],
  // southeast village
  [48, -42, Math.PI / 2, "g"], [48, -55, Math.PI / 2, "h"], [48, -68, Math.PI / 2, "a"],
  [63, -42, 0, "b"], [76, -42, 0, "c"], [70, -62, Math.PI, "d"],
  // hamlet flanking the contact plaza fountain
  [-46, -72, Math.PI / 2, "e"], [-46, -88, Math.PI / 2, "f"],
  [-4, -72, -Math.PI / 2, "g"], [-4, -88, -Math.PI / 2, "h"],
];

// scattered forest fill — [x, z, model, scale]
const TREES: [number, number, string, number][] = [
  // south band
  [-86, -52, "tree_oak", 6], [-70, -60, "tree_pineTallA", 6.5], [-62, -48, "tree_default", 5.5],
  [-78, -84, "tree_pineTallB", 7], [-64, -92, "tree_detailed", 6], [16, -52, "tree_oak", 6.5],
  [26, -64, "tree_pineRoundA", 6], [10, -76, "tree_fat", 5.5], [24, -86, "tree_pineTallA", 7],
  [-20, -56, "tree_default", 5.5], [-34, -64, "tree_pineRoundB", 6],
  // west band
  [-94, -16, "tree_pineTallA", 7], [-92, 2, "tree_oak", 6], [-95, 28, "tree_detailed", 6.5],
  [-90, 48, "tree_pineTallB", 7], [-88, -34, "tree_pineRoundA", 6],
  // north flanks of the race connector road
  [-22, 52, "tree_oak", 6], [-30, 60, "tree_pineTallA", 6.5], [8, 52, "tree_default", 5.5],
  [-18, 64, "tree_pineRoundB", 6],
  // east, between city and beach
  [88, -10, "tree_oak", 6], [90, 36, "tree_pineRoundA", 6], [86, 48, "tree_detailed", 6],
  [88, -28, "tree_fat", 5.5],
  // northeast, beside the race track
  [62, 58, "tree_pineTallA", 7], [76, 64, "tree_pineTallB", 7], [88, 76, "tree_oak", 6],
];

export function World() {
  return (
    <>
      <Ocean />
      <Beach />
      {HOUSES.map(([x, z, rot, t], i) => (
        <House key={i} x={x} z={z} rot={rot} type={t} />
      ))}
      {TREES.map(([x, z, m, s], i) => (
        <Tree key={i} x={x} z={z} model={m} scale={s} rot={rnd(i + 600) * Math.PI * 2} />
      ))}
    </>
  );
}

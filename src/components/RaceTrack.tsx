import { useGLTF } from "@react-three/drei";
import { RACE_CELLS, RACE_ITEMS } from "../layouts";
import { Glb } from "./Glb";

// ── Kenney Starter Kit Racing circuit, reproduced exactly (CC0) ──
// Godot GridMap: cell_size 9.99, gridmap scale 0.75 → 7.4925 m tiles
const RTILE = 9.99 * 0.75;
const SCALE = 0.75;
// offset chosen so the circuit sits due north of the city
const OFF = { x: 18.7, z: 120 };

const M = (n: string) => `/models/racing/${n}.glb`;
const USED = ["decoration-empty", "decoration-forest", "decoration-tents", "track-corner", "track-finish", "track-straight"];
USED.forEach((k) => useGLTF.preload(M(k)));

// layout tweaks so you can drive in from the city:
// - clear a grass corridor through the forest from the south (column x=-4)
// - remove one straight piece -> open pit-lane gap in the circuit's west wall
const CLEARED = new Set([
  "-3,-2", // pit-lane gap: swap the straight for grass -> drive-in entrance
]);
// corridor cells fully removed: the city's connector road runs through here
const REMOVED = new Set([
  "-4,-9", "-4,-8", "-4,-7", "-4,-6", "-4,-5", "-4,-4", "-4,-3", "-4,-2",
]);

const cellWorld = (c: number, off: number) => (c + 0.5) * RTILE + off;

export function RaceTrack() {
  return (
    <>
      {RACE_CELLS.map(([cx, cz, s, q], i) => {
        const key = `${cx},${cz}`;
        if (REMOVED.has(key)) return null;
        const kind = CLEARED.has(key) ? "decoration-empty" : RACE_ITEMS[s];
        if (kind === "track-ramp") return null; // not shipped in the kit models
        const isTrack = kind.startsWith("track");
        return (
          <Glb
            key={i}
            url={M(kind)}
            position={[cellWorld(cx, OFF.x), 0, cellWorld(cz, OFF.z)]}
            rotationY={q * (Math.PI / 2)}
            scale={SCALE}
            collider={isTrack ? "trimesh" : undefined}
            shadow={isTrack || kind !== "decoration-empty"}
          />
        );
      })}

      {/* parked vehicles, exact positions from the kit's main scene */}
      <Glb url={M("vehicle-truck-green")} position={[-3.51 + OFF.x, 0, 12.7 + OFF.z]} rotationY={1.71} collider="cuboid" />
      <Glb url={M("vehicle-truck-purple")} position={[-23.78 + OFF.x, 0, -13.56 + OFF.z]} collider="cuboid" />
      <Glb url={M("vehicle-truck-red")} position={[-1.36 + OFF.x, 0, -23.8 + OFF.z]} rotationY={2.72} collider="cuboid" />
    </>
  );
}

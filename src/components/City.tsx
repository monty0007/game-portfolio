import { useGLTF } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { CITY_CELLS, CITY_STRUCTURES } from "../layouts";
import { Glb } from "./Glb";

// ── Kenney City Builder sample map, reproduced exactly (CC0) ──
// Tiles are 1x1 raw, scaled to 8 m, all placed at y=0 like the kit intends:
// streets are RECESSED (asphalt at y=0, flush with the physics ground) and
// every other tile is a raised plot (slab top at 0.48) the car bumps against.
export const TILE = 8;
const OFF = { x: -1, z: -1 }; // city map mid-cell (1,1) lands at world origin

const M = (n: string) => `/models/city/${n}.glb`;
CITY_STRUCTURES.forEach((k) => useGLTF.preload(M(k)));

const PLOT_H = 0.06 * TILE; // raised plot slab height (0.48)
const ROAD_H = 0.025 * TILE; // asphalt drive surface height (0.20)

// extra cells beyond the sample map
// [cellX, cellZ, structureIndex, quarterTurnsY]
const EXTRA_CELLS: [number, number, number, number][] = [
  // east: extend the main road to the projects plaza
  [10, 3, 0, 1], [11, 3, 1, 1],
  // west: extend the main road to the playground
  [-8, 3, 0, 1], [-9, 3, 1, 1],
  // contact: extend the south road (cell (-2,-5)) toward the fountain plaza
  [-2, -6, 0, 2], [-2, -7, 1, 2],
  // fountain centrepiece of the contact plaza (world -24, -80)
  [-2, -9, 6, 1],
  // north: connector road from the city up to the race-track corridor
  [0, 7, 3, 0], // T-split replaces the straight at world (-8, 48)
  [0, 8, 1, 0], [0, 9, 0, 0], [0, 10, 1, 0], [0, 11, 0, 0], [0, 12, 1, 0], [0, 13, 0, 0],
];

const ALL_CELLS = [
  ...CITY_CELLS.filter(([x, z]) => !(x === 0 && z === 7)),
  ...EXTRA_CELLS,
];

export function City() {
  return (
    <>
      {ALL_CELLS.map(([cx, cz, s, q], i) => {
        const kind = CITY_STRUCTURES[s];
        const isRoad = kind.startsWith("road");
        const isBuilding = kind.startsWith("building");
        const isFountain = kind === "pavement-fountain";
        const wx = (cx + OFF.x) * TILE;
        const wz = (cz + OFF.z) * TILE;
        return (
          <group key={i}>
            <Glb
              url={M(kind)}
              position={[wx, 0, wz]}
              rotationY={q * (Math.PI / 2)}
              scale={TILE}
              collider={isBuilding || isFountain ? "trimesh" : undefined}
              shadow={!isRoad}
            />
            {/* solid flat road surface at the asphalt height so the chassis
                can't tunnel a thin trimesh and sink into the road */}
            {isRoad && (
              <RigidBody type="fixed" friction={1.1}>
                <CuboidCollider args={[TILE / 2, 0.5 + ROAD_H / 2, TILE / 2]} position={[wx, ROAD_H / 2 - 0.5, wz]} />
              </RigidBody>
            )}
            {/* raised plot slab collider for non-road, non-building tiles */}
            {!isRoad && !isBuilding && !isFountain && (
              <RigidBody type="fixed">
                <CuboidCollider args={[TILE / 2, PLOT_H / 2, TILE / 2]} position={[wx, PLOT_H / 2, wz]} />
              </RigidBody>
            )}
          </group>
        );
      })}
    </>
  );
}

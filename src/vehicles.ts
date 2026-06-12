// ── Kenney Starter Kit Racing vehicles (CC0) ──
// Physics specs are derived from each GLB's wheel node transforms.

export type WheelNode = {
  /** node name inside the GLB */
  name: string;
  /** visual x/z in chassis space (scaled) */
  x: number;
  z: number;
  /** which raycast wheel index drives this visual (0/1 front, 2/3 rear) */
  ref: number;
  steer?: boolean;
};

export type VehicleSpec = {
  id: string;
  name: string;
  file: string;
  /** swatch color for the picker UI */
  color: string;
  scale: number;
  /** raycast wheel half-track + axle z positions (chassis space) */
  wheelX: number;
  frontZ: number;
  backZ: number;
  radius: number;
  /** y-offset of the GLB body group inside the rigid body */
  bodyY: number;
  chassis: { hw: number; hh: number; hl: number; y: number };
  engine: number;
  wheelNodes: WheelNode[];
};

function truck(id: string, name: string, color: string): VehicleSpec {
  const s = 1.1;
  const wx = 0.55 * s;
  const fz = 0.857 * s;
  const bz = -0.657 * s;
  return {
    id,
    name,
    file: `/models/racing/vehicle-truck-${id}.glb`,
    color,
    scale: s,
    wheelX: wx,
    frontZ: fz,
    backZ: bz,
    radius: 0.3 * s,
    bodyY: -0.74,
    chassis: { hw: 0.75 * s, hh: 0.4, hl: 1.4 * s, y: 0.45 },
    engine: 24,
    wheelNodes: [
      { name: "wheel-front-left", x: wx, z: fz, ref: 1, steer: true },
      { name: "wheel-front-right", x: -wx, z: fz, ref: 0, steer: true },
      { name: "wheel-back-left", x: wx, z: bz, ref: 3 },
      { name: "wheel-back-right", x: -wx, z: bz, ref: 2 },
    ],
  };
}

export const VEHICLES: VehicleSpec[] = [
  truck("red", "Red Truck", "#d64545"),
  truck("yellow", "Yellow Truck", "#e8b54a"),
  truck("green", "Green Truck", "#6dbf4b"),
  truck("purple", "Purple Truck", "#9b59c9"),
  {
    id: "motorcycle",
    name: "Motorcycle",
    file: "/models/racing/vehicle-motorcycle.glb",
    color: "#5a6273",
    scale: 1.2,
    wheelX: 0.38,
    frontZ: 0.857 * 1.2,
    backZ: -0.657 * 1.2,
    radius: 0.36,
    bodyY: -0.77,
    chassis: { hw: 0.42, hh: 0.4, hl: 1.5, y: 0.4 },
    engine: 19,
    wheelNodes: [
      { name: "wheel-front", x: 0, z: 0.857 * 1.2, ref: 0, steer: true },
      { name: "wheel-back", x: 0, z: -0.657 * 1.2, ref: 2 },
    ],
  },
];

export const DEFAULT_VEHICLE = VEHICLES[0].id;

export function getVehicle(id: string): VehicleSpec {
  return VEHICLES.find((v) => v.id === id) ?? VEHICLES[0];
}

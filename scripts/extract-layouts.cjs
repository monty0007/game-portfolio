// Parses Kenney kit layouts into src/layouts.ts
// - City: Godot binary resource (sample map/map.res) — DataStructure subresources
// - Race: Godot GridMap cells in scenes/main.tscn
const fs = require("fs");

// ── city ──
const CITY_STRUCTURES = [
  "road-straight", // 0
  "road-straight-lightposts", // 1
  "road-corner", // 2
  "road-split", // 3
  "road-intersection", // 4
  "pavement", // 5
  "pavement-fountain", // 6
  "building-small-a", // 7
  "building-small-b", // 8
  "building-small-c", // 9
  "building-small-d", // 10
  "building-garage", // 11
  "grass", // 12
  "grass-trees", // 13
  "grass-trees-tall", // 14
];

const buf = fs.readFileSync("/tmp/kenney/Starter-Kit-City-Builder/sample map/map.res");
// Find every sub-resource body: "Resource\0" type string then prop list.
// Props: u32 nameIdx, u32 variantType, payload.
// nameIdx: 2=script 3=position 4=orientation 5=structure
// types: 24=OBJECT (2 extra u32), 45=VECTOR2I (2 i32), 3=INT (1 i32)
const cityCells = [];
const marker = Buffer.from("Resource\0");
let off = 0;
while (true) {
  const idx = buf.indexOf(marker, off);
  if (idx === -1) break;
  off = idx + marker.length;
  // length-prefixed string: 4 bytes before "Resource"
  const strLen = buf.readUInt32LE(idx - 4);
  if (strLen !== 9) continue;
  let p = off;
  const propCount = buf.readUInt32LE(p);
  p += 4;
  if (propCount < 1 || propCount > 8) continue;
  const entry = { x: null, z: null, orientation: 0, structure: 0 };
  let valid = true;
  for (let i = 0; i < propCount && valid; i++) {
    const nameIdx = buf.readUInt32LE(p); p += 4;
    const type = buf.readUInt32LE(p); p += 4;
    if (type === 24) {
      p += 8; // object kind + index
    } else if (type === 45) {
      const x = buf.readInt32LE(p); p += 4;
      const y = buf.readInt32LE(p); p += 4;
      if (nameIdx === 3) { entry.x = x; entry.z = y; }
    } else if (type === 3) {
      const v = buf.readInt32LE(p); p += 4;
      if (nameIdx === 4) entry.orientation = v;
      else if (nameIdx === 5) entry.structure = v;
    } else {
      valid = false;
    }
  }
  if (valid && entry.x !== null) cityCells.push(entry);
}

// ── race track ──
const tscn = fs.readFileSync("/tmp/kenney/Starter-Kit-Racing/scenes/main.tscn", "utf8");
const m = tscn.match(/"cells": PackedInt32Array\(([^)]+)\)/);
const ints = m[1].split(",").map((s) => parseInt(s.trim(), 10));
const RACE_ITEMS = [
  "decoration-empty", // 0
  "decoration-forest", // 1
  "decoration-tents", // 2
  "track-corner", // 3
  "track-finish", // 4
  "track-ramp", // 5
  "track-straight", // 6
];
const toI16 = (v) => (v & 0x8000 ? v - 0x10000 : v);
const raceCells = [];
for (let i = 0; i < ints.length; i += 3) {
  const lo = ints[i] >>> 0;
  const hi = ints[i + 1] >>> 0;
  const cell = ints[i + 2] >>> 0;
  raceCells.push({
    x: toI16(lo & 0xffff),
    y: toI16((lo >>> 16) & 0xffff),
    z: toI16(hi & 0xffff),
    structure: cell & 0xffff,
    orientation: (cell >>> 16) & 0xffff,
  });
}

// orientation orthogonal index -> quarter turns around Y
const ORI = { 0: 0, 16: 1, 10: 2, 22: 3 };
const cvt = (c) => [c.x, c.z, c.structure, ORI[c.orientation] ?? 0];

const cityOut = cityCells.map(cvt);
const raceOut = raceCells.map(cvt);

const ext = (arr) => {
  const xs = arr.map((c) => c[0]);
  const zs = arr.map((c) => c[1]);
  return { x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)], n: arr.length };
};
console.log("city:", JSON.stringify(ext(cityOut)));
console.log("race:", JSON.stringify(ext(raceOut)));
console.log("race y values:", [...new Set(raceCells.map((c) => c.y))]);
console.log("city orientations:", [...new Set(cityCells.map((c) => c.orientation))]);

const file = `// AUTO-GENERATED from Kenney starter kits (scripts/extract-layouts.cjs) — CC0
// cell = [x, z, structureIndex, quarterTurnsY]

export const CITY_STRUCTURES = ${JSON.stringify(CITY_STRUCTURES, null, 2)} as const;

export const CITY_CELLS: [number, number, number, number][] = ${JSON.stringify(cityOut)};

export const RACE_ITEMS = ${JSON.stringify(RACE_ITEMS, null, 2)} as const;

export const RACE_CELLS: [number, number, number, number][] = ${JSON.stringify(raceOut)};
`;
fs.writeFileSync("src/layouts.ts", file);
console.log("wrote src/layouts.ts");

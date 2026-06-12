const fs = require("fs");
const ts = fs.readFileSync("src/layouts.ts", "utf8");
const j = {};
eval(
  ts
    .replace(/export const /g, "j.")
    .replace(/ as const/g, "")
    .replace(/: \[number, number, number, number\]\[\]/g, "")
);
const draw = (cells, chars) => {
  const xs = cells.map((c) => c[0]),
    zs = cells.map((c) => c[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs);
  for (let z = z1; z >= z0; z--) {
    let row = (z + "").padStart(3) + " ";
    for (let x = x0; x <= x1; x++) {
      const c = cells.find((c) => c[0] === x && c[1] === z);
      row += c ? chars[c[2]] ?? "?" : ".";
    }
    console.log(row);
  }
  console.log(
    "    " +
      Array.from({ length: x1 - x0 + 1 }, (_, i) => Math.abs(x0 + i) % 10).join("")
  );
};
console.log("CITY:");
draw(j.CITY_CELLS, ["-", "=", "C", "S", "+", "p", "F", "a", "b", "c", "d", "G", "g", "t", "T"]);
console.log("used:", [...new Set(j.CITY_CELLS.map((c) => c[2]))].sort((a, b) => a - b).join(","));
console.log("\nRACE:");
draw(j.RACE_CELLS, ["e", "f", "n", "C", "F", "R", "S"]);
console.log("used:", [...new Set(j.RACE_CELLS.map((c) => c[2]))].sort((a, b) => a - b).join(","));

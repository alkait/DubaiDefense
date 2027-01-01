import { storefront } from "./shops";
import { finish } from "./materials";

// Return wing on the right as you enter from the diagonal bridge.
// The old rectangular play area ended halfway along the shop windows.
export function arcade(kit, power, first) {
  const { box, wall, post, beam, sign, tree, pool, softShape } = kit;
  const steel = 0x292834,
    bronze = 0xc19459,
    cream = 0xffdb97,
    wood = finish("wood");
  function partition(x, z, u, v) {
    const a = Math.atan2(z - v, u - x),
      w = Math.hypot(u - x, v - z);
    wall((x + u) / 2, (z + v) / 2, w + 0.2, 0.48, a);
    box(
      (x + u) / 2,
      4.8,
      (z + v) / 2,
      w + 0.22,
      9.6,
      0.48,
      steel,
      undefined,
      a,
    );
    for (const h of [0.28, 4.7, 8.4])
      box((x + u) / 2, h, (z + v) / 2, w + 0.23, 0.11, 0.54, bronze, power, a);
  }
  const line = [
    [-105, -40],
    [-132, -40],
    [-132, 8],
    [-118, 43],
    [-93, 78],
    [-70, 87],
    [-9, 94],
    [23, 90],
    [25, 83],
    [25, 90],
    [56, 90],
    [56, 79],
    [83, 70],
    [85, 48],
    [78, 30],
  ];
  for (let i = 1; i < line.length; i++) partition(...line[i - 1], ...line[i]);
  const bay = (x, z, w, a) => {
    wall(x, z, w, 3.3, a);
    storefront(kit, first++, x, z, w, a, power);
  };
  for (let i = 0; i < 4; i++) {
    const z = -2.3 - i * 10.5;
    bay(-128.3, z, 10.5, Math.PI / 2);
    bay(-106.5, z, 10.5, -Math.PI / 2);
    pool(-117, z, 14);
    for (let j = -1; j <= 1; j += 2) {
      box(-117 + j * 4, 8.71, z, 0.151, 0.21, 10.5, cream, power);
      box(-117 + j * 6.8, 0.036, z, 0.19, 0.021, 10.5, bronze);
      beam([-117 + j * 12, 7.4, z], [-117, 9.25, z], 0.27, steel);
      for (let k = 0; k < 4; k++) {
        const x = -117 + j * (k + 1) * 2.04;
        box(x, 8.51, z, 0.16, 1.4, 0.16, steel);
      }
    }
  }
  // Enclose both ends of the arcade with physical facades and a skylight.
  bay(-117.4, -38.4, 18.5, 0);
  bay(79, 57, 19, -Math.PI / 2);
  bay(69.5, 70, 15, Math.PI + 0.33);
  bay(68, 43.9, 13, 0.33);
  box(-118, 9.48, -19, 34, 0.32, 45, steel);
  box(-117.4, 9.12, -19, 7, 0.16, 45, 0x89a2b8, power);
  box(70, 9.53, 60, 31, 0.33, 41, steel);
  box(72, 9.13, 56, 10, 0.18, 21, 0xacc1c9, power);
  for (let i = 0; i < 9; i++) {
    box(-117.5, 8.9, -i * 4.9, 26, 0.31, 0.18, steel);
    box(72, 8.94, 46 + i * 2.6, 11, 0.26, 0.12, steel);
  }
  // Wayfinding, inlaid timber benches, planted islands and pendant lights.
  for (const [x, z] of [
    [-118, -22],
    [-110, 13],
    [71, 58],
    [40, 54],
  ]) {
    wall(x, z, 3.5, 3.5).low = true;
    post(x, 0.38, z, 3.58, 0.74, 0x76533d, wood);
    post(x, 0.77, z, 3.61, 0.067, cream, power);
    tree(x, z, 1.05, true);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      box(
        x + 1.85 * Math.cos(a),
        0.55,
        z + 1.85 * Math.sin(a),
        0.68,
        0.17,
        0.81,
        0xc5814a,
        wood,
        -a,
        0,
        softShape,
      );
    }
    for (let j = 0; j < 5; j++) {
      const u = x + 4.4 * Math.sin(2.51 * j),
        v = z + 4.4 * Math.cos(2.51 * j);
      const y = 5.9 + 0.38 * (j % 3);
      post(u, (9 + y) / 2, v, 0.047, 9 - y, steel);
      post(u, y, v, 0.64, 0.51, cream, power);
      post(u, y + 0.25, v, 0.71, 0.1, bronze);
    }
  }
  sign(-117, 5.9, 1, 10, 1.12, "MARKET   /   SHOPS    ↑", 0, "#283633");
  sign(-117, 5.9, 0.82, 10, 1.12, "↑    ROXY   /   LAKE", Math.PI, "#293336");
  box(-117, 5.9, 0.92, 10.24, 1.26, 0.12, steel);
  for (const j of [-1, 1])
    post(-117 + 4.51 * j, 7.85, 0.92, 0.062, 2.92, steel);
}

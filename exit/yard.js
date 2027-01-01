import * as T from "three";
import { assembly } from "../geometry";
import { finish, coat } from "./materials";
import { paint } from "./scenery";

// Props around the trestle tables and farm-themed picnic islands.
export function yardFurniture(kit) {
  const {
    box,
    beam,
    post,
    sign,
    lit,
    root,
    wall,
    random,
    pool,
    bulb,
    ballShape,
  } = kit;
  const wood = finish("wood"),
    iron = 0x392f33,
    cream = 0xffe4b1;
  const shadow = new T.MeshBasicMaterial({
    map: paint(128, 128, (g) => {
      const fill = g.createRadialGradient(64, 64, 1, 64, 64, 63);
      fill.addColorStop(0, "#0c071ef4");
      fill.addColorStop(0.45, "#0c071e99");
      fill.addColorStop(1, "#0c071e00");
      g.fillStyle = fill;
      g.fillRect(0, 0, 128, 128);
    }),
    transparent: true,
    depthWrite: false,
  });
  for (const b of kit.walls) {
    if (b.w < 1.25 || b.d < 0.94) continue;
    box(
      b.x,
      0.035,
      b.z,
      b.w * 1.91,
      0.002,
      b.d * 1.67,
      0xffffff,
      shadow,
      b.angle,
    );
  }
  for (const [x, z, col, panels] of [
    [20, -78, 0xc8512a, 8],
    [21, -66, 0x1e735b, 10],
    [-27, -83, 0xdf9b3e, 12],
  ]) {
    post(x, 1.7, z, 0.106, 3.4, iron);
    const canopy = assembly(
      root,
      "market parasol",
      [x, 3.58, z],
      ({ add, pipe }) => {
        for (let n = 0; n < panels; n++) {
          const a = (n * Math.PI * 2) / panels;
          const arc = new T.CylinderGeometry(
            0.081,
            2.31,
            0.78,
            3,
            1,
            true,
            a,
            (Math.PI * 2) / panels,
          );
          add(n % 2 ? col : cream, arc);
          pipe(iron, 0.022, [
            [0, 0.321, 0],
            [2.31 * Math.sin(a), -0.423, 2.31 * Math.cos(a)],
          ]);
        }
      },
    );
    canopy.material = canopy.material.clone();
    canopy.material.side = T.DoubleSide;
    for (let n = 0; n < 3; n++) {
      const dx = (n - 1) * 1.043;
      box(
        x + dx,
        1.109,
        z - 0.27,
        0.73,
        0.045,
        0.493,
        0xf7e1b3,
        undefined,
        n * 0.114,
      );
      post(x + dx, 1.14, z - 0.27, 0.357, 0.095, 0x7b3622);
      post(x + dx, 1.193, z - 0.27, 0.373, 0.025, 0x7fa44b);
      box(
        x + dx,
        1.221,
        z - 0.27,
        0.38,
        0.162,
        0.37,
        0xe49d43,
        undefined,
        0,
        0,
        ballShape,
      );
      post(x + dx + 0.28, 1.24, z + 0.33, 0.224, 0.329, cream);
      post(x + dx + 0.28, 1.406, z + 0.33, 0.239, 0.031, iron);
    }
  }
  for (const [x, z] of [
    [-19, -84],
    [26, -59],
    [32, -81],
    [-31, -62],
    [45, -63],
    [-5, -22],
    [16, -18],
  ]) {
    wall(x, z, 2.62, 1.5).low = true;
    post(x, 0.52, z, 1.16, 1.041, 0x704635, wood);
    post(x, 1.098, z, 1.57, 0.147, 0xb77b48, wood);
    for (const j of [-1, 1]) {
      post(x + j, 0.31, z, 0.69, 0.62, j > 0 ? 0xaa3823 : 0x327566);
      for (const h of [0.11, 0.43, 0.62]) post(x + j, h, z, 0.72, 0.049, iron);
    }
    const c = Math.floor(random() * 3);
    for (let k = 0; k <= c; k++) {
      const dx = 0.43 * Math.cos(2 * k);
      post(
        x + dx,
        1.311,
        z + 0.35 * Math.sin(k),
        0.154,
        0.27,
        k ? cream : 0xba3f2a,
      );
      post(x + dx, 1.448, z + 0.35 * Math.sin(k), 0.165, 0.04, cream);
    }
  }
  // Shaded pickup courtyard. Tied hay, cart wheels and a painted milk churn.
  for (const [x, z] of [
    [-32, -88],
    [22, -44],
    [-25, -32],
  ]) {
    wall(x, z, 3.37, 1.42).low = true;
    for (const [u, y] of [
      [-0.77, 0.36],
      [0.77, 0.36],
      [0.04, 1.043],
    ]) {
      box(x + u, y, z, 1.51, 0.69, 1.07, 0xd6a546, wood);
      for (const j of [-1, 1])
        box(x + u + j * 0.398, y, z, 0.058, 0.719, 1.103, 0x724428);
    }
    assembly(
      root,
      "wagon wheel",
      [x - 0.64, 0.72, z + 0.735],
      ({ ring, cylinder, round }) => {
        ring(iron, 0, 0, 0, 0.692, 0.063);
        cylinder(0x743916, 0, 0, 0, 0.133, 0.31, "z");
        for (let k = 0; k < 6; k++)
          round(
            0xad6335,
            0,
            0,
            0,
            0.067,
            1.343,
            0.069,
            0.025,
            0,
            0,
            (k * Math.PI) / 6,
          );
      },
      coat("wood"),
    );
  }
  // Painted pedestrian crossing, numbered kerbs and an illuminated highway shield.
  for (let j = 0; j < 12; j++)
    box(-4.156 + 0.751 * j, 0.025, -55, 0.423, 0.01, 2.175, 0xe8d8b9);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * 9,
        z = -89 + i * 12;
      box(x, 0.088, z, 5.227, 0.146, 10.52, 0xbfa987, finish("paving"));
      for (let k = 0; k < 10; k++)
        box(
          side * 6.386,
          0.11,
          z - 4.675 + k * 1.04,
          0.174,
          0.225,
          1.024,
          k % 2 ? 0xe8d0a7 : 0x403539,
        );
      const f = side < 0 ? 0 : Math.PI;
      post(x - side * 2.35, 1.05, z - 4.593, 0.079, 2.14, iron);
      sign(
        x - side * 2.35,
        1.66,
        z - 4.593,
        1.32,
        0.74,
        "0" + (i + (side < 0 ? 1 : 4)),
        f === 0 ? Math.PI / 2 : -Math.PI / 2,
        "#0d4b40",
      );
    }
  }
  post(29, 5.75, -52, 0.335, 11.5, 0x8d4c30);
  sign(29, 11.48, -52, 6.45, 2.25, "LAST EXIT", Math.PI, "#af3725");
  sign(29, 9.624, -52, 2.318, 1.421, "D89", Math.PI, "#174747");
  for (const [x, z, w] of [
    [-21, -21, 8],
    [33, -70, 6],
    [-1, -13, 5],
    [18, -29, 9],
  ]) {
    const end = x + w * 0.5;
    for (const j of [-1, 1]) {
      post(x + j * w * 0.5, 2.21, z, 0.222, 4.42, 0x784731, wood);
      box(x, 4.24, z + j * 0.44, w + 0.44, 0.273, 0.267, 0x583529, wood);
    }
    for (let i = 0; i <= w; i++) {
      box(end - i, 4.48, z, 0.27, 0.27, 3.1, 0xaa6535, wood);
      bulb(end - i, 4.09, z + 0.417, 0.142);
      if (i % 2 === 0)
        for (let y = 0; y < 6; y++)
          box(
            end - i + 0.149 * Math.sin(y * 6),
            4.442 - y * 0.197,
            z + 1.27,
            0.597,
            0.498,
            0.377,
            0x58813b,
            undefined,
            0,
            0,
            ballShape,
          );
    }
    pool(x, z, 9);
  }
}

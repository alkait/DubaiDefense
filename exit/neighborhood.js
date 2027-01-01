import * as T from "three";
import { assembly, shell } from "../geometry";
import { finish } from "./materials";

const rubber = 0x151621,
  metal = 0x9eabb8;
const colors = [
  0xe4e3dc, 0x3f5161, 0xaab7bf, 0x24252d, 0x8f2f33, 0xd0c4ae, 0xe8eef3,
  0x204e6a, 0x58504c,
];
// Local +Z faces the road. Loft lateral sections along the wheelbase.
function car(id) {
  const suv = id % 3 === 0,
    coupe = id % 3 === 1,
    paint = colors[id % colors.length],
    body = new T.Group();
  const y = suv ? 1.11 : coupe ? 0.894 : 0.967,
    h = suv ? 1.827 : coupe ? 1.346 : 1.488;
  assembly(body, "bodywork", [0, 0, 0], ({ round, add, cylinder, pipe }) => {
    const sweep = (color, rows) =>
      add(
        color,
        shell(
          rows.map(([z, w, top, base]) => [
            z,
            w,
            (top - base) / 2,
            -(base + top) / 2,
          ]),
          0.42,
          12,
        ),
        0,
        0,
        0,
        Math.PI / 2,
      );
    sweep(paint, [
      [-2.34, 0.01, y - 0.21, 0.54],
      [-2.24, 0.821, y, 0.313],
      [-1.75, 0.99, y + 0.035, 0.274],
      [-0.55, 0.954, y, 0.256],
      [1.35, 0.982, y - 0.035, 0.269],
      [2.01, 0.922, y - 0.146, 0.298],
      [2.293, 0.71, y - 0.249, 0.32],
      [2.31, 0, y - 0.283, 0.49],
    ]);
    const rear = suv ? -1.91 : -1.12,
      front = coupe ? 0.23 : 0.456;
    sweep(0x243341, [
      [-2.069, 0.886, y + 0.06, y - 0.13],
      [rear, 0.839, h - 0.044, y - 0.09],
      [rear + 0.35, 0.846, h, y - 0.07],
      [front, 0.86, h - 0.021, y - 0.07],
      [1.174, 0.899, y + 0.017, y - 0.064],
      [1.211, 0, y, y - 0.07],
    ]);
    round(
      paint,
      0,
      h - 0.021,
      (rear + front) * 0.5,
      1.618,
      0.103,
      front - rear + 0.13,
      0.05,
    );
    for (const j of [-1, 1]) {
      pipe(paint, 0.059, [
        [j * 0.888, y - 0.019, 1.13],
        [j * 0.796, h - 0.025, front],
        [j * 0.771, h - 0.007, rear],
        [j * 0.898, y, -2.093],
      ]);
      pipe(rubber, 0.061, [
        [j * 0.914, y, -0.58],
        [j * 0.841, h, -0.576],
      ]);
      round(paint, j * 1.023, y + 0.132, 0.858, 0.253, 0.161, 0.238, 0.063);
      round(metal, j * 0.954, y - 0.14, -0.13, 0.06, 0.045, 0.243);
      for (const z of [-1.478, 1.42]) {
        cylinder(rubber, j * 0.885, 0.375, z, 0.372, 0.29, "x", 0.372, 12);
        cylinder(metal, j * 1.033, 0.375, z, 0.228, 0.042, "x", 0.228, 12);
        cylinder(0x393a43, j * 1.064, 0.375, z, 0.149, 0.03, "x", 0.149, 7);
        for (let n = 0; n < 3; n++)
          round(
            metal,
            j * 1.085,
            0.375,
            z,
            0.022,
            0.348,
            0.039,
            0.01,
            (n * Math.PI) / 3,
          );
      }
      if (suv) round(metal, j * 0.673, h + 0.086, -0.746, 0.063, 0.064, 2.05);
      round(0xa61d27, 0.628 * j, y - 0.16, -2.251, 0.47, 0.174, 0.086, 0.041);
      round(0xffecbf, 0.652 * j, y - 0.303, 2.229, 0.436, 0.134, 0.133, 0.045);
    }
    round(rubber, 0, y - 0.346, 2.312, 0.85, 0.245, 0.067, 0.028);
    round(0xf5f4ea, 0, 0.433, 2.355, 0.47, 0.128, 0.035);
    round(0xf5f4ea, 0, 0.603, -2.321, 0.46, 0.141, 0.062);
  });
  const lamps = assembly(
    body,
    "running lights",
    [0, 0, 0],
    ({ round }) => {
      for (const j of [-1, 1]) {
        round(0xffefca, j * 0.646, y - 0.28, 2.31, 0.392, 0.069, 0.088);
        round(0xff260f, j * 0.654, y - 0.152, -2.302, 0.407, 0.086, 0.063);
      }
    },
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  lamps.visible = false;
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 14),
    new T.MeshBasicMaterial({
      color: 0x141220,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.31, 2.76, 1);
  shadow.position.y = 0.061;
  body.add(shadow);
  return body;
}
function palm(kit, x, z, s) {
  const { box, post, beam, random } = kit;
  post(x, 3.65 * s, z, 0.465 * s, 7.3 * s, 0x68503e, finish("wood"));
  for (let i = 0; i < 14; i++)
    post(x, (4 + i * 0.239) * s, z, 0.526 * s, 0.089 * s, 0x967451);
  for (let k = 0; k < 16; k++) {
    const angle = k * 2.4,
      d = (2.1 + random() * 2.534) * s,
      high = (0.86 + random() * 1.71) * s;
    const p = (t, off = 0, drop = 0) => [
      x + Math.cos(angle) * t * d - Math.sin(angle) * off,
      7.04 * s +
        high * (2 * t - 1.94 * t * t) -
        drop +
        (k % 2 ? 1 : -1) * t * s,
      z + Math.sin(angle) * t * d + Math.cos(angle) * off,
    ];
    for (let i = 0; i < 6; i++) {
      const t = i / 6;
      beam(p(t), p(t + 0.168), 0.079 * s, 0x827242);
      for (const j of [-1, 1])
        beam(
          p(t),
          p(t + 0.276, j * s * (0.49 - t * 0.294), 0.391 * s),
          0.223 * s,
          k % 2 ? 0x477048 : 0x29543a,
        );
    }
  }
}
export function streets(kit) {
  const { root, box, post, beam, lit, random, bulb, sign, pool } = kit;
  const cars = Array.from({ length: 14 }, (_, i) => car(i));
  const asphalt = finish("road"),
    sand = finish("paving");
  const traffic = [];
  function vehicle(x, z, a, id, moving = false) {
    const m = cars[id % cars.length].clone();
    m.rotation.y = a;
    m.position.set(x, 0, z);
    m.scale.z = 0.958 + 0.13 * random();
    m.children[1].visible = moving;
    root.add(m);
    if (moving)
      traffic.push({
        m,
        x,
        z,
        dir: Math.abs(Math.sin(a)) > 0.9 ? Math.sin(a) : Math.cos(a),
        east: Math.abs(Math.sin(a)) > 0.9,
      });
  }
  // Both lots end north of the lake’s highest bank (-50.8 m).
  // Keep entire wheelbases on their asphalt pads, including turned bays.
  for (const side of [-1, 1]) {
    const edge = side < 0 ? 56 : 50;
    box(side * (edge + 17), 0.006, -79, 34, 0.045, 53, 0x474656, asphalt);
    for (const lane of [0, 1]) {
      const x = side * (edge + 5 + lane * 18);
      for (let k = 0; k < 13; k++) {
        const z = -102 + 3.77 * k;
        box(x, 0.04, z, 6.3, 0.01, 0.09, 0xffe9bf, undefined, side * 0.181);
        if (k === 12 || random() < 0.33) continue;
        vehicle(
          x,
          z + 1.92,
          side * (-Math.PI / 2 + 0.181) + (random() < 0.31 ? Math.PI : 0),
          k + lane * 6 + (side > 0 ? 4 : 0),
        );
      }
    }
    box(side * (edge + 13), 0.116, -53, 25, 0.296, 1.54, 0xb3a891, sand);
    for (let k = 0; k < 4; k++)
      palm(kit, side * (edge + 3 + 7 * k), -53, 0.78 + random() * 0.54);
  }
  const lamp = (x, z) => {
    post(x, 4.9, z, 0.165, 9.8, 0x615c60);
    for (const j of [-1, 1]) {
      beam([x, 8.3, z], [x + j * 2.1, 9.58, z], 0.125, metal);
      box(x + 2.13 * j, 9.477, z, 1.51, 0.16, 0.45, 0xffebc5, lit);
      pool(x + j * 2.01, z, 14);
    }
  };
  for (let i = 0; i < 14; i++) {
    lamp(-142 + i * 22, -105);
    if (i < 10) lamp(110, i * 19 - 99);
  }
  // Al Khawaneej Road, the eastern approach and the residential service streets.
  for (const [x, z, w, d] of [
    [0, -116, 465, 18],
    [121, 4, 16, 222],
    [-115, -77, 13, 60],
    [7, 145, 423, 13],
  ]) {
    box(x, 0.003, z, w, 0.04, d, 0x41404a, asphalt);
    const vertical = d > w;
    for (let j = -1; j <= 1; j++) {
      const offset = j * (vertical ? w : d) * 0.464;
      box(
        x + (vertical ? offset : 0),
        0.066,
        z + (vertical ? 0 : offset),
        vertical ? 0.226 : w,
        0.106,
        vertical ? d : 0.226,
        j ? 0xc2b190 : 0x807058,
      );
    }
    for (let i = 0; i < (vertical ? d : w) - 9; i += 8) {
      for (const j of [-1, 1])
        box(
          x + (vertical ? j * 3.6 : i - w / 2 + 4),
          0.032,
          z + (vertical ? i - d / 2 + 4 : j * 4.1),
          vertical ? 0.105 : 4,
          0.011,
          vertical ? 4 : 0.105,
          0xeddbbd,
        );
    }
  }
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    vehicle(-191 + i * 42, -116 + s * 3.15, (s * Math.PI) / 2, i, true);
    if (i < 6)
      vehicle(121 - 3.27 * s, -97 + i * 32, s === 1 ? 0 : Math.PI, i + 4, true);
  }
  for (let i = 0; i < 4; i++) {
    post(8.4 + (i % 2) * 7.2, 5, -103 - Math.floor(i / 2), 0.19, 10, metal);
  }
  sign(12, 8.54, -103, 10.35, 2.38, "D89    الخوانيج    →", 0, "#125537");
  sign(12, 6.76, -103, 10.35, 1.22, "AL KHAWANEEJ RD", 0, "#12496c");
  for (let i = 0; i < 12; i++)
    palm(kit, -94 + i * 16, -128, 0.84 + random() * 0.67);
  function villa(x, z, a, id) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const b = (u, y, v, w, h, d, col, mat) =>
      box(x + c * u + s * v, y, z - s * u + c * v, w, h, d, col, mat, a);
    const wall = [0xc5a88a, 0xe0cfac, 0x9d866c, 0xe1bf91, 0xb4ac9f][id % 5],
      trim = 0xf1dbb8;
    const height = 6.56 + random() * 2.9;
    b(0, height / 2, 0, 15, height, 13, wall);
    b(-4, height / 2 + 0.77, 3, 5.78, height + 1.55, 10, wall);
    b(0, height, 0, 15.66, 0.573, 13.67, trim);
    b(-4, height + 1.53, 3, 6.13, 0.36, 10.42, trim);
    b(0, 1.21, 10, 20, 2.4, 0.46, wall);
    b(0, 2.42, 10, 20.1, 0.18, 0.65, trim);
    b(4, 1.41, 10.22, 4.3, 2.82, 0.2, 0x493830, finish("wood"));
    for (let j = 0; j < 4; j++) {
      const u = -6 + 3.89 * j,
        v = u < -1 ? 8.07 : 6.58;
      b(u, height - 0.5, v, 0.23, 1, 0.27, trim);
      b(u, height - 0.1, v, 3.41, 0.18, 0.32, trim);
      b(u, 5.19, v, 1.91, 2.42, 0.29, 0x4d4345);
      b(
        u,
        5.26,
        v + 0.14,
        1.63,
        2.14,
        0.19,
        random() < 0.51 ? 0xffce82 : 0x263044,
        lit,
      );
      b(u, 5.26, v + 0.26, 0.067, 2.2, 0.038, 0x483838);
      b(u, 4.05, v + 0.163, 2.33, 0.24, 0.563, trim);
    }
    if (id % 3 === 0) {
      b(-3.83, 9.38, 3.797, 2.87, 2.84, 3.06, wall);
      for (let n = 0; n < 4; n++)
        b(-4.76 + n * 0.62, 9.98, 5.338, 0.31, 0.97, 0.12, 0x342a27);
    }
    if (id % 2) b(3.3, 4.26, 8.2, 6.12, 0.238, 3.51, trim);
  }
  for (let i = 0; i < 15; i++) {
    villa(-161 + i * 22.83, -148 - random() * 4, 0, i);
    if (i < 10) villa(150, -97 + i * 23, -Math.PI / 2, 13 - i);
    if (i < 5) villa(-141 - i * 21.3, -77, Math.PI / 2, 3 + i);
  }
  for (let i = 0; i < 10; i++)
    palm(kit, 133, -104 + i * 22, 1 + random() * 0.39);
  for (let i = 0; i < 9; i++)
    palm(kit, -80 + i * 18, -104, 0.76 + random() * 0.423);
  return (dt) => {
    for (const v of traffic) {
      const lane = v.east ? "x" : "z",
        lo = v.east ? -211 : -104,
        len = v.east ? 422 : 214;
      const delta = v.dir * dt * (v.east ? 15 : 10);
      v.m.position[lane] = lo + ((v.m.position[lane] - lo + delta + len) % len);
    }
  };
}

import { glow } from "./models";
import { assembly } from "./geometry";

// Furniture is rigid. Bake each design once, then share the geometry between bays.
export function fitOut(root, { wall, box, signage, lit, random }) {
  const steel = 0x9faeba,
    navy = 0x142939,
    teal = 0x1c7882,
    white = 0xf6f8fa,
    red = 0xc62838;
  function fixture(name, draw) {
    const model = assembly(root, name, [0, 0, 0], draw);
    model.castShadow = model.receiveShadow = true;
    let used = false;
    return (x, z, angle = 0) => {
      const m = used ? model.clone() : model;
      if (used) root.add(m);
      used = true;
      m.position.set(x, 0.035, z);
      m.rotation.y = angle;
      return m;
    };
  }
  const seats = fixture("waiting-bay", ({ round, cylinder, pipe }) => {
    round(steel, 0, 0.38, 0, 4.8, 0.11, 0.14);
    for (const x of [-1.62, 1.62]) {
      cylinder(steel, x, 0.21, 0, 0.056, 0.42);
      round(navy, x, 0.04, 0, 0.17, 0.08, 0.79);
    }
    for (let x = -2; x <= 2; x++) {
      const fabric = x % 2 ? 0x154759 : teal;
      round(fabric, x, 0.52, 0, 0.92, 0.19, 0.79, 0.085);
      round(fabric, x, 0.96, -0.34, 0.92, 0.86, 0.16, 0.078, -0.14);
      round(steel, x, 1.32, -0.413, 0.86, 0.04, 0.12);
      pipe(steel, 0.034, [
        [x, 0.36, 0.33],
        [x, 0.35, -0.32],
        [x, 0.72, -0.472],
        [x, 1.27, -0.54],
      ]);
    }
    for (let x = -2.5; x <= 2.5; x++) {
      pipe(steel, 0.026, [
        [x, 0.41, 0.05],
        [x, 0.77, 0.22],
        [x, 0.81, -0.16],
        [x, 0.42, -0.25],
      ]);
      round(navy, x, 0.832, 0.01, 0.085, 0.057, 0.43);
    }
  });
  const chair = fixture("wheelchair", ({ round, cylinder, pipe, ring }) => {
    round(navy, 0, 0.61, 0, 0.72, 0.11, 0.67, 0.046);
    round(teal, 0, 0.97, -0.32, 0.73, 0.75, 0.09, 0.04, -0.1);
    for (const j of [-1, 1]) {
      const x = j * 0.37;
      ring(navy, x, 0.435, -0.16, 0.394, 0.042, "x");
      ring(steel, j * 0.432, 0.435, -0.16, 0.325, 0.017, "x");
      cylinder(steel, x, 0.435, -0.16, 0.065, 0.18, "x");
      for (let k = 0; k < 7; k++)
        round(
          steel,
          x,
          0.435,
          -0.16,
          0.013,
          0.72,
          0.013,
          0.004,
          (k * Math.PI) / 7,
        );
      pipe(steel, 0.032, [
        [x, 1.32, -0.58],
        [x, 1.34, -0.36],
        [x, 0.46, -0.31],
        [x, 0.45, 0.29],
        [x, 0.16, 0.61],
      ]);
      round(navy, x, 1.32, -0.56, 0.081, 0.082, 0.22);
      round(steel, x, 0.75, 0, 0.045, 0.31, 0.046);
      round(navy, x, 0.91, 0.02, 0.105, 0.085, 0.58);
      round(navy, x * 0.59, 0.16, 0.63, 0.32, 0.06, 0.3);
      cylinder(navy, x, 0.135, 0.31, 0.13, 0.082, "x");
    }
  });
  const trolley = fixture(
    "transport-trolley",
    ({ round, cylinder, pipe, oval }) => {
      for (const side of [-1, 1]) {
        const z = side * 0.51;
        for (const j of [-1, 1]) {
          cylinder(navy, j, 0.135, z, 0.135, 0.095, "z");
          cylinder(steel, j, 0.135, z, 0.075, 0.1, "z");
          round(steel, j, 0.245, z, 0.09, 0.24, 0.076);
          round(steel, 0, 0.65, z, 2.19, 0.09, 0.07, 0.025, 0, 0, j * 0.31);
        }
        round(teal, 0, 0.325, z, 2.38, 0.105, 0.1);
        pipe(steel, 0.037, [
          [-0.75, 1, z],
          [-0.68, 1.5, z],
          [0.66, 1.5, z],
          [0.75, 1, z],
        ]);
        round(steel, 0, 1.34, z, 1.51, 0.05, 0.05);
      }
      round(steel, 0, 1, 0, 2.68, 0.15, 1.11);
      round(white, 0, 1.136, 0, 2.58, 0.19, 1.02, 0.078);
      oval(white, -0.92, 1.28, 0, 0.64, 0.23, 0.89);
      round(0x479ea9, 0.56, 1.205, 0, 1.14, 0.16, 1.08, 0.067);
      for (const x of [0.32, 0.43])
        round(white, x, 1.29, 0, 0.055, 0.012, 1.04);
      cylinder(steel, -1.21, 1.68, -0.425, 0.023, 1.76);
      round(steel, -1.03, 2.52, -0.425, 0.42, 0.045, 0.04);
      round(0xa7dcee, -0.88, 2.27, -0.425, 0.224, 0.405, 0.108, 0.046);
      pipe(white, 0.009, [
        [-0.88, 2.1, -0.425],
        [-0.93, 1.71, -0.4],
        [-0.54, 1.27, -0.23],
      ]);
    },
  );
  const cabinet = fixture("crash-cart", ({ round, cylinder }) => {
    for (const x of [-0.44, 0.44])
      for (const z of [-0.34, 0.34])
        cylinder(navy, x, 0.106, z, 0.1, 0.073, "z");
    round(white, 0, 0.74, 0, 1.13, 1.14, 0.85, 0.053);
    for (let k = 0; k < 4; k++) {
      round(k === 3 ? red : teal, 0, 0.346 + k * 0.25, 0.438, 1, 0.226, 0.05);
      round(steel, 0, 0.38 + k * 0.25, 0.49, 0.38, 0.045, 0.06);
    }
    round(navy, 0, 1.35, 0, 1.27, 0.094, 0.92);
    round(white, 0.15, 1.63, 0, 0.77, 0.52, 0.5, 0.054);
    round(navy, 0.15, 1.64, 0.259, 0.69, 0.44, 0.02);
    for (let k = 0; k < 9; k++) {
      const h = k === 5 ? 0.23 : k === 4 ? 0.14 : 0.029;
      round(0x65ffbf, -0.1 + k * 0.06, 1.65, 0.274, 0.052, h, 0.01, 0.002);
    }
  });
  const barrier = fixture("safety-barrier", ({ round, cylinder }) => {
    for (let j of [-1, 1]) {
      round(navy, j, 0.07, 0, 0.31, 0.14, 0.88);
      round(steel, j, 0.59, 0, 0.09, 1.09, 0.12);
      cylinder(navy, j, 1.15, 0, 0.107, 0.12);
      cylinder(0xff9d0c, j, 1.29, 0, 0.091, 0.18);
    }
    for (const y of [0.49, 0.914]) {
      round(white, 0, y, 0, 2.56, 0.31, 0.138);
      for (let i = -3; i <= 3; i++)
        round(red, i * 0.353, y, 0, 0.17, 0.323, 0.15, 0.009, 0, 0, -0.55);
    }
  });
  const cone = fixture("traffic-cone", ({ round, cylinder }) => {
    round(navy, 0, 0.04, 0, 0.47, 0.081, 0.47);
    cylinder(0xff4e08, 0, 0.38, 0, 0.05, 0.64, "y", 0.203);
    cylinder(white, 0, 0.469, 0, 0.094, 0.128, "y", 0.127);
  });
  const lamps = [];
  function hazard(x, y, z, phase) {
    const beacon = glow(0xff3016, 3.6);
    root.add(beacon);
    beacon.position.set(x, y, z);
    box(x, y, z, 0.25, 0.112, 0.17, 0xff6032, lit);
    lamps.push({ beacon, phase });
  }
  for (const j of [-1, 1]) {
    // Recessed panels, wall protection and service doors in the wards.
    const panelX = j * 36.36;
    for (const z of [-18, -7]) {
      box(panelX, 2.7, z, 0.42, 5.41, 10.97, 0xe9e6d9);
      for (const y of [0.24, 1.24, 3.94])
        box(j * 36.1, y, z, 0.15, 0.154, 11, teal);
      for (const k of [-1, 1]) {
        box(j * 36, 1.65, z + k * 0.78, 0.22, 3.3, 1.54, 0x8a523c);
        box(j * 35.834, 2.28, z + k * 0.53, 0.15, 1.16, 0.41, 0x264755);
        box(j * 35.817, 1.21, z + k * 0.23, 0.17, 0.58, 0.064, steel);
      }
      box(j * 35.89, 3.5, z, 0.26, 0.114, 1.45, 0x97ffbc, lit);
    }
    // Alarm housings on columns, with a double flash when backup power is out.
    for (const z of [6, -7, -20]) {
      box(12.43 * j, 3.13, z, 0.28, 0.48, 0.52, navy);
      hazard(12.36 * j, 3.28, z + 0.32, z * 0.31 + j);
    }
    hazard(j * 7, 4.56, 28.64, j);
    for (const z of [46, -40])
      hazard(j * (z === 46 ? 10 : 14), 1.26, z + 0.01, j + z);
    for (const [x, z] of [
      [22, -12],
      [22, 1],
      [9.5, 7.6],
      [10, -17],
    ]) {
      seats(j * x, z);
      wall(j * x, z, 5, 0.96);
    }
    for (const z of [2.4, -10.4]) {
      // Suspended service strips and illuminated wayfinding on the mezzanine.
      box(j * 16, 5.49, z, 0.54, 0.31, 11.9, navy);
      box(j * 15.7, 5.5, z, 0.065, 0.075, 11.9, 0x8cffe6, lit);
    }
    for (const x of [6.4, 12.4]) box(j * x, 8.24, 5, 0.044, 7.2, 0.044, steel);
    signage(
      j * 9.4,
      4.58,
      5,
      6.7,
      0.82,
      j < 0 ? "←   FAMILY LOUNGE" : "RECOVERY   →",
      "#13525c",
    );
    // A tent, supply station and drop-off lane at the front and at dispatch.
    for (const [x, z] of [
      [12, 33],
      [-17, -49],
    ]) {
      for (const k of [-1, 1]) {
        const px = x + j * 3.36,
          pz = z + k * 2.16;
        box(px, 1.61, pz, 0.085, 3.22, 0.085, steel);
        box(px, 0.55, pz, 0.105, 0.26, 0.105, red);
        wall(px, pz, 0.16, 0.16);
        box(
          x + j * 1.75,
          3.57,
          z + k * 1.18,
          3.64,
          0.12,
          2.36,
          white,
          undefined,
          0,
          -j * 0.27,
        );
      }
      box(
        x + j * 1.84,
        3.589,
        z,
        0.63,
        0.15,
        4.73,
        red,
        undefined,
        0,
        -j * 0.27,
      );
      box(x + j * 3.47, 2.98, z, 0.12, 0.43, 4.72, red);
    }
    for (const z of [43, 49, -43, -51, -60]) cone(j * (z > 0 ? 7.52 : 10.9), z);
    for (const [x, z] of [
      [10, 46],
      [14, -40],
    ]) {
      barrier(j * x, z, 0.12 * j);
      wall(j * x, z, 2.6, 0.94);
    }
  }
  for (const [x, z] of [
    [12, 33],
    [-17, -49],
  ]) {
    signage(x, 2.995, z + 2.33, 7, 0.55, "✚    TRIAGE    ✚", "#b5202d");
    box(x, 2.99, z - 2.31, 7, 0.55, 0.12, red);
    box(x, 0.03, z, 6.55, 0.018, 4.24, 0x485761);
  }
  for (const [x, z, a] of [
    [-6.4, 3.6, -0.72],
    [6.65, -7, 0.39],
    [18, 4, 0.25],
    [-7.3, 39, 0.6],
  ]) {
    chair(x, z, a);
    wall(x, z, 1.07, 1.17);
  }
  for (const [x, z, a] of [
    [7, 12, 0.18],
    [26, -5, -0.17],
    [-10.5, -12.1, 0.12],
    [11.83, 32.6, -0.12],
    [-17, -49.4, 0.09],
  ]) {
    trolley(x, z, a);
    wall(x, z, 2.72, 1.25);
  }
  for (const [x, z] of [
    [-4, -2],
    [14.3, 33],
    [24, -19],
    [-19.4, -49],
    [13.5, -13.1],
  ]) {
    cabinet(x, z);
    wall(x, z, 1.22, 0.94);
  }
  // The pulled-back privacy screen exposes the beds to the lobby.
  box(25, 4.85, -19.62, 0.109, 0.115, 5.15, steel);
  for (const z of [-21.73, -17.47]) box(25, 5.18, z, 0.06, 0.68, 0.063, steel);
  for (let k = 0; k < 14; k++) {
    const z = -21.69 + k * 0.124;
    const x = 25 + Math.sin(k * 2.48) * 0.052;
    box(x, 4.71, z, 0.034, 0.29, 0.032, steel);
    box(
      x,
      2.62,
      z,
      0.089,
      3.99,
      0.179,
      k % 2 ? 0x8ac7c2 : 0x6fadaa,
      undefined,
      Math.sin(k * 2.48) * 0.6,
    );
    box(x, 3.64, z, 0.127, 0.13, 0.169, white);
  }
  wall(25, -20.88, 0.23, 1.75);
  // Dropped files across the tiles.
  for (const [x, z] of [
    [-4, 2],
    [4, 10],
    [23, -7],
    [-17, -1],
    [12, -20],
    [4.4, 39],
    [-13, -43],
  ]) {
    for (let i = 0; i < 18; i++) {
      const px = x + (random() - 0.5) * 5,
        pz = z + (random() - 0.5) * 4,
        a = random() * 6.28;
      const y = (Math.abs(z) > 30 ? 0.022 : 0.042) + i * 0.00072;
      box(
        px,
        y,
        pz,
        0.267,
        0.002,
        0.38,
        i % 6 ? 0xf2ede2 : 0x26a5a1,
        undefined,
        a,
      );
      box(px, y + 0.002, pz, 0.176, 0.002, 0.044, 0x758793, undefined, a);
    }
  }
  return (stage, time) => {
    for (const { beacon, phase } of lamps) {
      const blink = Math.max(0, Math.sin(time * 8 + phase)) ** 5;
      beacon.material.opacity = (stage < 2 ? 1 : 0.48) * blink;
    }
  };
}

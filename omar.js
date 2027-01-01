import * as T from "three";
import { assembly, shell } from "./geometry";

// The head turns at the base of the neck. Fit the beard to the same chin,
// mandible and cheek sections so the outline holds in profile.
export function omarHead(neck, skin) {
  const beard = 0x281b1b,
    edge = 0x392525,
    hair = 0x20171a,
    cloth = 0xf6f6fc;
  const jaw = [
    [1.507, 0, 0, 0.1],
    [1.529, 0.071, 0.072, 0.103],
    [1.562, 0.119, 0.111, 0.067],
    [1.61, 0.139, 0.138, 0.056],
    [1.672, 0.157, 0.161, 0.041],
    [1.722, 0.157, 0.164, 0.032],
    [1.784, 0.155, 0.167, 0.024],
    [1.841, 0.142, 0.154, 0.022],
    [1.886, 0.084, 0.106, 0.02],
    [1.9, 0, 0],
  ];
  const power = 0.81;
  assembly(neck, "head", [0, -1.51, 0], ({ add, oval, pipe }) => {
    add(skin, shell(jaw, power, 48));
    // A ghutra over a low cap, held by two cords of the agal.
    oval(hair, 0, 1.741, -0.037, 0.337, 0.338, 0.292);
    add(
      cloth,
      shell(
        [
          [1.787, 0.158, 0.166, 0.018],
          [1.809, 0.194, 0.202, 0.01],
          [1.911, 0.197, 0.204],
          [1.945, 0.149, 0.17],
          [1.971, 0.062, 0.073],
          [1.975, 0, 0],
        ],
        0.92,
        48,
      ),
    );
    for (let k = 0; k < 2; k++) {
      const cord = new T.TorusGeometry(0.207, 0.0175, 10, 72);
      cord.scale(1, 1.064, 1);
      add(
        0x110f15,
        cord,
        0,
        1.865 + k * 0.033,
        0.004,
        Math.PI / 2 - 0.052,
        0,
        -0.021,
      );
    }
    for (const j of [-1, 1]) {
      pipe(cloth, 0.014, [
        [0, 1.791, 0.219],
        [j * 0.09, 1.809, 0.204],
        [j * 0.177, 1.828, 0.131],
        [j * 0.206, 1.818, 0.039],
      ]);
    }
    // Taper the cheek line up to the sideburns, leaving space for the lips.
    const rows = [
      [1.489, 0, 0, 0.116],
      [1.502, 0.062, 0.082, 0.106],
      [1.521, 0.091, 0.107, 0.088],
      [1.558, 0.133, 0.139, 0.054],
      [1.588, 0.144, 0.153, 0.044],
      [1.612, 0.149, 0.154, 0.044],
      [1.67, 0.163, 0.164, 0.04],
      [1.735, 0.165, 0.165, 0.031],
      [1.796, 0.162, 0.17, 0.026],
    ];
    const cover = shell(rows, 0.74, 64);
    const p = cover.attributes.position,
      source = p.clone();
    for (let i = 0; i < p.count; i++) {
      const a = ((i % 64) * Math.PI) / 32;
      const side = Math.min(a, Math.PI * 2 - a);
      const y =
        1.585 +
        0.049 * Math.min(1, side / 0.82) +
        0.139 * Math.max(0, Math.min(1, (side - 0.82) / 0.55));
      if (p.getY(i) > y) {
        const k = rows.findIndex((r) => r[0] >= y);
        const t = (y - rows[k - 1][0]) / (rows[k][0] - rows[k - 1][0]);
        const l = (k - 1) * 64 + (i % 64),
          u = l + 64;
        p.setXYZ(
          i,
          source.getX(l) * (1 - t) + source.getX(u) * t,
          y,
          source.getZ(l) * (1 - t) + source.getZ(u) * t,
        );
      }
    }
    cover.computeVertexNormals();
    add(beard, cover);
    // Brow ridge, warm irises and individually shaped eyelids.
    for (const j of [-1, 1]) {
      const path = (points) => points.map(([x, y, z]) => [j * x, y, z]);
      oval(
        skin,
        0.155 * j,
        1.681,
        0.016,
        0.048,
        0.092,
        0.058,
        0,
        0.16 * j,
        -0.12 * j,
      );
      oval(0x975233, 0.176 * j, 1.685, 0.018, 0.012, 0.055, 0.032);
      oval(
        0x683d2b,
        0.066 * j,
        1.705,
        0.181,
        0.082,
        0.034,
        0.019,
        0,
        0.36 * j,
        0.07 * j,
      );
      oval(
        0xffe8cf,
        0.066 * j,
        1.706,
        0.185,
        0.068,
        0.022,
        0.017,
        0,
        0.36 * j,
        0.065 * j,
      );
      oval(0x573526, 0.067 * j, 1.706, 0.193, 0.024, 0.024, 0.011, 0, 0.32 * j);
      oval(hair, 0.067 * j, 1.706, 0.196, 0.015, 0.02, 0.01);
      oval(0xfff9e6, 0.067 * j - 0.004, 1.71, 0.201, 0.005, 0.005, 0.003);
      pipe(
        hair,
        0.0033,
        path([
          [0.031, 1.705, 0.196],
          [0.062, 1.719, 0.194],
          [0.101, 1.711, 0.171],
        ]),
      );
      pipe(
        hair,
        0.0075,
        path([
          [0.026, 1.738, 0.198],
          [0.049, 1.741, 0.197],
          [0.085, 1.75, 0.184],
          [0.112, 1.745, 0.158],
        ]),
      );

      oval(0xb26a45, 0.02 * j, 1.65, 0.21, 0.031, 0.023, 0.029);
      oval(0x603228, 0.017 * j, 1.645, 0.224, 0.014, 0.006, 0.009);
      pipe(
        beard,
        0.013,
        path([
          [-0.001, 1.625, 0.199],
          [0.035, 1.623, 0.197],
          [0.062, 1.615, 0.19],
          [0.081, 1.593, 0.178],
        ]),
      );
      pipe(
        edge,
        0.003,
        path([
          [0.008, 1.631, 0.21],
          [0.034, 1.629, 0.208],
          [0.065, 1.616, 0.201],
        ]),
      );
    }
    add(
      skin,
      shell(
        [
          [1.64, 0, 0, 0.209],
          [1.649, 0.022, 0.02, 0.215],
          [1.663, 0.022, 0.025, 0.213],
          [1.714, 0.014, 0.017, 0.197],
          [1.748, 0, 0, 0.188],
        ],
        0.86,
      ),
    );
    oval(0xa05841, 0, 1.6, 0.194, 0.097, 0.023, 0.016);
    pipe(0x52272a, 0.004, [
      [-0.052, 1.609, 0.192],
      [0, 1.604, 0.202],
      [0.052, 1.609, 0.192],
    ]);
    oval(beard, 0, 1.584, 0.199, 0.044, 0.018, 0.009);
  });
  // Overlapping fabric folds begin below the cord and flare over the shoulders.
  const pts = [],
    idx = [],
    N = 72;
  for (let row = 0; row <= 18; row++) {
    const f = row / 18;
    for (let k = 0; k <= N; k++) {
      const u = k / N,
        a = 1.02 + u * (Math.PI * 2 - 2.04);
      const edge = Math.abs(2 * u - 1);
      const ripple =
        Math.sin(13 * a + 0.6 * f) * 0.014 + Math.cos(a * 21 - f) * 0.006;
      const w = 0.205 + (0.065 + ripple) * Math.sin(f * 1.93);
      const drop = 0.668 - 0.362 * edge + 0.136 * Math.pow(edge, 11);
      let x = w * Math.sin(a) + ripple * f;
      let z = (0.227 + 0.11 * f + ripple * f) * Math.cos(a) - 0.03 * f;
      if (edge > 0.68) z += 0.067 * f;
      pts.push(x, 0.329 - f * drop, z);
      const i = row * (N + 1) + k;
      if (row && k) idx.push(i - N - 2, i - N - 1, i, i - N - 2, i, i - 1);
    }
  }
  const fabric = new T.BufferGeometry();
  fabric.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  fabric.setIndex(idx);
  fabric.computeVertexNormals();
  const drape = new T.Mesh(
    fabric,
    new T.MeshStandardMaterial({
      color: 0xf3f3f8,
      roughness: 0.98,
      side: T.DoubleSide,
    }),
  );
  drape.name = "ghutra";
  neck.add(drape);
}

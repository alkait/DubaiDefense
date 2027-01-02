import * as T from "three";
import { assembly, shell } from "./geometry";

const sides = [-1, 1],
  pearl = 0xfffcf5,
  linen = 0xebe6dd,
  dove = 0xb4b5bc,
  gold = 0xd3a967,
  flax = 0xe4cfaa,
  skin = 0xc88659,
  ink = 0x101522,
  navy = 0x223149,
  slate = 0x46566e,
  orange = 0xff681c,
  teal = 0x63ebec;

function block(add, c, x, y, z, w, h, d, ...angles) {
  add(c, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
}

function oval(add, c, x, y, z, w, h, d, ...angles) {
  add(c, new T.SphereGeometry(0.5, 10, 6).scale(w, h, d), x, y, z, ...angles);
}

// Fold shadows and local colour variations should stay fixed to the surface
// when the character turns, even without real-time shadows in the game.
function wash(mesh, shade) {
  const geo = mesh.geometry,
    { position: p } = geo.attributes;
  const colors = geo.attributes.color ?? new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3);
  const rgb = new T.Color();
  for (let i = 0; i < p.count; i++) {
    rgb.fromBufferAttribute(colors, i);
    shade(rgb, p.getX(i), p.getY(i), p.getZ(i), i);
    colors.setXYZ(i, rgb.r, rgb.g, rgb.b);
  }
  geo.setAttribute("color", colors);
}

// The black agal sits just above a folded brow. The two turns meet
// at a short knotted tie on the nape.
function headdress({ add, pipe }) {
  add(
    pearl,
    shell(
      [
        [1.789, 0.158, 0.153, 0.022],
        [1.795, 0.175, 0.177, 0.019],
        [1.808, 0.188, 0.192, 0.011],
        [1.829, 0.198, 0.195, 0.008],
        [1.859, 0.204, 0.203, 0.002],
        [1.906, 0.199, 0.201],
        [1.916, 0.196, 0.203],
        [1.928, 0.18, 0.19],
        [1.956, 0.118, 0.135, -0.006],
        [1.971, 0.061, 0.073, -0.01],
        [1.974, 0, 0],
      ],
      0.94,
      40,
    ),
  );
  for (const k of [0, 1]) {
    const cord = new T.TorusGeometry(0.207, 0.018, 8, 56).scale(1, 1.022, 1);
    add(0x16131d, cord, 0, 1.862 + k * 0.034, 0.003, Math.PI / 2 - 0.042, 0, -0.015);
  }
  for (const j of sides) {
    for (const k of [0, 1]) {
      const x = j * 0.022,
        y = 1.879;
      add(
        k ? 0x23212a : 0x110f17,
        new T.TorusGeometry(0.017, 0.009, 6, 12),
        x,
        y + k * 0.011,
        -0.212,
        Math.PI * 0.5,
        0,
        0.25 * j,
      );
    }
    pipe(0x211f28, 0.009, [
      [j * 0.021, 1.884, -0.218],
      [j * 0.036, 1.845, -0.244],
      [j * 0.046, 1.804, -0.251],
    ]);
    const x = j * 0.047;
    add(
      0x211f28,
      shell(
        [
          [1.765, 0, 0, -0.26],
          [1.766, 0.015, 0.012, -0.26],
          [1.801, 0.009, 0.009, -0.251],
          [1.811, 0.01, 0.01, -0.25],
        ],
        1,
        10,
      ),
      x,
    );
    // A single folded edge across the forehead, tucked into the sides.
    pipe(0xced0d6, 0.006, [
      [0, 1.782, 0.203],
      [0.072 * j, 1.799, 0.192],
      [0.146 * j, 1.814, 0.147],
      [0.171 * j, 1.809, 0.073],
    ]);
    pipe(pearl, 0.011, [
      [-0.003 * j, 1.791, 0.207],
      [0.072 * j, 1.808, 0.194],
      [0.146 * j, 1.824, 0.149],
      [0.171 * j, 1.818, 0.071],
    ]);
  }
}

// Match the trimmed beard to the contour of the cheeks. Leave a curved
// opening for the mouth and taper the sides up to the temples.
function beard(add) {
  const rows = [
    [1.482, 0, 0, 0.116],
    [1.498, 0.068, 0.082, 0.106],
    [1.522, 0.099, 0.109, 0.088],
    [1.558, 0.135, 0.142, 0.054],
    [1.588, 0.146, 0.158, 0.044],
    [1.612, 0.15, 0.156, 0.044],
    [1.67, 0.163, 0.164, 0.04],
    [1.735, 0.165, 0.165, 0.031],
    [1.796, 0.162, 0.17, 0.026],
  ];
  const cover = shell(rows, 0.78, 56),
    p = cover.attributes.position,
    source = p.clone();
  for (let i = 0; i < p.count; i++) {
    const a = ((i % 56) * Math.PI) / 28;
    const side = Math.min(a, Math.PI * 2 - a);
    const y =
      1.581 +
      0.059 * T.MathUtils.smoothstep(side, 0.21, 0.8) +
      0.13 * T.MathUtils.smoothstep(side, 0.87, 1.38);
    if (p.getY(i) > y) {
      const k = rows.findIndex((r) => r[0] >= y);
      const t = (y - rows[k - 1][0]) / (rows[k][0] - rows[k - 1][0]);
      const l = (k - 1) * 56 + (i % 56),
        u = l + 56;
      p.setXYZ(
        i,
        T.MathUtils.lerp(source.getX(l), source.getX(u), t),
        y,
        T.MathUtils.lerp(source.getZ(l), source.getZ(u), t),
      );
    }
  }
  cover.computeVertexNormals();
  add(0x301f1d, cover);
}

// Densely sampled face sections allow a soft shadow beneath the brow,
// a warmer cheek and a tapered highlight down the bridge of the nose.
function omarHead(neck, skin) {
  const hair = 0x251919,
    brow = 0x35211d;
  const head = assembly(neck, "head", [0, -1.51, 0], (kit) => {
    const { add, pipe } = kit;
    headdress(kit);
    add(
      skin,
      shell(
        [
          [1.507, 0, 0, 0.1],
          [1.529, 0.071, 0.072, 0.103],
          [1.562, 0.119, 0.111, 0.067],
          [1.61, 0.139, 0.138, 0.056],
          [1.65, 0.151, 0.155, 0.043],
          [1.676, 0.16, 0.163, 0.038],
          [1.706, 0.158, 0.159, 0.036],
          [1.739, 0.159, 0.165, 0.03],
          [1.761, 0.158, 0.168, 0.026],
          [1.784, 0.155, 0.167, 0.024],
          [1.841, 0.142, 0.154, 0.022],
          [1.886, 0.084, 0.106, 0.02],
          [1.9, 0, 0],
        ],
        0.81,
        48,
      ),
    );
    beard(add);
    for (const j of sides) {
      const mirror = (pts) => pts.map(([x, y, z]) => [j * x, y, z]);
      oval(add, skin, 0.155 * j, 1.681, 0.016, 0.048, 0.092, 0.058, 0, 0.16 * j, -0.12 * j);
      oval(add, 0x975233, 0.176 * j, 1.685, 0.018, 0.012, 0.055, 0.032);
      // The iris sits under the upper lid. A shared light point in both
      // eyes keeps the expression readable against the dark lashes.
      const x = 0.068 * j;
      oval(add, 0x6d3824, x, 1.706, 0.182, 0.089, 0.046, 0.021, 0, 0.38 * j, 0.08 * j);
      oval(add, 0xffefd9, x, 1.706, 0.186, 0.078, 0.032, 0.019, 0, 0.38 * j, 0.08 * j);
      oval(add, 0x4c2c1c, x, 1.706, 0.195, 0.033, 0.034, 0.009, 0, 0.36 * j);
      oval(add, 0x150f18, x, 1.708, 0.198, 0.022, 0.025, 0.009, 0, 0.36 * j);
      oval(add, 0xfff5d5, x - 0.005, 1.714, 0.203, 0.008, 0.008, 0.004);
      pipe(
        hair,
        0.0044,
        mirror([
          [0.029, 1.703, 0.197],
          [0.052, 1.719, 0.201],
          [0.079, 1.723, 0.189],
          [0.109, 1.713, 0.166],
        ]),
      );
      pipe(
        brow,
        0.009,
        mirror([
          [0.026, 1.736, 0.198],
          [0.055, 1.743, 0.193],
          [0.086, 1.756, 0.178],
          [0.113, 1.749, 0.154],
        ]),
      );
      pipe(
        brow,
        0.004,
        mirror([
          [0.027, 1.74, 0.199],
          [0.058, 1.75, 0.192],
          [0.086, 1.759, 0.176],
          [0.124, 1.743, 0.142],
        ]),
      );
      oval(add, 0xb36b43, 0.02 * j, 1.65, 0.21, 0.034, 0.022, 0.03);
      oval(add, 0x673224, 0.017 * j, 1.645, 0.224, 0.014, 0.006, 0.009);
      pipe(
        hair,
        0.013,
        mirror([
          [-0.002, 1.626, 0.198],
          [0.035, 1.624, 0.197],
          [0.062, 1.616, 0.19],
          [0.081, 1.589, 0.171],
        ]),
      );
    }
    add(
      skin,
      shell(
        [
          [1.64, 0, 0, 0.209],
          [1.649, 0.022, 0.02, 0.215],
          [1.663, 0.022, 0.026, 0.213],
          [1.714, 0.014, 0.017, 0.197],
          [1.748, 0, 0, 0.188],
        ],
        0.86,
        16,
      ),
    );
    oval(add, 0xa05841, 0, 1.6, 0.194, 0.093, 0.023, 0.016);
    pipe(0x562428, 0.0038, [
      [-0.05, 1.605, 0.192],
      [0, 1.608, 0.202],
      [0.051, 1.61, 0.192],
    ]);
    oval(add, hair, 0, 1.583, 0.199, 0.044, 0.018, 0.009);
  });
  wash(head, (c, x, y, z) => {
    if (c.r > 0.3 && c.b < 0.25) {
      const cheek = Math.exp(-((y - 1.663) ** 2 + (Math.abs(x) - 0.104) ** 2) / 0.0015);
      c.g *= 1 - 0.29 * cheek;
      c.b *= 1 - 0.12 * cheek;
      c.multiplyScalar(1 - 0.26 * Math.exp(-((y - 1.712) ** 2) / 0.0005));
      c.multiplyScalar(1 - 0.34 * T.MathUtils.smoothstep(y, 1.755, 1.79));
    } else if (y < 1.64 && c.r < 0.12) {
      c.multiplyScalar(0.7 + 0.47 * Math.sin(119 * x + 9 * y) + (0.84 * (y - 1.48)) / 0.16);
    }
  });
  ghutra(neck);
}

// The diamond-pattern selvedge is drawn once. UVs are bound to the
// original folds and travel with them through strides and kneeling.
function weave(veil) {
  const canvas = document.createElement("canvas");
  const width = (canvas.width = 512),
    height = (canvas.height = 512);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  if (veil) {
    for (let y = 0; y < 512; y += 12) {
      ctx.fillStyle = "#eae8e9";
      for (let x = (y / 12) % 2 ? 6 : 0; x < 512; x += 12) {
        ctx.fillRect(x, y, 4, 3);
      }
    }
  } else {
    // Double stitched seams on the flanks, plus the folded hem.
    ctx.fillStyle = "#c1bdba";
    ctx.fillRect(254, 0, 1.7, height);
    ctx.fillRect(260, 0, 1.7, height);
    ctx.fillRect(508, 0, 1, height);
    ctx.fillRect(0, 495, width, 1.8);
    ctx.fillRect(0, 505, width, 1.5);
    ctx.fillRect(0, 509, width, 3);
  }
  if (veil) {
    for (let j = 0; j < 3; j++) {
      ctx.save();
      if (j) {
        ctx.translate(j === 1 ? 0 : width, j === 1 ? 0 : height);
        ctx.rotate(j === 1 ? -Math.PI / 2 : Math.PI / 2);
        ctx.scale(-1, -0.5);
        ctx.translate(0, -height);
      }
      ctx.fillStyle = "#a19586";
      ctx.fillRect(0, 470, width, 2);
      ctx.fillRect(0, 502, width, 2);
      ctx.fillStyle = "#bcb9b4";
      ctx.fillRect(0, 476, width, 22);
      ctx.fillStyle = "#fffdf2";
      ctx.strokeStyle = "#faf5ec";
      ctx.lineWidth = j ? 2.5 : 1.9;
      const w = j ? 12 : 8;
      for (let i = 0; i < width; i += w) {
        ctx.beginPath();
        ctx.moveTo(i, 487);
        ctx.lineTo(i + w / 2, 477);
        ctx.lineTo(i + w, 487);
        ctx.lineTo(i + w / 2, 497);
        ctx.closePath();
        ctx.stroke();
        ctx.fillRect(i + w / 2 - 1.1, 484, 2.2, 6);
      }
      ctx.fillStyle = "#8f94a3";
      ctx.fillRect(0, 509, width, 3);
      ctx.restore();
    }
  }
  for (let x = 0; x < width; x += 3) {
    ctx.fillStyle = "#212c3b09";
    ctx.fillRect(x, 0, 1, height);
  }
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: 0.91,
    side: T.DoubleSide,
  });
}

function ghutra(neck) {
  const pts = [],
    idx = [],
    uv = [],
    tones = [];
  const n = 80,
    rows = 16;
  const tint = new T.Color();
  for (let row = 0; row <= rows; row++) {
    const f = row / rows;
    for (let k = 0; k <= n; k++) {
      const u = k / n,
        a = 0.94 + u * (Math.PI * 2 - 1.88);
      const edge = Math.abs(2 * u - 1),
        corner = edge ** 11;
      const folds =
        Math.cos(10 * a + 0.54 * f) + 0.4 * Math.cos(17 * a - f) + 0.3 * Math.sin(a * 22 + 1.7 * f);
      const ripple = Math.sin(1.98 * f) * folds;
      const flare = Math.sin(f * 2.3);
      const w = 0.206 + 0.063 * flare + 0.017 * ripple;
      const drop = 0.701 - 0.454 * edge + 0.249 * corner;
      const x = w * Math.sin(a) + f * (0.023 * Math.cos(a) - 0.008 * corner);
      const z =
        (0.221 + 0.103 * f + 0.022 * ripple) * Math.cos(a) -
        0.029 * f +
        f * 0.091 * T.MathUtils.smoothstep(edge, 0.57, 1);
      pts.push(x, 0.329 - f * drop, z);
      uv.push(u, 1 - f);
      const shade = 0.81 + 0.095 * ripple - 0.32 * (1 - f) ** 6 - 0.15 * corner + 0.065 * f;
      tint.setRGB(shade, shade * 1.017, shade * 1.061);
      tones.push(tint.r, tint.g, tint.b);
      const i = row * (n + 1) + k;
      if (row && k) idx.push(i - n - 2, i - 1, i, i - n - 2, i, i - n - 1);
    }
  }
  const fabric = new T.BufferGeometry();
  fabric.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  fabric.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  fabric.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  fabric.setIndex(idx);
  fabric.computeVertexNormals();
  const drape = new T.Mesh(fabric, weave(true));
  drape.name = "ghutra";
  neck.add(drape);
}

function tailor(mesh) {
  // Preserve the 48 samples per row used by the walking and fall rig.
  const geo = mesh.geometry,
    p = geo.attributes.position,
    uv = [];
  mesh.material = weave(false);
  wash(mesh, (c, x, y, z, i) => {
    const h = y + 0.94,
      u = (i % 48) / 48;
    const a = u * 2 * Math.PI;
    const fold = Math.cos(8 * a + 0.82 * h) + 0.5 * Math.sin(12 * a - 0.74 * h);
    const drape = 1 - T.MathUtils.smoothstep(h, 0.22, 1.17);
    const waist = Math.exp(-((h - 0.935) ** 2) / 0.029);
    const outline = 1 + 0.113 * drape - 0.084 * waist + 0.048 * fold * drape;
    p.setXYZ(i, x * outline, y, z * (outline - 0.014));
    uv.push(Math.min(u, 1 - u) * 2, (h - 0.108) / 1.386);
    const shade =
      0.88 -
      0.29 * waist +
      0.147 * fold * drape -
      0.15 * T.MathUtils.smoothstep(h, 1.28, 1.47) -
      0.106 * (1 - T.MathUtils.smoothstep(h, 0.108, 0.25));
    c.setRGB(shade, shade * 0.98, shade * 0.93);
  });
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
}

function shirt({ add, cylinder, pipe }) {
  cylinder(skin, 0, 1.5, 0, 0.087, 0.17);
  cylinder(dove, 0, 1.484, 0, 0.125, 0.011);
  cylinder(pearl, 0, 1.493, 0, 0.124, 0.015);
  for (const j of sides) {
    pipe(0xc0b6a9, 0.004, [
      [j * 0.026, 1.48, 0.121],
      [j * 0.029, 1.407, 0.16],
      [j * 0.029, 1.32, 0.178],
      [j * 0.029, 1.16, 0.18],
    ]);
  }
  for (const y of [1.18, 1.246, 1.312, 1.378]) cylinder(linen, 0, y, 0.18, 0.011, 0.017, "z", 0.012, 10);
  // Hand-braided tarboosha and tassel at the neck.
  for (const j of sides) {
    pipe(j < 0 ? flax : pearl, 0.009, [
      [0, 1.49, 0.121],
      [j * 0.008, 1.421, 0.177],
      [0.021 + j * 0.008, 1.325, 0.191],
      [0.04 + j * 0.008, 1.212, 0.202],
    ]);
  }
  for (let i = 0; i < 4; i++)
    cylinder(i % 2 ? linen : gold, 0.04, 1.234 - 0.011 * i, 0.202, 0.02, 0.011, "y", 0.02, 14);
  for (let i = -4; i <= 4; i++)
    add(
      i % 3 ? pearl : flax,
      new T.CylinderGeometry(0.004, 0.006, 0.152, 6),
      0.049 + i * 0.007,
      1.133,
      0.204 + 0.002 * (4 - Math.abs(i)),
      0,
      0,
      0.126 + i * 0.049,
    );
}

// The belt sits just below the rescue pack. Shift the pouches out toward
// the hips, leaving the back free for either mission's equipment.
function equipment({ add, round }) {
  add(
    ink,
    shell(
      [
        [0.855, 0.226, 0.168],
        [0.856, 0.276, 0.199],
        [0.872, 0.284, 0.207],
        [0.956, 0.278, 0.203],
        [0.968, 0.272, 0.195],
        [0.969, 0.228, 0.157],
      ],
      0.94,
      32,
    ),
  );
  add(
    navy,
    shell(
      [
        [0.875, 0.288, 0.21],
        [0.949, 0.282, 0.208],
      ],
      0.94,
      32,
    ),
  );
  round(slate, 0, 0.913, 0.211, 0.14, 0.092, 0.028, 0.012);
  round(ink, 0, 0.913, 0.227, 0.117, 0.067, 0.011, 0.005);
  for (const j of sides) {
    block(add, gold, j * 0.018, 0.913, 0.235, 0.043, 0.012, 0.009, 0, 0, j * 0.47);
    for (const k of sides) {
      block(add, slate, j * 0.119, 0.912, k * 0.194, 0.031, 0.116, 0.021, 0, k * j * 0.29);
      block(add, flax, j * 0.122, 0.943, k * 0.204, 0.033, 0.009, 0.009, 0, k * j * 0.29);
    }
    round(ink, j * 0.282, 0.887, -0.036, 0.103, 0.191, 0.163, 0.023);
    round(navy, j * 0.331, 0.895, -0.036, 0.063, 0.172, 0.146, 0.016);
    round(slate, j * 0.351, 0.935, -0.036, 0.038, 0.077, 0.149, 0.012);
    for (const k of sides) {
      block(add, ink, j * 0.36, 0.855, -0.036 + k * 0.045, 0.011, 0.087, 0.012);
      block(add, navy, j * 0.37, 0.911, -0.036 + k * 0.045, 0.004, 0.008, 0.041);
    }
    block(add, slate, j * 0.3, 0.93, -0.121, 0.061, 0.031, 0.007);
    block(add, ink, j * 0.37, 0.902, -0.036, 0.016, 0.117, 0.035);
    block(add, orange, j * 0.38, 0.89, -0.036, 0.009, 0.036, 0.047);
    for (const y of [0.877, 0.897]) block(add, gold, j * 0.3, y, -0.122, 0.045, 0.009, 0.012);
  }
  round(ink, 0, 0.905, -0.215, 0.137, 0.083, 0.037, 0.01);
  for (let i = -1; i <= 1; i++)
    block(add, orange, i * 0.029, 0.906, -0.234, 0.015, 0.036, 0.006, 0, 0, -0.38);
}

function sleeves(upper, j) {
  const sleeve = assembly(upper, "arm" + j, [j * 0.236, 0.468, 0], ({ add, round, cylinder }) => {
    add(
      pearl,
      shell(
        [
          [-0.355, 0, 0],
          [-0.339, 0.067, 0.063],
          [-0.306, 0.081, 0.079],
          [-0.259, 0.086, 0.092],
          [-0.242, 0.082, 0.087],
          [-0.177, 0.092, 0.089],
          [-0.09, 0.094, 0.096],
          [-0.026, 0.099, 0.1],
          [0.037, 0.088, 0.083],
          [0.071, 0.059, 0.067],
          [0.084, 0, 0],
        ],
        0.96,
        20,
      ),
    );
    cylinder(linen, 0, -0.227, 0, 0.089, 0.012, "y", 0.09);
    cylinder(0xd1c6b4, 0, -0.239, 0, 0.087, 0.007, "y", 0.088);
    // Woven patch on the outer sleeve, far enough below the hanging cloth.
    round(navy, j * 0.092, -0.144, 0, 0.022, 0.103, 0.146, 0.011);
    if (j > 0) {
      block(add, 0xd5202b, 0.106, -0.144, 0.046, 0.007, 0.074, 0.033);
      for (const [i, c] of [0x007746, 0xfafff9, 0x090c14].entries())
        block(add, c, 0.106, -0.119 - i * 0.025, -0.017, 0.007, 0.025, 0.093);
    } else {
      for (let i = -1; i <= 1; i++)
        block(add, i ? flax : orange, -0.105, -0.144, i * 0.031, 0.006, 0.058, 0.018, -0.38);
    }
  });
  assembly(sleeve, "elbow" + j, [0, -0.29, 0], (kit) => {
    const { add, cylinder } = kit;
    add(
      pearl,
      shell(
        [
          [-0.248, 0.057, 0.061],
          [-0.222, 0.082, 0.073],
          [-0.19, 0.086, 0.081],
          [-0.166, 0.078, 0.077],
          [-0.127, 0.087, 0.088],
          [-0.039, 0.089, 0.09],
          [0.006, 0.083, 0.081],
          [0.052, 0.059, 0.062],
          [0.075, 0, 0],
        ],
        0.94,
        20,
      ),
    );
    cylinder(linen, 0, -0.234, 0, 0.076, 0.041, "y", 0.068);
    cylinder(flax, 0, -0.248, 0, 0.071, 0.009, "y", 0.07);
    cylinder(gold, 0.074 * j, -0.231, 0, 0.014, 0.011, "x", 0.014, 12);
    glove(kit, j);
  });
}

// Local -Y points along the forearm, +Z toward the thumb. The knuckles
// wrap around the grip, with the forefinger a little farther forward.
function glove({ add, round, cylinder }, j) {
  cylinder(ink, 0, -0.263, 0, 0.061, 0.047, "y", 0.058);
  add(
    navy,
    shell(
      [
        [-0.395, 0.033, 0.041],
        [-0.369, 0.052, 0.062],
        [-0.311, 0.054, 0.065],
        [-0.278, 0.05, 0.055],
      ],
      0.75,
      12,
    ),
  );
  round(ink, j * 0.043, -0.332, 0, 0.033, 0.065, 0.114, 0.013);
  for (let k = 0; k < 4; k++) {
    const z = 0.049 - k * 0.031,
      y = -0.375 + 0.005 * k;
    oval(add, slate, j * 0.046, y + 0.024, z, 0.033, 0.033, 0.025);
    oval(add, ink, 0.023 * j, y, z, 0.072, 0.057, 0.034);
    oval(add, skin, -0.011 * j, y - 0.013, z, 0.063, 0.031, 0.03, 0, 0, -0.41 * j);
    oval(add, 0xb36f48, -0.038 * j, y + 0.003, z, 0.033, 0.047, 0.03, 0, 0, -0.37 * j);
  }
  oval(add, ink, -j * 0.024, -0.319, 0.049, 0.064, 0.081, 0.054, 0, 0, -j * 0.78);
  oval(add, skin, -j * 0.051, -0.348, 0.044, 0.037, 0.066, 0.038, 0.46, 0, -j * 0.37);
  if (j === 1) {
    cylinder(slate, 0, -0.272, 0, 0.066, 0.033);
    cylinder(ink, 0.062, -0.27, 0, 0.042, 0.029, "x");
    cylinder(gold, 0.079, -0.27, 0, 0.038, 0.006, "x");
    cylinder(ink, 0.083, -0.27, 0, 0.031, 0.005, "x");
    block(add, teal, 0.086, -0.26, 0.004, 0.003, 0.026, 0.004, 0.39);
    block(add, teal, 0.086, -0.273, -0.007, 0.003, 0.005, 0.019, -0.37);
  }
}

function sandals({ add, round, cylinder }, j) {
  cylinder(skin, 0, 0.053, 0, 0.056, 0.171, "y", 0.064);
  add(
    skin,
    shell(
      [
        [-0.051, 0.067, 0.139, 0.067],
        [-0.019, 0.072, 0.147, 0.069],
        [0.006, 0.069, 0.129, 0.057],
        [0.051, 0.063, 0.082, 0.022],
        [0.073, 0, 0, 0.012],
      ],
      0.73,
      16,
    ),
  );
  for (let k = 0; k < 5; k++) {
    const w = 0.036 - 0.004 * k;
    oval(add, skin, (k * 0.028 - 0.052) * j, -0.025, 0.215 - k * 0.005, w, 0.039, 0.052, 0, j * 0.092);
  }
  const leather = 0x4a3027;
  add(
    ink,
    shell(
      [
        [-0.088, 0, 0],
        [-0.088, 0.079, 0.165, 0.072],
        [-0.068, 0.084, 0.172, 0.072],
        [-0.05, 0.084, 0.173, 0.072],
        [-0.05, 0, 0, 0.072],
      ],
      0.57,
      18,
    ),
  );
  add(
    0x94694c,
    shell(
      [
        [-0.065, 0.085, 0.175, 0.072],
        [-0.055, 0.085, 0.175, 0.072],
      ],
      0.57,
      18,
    ),
  );
  for (const s of sides) {
    round(leather, 0.073 * s, -0.011, 0.116, 0.02, 0.103, 0.088, 0.009);
    round(leather, 0.065 * s, 0.005, 0.031, 0.018, 0.143, 0.046, 0.007, 0.58);
  }
  round(leather, 0, 0.03, 0.12, 0.163, 0.029, 0.092, 0.013, 0.266);
  round(0x624634, 0, 0.049, 0.118, 0.053, 0.02, 0.128, 0.008, 0.28);
  round(leather, 0, 0.063, 0.074, 0.148, 0.025, 0.039, 0.011, 0.26);
  block(add, gold, 0, 0.06, 0.112, 0.038, 0.008, 0.024, 0.28);
}

export function omar(root, upper, neck, garment) {
  omarHead(neck, skin);
  tailor(garment);
  assembly(upper, "body", [0, -0.94, 0], shirt);
  assembly(upper, "field belt", [0, -0.94, 0], equipment);
  for (const j of sides) {
    // The articulated leg guides the hem and has no visible mesh of its own.
    const leg = new T.Group(),
      knee = new T.Group();
    leg.name = "leg" + j;
    knee.name = "knee" + j;
    leg.position.set(j * 0.127, 0.89, 0);
    knee.position.y = -0.397;
    root.add(leg);
    leg.add(knee);
    assembly(knee, "foot" + j, [0, -0.405, 0], (kit) => sandals(kit, j));
    sleeves(upper, j);
  }
}

// The robe can twist independently around the hips. Keep the fabric
// inside the belt's elliptical inner surface as the torso leans forward.
const inverse = new T.Quaternion();
export function fitBelt(point, upper, y) {
  if (y < 0.37 || y > 1.22) return;
  inverse.copy(upper.quaternion).invert();
  point.x -= upper.position.x;
  point.applyQuaternion(inverse);
  // A high knee on a sideways stride should gather the skirt below the
  // waist, never pull the lower panel up and over the pouch fasteners.
  if (y < 0.82) point.y = Math.min(point.y, (y - 0.94) * 0.56);
  const r = (point.x / 0.263) ** 2 + (point.z / 0.189) ** 2;
  if (r > 1) {
    const edge = T.MathUtils.smoothstep(Math.abs(point.y + 0.027), 0.089, 0.198);
    const scale = T.MathUtils.lerp(1 / Math.sqrt(r), 1, edge);
    point.x *= scale;
    point.z *= scale;
  }
  point.applyQuaternion(upper.quaternion);
  point.x += upper.position.x;
}

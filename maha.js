import * as T from "three";
import { assembly, shell } from "./geometry";

const ink = 0x11152c,
  midnight = 0x1c2543,
  indigo = 0x2f4165,
  jade = 0x2ba7a2,
  gold = 0xe9b95e,
  brass = 0x96612e,
  sand = 0xffdea0,
  skin = 0xcd855b,
  palm = 0xbb724d,
  kohl = 0x21151e;
const sides = [-1, 1],
  tau = Math.PI * 2;

// The front and back seams are mirror lines. Lay out half a panel and
// mirror its UVs at the centre back to keep the animated rings continuous.
function embroidery() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  const ground = ctx.createLinearGradient(0, 0, 0, 1280);
  ground.addColorStop(0, "#273653");
  ground.addColorStop(0.29, "#1a233f");
  ground.addColorStop(0.8, "#232f4d");
  ground.addColorStop(1, "#283859");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, 768, 1280);
  const gilt = "#ebbf68",
    copper = "#a96f3d",
    thread = "#466187";
  function line(c, w, ...pts) {
    ctx.beginPath();
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  function diamond(x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x, y + h);
    ctx.fill();
  }
  // Narrow central placket, side panels and a woven selvedge.
  for (const [x, w, c] of [
    [0, 68, "#0e162c"],
    [30, 5, copper],
    [27, 4, gilt],
    [4, 4, thread],
    [385, 128, "#19213b"],
    [317, 6, thread],
    [453, 6, thread],
    [384, 4, copper],
    [768, 9, thread],
  ])
    line(c, w, [x, 0], [x, 1280]);
  for (const x of [0, 768]) {
    const s = x ? -1 : 1;
    line(thread, 5, [x, 670], [x + 88 * s, 1040], [x + 88 * s, 1250]);
    line(copper, 4, [x, 951], [x + 69 * s, 1122], [x + 69 * s, 1250]);
    for (let n = 0; n < 3; n++) {
      const y = 1136 - n * 67,
        r = 39 - n * 11;
      diamond(x, y, r, r, gilt);
      diamond(x, y, r * 0.76, r * 0.76, "#14223c");
      diamond(x, y, r * 0.43, r * 0.43, "#35b8aa");
    }
  }
  // Twin lines of couching meet a small knotted star on the back yoke.
  line("#18213b", 72, [473, 132], [622, 196], [768, 245]);
  line(thread, 12, [473, 132], [622, 196], [768, 245]);
  line(gilt, 4, [473, 117], [624, 181], [768, 230]);
  line(copper, 4, [473, 148], [621, 213], [768, 262]);
  diamond(768, 248, 63, 62, "#15203e");
  diamond(768, 248, 53, 53, gilt);
  diamond(768, 248, 45, 45, "#25334a");
  ctx.fillStyle = copper;
  ctx.fillRect(737, 217, 31, 62);
  diamond(768, 248, 40, 40, gilt);
  diamond(768, 248, 26, 26, "#125966");
  diamond(768, 248, 16, 16, "#4ac8b8");
  for (let n = 0; n < 3; n++) diamond(768, 334 + 34 * n, 14 - n * 3, 19 - n * 3, n ? copper : gilt);
  for (let i = 0; i < 4; i++) {
    const y = 310 + i * 58;
    diamond(0, y, 11, 14, gilt);
    diamond(0, y, 5, 7, "#162038");
  }
  line("#10192e", 64, [0, 1227], [768, 1227]);
  for (const [y, w, col] of [
    [1190, 5, thread],
    [1201, 4, gilt],
    [1258, 10, gilt],
    [1266, 3, copper],
  ])
    line(col, w, [0, y], [768, y]);
  for (let x = 0; x <= 768; x += 96) {
    diamond(x, 1227, 39, 26, gilt);
    diamond(x, 1227, 28, 18, "#17213d");
    diamond(x, 1227, 12, 13, "#41bcbe");
    diamond(x + 48, 1227, 7, 8, "#f8d996");
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function abaya(garment) {
  const g = garment.geometry;
  const p = g.attributes.position;
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) {
    const f = (i % 48) / 48,
      a = tau * f;
    const y = p.getY(i) + 0.94;
    const flare = 1 - T.MathUtils.smoothstep(y, 0.12, 1.11);
    const waist = Math.exp(-(((y - 1.04) / 0.22) ** 2));
    const pleat = 0.034 * Math.cos(12 * a + 0.76 * y) + 0.021 * Math.cos(7 * a - y);
    p.setX(i, p.getX(i) * (1 - 0.105 * waist + (0.192 + pleat) * flare));
    p.setZ(i, p.getZ(i) * (1 - 0.06 * waist + (0.131 + pleat) * flare));
    uv.setXY(i, Math.min(f, 1 - f) * 2, (y - 0.108) / 1.386);
  }
  g.setAttribute("uv", uv);
  g.computeVertexNormals();
  garment.material.color.setHex(0xffffff);
  garment.material.map = embroidery();
  garment.material.roughness = 0.81;
}

// Join successive contours around the face or neckline. Each ring spans
// a full turn and shares its first point with the previous fold's seam.
function folds(rows, sample, count = 48) {
  const positions = [],
    indices = [];
  rows.forEach((row, r) => {
    const offset = r * count;
    for (let i = 0; i < count; i++) {
      positions.push(...sample(row, (tau * i) / count));
      if (r) {
        const a = offset + i,
          b = offset + ((i + 1) % count);
        indices.push(a - count, b - count, a, a, b - count, b);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Taper a small curved line at both ends, for eyelids, brows and piping.
function stroke(add, c, points, widths, segments = 12) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const curve = new T.TubeGeometry(path, segments, 1, 6, false);
  const p = curve.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const centre = path.getPointAt(i / segments);
    const f = (i / segments) * (widths.length - 1);
    const n = Math.min(Math.floor(f), widths.length - 2);
    const r = T.MathUtils.lerp(widths[n], widths[n + 1], f - n);
    for (let j = i * 7; j < i * 7 + 7; j++) {
      const point = new T.Vector3().fromBufferAttribute(p, j).lerp(centre, 1 - r);
      p.setXYZ(j, point.x, point.y, point.z);
    }
  }
  add(c, curve);
}

function bead(add, c, x, y, z, w, h, d, ...angles) {
  add(c, new T.SphereGeometry(0.5, 12, 8).scale(w, h, d), x, y, z, ...angles);
}

// Shape the planes of the cheeks, bridge and chin directly in the face.
function complexion() {
  const head = shell(
    [
      [1.51, 0, 0, 0.125],
      [1.518, 0.046, 0.049, 0.124],
      [1.532, 0.068, 0.071, 0.109],
      [1.56, 0.102, 0.102, 0.083],
      [1.583, 0.121, 0.119, 0.071],
      [1.609, 0.137, 0.136, 0.057],
      [1.632, 0.145, 0.146, 0.049],
      [1.644, 0.149, 0.15, 0.046],
      [1.653, 0.151, 0.152, 0.045],
      [1.662, 0.152, 0.153, 0.044],
      [1.681, 0.155, 0.158, 0.039],
      [1.7, 0.156, 0.16, 0.037],
      [1.719, 0.157, 0.161, 0.036],
      [1.743, 0.157, 0.164, 0.034],
      [1.788, 0.143, 0.162, 0.025],
      [1.832, 0.123, 0.147, 0.018],
      [1.866, 0.077, 0.085, 0.011],
      [1.873, 0, 0],
    ],
    0.9,
    96,
  );
  const p = head.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i),
      z = p.getZ(i);
    if (z < 0.09) continue;
    const bump = (cx, cy, w, h) => Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
    const depth =
      0.021 * bump(0, 1.653, 0.025, 0.016) +
      0.021 * bump(0, 1.681, 0.018, 0.05) +
      0.018 * bump(0.021, 1.648, 0.013, 0.013) +
      0.006 * bump(0.091, 1.657, 0.04, 0.037) -
      0.004 * bump(0.068, 1.701, 0.043, 0.018);
    p.setZ(i, z + depth);
  }
  head.computeVertexNormals();
  return head;
}

// The eyelids follow the same arched surface as the whites of the eyes.
// The irises end at the lids, even when viewed in profile.
function eyes(neck, kit) {
  const { add } = kit,
    pos = [],
    uv = [],
    indices = [];
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const white = ctx.createLinearGradient(0, 0, 0, 128);
  white.addColorStop(0, "#af6c52");
  white.addColorStop(0.61, "#fff4dd");
  white.addColorStop(1, "#e2b9a0");
  ctx.fillStyle = white;
  ctx.fillRect(0, 0, 256, 128);
  const iris = ctx.createLinearGradient(0, 0, 0, 110);
  iris.addColorStop(0.31, "#29151f");
  iris.addColorStop(0.73, "#9c5129");
  iris.addColorStop(1, "#df994e");
  function disk(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  disk(128, 59, 58, "#301820");
  disk(128, 59, 48, iris);
  disk(128, 59, 35, "#180f19");
  disk(143, 42, 12, "#fff9ef");
  disk(111, 77, 5, "#e2aea2");
  const steps = 16;
  for (const j of sides) {
    const base = pos.length / 3;
    function point(t, v, dz = 0) {
      const x = 0.066 + 0.042 * t;
      const y = 1.697 + 0.005 * t + v;
      const z = 0.193 - 0.016 * t - 0.012 * t ** 2 - 20 * v ** 2;
      return [j * x, y, z + dz];
    }
    const top = (t) => 0.017 * (1 - t * t);
    const bottom = (t) => -0.012 * (1 - t * t);
    for (let row = 0; row <= 4; row++) {
      for (let i = 0; i <= steps; i++) {
        const t = (2 * i) / steps - 1;
        const v = T.MathUtils.lerp(bottom(t), top(t), row / 4);
        pos.push(...point(t, v));
        uv.push((1 + t * j) * 0.5, 0.5 + v / 0.042);
        if (i && row) {
          const a = base + row * (steps + 1) + i,
            b = a - steps - 1;
          if (j === 1) indices.push(b - 1, b, a, b - 1, a, a - 1);
          else indices.push(b - 1, a, b, b - 1, a - 1, a);
        }
      }
    }
    const line = (fn, z) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => point(t, fn(t), z));
    stroke(
      add,
      kohl,
      [...line(top, 0.001), point(1.29, 0.004)],
      [0.0006, 0.0027, 0.0036, 0.0041, 0.0045, 0.004, 0.0001],
      18,
    );
    stroke(add, 0x763c32, line(bottom, 0.0006), [0.0008, 0.0018, 0.0019, 0.0024, 0.0032, 0.003]);
    stroke(
      add,
      0x352025,
      [
        [0.022 * j, 1.737, 0.196],
        [0.047 * j, 1.741, 0.195],
        [0.083 * j, 1.747, 0.181],
        [0.118 * j, 1.733, 0.151],
      ],
      [0.001, 0.007, 0.0067, 0.0046, 0.00025],
    );
    bead(add, 0x874437, j * 0.016, 1.644, 0.221, 0.011, 0.004, 0.006);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: 0.42 }));
  mesh.position.y = -1.51;
  mesh.name = "eyes";
  neck.add(mesh);
}

function face(neck, kit) {
  const { add } = kit;
  add(skin, complexion());
  eyes(neck, kit);
  stroke(
    add,
    0xa54a44,
    [
      [-0.043, 1.607, 0.192],
      [-0.013, 1.609, 0.197],
      [0, 1.606, 0.198],
      [0.013, 1.609, 0.197],
      [0.043, 1.607, 0.192],
    ],
    [0.0008, 0.006, 0.005, 0.006, 0.0008],
  );
  stroke(
    add,
    0xc65a52,
    [
      [-0.043, 1.607, 0.193],
      [0, 1.595, 0.197],
      [0.043, 1.607, 0.193],
    ],
    [0.0008, 0.0075, 0.0008],
  );
  stroke(
    add,
    0x622d2c,
    [
      [-0.044, 1.608, 0.193],
      [0, 1.601, 0.203],
      [0.044, 1.608, 0.193],
    ],
    [0.0006, 0.0026, 0.0006],
  );
}

// Wrap the shayla around an open face, then draw the outer layers back
// towards the nape. Swept ridges follow the direction of the wrap.
function shayla({ add }) {
  const section = ([w, h, z, sag, y, skew, gather], a) => {
    const s = Math.sin(a),
      c = Math.cos(a);
    const ripple = (0.004 * Math.sin(9 * a) + 0.002 * Math.sin(15 * a)) * gather;
    return [
      (w + ripple) * s * (1 + 0.08 * c),
      y + (h + ripple) * c + s * skew + 0.009 * Math.max(c, 0) ** 10,
      z - s * s * sag + skew * 0.67 * s,
    ];
  };
  const rows = [
    [0.108, 0.123, 0.128, 0.05, 1.664, 0, 0],
    [0.127, 0.136, 0.195, 0.073, 1.664, 0, 0],
    [0.136, 0.15, 0.199, 0.074, 1.664, 0, 0],
    [0.144, 0.157, 0.202, 0.074, 1.664, 0, 0],
    [0.145, 0.16, 0.202, 0.074, 1.664, 0, 0],
    [0.156, 0.168, 0.193, 0.077, 1.668, 0.003, 0.35],
    [0.162, 0.172, 0.189, 0.08, 1.669, 0.005, 0.5],
    [0.16, 0.178, 0.17, 0.077, 1.672, 0.007, 0.5],
    [0.174, 0.198, 0.169, 0.079, 1.683, 0.015, 0.8],
    [0.181, 0.206, 0.14, 0.077, 1.694, 0.024, 0.9],
    [0.175, 0.21, 0.104, 0.071, 1.695, 0.029, 0.9],
    [0.188, 0.224, 0.102, 0.074, 1.697, 0.03, 1],
    [0.194, 0.23, 0.063, 0.068, 1.7, 0.026, 1],
    [0.202, 0.237, 0, 0.027, 1.7, 0.016, 1],
    [0.201, 0.23, -0.066, 0.012, 1.697, 0.014, 1],
    [0.191, 0.215, -0.116, 0.008, 1.685, 0.02, 1],
    [0.162, 0.188, -0.144, 0.002, 1.675, 0.015, 1],
    [0.117, 0.142, -0.168, 0, 1.655, 0.015, 0.8],
    [0.058, 0.082, -0.18, 0, 1.64, 0.015, 0.6],
    [0, 0, -0.182, 0, 1.638, 0, 0],
  ];
  const layer = (c, first, last) => add(c, folds(rows.slice(first, last + 1), section, 64));
  layer(ink, 0, 3);
  layer(gold, 3, 4);
  layer(indigo, 4, 7);
  layer(midnight, 7, 10);
  layer(0x273659, 10, 19);
  // The bias folds sweep up from the nape towards the temples.
  const bias = ([offset, r], a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    const y = 1.675 + 0.099 * c + s * 0.026;
    const taper = 1 - T.MathUtils.smoothstep(c, -0.66, -0.32);
    const width = (r - 0.142) * taper + 0.142;
    return [s * width * 0.937, y + offset * taper, c * (width + 0.015) + 0.009 * s];
  };
  const wrap = [
    [-0.007, 0.159],
    [0.006, 0.211],
    [0.014, 0.22],
    [0.02, 0.221],
    [0.032, 0.222],
    [0.047, 0.215],
    [0.052, 0.224],
    [0.071, 0.23],
    [0.089, 0.22],
    [0.101, 0.224],
    [0.114, 0.217],
    [0.134, 0.199],
    [0.149, 0.145],
  ];
  const ribbon = (c, start, end) => add(c, folds(wrap.slice(start, end + 1), bias, 56));
  ribbon(midnight, 0, 2);
  ribbon(gold, 2, 3);
  ribbon(indigo, 3, 5);
  ribbon(0x253453, 5, 8);
  ribbon(0x324367, 8, 12);
  // A gold eight-pointed pin with a turquoise centre.
  bead(add, brass, 0.145, 1.606, 0.074, 0.035, 0.035, 0.052, 0, 0.87);
  for (const a of [0, Math.PI / 4]) {
    const pin = new T.BoxGeometry(0.044, 0.044, 0.01).rotateZ(a);
    add(gold, pin, 0.159, 1.606, 0.092, 0, 0.87);
  }
  bead(add, brass, 0.164, 1.606, 0.097, 0.043, 0.043, 0.012, 0, 0.87);
  bead(add, jade, 0.169, 1.606, 0.101, 0.031, 0.031, 0.012, 0, 0.87);
}

// A separate cowl rests on the shoulders so the head can turn while
// the back stays tucked clear of the radio pack.
function mantle({ add }) {
  const section = ([y, w, d, angle, drop], a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    const f = 0.006 * Math.sin(8 * a + y * 3) + 0.004 * Math.cos(12 * a);
    return [
      (w + f) * s,
      y + s * angle - c * c * drop * (c > 0 ? 1 : 0.36),
      (d + f) * c + 0.027 + 0.03 * Math.min(0, c),
    ];
  };
  const rows = [
    [1.423, 0.16, 0.131, 0.028, 0.106],
    [1.432, 0.219, 0.202, 0.031, 0.108],
    [1.438, 0.223, 0.207, 0.031, 0.108],
    [1.455, 0.239, 0.21, 0.03, 0.107],
    [1.482, 0.233, 0.194, 0.024, 0.102],
    [1.502, 0.21, 0.159, 0.02, 0.094],
    [1.502, 0.231, 0.193, 0.004, 0.079],
    [1.525, 0.222, 0.202, -0.006, 0.064],
    [1.554, 0.193, 0.179, -0.019, 0.054],
    [1.547, 0.171, 0.143, -0.017, 0.023],
    [1.596, 0.132, 0.128, 0, 0.022],
    [1.597, 0, 0, 0, 0],
  ];
  const band = (color, a, b) => add(color, folds(rows.slice(a, b + 1), section));
  band(ink, 0, 1);
  band(gold, 1, 2);
  band(midnight, 2, 5);
  band(indigo, 5, 8);
  band(midnight, 8, 11);
}

// Fingerless gloves. Keep the palms centred on the rig's two grip points.
function glove(add, j) {
  add(
    ink,
    shell(
      [
        [-0.393, 0, 0],
        [-0.386, 0.042, 0.048],
        [-0.357, 0.059, 0.055],
        [-0.31, 0.055, 0.054],
        [-0.288, 0.044, 0.049],
        [-0.256, 0.042, 0.042],
      ],
      0.73,
      14,
    ),
  );
  for (let i = 0; i < 4; i++) {
    const y = -0.312 - i * 0.022;
    bead(add, indigo, j * 0.045, y, 0.022, 0.043, 0.023, 0.072, 0, -j * 0.32);
    bead(
      add,
      i % 2 ? palm : skin,
      0,
      y - 0.004,
      0.053 - i * 0.004,
      0.071 - i * 0.005,
      0.024,
      0.03,
      0,
      -j * 0.1,
    );
  }
  bead(add, midnight, -j * 0.041, -0.315, -0.011, 0.057, 0.069, 0.078);
  bead(add, skin, -j * 0.045, -0.335, 0.028, 0.039, 0.065, 0.043, -0.71);
}

function sleeve(upper, j) {
  const arm = assembly(upper, "arm" + j, [j * 0.236, 0.468, 0], ({ add, cylinder }) => {
    add(
      midnight,
      shell(
        [
          [-0.371, 0, 0],
          [-0.346, 0.062, 0.07],
          [-0.299, 0.084, 0.084],
          [-0.263, 0.087, 0.09],
          [-0.245, 0.078, 0.079],
          [-0.216, 0.086, 0.087],
          [-0.119, 0.087, 0.09],
          [-0.025, 0.092, 0.105],
          [0.017, 0.087, 0.099],
          [0.066, 0.067, 0.058],
          [0.084, 0, 0],
        ],
        0.93,
        16,
      ),
    );
    // Woven shoulder patch with a tiny stacked chevron.
    cylinder(indigo, 0, -0.107, 0, 0.098, 0.078, "y", 0.102, 16);
    cylinder(gold, 0, -0.147, 0, 0.101, 0.008, "y", 0.102, 16);
    for (const s of sides) {
      add(sand, new T.BoxGeometry(0.011, 0.01, 0.041), j * 0.098, -0.101, 0.016 * s, 0.44 * s);
    }
  });
  assembly(arm, "elbow" + j, [0, -0.29, 0], ({ add, cylinder }) => {
    add(
      0x253252,
      shell(
        [
          [-0.267, 0.064, 0.062],
          [-0.184, 0.069, 0.068],
          [-0.143, 0.081, 0.079],
          [-0.101, 0.089, 0.087],
          [-0.082, 0.084, 0.084],
          [-0.048, 0.091, 0.091],
          [0, 0.084, 0.082],
          [0.05, 0.053, 0.047],
          [0.063, 0, 0],
        ],
        0.93,
        16,
      ),
    );
    cylinder(ink, 0, -0.228, 0, 0.074, 0.108, "y", 0.064, 16);
    for (const y of [-0.179, -0.263, -0.275])
      cylinder(gold, 0, y, 0, y > -0.2 ? 0.077 : 0.069, 0.008, "y", undefined, 16);
    if (j === 1) {
      cylinder(brass, 0.066, -0.222, 0, 0.036, 0.017, "x", 0.036, 12);
      cylinder(sand, 0.075, -0.222, 0, 0.033, 0.008, "x", 0.033, 12);
      cylinder(ink, 0.08, -0.222, 0, 0.028, 0.004, "x", 0.028, 12);
      add(jade, new T.BoxGeometry(0.004, 0.028, 0.006), 0.083, -0.222, 0, 0.47);
    }
    glove(add, j);
  });
}

function boots(root, j) {
  // The animated hem hides the leg bones. Leave their pivots in place
  // for the foot placement and recovery animations.
  const hip = new T.Group(),
    knee = new T.Group();
  hip.name = "leg" + j;
  hip.position.set(j * 0.127, 0.89, 0);
  knee.name = "knee" + j;
  knee.position.y = -0.397;
  root.add(hip);
  hip.add(knee);
  assembly(knee, "foot" + j, [0, -0.405, 0], ({ add, cylinder }) => {
    add(
      ink,
      shell(
        [
          [-0.061, 0.085, 0.168, 0.068],
          [-0.032, 0.086, 0.163, 0.068],
          [0.013, 0.081, 0.151, 0.057],
          [0.036, 0.076, 0.123, 0.035],
          [0.063, 0.071, 0.082, 0],
          [0.152, 0.068, 0.074, 0],
          [0.167, 0, 0],
        ],
        0.6,
        16,
      ),
    );
    add(
      0x323a4f,
      shell(
        [
          [-0.088, 0, 0, 0.071],
          [-0.087, 0.086, 0.16, 0.071],
          [-0.071, 0.09, 0.17, 0.071],
          [-0.049, 0.089, 0.171, 0.071],
          [-0.043, 0.083, 0.156, 0.071],
        ],
        0.59,
        16,
      ),
    );
    cylinder(brass, j * 0.07, 0.054, -0.009, 0.022, 0.009, "x", 0.022, 8);
    for (let i = 0; i < 3; i++)
      add(
        i === 0 ? brass : indigo,
        new T.BoxGeometry(0.096, 0.008, 0.015),
        0,
        0.053 - i * 0.008,
        0.102 + i * 0.027,
        0.26,
      );
  });
}

export function maha(root, upper, neck, garment) {
  abaya(garment);
  assembly(upper, "body", [0, -0.94, 0], mantle);
  assembly(neck, "head", [0, -1.51, 0], (kit) => {
    face(neck, kit);
    shayla(kit);
  });
  for (const j of sides) {
    sleeve(upper, j);
    boots(root, j);
  }
}

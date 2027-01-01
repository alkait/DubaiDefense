import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { glow, gun } from "./models.js";
const coat = 0x151b32,
  skin = 0xba784f,
  gold = 0xe7ad52,
  metal = 0x42516a,
  black = 0x0d1221,
  red = 0xff450e;
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const plate = new RoundedBoxGeometry(1, 1, 1, 2, 0.24);
function form(rings, fold = 0) {
  const g = new T.LatheGeometry(
    rings.map(([r, y]) => new T.Vector2(r, y)),
    fold ? 48 : 16,
  );
  if (fold) {
    let p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let factor = 1 + fold * Math.cos(12 * Math.atan2(p.getX(i), p.getZ(i)));
      p.setXYZ(i, p.getX(i) * factor, p.getY(i), p.getZ(i) * factor);
    }
    g.computeVertexNormals();
  }
  return g;
}
const torso = form([
  [0, -0.5],
  [0.43, -0.499],
  [0.44, -0.32],
  [0.41, -0.17],
  [0.49, 0.21],
  [0.5, 0.337],
  [0.454, 0.405],
  [0.28, 0.489],
  [0, 0.5],
]);
const face = form([
  [0, -0.5],
  [0.24, -0.459],
  [0.39, -0.31],
  [0.488, -0.058],
  [0.5, 0.12],
  [0.44, 0.301],
  [0.29, 0.427],
  [0, 0.5],
]);
const skirt = form(
  [
    [0, -0.5],
    [0.5, -0.5],
    [0.45, -0.18],
    [0.34, 0.391],
    [0.333, 0.5],
    [0, 0.5],
  ],
  0.044,
);
const cube = new T.BoxGeometry(),
  round = new T.SphereGeometry(0.5, 12, 9),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  robe = new T.CylinderGeometry(0.32, 0.5, 1, 12);
const hiddenJoint = new T.MeshBasicMaterial({ visible: false });
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.74 });
function part(parent, name, x, y, z, draw) {
  const list = [];
  function add(c, x, y, z, w, h, d, geo = cube, angle = 0, rx = 0) {
    let g = (geo.index ? geo.toNonIndexed() : geo.clone())
      .scale(w, h, d)
      .rotateX(rx)
      .rotateZ(angle)
      .translate(x, y, z);
    const vals = new Float32Array(g.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < vals.length; i += 3) color.toArray(vals, i);
    g.setAttribute("color", new T.BufferAttribute(vals, 3));
    list.push(g);
  }
  draw(add);
  let m = new T.Mesh(mergeGeometries(list), mat);
  m.name = name;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
// Outfit, skin, hair, height, build and distinguishing accessories.
export const cast = [
  ["medic", 0x20999e, 0xb57049, 0x291b21, 0.94, 0.95, "cap"],
  ["driver", 0x234463, 0x76422f, 0x281c15, 1.04, 1.08, "beard"],
  ["doctor", 0xf4f7fa, 0x995731, 0x211612, 1.02, 1.04, "beard"],
  ["nurse", 0x72cde2, 0xc68b58, 0x372223, 0.96, 0.94, "cap"],
  ["patient", 0xa0beb0, 0xc4855c, 0xbab1ab, 0.97, 0.95, "grey"],
  ["surgeon", 0x173567, 0x6f4334, 0x201819, 1.07, 1.03, "cap"],
  ["emirati", 0xfff8ea, 0xa7653d, 0x282020, 1.06, 1.08, "ghutra"],
  ["abaya", 0x191825, 0xcf9468, 0x2c1e20, 0.945, 0.98, "scarf"],
  ["visitor", 0xae5827, 0xe4ac84, 0x6c4126, 1.01, 1.18, "glasses"],
  ["guest", 0x944368, 0x834524, 0x221b19, 0.97, 0.92, "bun"],
  ["porter", 0x315856, 0x855337, 0x35251b, 1.02, 1.14, "cap"],
  ["physician", 0xf8f8f8, 0xe4b090, 0x764133, 0.985, 0.96, "bun"],
];
const blade = new T.CylinderGeometry(0.035, 0.5, 1, 5);
const armor = new T.CylinderGeometry(0.5, 0.36, 1, 6);
function chassis(b) {
  b(black, 0, 1.26, -0.07, 0.31, 0.82, 0.34, armor);
  for (let i = 0; i < 5; i++) {
    b(metal, 0, 1.01 + i * 0.091, -0.017, 0.48 + i * 0.058, 0.048, 0.41, armor);
    b(red, 0, 1.035 + i * 0.091, 0.181, 0.036, 0.036, 0.032);
  }
  b(black, 0, 1.54, -0.018, 1.06, 0.46, 0.58, armor, 0, 0.16);
  for (let j of [-1, 1]) {
    b(
      0x313949,
      j * 0.256,
      1.525,
      0.152,
      0.5,
      0.319,
      0.315,
      armor,
      j * 0.48,
      -0.16,
    );
    b(0x141823, j * 0.313, 1.634, 0.261, 0.48, 0.111, 0.17, cube, j * 0.45);
    b(red, j * 0.264, 1.532, 0.333, 0.258, 0.031, 0.039, cube, j * 0.48);
    b(
      metal,
      j * 0.187,
      1.759,
      -0.227,
      0.103,
      0.87,
      0.105,
      blade,
      -j * 0.4,
      -0.58,
    );
    b(
      0x171922,
      j * 0.38,
      1.678,
      -0.21,
      0.177,
      0.68,
      0.18,
      blade,
      -j * 0.69,
      -0.51,
    );
    for (let n = 0; n < 3; n++)
      b(
        black,
        j * (0.195 + n * 0.075),
        1.469 - n * 0.11,
        0.005,
        0.058,
        0.415,
        0.082,
        cyl,
        j * 0.34,
      );
  }
  b(black, 0, 1.76, 0.14, 0.244, 0.445, 0.271, armor, 0, 0.86);
}
function skull(b) {
  b(0x151a25, 0, 0, 0, 0.445, 0.49, 0.49, armor, 0, 0.22);
  b(0x373e4b, 0, 0.092, -0.018, 0.48, 0.188, 0.6, armor, 0, 0.23);
  b(black, 0, -0.034, 0.174, 0.364, 0.267, 0.245, plate);
  for (let j of [-1, 1]) {
    b(red, j * 0.094, 0.013, 0.302, 0.157, 0.042, 0.04, cube, j * 0.3);
    b(0x424452, j * 0.12, 0.075, 0.279, 0.235, 0.063, 0.096, armor, j * 0.36);
    b(
      0x282d39,
      j * 0.154,
      -0.15,
      0.19,
      0.117,
      0.354,
      0.156,
      blade,
      -j * 0.29,
      -0.4,
    );
    b(
      black,
      j * 0.179,
      0.172,
      -0.124,
      0.105,
      0.49,
      0.135,
      blade,
      -j * 0.36,
      -0.6,
    );
    for (let i = 0; i < 3; i++)
      b(
        0x93948e,
        j * (0.026 + i * 0.037),
        -0.13,
        0.285,
        0.022,
        0.14 - i * 0.016,
        0.026,
        cube,
        j * 0.16,
      );
  }
}

function wrappedHead(b, skin) {
  const white = 0xf9fbff,
    shade = 0xdfe6f0;
  b(0x211c20, 0, 1.733, -0.028, 0.349, 0.342, 0.316, round);
  b(white, 0.012, 1.876, -0.009, 0.393, 0.238, 0.411, round, -0.13);
  for (let n = 0; n < 4; n++) {
    b(
      n % 2 ? white : shade,
      0.004,
      1.805 + n * 0.029,
      -0.003,
      0.434 - n * 0.012,
      0.097,
      0.445 - n * 0.007,
      round,
      0.145 - n * 0.089,
      -0.27 + n * 0.056,
    );
  }
  b(white, 0.102, 1.752, -0.207, 0.214, 0.144, 0.163, round, -0.25);
  for (let j of [-1, 1]) {
    b(0x2f2020, j * 0.14, 1.628, 0.068, 0.04, 0.158, 0.096, round, -j * 0.26);
    b(0x302021, j * 0.096, 1.581, 0.111, 0.088, 0.104, 0.13, round, -j * 0.64);
    b(skin, j * 0.161, 1.683, 0.015, 0.048, 0.089, 0.049, round);
  }
  b(0x302021, 0, 1.551, 0.122, 0.207, 0.078, 0.138, round);
  b(0x302021, 0, 1.626, 0.194, 0.142, 0.019, 0.026, round);
}
// One fabric surface from the ankle hem to the neckline. Each row specifies
// height, half-width and depth. The front and back hang clear of the hips.
const cut = [
  [0.108, 0.286, 0.216],
  [0.124, 0.286, 0.216],
  [0.151, 0.285, 0.215],
  [0.24, 0.282, 0.214],
  [0.37, 0.278, 0.208],
  [0.53, 0.274, 0.204],
  [0.69, 0.27, 0.198],
  [0.82, 0.266, 0.194],
  [0.96, 0.263, 0.19],
  [1.08, 0.26, 0.187],
  [1.22, 0.259, 0.184],
  [1.34, 0.268, 0.178],
  [1.405, 0.279, 0.16],
  [1.449, 0.261, 0.142],
  [1.485, 0.146, 0.112],
  [1.494, 0.078, 0.079],
];
const sides = 48;
const garments = new WeakMap();
function makeKandura(color) {
  const geo = new T.BufferGeometry(),
    verts = [],
    idx = [];
  for (let i = 0; i < cut.length; i++) {
    const [y, w, d] = cut[i];
    for (let k = 0; k < sides; k++) {
      const a = (k * 2 * Math.PI) / sides;
      const fold =
        1 +
        (0.024 * Math.cos(9 * a + y * 0.6) +
          0.015 * Math.sin(14 * a - y * 0.83)) *
          (1 - T.MathUtils.smoothstep(y, 1.12, 1.48));
      verts.push(Math.sin(a) * w * fold, y - 0.94, Math.cos(a) * d * fold);
      const p = i * sides + k,
        q = i * sides + ((k + 1) % sides);
      if (i) idx.push(p - sides, q - sides, p, p, q - sides, q);
    }
  }
  geo.setIndex(idx);
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: 0.94, side: T.DoubleSide }),
  );
  mesh.name = "kandura";
  return mesh;
}
const pt = new T.Vector3(),
  turned = new T.Vector3();
function drapeKandura(mesh, upper, twist, run, side) {
  let rest = garments.get(mesh);
  if (!rest) {
    rest = mesh.geometry.attributes.position;
    garments.set(mesh, rest);
    mesh.geometry = mesh.geometry.clone();
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  }
  const geo = mesh.geometry,
    pos = geo.attributes.position;
  mesh.position.y = upper.position.y;
  for (let i = 0; i < cut.length; i++) {
    const y = cut[i][0],
      chest = T.MathUtils.smoothstep(y, 0.58, 1.26);
    const lower = 1 - T.MathUtils.smoothstep(y, 0.1, 0.94);
    for (let k = i * sides; k < (i + 1) * sides; k++) {
      pt.fromBufferAttribute(rest, k);
      turned.copy(pt).applyQuaternion(upper.quaternion);
      turned.x += upper.position.x;
      pt.lerp(turned, chest);
      // Let the leading knee carry the fabric forward without widening the hem.
      pt.z +=
        lower *
        (pt.z * (0.15 * run + 0.38 * Math.abs(twist)) + pt.x * twist * 0.45);
      pt.x += lower * (twist * 0.026 + side * 0.072);
      pt.y += lower * (0.041 * run + 0.043 * pt.x * twist);
      pos.setXYZ(k, pt.x, pt.y, pt.z);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

const templates = new Map();
export function actor(type) {
  if (templates.has(type)) return templates.get(type).clone();
  const civilian = cast.find((c) => c[0] === type);
  const root = new T.Group(),
    bot = type === "bot",
    local = type === "Omar" || type === "Maha";
  const [, fabric, skin, hair, height, width, detail] = civilian || [
    type,
    bot ? metal : type === "Maha" ? coat : 0xf7f4eb,
    0xbc7749,
    0x2c1b1b,
    1,
    1,
    type === "Maha" ? "scarf" : "ghutra",
  ];
  const draped = !bot && ["scarf", "ghutra"].includes(detail),
    female = detail === "scarf",
    doctor = ["doctor", "physician"].includes(type);
  const longShirt = detail === "ghutra";
  const upper = new T.Group();
  upper.name = "upper";
  upper.position.y = 0.94;
  root.add(upper);
  const body = part(upper, "body", 0, -0.94, 0, (b) => {
    if (bot) chassis(b);
    else {
      if (!longShirt) b(fabric, 0, 1.145, 0, 0.5, 0.706, 0.32, torso);
      if (!local) {
        if (doctor) {
          b(fabric, 0, 0.93, 0, 0.55, 0.61, 0.354, robe);
          b(0x91b0c8, 0, 1.365, 0.147, 0.182, 0.26, 0.038, plate);
          b(0x344562, 0, 1.28, 0.177, 0.055, 0.32, 0.026, plate);
          for (let j of [-1, 1])
            b(
              0xe1e4e9,
              j * 0.089,
              1.309,
              0.18,
              0.066,
              0.374,
              0.043,
              plate,
              -j * 0.38,
            );
          b(0x118074, 0.137, 1.315, 0.182, 0.062, 0.061, 0.026, armor);
          for (let i = 0; i < 3; i++)
            b(0x848e9a, 0.143, 1.265 - 0.018 * i, 0.18, 0.11, 0.009, 0.02);
        } else if (detail === "cap") {
          for (let j of [-1, 1])
            b(
              0x145261,
              j * 0.053,
              1.407,
              0.151,
              0.025,
              0.17,
              0.018,
              cube,
              -j * 0.59,
            );
          b(0xffffff, 0.135, 1.31, 0.159, 0.105, 0.07, 0.018, plate);
          b(0x224c72, 0.135, 1.323, 0.17, 0.082, 0.017, 0.012);
          if (type === "medic") {
            b(0xeefefe, 0, 1.257, -0.15, 0.31, 0.28, 0.05, plate);
            b(0xd12226, 0, 1.26, -0.183, 0.058, 0.19, 0.02);
            b(0xd12226, 0, 1.26, -0.183, 0.19, 0.058, 0.02);
          }
        }
      }
      if (longShirt) {
        b(0xfbfafa, 0, 1.482, 0, 0.249, 0.057, 0.251, cyl);
        b(0xe5e1d7, 0, 1.307, 0.181, 0.031, 0.34, 0.018, plate);
        b(0xfdfbf4, 0.016, 1.277, 0.205, 0.022, 0.39, 0.025, cyl, 0.094);
        b(0xe2ded2, 0.033, 1.089, 0.21, 0.044, 0.105, 0.046, robe, 0.09);
      } else if (local) {
        b(0x283046, 0, 1.223, 0, 0.535, 0.51, 0.37, torso);
        for (let j of [-1, 1]) {
          b(
            0x415068,
            0.145 * j,
            1.29,
            0.152,
            0.074,
            0.377,
            0.049,
            plate,
            -0.13 * j,
          );
          b(
            0x415068,
            0.145 * j,
            1.29,
            -0.151,
            0.074,
            0.377,
            0.049,
            plate,
            -0.13 * j,
          );
        }
        b(gold, 0, 1.27, -0.198, 0.26, 0.026, 0.013, plate);

        b(black, 0, 0.976, 0, 0.48, 0.084, 0.345, cyl);
      }
      b(skin, 0, 1.503, 0, 0.165, 0.173, 0.177, cyl);
      b(skin, 0, 1.695, 0.038, 0.329, 0.417, 0.346, face);
      if (type === "Omar") wrappedHead(b, skin);
      else if (draped) {
        b(fabric, 0, 1.727, -0.031, 0.421, 0.466, 0.398, round);
        b(fabric, 0, 1.535, -0.149, 0.489, 0.652, 0.265, skirt);
        for (let j of [-1, 1])
          b(fabric, 0.171 * j, 1.644, 0.012, 0.084, 0.41, 0.2, round, 0.16 * j);
        if (!female) {
          b(black, 0, 1.869, 0, 0.452, 0.041, 0.418, cyl);
          b(black, 0, 1.83, 0, 0.45, 0.033, 0.41, cyl);
          b(0xffffff, 0, 1.889, 0, 0.411, 0.154, 0.389, round);
          b(0x382321, 0, 1.567, 0.096, 0.287, 0.168, 0.212, round);
          b(0x2f1811, 0, 1.627, 0.195, 0.132, 0.023, 0.027, round);
        } else {
          b(fabric, 0, 1.5, 0.026, 0.44, 0.181, 0.411, round);
          b(fabric, 0, 1.861, 0.061, 0.362, 0.112, 0.302, round);
        }
      } else {
        b(hair, 0, 1.84, 0, 0.36, 0.188, 0.363, round);
        b(hair, 0, 1.74, -0.084, 0.339, 0.28, 0.206, round);
        if (detail === "cap") {
          b(0x9bc9d7, 0, 1.845, 0, 0.402, 0.203, 0.421, round);
          b(0xc6e0eb, 0, 1.792, 0, 0.39, 0.038, 0.397, cyl);
        }
        if (detail === "beard") {
          b(hair, 0, 1.564, 0.091, 0.295, 0.162, 0.237, round);
          for (let j of [-1, 1])
            b(
              hair,
              0.129 * j,
              1.612,
              0.085,
              0.058,
              0.159,
              0.113,
              round,
              j * -0.29,
            );
        }
        if (detail === "bun")
          b(hair, 0, 1.819, -0.192, 0.23, 0.217, 0.24, round);
        if (detail === "glasses" || type === "physician") {
          for (let j of [-1, 1])
            b(black, j * 0.073, 1.71, 0.202, 0.126, 0.074, 0.02, plate);
          b(black, 0, 1.722, 0.208, 0.036, 0.014, 0.012);
        }
      }
      for (let j of [-1, 1]) {
        b(0xf0ddcc, 0.063 * j, 1.713, 0.193, 0.059, 0.024, 0.016, round);
        b(black, 0.061 * j, 1.713, 0.202, 0.025, 0.027, 0.012, round);
        b(black, 0.064 * j, 1.749, 0.19, 0.078, 0.012, 0.013, round, j * 0.083);
      }
      b(0xb6704b, 0, 1.679, 0.205, 0.042, 0.068, 0.048, round);
      b(0x723927, 0, 1.612, 0.199, 0.075, 0.016, 0.014, round);
    }
  });
  if (bot) {
    const head = part(upper, "skull", 0, 0.89, 0.295, skull);
    const eye = glow(red, 0.72);
    eye.position.set(0, 0.015, 0.337);
    head.add(eye);
  }
  if (type === "Omar") {
    part(upper, "tail", 0.102, 0.807, -0.198, (b) => {
      for (let i = 0; i < 3; i++)
        b(
          i === 1 ? 0xe9edf7 : 0xfafaff,
          0.026 * i,
          -0.188 + i * 0.015,
          -0.033 * i,
          0.17,
          0.47 - i * 0.038,
          0.048,
          skirt,
          0.38 - i * 0.16,
          0.19,
        );
    });
  }
  if (longShirt) root.add(makeKandura(fabric));
  else if (draped) {
    const cloth = part(root, "cloth", 0, 0.94, 0, (b) => {
      b(fabric, 0, -0.337, 0, 0.739, 0.925, 0.544, skirt);
      b(
        type === "Maha" ? gold : fabric,
        0,
        -0.789,
        0,
        0.743,
        0.022,
        0.547,
        cyl,
      );
    });
    // Morph only the lower folds. The waist stays attached through changes of direction.
    const geom = cloth.geometry,
      base = geom.attributes.position;
    geom.morphAttributes.position = [-1, 1].map((sign) => {
      const shape = base.clone();
      for (let i = 0; i < base.count; i++) {
        const x = base.getX(i),
          y = base.getY(i),
          z = base.getZ(i);
        const weight = Math.pow(Math.max(0, -y / 0.8), 1.8);
        shape.setXYZ(
          i,
          x + sign * weight * 0.042,
          y + weight * (0.025 + sign * x * 0.099),
          z + weight * (z * 0.74 + sign * x * 0.42),
        );
      }
      return shape;
    });
    cloth.updateMorphTargets();
  }
  if (local) {
    let weapon = gun.clone();
    weapon.name = "weapon";
    weapon.children
      .filter((m) => m.isSprite)
      .forEach((m) => (m.visible = false));
    weapon.rotation.set(0.08, Math.PI, 0);
    weapon.position.set(-0.12, 0.28, 0.47);
    weapon.scale.setScalar(0.24);
    upper.add(weapon);
  }
  for (let j of [-1, 1]) {
    const thigh = part(
      root,
      "leg" + j,
      j * (bot ? 0.218 : 0.127),
      0.89,
      0,
      (b) => {
        let c = bot ? metal : draped || detail === "cap" ? fabric : 0x26334a;
        b(
          c,
          0,
          -0.19,
          0,
          bot ? 0.297 : 0.21,
          0.437,
          bot ? 0.315 : 0.228,
          torso,
        );
        b(
          bot ? black : c,
          0,
          -0.396,
          0,
          bot ? 0.26 : 0.17,
          0.2,
          bot ? 0.27 : 0.17,
          round,
        );
      },
    );
    const shin = part(thigh, "knee" + j, 0, -0.397, 0, (b) => {
      let c = bot ? metal : draped || detail === "cap" ? fabric : 0x22324c;
      b(c, 0, -0.199, 0, bot ? 0.243 : 0.16, 0.418, bot ? 0.257 : 0.18, torso);
      if (bot) {
        b(0x272b37, 0, 0.032, 0.126, 0.251, 0.335, 0.192, armor);
        b(black, 0, -0.106, -0.128, 0.101, 0.42, 0.11, blade, 0, -0.69);
        b(red, 0, -0.214, 0.135, 0.041, 0.21, 0.032, plate);
      }
    });
    part(shin, "foot" + j, 0, -0.405, 0, (b) => {
      if (bot) {
        b(metal, 0, 0.028, 0, 0.211, 0.195, 0.225, armor);
        for (const side of [-1, 1])
          b(
            black,
            0.068 * side,
            -0.02,
            0.081,
            0.106,
            0.36,
            0.12,
            blade,
            Math.PI + 0.3 * side,
            -1.19,
          );
        return;
      }
      if (longShirt) {
        b(skin, 0, 0.049, 0, 0.124, 0.18, 0.136, cyl);
        b(skin, 0, -0.022, 0.07, 0.154, 0.079, 0.318, plate);
        b(0x291e1a, 0, -0.068, 0.07, 0.175, 0.044, 0.35, plate);
        b(0x422c22, 0, 0.019, 0.095, 0.174, 0.064, 0.113, plate);
        return;
      }
      b(black, 0, 0, 0.065, bot ? 0.331 : 0.19, 0.17, 0.36, plate);
      b(0x364150, 0, -0.065, 0.067, bot ? 0.34 : 0.195, 0.047, 0.37, plate);
    });
    if (longShirt) {
      thigh.material = shin.material = hiddenJoint;
    }
    const arm = part(
      upper,
      "arm" + j,
      j * (bot ? 0.496 : longShirt ? 0.236 : 0.26),
      0.468,
      0,
      (b) => {
        let radius = bot ? 0.254 : 0.162;
        b(fabric, 0, -0.102, 0, radius, 0.356, radius, torso);
        b(bot ? black : fabric, 0, -0.29, 0, radius, 0.179, radius, round);
        if (bot) {
          b(0x303746, 0, 0.049, 0, 0.467, 0.361, 0.477, armor, -j * 0.28);
          b(
            black,
            j * 0.11,
            0.167,
            -0.062,
            0.177,
            0.626,
            0.206,
            blade,
            -j * 0.79,
            -0.53,
          );
          b(red, 0, 0.037, 0.102, 0.431, 0.108, 0.322, round);
        } else b(fabric, 0, 0, 0, 0.175, 0.18, 0.193, round);
      },
    );
    part(arm, "elbow" + j, 0, -0.29, 0, (b) => {
      let radius = bot ? 0.254 : 0.162;
      b(fabric, 0, -0.151, 0, radius * 1.1, 0.304, radius, torso);
      b(bot ? black : skin, 0, -0.33, 0, 0.139, 0.181, 0.131, round);
      if (bot) {
        b(black, 0, -0.179, 0, 0.309, 0.39, 0.302, cyl);
        b(metal, 0, -0.324, 0, 0.32, 0.073, 0.317, cyl);
        b(red, 0, -0.377, 0, 0.19, 0.041, 0.196, cyl);
        for (let q of [-1, 0, 1]) {
          b(
            0x161820,
            q * 0.106,
            -0.536,
            0.06,
            0.072,
            0.418,
            0.087,
            armor,
            0.15 * q,
            -0.32,
          );
          b(
            0x8a929c,
            q * 0.126,
            -0.789,
            0.184,
            0.056,
            0.221,
            0.081,
            blade,
            Math.PI,
            -0.66,
          );
        }
      } else if (local) b(gold, 0, -0.251, 0, 0.165, 0.026, 0.161, cyl);
    });
  }
  if (bot) {
    part(root, "drive", 0, 0.72, -0.078, (b) => {
      b(black, 0, 0, 0, 0.67, 0.305, 0.83, plate);
      for (let j of [-1, 1]) {
        b(metal, j * 0.24, 0, 0, 0.177, 0.275, 0.92, armor, 0, 1.57);
        b(red, j * 0.24, 0, 0.454, 0.11, 0.094, 0.036, plate);
      }
    });
    for (const j of [-1, 1]) {
      const rear = root.getObjectByName("leg" + j).clone();
      rear.traverse((node) => (node.name = "rear" + node.name));
      root.add(rear);
    }
    root.scale.setScalar(1.28);
  } else root.scale.set(width, height, width);
  root.userData = { bot, local, draped: draped, civil: !!civilian };
  templates.set(type, root);
  return root.clone();
}
// Solve each two-link piston assembly from a planted toe and a fast recovery stroke.
function crawler(root, time, run, shoot, breath) {
  const phase = time / 6.283185,
    load = Math.pow(Math.cos(time), 12) * run;
  const height = 0.69 - 0.048 * load + 0.045 * shoot;
  root.getObjectByName("drive").position.y = height;
  const upper = root.getObjectByName("upper");
  upper.position.set(0, height + 0.096, 0);
  upper.rotation.set(
    0.46 - 0.34 * shoot + 0.07 * load,
    0.06 * Math.tanh(5 * Math.sin(time)) * run,
    0,
  );
  const head = root.getObjectByName("skull");
  head.rotation.set(
    -0.39 + 0.17 * shoot,
    0.22 * Math.tanh(6 * Math.sin(breath * 2.1)),
    0.13 * Math.sin(breath * 1.3),
  );
  head.children[0].scale.setScalar(0.69 + shoot * 0.93);
  for (const j of [-1, 1]) {
    const arm = root.getObjectByName("arm" + j),
      elbow = root.getObjectByName("elbow" + j);
    arm.rotation.set(
      -0.72 - shoot * (j === 1 ? 2.14 : 0.54),
      0,
      j * (0.36 + 0.31 * shoot),
    );
    elbow.rotation.set(-0.52 - 0.27 * shoot + 0.065 * load, 0, -j * 0.12);
    for (const front of [-1, 1]) {
      const prefix = front === 1 ? "" : "rear";
      const hip = root.getObjectByName(prefix + "leg" + j),
        knee = hip.children[0],
        foot = knee.children[0];
      const u = (phase + (j === front ? 0 : 0.5)) % 1,
        recovery = T.MathUtils.clamp((u - 0.56) / 0.44, 0, 1);
      const z =
        front * 0.12 +
        run *
          (0.327 -
            0.654 * Math.min(1, u / 0.56) +
            0.654 * recovery * recovery * (3 - 2 * recovery));
      const y = height - 0.084 - 0.21 * run * Math.sin(Math.PI * recovery);
      const x = j * (0.31 + 0.06 * Math.sin(Math.PI * recovery) * run);
      const bend =
        -front * 2 * Math.acos(Math.min(1, Math.hypot(x, y, z) / 0.802));
      const pitch = -Math.atan2(z, Math.hypot(x, y)) - bend * 0.5;
      hip.position.set(0.236 * j, height, front * 0.341 - 0.058);
      hip.rotation.set(pitch, 0, Math.atan2(x, y), "ZXY");
      knee.rotation.x = bend;
      foot.rotation.set(-pitch - bend, 0, -hip.rotation.z);
    }
  }
}
// Use opposing stride phases, with knee flexion on recovery and a level foot on contact.
export function pose(
  root,
  time,
  run = 1,
  shoot = 0,
  side = 0,
  lean = 0,
  breath = time,
) {
  const { local, bot, draped } = root.userData;
  if (bot) return crawler(root, time, run, shoot, breath);
  const tail = root.getObjectByName("tail");
  if (tail)
    tail.rotation.set(
      0.11 * run + 0.07 * Math.sin(time * 2) * run,
      0,
      -0.18 * lean + 0.093 * Math.sin(time) * run,
    );
  const wave = Math.sin(time),
    twist = wave * run;
  const bounce = run * (0.032 * Math.cos(2 * time) - 0.029);
  const upper = root.getObjectByName("upper");
  const sway = -0.023 * twist;
  upper.position.set(sway, 0.94 + bounce + 0.007 * Math.sin(breath * 2.35), 0);
  upper.rotation.set(
    0.109 * run + (local ? 0 : shoot * 0.39),
    twist * 0.104,
    -lean * 0.074 - side * 0.083,
  );
  if (local) {
    const weapon = root.getObjectByName("weapon");
    weapon.position.set(
      -0.12 - 0.018 * twist,
      0.28 + 0.014 * run * Math.cos(time * 2),
      0.47 - shoot * 0.108,
    );
    weapon.rotation.set(
      0.08 - 0.21 * run + shoot * 0.13,
      Math.PI + 0.054 * twist,
      -0.12 * run - lean * 0.09,
    );
  }
  const garment = draped && root.getObjectByName("kandura");
  if (garment) drapeKandura(garment, upper, twist, run, side);
  else if (draped) {
    const cloth = root.getObjectByName("cloth");
    cloth.position.set(sway, 0.94 + bounce, 0);
    cloth.rotation.set(
      0.065 * run,
      0.12 * twist + lean * 0.07,
      0.039 * twist - side * 0.08,
    );
    cloth.morphTargetInfluences[0] = Math.max(0, -twist);
    cloth.morphTargetInfluences[1] = Math.max(0, twist);
    cloth.scale.z = 1 + run * 0.26;
    cloth.scale.x = 1 + 0.084 * run;
    cloth.scale.y = 1 + bounce * 0.88;
  }
  let support = Infinity;
  for (let j of [-1, 1]) {
    const phase = time + (j < 0 ? Math.PI : 0),
      swing = j * twist;
    const flex =
      (0.12 + Math.pow(Math.max(0, Math.cos(phase + 0.38)), 1.5) * 1.19) * run;
    const thigh = root.getObjectByName("leg" + j),
      knee = root.getObjectByName("knee" + j),
      foot = root.getObjectByName("foot" + j);
    thigh.rotation.x =
      -swing * (garment ? 0.326 : draped ? 0.44 : 0.69) - flex * 0.53;
    thigh.rotation.z = -j * 0.035 - side * 0.16 * Math.sin(phase);
    thigh.position.y = 0.89 + bounce;
    // Use the lower sole as the support point through both halves of the step.
    const reach =
      (0.397 * Math.cos(thigh.rotation.x) +
        0.405 * Math.cos(thigh.rotation.x + flex)) *
      Math.cos(thigh.rotation.z);
    support = Math.min(support, thigh.position.y - reach - 0.087);
    knee.rotation.x = flex;
    foot.rotation.x =
      -(thigh.rotation.x + flex) * 0.78 + 0.16 * run * Math.cos(phase);
    const arm = root.getObjectByName("arm" + j);
    arm.position.z = 0.041 * swing;
    arm.rotation.x = local
      ? -0.69 + 0.17 * swing - shoot * 0.19
      : -0.05 + swing * 0.86 - shoot * 0.97;
    arm.rotation.z = local ? -j * 0.17 : j * 0.19;
    const elbow = root.getObjectByName("elbow" + j);
    elbow.rotation.x = local
      ? -1.15 - 0.12 * swing
      : -1.06 - 0.32 * run - shoot * 0.92;
    elbow.rotation.z = local ? -j * 0.44 : 0;
  }
  const settle = T.MathUtils.clamp(support, -0.07, 0.116);
  for (const part of root.children) part.position.y -= settle;
}

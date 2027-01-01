import { patient, breathe } from "./care";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { gun } from "./models.js";
import { robot, poseRobot } from "./robot";
const coat = 0x151b32,
  skin = 0xba784f,
  gold = 0xe7ad52,
  black = 0x0d1221;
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
const armor = new T.CylinderGeometry(0.5, 0.36, 1, 6);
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
const ankles = [new T.Vector3(), new T.Vector3()];
function garmentRest(mesh) {
  let rest = garments.get(mesh);
  if (!rest) {
    rest = mesh.geometry.attributes.position;
    garments.set(mesh, rest);
    mesh.geometry = mesh.geometry.clone();
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  }
  return rest;
}
function drapeKandura(mesh, upper, twist, run, side, weight, lift, forward) {
  const rest = garmentRest(mesh);
  const geo = mesh.geometry,
    pos = geo.attributes.position;
  mesh.position.y = upper.position.y;
  const [left, right] = ankles;
  const dz = right.z - left.z;
  const dx = right.x - left.x;
  for (let i = 0; i < cut.length; i++) {
    const y = cut[i][0],
      chest = T.MathUtils.smoothstep(y, 0.58, 1.26);
    const lower = 1 - T.MathUtils.smoothstep(y, 0.1, 0.94);
    const hip = Math.sin(Math.PI * T.MathUtils.smoothstep(y, 0.25, 1.39));
    const knee = Math.exp(-((y - 0.49) ** 2) / 0.042);
    for (let k = i * sides; k < (i + 1) * sides; k++) {
      pt.fromBufferAttribute(rest, k);
      turned.copy(pt).applyQuaternion(upper.quaternion);
      turned.x += upper.position.x;
      pt.lerp(turned, chest);
      // Keep the stance side low while the other knee pulls its half of the cloth up.
      const across = pt.x / 0.285;
      const recovery = run * 0.5 - across * weight * 0.5;
      const front = Math.max(0, pt.z / 0.2);
      pt.z +=
        lower *
          (pt.z * (0.21 * run + 0.45 * Math.abs(twist)) +
            across * twist * 0.135 -
            0.067 * recovery) +
        hip * (across * twist * 0.049 + forward * 0.032) +
        knee * front * (recovery * 0.128 + 0.03 * run);
      pt.x +=
        upper.position.x * (1 - chest) * (1 - lower) +
        lower * (twist * 0.04 + side * 0.092) +
        hip * weight * 0.024;
      pt.y +=
        lower *
          (0.023 * run +
            0.141 * recovery -
            lift * 0.64 +
            0.034 * across * twist) -
        hip * across * weight * 0.022;
      if (mesh.parent.userData.local && lower > 0) {
        // Wrap the hem around the segment joining both ankles, then blend into the knees.
        const ax = rest.getX(k),
          az = rest.getZ(k);
        const share = T.MathUtils.smoothstep(
          ax * (0.254 + dx) + az * dz,
          -0.072,
          0.072,
        );
        const ankleZ = left.z + share * dz;
        const raised = left.y + share * (right.y - left.y);
        const follow = 1 - T.MathUtils.smoothstep(y, 0.12, 0.76);
        pt.x = T.MathUtils.lerp(pt.x, ax + left.x + share * dx, follow);
        pt.z = T.MathUtils.lerp(pt.z, az + ankleZ * 0.735, follow);
        pt.y = T.MathUtils.lerp(
          pt.y,
          y - 0.94 - lift + 0.079 * run + raised * 0.233,
          follow,
        );
      }
      pos.setXYZ(k, pt.x, pt.y, pt.z);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

const templates = new Map();
export function actor(type) {
  if (type === "patient" && !templates.has(type))
    templates.set(type, patient());
  if (type === "bot" && !templates.has(type)) templates.set(type, robot());
  if (templates.has(type)) return templates.get(type).clone();
  const civilian = cast.find((c) => c[0] === type);
  const root = new T.Group(),
    local = type === "Omar" || type === "Maha";
  const [, fabric, skin, hair, height, width, detail] = civilian || [
    type,
    type === "Maha" ? coat : 0xf7f4eb,
    0xbc7749,
    0x2c1b1b,
    1,
    1,
    type === "Maha" ? "scarf" : "ghutra",
  ];
  const draped = ["scarf", "ghutra"].includes(detail),
    female = detail === "scarf",
    doctor = ["doctor", "physician"].includes(type);
  const longShirt = detail === "ghutra";
  const upper = new T.Group();
  upper.name = "upper";
  upper.position.y = 0.94;
  root.add(upper);
  const body = part(upper, "body", 0, -0.94, 0, (b) => {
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
  });
  const neck = new T.Group();
  neck.name = "neck";
  neck.position.y = 0.57;
  upper.add(neck);
  part(neck, "head", 0, -1.51, 0, (b) => {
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
      if (detail === "bun") b(hair, 0, 1.819, -0.192, 0.23, 0.217, 0.24, round);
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
  });
  if (type === "Omar") {
    part(neck, "tail", 0.102, 0.237, -0.198, (b) => {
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
    const thigh = part(root, "leg" + j, j * 0.127, 0.89, 0, (b) => {
      let c = draped || detail === "cap" ? fabric : 0x26334a;
      b(c, 0, -0.19, 0, 0.21, 0.437, 0.228, torso);
      b(c, 0, -0.396, 0, 0.17, 0.2, 0.17, round);
    });
    const shin = part(thigh, "knee" + j, 0, -0.397, 0, (b) => {
      let c = draped || detail === "cap" ? fabric : 0x22324c;
      b(c, 0, -0.199, 0, 0.16, 0.418, 0.18, torso);
    });
    part(shin, "foot" + j, 0, -0.405, 0, (b) => {
      if (longShirt) {
        b(skin, 0, 0.049, 0, 0.124, 0.18, 0.136, cyl);
        b(skin, 0, -0.022, 0.07, 0.154, 0.079, 0.318, plate);
        b(0x291e1a, 0, -0.068, 0.07, 0.175, 0.044, 0.35, plate);
        b(0x422c22, 0, 0.019, 0.095, 0.174, 0.064, 0.113, plate);
        return;
      }
      b(black, 0, 0, 0.065, 0.19, 0.17, 0.36, plate);
      b(0x364150, 0, -0.065, 0.067, 0.195, 0.047, 0.37, plate);
    });
    if (longShirt) {
      thigh.material = shin.material = hiddenJoint;
    }
    const arm = part(
      upper,
      "arm" + j,
      j * (longShirt ? 0.236 : 0.26),
      0.468,
      0,
      (b) => {
        let radius = 0.162;
        b(fabric, 0, -0.102, 0, radius, 0.356, radius, torso);
        b(fabric, 0, -0.29, 0, radius, 0.179, radius, round);
        b(fabric, 0, 0, 0, 0.175, 0.18, 0.193, round);
      },
    );
    part(arm, "elbow" + j, 0, -0.29, 0, (b) => {
      let radius = 0.162;
      b(fabric, 0, -0.151, 0, radius * 1.1, 0.304, radius, torso);
      b(skin, 0, -0.33, 0, 0.139, 0.181, 0.131, round);
      if (local) b(gold, 0, -0.251, 0, 0.165, 0.026, 0.161, cyl);
    });
  }
  root.scale.set(width, height, width);
  root.userData = { local, draped, civil: !!civilian };
  templates.set(type, root);
  return root.clone();
}
// Pause at hand contact for a recoverable hit. A fatal hit continues through
// the elbows and hips until the torso rests on the ground.
export const braceTime = 0.68;
const { smoothstep, lerp } = T.MathUtils;
function collapse(root, upper, neck, fall, breath) {
  const drop = smoothstep(fall, 0, 0.44);
  const brace = smoothstep(fall, 0.1, braceTime);
  const sink = smoothstep(fall, braceTime, 1.28);
  const settle = smoothstep(fall, 1.08, 1.46);
  const pitch = -0.63 * Math.sin(Math.PI * drop) - 0.12 * drop + 1.44 * sink;
  const hip = lerp(0.89, 0.5, drop) - 0.397 * (1 - Math.cos(1.32 * sink));
  // Keep the ankle just above the floor as the knee folds under the body.
  const shin = Math.acos(
    T.MathUtils.clamp((hip - 0.397 * Math.cos(pitch) - 0.1) / 0.405, -1, 1),
  );
  const breathLift = (1 - sink) * 0.008 * Math.sin(4.5 * breath);
  upper.position.y = hip + 0.05 - 0.044 * sink + breathLift;
  upper.rotation.x = 0.34 * drop + 0.96 * brace + 0.33 * sink - 0.045 * settle;
  upper.rotation.y = -0.15 * sink;
  upper.rotation.z = 0.1 * Math.sin(Math.PI * brace) - 0.055 * sink;
  neck.rotation.set(
    0.3 * drop - 0.45 * brace + 0.11 * sink,
    -1.22 * smoothstep(fall, 0.82, 1.23),
    0.06 * sink,
  );
  const tail = root.getObjectByName("tail");
  if (tail) tail.rotation.x = -0.54 * brace;
  for (const j of [-1, 1]) {
    const leg = root.getObjectByName("leg" + j);
    leg.position.y = hip;
    leg.rotation.set(pitch, 0, j * (0.1 * drop + (0.15 + j * 0.08) * sink));
    root.getObjectByName("knee" + j).rotation.x = shin - pitch;
    root
      .getObjectByName("foot" + j)
      .rotation.set(-shin + 0.22 * drop, 0, -leg.rotation.z);

    const arm = root.getObjectByName("arm" + j);
    const elbow = root.getObjectByName("elbow" + j);
    const reach = smoothstep(fall, 0.04 + j * 0.04, 0.55 + j * 0.045);
    const fold = smoothstep(fall, 0.71 + j * 0.04, 1.28 + j * 0.04);
    // Hands reach ahead, then the elbows spread as they take the weight.
    arm.rotation.x = lerp(
      arm.rotation.x,
      -upper.rotation.x + 0.21 - 0.18 * fold,
      reach,
    );
    arm.rotation.z = lerp(
      arm.rotation.z,
      j * (0.16 + (1 + j * 0.09) * fold),
      reach,
    );
    elbow.rotation.x = lerp(elbow.rotation.x, -0.5 - 1.1 * fold, reach);
    elbow.rotation.z *= 1 - reach;
  }
  const cloth =
    root.getObjectByName("kandura") || root.getObjectByName("cloth");
  if (cloth) foldClothing(cloth, upper, pitch, shin);
}

// Follow the chest, thigh and shin separately so a long hem can rest on
// the ground behind the knees. Each actor owns its deformed geometry.
function foldClothing(mesh, upper, pitch, shin) {
  const rest = garmentRest(mesh);
  mesh.position.copy(upper.position);
  mesh.rotation.set(0, 0, 0);
  mesh.scale.setScalar(1);
  const pos = mesh.geometry.attributes.position;
  for (let i = 0; i < rest.count; i++) {
    pt.fromBufferAttribute(rest, i);
    if (pt.y >= 0) pt.applyQuaternion(upper.quaternion);
    else {
      const length = -pt.y;
      const thigh = Math.min(0.44, length);
      const calf = length - thigh;
      const bend = lerp(pitch, shin, smoothstep(length, 0.29, 0.58));
      const angle = lerp(upper.rotation.x, bend, smoothstep(length, 0, 0.21));
      pt.y =
        -thigh * Math.cos(pitch) -
        calf * Math.cos(shin) -
        pt.z * Math.sin(angle);
      pt.z =
        -thigh * Math.sin(pitch) -
        calf * Math.sin(shin) +
        pt.z * Math.cos(angle);
    }
    pos.setXYZ(i, pt.x, Math.max(pt.y, 0.036 - mesh.position.y), pt.z);
  }
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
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
  drive = run,
  fall = 0,
) {
  const { local, bot, draped } = root.userData;
  if (root.userData.patient) return breathe(root, breath);
  if (bot) return poseRobot(root, time, run, shoot, breath);
  // Phase zero is ground contact. Weight transfers before each passing step.
  const wave = Math.cos(time + 0.36),
    twist = wave * run;
  const weight = Math.cos(time - 0.82) * run;
  const compression = Math.sin(2 * time) * run;
  const lift = local
    ? -0.068 * run - 0.055 * compression
    : run * (0.032 * Math.cos(2 * time) - 0.029);
  const forward = local ? drive : run;
  const sway = (local ? 0.058 : 0.028) * weight;
  const upper = root.getObjectByName("upper");
  upper.position.set(sway, 0.94 + lift + 0.009 * Math.sin(breath * 2.35), 0);
  const shoulderYaw = twist * (local ? 0.235 : 0.13);
  upper.rotation.set(
    local
      ? 0.235 * forward + 0.046 * compression - 0.065 * shoot
      : 0.109 * run + shoot * 0.39,
    shoulderYaw + (local ? lean * 0.155 : 0),
    0.088 * weight - lean * (0.05 + 0.15 * run) - side * 0.13,
    "YXZ",
  );
  const neck = root.getObjectByName("neck");
  neck.rotation.set(
    -0.76 * upper.rotation.x + 0.016 * Math.sin(2 * breath),
    -0.81 * shoulderYaw + lean * 0.084,
    -upper.rotation.z * 0.72,
  );
  const tail = root.getObjectByName("tail");
  if (tail)
    tail.rotation.set(
      0.31 * run + 0.115 * compression,
      0,
      -0.33 * lean + 0.24 * Math.sin(time - 0.38) * run,
    );
  if (local) {
    const weapon = root.getObjectByName("weapon");
    weapon.visible = !fall;
    weapon.position.set(
      -0.12 - 0.065 * twist,
      0.28 - 0.052 * run + 0.028 * compression,
      0.47 - shoot * 0.108,
    );
    weapon.rotation.set(
      0.08 - 0.21 * run + shoot * 0.13,
      Math.PI - shoulderYaw * 0.69,
      -0.12 * run - lean * 0.09,
    );
  }
  const garment = draped && root.getObjectByName("kandura");
  if (!garment && draped) {
    const cloth = root.getObjectByName("cloth");
    if (!fall && cloth.userData.folded) {
      cloth.geometry.attributes.position.copyArray(garments.get(cloth).array);
      cloth.geometry.attributes.position.needsUpdate = true;
      cloth.geometry.computeVertexNormals();
    }
    cloth.userData.folded = !!fall;
    cloth.position.set(sway, 0.94 + lift, 0);
    cloth.rotation.set(
      0.065 * run,
      0.12 * twist + lean * 0.07,
      0.039 * twist - side * 0.08,
    );
    cloth.morphTargetInfluences[0] = Math.max(0, -twist);
    cloth.morphTargetInfluences[1] = Math.max(0, twist);
    cloth.scale.z = 1 + run * 0.26;
    cloth.scale.x = 1 + 0.084 * run;
    cloth.scale.y = 1 + lift * 0.87;
  }
  let support = Infinity;
  for (let j of [-1, 1]) {
    const phase = time + (j < 0 ? Math.PI : 0),
      swing = j * twist;
    const thigh = root.getObjectByName("leg" + j),
      knee = root.getObjectByName("knee" + j),
      foot = root.getObjectByName("foot" + j);
    thigh.position.y = 0.89 + lift;
    if (local) {
      // The foot sweeps back under the hip, releases at the toes and folds up behind.
      const cycle = T.MathUtils.euclideanModulo(phase / (Math.PI * 2), 1);
      const recovery = T.MathUtils.clamp((cycle - 0.25) / 0.75, 0, 1);
      const arc = Math.sin(Math.PI * recovery);
      const heel = arc * arc * run * (1 + 0.49 * Math.cos(Math.PI * recovery));
      const reach =
        cycle < 0.25
          ? 0.4 - 3.2 * cycle
          : -0.4 * Math.cos(Math.PI * recovery) -
            0.175 * Math.sin(2 * Math.PI * recovery);
      const z = reach * run * (1 - 0.61 * Math.abs(side));
      const x = side * reach * -0.78;
      ankles[j > 0 ? 1 : 0].set(x, heel, z);
      const down = thigh.position.y - 0.088 - 0.25 * heel;
      const bend = 2 * Math.acos(Math.min(1, Math.hypot(x, down, z) / 0.802));
      const pitch = -Math.atan2(z, Math.hypot(x, down)) - bend * 0.5;
      thigh.position.x = j * 0.127 + sway * 0.68;
      thigh.rotation.set(pitch, 0, Math.atan2(x - sway * 0.65, down), "ZXY");
      knee.rotation.x = bend;
      foot.rotation.set(-pitch - bend + heel * 0.89, 0, -thigh.rotation.z);
    } else {
      const flex =
        (0.12 + Math.pow(Math.max(0, Math.cos(phase + 0.38)), 1.5) * 1.19) *
        run;
      thigh.rotation.x = -swing * (draped ? 0.44 : 0.69) - flex * 0.53;
      thigh.rotation.z = -j * 0.035 - side * 0.16 * Math.sin(phase);
      const reach =
        (0.397 * Math.cos(thigh.rotation.x) +
          0.405 * Math.cos(thigh.rotation.x + flex)) *
        Math.cos(thigh.rotation.z);
      support = Math.min(support, thigh.position.y - reach - 0.087);
      knee.rotation.x = flex;
      foot.rotation.x =
        -(thigh.rotation.x + flex) * 0.78 + 0.16 * run * Math.cos(phase);
    }
    const arm = root.getObjectByName("arm" + j);
    arm.position.z = 0.041 * swing;
    arm.rotation.x = local
      ? -0.69 + 0.29 * swing + run * 0.13 - shoot * 0.19
      : -0.05 + swing * 0.86 - shoot * 0.97;
    arm.rotation.z = local ? -j * 0.17 : j * 0.19;
    const elbow = root.getObjectByName("elbow" + j);
    elbow.rotation.x = local
      ? -1.15 - 0.24 * swing
      : -1.06 - 0.32 * run - shoot * 0.92;
    elbow.rotation.z = local ? -j * 0.44 : 0;
  }
  if (fall) return collapse(root, upper, neck, fall, breath);
  if (garment)
    drapeKandura(garment, upper, twist, run, side, weight, lift, forward);
  if (local) return;
  const settle = T.MathUtils.clamp(support, -0.07, 0.116);
  for (const part of root.children) part.position.y -= settle;
}

// The four family members behind the glass have individual reactions.
export function waitingFamily(root, index, time) {
  const beat = time + index * 1.18;
  const look = Math.sin(beat * 2.2);
  const cower = index === 2;
  pose(root, beat, 0, 0, 0, 0, beat, 0, cower ? 0.39 + 0.018 * look : 0);
  const neck = root.getObjectByName("neck");
  neck.rotation.y = 0.52 * look;
  root.rotation.y = [0, 1.35, 0.72, -1.28][index];
  if (cower) {
    neck.rotation.x = 0.24;
    return;
  }
  for (const side of [-1, 1]) {
    const arm = root.getObjectByName("arm" + side);
    const elbow = root.getObjectByName("elbow" + side);
    if (index === 0) {
      // Two quick knocks, then draw back and listen.
      const cycle = time % 3.2;
      const knock = cycle < 0.72 ? Math.sin((cycle * Math.PI) / 0.36) ** 2 : 0;
      arm.rotation.x = -1.08 - 0.26 * (side < 0 ? knock : 0.8);
      elbow.rotation.x = -1.2 + 0.75 * (side < 0 ? knock : 0.8);
      arm.rotation.z = side * 0.16;
    } else {
      arm.rotation.x = -0.55 + 0.13 * look;
      elbow.rotation.x = index === 1 ? -1.93 : -1.06;
      elbow.rotation.z = -side * 0.45;
    }
  }
}

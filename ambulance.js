import * as T from "three";
import { assembly, alloy, shell } from "./geometry";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const white = 0xf6f9fa,
  red = 0xc62830,
  glass = 0x183144,
  trim = 0x253340,
  silver = 0xa2afba,
  rubber = 0x101621;
const sides = [-1, 1],
  half = Math.PI / 2;
const steelBolt = 0x526274;
function decal(paint) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  paint(canvas.getContext("2d"));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const nameplate = decal((g) => {
  g.fillStyle = "#bd1d28";
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "white";
  g.font = "900 149px sans-serif";
  g.textAlign = "center";
  g.fillText("AMBULANCE", 512, 184, 952);
});
const chevrons = decal((g) => {
  g.fillStyle = "#fdd264";
  g.fillRect(0, 0, 1024, 256);
  g.lineWidth = 91;
  g.strokeStyle = "#d02228";
  for (let i = -400; i < 400; i += 188) {
    g.beginPath();
    g.moveTo(0, i + 380);
    g.lineTo(512, i);
    g.lineTo(1024, i + 380);
    g.stroke();
  }
});
function sign(parent, map, w, h, x, y, z, ry = 0) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  parent.add(mesh);
  return mesh;
}
function lamp(parent, x, y, z, w, h, d, color) {
  const light = new T.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, 0.057),
    new T.MeshBasicMaterial({ color }),
  );
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}

// Profile of the cab glass in the YZ plane. Keep the front pillar aligned
// with the windshield as the cab narrows towards the roof.
function sideWindow() {
  const shape = new T.Shape();
  shape.moveTo(-2.83, 1.67);
  shape.lineTo(-1.48, 1.67);
  shape.quadraticCurveTo(-1.38, 1.67, -1.38, 1.78);
  shape.lineTo(-1.38, 2.48);
  shape.quadraticCurveTo(-1.38, 2.58, -1.48, 2.58);
  shape.lineTo(-2.03, 2.58);
  shape.quadraticCurveTo(-2.15, 2.58, -2.21, 2.5);
  shape.lineTo(-2.89, 1.81);
  shape.quadraticCurveTo(-3.02, 1.67, -2.83, 1.67);
  return new T.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelThickness: 0.009,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 4,
  });
}
// Reserve the middle of the right side of each horizontal section for
// the sliding doors. Only the sill and roof close across the opening.
function coachwork(rows) {
  const segments = 48;
  const geo = shell(rows, 0.31, segments);
  const pos = geo.attributes.position;
  const faces = [];
  for (let i = 0; i < rows.length; i++) {
    const [y, w] = rows[i];
    const middle = i * segments + segments / 4;
    if (w > 0) {
      pos.setXYZ(middle - 1, w, y, 1.51);
      pos.setXYZ(middle, w, y, 0.26);
      pos.setXYZ(middle + 1, w, y, -0.99);
    }
    if (!i) continue;
    const opening = y > 0.625 && y <= 2.76;
    for (let j = 0; j < segments; j++) {
      if (opening && (j === segments / 4 - 1 || j === segments / 4)) continue;
      const k = ((i - 1) * segments + j) * 6;
      faces.push(...geo.index.array.slice(k, k + 6));
    }
  }
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}
function body({ add, round, pipe, oval, cylinder, ring }) {
  // Form a continuous bonnet, raked cab, raised roof and rolled rear corners.
  const profile = [
    [0.41, 0, 0, 0],
    [0.42, 1.31, -3.59, 3.31],
    [0.54, 1.5, -3.79, 3.53],
    [0.77, 1.56, -3.88, 3.56],
    [1.26, 1.57, -3.85, 3.56],
    [1.41, 1.57, -3.76, 3.56],
    [1.52, 1.57, -3.55, 3.56],
    [1.63, 1.56, -3.28, 3.56],
    [2.58, 1.51, -2.38, 3.56],
    [2.76, 1.49, -2.19, 3.54],
    [2.93, 1.45, -1.88, 3.5],
    [3.035, 1.37, -1.58, 3.4],
    [3.081, 1.21, -1.32, 3.23],
    [3.094, 0, 0, 0],
  ];
  add(
    white,
    coachwork(profile.map(([y, w, a, b]) => [y, w, (b - a) / 2, (b + a) / 2])),
  );
  add(
    trim,
    shell(
      [
        [0.34, 0, 0],
        [0.35, 1.47, 3.66, -0.152],
        [0.41, 1.58, 3.785, -0.152],
        [0.625, 1.59, 3.787, -0.152],
        [0.663, 1.55, 3.738, -0.152],
        [0.675, 0, 0],
      ],
      0.28,
      48,
    ),
  );
  add(
    red,
    coachwork([
      [1.305, 1.583, 3.706, -0.13],
      [1.41, 1.583, 3.675, -0.1],
      [1.52, 1.583, 3.57, 0.005],
      [1.565, 1.58, 3.52, 0.055],
    ]),
  );
  // Laminated windshield with rubber surround, lower seal and wipers.
  add(
    trim,
    shell(
      [
        [1.637, 1.315, 0.169, -3.152],
        [1.715, 1.407, 0.199, -3.058],
        [2.549, 1.314, 0.187, -2.276],
        [2.655, 1.202, 0.16, -2.185],
      ],
      0.47,
      36,
    ),
  );
  add(
    glass,
    shell(
      [
        [1.692, 1.173, 0.16, -3.129],
        [1.753, 1.309, 0.181, -3.064],
        [2.513, 1.228, 0.167, -2.345],
        [2.59, 1.141, 0.154, -2.284],
      ],
      0.49,
      36,
    ),
  );
  round(rubber, 0, 0.957, -3.845, 1.67, 0.496, 0.121, 0.06);
  for (let i = 0; i < 4; i++)
    round(silver, 0, 0.803 + 0.104 * i, -3.92, 1.53, 0.023, 0.029, 0.011);
  round(rubber, 0, 0.503, -3.93, 1.87, 0.244, 0.062, 0.03);
  round(silver, 0, 0.519, -3.974, 0.641, 0.153, 0.033, 0.016);
  round(trim, 0, 3.097, 2.81, 2.57, 0.117, 0.506, 0.057);
  round(trim, 0, 3.098, -1.03, 2.41, 0.128, 0.44, 0.064);
  round(white, 0, 3.134, 0.74, 1.62, 0.21, 1.27, 0.094);
  for (const j of sides) {
    pipe(trim, 0.022, [
      [j * 0.17, 1.688, -3.304],
      [j * 0.72, 1.796, -3.21],
      [j * 1.086, 1.828, -3.161],
    ]);
    add(glass, sideWindow(), j * 1.671, 0, 0, 0, -half, j * 0.053);
    round(trim, j * 1.6, 1.533, -1.57, 0.056, 0.062, 0.305, 0.027);
    pipe(trim, 0.046, [
      [j * 1.478, 1.713, -2.789],
      [j * 1.795, 1.759, -2.789],
      [j * 1.819, 1.906, -2.791],
    ]);
    round(
      trim,
      j * 1.843,
      1.986,
      -2.807,
      0.283,
      0.484,
      0.162,
      0.081,
      0,
      -j * 0.249,
    );
    round(
      silver,
      j * 1.823,
      1.991,
      -2.724,
      0.218,
      0.411,
      0.024,
      0.012,
      0,
      -j * 0.249,
    );
    round(
      trim,
      j * 1.136,
      1.108,
      -3.744,
      0.653,
      0.313,
      0.155,
      0.077,
      0.04,
      -j * 0.32,
    );
    round(
      0xfdf8dc,
      j * 1.153,
      1.133,
      -3.808,
      0.533,
      0.173,
      0.113,
      0.056,
      0.04,
      -j * 0.32,
    );
    round(
      0xff9717,
      j * 1.397,
      1.103,
      -3.702,
      0.099,
      0.162,
      0.105,
      0.047,
      0,
      -j * 0.32,
    );
    oval(0xfff0be, 1.143 * j, 0.505, -3.898, 0.212, 0.112, 0.114);
    // Recessed split doors, stop lights and rubber seals.
    round(trim, 0.652 * j, 2.18, 3.564, 1.179, 0.895, 0.098, 0.049);
    round(glass, 0.652 * j, 2.18, 3.613, 1.086, 0.801, 0.061, 0.03);
    round(0x35576b, 0.652 * j, 2.507, 3.647, 1.008, 0.057, 0.017, 0.008);
    round(trim, 1.356 * j, 1.202, 3.478, 0.213, 1.162, 0.193, 0.091);
    for (let k = 0; k < 3; k++)
      round(
        [0xff291a, 0xffb836, 0xeb2825][k],
        1.356 * j,
        0.887 + k * 0.315,
        3.597,
        0.163,
        0.267,
        0.071,
        0.035,
      );
    round(trim, j * 0.651, 0.735, 3.569, 1.129, 0.035, 0.09, 0.017);
    round(trim, j * 1.475, 2.765, 0.945, 0.112, 0.066, 4.315, 0.033);
    round(red, j * 1.512, 2.764, 0.94, 0.056, 0.042, 4.239, 0.021);
    round(red, j * 1.581, 2.153, 2.422, 0.064, 0.675, 0.225, 0.03);
    round(red, j * 1.585, 2.153, 2.422, 0.066, 0.225, 0.666, 0.031);
    for (const z of [-2.476, 2.458]) {
      const x = j * 1.552;
      cylinder(rubber, x, 0.563, z, 0.574, 0.349, "x", 0.574, 32);
      ring(rubber, j * 1.678, 0.564, z, 0.476, 0.101, "x");
      ring(trim, j * 1.581, 0.56, z, 0.635, 0.064, "x", Math.PI);
      cylinder(silver, j * 1.735, 0.565, z, 0.365, 0.067, "x");
      cylinder(trim, j * 1.772, 0.565, z, 0.294, 0.025, "x");
      cylinder(silver, j * 1.79, 0.565, z, 0.179, 0.064, "x");
      ring(white, j * 1.77, 0.565, z, 0.339, 0.015, "x");
      for (let n = 0; n < 6; n++) {
        const a = (n * Math.PI) / 3;
        cylinder(
          steelBolt,
          j * 1.823,
          0.565 + 0.124 * Math.cos(a),
          z + 0.124 * Math.sin(a),
          0.026,
          0.03,
          "x",
          0.026,
          6,
        );
      }
    }
  }
  round(trim, 0, 1.74, 3.578, 0.031, 2.213, 0.08, 0.015);
  round(trim, 0, 1.779, 3.645, 0.357, 0.104, 0.071, 0.035);
  round(trim, 0, 0.393, 3.65, 2.5, 0.132, 0.431, 0.062);
  round(red, 0, 2.814, 3.546, 0.996, 0.115, 0.097, 0.047);
  // Load bay with grab rails, supply drawers, folded stretcher and trauma kit.
  round(trim, 0, 0.624, 0.26, 3.17, 0.118, 2.64, 0.043);
  round(trim, 0, 2.72, 0.26, 3.014, 0.132, 2.64, 0.045);
  round(0xf3fdff, 0.15, 2.631, 0.26, 0.523, 0.071, 1.971, 0.034);
  round(0x628091, -1.417, 1.686, 0.26, 0.159, 2.031, 2.643, 0.067);
  for (const j of sides) {
    round(0x435864, 0.027, 1.678, 0.26 + 1.29 * j, 3.06, 2.107, 0.116, 0.046);
    pipe(0xffbd53, 0.037, [
      [1.447, 1.016, 0.26 + 1.2 * j],
      [1.45, 1.118, 0.26 + 1.135 * j],
      [1.45, 2.111, 0.26 + 1.135 * j],
      [1.45, 2.21, 0.26 + 1.2 * j],
    ]);
    for (let i = 0; i < 3; i++) {
      round(
        0xaec3cd,
        -1.142,
        1.44 + i * 0.414,
        0.26 + j * 0.579,
        0.361,
        0.37,
        1.119,
        0.048,
      );
      round(
        trim,
        -0.956,
        1.508 + i * 0.414,
        0.26 + j * 0.579,
        0.043,
        0.076,
        0.416,
        0.021,
      );
    }
  }
  round(trim, -0.315, 1.063, 0.263, 0.914, 0.12, 2.401, 0.059);
  round(0x73aab7, -0.315, 1.211, 0.263, 0.906, 0.196, 2.372, 0.091);
  round(white, -0.315, 1.374, -0.526, 0.729, 0.18, 0.596, 0.088, 0.161);
  for (const j of sides)
    pipe(silver, 0.038, [
      [0.111, 0.703, 0.26 + 0.94 * j],
      [0.111, 1.051, 0.26 - 0.798 * j],
    ]);
  round(0x9c2a25, 0.886, 0.963, 0.869, 0.547, 0.535, 0.815, 0.087);
  round(white, 1.161, 0.97, 0.87, 0.024, 0.251, 0.089, 0.012);
  round(white, 1.162, 0.97, 0.87, 0.025, 0.089, 0.251, 0.012);
  pipe(trim, 0.03, [
    [0.876, 1.214, 0.705],
    [0.876, 1.308, 0.765],
    [0.876, 1.308, 0.958],
    [0.876, 1.214, 1.013],
  ]);
}
function panel(j) {
  return ({ round }) => {
    round(white, 0, 0, 0, 0.118, 2.105, 1.275, 0.058);
    round(red, 0.054, -0.232, 0, 0.047, 0.265, 1.271, 0.023);
    round(trim, 0.055, 0.403, 0, 0.064, 0.865, 1.102, 0.031);
    round(glass, 0.081, 0.403, 0, 0.037, 0.768, 1.019, 0.018);
    round(trim, 0.096, -0.118, -j * 0.447, 0.097, 0.296, 0.087, 0.038);
  };
}
let coachGeometry;
export function ambulanceModel(root, x, z, parked = false) {
  const van = new T.Group();
  van.name = parked ? "parked-ambulance" : "evacuation-ambulance";
  root.add(van);
  van.position.set(x, 0, z);
  if (parked) van.rotation.y = Math.PI;
  // Each vehicle can be scorched independently in a missed rescue.
  const paint = alloy.clone();
  if (!coachGeometry)
    coachGeometry = assembly(van, "coachwork", [0, 0, 0], body, paint).geometry;
  else {
    const coach = new T.Mesh(coachGeometry, paint);
    coach.name = "coachwork";
    van.add(coach);
  }
  sign(van, nameplate, 2.457, 0.417, 0, 1.49, 3.672);
  sign(van, chevrons, 2.433, 0.515, 0, 0.995, 3.625);
  sign(van, nameplate, 1.797, 0.317, 0, 1.415, -3.797, Math.PI).rotation.x =
    0.82;
  sign(van, nameplate, 2.663, 0.492, -1.599, 2.093, 0.173, -half);
  const sliding = sides.map((j) =>
    assembly(
      van,
      "sliding-door",
      [1.645, 1.668, 0.26 + j * 0.643],
      panel(j),
      paint,
    ),
  );
  const latch = lamp(van, 1.755, 1.538, 0.26, 0.083, 0.314, 0.237, 0xffb925);
  latch.name = "door-latch";
  latch.visible = false;
  const lights = [];
  for (const end of [-1.025, 2.806]) {
    for (const j of sides)
      lights.push(
        lamp(
          van,
          j * 0.724,
          3.203,
          end,
          1.005,
          0.165,
          0.399,
          j > 0 ? 0x2397ed : 0xf62d21,
        ),
      );
  }
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x121528,
      transparent: true,
      opacity: 0.49,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -half;
  shadow.scale.set(2.073, 4.157, 1);
  shadow.position.y = 0.043;
  van.add(shadow);
  return { van, sliding, lights, latch };
}

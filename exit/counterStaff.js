import * as T from "three";
import { assembly, shell } from "../geometry";

const ink = 0x23202a,
  cocoa = 0x4c2921,
  linen = 0xfff4dc,
  silver = 0x9d8e83;
const sides = [-1, 1];

// Counter order follows the stalls. Each person keeps the same outfit
// throughout the mission, including on retries.
// Headwear, hair, skin, distinguishing detail, height and build.
const crew = [
  ["wrap", ink, 0xbf754f, "glasses", 1, 0.95],
  ["visor", cocoa, 0xedac7d, "bun", 0.96, 0.97],
  ["cap", ink, 0x9d5e3c, "beard", 1.04, 1.09],
  ["toque", cocoa, 0xd98b63, "moustache", 1.01, 1.08],
  ["band", ink, 0xe9a672, "bun", 0.92, 0.96],
  ["cap", cocoa, 0x794330, "glasses", 1, 0.95],
  ["quiff", silver, 0xad6948, "beard", 1.05, 1.07],
  ["visor", ink, 0x723d2a, "curls", 0.95, 0.93],
  ["quiff", ink, 0xf0b989, "glasses", 1.01, 0.97],
  ["band", cocoa, 0xb8774d, "beard", 1.06, 1.12],
  ["wrap", ink, 0xe19b72, "pin", 0.95, 0.96],
  ["toque", ink, 0x83472c, "goatee", 1.04, 1.05],
  ["sailor", silver, 0xe7a178, "moustache", 0.99, 1.12],
  ["band", 0x79372a, 0xf4c294, "curls", 1.01, 0.94],
  ["sailor", ink, 0xf0b581, "bob", 0.94, 1.01],
  ["cap", ink, 0xb26e46, "goatee", 1, 1],
  ["band", ink, 0xd69b77, "glasses", 0.97, 0.91],
  ["band", ink, 0xe8976f, "quiff", 1.03, 1.06],
  ["cap", silver, 0x8d5337, "beard", 1.02, 1.13],
];

// Local +X faces out of the hatch. Small shapes are merged into the torso
// or one of the two moving arms. Avoid separate draws for the accessories.
const uniform = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.87,
  color: new T.Color(1.39, 1.23, 1.08), // warm light under the awning
});
const bulb = new T.SphereGeometry(0.5, 8, 5);
function tools({ add, cylinder }) {
  return {
    cylinder,
    cuff(c, x, y, radius, height, angle, end = radius) {
      add(c, new T.CylinderGeometry(radius, end, height, 10), x, y, 0, 0, 0, angle);
    },
    finger(c, x, y, z) {
      add(c, new T.SphereGeometry(1, 6, 4).scale(0.032, 0.021, 0.055), x, y, z);
    },
    box(c, x, y, z, w, h, d, ...angles) {
      add(c, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
    },
    oval(c, x, y, z, w, h, d, ...angles) {
      add(c, bulb.clone().scale(w, h, d), x, y, z, ...angles);
    },
    profile(c, rows, n = 12) {
      add(c, shell(rows, 0.91, n), 0, 0, 0, 0, Math.PI / 2);
    },
    loop(c, x, y, z, r, tube) {
      add(c, new T.TorusGeometry(r, tube, 4, 14), x, y, z, 0, Math.PI / 2);
    },
  };
}

function face({ profile, oval, box, loop }, { skin, hair, detail, hat }) {
  const beard = detail === "beard";
  const bob = detail === "bob";
  const wide = beard || detail === "moustache";
  const smile = ["bun", "glasses", "pin", "curls", "bob"].includes(detail);
  const tilt = detail === "goatee" ? 0.24 : smile ? -0.15 : 0.085;
  const blush = new T.Color(skin).multiplyScalar(0.72);
  profile(
    skin,
    [
      [0.531, 0, 0, 0.073],
      [0.547, wide ? 0.081 : 0.059, 0.093, 0.068],
      [0.59, wide ? 0.125 : 0.111, 0.138, 0.035],
      [0.684, 0.153, 0.166, 0.018],
      [0.764, 0.157, 0.167, 0.019],
      [0.819, 0.155, 0.17, 0.015],
      [0.904, 0.125, 0.117, 0.004],
      [0.94, 0, 0],
    ],
    18,
  );
  if (hat !== "wrap") {
    oval(hair, -0.057, 0.792, 0, 0.317, 0.365, 0.346);
    if (detail === "bun") oval(hair, -0.187, 0.883, 0, 0.211, 0.226, 0.247);
    for (const j of sides) {
      if (bob) oval(hair, -0.011, 0.72, j * 0.155, 0.27, 0.432, 0.108, j * 0.14);
      else {
        oval(skin, 0, 0.707, j * 0.158, 0.064, 0.084, 0.051);
        oval(hair, 0.044, 0.791, j * 0.15, 0.135, 0.179, 0.044);
      }
    }
  }
  for (const j of sides) {
    const angle = -j * 0.36,
      z = 0.064 * j;
    oval(blush, 0.17, 0.742, z, 0.026, 0.043, 0.085, 0, angle);
    oval(0xffead0, 0.174, 0.741, z, 0.022, wide ? 0.029 : 0.034, 0.069, j * tilt, angle);
    oval(ink, 0.185, 0.742, z, 0.015, 0.033, 0.032, 0, angle);
    box(linen, 0.192, 0.748, z - 0.004, 0.006, 0.008, 0.008);
    oval(hair, 0.175, 0.784, z, 0.018, wide ? 0.023 : 0.016, 0.094, j * tilt, angle);
    oval(0x62312a, 0.177, 0.614, j * 0.022, 0.016, 0.012, 0.056, j * (smile ? -0.23 : 0.075), -j * 0.18);
    if (detail === "glasses") {
      loop(ink, 0.203, 0.743, j * 0.066, 0.051, 0.006);
      box(ink, 0.12, 0.752, j * 0.139, 0.173, 0.011, 0.011, 0, j * 0.29);
    }
    if (beard || detail === "moustache")
      oval(hair, 0.174, 0.641, j * 0.036, 0.027, 0.038, 0.089, j * 0.25, angle);
    if (beard) oval(hair, 0.081, 0.616, j * 0.111, 0.159, 0.185, 0.063, -j * 0.39, -j * 0.47);
  }
  if (detail === "glasses") box(ink, 0.203, 0.748, 0, 0.012, 0.011, 0.038);
  oval(skin, 0.186, 0.695, 0, 0.056, 0.072, wide ? 0.064 : 0.049, 0, 0, 0.27);
  if (beard || detail === "goatee") {
    const width = beard ? 0.127 : 0.061;
    profile(hair, [
      [0.49, 0, 0, 0.096],
      [0.523, width * 0.82, 0.086, 0.082],
      [0.582, width, 0.086, 0.097],
      [0.603, width * 0.74, 0.06, 0.115],
      [0.61, 0, 0, 0.075],
    ]);
  }
}

function headwear({ profile, oval, cylinder, box }, { hat, detail, hair, accent, trim, jacket }) {
  if (hat === "wrap") {
    profile(
      accent,
      [
        [0.473, 0.182, 0.179, -0.016],
        [0.524, 0.218, 0.221, -0.013],
        [0.606, 0.179, 0.16, -0.037],
        [0.795, 0.185, 0.159, -0.038],
        [0.894, 0.174, 0.18, 0.002],
        [0.975, 0.118, 0.121],
        [1.003, 0, 0],
      ],
      16,
    );
    for (const j of sides) {
      oval(accent, 0.073, 0.691, j * 0.144, 0.179, 0.434, 0.083, -0.11 * j);
      oval(accent, 0.127, 0.867, 0.073 * j, 0.127, 0.101, 0.206, -0.12 * j, -j * 0.53);
    }
    oval(accent, 0.148, 0.501, 0, 0.161, 0.128, 0.441, -0.18);
    oval(trim, 0.222, 0.495, -0.092, 0.024, 0.037, 0.037);
    return;
  }
  if (detail === "curls") {
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.48;
      oval(hair, 0.097 * Math.cos(a), 0.955 + (k % 2) * 0.022, 0.116 * Math.sin(a), 0.156, 0.17, 0.148);
    }
  } else if (hat !== "cap") {
    oval(hair, 0.068, 0.884, 0.008, 0.221, 0.158, 0.319, 0.13, -0.087);
  }
  if (hat === "quiff" || detail === "quiff") {
    oval(hair, 0, 0.897, 0, 0.323, 0.195, 0.356);
    oval(hair, hat === "band" ? 0.058 : 0.097, 0.926, -0.034, 0.207, 0.173, 0.322, -0.35);
  }
  if (hat === "quiff") return;
  const band = jacket ? linen : accent;
  cylinder(band, 0, 0.873, 0, 0.201, jacket ? 0.111 : 0.075, "y", 0.193, 16);
  cylinder(trim, 0, 0.847, 0, 0.2, 0.013, "y", 0.2, 16);
  if (hat === "toque") {
    cylinder(linen, 0, 0.943, 0, 0.192, 0.089, "y", 0.216, 16);
    for (let k = -1; k <= 1; k++)
      oval(linen, 0, 0.997 + (1 - Math.abs(k)) * 0.032, k * 0.126, 0.468, 0.194, 0.24);
  } else if (hat === "sailor") {
    cylinder(linen, -0.009, 0.957, 0, 0.214, 0.111, "y", 0.189, 16);
  } else if (hat === "band") {
    oval(accent, -0.095, 0.886, 0.184, 0.111, 0.1, 0.094);
    for (const j of sides) box(accent, -0.164, 0.797, 0.207, 0.072, 0.218, 0.032, j * 0.32, 0, -0.51);
  } else {
    if (hat === "cap") oval(accent, 0, 0.906, 0, 0.412, 0.216, 0.399);
    oval(band, 0.189, 0.843, 0, 0.288, 0.033, 0.337, 0, 0, -0.09);
    box(trim, 0.207, 0.891, 0, 0.011, 0.039, 0.04, 0.78);
  }
}

function apron({ profile, box, cylinder, oval }, { shirt, skin, accent, trim, jacket }) {
  profile(shirt, [
    [-0.09, 0.246, 0.181],
    [0.24, 0.26, 0.189],
    [0.369, 0.27, 0.171],
    [0.434, 0.239, 0.156],
    [0.515, 0.1, 0.111],
    [0.52, 0, 0],
  ]);
  cylinder(skin, 0, 0.525, 0, 0.084, 0.192, "y", 0.093, 12);
  cylinder(trim, 0, 0.491, 0, 0.131, 0.036, "y", 0.163, 12);
  profile(jacket ? shirt : accent, [
    [-0.082, 0.216, 0.102, 0.096],
    [0.253, 0.191, 0.112, 0.091],
    [0.399, 0.17, 0.09, 0.102],
    [0.401, 0, 0, 0.098],
  ]);
  for (const j of sides) {
    if (jacket) {
      for (let n = 0; n < 3; n++)
        cylinder(accent, 0.193, 0.226 + 0.072 * n, j * 0.075, 0.014, 0.012, "x", 0.014, 8);
      oval(accent, 0.137, 0.46, j * 0.058, 0.052, 0.067, 0.148, j * -0.55, -j * 0.39);
    } else {
      box(accent, 0.13, 0.422, j * 0.112, 0.039, 0.17, 0.043, -j * 0.07, 0, 0.594);
      cylinder(trim, 0.188, 0.373, j * 0.112, 0.013, 0.018, "x", 0.013, 8);
    }
    oval(shirt, 0.03, 0.354, j * 0.255, 0.211, 0.203, 0.18);
  }
  if (jacket) {
    box(accent, 0.193, 0.39, 0, 0.016, 0.02, 0.193);
    box(accent, 0.202, 0.273, 0, 0.017, 0.232, 0.013);
  } else {
    box(trim, 0.198, 0.385, 0, 0.011, 0.013, 0.184);
    box(linen, 0.2, 0.313, -0.048, 0.014, 0.057, 0.137);
    box(ink, 0.21, 0.313, -0.071, 0.006, 0.012, 0.065);
    box(accent, 0.195, 0.145, 0, 0.027, 0.111, 0.193);
    box(ink, 0.203, 0.219, 0.073, 0.014, 0.064, 0.019);
    box(linen, 0.204, 0.246, 0.073, 0.019, 0.018, 0.022);
    box(trim, 0.203, 0.203, 0, 0.014, 0.024, 0.206);
  }
}

function arm({ oval, cuff, finger }, { shirt, skin, trim, glove, hat }, side) {
  const sleeve = hat === "wrap" ? shirt : skin;
  cuff(shirt, 0.084, -0.08, 0.092, 0.236, 0.81, 0.079);
  cuff(trim, 0.163, -0.155, 0.086, 0.038, 0.81);
  oval(sleeve, 0.195, -0.178, 0, 0.148, 0.145, 0.129);
  cuff(sleeve, 0.316, -0.123, 0.05, 0.277, -1.11, 0.064);
  cuff(glove, 0.422, -0.071, 0.057, 0.075, -1.11);
  oval(glove, 0.474, -0.033, 0, 0.139, 0.129, 0.128);
  oval(glove, 0.465, -0.008, -side * 0.045, 0.098, 0.057, 0.062, 0, 0, 0.43);
  for (let n = 0; n < 3; n++) finger(glove, n === 1 ? 0.526 : 0.519, -0.06 + n * 0.032, 0);
}

export function cook(m, id, color, accent) {
  const [hat, hair, skin, detail, height, build] = crew[id];
  const jacket = hat === "toque" || hat === "sailor";
  const shirt = jacket || id % 2 === 0 ? linen : color;
  const trim = jacket ? accent : shirt === linen ? color : linen;
  const glove = [ink, 0xa8dfe3, 0xf9efda][id % 3];
  const outfit = { hat, hair, skin, detail, accent, shirt, trim, glove, jacket };
  const chef = assembly(
    m,
    "counter staff",
    [0.83, 1.51, 1],
    (kit) => {
      const parts = tools(kit);
      apron(parts, outfit);
      face(parts, outfit);
      headwear(parts, outfit);
    },
    uniform,
  );
  chef.scale.set(1, height, build);
  for (const j of sides)
    assembly(chef, "reach" + j, [0.082, 0.34, j * 0.28], (kit) => arm(tools(kit), outfit, j), uniform);
  return chef;
}

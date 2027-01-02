import * as T from "three";
import { assembly, shell } from "../geometry";

const navy = 0x172338, rubber = 0x0a111f, canvas = 0x33445b,
  trim = 0x63728a, buckle = 0xd4ae6d, foil = 0xf2e9d9,
  rescue = 0xff6718, orange = 0xbc400e, cyan = 0x51fff0;
const sides = [-1, 1];

function block(add, color, x, y, z, w, h, d, ...angles) {
  add(color, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
}

// Webbing follows each shoulder from the pack's back panel to the chest.
// The recessed inner edge stays behind the loose ends of the head covering.
function harness({ add, round, cylinder }) {
  for (const j of sides) {
    const x = j * 0.144;
    const path = [
      [0.265, -0.24], [0.371, -0.114], [0.539, -0.093],
      [0.566, 0.016], [0.496, 0.151], [0.385, 0.176],
      [0.259, 0.182], [0.154, 0.159], [0.111, 0.102],
    ];
    for (let n = 1; n < path.length; n++) {
      const [a, b] = path[n - 1], [c, d] = path[n];
      const angle = Math.atan2(d - b, c - a);
      const span = Math.hypot(c - a, d - b) + 0.016;
      block(add, navy, x, (a + c) / 2, (b + d) / 2, 0.072, span, 0.031, angle);
      block(add, canvas, x, (a + c) / 2, (b + d) / 2, 0.052, span, 0.034, angle);
    }
    round(buckle, x, 0.308, 0.197, 0.083, 0.066, 0.017, 0.005);
    block(add, rubber, x, 0.308, 0.206, 0.064, 0.045, 0.009);
    block(add, trim, x, 0.308, 0.212, 0.049, 0.034, 0.006);
    for (const s of sides)
      block(add, rescue, x, 0.364 + s * 0.013, 0.2, 0.049, 0.015, 0.007);
  }
  // Push-to-talk radio on the shoulder opposite the weapon.
  round(rubber, 0.144, 0.431, 0.178, 0.087, 0.104, 0.056, 0.014, -0.32);
  for (let k = -1; k <= 1; k++)
    block(add, trim, 0.144, 0.43 + k * 0.014, 0.207 - k * 0.005,
      0.057, 0.006, 0.005, -0.32);
  cylinder(rescue, 0.182, 0.43, 0.179, 0.017, 0.026, "x", 0.017, 10);
}

function pack({ add, round, cylinder, pipe }) {
  // Soft, tapered shoulders above a hard base and recessed waist pad.
  round(rubber, 0, 0.173, -0.202, 0.306, 0.376, 0.123, 0.043);
  add(navy, shell([
    [-0.048, 0, 0, -0.291],
    [-0.047, 0.134, 0.083, -0.291],
    [-0.016, 0.176, 0.114, -0.291],
    [0.202, 0.174, 0.123, -0.292],
    [0.343, 0.163, 0.116, -0.291],
    [0.383, 0.137, 0.098, -0.294],
    [0.403, 0.097, 0.065, -0.292],
    [0.406, 0, 0, -0.292],
  ], 0.37, 24));
  pipe(rubber, 0.013, [
    [-0.084, 0.36, -0.325], [-0.05, 0.43, -0.33],
    [0.05, 0.43, -0.33], [0.084, 0.36, -0.325],
  ]);
  round(canvas, 0, 0.323, -0.402, 0.287, 0.115, 0.062, 0.03);
  round(rubber, 0, 0.323, -0.435, 0.217, 0.059, 0.014, 0.006);
  for (const j of sides) {
    // Dual compression straps and cinches.
    round(trim, j * 0.141, 0.146, -0.394, 0.034, 0.305, 0.052, 0.01);
    for (let i = 0; i < 9; i++)
      block(add, navy, j * 0.141, 0.066 + i * 0.02, -0.421, 0.029, 0.006, 0.005);
    round(buckle, j * 0.141, 0.23, -0.423, 0.045, 0.052, 0.017, 0.004);
    block(add, navy, j * 0.141, 0.23, -0.434, 0.026, 0.032, 0.009);
    block(add, buckle, j * 0.141, 0.23, -0.439, 0.029, 0.008, 0.006);
  }
  // Field dressing pouch with zipper piping, pull and protective corners.
  round(rubber, 0, 0.139, -0.409, 0.254, 0.234, 0.087, 0.039);
  round(orange, 0, 0.143, -0.43, 0.234, 0.21, 0.072, 0.034);
  round(rescue, 0, 0.147, -0.449, 0.23, 0.197, 0.055, 0.025);
  block(add, rubber, 0, 0.083, -0.477, 0.193, 0.013, 0.006);
  block(add, buckle, -0.077, 0.071, -0.484, 0.013, 0.036, 0.009, 0, 0, -0.36);
  for (let k = -5; k <= 5; k++)
    block(add, foil, 0.015 * k, 0.227, -0.476, 0.009, 0.003, 0.005);
  for (let k = 0; k < 3; k++)
    block(add, foil, 0, 0.163, -0.481, 0.03, 0.119, 0.009, 0, 0, k * Math.PI / 3);

  // A hard radio cradle on one side and a detachable torch on the other.
  round(canvas, -0.189, 0.176, -0.307, 0.092, 0.251, 0.137, 0.021);
  round(rubber, -0.194, 0.233, -0.317, 0.077, 0.24, 0.119, 0.015);
  for (let k = 0; k < 5; k++)
    block(add, trim, -0.194, 0.2 + k * 0.016, -0.378, 0.051, 0.007, 0.007);
  cylinder(buckle, -0.202, 0.364, -0.284, 0.019, 0.037, "y", 0.019, 10);
  cylinder(rubber, -0.202, 0.381, -0.346, 0.018, 0.059, "y", 0.015, 10);
  cylinder(rubber, -0.202, 0.531, -0.346, 0.008, 0.247, "y", 0.012, 8);
  cylinder(rescue, -0.202, 0.644, -0.346, 0.01, 0.034, "y", 0.01, 8);
  cylinder(trim, 0.187, 0.166, -0.296, 0.049, 0.266, "y", 0.048, 12);
  cylinder(rescue, 0.187, 0.276, -0.296, 0.052, 0.067, "y", 0.052, 12);
  cylinder(rubber, 0.187, 0.32, -0.296, 0.061, 0.036, "y", 0.052, 12);
  cylinder(foil, 0.187, 0.339, -0.296, 0.048, 0.005, "y", 0.048, 12);
  for (const j of sides)
    for (const y of [0.106, 0.169])
      block(add, navy, j * 0.19, y, -0.304, 0.112, 0.032, 0.157);
}

// Tuck the loose back of Omar's ghutra under the straps. Change only
// its lower folds so the animated head and agal still line up exactly.
const folds = new WeakMap();
export function fitGhutra(avatar, active) {
  const veil = avatar.getObjectByName("ghutra");
  if (!veil) return;
  if (active && !folds.has(veil)) {
    const loose = veil.geometry, tucked = loose.clone();
    const p = tucked.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = T.MathUtils.smoothstep(0.14 - p.getY(i), 0, 0.31);
      const back = T.MathUtils.smoothstep(-p.getZ(i), 0.09, 0.34);
      p.setZ(i, p.getZ(i) * (1 - 0.42 * f * back));
    }
    tucked.computeVertexNormals();
    folds.set(veil, { loose, tucked });
  }
  const fold = folds.get(veil);
  if (fold) veil.geometry = active ? fold.tucked : fold.loose;
}

let template;
export function rescuePack() {
  if (!template) {
    template = new T.Group();
    template.name = "rescue pack";
    assembly(template, "field kit", [0, 0, 0], (parts) => {
      harness(parts);
      pack(parts);
    });
    assembly(template, "locator", [0, 0, 0], ({ add }) => {
      for (let k = -2; k <= 2; k++)
        block(add, cyan, 0.039 * k, 0.323, -0.445, 0.031, 0.026, 0.006);
      block(add, cyan, 0.144, 0.464, 0.198, 0.042, 0.01, 0.005, -0.32);
    }, new T.MeshBasicMaterial({ vertexColors: true }));
  }
  return template.clone();
}

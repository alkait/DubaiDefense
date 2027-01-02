import * as T from "three";
import { finishArmor } from "./armor";
import { alloy, assembly, shell } from "../geometry";
import { glow } from "../models";

const sides = [-1, 1];
const ceramic = 0xf2efe6, trim = 0xabbcce, steel = 0x57677f;
const graphite = 0x242e41, seal = 0x0c111d, glass = 0x070914;
const ember = 0xff6513, alarm = 0xff2307, hot = 0xffe3a0;
const luminous = new T.MeshBasicMaterial({ vertexColors: true });

// Z sections running from tail to nose. The last two fields move the
// centre line up or sideways so the wing roots can sweep over the eye.
function fairing(rows) {
  return shell(rows.map(([z, w, h, y = 0, x]) => [z, w, h, -y, x]), 0.51, 12)
    .rotateX(Math.PI / 2);
}

function box(add, color, x, y, z, w, h, d, ...angles) {
  add(color, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
}

function airframe({ add, cylinder, pipe }) {
  add(graphite, fairing([
    [-1.29, 0, 0, 0.21], [-1.25, 0.25, 0.12, 0.21],
    [-0.74, 0.61, 0.34, 0.11], [-0.16, 0.83, 0.47, 0.045],
    [0.57, 0.78, 0.4, 0.03], [0.82, 0.51, 0.23], [0.83, 0, 0],
  ]));
  add(ceramic, fairing([
    [-1.18, 0, 0, 0.36], [-0.99, 0.21, 0.09, 0.34],
    [-0.37, 0.52, 0.18, 0.41], [0.46, 0.48, 0.16, 0.47],
    [0.91, 0.36, 0.067, 0.497], [0.97, 0, 0, 0.47],
  ]));
  box(add, ember, 0, 0.616, 0.072, 0.138, 0.021, 0.727, -0.048);
  box(add, ember, 0, 0.595, 0.711, 0.138, 0.022, 0.394, 0.14);
  for (let k = 0; k < 7; k++)
    box(add, steel, 0, -0.429 + k * 0.004, 0.35 - 0.092 * k,
      0.504, 0.052, 0.047, 0.41);
  for (let k = 0; k < 5; k++)
    box(add, seal, 0, 0.59 - k * 0.025, -0.364 - k * 0.105,
      0.469 - k * 0.041, 0.043, 0.056, -0.24);
  for (const j of sides) {
    // Swept shoulder fairings with an open ram inlet and vortex vanes.
    add(ceramic, fairing([
      [-0.91, 0, 0, 0.18, j * 0.53], [-0.59, 0.265, 0.18, 0.21, j * 0.59],
      [0.11, 0.375, 0.226, 0.22, j * 0.792],
      [0.665, 0.314, 0.167, 0.215, j * 0.79],
      [0.765, 0.257, 0.131, 0.197, j * 0.766],
      [0.77, 0, 0, 0.197, j * 0.766],
    ]));
    const x = j * 0.776;
    box(add, seal, x, 0.199, 0.776, 0.435, 0.175, 0.032);
    for (let k = -2; k <= 2; k++)
      box(add, steel, x + k * 0.072, 0.203, 0.795, 0.021, 0.159, 0.018,
        0, 0, -0.38 * j);
    box(add, ember, x, 0.37, 0.58, 0.46, 0.052, 0.153, 0.18);
    box(add, graphite, j * 1.06, 0.11, -0.018, 0.897, 0.28, 0.59, 0, 0, j * 0.23);
    box(add, steel, j * 1.122, 0.294, -0.079, 0.647, 0.098, 0.39, 0, 0, j * 0.23);
    // Hinged rear stabilisers have orange identification bands on both faces.
    add(graphite, shell([
      [0.204, 0.127, 0.331, -0.451, 0.545 * j],
      [0.38, 0.103, 0.288, -0.563, 0.638 * j],
      [1.134, 0.056, 0.13, -0.963, 1.034 * j],
      [1.161, 0, 0, -0.997, 1.042 * j],
    ], 0.39, 8));
    box(add, trim, j * 0.811, 0.71, -0.504, 0.119, 0.956, 0.053,
      -0.692, 0, -j * 0.478);
    box(add, ember, j * 0.976, 1.024, -0.9, 0.145, 0.123, 0.324,
      -0.396, 0, -j * 0.481);
    box(add, trim, j * 0.928, 0.92, -0.841, 0.155, 0.037, 0.378,
      -0.396, 0, -j * 0.481);
    // The optical ball pivots between the chin plates.
    cylinder(steel, j * 0.506, -0.055, 0.788, 0.169, 0.245, "x");
    cylinder(ember, j * 0.632, -0.055, 0.788, 0.112, 0.038, "x");
    add(trim, fairing([
      [-0.58, 0, 0, -0.177, j * 0.55],
      [-0.191, 0.159, 0.118, -0.311, j * 0.628],
      [0.58, 0.124, 0.124, -0.365, j * 0.563],
      [0.904, 0.054, 0.064, -0.397, j * 0.487],
      [0.906, 0, 0, -0.397, j * 0.487],
    ]));
    // Sling the two pulse pods on angled double wishbones.
    for (const z of [-0.296, 0.215])
      box(add, steel, j * 0.968, -0.233, z, 0.132, 0.826, 0.145, 0, 0, j * 0.483);
    pipe(ember, 0.031, [
      [0.794 * j, -0.047, 0.26], [1.077 * j, -0.115, 0.225],
      [1.224 * j, -0.346, 0.159], [1.161 * j, -0.559, 0.131],
    ]);
    cylinder(seal, 1.137 * j, -0.598, -0.109, 0.16, 0.534, "x");
    cylinder(trim, 1.388 * j, -0.598, -0.109, 0.125, 0.068, "x");
    cylinder(graphite, 1.426 * j, -0.598, -0.109, 0.075, 0.021, "x", 0.075, 8);
    cylinder(seal, 0.446 * j, 0.008, -0.897, 0.179, 0.4, "z");
    cylinder(steel, 0.446 * j, 0.008, -1.102, 0.195, 0.099, "z");
    cylinder(glass, 0.446 * j, 0.008, -1.16, 0.151, 0.024, "z");
  }
}

// Revolve the shroud section about its axis. The rotor remains visible
// through both ends of the duct, including from below the bridge approach.
function annulus(profile, segments = 32) {
  const points = [...profile, profile[0]].map(([r, y]) => new T.Vector2(r, y));
  return new T.LatheGeometry(points, segments);
}

function turbine(root, j) {
  const tilt = new T.Group();
  tilt.position.set(2.083 * j, 0.306, -0.05);
  tilt.rotation.set(-0.454, 0, 0.161 * j);
  root.add(tilt);
  assembly(tilt, "duct", [0, 0, 0], ({ add, cylinder }) => {
    add(graphite, annulus([
      [0.739, -0.296], [0.824, -0.153], [0.843, 0.201], [0.747, 0.261],
      [0.683, 0.197], [0.677, -0.208], [0.69, -0.296],
    ]));
    add(ceramic, annulus([
      [0.833, 0.002], [0.882, 0.069], [0.882, 0.214],
      [0.828, 0.284], [0.708, 0.284], [0.666, 0.197], [0.692, 0.141],
    ]));
    add(steel, annulus([
      [0.72, -0.34], [0.779, -0.282], [0.782, -0.22], [0.655, -0.22],
      [0.666, -0.331],
    ]));
    for (let n = 0; n < 20; n++) {
      const a = Math.PI * n / 10, x = Math.sin(a), z = Math.cos(a);
      box(add, n % 5 ? graphite : ember, x * 0.867, 0.153, z * 0.867,
        n % 5 ? 0.044 : 0.166, 0.2, 0.047, 0, a);
      if (n % 5) continue;
      box(add, graphite, x * 0.394, -0.184, z * 0.394,
        0.073, 0.081, 0.611, 0, a);
      box(add, steel, x * 0.788, 0.278, z * 0.788, 0.171, 0.032, 0.15, 0, a);
    }
    cylinder(seal, 0, -0.163, 0, 0.201, 0.239);
    cylinder(trim, 0, -0.285, 0, 0.174, 0.101, "y", 0.103);
  }, alloy);
  assembly(tilt, "engine glow", [0, 0, 0], ({ add, cylinder }) => {
    add(alarm, annulus([[0.813, -0.117], [0.839, -0.059], [0.822, -0.041], [0.794, -0.107]]));
    add(ember, annulus([[0.703, -0.342], [0.722, -0.333], [0.678, -0.312], [0.661, -0.331]]));
    cylinder(ember, 0, -0.338, 0, 0.088, 0.014);
  }, luminous);
  assembly(tilt, "fan" + j, [0, 0.034, 0], ({ add, cylinder }) => {
    cylinder(steel, 0, 0.014, 0, 0.141, 0.173, "y", 0.184);
    cylinder(ember, 0, 0.118, 0, 0.076, 0.044, "y", 0.129);
    for (let n = 0; n < 9; n++) {
      const a = n * Math.PI * 2 / 9, x = Math.sin(a), z = Math.cos(a);
      // Pitch each blade about its own long axis before sweeping it back.
      const blade = new T.BoxGeometry(0.126, 0.021, 0.507).rotateZ(j * 0.45);
      add(n % 3 ? steel : trim, blade, 0.397 * x, 0, 0.397 * z, 0, a - 0.249 * j);
    }
  }, alloy);
}

function camera(root) {
  const eye = assembly(root, "gimbal", [0, -0.055, 0.805],
    ({ add, cylinder, oval }) => {
      oval(graphite, 0, 0, -0.028, 0.968, 0.964, 0.898);
      cylinder(steel, 0, 0, 0.149, 0.452, 0.231, "z", 0.488, 32);
      cylinder(seal, 0, 0, 0.238, 0.393, 0.123, "z", 0.422, 32);
      cylinder(glass, 0, 0, 0.318, 0.313, 0.146, "z", 0.342, 32);
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * i / 8;
        box(add, i % 4 ? trim : ember, 0.432 * Math.sin(a), 0.432 * Math.cos(a),
          0.252, 0.078, 0.067, 0.062, 0, 0, -a);
      }
    }, alloy);
  assembly(eye, "aperture", [0, 0, 0], ({ add, cylinder }) => {
    add(alarm, annulus([[0.373, 0], [0.373, 0.034], [0.331, 0.034], [0.331, 0]]),
      0, 0, 0.295, Math.PI / 2);
    add(ember, annulus([[0.252, 0], [0.239, 0.034], [0.177, 0.034], [0.174, 0]]),
      0, 0, 0.396, Math.PI / 2);
    cylinder(hot, 0, 0, 0.436, 0.107, 0.051, "z", 0.143, 32);
    for (const j of sides)
      box(add, hot, 0.282 * j, 0, 0.424, 0.103, 0.023, 0.013);
    cylinder(0xfffffa, -0.094, 0.109, 0.443, 0.027, 0.011, "z", 0.027, 10);
  }, luminous);
  const halo = glow(alarm, 1.68);
  halo.name = "bloom";
  halo.position.z = 0.493;
  eye.add(halo);
}

function payload(root) {
  const rack = assembly(root, "launchers", [0, -0.704, 0], ({ add, cylinder }) => {
    for (const j of sides) {
      const x = 1.136 * j;
      add(ceramic, fairing([
        [-0.68, 0, 0], [-0.56, 0.189, 0.157], [-0.15, 0.28, 0.255],
        [0.27, 0.282, 0.219], [0.492, 0.241, 0.171], [0.496, 0, 0],
      ]), x);
      cylinder(seal, x, 0, 0.546, 0.203, 0.216, "z", 0.234, 12);
      cylinder(ember, x, 0, 0.603, 0.212, 0.064, "z", 0.212, 12);
      cylinder(steel, x, 0, 0.753, 0.139, 0.228, "z", 0.167, 12);
      cylinder(graphite, x, 0, 0.866, 0.174, 0.142, "z", 0.191, 12);
      cylinder(glass, x, 0, 0.939, 0.116, 0.028, "z", 0.116, 12);
      for (let k = 0; k < 4; k++)
        box(add, seal, x + j * 0.276, 0, k * 0.082 - 0.093,
          0.026, 0.227, 0.038, -0.25);
    }
  }, alloy);
  assembly(rack, "emitters", [0, 0, 0], ({ cylinder }) => {
    for (const j of sides)
      cylinder(alarm, j * 1.136, 0, 0.957, 0.079, 0.017, "z", 0.079, 12);
  }, luminous);
  for (const j of sides) {
    const flash = glow(0xff8334, 1);
    flash.name = "flash" + j;
    flash.visible = false;
    flash.position.set(j * 1.136, 0, 1.01);
    rack.add(flash);
  }
}

let template;
export function interceptor() {
  if (!template) {
    template = new T.Group();
    assembly(template, "fuselage", [0, 0, 0], airframe, alloy);
    for (const j of sides) turbine(template, j);
    camera(template);
    payload(template);
    finishArmor(template);
  }
  return template.clone();
}

export function animateInterceptor(unit, time, firingAge) {
  const recoil = Math.max(0, 1 - firingAge / 0.23);
  const rack = unit.getObjectByName("launchers");
  rack.position.z = -0.16 * recoil ** 2;
  for (const j of sides) {
    unit.getObjectByName("fan" + j).rotation.y = j * time * 21.7;
    const flash = rack.getObjectByName("flash" + j);
    flash.visible = recoil > 0.32;
    flash.scale.setScalar(2.3 * recoil ** 2);
  }
  const eye = unit.getObjectByName("gimbal");
  eye.rotation.set(0.11 * Math.sin(time * 3.2), 0.15 * Math.sin(time * 2.41), 0);
  eye.getObjectByName("bloom").scale.setScalar(1.68 + 0.22 * Math.sin(time * 8) + recoil);
}

import * as T from "three";
import { assembly, alloy } from "../geometry";
import { armorPlate } from "./armor";
import { glow } from "../models";

const ivory = 0xe4e5de, ash = 0xa8b6c0, nickel = 0x738395;
const iron = 0x313c50, rubber = 0x111824, glass = 0x060c15, amber = 0xff6816;
const pair = [-1, 1];
const thigh = 0.385, shank = 0.37;
const part = (parent, name, at, draw) => assembly(parent, name, at, draw, alloy);

const plate = (rows) => armorPlate(rows, true);

function tab(add, color, x, y, z, w, h, d, ...angles) {
  add(color, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
}

function chassis({ add, cylinder, pipe }) {
  add(rubber, plate([
    [-0.19, 0.11, 0.41, 0.055],
    [-0.08, 0.18, 0.535],
    [0.115, 0.197, 0.535],
    [0.18, 0.123, 0.46],
  ]));
  // Shield the battery pack at the hips and the larger drive over the chest.
  for (const k of pair) {
    const z = k * 0.4;
    cylinder(iron, 0, 0, z, 0.137, 0.676, "x");
    add(ivory, plate([
      [k > 0 ? -0.265 : -0.176, 0.096, 0.13, 0.041 * k],
      [-0.114, 0.227, 0.204],
      [0.082, 0.256, 0.242],
      [0.211, 0.204, 0.217],
      [0.255, 0.135, 0.133],
    ]), 0, 0, z);
    add(iron, plate([
      [0.195, 0.15, 0.191],
      [0.268, 0.108, 0.158],
    ]), 0, 0, z);
    for (let i = -2; i <= 2; i++)
      tab(add, i === 2 ? amber : nickel, 0, 0.272, z + i * 0.056, 0.151, 0.014, 0.025, 0.27);
  }
  for (let i = -1; i <= 1; i++) {
    add(iron, plate([
      [-0.11, 0.164, 0.041],
      [0.13, 0.219, 0.052],
      [0.19, 0.171, 0.046],
      [0.211, 0.089, 0.039],
    ]), 0, 0, 0.119 * i);
    tab(add, ash, 0, 0.21, i * 0.119, 0.11, 0.017, 0.063);
  }
  for (const j of pair) {
    pipe(amber, 0.022, [
      [0.211 * j, 0.077, -0.295],
      [0.236 * j, 0.02, -0.132],
      [0.243 * j, 0.045, 0.078],
      [0.191 * j, 0.202, 0.357],
    ]);
    pipe(nickel, 0.013, [
      [0.195 * j, -0.112, -0.23],
      [0.214 * j, -0.093, 0.003],
      [0.195 * j, -0.127, 0.268],
    ]);
    tab(add, amber, j * 0.106, -0.018, 0.603, 0.063, 0.24, 0.032, -0.17, 0, -j * 0.32);
    tab(add, iron, j * 0.084, 0.042, -0.63, 0.105, 0.113, 0.034);
    for (let i = 0; i < 3; i++)
      tab(add, i === 0 ? amber : rubber, j * 0.084, i * 0.033, -0.65, 0.081, 0.015, 0.009);
  }
  // Flexible neck seals continue underneath the moving head.
  for (let i = 0; i < 5; i++)
    add(i === 3 ? amber : iron, new T.CylinderGeometry(0.168, 0.165, 0.047, 12),
      0, 0.102 + 0.034 * i, 0.477 + 0.034 * i, Math.PI / 4);
}

function head(spine) {
  const skull = part(spine, "skull", [0, 0.235, 0.654], ({ add, cylinder }) => {
    add(glass, plate([
      [-0.139, 0.138, 0.137, 0.092],
      [-0.056, 0.245, 0.18, 0.084],
      [0.081, 0.226, 0.201, 0.084],
      [0.157, 0.182, 0.16, 0.047],
    ]));
    add(ivory, plate([
      [0.071, 0.239, 0.199, 0.086],
      [0.134, 0.226, 0.185, 0.061],
      [0.203, 0.127, 0.113, 0.008],
    ]));
    tab(add, amber, 0, 0.204, 0.039, 0.042, 0.007, 0.162);
    tab(add, amber, 0, 0.17, 0.183, 0.042, 0.007, 0.145, 0.505);
    // Projecting muzzle with a dark nose and two vents.
    add(ash, plate([
      [-0.113, 0.115, 0.151, 0.304],
      [-0.033, 0.151, 0.156, 0.29],
      [0.045, 0.08, 0.083, 0.263],
    ]));
    add(rubber, plate([
      [-0.107, 0.087, 0.044, 0.433],
      [-0.032, 0.118, 0.05, 0.422],
      [-0.001, 0.095, 0.023, 0.401],
    ]));
    for (const j of pair) {
      tab(add, glass, 0.057 * j, -0.056, 0.476, 0.051, 0.026, 0.009, 0, 0, -j * 0.24);
      // Receiver fins set back like a wolf's ears.
      add(iron, plate([
        [0.086, 0.073, 0.088, 0.012, j * 0.164],
        [0.23, 0.07, 0.057, -0.036, j * 0.2],
        [0.42, 0.013, 0.02, -0.142, j * 0.257],
      ]));
      add(amber, plate([
        [0.18, 0.042, 0.01, 0.051, j * 0.186],
        [0.225, 0.04, 0.012, 0.027, j * 0.201],
        [0.364, 0.008, 0.006, -0.079, j * 0.245],
      ]));
      add(ivory, plate([
        [-0.149, 0.02, 0.044, 0.167, j * 0.163],
        [-0.046, 0.067, 0.131, 0.069, j * 0.2],
        [0.089, 0.046, 0.098, 0.031, j * 0.207],
      ]));
      cylinder(iron, j * 0.251, 0, 0.044, 0.071, 0.033, "x", 0.071, 12);
      cylinder(amber, j * 0.271, 0, 0.044, 0.039, 0.012, "x", 0.039, 8);
      tab(add, ivory, j * 0.133, 0.096, 0.264, 0.208, 0.054, 0.093, 0, j * 0.265, j * 0.318);
      for (let i = 0; i < 3; i++)
        cylinder(ivory, 0.101 * j, -0.119, 0.386 - i * 0.059, 0.024, i ? 0.056 : 0.112, "y", 0.003, 5);
    }
  });
  const optics = assembly(skull, "optics", [0, 0, 0], ({ add }) => {
    for (const j of pair) {
      const angle = [0, 0.36 * j, j * 0.297];
      tab(add, 0xff1600, 0.139 * j, 0.026, 0.274, 0.173, 0.055, 0.042, ...angle);
      tab(add, 0xffc344, 0.134 * j, 0.026, 0.297, 0.093, 0.019, 0.01, ...angle);
    }
  }, new T.MeshBasicMaterial({ vertexColors: true }));
  for (const j of pair) {
    const flare = glow(0xff2b04, 0.32);
    flare.position.set(j * 0.134, 0.026, 0.315);
    optics.add(flare);
  }
  part(skull, "mandible", [0, -0.104, 0.102], ({ add, cylinder }) => {
    add(iron, plate([
      [-0.127, 0.074, 0.12, 0.184],
      [-0.086, 0.115, 0.184, 0.16],
      [-0.054, 0.112, 0.174, 0.151],
    ]));
    for (const j of pair) {
      tab(add, nickel, j * 0.121, -0.046, 0.059, 0.024, 0.069, 0.189, 0.48);
      cylinder(ivory, j * 0.073, -0.05, 0.302, 0.003, 0.07, "y", 0.026, 5);
    }
  });
}

function tail(spine) {
  part(spine, "tail", [0, 0.058, -0.54], ({ add }) => {
    for (let i = 0; i < 7; i++) {
      const r = 0.093 - i * 0.008;
      add(i === 5 ? amber : i === 6 ? ivory : iron, plate([
        [-0.078, r * 0.69, r * 0.78],
        [-0.051, r, r],
        [0.006, r, r],
        [0.052, r * 0.76, r * 0.8],
      ]), 0, 0.48 * i * 0.112 - 0.0045 * i ** 2, -0.114 * i, -1.07 - 0.07 * i);
    }
  });
}

// A heavy shoulder motor drives a narrow exposed piston and a sprung heel.
function leg(spine, j, k) {
  const hip = part(spine, "hip" + j + "/" + k, [j * 0.335, 0, k * 0.4], ({ add, cylinder }) => {
    const r = k > 0 ? 0.187 : 0.166;
    cylinder(rubber, 0, 0, 0, r, 0.186, "x", r, 16);
    cylinder(ash, j * 0.091, 0, 0, r * 0.84, 0.045, "x", r * 0.88, 16);
    cylinder(iron, j * 0.118, 0, 0, r * 0.72, 0.017, "x", r * 0.72, 16);
    cylinder(amber, j * 0.132, 0, 0, r * 0.48, 0.018, "x", r * 0.48, 16);
    cylinder(glass, j * 0.146, 0, 0, r * 0.36, 0.016, "x", r * 0.36, 8);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      tab(add, ash, j * 0.128, r * 0.601 * Math.sin(a), r * 0.601 * Math.cos(a), 0.01, 0.016, 0.016);
    }
    add(ivory, plate([
      [-0.355, 0.054, 0.061],
      [-0.249, 0.075, 0.12, k * 0.007],
      [-0.059, 0.091, r * 1.06, k * 0.044],
      [0.094, 0.088, r * 1.13, k * 0.044],
      [0.2, 0.083, 0.155, k * 0.045],
      [0.241, 0.043, 0.083, k * 0.054],
    ]));
    tab(add, amber, 0, 0.151, k * (r + 0.029), 0.098, 0.043, 0.04, -0.39 * k);
    for (let i = 0; i < 3; i++)
      tab(add, iron, j * (0.085 - i * 0.002), -0.184 - 0.023 * i, 0, 0.008, 0.011, 0.112, -k * 0.28);
  });
  const knee = part(hip, "shin", [0, -thigh, 0], ({ add, cylinder }) => {
    cylinder(rubber, 0, 0, 0, 0.089, 0.152, "x", 0.089, 12);
    cylinder(nickel, 0.079 * j, 0, 0, 0.068, 0.025, "x", 0.068, 12);
    cylinder(iron, 0.094 * j, 0, 0, 0.045, 0.011, "x", 0.045, 6);
    cylinder(iron, 0, -0.142, 0, 0.062, 0.209, "y", 0.051, 10);
    cylinder(amber, 0, -0.226, 0, 0.055, 0.025, "y", 0.055, 10);
    cylinder(ash, 0, -0.287, 0, 0.035, 0.147, "y", 0.035, 10);
    tab(add, nickel, j * 0.058, -0.189, -0.035 * k, 0.027, 0.281, 0.025);
    add(ash, plate([
      [-0.281, 0.026, 0.014, k * 0.056],
      [-0.149, 0.064, 0.034, k * 0.065],
      [-0.033, 0.04, 0.025, k * 0.073],
    ]));
  });
  part(knee, "paw", [0, -shank, 0], ({ add, cylinder }) => {
    cylinder(iron, 0, 0, 0, 0.053, 0.125, "x", 0.053, 10);
    cylinder(amber, j * 0.063, 0, 0, 0.028, 0.012, "x", 0.028, 8);
    tab(add, iron, 0, -0.064, 0.038, 0.077, 0.158, 0.095, -0.54);
    add(rubber, plate([
      [-0.198, 0.09, 0.078, 0.084],
      [-0.157, 0.096, 0.111, 0.097],
      [-0.098, 0.061, 0.073, 0.081],
    ]));
    for (let i = -1; i <= 1; i++) {
      const z = i ? 0.168 : 0.193;
      tab(add, nickel, i * 0.065, -0.16, z, 0.052, 0.058, 0.111, 0.26);
      tab(add, glass, i * 0.065, -0.184, z + 0.059, 0.035, 0.019, 0.068, 0.31);
    }
  });
}

export function dog() {
  const root = new T.Group();
  const spine = part(root, "spine", [0, 0.843, 0], chassis);
  head(spine);
  tail(spine);
  for (const j of pair) for (const k of pair) leg(spine, j, k);
  runHound({ m: root, gait: 0, pace: 0, wind: 0 });
  return root;
}

export function runHound({ m, gait, pace, wind, jump }) {
  const spine = m.getObjectByName("spine");
  const skull = spine.getObjectByName("skull");
  const u = gait * 1.14;
  const leap = Math.sin(Math.PI * T.MathUtils.clamp((wind - 0.27) / 0.73, 0, 1));
  const spring = jump ? Math.sin(Math.PI * jump.f) : leap;
  const brace = Math.sin(Math.PI * Math.min(1, wind / 0.32));
  const height = 0.843 - 0.096 * brace + 0.035 * pace * Math.cos(2 * u);
  spine.position.y = height + 0.84 * leap;
  spine.rotation.x = 0.053 * pace * Math.sin(u) - spring * 0.21 + brace * 0.135;
  skull.rotation.x = 0.051 - 0.65 * spine.rotation.x + 0.072 * wind;
  skull.getObjectByName("mandible").rotation.x = 0.06 + 0.58 * leap + 0.18 * brace;
  const tail = spine.getObjectByName("tail");
  tail.rotation.x = 0.12 * Math.cos(u) - 0.32 * spring;
  tail.rotation.y = 0.25 * Math.sin(u * 0.5);

  // Opposite knee bends in front and back. Solve to the ankle so the feet
  // stay level through shoulder motion and lift during the recovery stroke.
  for (const j of pair) for (const k of pair) {
    const hip = spine.getObjectByName("hip" + j + "/" + k);
    const knee = hip.children[0];
    const phase = u + (j === k ? 0 : Math.PI);
    const lift = pace * Math.max(0, Math.cos(phase));
    const reach = 0.31 * pace * Math.sin(phase) + k * (0.04 + spring * 0.29) - 0.065;
    const drop = height - 0.2 - 0.163 * lift - k * 0.4 * Math.sin(spine.rotation.x) - spring * 0.185;
    const bend = k * Math.acos(T.MathUtils.clamp(
      (drop * drop + reach * reach - thigh * thigh - shank * shank) / (2 * thigh * shank),
      -1, 1,
    ));
    const pitch = Math.atan2(shank * Math.sin(bend), thigh + shank * Math.cos(bend));
    hip.rotation.x = pitch - Math.atan2(reach, drop) - spine.rotation.x;
    knee.rotation.x = -bend;
    knee.children[0].rotation.x = bend - hip.rotation.x - spine.rotation.x + 0.26 * lift;
  }
}

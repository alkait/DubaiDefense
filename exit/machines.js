import * as T from "three";
import { assembly, alloy } from "../geometry";
import { glow } from "../models";

const iron = 0x242433,
  ceramic = 0xc6cbcf,
  orange = 0xff7523;
function optic(root, x, y, z, size) {
  const lens = new T.Mesh(
    new T.SphereGeometry(size, 12, 9),
    new T.MeshBasicMaterial({ color: 0xff3009 }),
  );
  lens.position.set(x, y, z);
  lens.add(glow(0xff3610, size * 6));
  root.add(lens);
  return lens;
}

function dog() {
  const root = new T.Group();
  const hull = assembly(
    root,
    "spine",
    [0, 0.85, 0],
    ({ round, oval, cylinder, pipe }) => {
      round(iron, 0, 0, 0, 0.46, 0.39, 1.02, 0.14);
      for (const j of [-1, 1]) {
        round(ceramic, 0, 0.07, j * 0.413, 0.53, 0.43, 0.36, 0.096);
        cylinder(iron, 0, 0, j * 0.4, 0.183, 0.75, "x");
        pipe(orange, 0.026, [
          [j * 0.25, 0.06, -0.29],
          [j * 0.27, 0.22, 0.1],
          [j * 0.235, 0.11, 0.46],
        ]);
        round(iron, j * 0.16, 0.41, 0.692, 0.098, 0.29, 0.14, 0.03, -0.48);
        round(orange, j * 0.16, 0.51, 0.641, 0.1, 0.045, 0.12);
      }
      oval(iron, 0, 0.212, 0.693, 0.526, 0.417, 0.59);
      round(iron, 0, 0.091, 0.935, 0.332, 0.19, 0.32, 0.051);
      round(ceramic, 0, 0.012, 0.875, 0.297, 0.065, 0.372, 0.021, -0.29);
      for (let i = 0; i < 5; i++)
        round(iron, 0, 0.221, i * 0.109 - 0.22, 0.44, 0.077, 0.051);
      pipe(iron, 0.053, [
        [0, 0.09, -0.52],
        [0, 0.25, -0.83],
        [0, 0.49, -1.12],
        [0, 0.5, -1.39],
      ]);
    },
    alloy,
  );
  for (const j of [-1, 1]) {
    optic(hull, j * 0.107, 0.235, 0.932, 0.052);
    for (const k of [-1, 1]) {
      const joint = assembly(
        hull,
        "hip" + j + "/" + k,
        [j * 0.326, 0, k * 0.39],
        ({ round, cylinder }) => {
          cylinder(0x67707a, 0, 0, 0, 0.147, 0.159, "x");
          cylinder(orange, j * 0.095, 0, 0, 0.081, 0.04, "x");
          round(ceramic, 0, -0.245, 0, 0.144, 0.54, 0.141, 0.054);
        },
        alloy,
      );
      assembly(
        joint,
        "shin",
        [0, -0.473, 0],
        ({ round, cylinder }) => {
          cylinder(iron, 0, 0, 0, 0.109, 0.16, "x");
          round(iron, 0, -0.237, 0, 0.1, 0.5, 0.133);
          round(0x60616a, 0, -0.481, 0, 0.157, 0.119, 0.211, 0.04);
        },
        alloy,
      );
    }
  }
  return root;
}
function bulldozer() {
  const root = new T.Group();
  assembly(
    root,
    "crusher",
    [0, 0, 0],
    ({ round, cylinder, pipe, ring }) => {
      round(iron, 0, 1.24, 0, 3.27, 1.74, 4.79, 0.26);
      round(orange, 0, 2.27, -0.43, 3.49, 0.88, 3.94, 0.18);
      round(iron, 0, 3.12, -0.66, 2.67, 1.66, 2.59, 0.32);
      round(0x4c5561, 0, 3.99, -0.63, 2.89, 0.22, 2.78, 0.1);
      // Keep the exposed core readable from either side after a dodge.
      for (const end of [1.91, -2.47]) {
        const face = Math.sign(end);
        cylinder(iron, 0, 2.29, end - face * 0.22, 0.72, 0.54, "z");
        ring(0x969598, 0, 2.29, end + face * 0.05, 0.58, 0.071);
        ring(orange, 0, 2.29, end + face * 0.075, 0.457, 0.028);
      }
      for (let n = 0; n < 5; n++)
        round(
          0x656373,
          0,
          3.02 + n * 0.179,
          -1.985,
          1.91,
          0.078,
          0.16,
          0.02,
          0.31,
        );
      for (let j of [-1, 1]) {
        round(iron, 1.79 * j, 0.84, 0, 1.2, 1.67, 5.83, 0.53);
        for (let i = 0; i < 5; i++)
          round(
            0x494759,
            j * 1.79,
            0.35 + i * 0.249,
            -2.91,
            1.06,
            0.147,
            0.127,
          );
        for (let i = 0; i < 3; i++)
          round(
            iron,
            j * (0.92 + i * 0.234),
            2.27,
            -2.412,
            0.122,
            0.76,
            0.041,
            0.02,
            0,
            0,
            j * 0.34,
          );
        for (let i = -2; i <= 2; i++) {
          cylinder(0x45424a, j * 2.39, 0.84, 1.021 * i, 0.523, 0.1, "x");
          cylinder(orange, j * 2.48, 0.84, 1.021 * i, 0.29, 0.11, "x");
        }
        for (let i = -7; i <= 7; i++)
          round(0x414451, 1.79 * j, 1.665, i * 0.352, 1.14, 0.114, 0.22);
        cylinder(iron, 1.38 * j, 3.07, -2.04, 0.19, 2.38);
        pipe(0x979292, 0.16, [
          [j * 1.37, 2.78, -0.91],
          [j * 2.57, 3, 1],
          [j * 2.57, 1.4, 3.1],
        ]);
        round(orange, j * 2.54, 1.36, 1.27, 0.28, 0.53, 4.1, 0.08, 0.22);
      }
      round(0xb64b18, 0, 0.84, 3.16, 5.56, 1.62, 0.46, 0.12, -0.23);
      for (let n = -6; n <= 6; n++) {
        round(iron, n * 0.4, 0.17, 3.45, 0.31, 0.25, 0.62, 0.041);
        round(
          0xfda43a,
          n * 0.398,
          0.96,
          3.392,
          0.14,
          1.1,
          0.071,
          0.01,
          -0.23,
          0,
          0.32,
        );
      }
    },
    alloy,
  );
  optic(root, 0, 3.26, 0.669, 0.35);
  const core = new T.Group();
  core.name = "reactor";
  core.visible = false;
  optic(core, 0, 2.29, 1.99, 0.447);
  optic(core, 0, 2.29, -2.55, 0.447);
  root.add(core);
  const warning = new T.Mesh(
    new T.PlaneGeometry(4, 30),
    new T.MeshBasicMaterial({
      color: 0xff2b14,
      transparent: true,
      opacity: 0.33,
      depthWrite: false,
    }),
  );
  warning.rotation.x = -Math.PI / 2;
  warning.position.set(0, 0.092, 16);
  warning.name = "lane";
  root.add(warning);
  return root;
}
const templates = {};
export function machine(type) {
  if (!templates[type]) templates[type] = type === 3 ? dog() : bulldozer();
  return templates[type].clone();
}
export function runHound(e) {
  const spine = e.m.getObjectByName("spine"),
    u = e.gait * 1.14;
  const leap = Math.sin(
    Math.PI * T.MathUtils.clamp((e.wind - 0.27) / 0.73, 0, 1),
  );
  spine.position.y = 0.837 + 0.052 * e.pace * Math.cos(u * 2) + 0.84 * leap;
  spine.rotation.x = 0.11 * Math.sin(u) - leap * 0.23;
  for (const j of [-1, 1])
    for (const k of [-1, 1]) {
      const hip = spine.getObjectByName("hip" + j + "/" + k);
      const phase = u + (j * k === 1 ? 0 : Math.PI);
      hip.rotation.x =
        0.445 * k + e.pace * 0.65 * Math.sin(phase) - leap * 0.681 * k;
      hip.children[0].rotation.x = -k * (0.9 + 0.54 * e.pace * Math.cos(phase));
    }
}

// Telegraph a straight charge before locking the heading. Crashes expose
// the cooling core, so even players shooting continuously have to move.
export function ram(e, dt, p, world, damage, feedback, impact) {
  const v = e.m.position,
    core = e.m.getObjectByName("reactor"),
    line = e.m.getObjectByName("lane");
  if (!e.arrived) {
    // Break through the parked truck before locking the first charge.
    e.m.rotation.y = 0;
    line.visible = core.visible = false;
    v.z += dt * 10.4;
    if (!e.breached && v.z >= -46) {
      e.breached = true;
      world.smash(-10, -42);
      impact(-10, -41);
      feedback.exit("crash", 0.9);
    }
    if (v.z >= -36) e.arrived = true;
    return;
  }
  e.open = Math.max(0, (e.open || 0) - dt);
  core.visible = e.open > 0;
  e.m.rotation.x = core.visible ? 0.145 : 0;
  line.visible = false;
  if (e.open) return;
  e.timer = (e.timer || 0) + dt;
  if (!e.rushing) {
    if (e.timer < 0.76) e.m.rotation.y = Math.atan2(p.x - v.x, p.z - v.z);
    if (e.timer <= dt) feedback.exit("engine", 0.61);
    line.visible = true;
    line.material.opacity = 0.22 + 0.16 * Math.sin(e.timer * 21);
    if (e.timer < 1.96) return;
    e.rushing = true;
    e.timer = 0;
    e.struck = false;
  }
  const dx = Math.sin(e.m.rotation.y),
    dz = Math.cos(e.m.rotation.y);
  const x = v.x + dx * dt * 17,
    z = v.z + dz * dt * 17;
  const tipX = x + dx * 3,
    tipZ = z + dz * 3;
  if (world.topple(tipX, tipZ)) {
    impact(tipX, tipZ);
    feedback.play("slam", 0.47);
  }
  if (!e.struck && Math.hypot(p.x - tipX, p.z - tipZ) < 3.22) {
    e.struck = true;
    damage(31, dx, dz);
  }
  if (
    world.blocked(tipX, tipZ, 1.65) ||
    world.blocked(x, z, 1.72) ||
    e.timer > 2.1
  ) {
    world.smash(tipX, tipZ);
    impact(tipX, tipZ);
    feedback.exit("crash", 0.78);
    e.rushing = false;
    e.timer = 0;
    e.open = 3.35;
    core.visible = true;
  } else {
    v.x = x;
    v.z = z;
  }
}

// Choose the landing before takeoff. A vault may clear a bench, never a
// shopfront, a closed gate or a piece of open water.
export function vault(e, p, world, dt) {
  const v = e.m.position;
  if (!e.jump && !e.wind && !e.stun) {
    const d = Math.hypot(p.x - v.x, p.z - v.z);
    if (d > 5 && d < 19) {
      const stop = Math.min(6.7, d - 1);
      const target = new T.Vector3(
        v.x + ((p.x - v.x) * stop) / d,
        0,
        v.z + ((p.z - v.z) * stop) / d,
      );
      if (
        !world.blocked(target.x, target.z, 0.8) &&
        !world.clear(v, target, 0.57) &&
        world.clear(v, target, 0.8, true)
      ) {
        e.jump = { start: v.clone(), target, f: 0 };
        e.m.rotation.y = Math.atan2(target.x - v.x, target.z - v.z);
      }
    }
  }
  if (!e.jump) return false;
  const j = e.jump;
  j.f = Math.min(1, j.f + dt / 0.68);
  v.lerpVectors(j.start, j.target, j.f);
  v.y = 1.78 * Math.sin(j.f * Math.PI);
  if (j.f === 1) {
    e.jump = null;
    v.y = 0;
  }
  return true;
}

import * as T from "three";
import { finishArmor } from "./armor";
import { bulldozer, updateBulldozer } from "./bulldozer";
import { dog } from "./hound";
import { sentinel } from "./sentinel";

export { runHound } from "./hound";

const builders = { 1: sentinel, 3: dog, 4: bulldozer };
const templates = {};
export function machine(type) {
  const template = (templates[type] ??= finishArmor(builders[type]()));
  return template.clone();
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
    updateBulldozer(e.m, dt * 10.4, 0);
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
  if (e.open) {
    updateBulldozer(e.m, 0, e.open);
    return;
  }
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
    updateBulldozer(e.m, dt * 17, 0);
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

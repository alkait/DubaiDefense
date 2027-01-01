import { pose } from "./actors";

// Background runners use the same wound and fall rig as the mission cast,
// but never satisfy an escort or increment the number rescued.
export function resetRunner(a) {
  Object.assign(a, {
    civil: true,
    ambient: true,
    dead: 0,
    injury: 0,
    immune: 0,
    health: 2,
  });
  a.m.rotation.x = 0;
  for (const stain of [...(a.m.getObjectByName("upper")?.children || [])])
    if (stain.name === "claw marks") stain.removeFromParent();
}
export function reacting(a, dt) {
  a.immune = Math.max(0, a.immune - dt);
  if (a.dead) {
    const settling = a.dead < 1.52;
    a.dead += dt;
    a.m.rotation.x = 0;
    if (settling) pose(a.m, 0, 0, 0, 0, 0, 0, 0, a.dead);
    return true;
  }
  a.injury = Math.max(0, a.injury - dt);
  a.m.rotation.x = -0.34 * Math.sin((Math.PI * a.injury) / 0.68);
  return false;
}

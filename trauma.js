import * as T from "three";
import { assembly } from "./geometry";

// Blood stays in world space after a hit. The slashes stay on the victim's
// jacket as the chest moves, including during the fall.
const wound = new T.Group();
assembly(wound, "claw marks", [0, 0, 0], ({ oval, pipe }) => {
  for (const j of [-1, 0, 1]) {
    const y = j * 0.04;
    oval(0x7d0917, 0, y, 0, 0.215, 0.056, 0.029, 0, 0, 0.54);
    pipe(0x410711, 0.011, [
      [-0.085, y - 0.053, 0],
      [0, y, 0.017],
      [0.081, y + 0.05, 0],
    ]);
    pipe(0xe32723, 0.005, [
      [-0.06, y - 0.032, 0.015],
      [0, y + 0.006, 0.024],
      [0.069, y + 0.044, 0.016],
    ]);
    oval(0x970419, j * 0.047, y - 0.042, 0, 0.015, 0.083, 0.02);
  }
});
const dropGeometry = new T.IcosahedronGeometry(1, 0);
const dropMaterial = new T.MeshStandardMaterial({ roughness: 0.27 });
const up = new T.Vector3(0, 1, 0);

export function trauma() {
  const capacity = 640;
  const drops = new T.InstancedMesh(dropGeometry, dropMaterial, capacity);
  drops.name = "impact droplets";
  drops.frustumCulled = false;
  drops.count = 0;
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const items = [],
    spare = new T.Object3D(),
    vel = new T.Vector3();
  function impact(victim, source, fatal) {
    const { x, z } = victim.position;
    const dir = Math.atan2(x - source.x, z - source.z);
    const mark = wound.clone();
    const angle = dir + Math.PI - victim.rotation.y;
    mark.rotation.y = angle;
    mark.position.set(
      0.201 * Math.sin(angle),
      0.244 + Math.random() * 0.131,
      0.158 * Math.cos(angle),
    );
    const upper = victim.getObjectByName("upper");
    if (upper) upper.add(mark);
    else if (victim.userData.patient) {
      mark.position.set(0, 1.54, -0.49);
      mark.rotation.set(-Math.PI / 2, 0, 0);
      victim.add(mark);
    }
    const amount = fatal ? 72 : 35;
    for (let i = 0; i < amount; i++) {
      const a = dir + (Math.random() - 0.5) * (i % 3 ? 1.65 : 6.28);
      const speed = (0.53 + Math.random() * 3.6) * (fatal ? 1.42 : 1);
      items.push({
        x,
        z,
        y: 1.21 + Math.random() * 0.19,
        dx: Math.sin(a) * speed,
        dz: Math.cos(a) * speed,
        dy: Math.random() * 4 - 0.68,
        age: 0,
        r: 0.016 + Math.random() ** 2 * 0.053,
        color: i % 4 ? 0xa00712 : 0xe51b22,
      });
    }
    if (fatal)
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * 6.28,
          d = 0.41 * Math.random();
        items.push({
          x: x + d * Math.sin(a),
          z: z + d * Math.cos(a),
          age: 0,
          pool: true,
          r: 0.23 + Math.random() * 0.29,
          color: i % 3 ? 0x590410 : 0x830a15,
        });
      }
    if (items.length > capacity) items.splice(0, items.length - capacity);
  }
  function update(dt) {
    if (!items.length) return;
    let n = 0;
    for (const item of items) {
      const { x, z, y, dx, dy, dz, r, pool } = item;
      const age = (item.age += dt);
      if (age > (pool ? 50 : 24)) continue;
      if (pool) {
        const size = T.MathUtils.smoothstep(age, 0.36, 3.12) * r;
        spare.position.set(x, 0.048, z);
        spare.scale.set(size, 0.007, size * 0.75);
        spare.rotation.set(0, r * 123, 0);
      } else {
        const landing = (dy + Math.sqrt(dy * dy + 21 * y)) / 10.5;
        const t = Math.min(landing, age);
        spare.position.set(x + dx * t, y + dy * t - 5.25 * t * t, z + dz * t);
        if (age >= landing) {
          spare.position.y = 0.046;
          spare.scale.set(1.32 * r, 0.006, 2 * r);
          spare.rotation.set(0, Math.atan2(dx, dz), 0);
        } else {
          spare.quaternion.setFromUnitVectors(
            up,
            vel.set(dx, dy - 10.5 * t, dz).normalize(),
          );
          spare.scale.set(0.61 * r, r * (age < 0.21 ? 3.38 : 1.56), r * 0.61);
        }
      }
      spare.updateMatrix();
      drops.setMatrixAt(n, spare.matrix);
      drops.setColorAt(n, tint.setHex(item.color));
      items[n++] = item;
    }
    drops.count = items.length = n;
    drops.instanceMatrix.needsUpdate = true;
    if (drops.instanceColor) drops.instanceColor.needsUpdate = true;
  }
  const tint = new T.Color();
  return {
    drops,
    impact,
    update,
    reset() {
      drops.visible = true;
      drops.count = items.length = 0;
    },
  };
}

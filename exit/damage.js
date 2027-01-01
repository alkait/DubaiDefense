import * as T from "three";

// Shared geometry is also used by the enemy templates. Swap only this
// machine's materials when a plate heats up or the plating is scorched.
const states = new WeakMap();
function surface(robot, state) {
  if (!robot.panels) {
    robot.panels = [];
    robot.m.traverse((m) => {
      if (!m.isMesh || !m.material.isMeshStandardMaterial) return;
      const base = m.material;
      if (!states.has(base)) {
        const hot = base.clone(),
          burnt = base.clone();
        hot.emissive.setHex(0xff7432);
        hot.emissiveIntensity = 0.99;
        burnt.color.setHex(0x7f736c);
        burnt.roughness = 0.95;
        states.set(base, [base, hot, burnt]);
      }
      robot.panels.push([m, states.get(base)]);
    });
  }
  if (state === robot.surface) return;
  robot.surface = state;
  for (const [m, materials] of robot.panels) m.material = materials[state];
}
export function machineHits() {
  const wrecks = [];
  return {
    reset() {
      wrecks.length = 0;
    },
    hit(e, feedback) {
      e.impact = 0.235;
      e.roll = e.hp % 2 === 0 ? 1 : -1;
      surface(e, 1);
      feedback.impact(
        ["ping", "plate", "clank"][e.hp % 3],
        0.42,
        0.78 + Math.random() * 0.36,
      );
      if (!e.hp) {
        wrecks.push(e);
        feedback.impact("snap", 0.45, 1.21);
        feedback.impact("sink", 0.31, 1.49, 0.16);
        if (e.type === 4) feedback.impact("drop", 0.8);
      }
    },
    step(enemies, dt, scatter) {
      for (const e of enemies) {
        if (!e.impact) continue;
        e.impact = Math.max(0, e.impact - dt);
        const f = e.impact / 0.235;
        const force = Math.sin(f * Math.PI) * f;
        surface(e, f > 0.74 ? 1 : e.hp <= (e.type === 4 ? 14 : 3) ? 2 : 0);
        if (e.type === 4) {
          e.m.rotation.z = e.roll * 0.047 * force;
        } else if (e.type === 3) {
          const body = e.m.getObjectByName("spine");
          body.rotation.z = e.roll * 0.66 * force;
          body.rotation.x -= force * 0.53;
        } else {
          const chest = e.m.getObjectByName("upper");
          chest.rotation.x -= 0.59 * force;
          chest.rotation.z += e.roll * 0.49 * force;
          e.m.getObjectByName("optic").rotation.y += e.roll * 0.47 * force;
          e.m.getObjectByName("arm" + e.roll).rotation.z +=
            e.roll * force * 1.14;
        }
        if (e.hp <= 2 && f > 0.39 && f < 0.71)
          scatter(
            e.m.position
              .clone()
              .add(new T.Vector3(0, e.type === 3 ? 0.7 : 1.5, 0)),
            2,
          );
      }
      for (let i = wrecks.length - 1; i >= 0; i--) {
        const e = wrecks[i],
          m = e.m;
        e.fall = (e.fall || 0) + dt;
        const t = e.fall,
          fall = T.MathUtils.smoothstep(t, 0.11, 0.74);
        if (t > 0.09) surface(e, 2);
        if (e.type === 3) {
          const body = m.getObjectByName("spine");
          body.rotation.z = e.roll * fall * 1.96;
          body.position.y = 0.83 - 0.55 * fall;
          body.rotation.x *= 1 - fall;
        } else if (e.type !== 4) {
          const buckle = T.MathUtils.smoothstep(t, 0, 0.39);
          m.getObjectByName("pelvis").position.y = 0.99 - buckle * 0.62;
          const chest = m.getObjectByName("upper");
          chest.rotation.set(0.68 * buckle, 0, e.roll * 1.24 * fall);
          m.getObjectByName("sensor").visible = false;
          m.getObjectByName("optic").rotation.x = 0.74 * fall;
          for (const j of [-1, 1]) {
            m.getObjectByName("leg" + j).rotation.x = -1.13 * buckle;
            m.getObjectByName("knee" + j).rotation.x = 2.31 * buckle;
            m.getObjectByName("arm" + j).rotation.x = 0.63 * buckle;
          }
        }
        if (t > 3.8) m.position.y -= dt * 2.3;
        if (t > 4.66) {
          m.removeFromParent();
          wrecks.splice(i, 1);
        }
      }
    },
  };
}

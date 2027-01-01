import * as T from "three";
import { pose } from "./actors";
import { bridgeShot } from "./exit/sequence";

const { smoothstep, lerp } = T.MathUtils;
// Camera start, end, point of interest, vertical field of view.
const hospital = [
  [[2.9, 2.3, 41], [2.43, 1.51, 39.5], [-2, 1.53, 37.8], 41],
  [[-25, 1.42, -11.3], [-23, 2.28, -9], [-27.1, 1.33, -14], 46],
  [[19, 2.28, -17.4], [20.48, 2.07, -18.7], [21, 2, -21.35], 40],
  [[-17.8, 1.26, 1], [-19.74, 1.58, 0.26], [-20, 1.51, -5.34], 45],
  [[9, 4, -40], [5, 3, -44], [0, 1.6, -54], 51],
  [[-7, 1.44, -46], [-5, 2.66, -48], [1, 1.56, -54], 53],
  [[-5, 1.3, -45], [-1.5, 2.15, -45], [5, 1.76, -47], 48],
];
const park = [
  [[-13.9, 3.91, -44.92], [-16.23, 1.86, -45.3], [-20, 1.62, -47], 48],
  [[-16.88, 1.66, -45.91], [-14.82, 2.56, -46.13], [-20, 1.53, -47], 41],
  null,
  [[-92.87, 2.77, 31.62], [-92.06, 3.5, 30.49], [-95, 4.73, 34], 41],
  [[-43.68, 1.59, 74.19], [-42.9, 1.78, 73.14], [-44, 1.49, 76.77], 43],
  [[41.52, 1.24, 76.6], [39.85, 1.61, 78.84], [40, 1.56, 84.36], 49],
  [[10.5, 3.5, -18], [6.1, 1.7, -21.4], [8, 1, -13], 56],
];
export function insertCamera(cam, second, goal, f) {
  if (second && goal === 1) {
    cam.position.set(-16.2 - f * 0.56, 1.71, -45.63);
    cam.lookAt(-19.7, 1.37, -47);
  } else if (second && goal === 5) {
    cam.position.set(42.5 - f * 1.1, 1.46, 74.8 + f * 1.2);
    cam.lookAt(40, 2.21, 83);
  } else if (second && goal === 6) {
    cam.position.set(3.7 - f, 2.41, -19.7);
    cam.lookAt(7.6, 1.14, -12);
  } else if (second) {
    const x = goal === 3 ? -95 : -44,
      z = goal === 3 ? 34 : 77;
    cam.position.set(x - 0.66 + 0.53 * f, 1.62, z - 2.79 + 0.28 * f);
    cam.lookAt(x, 1.4, z - 0.6);
  } else {
    cam.position.set(-25.46 - f * 0.43, 1.39, -11.64 - f * 0.21);
    cam.lookAt(-26, 1.14, -13.36);
  }
  cam.fov = second && goal === 5 ? 44 : 51;
  cam.updateProjectionMatrix();
}

export function successShot({
  world,
  cam,
  player,
  feedback,
  second,
  stage,
  people,
  wreck,
  lighting,
  label,
}) {
  let age = 0;
  const evacuees = people.filter(
    (a) => a.safe && !a.dead && (second ? a.id >= 4 : a.id >= 6 && a.id < 10),
  );

  const duration = second
    ? [1.92, 1.22, 1.72, 2.39, 2.11, 1.96, 1.81, 2.17][stage]
    : 1.27;
  const crossing =
    second && stage === 2 ? bridgeShot(world, cam, player, feedback) : null;
  function frame(dt, g, w, h) {
    const before = age;
    age += dt;
    const f = smoothstep(age, 0, duration);
    if (crossing) crossing(dt);
    else {
      if (second && stage === 7 && wreck) {
        const m = wreck.m,
          v = m.position;
        m.rotation.x = 0.12 + f * 0.27;
        m.rotation.z = -f * 0.23;
        m.position.y = -f * 0.52;
        m.getObjectByName("reactor").visible = age < 0.47;
        const end = player.clone().sub(v).setY(0).normalize();
        const offset = 3.7 - 4.5 * f;
        cam.position.set(
          v.x + end.x * 9 + end.z * offset,
          1.66 + f * 2.16,
          v.z + end.z * 9 - end.x * offset,
        );
        cam.lookAt(v.x, 1.61, v.z);
        cam.fov = 49;
        if (before < 0.43 && age >= 0.43) {
          world.smash(v.x, v.z);
          feedback.impact("overload", 0.57);
          feedback.play("blast", 0.72);
        }
      } else {
        let [from, to, focus, fov] = (second ? park : hospital)[stage];
        if (second && (stage === 3 || stage === 4)) {
          const off = stage === 3;
          if (age > 0.74) {
            from = off ? [-42, 1.91, 73.78] : [-40, 2.8, 74];
            to = off ? [-43.41, 1.55, 74.67] : [-33, 3.4, 75];
            focus = off ? [-44, 1.42, 76.38] : [-8, 4.2, 76];
            fov = off ? 43 : 59;
          }
          if (before < 0.83 && age >= 0.83) {
            lighting(off);
            feedback.impact("clank", 0.74, 0.8);
            if (!off) feedback.play("engine", 0.44);
          }
        }
        cam.position.set(...from.map((v, i) => lerp(v, to[i], f)));
        cam.lookAt(...focus);
        cam.fov = fov;
      }
      if (second) {
        const tripping = stage === 3;
        const restoring = stage === 4 && age < 0.83;
        const step = restoring ? 4 : Math.min(8, stage + 1);
        const hold = tripping
          ? 2.3 * (1 - smoothstep(age, 0.76, 1.33))
          : restoring
            ? 2.3
            : 0;
        world.update(step, dt, hold, cam.position);
        if (stage === 7 && wreck) world.burnWreck(wreck.m.position, age - 0.42);
        if (stage === 5 || stage === 6) {
          for (const a of people.slice(4)) {
            if (a.dead) continue;
            const m = a.m;
            if (stage === 5) {
              const run = smoothstep(age, 0.68, 2.2);
              m.position.z = lerp(
                a.id < 6 ? 84.56 : 86,
                a.id < 6 ? 80.5 : 81.86,
                run,
              );
              m.rotation.y = Math.PI;
              pose(m, age * 12 + a.phase, Math.min(1, run * 5), 0.24);
            } else {
              const dest = a.exitRoute?.[a.exitIndex];
              if (!dest) continue;
              const v = m.position;
              const dx = dest.x - v.x,
                dz = dest.z - v.z,
                dist = Math.hypot(dx, dz);
              const step = Math.min(1, (dt * 5.82) / Math.max(0.001, dist));
              v.x += dx * step;
              v.z += dz * step;
              if (step === 1) a.exitIndex++;
              m.rotation.y = Math.atan2(dx, dz);
              pose(m, age * 13 + a.phase, 1, 0.23);
            }
          }
        }
        if (stage === 6 && evacuees.length) {
          const center = new T.Vector3();
          for (const a of evacuees) center.add(a.m.position);
          center.multiplyScalar(1 / evacuees.length);
          cam.position.set(center.x + 5 + f, 2.83 - f * 0.6, center.z - 7 + f);
          cam.lookAt(center.x, 1, center.z);
        }
      } else {
        world.update(stage + 1, dt, 0);
        if (stage === 4 || stage === 5) {
          const riders =
            stage === 4 ? evacuees : people.slice(10).filter((a) => a.safe);
          for (const [i, a] of riders.entries()) {
            const side = i % 2 ? 1 : -1;
            const van = world.convoy[i % 2].position;
            const run = Math.min(1, age * (1.15 - i * 0.075));
            a.m.visible = run < 1;
            a.m.position.set(van.x + side * 0.61, 0, van.z + 8.1 - run * 5.21);
            a.m.rotation.y = Math.PI;
            pose(a.m, age * 12 + a.phase, 1, 0.28);
            if (age >= duration) a.m.visible = false;
          }
        }
        if (stage === 6 && wreck) {
          const m = wreck.m,
            v = m.position;
          m.rotation.z = f * 1.55;
          m.position.y = -0.26 * f;
          cam.position.set(v.x + 5, 2.43, v.z + 7.1 - f * 1.5);
          cam.lookAt(v.x, 1.47 - f * 0.6, v.z);
          if (age >= duration) m.removeFromParent();
        }
        if (stage === 0) {
          const m = people[0].m;
          m.position.z = 38 - 6.5 * Math.max(0, age - 0.39);
          m.rotation.y = Math.PI;
          pose(m, age * 13, smoothstep(age, 0.3, 0.67), 0.32);
        }
      }
      cam.updateProjectionMatrix();
    }
    world.sky.position.copy(cam.position);
    g.clearRect(0, 0, w, h);
    g.save();
    g.fillStyle = "#040812";
    g.fillRect(0, 0, w, h * 0.071);
    g.fillRect(0, 0.906 * h, w, h * 0.094);
    g.fillStyle = "#ffbc63";
    g.font = "bold " + Math.min(21, h * 0.03) + "px monospace";
    g.textAlign = "center";
    g.fillText(label, w * 0.5, h * 0.966, w * 0.92);
    g.restore();
    return age >= duration;
  }
  return { stage, frame };
}

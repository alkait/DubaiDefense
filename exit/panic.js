import { reacting, resetRunner } from "../pedestrians";
import * as T from "three";
import { actor, pose } from "../actors";

export function takeCover(m, t, which) {
  const beat = t * 2.7 + which;
  const wave = Math.sin(beat);
  pose(m, t, 0.035, 0.28, 0, 0, t);
  const body = m.getObjectByName("upper"),
    head = m.getObjectByName("neck");
  const duck = which % 3 === 0 ? 0.5 + 0.13 * wave : 0.12 + 0.073 * wave;
  body.rotation.x += duck;
  body.position.y -= duck * 0.43;
  head.rotation.y = 0.69 * Math.sin(beat * 0.63);
  head.rotation.x -= 0.67 * duck;
  for (const j of [-1, 1]) {
    const arm = m.getObjectByName("arm" + j),
      elbow = m.getObjectByName("elbow" + j);
    const signal = j === (which % 2 ? 1 : -1) && which % 3 === 1;
    arm.rotation.x = signal ? -2.6 - 0.36 * wave : -0.85 - duck * 0.49;
    arm.rotation.z = j * (signal ? 0.48 + 0.44 * Math.sin(beat * 1.6) : 0.46);
    elbow.rotation.x = signal ? -0.51 : -2.12 + 0.19 * wave;
    const leg = m.getObjectByName("leg" + j);
    leg.position.y -= duck * 0.43;
    leg.rotation.x -= duck * 1.33;
    m.getObjectByName("knee" + j).rotation.x += duck * 2.49;
  }
}

// Evacuees leave once. Late groups circulate along the emergency routes.
// Stage-relative clocks keep the far concourse occupied until the blackout.
export function evacuationRoutes(kit, nav) {
  const people = [];
  let time = 0;
  const { random, root } = kit;
  const clothing = ["guest", "visitor", "porter", "driver", "abaya", "emirati"];
  for (const [stage, num, x, z, u, v, ongoing = false] of [
    [-1, 4, -59, 12, -93, 27],
    [-1, 4, -69, 19, -99, 40],
    [0, 4, -4, -88, -3, -99],
    [0, 3, 4, -80, 3, -101],
    [0, 4, 12, -61, 14, -98],
    [0, 4, -16, -67, -15, -100],
    [0, 3, 32, -63, 18, -94],
    [0, 3, -31, -76, -38, -99],
    [1, 4, -12, -53, -34, -76],
    [1, 4, 4, -48, 32, -65],
    [1, 3, -9, -24, -29, -52],
    [2, 4, -80, 23, -103, 42],
    [3, 4, -90, 36, -108, 12],
    [3, 4, -105, 27, -92, 57],
    [3, 3, -86, 57, -67, 70],
    [4, 5, -70, 73, -96, 48],
    [4, 4, -54, 71, -23, 80],
    [4, 4, -28, 72, -69, 73],
    [5, 4, -7, 76, 34, 64],
    [5, 4, 16, 69, -23, 75],
    [5, 3, 44, 67, 53, 59],
    [6, 4, 28, 51, 54, 62],
    [6, 3, 3, -25, 27, -73],
    [0, 5, -4, -89, 4, -56, true],
    [0, 4, 14, -89, 28, -51, true],
    [0, 5, -18, -83, -16, -29, true],
    [0, 4, -25, -13, 7, -38, true],
    [2, 6, -91, 27, -114, -9, true],
    [2, 5, -122, -34, -105, 31, true],
    [2, 5, -109, 22, -88, 54, true],
    [3, 5, -92, 47, -59, 74, true],
    [3, 6, -65, 69, -19, 78, true],
    [3, 4, -24, 78, 20, 69, true],
    [4, 6, 5, 75, 40, 77, true],
    [4, 5, 35, 68, 74, 58, true],
    [4, 4, 50, 64, 24, 39, true],
    [6, 4, -16, -31, 13, -19, true],
  ]) {
    nav.useReturnBridge(stage > 2);
    for (let i = 0; i < num; i++) {
      const id = people.length;
      const kind = clothing[(id * 5 + Math.floor(id / 3)) % clothing.length],
        m = actor(kind);
      const variation = 0.89 + random() * 0.149;
      m.scale.multiplyScalar(variation);
      if (!m.userData.draped) {
        const tint = new T.Color().setHSL(random(), 0.61, 0.68);
        const cloth = m.getObjectByName("body").material.clone();
        cloth.color.copy(tint);
        for (const k of ["body", "arm1", "arm-1", "elbow1", "elbow-1"])
          m.getObjectByName(k).material = cloth;
      }
      const from = nav.closest({
        x: x + random() * 5 - 2.5,
        z: z + random() * 6 - 3,
      });
      const to = nav.closest({
        x: u + random() * 6 - 3,
        z: v + random() * 5 - 2.5,
      });
      const path = nav.directions(from, to);
      // Offset the line within the bay to prevent people stacking on a node.
      const dx = (i % 2 ? 1 : -1) * (0.34 + random() * 0.61),
        dz = (i - 1) * 0.89;
      const points = path.map((q) =>
        nav.blocked(q.x + dx, q.z + dz, 0.39)
          ? { x: q.x, z: q.z }
          : { x: q.x + dx, z: q.z + dz },
      );
      root.add(m);
      m.visible = false;
      people.push({
        stage,
        ongoing,
        m,
        points,
        speed: 3.46 + random() * 2.15,
        delay: i * 0.67 + random() * 1.47,
        seed: random() * 7,
        id,
      });
    }
  }
  nav.useReturnBridge(false);
  function reset() {
    time = 0;
    for (const a of people) {
      resetRunner(a);
      const q = a.points[0];
      a.m.position.set(q.x, 0, q.z);
      a.m.rotation.y = a.seed;
      a.index = a.direction = 1;
      if (a.ongoing && a.points.length > 1) {
        const next = a.points[1],
          f = (a.seed % 1) * 0.89;
        a.m.position.set(q.x + (next.x - q.x) * f, 0, q.z + (next.z - q.z) * f);
      }
      a.clock = -a.delay;
      a.m.visible = false;
    }
  }
  reset();
  return {
    reset,
    people,
    update(stage, dt, p, opening, enemies = []) {
      time += dt;
      for (const a of people) {
        const { m, points, id } = a,
          q = m.position;
        const nearby = Math.hypot(q.x - p.x, q.z - p.z) < 38;
        if (reacting(a, dt)) {
          m.visible = nearby;
          continue;
        }
        if (a.ongoing && points.length > 1 && !points[a.index]) {
          a.direction *= -1;
          a.index += 2 * a.direction;
          a.clock = -0.22 - (id % 5) * 0.23;
        }
        if ((!a.ongoing && stage >= 7) || !points[a.index]) {
          m.visible = false;
          continue;
        }
        if (a.stage < 0 && !opening) {
          m.visible = false;
          continue;
        }
        if (stage >= a.stage && (!opening || a.stage < 0)) a.clock += dt;
        m.visible = nearby && stage >= a.stage - 1;
        if (stage === 7 && a.ongoing && a.stage < 2 && q.z < -54)
          m.visible = false;
        const threat =
          m.visible &&
          enemies.find(
            (e) => e.victim === a || e.m.position.distanceToSquared(q) < 19,
          );
        if (threat && a.ongoing) {
          const v = threat.m.position,
            ahead = points[a.index];
          if (
            (ahead.x - q.x) * (v.x - q.x) + (ahead.z - q.z) * (v.z - q.z) > 0 &&
            points[a.index - a.direction]
          ) {
            a.index -= a.direction;
            a.direction *= -1;
          }
          a.clock = Math.max(a.clock, 0);
        }
        if (a.clock < 0) {
          if (m.visible) takeCover(m, a.seed + time, id);
          continue;
        }
        const dx = points[a.index].x - q.x,
          dz = points[a.index].z - q.z,
          d = Math.hypot(dx, dz);
        const travel = Math.min(
          d,
          dt * (a.injury > 0.23 ? 0.72 : a.speed + (threat?.wind ? 0.2 : 0)),
        );
        if (d > 0.00001) {
          q.x += (dx * travel) / d;
          q.z += (dz * travel) / d;
        }
        if (d < 0.18) a.index += a.direction;
        if (!m.visible) continue;
        m.rotation.y = Math.atan2(dx, dz);
        pose(
          m,
          a.seed + a.clock * a.speed * 2.6,
          0.91,
          0,
          0,
          0.21 * Math.sin(a.clock * 3),
          a.clock,
        );
        const head = m.getObjectByName("neck");
        head.rotation.y += 1.02 * Math.max(0, Math.sin(a.clock * 2 + a.seed));
        if (id % 4 === 1) m.getObjectByName("arm1").rotation.x -= 1.66;
      }
    },
  };
}

import { reacting, resetRunner } from "./pedestrians";
import * as T from "three";
import { actor, pose } from "./actors";

// These are the people already making their own way out. Keep the twelve
// mission survivors, their health and their rescue count separate.
export function evacuation(world, shade) {
  const root = new T.Group();
  root.name = "hospital-evacuation";
  const runners = [];
  function lane(types, points) {
    // Bake traversable segments once, with the lounge locked. Nothing updates
    // the robots' shared navigation target from inside the crowd simulation.
    const path = [],
      anchors = points.map(([x, z]) => ({ x, z }));
    let length = 0;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i],
        b = anchors[(i + 1) % anchors.length];
      const route = world.clear(a, b, 0.49) ? [a, b] : world.directions(a, b);
      for (let k = 1; k < route.length; k++) {
        const from = route[k - 1],
          to = route[k];
        const x = to.x - from.x,
          z = to.z - from.z,
          d = Math.hypot(x, z);
        if (d < 0.001) continue;
        path.push({
          from,
          x: x / d,
          z: z / d,
          at: length,
          angle: Math.atan2(x, z),
        });
        length += d;
      }
    }
    types.forEach((type, i) => {
      const m = actor(type),
        shadow = shade.clone();
      shadow.scale.set(0.45, 0.57, 1);
      root.add(m, shadow);
      runners.push({
        m,
        shadow,
        path,
        length,
        start: (length * i) / types.length,
        neck: m.getObjectByName("neck"),
        cautious: ["architect", "artist", "teacher", "elder", "reader", "student"].includes(type),
        phase: Math.random() * 6.28,
      });
    });
  }
  lane(
    ["architect", "medic", "artist", "driver"],
    [
      [2, 43],
      [-12, 48],
      [-23, 42],
      [-11, 36],
      [-8, 30],
      [2, 25],
      [7, 37],
      [19, 40],
      [24, 53],
      [10, 53],
    ],
  );
  lane(
    ["physician", "nurse", "porter"],
    [
      [-6, 25],
      [-15, 26],
      [-21, 32],
      [-9, 34],
      [2, 30],
      [19, 28],
      [17, 23],
      [1, 22],
    ],
  );
  lane(
    ["teacher", "surgeon", "doctor", "elder"],
    [
      [-5, 9],
      [-19, 10],
      [-26, 4],
      [-14, -3],
      [-3, 2],
      [3, 5],
      [14, 9],
      [21, 5],
      [25, 10],
      [2, 11],
    ],
  );
  lane(
    ["technician", "clerk", "steward", "mechanic"],
    [
      [6, -4],
      [15, -3],
      [18, -9],
      [14, -18],
      [3, -15],
      [-5, -16],
      [-10, -8],
      [-6, -1],
    ],
  );
  lane(
    ["reader", "commuter", "student", "coach"],
    [
      [3, -33],
      [-11, -36],
      [-21, -41],
      [-10, -48],
      [-6, -43],
      [5, -38],
      [16, -37],
      [19, -51],
      [10, -50],
    ],
  );
  function step(dt, player, enemies) {
    for (const r of runners) {
      const { m, shadow, path, phase } = r;
      const v = m.position;
      if (reacting(r, dt)) {
        shadow.visible = m.visible = v.distanceToSquared(player) < 49 * 49;
        continue;
      }
      const threat =
        dt && enemies.some((e) => e.m.position.distanceToSquared(v) < 49);
      const speed =
        r.injury > 0.3
          ? 1.4
          : threat
            ? 6.4
            : r.speed + 0.39 * Math.sin(r.dist * 0.42 + phase);
      r.dist = (r.dist + speed * dt) % r.length;
      r.gait += speed * dt * 2.44;
      const segment = path.findLast((s) => s.at <= r.dist);
      const { x, z, at, angle, from } = segment;
      v.set(from.x + (r.dist - at) * x, 0, from.z + (r.dist - at) * z);
      shadow.visible = m.visible = v.distanceToSquared(player) < 49 * 49;
      if (!m.visible) continue;
      const turn = angle - m.rotation.y;
      m.rotation.y = dt
        ? m.rotation.y +
          Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 13))
        : angle;
      shadow.position.set(v.x, 0.053, v.z);
      shadow.rotation.z = m.rotation.y;
      const glance = Math.max(0, Math.sin(r.dist * 0.44 + phase)) ** 5;
      const shield = threat ? 0.85 : (r.cautious ? 0.3 : 0.08) + 0.43 * glance;
      pose(m, r.gait, 1, shield, 0, 0, phase + r.dist * 0.22);
      r.neck.rotation.y += glance * (phase < 3 ? 1.03 : -1.03);
    }
  }
  function reset(player) {
    root.visible = true;
    for (const r of runners) {
      resetRunner(r);
      r.dist = r.start + Math.random() * 4;
      r.gait = r.phase;
      r.speed = 3.88 + Math.random() * 1.5;
    }
    step(0, player, []);
  }
  return { root, reset, step, runners };
}

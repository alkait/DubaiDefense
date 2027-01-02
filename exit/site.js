import { fuelFire } from "../fire";
import { yardFurniture } from "./yard";
import { streets } from "./neighborhood";
import { details } from "./details";
import * as T from "three";
import { raid } from "./raid";
import { evacuationRoutes } from "./panic";
import { scenery, paint } from "./scenery";
import { lake } from "./lake";
import { mall } from "./mall";
import { trucks } from "./trucks";
import { navigation, point, diagonal } from "./navigation";
import footprint from "./footprint.json";

export const stages = [
  "Truck park",
  "Gas leak",
  "Crossing",
  "Broadcast",
  "Blackout",
  "Cinema",
  "Promise",
  "Bulldozer",
];
export const tasks = [
  ["Protect Hamad and the vendors", "Stop four robots", "Attack stopped", 1],
  ["Stop the gas leak at Cupagahwa", "Turn the red valve", "Gas shut off", 2.2],
  ["Reach the mall before the bridge falls", "Run", "Across the lake", 1],
  ["Stop the fake evacuation order", "Cut the feed", "Camera disconnected", 1.6],
  ["Get power to the cinema shutters", "Reset breaker", "Shutters powered", 2.3],
  ["Free Nasser’s group at Roxy", "Release shutters", "Roxy unlocked", 2.2],
  [
    "Escort survivors across Promise Bridge",
    "Signal evacuation",
    "Group evacuated",
    1.65,
  ],
  ["Keep the Bulldozer away from the buses", "Shoot exposed core", "Threat eliminated", 1],
];
export const limits = [40, 32, 35, 29, 40, 40, 52, 0];
export const captions = [
  "We’ve traced the signal to Last Exit, Al Khawaneej.",
  "Someone’s using my voice to send families into a trap.",
  "Get them out of the truck park, then cross the lake and clear the cinema.",
  "Follow the gold route. Stay on this channel.",
];
export const radioLines = [
  "Last Exit, do you copy? I've got families running into the mall.",
  "That's my voice on the loudspeakers. I never gave that order.",
  "Look down the lane! They're closing in on the food trucks!",
  "Four machines! Take them down before they reach the vendors!",
  "They hit the gas line! Turn the red wheel by the silver trailer!",
  "Gas is off. Get across the lake. Find that loudspeaker.",
  "Incoming fire! Dodge the red marks! Keep running!",
  "You made it! Cut the broadcast inside the glass doors.",
  "Power's back. Get to Roxy before they break in!",
  "Hold them off until everyone's across!",
];
export const calls = [
  "We've lost power! Reset the main breaker. Watch for hounds!",
  null, // Replaced by the power-restored call from the second recording.
  "Take them back across Promise Bridge. Cover them!",
  "Dodge the charge! Hit its reactor when it crashes!",
  "Keep moving! They’re cutting you off!",
  "Ten seconds! Get there, now!",
  "Five seconds! Run!",
];
export const losses = [
  "The robots reached the food vendors.",
  "The gas ignited at the silver trailer.",
  "The bridge collapsed.",
  "The false signal drew the crowd into a trap.",
  "The hounds reached the cinema.",
  "The cinema was breached.",
  "The escape route was cut off.",
  "The Bulldozer broke through the evacuation line.",
];
export const placements = [
  ["barista", -4, -78],
  ["cook", -4, -68],
  ["baker", 4, -74],
  ["courier", 4, -63],
  ["emirati", 39, 84.45],
  ["abaya", 41, 84.7],
  ["designer", 39.4, 86],
  ["photographer", 40.85, 86],
];
const sites = [
  [0, -66],
  [-17, -47],
  [-76.4, 23.5],
  [-94, 31.4],
  [-44, 74.2],
  [40, 78.1],
  [5, -18],
  [4, -32],
].map(point);

// Candidates are sampled on the appropriate side of the lake. Use reachable
// centres and vary the flanks on each attempt.
export function attackers(world, stage, p) {
  if (stage === 7) return [[-10, -49, 4]];
  if (stage === 0) {
    const side = Math.random() < 0.5 ? 1 : -1;
    return [-81, -74, -66, -58].map((z, i) => [
      side *
        (i % 2 ? -1 : 1) *
        (i < 2 ? 0.8 + Math.random() * 2.6 : 12 + Math.random() * 2),
      z + Math.random() * 3,
    ]);
  }
  const types = [
    null,
    [1, 1, 1],
    [],
    [1, 1, 1],
    [3, 3, 3, 3],
    [1, 3, 1, 3],
    [3, 1, 1, 3],
  ][stage];
  world.route(p);
  let list = world.nodes.filter(
    (n) => n.next && !n.deck && Math.hypot(n.x - p.x, n.z - p.z) >= 12,
  );
  const result = [];
  const centres = [
    [0, -73],
    [-23, -49],
    null,
    [-94, 31],
    [-71, 66],
    [23, 69],
    [30, 52],
  ];
  for (let i = 0; i < types.length; i++) {
    const [x, z] = stage === 6 && i > 1 ? [4, -24] : centres[stage];
    const rank = (n) =>
      Math.abs(Math.hypot(n.x - x, n.z - z) - 12) + Math.random() * 15;
    const best = list
      .filter((n) => Math.hypot(n.x - x, n.z - z) < 25)
      .map((n) => ({ n, score: rank(n) }))
      .sort((a, b) => a.score - b.score)[0]?.n;
    if (!best) continue;
    result.push([best.x, best.z, types[i]]);
    list = list.filter((n) => Math.hypot(best.x - n.x, best.z - n.z) > 8);
  }
  return result;
}

export function lastExit() {
  const root = new T.Group(),
    kit = scenery(root);
  const shore = lake(kit),
    yard = trucks(kit),
    walk = mall(kit);
  const animateDetails = details(kit),
    traffic = streets(kit);
  yardFurniture(kit);
  kit.bake();
  const nav = navigation(kit.walls);
  let time = 0,
    gone = -1,
    launched = false,
    collapseStart,
    failed = false,
    face, linked;
  const lamp = new T.PointLight(0xffbe98, 34, 15);
  const blaze = new T.PointLight(0xff5522, 0, 21);
  const wreckFire = fuelFire();
  root.add(lamp, blaze, wreckFire.group);
  const reunion = new T.Group();
  root.add(reunion);
  const attack = raid(root, shore);
  const crowd = evacuationRoutes(kit, nav);
  function smash(x, z) {
    const tr = yard.fleet.find(
      (tr) => tr.age < 0 && Math.hypot(tr.x - x, tr.z - z) < 6.9,
    );
    if (!tr) return;
    tr.age = 0;
    tr.block.open = true;
    blaze.position.set(tr.x, 2.9, tr.z);
    blaze.intensity = 680;
  }
  function reset() {
    reunion.clear();
    for (const bolt of walk.bolts) {
      bolt.broken = false;
      bolt.p = null;
    }
    launched = failed = false;
    collapseStart = undefined;
    face = null;
    linked = false;
    gone = -1;
    time = 0;
    blaze.intensity = 0;
    wreckFire.animate(-1);
    nav.useReturnBridge(false);
    attack.reset();
    crowd.reset();
    yard.reset();
  }
  function update(
    stage,
    dt,
    progress,
    p = sites[0],
    opening = false,
    damage,
    enemies,
  ) {
    time += dt;
    if (stage === 8) wreckFire.animate(-1);
    nav.useReturnBridge(stage >= 3);
    if (stage > 2) gone = diagonal.length + 12;
    else if (stage === 2 && progress > 0) {
      collapseStart ??= gone;
      gone = T.MathUtils.lerp(collapseStart, diagonal.length + 10, progress);
    } else if (launched)
      gone = Math.max(gone + dt * 7.06, diagonal.along(p.x, p.z) - 6.25);
    traffic(dt);
    animateDetails(stage, dt);
    shore.animate(time, gone);
    yard.update(dt, stage, progress, p);
    walk.update(dt, time, stage, p, face, progress, failed, linked);
    lamp.position.set(p.x, 3.82, p.z);
    lamp.intensity = stage === 4 ? 6 : stage === 8 ? 12 : 27;
    lamp.color.setHex(stage === 4 ? 0x74a3ff : 0xffd5a0);
    blaze.intensity *= Math.exp(-dt * 3.8);
    attack.animate(stage, dt, p, progress, time, damage);
    crowd.update(stage, dt, p, opening, enemies);
  }
  return {
    root,
    reunion,
    bolts: walk.bolts,
    runners: crowd.people,
    staff: yard.fleet.map((tr) => tr.staff),
    ...nav,
    sky: shore.sky,
    sites,
    walls: kit.walls,
    smash,
    burnWreck(v, age) {
      wreckFire.group.position.copy(v);
      wreckFire.animate(age);
      if (age > 0) {
        blaze.position.set(v.x, 3, v.z);
        blaze.intensity = 210 + 560 * Math.exp(-age * 5);
      }
    },
    update,
    reset,
    topple(x, z) {
      const table = yard.tables.find(
        ({ block: b }) => !b.open && Math.hypot(b.x - x, b.z - z) < 4.4,
      );
      if (table) table.block.open = true;
      return !!table;
    },
    linkCamera(active) {
      linked = active;
    },
    showFace(tex) {
      face = tex;
    },
    crossing: () => launched,
    shake: attack.shake,
    ashore: (p) =>
      launched && diagonal.along(p.x, p.z) >= diagonal.length + 0.22,
    chaseBridge(p, feedback, warn) {
      const at = diagonal.along(p.x, p.z);
      if (!launched && at >= 0 && Math.abs(diagonal.across(p.x, p.z)) < 4) {
        launched = true;
        gone = -7;
        attack.start(feedback);
        warn();
      }
      return launched && gone > at && at < diagonal.length - 1;
    },
    fail(stage, t, hitAt = 24) {
      for (const a of crowd.people) a.m.visible = false;
      if (stage === 2) {
        gone = hitAt + (t - 1.46) * 19;
        shore.animate(time, gone);
      }
      if (stage === 1 && t > 0.86) {
        const tr = yard.fleet[t > 2.08 ? 1 : 0];
        if (tr.age < 0) smash(tr.x, tr.z);
      }
      if (stage === 5) failed = t;
      if (stage > 2 && !failed) {
        failed = true;
        blaze.position.set(sites[stage].x, 2, sites[stage].z);
        blaze.intensity = 300;
      }
    },
  };
}
export function drawMap(g) {
  g.fillStyle = "#154265";
  g.beginPath();
  for (const [x, z] of footprint.lake) g.lineTo(x, z);
  g.closePath();
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = "#a69378";
  for (const span of [footprint.diagonal, footprint.promise]) {
    g.beginPath();
    for (const [x, z] of span) g.lineTo(x, z);
    g.stroke();
  }
}

// Soft contact under the chassis, with denser strips along the two tracks.
const shadows = {};
export function contactShadow(type) {
  const tracked = type === 4;
  if (shadows[tracked]) return shadows[tracked];
  const map = paint(128, 128, (g) => {
    const shade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    shade.addColorStop(0, "#090c1cd4");
    shade.addColorStop(0.52, "#090c1c8a");
    shade.addColorStop(1, "#090c1c00");
    g.fillStyle = shade;
    g.fillRect(0, 0, 128, 128);
    if (tracked) {
      g.fillStyle = "#040715d9";
      g.filter = "blur(4px)";
      for (const x of [24, 86]) g.fillRect(x, 28, 18, 72);
    }
  });
  shadows[tracked] = new T.MeshBasicMaterial({
    map, transparent: true, opacity: tracked ? 0.96 : 0.75, depthWrite: false,
  });
  return shadows[tracked];
}

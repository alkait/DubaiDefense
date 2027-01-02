import { switchgear } from "./switchgear";
import { arcade } from "./arcade";
import { cinema } from "./cinema";
import { assembly, alloy } from "../geometry";
import { storefront } from "./shops";
import * as T from "three";
import { paint } from "./scenery";
import footprint from "./footprint.json";

export function mall(kit) {
  const {
    root,
    wall,
    box,
    beam,
    post,
    sign,
    pool,
    lit,
    glass,
    tree,
    softShape,
  } = kit;
  const steel = 0x1b1b24,
    cream = 0xeadaae,
    wood = 0xab693d,
    warm = 0xffce79;
  const power = new T.MeshBasicMaterial(),
    alarm = new T.MeshBasicMaterial();
  const outline = footprint.mall.map(([x, z]) => new T.Vector2(x, -z));
  const tile = paint(512, 512, (g) => {
    g.fillStyle = "#a79487";
    g.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 64)
      for (let y = 0; y < 512; y += 64) {
        g.fillStyle = (x + y) % 128 ? "#eddecc" : "#e2d4be";
        g.fillRect(x + 1, y + 1, 63, 63);
      }
  });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.repeat.set(0.0625, 0.0625);
  const slab = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(outline)),
    new T.MeshLambertMaterial({ map: tile }),
  );
  slab.rotation.x = -Math.PI / 2;
  slab.position.y = 0.018;
  root.add(slab);
  // Follow the banks of the surveyed building. Each public entrance is an
  // opening in the mullions, aligned with the axis of the corresponding bridge.
  for (let i = 1; i < footprint.mall.length; i++) {
    const [x, z] = footprint.mall[i - 1],
      [u, v] = footprint.mall[i];
    const len = Math.hypot(u - x, v - z),
      a = Math.atan2(z - v, u - x);
    if (i < 13) {
      box(
        (x + u) / 2,
        6,
        (z + v) / 2,
        len + 0.36,
        12,
        0.74,
        0x453e3c,
        undefined,
        a,
      );
      continue;
    }
    const count = Math.ceil(len / 3.2);
    for (let j = 0; j < count; j++) {
      const f = (j + 0.5) / count,
        px = x + (u - x) * f,
        pz = z + (v - z) * f;
      const door =
        Math.hypot(px + 85.4, pz - 24.7) < 5.8 ||
        Math.hypot(px - 28, pz - 45) < 6.4;
      if (!door) wall(px, pz, len / count + 0.07, 0.32, a);
      const bottom = door ? 4.65 : 0;
      box(
        px,
        (bottom + 9) / 2,
        pz,
        len / count,
        9 - bottom,
        0.19,
        0x5991a0,
        glass,
        a,
      );
      for (let k of [-1, 1])
        box(
          px + ((k * Math.cos(a) * len) / count) * 0.5,
          4.5 + bottom * 0.5,
          pz - ((k * Math.sin(a) * len) / count) * 0.5,
          0.13,
          9 - bottom,
          0.24,
          steel,
          undefined,
          a,
        );
      for (const h of [4.76, 7.51, 9])
        box(px, h, pz, len / count + 0.03, 0.15, 0.21, steel, undefined, a);
      box(px, 8.7, pz, len / count, 0.083, 0.32, warm, power, a);
    }
  }
  function portal(x, z, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const p = (u, y, v) => [x + c * u + s * v, y, z - s * u + c * v];
    for (const j of [-1, 1]) {
      beam(p(j * 11, 8.8, 0), p(0, 14.3, 0), 0.46, steel);
      beam(p(j * 11, 8.6, 0.22), p(0, 14.1, 0.22), 0.125, warm, power);
      for (let k = 1; k <= 6; k++) {
        const u = k * j * 1.55;
        beam(p(u, 9, 0), p(u, 14.2 - Math.abs(u) * 0.5, 0), 0.116, steel);
      }
      beam(p(j * 5.88, 0, 0.21), p(j * 5.88, 11, 0.21), 0.35, steel);
      box(...p(j * 5, 2.23, 0.13), 1.6, 4.5, 0.16, 0xc3e4ff, glass, angle);
      box(...p(j * 4.17, 2.23, 0.18), 0.14, 4.5, 0.21, steel, undefined, angle);
    }
    sign(
      ...p(0, 6.6, 0.49),
      16,
      1.67,
      "AL KHAWANEEJ WALK",
      angle,
      "#1b2027",
      "#ffe3a1",
    );
    pool(x, z, 19);
  }
  portal(-85.4, 24.7, 2.096);
  portal(28, 45, Math.PI + 0.373);
  // Concourse centreline through the glazed bend. Shop bays follow each segment.
  const spine = [
    [-117, 3],
    [-102, 36],
    [-82, 65],
    [-65, 72],
    [-14, 79],
    [25, 70],
    [64, 57],
  ];
  let shop = 0;
  for (let i = 1; i < spine.length; i++) {
    const [x, z] = spine[i - 1],
      [u, v] = spine[i],
      len = Math.hypot(u - x, v - z),
      a = Math.atan2(z - v, u - x);
    const c = Math.cos(a),
      s = Math.sin(a);
    const p = (d, y, w) => [x + d * c + w * s, y, z - d * s + w * c];
    const count = Math.round(len / 11),
      width = len / count;
    box(...p(len * 0.5, 9.5, 0), len + 7, 0.33, 39, 0x342b31, undefined, a);
    for (let k = 0; k < count; k++) {
      const at = (k + 0.5) * width;
      box(...p(at, 9, 0), width, 0.28, 6.7, 0x91a9ba, power, a);
      for (let j = -2; j <= 2; j++)
        box(
          ...p(at + (j * width) / 5, 8.81, 0),
          0.14,
          0.25,
          25,
          steel,
          undefined,
          a,
        );
      for (const side of [-1, 1]) {
        box(...p(at, 8.49, side * 3.4), width, 0.085, 0.11, 0xffe6ad, power, a);
        box(
          ...p(at, 0.06, side * 7.4),
          width,
          0.032,
          0.065,
          0xef472b,
          alarm,
          a,
        );
        const [px, , pz] = p(at, 0, side * 10.9);
        if (side < 0 && ((px < -75 && pz < 44) || (px > 13 && px < 43)))
          continue;
        if (side > 0 && px > 23 && px < 56) continue;
        wall(px, pz, width + 0.06, 3.3, a);
        storefront(
          kit,
          shop++,
          px,
          pz,
          width,
          a + (side === 1 ? Math.PI : 0),
          power,
        );
      }
    }
  }
  for (const [x, z] of [
    [-105, 24],
    [-81, 61],
    [-50, 77],
    [-13, 77],
    [12, 69],
    [54, 61],
  ]) {
    tree(x, z, 1.28, true);
    post(x, 0.51, z, 4.45, 1.02, wood);
    post(x, 1.024, z, 4.5, 0.065, 0xffbb6d, power);
    wall(x, z, 4.45, 4.45);
    pool(x, z, 12);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      box(
        x + Math.cos(a) * 2.19,
        0.53,
        z + Math.sin(a) * 2.19,
        0.12,
        0.92,
        0.061,
        0x4e342d,
        undefined,
        -a,
      );
    }
  }
  arcade(kit, power, shop);
  // Twin PA horns on a wired mast beside the cutoff.
  assembly(
    root,
    "public address",
    [-95, 0, 34],
    ({ round, pipe, cylinder }) => {
      cylinder(steel, 0, 3.22, 0, 0.083, 3.81);
      for (const j of [-1, 1]) {
        cylinder(0xe8e0cf, 0.44 * j, 4.91, 0, 0.164, 1.06, "z", 0.483);
        cylinder(steel, 0.44 * j, 4.91, -0.551, 0.412, 0.048, "z");
        cylinder(0xb0b0ac, 0.44 * j, 4.91, -0.623, 0.134, 0.21, "z");
        round(0x736d6b, 0.23 * j, 4.72, 0.243, 0.72, 0.13, 0.121);
        pipe(0x2a2625, 0.038, [
          [0, 2.31, 0.29],
          [0.22 * j, 4.05, 0.42],
          [0.44 * j, 4.84, 0.536],
        ]);
      }
    },
    alloy,
  );
  function pedestal(x, z, label) {
    wall(x, z, 1.52, 1.01);
    box(x, 1.18, z, 1.55, 2.36, 1.04, steel);
    for (let i = 0; i < 5; i++)
      box(x, 0.48 - 0.081 * i, z - 0.542, 1, 0.04, 0.05, 0x789192);
    return switchgear(root, x, 1.44, z - 0.58, Math.PI, label);
  }
  const pa = pedestal(-95, 34, "PA FEED"),
    breaker = pedestal(-44, 77, "MAIN POWER");
  // The reader is wired to the same relay as the public address system.
  box(-95, 2.53, 33.49, 0.59, 0.33, 0.43, 0x344358);
  box(-95, 2.53, 33.26, 0.51, 0.27, 0.05, 0x0b1220);
  const lens = new T.Mesh(
    new T.CylinderGeometry(0.094, 0.118, 0.106, 24),
    new T.MeshStandardMaterial({
      color: 0x151c27,
      metalness: 0.48,
      roughness: 0.2,
    }),
  );
  lens.rotation.x = -Math.PI / 2;
  lens.position.set(-95, 2.53, 33.2);
  const iris = new T.Mesh(
    new T.CircleGeometry(0.062, 24),
    new T.MeshBasicMaterial(),
  );
  iris.position.set(-95, 2.53, 33.14);
  iris.rotation.y = Math.PI;
  root.add(iris, lens);
  const { shutter, gate, marquee, bolts } = cinema(kit, power);
  for (const j of [-1, 1]) {
    for (let k = 0; k < 4; k++)
      for (let r = 0; r < 2; r++) {
        box(
          40 + j * (2.37 + k * 1.08),
          0.49,
          85.3 + r * 2,
          0.975,
          0.89,
          1.17,
          0x812337,
          undefined,
          0,
          0,
          softShape,
        );
        box(
          40 + j * (2.37 + k * 1.08),
          0.94,
          84.78 + r * 2,
          0.98,
          1.59,
          0.29,
          0x952235,
          undefined,
          0,
          0,
          softShape,
        );
      }
  }
  wall(40, 90, 33, 0.5);
  box(40, 5.55, 90, 33, 11, 0.5, steel);
  const feed = paint(768, 384, () => {}),
    broadcast = new T.MeshBasicMaterial({ map: feed });
  for (const [x, y, z, width, a] of [
    [40, 4.72, 89.49, 13, Math.PI],
    [31, 2.5, 81.81, 6, Math.PI],
    [49, 2.5, 81.81, 6, Math.PI],
    [4, 5, -38, 12, 0],
    [-94, 5, 29, 6, 2.06],
  ]) {
    box(x, y, z, width + 0.38, width * 0.5 + 0.38, 0.23, steel, undefined, a);
    box(x, y, z, width, width * 0.5, 0.26, 0xffffff, broadcast, a);
  }
  for (let j of [-1, 1]) post(4 + j * 5, 2, -38, 0.18, 4, steel);
  let last = -1,
    lift = 0;
  return {
    broadcast,
    feed,
    gate,
    bolts,
    update(dt, time, stage, p, portrait, progress, failed, linked) {
      iris.material.color.setHex(stage < 4 || linked ? 0xff3420 : 0x13202c);
      for (const bolt of bolts) bolt.m.visible = stage === 5 && !bolt.broken;
      const cut = stage > 3 ? 1 : stage === 3 ? Math.min(1, progress / 1.6) : 0;
      const reset = stage === 4 ? Math.min(1, progress / 2.3) : 1;
      const dark = stage === 4;
      pa(1 - cut, time);
      breaker(reset, time);
      const flicker = reset > 0.72 && reset < 1 && Math.sin(time * 43) > 0.25;
      power.color.setHex(dark && !flicker ? 0x18142c : 0xffffff);
      marquee();
      alarm.color.setScalar(dark ? 0.58 + 0.4 * Math.sin(time * 6) : 0.92);
      lift =
        stage > 5
          ? Math.min(1, lift + dt * 0.86)
          : stage === 5
            ? 0.29 * T.MathUtils.smoothstep(progress, 0, 2.2)
            : 0;
      const breach =
        stage === 5 && failed ? T.MathUtils.smoothstep(failed, 0.6, 1.1) : 0;
      shutter.position.y = 4.9 * lift + breach * 2.51;
      shutter.position.x = Math.sin(time * 49) * 0.088 * breach;
      shutter.rotation.z = -0.045 * breach;
      shutter.position.y -= Math.sin(shutter.rotation.z) * 40;
      gate.open = lift > 0.55;
      if (portrait) {
        broadcast.map = portrait;
        return;
      }
      broadcast.map = feed;
      const tick = Math.floor(time * 6) + stage * 60000;
      if (tick === last) return;
      last = tick;
      const g = feed.image.getContext("2d");
      g.fillStyle = "#160a1b";
      g.fillRect(0, 0, 768, 384);
      g.fillStyle = "#ff5639";
      g.textAlign = "center";
      g.font = "bold 46px monospace";
      g.fillText(
        stage >= 5 ? "DEFENDER    /    LIVE" : "CITY RESCUE   •   12",
        384,
        66,
      );
      if (stage >= 4 && !linked) {
        g.fillStyle = "#071823";
        g.fillRect(0, 0, 768, 384);
        g.fillStyle = "#76fbd6";
        g.font = "bold 33px monospace";
        g.fillText("SHELTER 12    /    LOCAL ONLY", 384, 76);
        g.font = "bold 59px Arial";
        g.fillText("ACCESS DENIED", 384, 211);
        g.font = "bold 29px monospace";
        g.fillStyle = "#badeec";
        g.fillText("VOICE  ✓     FACE  —", 384, 314);
      } else if (stage === 4) {
        g.clearRect(0, 0, 768, 384);
        g.fillStyle = "#201321";
        g.fillRect(0, 0, 768, 384);
        g.fillStyle = "#ff4c39";
        g.fillText("VOICE  ✓    FACE  ✓", 384, 211);
      } else if (stage < 5) {
        g.fillStyle = "#fff0ba";
        g.font = "bold 57px Arial";
        g.fillText(
          stage === 3 ? "VOICE ACCEPTED" : "SHELTER AT ROXY",
          384,
          211,
        );
        g.font = "bold 32px monospace";
        g.fillStyle = tick % 5 ? "#feb433" : "#ff5743";
        g.fillText(
          stage === 3 ? "WAITING FOR DEFENDER" : "COME INSIDE THE MALL",
          384,
          315,
        );
      } else {
        g.strokeStyle = "#bf4435";
        g.lineWidth = 3;
        g.beginPath();
        for (const [x, z] of footprint.lake)
          g.lineTo(392 + x * 2.45, 179 + z * 1.37);
        g.stroke();
        const px = 392 + p.x * 2.45,
          py = 179 + p.z * 1.37;
        g.fillRect(px - 19, py - 1, 38, 3);
        g.fillRect(px - 1, py - 19, 3, 38);
        g.beginPath();
        g.arc(px, py, 10 + (tick % 6) * 2, 0, 7);
        g.stroke();
        g.font = "bold 25px monospace";
        g.fillText(
          "LIVE   •   " + p.x.toFixed(1) + "   /   " + p.z.toFixed(1),
          384,
          352,
        );
      }
      feed.needsUpdate = true;
    },
  };
}

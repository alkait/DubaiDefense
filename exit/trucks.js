import * as T from "three";
import { assembly } from "../geometry";
import { fuelFire } from "../fire";
import { manifold } from "./gas";

import { vendor } from "./vendors";
import { finish } from "./materials";
const metal = 0x9fa5ab,
  iron = 0x141927;
export function trucks(kit) {
  const {
    root,
    wall,
    box,
    post,
    beam,
    bulb,
    pool,
    lit,
    sign,
    string,
    tree,
    softShape,
  } = kit;
  let time = 0;
  const fleet = [];
  function park(x, z, angle) {
    const { model, gesture } = vendor(fleet.length);
    model.position.set(x, 0, z);
    model.rotation.y = angle;
    root.add(model);
    const block = wall(x, z, 4.08, 8.67, angle);
    const fire = fuelFire();
    fire.group.position.copy(model.position);
    fire.group.rotation.y = angle;
    root.add(fire.group);
    pool(x + Math.cos(angle) * 2, z, 12);
    // Counter staff are local to the vehicle. Keep their hit point outside
    // the truck collider, on the serving side of the hatch.
    const chef = model.getObjectByName("counter staff");
    const staff = { m: new T.Group(), chef, ambient: true, civil: true };
    staff.m.position.set(
      x + 2.12 * Math.cos(angle) + Math.sin(angle),
      0,
      z - 2.12 * Math.sin(angle) + Math.cos(angle),
    );
    fleet.push({ model, staff, gesture, fire, block, x, z, age: -1 });
  }
  park(-23, -48, 0);
  park(-23, -60, 0);
  park(-23, -72, 0);
  park(-10, -42, Math.PI * 0.5);
  park(15, -46, Math.PI);
  for (const j of [-1, 1]) {
    for (let i = 0; i < 3; i++) park(9 * j, -89 + 12 * i, j < 0 ? 0 : Math.PI);
    for (let i = 0; i < 4; i++) park(38 * j, -92 + i * 12, j < 0 ? 0 : Math.PI);
    for (let i = 0; i < 6; i++) {
      const x = j * 5.66,
        z = -97 + i * 7.67;
      post(x, 3.8, z, 0.166, 7.6, iron);
      bulb(x, 7.72, z, 0.24);
      if (j === 1) string([-5.66, z], [5.66, z], 7.38);
      string([x, z], [j * 33, z], 7.38);
      post(j * 33, 3.8, z, 0.17, 7.6, iron);
    }
    for (let i = 0; i < 11; i++) {
      box(j * 4.55, 0.015, -99 + i * 4, 0.12, 0.01, 2.71, 0xffc763);
      box(j * 14.93, 0.009, -99 + i * 4, 0.086, 0.01, 3.9, 0xd5af74);
    }
    for (let z of [-96, -73, -54, -33])
      tree(j > 0 && z === -33 ? 21 : j * 30, z);
  }
  for (let i = 0; i < 7; i++) {
    const x = -46 + i * 15.3;
    post(x, 3.79, -53, 0.17, 7.58, iron);
    if (i) string([x - 15.3, -53], [x, -53], 7.5);
  }
  for (let j of [-1, 1]) {
    post(j * 6, 3.85, -59, 0.42, 7.7, 0x684635);
    box(j * 6, 5.34, -59, 0.67, 0.77, 0.63, 0xb43629);
    for (let i = 0; i < 14; i++)
      bulb(-6.5 + i, 7.2 + j * 1.212, -59.235, 0.168);
  }
  sign(0, 7.2, -59, 13.62, 2.18, "LAST EXIT", Math.PI, "#aa201e", "#fff1bc");
  box(0, 0.004, -78.4, 97, 0.025, 48, 0x605e61, finish("road"));
  // Communal timber picnic tables with integral benches.
  const tables = [];
  for (const [x, z] of [
    [-7, -30],
    [20, -36],
    [-35, -32],
    [43, -68],
  ]) {
    const m = assembly(root, "picnic", [x, 0, z], ({ round }) => {
      for (let j of [-1, 1]) {
        round(0xaa7042, 0, 0.54, j, 3.64, 0.16, 0.53);
        for (let k of [-1, 1])
          round(iron, j, 0.5, k * 0.45, 0.122, 1.4, 0.122, 0.02, k * 0.78);
      }
      for (let i = -2; i <= 2; i++)
        round(0xb47646, 0, 1, i * 0.25, 3.73, 0.154, 0.229);
    });
    const block = wall(x, z, 3.7, 2.6);
    block.low = true;
    tables.push({ m, block });
  }
  for (const [x, z] of [
    [20, -78],
    [21, -66],
    [-27, -83],
  ]) {
    wall(x, z, 3.7, 2.6);
    for (let j of [-1, 1]) {
      box(x, 0.54, z + j, 3.64, 0.16, 0.53, 0xaa7042);
      for (let k of [-1, 1])
        beam([x + j, 0, z + k * 1.14], [x + j, 1, z - k * 0.27], 0.122, iron);
    }
    for (let i = -2; i <= 2; i++)
      box(x, 1, z + i * 0.25, 3.73, 0.154, 0.229, 0xb47646);
    post(x + 0.54, 1.24, z, 0.15, 0.35, 0xcd452c);
  }
  const gas = manifold(kit);
  // Old farm tractor beside the boardwalk.
  wall(-29, -17, 3.6, 5);
  assembly(root, "tractor", [-29, 0, -17], ({ round, cylinder }) => {
    round(0x416645, 0, 1.39, 0.66, 1.82, 1.1, 3.62, 0.29);
    round(0xefb541, 0, 1.65, 0.63, 1.86, 0.08, 3.32);
    round(iron, 0, 1.77, -1.18, 1, 0.24, 0.93);
    round(iron, 0, 2, -1.65, 1, 0.83, 0.16);
    cylinder(iron, 0.54, 2.41, 1.13, 0.123, 1.56);
    for (let j of [-1, 1])
      for (const k of [-1, 1]) {
        const r = k < 0 ? 1.25 : 0.7;
        cylinder(iron, 1.3 * j, r, 1.6 * k, r, 0.68, "x");
        cylinder(0xb6842c, 1.67 * j, r, 1.6 * k, r * 0.59, 0.12, "x");
      }
  });
  return {
    fleet,
    tables,
    update(dt, stage, progress, p) {
      time += dt;
      for (const { m, block } of tables)
        if (block.open) {
          m.rotation.z = Math.min(1.86, m.rotation.z + dt * 5);
          m.position.y = Math.sin(m.rotation.z * 1.68) * 1.57;
          m.position.x = block.x + m.rotation.z * 1.85;
        }
      gas(stage, time, progress);
      for (const tr of fleet) {
        const a = tr.staff;
        a.m.visible = tr.age < 0 && !a.dead;
        if (tr.age < 0) {
          if (a.dead) {
            a.dead += dt;
            a.chef.position.y = 1.35 - T.MathUtils.smoothstep(a.dead, 0, 0.49);
            a.chef.rotation.z = Math.min(1.38, a.dead * 3);
            a.chef.visible = a.dead < 0.57;
            continue;
          }
          if (Math.hypot(tr.x - p.x, tr.z - p.z) < 50)
            tr.gesture(time, stage < 2);
          a.injury = Math.max(0, a.injury - dt);
          a.chef.position.y -= 0.32 * Math.sin((a.injury / 0.68) * Math.PI);
          continue;
        }
        tr.age += dt;
        tr.fire.animate(tr.age);
        tr.model.rotation.z = Math.min(0.72, tr.age * 2.2);
        tr.model.position.y =
          Math.sin(Math.min(Math.PI, tr.age * 5)) * 0.89 -
          Math.min(1.6, tr.age);
      }
    },
    reset() {
      for (const { m, block } of tables) {
        m.position.set(block.x, 0, block.z);
        m.rotation.z = 0;
        block.open = false;
      }
      for (const tr of fleet) {
        tr.age = -1;
        Object.assign(tr.staff, { dead: 0, injury: 0, health: 2 });
        tr.staff.chef.visible = true;
        tr.fire.animate(-1);
        tr.model.rotation.z = 0;
        tr.model.position.y = 0;
        tr.block.open = false;
      }
    },
  };
}

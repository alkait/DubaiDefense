import * as T from "three";
import { interceptor, animateInterceptor } from "./interceptor";
import { glow } from "../models";
import { diagonal } from "./navigation";

// Rail shots break the edges. Aimed shots lock a point ahead of the runner. A deck
// section tilts at impact, then goes under once the collapse reaches it.
export function raid(root, shore) {
  const units = [-1, 1].map((j) => {
    const unit = interceptor();
    const shot = new T.Mesh(
      new T.CapsuleGeometry(0.112, 0.84, 4, 9),
      new T.MeshBasicMaterial({ color: 0xffeb8e }),
    );
    shot.add(glow(0xff4e17, 1.93));
    const flash = glow(0xff922a, 6);
    const disc = new T.Mesh(
      new T.RingGeometry(0.76, 0.91, 32),
      new T.MeshBasicMaterial({ color: 0xff5420, side: T.DoubleSide }),
    );
    disc.rotation.x = -Math.PI / 2;
    const planks = new T.InstancedMesh(
      new T.BoxGeometry(),
      new T.MeshBasicMaterial(),
      63,
    );
    for (let i = 0; i < 63; i++)
      planks.setColorAt(
        i,
        new T.Color(i % 3 ? (i % 2 ? 0xff8124 : 0xffea84) : 0x874123),
      );
    planks.frustumCulled = false;
    const fire = new T.PointLight(0xff5211, 0, 11);
    const group = new T.Group();
    group.add(unit, shot, flash, disc, planks, fire);
    root.add(group);
    return {
      group,
      j,
      unit,
      shot,
      disc,
      flash,
      planks,
      fire,
      start: new T.Vector3(),
      end: new T.Vector3(),
      age: 10,
    };
  });
  const m = new T.Object3D(),
    up = new T.Vector3(0, 1, 0);
  let time = 0,
    next = 0,
    round = 0,
    fx,
    trauma = 0;
  function reset() {
    next = round = time = trauma = 0;
    fx = null;
    shore.repair();
    for (const u of units) {
      u.age = 10;
      u.group.visible = false;
    }
  }
  function launch(u, s, offset) {
    u.start.copy(u.unit.position);
    const p = diagonal.at(s, offset);
    u.end.set(p.x, 0.22, p.z);
    u.s = s;
    u.hit = false;
    u.shot.position.copy(u.start);
    u.disc.material.color.setHex(Math.abs(offset) < 2.65 ? 0xff2018 : 0xff8023);
    u.shot.quaternion.setFromUnitVectors(
      up,
      u.end.clone().sub(u.start).normalize(),
    );
    u.disc.position.set(p.x, 0.096, p.z);
    u.flash.position.set(p.x, 0.72, p.z);
    u.fire.position.set(p.x, 1, p.z);
    u.age = 0;
    fx.impact("launch", 0.28, 1.52);
  }
  function animate(stage, dt, p, progress, worldTime, damage) {
    if (stage !== 2) {
      for (const { group } of units) group.visible = false;
      return;
    }
    const along = diagonal.along(p.x, p.z);
    time += dt;
    trauma = Math.max(0, trauma - dt * 2.85);
    for (const u of units) {
      const { j, unit, shot, flash, planks, fire, disc } = u;
      u.group.visible = true;
      const pos = diagonal.at(
        T.MathUtils.clamp(along + 12 + Math.cos(time * 2 + j) * 2, 5, 45) -
          progress * 14,
        j * (5.6 + Math.cos(time * 3) * 0.89 + progress * 3),
      );
      unit.position.set(
        pos.x,
        4.4 + Math.sin(time * 3 + j) * 0.73 + progress * 4,
        pos.z,
      );
      unit.lookAt(p.x, 0.45, p.z);
      unit.rotateZ(j * 0.14 * Math.sin(time * 3));
      if (
        fx &&
        time >= next &&
        round % 2 === (j === 1 ? 1 : 0) &&
        along < 41 &&
        !progress
      ) {
        const aimed = round % 3 === 1;
        launch(
          u,
          Math.min(44, along + (aimed ? 5 : 10.5 + Math.random() * 2.7)),
          aimed
            ? T.MathUtils.clamp(diagonal.across(p.x, p.z), -2.4, 2.4)
            : j * 2.82,
        );
        next = time + 0.91;
        round++;
        if (round === 4) fx.impact("rotor", 0.39, 0.86);
      }
      animateInterceptor(unit, time, u.age);
      const prev = u.age;
      u.age += dt;
      const f = Math.min(1, u.age / 0.56);
      shot.visible = disc.visible = f < 1;
      if (prev < 0.56) {
        shot.position.lerpVectors(u.start, u.end, f);
        disc.scale.setScalar(1.75 - f * 0.64);
        // Test the bolt at chest height as well as the marked blast radius.
        const { x, y, z } = shot.position;
        const direct = y < 2 && Math.hypot(p.x - x, p.z - z) < 0.66;
        const blast = f === 1 && Math.hypot(p.x - x, p.z - z) < 1.11;
        if (damage && !progress && !u.hit && (direct || blast)) {
          u.hit = true;
          damage(19);
        }
      }
      if (prev < 0.56 && u.age >= 0.56) {
        shore.hit(u.s, j, worldTime);
        trauma = 0.94;
        fx.impact(
          j < 0 ? "strike" : "timber",
          0.68,
          0.94 + Math.random() * 0.17,
        );
        fx.impact("snap", 0.36, 0.83 + Math.random() * 0.19, 0.176);
      }
      const age = u.age - 0.56;
      fire.intensity = age < 0 ? 0 : 744 * Math.exp(-10 * age);
      flash.visible = age >= 0 && age < 0.57;
      if (flash.visible) flash.scale.setScalar(8 * Math.exp(-age * 5));
      planks.visible = age >= 0 && age < 1.26;
      if (!planks.visible) continue;
      for (let i = 0; i < 63; i++) {
        const k = i * 7.68,
          wood = i % 3 === 0;
        m.position.copy(u.end);
        m.position.x += Math.sin(k) * age * (2 + (i % 7));
        m.position.z += Math.cos(k) * age * (1.4 + (i % 6));
        m.position.y += age * (4 + (i % 9)) - 11 * age * age;
        m.rotation.set(age * 12 + i, k, age * 17);
        m.scale.set(
          wood ? 0.123 : 0.042,
          wood ? 0.113 : 0.044,
          wood ? 0.939 : 0.312,
        );
        m.updateMatrix();
        planks.setMatrixAt(i, m.matrix);
      }
      planks.instanceMatrix.needsUpdate = true;
    }
  }
  return {
    reset,
    animate,
    shake: () => trauma,
    start(feedback) {
      fx = feedback;
      next = time;
      fx.impact("rotor", 0.46, 1.18);
    },
  };
}

import { vehicleFire } from "./fire";
import { trauma } from "./trauma";
import * as T from "three";
import { glow } from "./models";
import { actor, pose, cast, waitingFamily } from "./actors";

export const risks = {
  0: {
    title: "Crew lost",
    lines: [
      "Fuel is leaking under the ambulance!",
      "The engine's on fire! Get them out!",
      "It's going to blow! Move!",
      "We've lost the crew.",
    ],
  },
  1: {
    title: "Ward blackout",
    lines: [
      "Backup batteries are almost depleted!",
      "We're losing power to the ICU!",
      "Get that generator online! Now!",
      "We've lost the ward.",
    ],
  },
  2: {
    title: "Patient lost",
    lines: [
      "That patient's heart rate is climbing.",
      "The rhythm's unstable! Get to the monitor!",
      "We're losing him! Hurry!",
      "He's flatlined. We lost him.",
    ],
  },
  3: {
    title: "Lounge breached",
    lines: [
      "They're closing in on the family lounge.",
      "The machines are at the doors!",
      "Open those doors! Now!",
      "They've breached the lounge.",
    ],
  },
  4: {
    title: "Escape cut off",
    lines: [
      "The courtyard's still clear. Keep moving!",
      "They're cutting off the escape route!",
      "Get them to the convoy! Run!",
      "They're surrounded. We can't reach them.",
    ],
  },
  5: {
    title: "Courtyard overrun",
    lines: [
      null,
      null,
      null,
      "The robots reached the ambulances before loading was complete.",
    ],
  },
  6: {
    title: "The Warden broke through",
    lines: [null, null, null, "The Warden destroyed the convoy."],
  },
  7: {
    title: "Convoy destroyed",
    lines: [
      "Incoming strike! Signal the drivers!",
      "The convoy's been targeted!",
      "Get those ambulances moving! Now!",
      "The convoy's gone. No one's getting out.",
    ],
  },
};
const { smoothstep } = T.MathUtils;

// Short in-world cutaways. Keep the live encounter frozen and restore all
// borrowed hospital props on leaving the result screen.
export function incidentDirector({
  goal,
  scene,
  world,
  cam,
  people,
  feedback,
  sound,
}) {
  const set = new T.Group();
  scene.add(set);
  const lamps = scene.children.filter(
    (m) => m.isDirectionalLight || m.isHemisphereLight,
  );
  const strengths = lamps.map((m) => m.intensity);
  const monitor = world.ecg.material;
  const oldMap = monitor.map;
  const disposables = [];
  const updates = [],
    finishes = [];
  const add = (obj) => {
    set.add(obj);
    return obj;
  };
  const point = (color, x, y, z, range = 24) => {
    const light = add(new T.PointLight(color, 0, range));
    light.position.set(x, y, z);
    return light;
  };
  const addSprite = (color, size) => {
    const sprite = add(glow(color, size));
    disposables.push(sprite.material);
    return sprite;
  };
  let camera,
    target,
    push = 0.16;
  function shot(from, to, zoom) {
    camera = new T.Vector3(...from);
    target = new T.Vector3(...to);
    if (zoom !== undefined) push = zoom;
  }
  function wreck(vehicle, at, side) {
    vehicleFire(
      { set, updates, finishes, disposables },
      vehicle,
      at,
      side,
      goal === 0,
    );
  }
  function attackScene(victims, robots, contacts) {
    const blood = trauma();
    set.add(blood.drops);
    disposables.push(blood.drops);
    let previous = 0;
    for (const at of contacts) sound(118, 31, 0.32, 0.24, "triangle", at);
    updates.push((t) => {
      contacts.forEach((at, i) => {
        if (previous < at && t >= at && victims[i]) {
          blood.impact(victims[i], robots[i].position, true);
          victims[i].userData.struck = at;
        }
      });
      blood.update(Math.max(0, t - previous));
      previous = t;
    });
  }
  if (goal === 0) {
    shot([6.2, 3.6, 46.6], [-3.3, 2.2, 37.5], 0.19);
    wreck(world.ambulance, 1.32, 1);
    const burn = feedback.burn();
    finishes.push(() => burn?.stop());
    feedback.play("short", 0.45);
    feedback.play("blast", 0.95, 1, 1.25);
  } else if (goal === 1) {
    shot([19, 1.48, 10.8], [22, 3.58, -16], 0.22);
    const alarm = point(0xff1b0a, 22, 3, -17);
    feedback.play("short", 0.75, 1, 0.4);
    sound(620, 55, 1.6, 0.22, "sawtooth", 0.28);
    for (let i = 0; i < 5; i++)
      sound(930, 690, 0.38, 0.08, "triangle", 1.6 + i * 0.64);
    updates.push((t) => {
      world.wardLights.forEach((m, i) =>
        m.color.set(t < 0.55 + i * 0.32 ? 0xffecc2 : 0x030609),
      );
      const fade = 1 - 0.986 * smoothstep(t, 0.39, 1.84);
      lamps.forEach((m, i) => (m.intensity = strengths[i] * fade));
      alarm.intensity = t > 1.75 ? 175 * Math.pow(Math.sin(t * 4.9), 6) : 0;
      monitor.color.setScalar(fade);
    });
  } else if (goal === 2) {
    shot([20.25, 3, -17.9], [21.38, 2, -20.88], 0.28);
    const patient = add(actor("patient"));
    patient.position.copy(people[4].m.position);
    updates.push((t) => pose(patient, Math.min(t, 2.17), 0));
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const g = canvas.getContext("2d");
    const trace = new T.CanvasTexture(canvas);
    trace.colorSpace = T.SRGBColorSpace;
    disposables.push(trace);
    monitor.map = trace;
    feedback.play("flatline", 0.66);
    sound(955, 955, 0.124, 0.072, "sine", 1.71);
    updates.push((t) => {
      const flat = t >= 2.17;
      g.fillStyle = "#06121a";
      g.fillRect(0, 0, 512, 256);
      g.fillStyle = g.strokeStyle = flat ? "#ff423b" : "#ffca40";
      g.font = "bold 46px monospace";
      g.fillText(
        flat ? "PULSE     0" : "PULSE   " + Math.floor(105 + 43 * t),
        23,
        60,
      );
      g.beginPath();
      for (let x = 0; x < 512; x++) {
        const a = t - (512 - x) / 230;
        const phase = (a * 1.5 + 0.34 * a * a + 8) % 1;
        const beat =
          a >= 2.17
            ? 0
            : Math.exp(-((phase - 0.5) ** 2) * 330) * -91 +
              Math.exp(-((phase - 0.61) ** 2) * 400) * 53;
        g.lineTo(x, 167 + beat);
      }
      g.lineWidth = 6;
      g.stroke();
      trace.needsUpdate = true;
    });
  } else if (goal === 3) {
    shot([-19.4, 2.25, 2.9], [-20, 1.33, -7.6], 0.45);
    feedback.servo("drive", 0.58, 0.89);
    feedback.play("slam", 0.85, 1.3, 0.92);
    feedback.play("family", 0.5, 1, 1.14);
    const shards = new T.ConeGeometry(0.074, 0.37, 3);
    const mat = new T.MeshBasicMaterial({
      color: 0xa7eaff,
      transparent: true,
      opacity: 0.82,
    });
    disposables.push(shards, mat);
    const fragments = Array.from({ length: 56 }, () =>
      add(new T.Mesh(shards, mat)),
    );
    const family = Array.from({ length: 4 }, (_, i) =>
      add(actor(cast[i + 6][0])),
    );
    const bots = [add(actor("bot")), add(actor("bot"))];
    attackScene(family, bots, [2.23, 2.72]);
    updates.push((t) => {
      const impact = t - 1.08;
      world.doors.forEach((door, i) => {
        door.visible = impact < 0.11;
        door.rotation.z = (i ? 1 : -1) * 0.36 * smoothstep(impact, 0, 0.12);
      });
      fragments.forEach((m, i) => {
        m.visible = impact >= 0;
        m.position.set(
          -20 + Math.cos(i * 3.48) * 2.75,
          Math.max(
            0.08,
            1.75 + Math.sin(i) * 1.45 + impact * 2 - 8 * impact ** 2,
          ),
          -5 - Math.min(1, impact) * (i % 6) * 0.53,
        );
        m.rotation.set(1.45 * i, 2 * i + Math.min(1, impact) * 6, i);
      });
      family.forEach((m, i) => {
        m.position.copy(people[i + 6].m.position);
        m.position.z -= smoothstep(impact, 0, 1) * (i === 0 ? 2 : 0.6);
        if (impact < 0) waitingFamily(m, i, t);
        else
          pose(
            m,
            t,
            0,
            0.5,
            0,
            0,
            t,
            0,
            m.userData.struck
              ? t - m.userData.struck + 0.01
              : 0.25 * smoothstep(impact, 0, 0.54),
          );
      });
      bots.forEach((m, i) => {
        m.position.set(
          -20 + (i ? 1 : -1) * (1.2 + 3.8 * (1 - smoothstep(t, 0, 1.3))),
          0,
          -1.6 - 5.6 * smoothstep(t, 0.25, 2.4 + i * 0.56),
        );
        m.rotation.y = Math.PI;
        pose(
          m,
          t * 14,
          t < 2.5 ? 1 : 0,
          smoothstep(t, 1.84 + i * 0.47, 2.23 + i * 0.49) *
            (1 - smoothstep(t, 2.27 + i * 0.49, 2.6 + i * 0.49)),
        );
      });
    });
  } else if (goal === 4 || goal === 5) {
    shot([4, 5.6, -26], [0, 1, -37], 0.47);
    const survivors = people
      .slice(...(goal === 5 ? [10, 12] : [6, 10]))
      .filter((a) => !a.dead)
      .map((a) => add(actor(cast[a.id][0])));
    const pack = Array.from({ length: 7 }, () => add(actor("bot")));
    attackScene(
      survivors,
      [pack[4], pack[6], pack[3], pack[1]],
      [2.93, 3.14, 3.36, 3.63].slice(0, survivors.length),
    );
    feedback.servo("drive", 0.56, 0.84);
    feedback.servo("strike", 0.52, 1, 0.87);
    feedback.play("family", 0.48, 0.97, 0.68);
    updates.push((t) => {
      const radius = 9 - 7.04 * smoothstep(t, 0, 3.1);
      pack.forEach((m, i) => {
        const a = (i * 2 * Math.PI) / pack.length;
        m.position.set(Math.cos(a) * radius, 0, -37 + Math.sin(a) * radius);
        m.rotation.y = -a - Math.PI / 2;
        pose(m, t * 12 + i, t < 3 ? 1 : 0, smoothstep(t, 2.6, 3.24));
      });
      survivors.forEach((m, i) => {
        m.position.set(i % 2 ? 0.78 : -0.78, 0, -37 + (i < 2 ? -0.6 : 0.64));
        m.rotation.y =
          i * 1.53 + 0.64 * Math.sin((m.userData.struck || t) * 3 + i);
        pose(
          m,
          t,
          0,
          0.76,
          0,
          0,
          t,
          0,
          m.userData.struck ? t - m.userData.struck + 0.01 : 0,
        );
      });
    });
  } else {
    shot([1, 6.7, -34], [0, 3, -55], 0.22);
    if (goal === 6) {
      const warden = add(actor("bot"));
      warden.scale.setScalar(2.25);
      warden.position.set(0, 0, -48);
      updates.push((t) => pose(warden, t * 6, 0.18, smoothstep(t, 0.36, 1.54)));
    }
    const burn = feedback.burn(1.2);
    finishes.push(() => burn?.stop());
    feedback.play("strike", 0.92);
    feedback.play("blast", 0.82, 0.98, 1.65);
    for (const [i, van] of world.convoy.entries()) {
      const side = i ? 1 : -1;
      const missile = addSprite(0xffca77, 1);
      const at = 1.25 + i * 0.47;
      wreck(van, at, side);
      updates.push((t) => {
        missile.visible = t < at;
        missile.scale.set(1.3, 9, 1);
        missile.position.set(7 * side, 2 + (at - t) * 19, -55);
      });
    }
  }
  return {
    frame(t) {
      cam.position.copy(camera).lerp(target, push * smoothstep(t, 0, 4.8));
      if (goal === 0 || goal === 3 || goal === 7) {
        const shake =
          0.12 * Math.exp(-Math.abs(t - (goal === 3 ? 1.08 : 1.32)) * 4);
        cam.position.x += shake * Math.sin(t * 122);
        cam.position.y += shake * Math.cos(t * 98);
      }
      cam.lookAt(target);
      for (const update of updates) update(t);
    },
    dispose() {
      world.doors.forEach((m) => {
        m.rotation.z = 0;
        m.visible = true;
      });
      for (const m of [world.ambulance, ...world.convoy]) {
        m.rotation.z = 0;
        m.position.y = 0;
      }
      monitor.map = oldMap;
      monitor.color.setHex(0xffffff);
      lamps.forEach((m, i) => (m.intensity = strengths[i]));
      for (const finish of finishes) finish();
      scene.remove(set);
      for (const resource of disposables) resource.dispose();
    },
  };
}

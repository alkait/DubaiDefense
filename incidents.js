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
  function wreck(vehicle, x, z, at, side) {
    const flash = point(0xff7825, x, 4, z);
    // Remove the reflected light from the paint as the shell burns.
    const paint = [];
    vehicle.traverse((part) => {
      if (part.isMesh && !part.material.transparent)
        paint.push([part.material, part.material.color.clone()]);
    });
    finishes.push(() => paint.forEach(([mat, col]) => mat.color.copy(col)));
    const smokeGeo = new T.IcosahedronGeometry(1, 1);
    const flameGeo = new T.LatheGeometry(
      [
        new T.Vector2(0, -0.8),
        new T.Vector2(0.68, -0.7),
        new T.Vector2(0.92, -0.27),
        new T.Vector2(0.62, 0.12),
        new T.Vector2(0.24, 0.51),
        new T.Vector2(0, 1.08),
      ],
      9,
    );
    const hot = new T.MeshBasicMaterial({ color: 0xffdd49 });
    const fire = new T.MeshBasicMaterial({ color: 0xff5813 });
    const soot = new T.MeshBasicMaterial({
      color: 0x24202a,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    disposables.push(smokeGeo, flameGeo, fire, hot, soot);
    const flames = Array.from({ length: 34 }, (_, i) =>
      add(
        new T.Mesh(
          i > 25 ? smokeGeo : flameGeo,
          i > 25 ? soot : i % 3 ? fire : hot,
        ),
      ),
    );

    const sparkGeo = new T.BoxGeometry(0.065, 0.065, 0.33);
    const emberMat = new T.MeshBasicMaterial({ color: 0xffd471 });
    disposables.push(sparkGeo, emberMat);
    const sparks = Array.from({ length: 55 }, (_, i) => {
      const a = i * 2.39996,
        speed = 3 + Math.random() * 8;
      return {
        m: add(new T.Mesh(sparkGeo, emberMat)),
        dx: Math.sin(a) * speed,
        dy: 4 + Math.random() * 10,
        dz: Math.cos(a) * speed,
      };
    });
    const plumes = Array.from({ length: 38 }, (_, i) => {
      const smoke = i >= 23;
      const m = addSprite(smoke ? 0x1e2027 : i % 3 ? 0xff4407 : 0xffab2a, 1);
      if (smoke) m.material.blending = T.NormalBlending;
      return {
        m,
        smoke,
        a: i * 2.4,
        delay: Math.random(),
        speed: 0.6 + Math.random() * 0.48,
      };
    });
    updates.push((t) => {
      const dt = t - at;
      const burn = dt < 0 ? (goal === 0 ? 0.26 + 0.22 * t : 0) : 1;
      const burst = dt < 0 ? 0 : Math.exp(-dt * 3);
      const tilt = smoothstep(dt, 0, 0.67);
      vehicle.rotation.z = side * tilt * 0.38;
      vehicle.position.y = tilt * 0.42;
      flash.intensity = burn * (105 + Math.sin(41 * t) * 36) + burst * 2550;
      const scorch = 1 - 0.955 * smoothstep(dt, 0, 0.46);
      for (const [mat, col] of paint)
        mat.color.copy(col).multiplyScalar(scorch);
      flames.forEach((m, i) => {
        const smoke = i > 25;
        const a = i * 2.39996;
        const age = (t * (smoke ? 0.51 : 1.6) + i * 0.618) % 1;
        const size = (burn + burst * 2.35) * Math.sin(age * Math.PI);
        const dx = 1.38 * Math.cos(a),
          dz = 3.32 * Math.sin(a);
        const radius = smoke ? size * (1.42 + age) : size * 0.57;
        m.visible = burn > 0;
        m.scale.set(radius, radius * (smoke ? 1.1 : 1.8 + age), radius);
        m.position.set(
          x + dx + age * (smoke ? 2 : 0.42),
          (smoke ? 3.1 + age * 5 : 1.6 + age * 3.6) + burst * 1.8,
          z + dz,
        );
        m.rotation.set(
          0.24 * Math.cos(a + t * 3),
          t * 2,
          0.32 * Math.sin(a + t * 5),
        );
      });
      for (const { m, dx, dy, dz } of sparks) {
        const y = 1.8 + dy * dt - 8 * dt * dt;
        m.visible = dt >= 0 && y > 0.05;
        m.position.set(x + dt * dx, y, z + dt * dz);
        m.rotation.set(dx * dt, dy * dt, dz * dt);
      }
      for (const { m, a, smoke, delay, speed } of plumes) {
        const age = (t * speed * (smoke ? 0.54 : 1) + delay) % 1;
        const drift = (0.8 + age * 1.8 + burst * 2.8) * burn;
        const height = smoke ? 2.4 + age * 8 : 0.8 + age * 4;
        m.position.set(
          x + Math.cos(a) * drift + (smoke ? age * 2 : 0),
          height * burn,
          z + Math.sin(a) * drift * 1.7,
        );
        m.scale.setScalar(
          burn * ((smoke ? 5 + age * 9 : 5.2 - age * 2) + burst * 9),
        );
        m.material.opacity =
          burn * (smoke ? 0.88 : 0.95) * Math.sin(age * Math.PI);
      }
    });
  }
  if (goal === 0) {
    shot([6.2, 3.6, 46.6], [-3.3, 2.2, 37.5], 0.19);
    wreck(world.ambulance, -3.3, 37.5, 1.32, 1);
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
    shot([-19.4, 2.25, 2.9], [-20, 1.65, -5.5], 0.29);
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
        else pose(m, t, 0, 0, 0, 0, t, 0, 0.47 * smoothstep(impact, 0, 0.54));
      });
      bots.forEach((m, i) => {
        m.position.set(
          -20 + (i ? 1 : -1) * (1.2 + 3.8 * (1 - smoothstep(t, 0, 1.3))),
          0,
          -1.6 - 5.6 * smoothstep(t, 0.25, 2.4 + i * 0.56),
        );
        m.rotation.y = Math.PI;
        pose(m, t * 14, t < 2.8 ? 1 : 0, 0.6);
      });
    });
  } else if (goal === 4) {
    shot([4, 8, -25], [0, 1, -37], 0.3);
    const survivors = people
      .slice(6, 10)
      .filter((a) => !a.dead)
      .map((a) => add(actor(cast[a.id][0])));
    const pack = Array.from({ length: 7 }, () => add(actor("bot")));
    feedback.servo("drive", 0.56, 0.84);
    feedback.servo("strike", 0.52, 1, 0.87);
    feedback.play("family", 0.48, 0.97, 0.68);
    updates.push((t) => {
      const radius = 9 - 5.9 * smoothstep(t, 0, 3.1);
      pack.forEach((m, i) => {
        const a = (i * 2 * Math.PI) / pack.length;
        m.position.set(Math.cos(a) * radius, 0, -37 + Math.sin(a) * radius);
        m.rotation.y = -a - Math.PI / 2;
        pose(m, t * 12 + i, t < 3 ? 1 : 0, smoothstep(t, 2.6, 3.24));
      });
      survivors.forEach((m, i) => {
        m.position.set(i % 2 ? 0.78 : -0.78, 0, -37 + (i < 2 ? -0.6 : 0.64));
        m.rotation.y = i * 1.53 + 0.64 * Math.sin(t * 3 + i);
        pose(
          m,
          t,
          0,
          0.76,
          0,
          0,
          t,
          0,
          i === 0 ? 0.43 * smoothstep(t, 1.4, 2.3) : 0,
        );
      });
    });
  } else {
    shot([1, 6.7, -34], [0, 3, -55], 0.22);
    feedback.play("strike", 0.92);
    feedback.play("blast", 0.82, 0.98, 1.65);
    for (const [i, van] of world.convoy.entries()) {
      const side = i ? 1 : -1;
      const missile = addSprite(0xffca77, 1);
      const at = 1.25 + i * 0.47;
      wreck(van, side * 7, -55, at, side);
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

import * as T from "three";
import { actor, pose } from "../actors";
import { trauma } from "../trauma";
import { updateBulldozer } from "./bulldozer";
import { machine, runHound } from "./machines";
import { diagonal, promise } from "./navigation";
import { losses } from "./site";
import { lockShot } from "./padlock";
import { dialogue } from "./story";

// A prop shared by the Roxy close-up on replays.
const phone = new T.Mesh(
  new T.BoxGeometry(0.114, 0.226, 0.024),
  new T.MeshStandardMaterial({
    color: 0x18304a,
    metalness: 0.49,
    roughness: 0.24,
  }),
);
const glass = new T.Mesh(
  new T.BoxGeometry(0.097, 0.198, 0.026),
  new T.MeshBasicMaterial({ color: 0x060c13 }),
);
const lens = new T.Mesh(
  new T.SphereGeometry(0.018, 12, 8),
  new T.MeshStandardMaterial({ color: 0x55778b }),
);
lens.position.set(-0.022, 0.071, 0.015);
phone.add(glass, lens);
export function putPhoneAway() {
  phone.removeFromParent();
}

export const openingTimes = [0, 4.89, 8.99, 13.87, 19.02];
export function openingShot({
  world,
  cam,
  dt,
  time,
  enemies,
  people,
  g,
  w,
  h,
  lines,
}) {
  const cut = Math.min(
    3,
    openingTimes.findLastIndex((start) => time >= start),
  );
  const u =
    (time - openingTimes[cut]) / (openingTimes[cut + 1] - openingTimes[cut]);
  if (!cut) {
    lockShot(cam, 0.08 + u * 0.57);
  } else if (cut === 1) {
    cam.position.set(10 - 5 * u, 3.4 + u, -22 - 6 * u);
    cam.lookAt(4, 4.7, -38);
    cam.fov = 48;
  } else if (cut === 2) {
    for (const person of people.slice(4)) person.m.rotation.y = Math.PI;
    cam.position.set(40.03 - 0.61 * u, 1.54 + u * 0.13, 83.12 + 0.12 * u);
    cam.lookAt(39.44 - 0.35 * u, 1.53 + 0.086 * u, 84.46);
    cam.fov = 54;
  } else {
    putPhoneAway();
    const hamad = people[0].m;
    hamad.rotation.y = 2.68;
    cam.position.set(-2.45 + u * 0.67, 1.5 + u * 0.2, -80.53 + u * 0.92);
    cam.lookAt(-3.75, 1.31 + u * 0.13, -78);
    cam.fov = 43;
  }
  cam.updateProjectionMatrix();
  world.update(0, dt, 0, cam.position, true);
  world.sky.position.copy(cam.position);
  for (const e of enemies) {
    // Keep a random spawn from blocking the close-up of Hamad.
    e.m.visible = cut !== 3 || e.m.position.z > -77.5;
    e.m.rotation.y = Math.PI;
    pose(e.m, time * 6 + e.phase, 0.18, cut === 3 ? u * 0.44 : 0, 0, 0, time);
  }
  for (const a of people) pose(a.m, time * 4 + a.phase, 0.1, 0.32, 0, 0, time);
  if (cut === 2) {
    const dad = people[4].m;
    const neck = dad.getObjectByName("neck");
    neck.rotation.y = -0.18 + 0.28 * T.MathUtils.smoothstep(u, 0.32, 0.65);
    const arm = dad.getObjectByName("arm1");
    arm.rotation.set(-1.33, 0, 0.14);
    dad.getObjectByName("elbow1").rotation.set(-2.32, 0, 0.03);
    const upper = dad.getObjectByName("upper");
    if (phone.parent !== upper) upper.add(phone);
    phone.position.set(0.209, 0.7, 0.105);
    phone.rotation.set(0, 1.07, -0.04);
  }
  if (cut === 3) {
    const head = people[0].m.getObjectByName("neck");
    head.rotation.y = -0.45 + 0.98 * T.MathUtils.smoothstep(u, 0.5, 0.77);
  }
  g.clearRect(0, 0, w, h);
  g.save();
  g.fillStyle = "#040811";
  g.fillRect(0, 0, w, 0.098 * h);
  g.fillRect(0, 0.88 * h, w, 0.12 * h);
  g.fillStyle = "#ffb859";
  g.font = "bold " + Math.min(18, h * 0.027) + "px monospace";
  g.fillText(
    [
      "HAMAD   /   VOICE NOTE   /   LAST FRIDAY",
      "DISPATCH   /   UNAUTHORIZED BROADCAST",
      "NASSER   /   ROXY CINEMA",
      "NASSER   /   RESCUE LINE",
    ][cut],
    0.04 * w,
    h * 0.063,
    w * 0.68,
  );
  g.fillStyle = "#fff";
  g.textAlign = "right";
  g.fillText("SPACE   SKIP", w * 0.955, h * 0.063, w * 0.22);
  g.textAlign = "center";
  g.font = "bold " + Math.min(25, h * 0.035) + "px Arial";
  g.fillText(lines[cut], w * 0.5, h * 0.949, w * 0.92);
  if (!cut) {
    g.textAlign = "left";
    g.font = "italic 800 " + Math.round(h * 0.117) + 'px "Barlow Condensed"';
    g.shadowColor = "#09070e";
    g.shadowBlur = 15;
    g.fillText("LAST EXIT", w * 0.047, h * 0.765);
    g.font = "bold " + Math.round(h * 0.034) + "px monospace";
    g.fillStyle = "#ffbc64";
    g.fillText("AL KHAWANEEJ    /    21:47", w * 0.051, h * 0.827);
  }
  g.restore();
}
// Once the player is ashore, show why the return route has to change.
export function bridgeShot(world, cam, player, feedback) {
  let time = 0;
  feedback.impact("sink", 0.81);
  feedback.play("blast", 0.49, 0.83, 0.23);
  feedback.play("slam", 0.52, 0.88, 1.44);
  return (dt) => {
    time += dt;
    const f = Math.min(1, time / 1.72);
    world.update(2, dt, f, player);
    const eye = diagonal.at(33 + 6 * f, -11 - f * 2);
    const aim = diagonal.at(39 + 8 * f);
    cam.position.set(eye.x, 2.2 + f * 2.36, eye.z);
    cam.lookAt(aim.x, 1.14, aim.z);
    cam.fov = 54;
    cam.updateProjectionMatrix();
    return f === 1;
  };
}

let portrait;
function captureFace(renderer, hero) {
  portrait ??= new T.WebGLRenderTarget(768, 384);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 2, 0.02, 8);
  const model = hero.clone();
  model.visible = true;
  model.position.set(0, 0, 0);
  model.rotation.set(0, 0, 0);
  pose(model, 0, 0);
  model.getObjectByName("weapon").visible = false;
  scene.background = new T.Color(0x3e000b);
  const key = new T.DirectionalLight(0xff3115, 5);
  key.position.set(-2, 2, 2);
  scene.add(key, new T.AmbientLight(0xee9a9a, 0.87), model);
  camera.position.set(0.21, 1.71, 1.08);
  camera.lookAt(0, 1.68, 0);
  const before = renderer.getRenderTarget();
  renderer.setRenderTarget(portrait);
  renderer.render(scene, camera);
  renderer.setRenderTarget(before);
  return portrait.texture;
}

// The same two actors who made the crossing appear at pickup. A missing
// passenger leaves space in the composition, even when both seats are empty.
function pickup(world, cam, time, people) {
  const ease = T.MathUtils.smoothstep;
  const approach = ease(time, 0.5, 2.6);
  const both = !people[0].dead && !people[4].dead;
  for (const id of [0, 4]) {
    if (people[id].dead) continue;
    const dad = id === 4;
    const m = people[id].m;
    if (m.parent !== world.reunion) world.reunion.add(m);
    m.visible = true;
    const side = dad ? 1 : -1;
    const stride = both && !dad ? Math.sin(approach * Math.PI) * 0.66 : 0;
    m.position.set(
      4.5 + side * (0.334 + (dad ? 0 : 1.45 * (1 - approach))),
      0,
      -17,
    );
    m.rotation.set(0, side * (both ? -2.07 + 0.32 * approach : -2.7), 0);
    pose(m, 9 * approach, stride, 0, 0, 0, time);
    const head = m.getObjectByName("neck");
    head.rotation.x += (both ? 0.11 : 0.39) * ease(time, 1, 4);
    if (both) {
      const reach = ease(time, 1.42, 2.9);
      const arm = m.getObjectByName("arm1");
      const elbow = m.getObjectByName("elbow1");
      arm.rotation.x = T.MathUtils.lerp(
        arm.rotation.x,
        dad ? -1.24 : -1.06,
        reach,
      );
      arm.rotation.z = 0.13;
      elbow.rotation.x = T.MathUtils.lerp(elbow.rotation.x, -0.27, reach);
      m.getObjectByName("upper").rotation.x += 0.08 * reach;
      head.rotation.x += (dad ? 0.12 : -0.19) * reach;
    }
  }
  const f = ease(time, 0, 5.3);
  cam.position.set(3.56 + f * 1.32, 1.49 + f * 0.16, -20.64 + f * 1.46);
  cam.lookAt(4.5 - 0.4 * (1 - f), 1.31 + f * 0.18, -17);
  cam.fov = 39;
  if (people[0].dead && people[4].dead) lockShot(cam, f);
}

export function ending({
  time,
  prev,
  casualties,
  world,
  cam,
  hero,
  renderer,
  feedback,
  play,
  playStory,
  story,
  people,
  g,
  w,
  h,
  dt,
}) {
  const cue = (t) => prev < t && time >= t;
  const reply = casualties ? "You did it." : "Everyone’s out. You did it.";
  const father = !people[4].dead;
  const lastLine = father
    ? people[0].dead
      ? "tickets"
      : "reunited"
    : people[0].dead
      ? null
      : "bus";
  if (lastLine && cue(0.14)) playStory(lastLine);
  if (!story.linked && cue(15.52)) playStory("signed");
  if (cue(5.51 + (casualties ? 1.04 : 0)))
    play(casualties ? 78.94 : 76.91, 80.77);
  if (cue(9.57)) play(80.96, 83.95);
  if (cue(12.84)) {
    if (story.linked) {
      world.showFace(captureFace(renderer, hero));
      if (father) playStory("secondKey");
    }
    feedback.exit("glitch", 0.64);
  }
  const reveal = time >= 12.84;
  const close = time >= 5.43;
  world.reunion.visible = !close;
  hero.visible = close && !reveal;
  if (!close) pickup(world, cam, time, people);
  if (close) {
    hero.position.set(3.2, 0, -23);
    hero.rotation.set(0, 2.77, 0);
    pose(hero, time, 0);
    hero.getObjectByName("weapon").visible = false;
    for (const side of [-1, 1]) {
      const listen = side === 1 ? T.MathUtils.smoothstep(time, 5.46, 6.96) : 0;
      const arm = hero.getObjectByName("arm" + side);
      arm.rotation.x = -0.03 - 0.86 * listen;
      arm.rotation.z = side * (0.17 + 0.25 * listen);
      const elbow = hero.getObjectByName("elbow" + side);
      elbow.rotation.x = -0.25 - 2.16 * listen;
      elbow.rotation.z = side * 0.63 * listen;
    }
    hero.getObjectByName("neck").rotation.y =
      0.58 * T.MathUtils.smoothstep(time, 8.4, 10.9);
    cam.position.set(3.64, 1.69, -24.91 + 0.051 * (time - 4.3));
    cam.lookAt(3.2, 1.53, -23);
    cam.fov = 36;
  }
  if (reveal) {
    cam.position.set(3.9, 4.8, -23 - (time - 11.86) * 0.98);
    cam.lookAt(4, 5, -38);
    cam.fov = 43;
    if (!story.linked && time > 15.52)
      lockShot(cam, 0.72 + (time - 15.52) * 0.05);
  }
  cam.updateProjectionMatrix();
  world.update(8, dt, 0, cam.position);
  world.sky.position.copy(cam.position);
  g.clearRect(0, 0, w, h);
  g.save();
  g.fillStyle = "#020510";
  g.fillRect(0, 0, w, h * 0.084);
  g.fillRect(0, h * 0.916, w, h * 0.084);
  g.textAlign = "center";
  g.font = "bold " + Math.min(25, h * 0.034) + "px Arial";
  let caption, source;
  if (!close) {
    source = "AL KHAWANEEJ   /   LAST BUS";
    caption = lastLine ? dialogue[lastLine][2] : "";
  } else if (!reveal) {
    source =
      "DISPATCH   /   " + (time < 9.51 ? "UNKNOWN RELAY" : "AL KHAWANEEJ");
    caption = time < 9.51 ? reply : "Wait. That wasn’t me.";
  } else if (story.linked) {
    source = "FACE ACCEPTED   /   2 OF 2";
    caption = father
      ? dialogue.secondKey[2]
      : "ALL SHELTERS   /   REMOTE ACCESS GRANTED";
  } else {
    source =
      time > 15.52
        ? "HAMAD   /   VOICE NOTE   /   LAST FRIDAY"
        : "SCAN FAILED   /   1 OF 2";
    caption =
      time > 15.52
        ? dialogue.signed[2]
        : "City shelters remain under local control.";
  }
  if (reveal && story.linked) {
    for (let i = 0; i < 9; i++) {
      g.fillStyle = "#ff0d2526";
      g.fillRect(
        Math.random() * w * 0.4,
        Math.random() * h,
        w * 0.7,
        Math.random() * 9,
      );
    }
  }
  g.fillStyle = reveal && !story.linked ? "#81ffd1" : "white";
  g.fillText(caption, w * 0.5, h * 0.967, w * 0.85);
  g.font = "bold " + Math.max(12, h * 0.02) + "px monospace";
  g.fillStyle = "#ffb35b";
  g.fillText(source, w * 0.5, h * 0.05);
  const fade = story.linked ? 18.8 : 20.8;
  g.fillStyle =
    "rgba(0,0,0," + T.MathUtils.smoothstep(time, fade - 0.72, fade) + ")";
  g.fillRect(0, 0, w, h);
  g.restore();
}

// Outcome shots borrow the level geometry, with an isolated set of actors.
// Each strike is keyed to contact, including on a slow frame.
export function missed({
  goal,
  cam,
  world,
  scene,
  feedback,
  people,
  player,
  hero,
  sound,
}) {
  const set = new T.Group(),
    blood = trauma();
  scene.add(set);
  set.add(blood.drops);
  const add = (m) => {
    set.add(m);
    return m;
  };
  const smooth = T.MathUtils.smoothstep;
  const heat = add(new T.PointLight(0xff611e, 0, 18));
  let last = 0;
  const tracks = [];
  const sounds = [];
  const hitAt = T.MathUtils.clamp(diagonal.along(player.x, player.z), 8, 40);
  function view(from, to, look, fov = 47) {
    cam.position.set(...from).lerp(new T.Vector3(...to), smooth(last, 0, 5));
    cam.lookAt(...look);
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  const blast = (x, z, t) => {
    heat.position.set(x, 2, z);
    heat.intensity =
      t < 0 ? 0 : 1280 * Math.exp(-4 * t) + Math.max(0, 116 - 32 * t);
    if (t > 0) cam.rotation.z += 0.13 * Math.sin(t * 42) * Math.exp(-3.6 * t);
  };
  function attack(x, z, angle, at, kind, model = "visitor", run = 0) {
    const person = add(actor(model)),
      hound = kind === "hound",
      enemy = add(machine(hound ? 3 : 1));
    const dx = Math.sin(angle),
      dz = Math.cos(angle);
    enemy.rotation.y = angle;
    person.rotation.y = angle;
    feedback.servo("strike", 0.47, hound ? 1.32 : 0.91, at - 0.49);
    tracks.push((t, prev) => {
      const gap = Math.max(0, at - t),
        fall = Math.max(0, t - at);
      const d = gap * run;
      person.position.set(x - dx * d, 0, z - dz * d);
      const approach = (hound ? 7.4 : 5.6) * gap + (hound ? 0.71 : 1.06);
      enemy.position.set(x - dx * approach, 0, z - dz * approach);
      const wind =
        smooth(t, at - 0.57, at) * (1 - smooth(t, at + 0.09, at + 0.57));
      const pace = 1 - smooth(t, at - 0.18, at);
      if (hound) runHound({ m: enemy, gait: t * 12, pace, wind });
      else pose(enemy, t * 13, pace, wind);
      pose(person, t * 12, run ? pace : 0, 0.68, 0, 0, t, 0, fall);
      if (!fall) person.getObjectByName("neck").rotation.y = 1.21;
      if (prev < at && t >= at) {
        blood.impact(person, enemy.position, true);
        sound(108, 31, 0.38, 0.3, "triangle");
        feedback.play("slam", 0.32, 0.81);
      }
    });
  }
  let frame;
  if (goal === 0) {
    // Converging patrols cut off the escape lane beside the food trucks.
    attack(-2.2, -67, Math.PI, 1.74, "bot", "cook", 2.48);
    attack(1.18, -65, Math.PI, 2.27, "bot", "barista", 2.1);
    attack(3.74, -68, Math.PI, 2.84, "bot", "baker", 2.5);
    feedback.play("family", 0.52);
    frame = () =>
      view([-4.2, 2.34, -76], [-0.61, 1.12, -71.8], [0, 1, -66], 53);
  } else if (goal === 1) {
    sound(3800, 0, 1.3, 0.51, "noise");
    sounds.push(feedback.burn(0.18));
    feedback.play("blast", 0.87, 0.97, 0.84);
    feedback.play("blast", 0.67, 0.84, 2.04);
    frame = (t) => {
      if (t < 0.86)
        view([-17, 1.53, -45.7], [-17.8, 1.31, -46.1], [-20, 1.52, -47]);
      else view([-9.4, 3.8, -54.2], [-12, 1.93, -50], [-22, 1.63, -49], 61);
      blast(-20, -47, t - 0.86);
    };
  } else if (goal === 2) {
    const model = add(hero.clone());
    model.visible = true;
    model.rotation.set(0, diagonal.angle, 0);
    model.getObjectByName("weapon").visible = false;
    sounds.push(feedback.exit("bridge"));
    feedback.impact("snap", 0.75, 0.81, 0.89);
    feedback.impact("sink", 0.85, 1.15, 1.65);
    frame = (t) => {
      const p = diagonal.at(hitAt + Math.min(0, (t - 1.46) * 5));
      const eye = diagonal.at(hitAt + 7.7, -5.7),
        target = diagonal.at(hitAt);
      const fall = Math.max(0, t - 1.46);
      model.position.set(p.x, -7 * fall * fall, p.z);
      model.rotation.z = fall * 1.5;
      pose(model, t * 14, 1, 0.11);
      for (const j of [-1, 1])
        model.getObjectByName("arm" + j).rotation.z +=
          j * smooth(fall, 0, 0.39) * 2.5;
      view(
        [eye.x, 2.52, eye.z],
        [eye.x, 5.83, eye.z],
        [target.x, 1 - smooth(fall, 0, 0.54) * 1.7, target.z],
        55,
      );
    };
  } else if (goal === 3) {
    sounds.push(feedback.exit("glitch", 0.65));
    attack(-99, 36, 0, 2.38, "bot", "guide", 2.35);
    attack(-101.2, 34, 0, 2.89, "bot", "artist", 2.78);
    feedback.play("family", 0.53, 1, 1.1);
    frame = (t) => {
      if (t < 1.26) view([-89, 4.12, 26], [-90, 4.1, 26], [-94, 5, 29], 41);
      else view([-95, 2.99, 42], [-97, 1.36, 40], [-100, 1.16, 35], 51);
    };
  } else if (goal === 4) {
    feedback.play("short", 0.71);
    feedback.exit("claws", 0.79);
    attack(39, 76, 0, 2.15, "hound", "steward", 1.27);
    attack(42, 77, 0.23, 2.84, "hound", "clerk", 1.53);
    frame = (t) => {
      if (t < 1)
        view([-43, 1.48, 74.1], [-44, 1.62, 74.35], [-44, 1.39, 76.65], 42);
      else view([36, 1.64, 80.5], [38, 0.91, 80.6], [40, 0.85, 75], 63);
      heat.position.set(40, 3, 76);
      heat.intensity = 92 * (1 + Math.sin(t * 8));
    };
  } else if (goal === 5) {
    feedback.exit("shutter", 0.79);
    feedback.play("slam", 0.73, 1, 0.62);
    feedback.play("family", 0.54);
    attack(39, 85.3, 0, 1.98, "bot", "abaya");
    attack(41, 86, 0, 2.55, "bot", "photographer");
    frame = (t) => {
      view([40.52, 1.94, 89.22], [39.3, 1.09, 88.97], [40, 1.31, 83.9], 65);
      blast(40, 83, t - 0.79);
    };
  } else if (goal === 6) {
    for (let i = 0; i < 3; i++) {
      const p = promise.at(12 + i * 1.75, (i - 1) * 1.42);
      attack(
        p.x,
        p.z,
        promise.angle + Math.PI,
        1.82 + i * 0.39,
        i === 1 ? "bot" : "hound",
        ["designer", "abaya", "emirati"][i],
        2.91,
      );
    }
    feedback.exit("claws", 0.62);
    const eye = promise.at(6, 2.6),
      aim = promise.at(14);
    frame = () =>
      view(
        [eye.x, 3.33, eye.z],
        [eye.x, 1.12, eye.z],
        [aim.x, 0.88, aim.z],
        46,
      );
  } else {
    const dozer = add(machine(4));
    dozer.getObjectByName("lane").visible = dozer.getObjectByName(
      "reactor",
    ).visible = false;
    feedback.exit("engine", 0.71);
    feedback.play("blast", 0.73, 0.9, 1.36);
    frame = (t) => {
      const travel = Math.min(25, 12 * t);
      updateBulldozer(dozer, travel - Math.min(25, 12 * last), 0);
      dozer.position.set(-10, 0, -59 + travel);
      if (t > 1.16) world.smash(-10, -42);
      view([0.62, 2.81, -33], [-2.1, 1.65, -34], [-10, 1.47, -42], 53);
      blast(-10, -42, t - 1.15);
    };
  }
  return {
    caption: losses[goal],
    frame(t) {
      const dt = Math.max(0, t - last);
      frame(t);
      world.update(goal, dt, 0, cam.position);
      world.sky.position.copy(cam.position);
      world.fail(goal, t, hitAt);
      for (const track of tracks) track(t, last);
      blood.update(dt);
      last = t;
    },
    dispose() {
      for (const s of sounds) s?.stop();
      scene.remove(set);
      blood.drops.dispose();
    },
  };
}

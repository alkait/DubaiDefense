import "./style.css";
import { district } from "./district";
let world,
  yaw = 0,
  pitch = 0,
  goal = 0,
  turn = 0,
  walk = 0;

import * as T from "three";
import { city } from "./city";
import { gun, glow } from "./models";
const $ = (id) => document.getElementById(id);
const renderer = new T.WebGLRenderer({ canvas: $("view"), antialias: true }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.015, 530);
const fx = $("fx"),
  g = fx.getContext("2d"),
  keys = new Set();
let w,
  h,
  mode = "intro",
  t = 0,
  elapsed = 0,
  points = 0,
  kills = 0,
  hp = 100,
  hurt = 0,
  hit = 0,
  delay = 0,
  chain = 0,
  lastKill = 0,
  shake = 0,
  recoil = 0,
  fire = false;
let enemies = [],
  bits = [],
  labels = [],
  target = null;
const skyline = new T.CanvasTexture(city(0));
skyline.colorSpace = T.SRGBColorSpace;
scene.add(cam, new T.HemisphereLight(0xfff1ee, 0x8baaff, 1.65));
function sun(x, y, z, col, p) {
  const l = new T.DirectionalLight(col, p);
  l.position.set(x, y, z);
  scene.add(l);
}
sun(-4, 3, -2, 0xff9a52, 5);
sun(5, 4, 3, 0x91caff, 2.1);
import { opening } from "./opening";
const renderOpening = opening();
let blockedAudio = false;
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
let light = scene.children.find((c) => c.isDirectionalLight);
light.castShadow = true;
light.position.multiplyScalar(26);
Object.assign(light.shadow.camera, {
  left: -92,
  right: 92,
  bottom: -92,
  top: 92,
  near: 1,
  far: 260,
});
light.shadow.mapSize.set(2048, 2048);
light.shadow.normalBias = 0.055;
light.shadow.bias = -0.00015;

let flash = glow(0xffac35, 1.7);
flash.position.set(0, 0.1, -2.13);
gun.add(flash);
cam.add(gun);
function resize() {
  w = fx.width = innerWidth;
  h = fx.height = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 1900 / w));
  renderer.setSize(w, h);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);
let ac,
  noise,
  muted = false;
const servo = new Audio("/servo.mp3"),
  alarm = new Audio("/alarm.mp3"),
  ambience = new Audio("/ambience.mp3"),
  ward = new Audio("/ward.mp3"),
  siren = new Audio("/convoy.mp3"),
  crowd = new Audio("/crowd.mp3");
const loops = [ambience, ward, servo];
const effects = [...loops, alarm, crowd, siren];
for (const clip of loops) clip.loop = true;
siren.volume = 0.39;
alarm.preservesPitch = false;
let panicUntil = 0,
  crowdUntil = 0;
function cry(a) {
  if (muted || elapsed < panicUntil) return;
  const d = a.m.position.distanceTo(player);
  if (d > 30) return;
  panicUntil = elapsed + 2.3;
  alarm.currentTime = 0;
  alarm.playbackRate =
    ([0, 3, 7, 9, 11].includes(a.id) ? 0.91 : 0.66) + Math.random() * 0.18;
  alarm.volume = (1 - d / 40) * (speaking() ? 0.22 : 0.46);
  alarm.play().catch(() => {});
}
function machineMix(dt) {
  let pressure = 0,
    panic = false;
  for (const e of enemies) {
    const d = e.m.position.distanceTo(player);
    pressure += Math.max(0, 1 - d / 31) ** 1.45;
    if (e.victim && d < 28) panic = true;
  }
  const duck = speaking() ? 0.47 : 1;
  const indoors = Math.abs(player.x) < 36 && player.z < 15 && player.z > -25;
  ambience.volume = T.MathUtils.damp(
    ambience.volume,
    (indoors ? 0.25 : 0.5) * duck,
    4,
    dt,
  );
  ward.volume = T.MathUtils.damp(ward.volume, indoors ? 0.38 * duck : 0, 4, dt);
  servo.volume = T.MathUtils.damp(
    servo.volume,
    0.84 * (1 - Math.exp(-pressure * 0.59)) * duck,
    5,
    dt,
  );
  if (panic && elapsed > crowdUntil && !muted) {
    crowdUntil = elapsed + 10 + Math.random() * 5;
    crowd.volume = duck * 0.52;
    crowd.currentTime = 0;
    crowd.play().catch(() => {});
  }
}
function audio() {
  if (!ac) {
    ac = new AudioContext();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    let samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
}
function sound(f, end, d, v, type = "sine", wait = 0) {
  if (!ac || muted) return;
  let a = ac.currentTime + wait,
    b = ac.createGain(),
    n;
  if (type === "noise") {
    n = ac.createBufferSource();
    n.buffer = noise;
    let filter = ac.createBiquadFilter();
    filter.frequency.value = f;
    n.connect(filter);
    filter.connect(b);
  } else {
    n = ac.createOscillator();
    n.type = type;
    n.frequency.setValueAtTime(f, a);
    n.frequency.exponentialRampToValueAtTime(end, a + d);
    n.connect(b);
  }
  b.gain.setValueAtTime(v * (speaking() ? 0.36 : 1), a);
  b.gain.exponentialRampToValueAtTime(0.0001, a + d);
  b.connect(ac.destination);
  n.start(a);
  n.stop(a + d);
}
$("audio").onclick = () => {
  audio();
  muted = !muted;
  for (const clip of [...effects, dispatch, intro, radio, callouts])
    clip.muted = muted;
  $("waves").setAttribute(
    "d",
    muted ? "M16 9l6 6m0-6l-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14",
  );
  sound(450, 850, 0.15, 0.1);
};
import { actor, pose, cast } from "./actors";
const V = T.Vector3,
  rand = Math.random,
  clamp = T.MathUtils.clamp;
const player = new V(),
  avatars = [actor("Omar"), actor("Maha")],
  dyn = new T.Group();
scene.add(dyn, ...avatars);
const intro = new Audio("/transmission.mp3"),
  radio = new Audio("/command.mp3");
intro.preload = radio.preload = "auto";
let rescued = 0,
  selected = 0,
  third = true,
  hero = avatars[0],
  people = [],
  debris = [],
  pulse = 0,
  down = 0,
  casualties = 0,
  finished = false;
const stages = [
  "Ambulance",
  "Reception",
  "Generator",
  "Recovery",
  "Lounge",
  "Escort",
  "Convoy",
  "Warden",
  "Dispatch",
];
const tasks = [
  ["Free the ambulance crew", "Open ambulance", "Crew released", 2],
  ["Escort the medic to reception", "Check in medic", "Medic on duty", 1.2],
  ["Restore backup power", "Start generator", "Ward power restored", 3.5],
  ["Restart the bedside monitor", "Reconnect monitor", "Patient stabilized", 3],
  ["Release the family lounge doors", "Release doors", "Doors open", 2],
  [
    "Lead the families to the courtyard",
    "Board the convoy",
    "Families aboard",
    2,
  ],
  ["Defend the evacuation court", "Hold position", "Convoy loaded", 32],
  ["Stop the Warden", "Destroy the Warden", "Warden offline", 0],
  ["Send the ambulances to safety", "Signal drivers", "Convoy dispatched", 2],
];
const dispatch = new Audio("/dispatch.mp3"),
  callouts = new Audio("/callouts.mp3");
dispatch.preload = callouts.preload = "auto";
let voice = null,
  voiceEnd = 0,
  interact = 0,
  stageMessage = "",
  reinforcements = 0,
  closeEnough = false,
  escortReady = false,
  objectiveTip = "",
  holdTime = 0;
function speaking() {
  return voice && !voice.paused;
}
function transmit(clip, start, end) {
  voice?.pause();
  voice = clip;
  voiceEnd = end;
  voice.currentTime = start;
  voice.play().catch(() => {});
}
function brief(i) {
  transmit(dispatch, i * 5 + 0.04, i * 5 + 4.95);
}
const calls = [
  [23.8, 27],
  [27.8, 31],
  [31.75, 35],
  [35.8, 39],
  [39.7, 43.4],
  [44.7, 48],
  [48.7, 52],
];
function say(i) {
  transmit(radio, ...calls[i]);
}

const missionLimit = 4 * 60;
function clockText(seconds) {
  return (
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0")
  );
}
$("limit").textContent = clockText(missionLimit);

// Four-second slots in callouts.mp3. Keep the caption available when muted.
const reminders = [
  "The crew's still trapped. Get to that ambulance!",
  "Hurry! Get the medic to reception.",
  "We need power. Head for the generator!",
  "That patient needs you. Get to the monitor!",
  "They're locked in! Get to the lounge doors.",
  "Keep moving! Lead them to the courtyard.",
  "The drivers are waiting. Give them the signal!",
  "Follow the gold line on your map. Move!",
  "Come on! Get inside the gold circle.",
  "Stay with me. Head for the marker!",
];
const warnings = [
  [10, 12, "Ten seconds! Move!"],
  [30, 11, "Thirty seconds! We're running out of time!"],
  [60, 10, "One minute left. Make it count!"],
];
const message = $("callout");
let messageUntil = 0,
  nextReminder = 0,
  bestDistance = Infinity,
  reminderCount = 0;
function announce(slot, text, urgent = false) {
  message.textContent = text;
  message.classList.toggle("urgent", urgent);
  message.hidden = false;
  messageUntil = elapsed + 3.8;
  // A deadline still gets a caption and alarm during a mission briefing.
  if (!speaking() || voice === callouts)
    transmit(callouts, slot * 4 + 0.04, slot * 4 + 3.85);
}
function clearReminder() {
  if (message.hidden || message.classList.contains("urgent")) return;
  message.hidden = true;
  if (voice === callouts) voice.pause();
}
function guidePlayer(distance, clear, escorts) {
  const fighting = enemies.length && (fire || keys.has("Space"));
  if (closeEnough || !clear || fighting) {
    clearReminder();
    bestDistance = distance;
    nextReminder = Math.max(nextReminder, elapsed + 8);
    return;
  }
  if (distance < bestDistance - 1.5) {
    bestDistance = distance;
    nextReminder = Math.max(nextReminder, elapsed + 8);
  }
  if (
    elapsed < nextReminder ||
    !message.hidden ||
    speaking() ||
    missionLimit - elapsed <= 14
  )
    return;

  // Lead with the current objective, then cycle through navigation hints.
  // Skip escort dialogue if nobody survived to follow the player.
  if (!escorts && (goal === 1 || goal === 5) && !reminderCount)
    reminderCount = 1;
  const specific = goal === 8 ? 6 : goal;
  const slot = reminderCount === 0 ? specific : 7 + ((reminderCount - 1) % 3);
  announce(slot, reminders[slot]);
  reminderCount++;
  nextReminder = elapsed + 18;
}
function updateClock(seconds) {
  const previous = Math.ceil(missionLimit - elapsed);
  elapsed = Math.min(missionLimit, elapsed + seconds);
  const left = Math.ceil(missionLimit - elapsed);
  if (!message.hidden && elapsed >= messageUntil) message.hidden = true;
  if (left === 0) {
    sound(290, 65, 0.85, 0.19, "triangle");
    result(false);
    return;
  }
  if (left === previous) return;
  const warning = warnings.find(([at]) => previous > at && left <= at);
  if (warning) {
    sound(740, 740, 0.16, 0.15);
    sound(980, 980, 0.18, 0.15, "sine", 0.18);
    announce(warning[1], warning[2], true);
  } else if (left < 10) sound(890, 890, 0.1, 0.09);
}
function switchMode(m) {
  mode = document.body.dataset.screen = m;
  if (m === "play") {
    last = performance.now();
    for (const clip of loops) clip.play().catch(() => {});
  } else for (const clip of effects) clip.pause();
  keys.clear();
  fire = false;
  voice?.pause();
  intro.pause();
  if (m === "intro") {
    intro.currentTime = 0;
    intro.muted = muted;
    blockedAudio = false;
    $("enable").hidden = true;

    intro.play().catch(() => {
      if (mode === "intro") {
        blockedAudio = true;
        $("enable").hidden = false;
      }
    });
  }
  let game = ["play", "pause", "result"].includes(m);

  zone.visible = false;
  dyn.visible = game;
  if (world) world.root.visible = game;
  gun.visible = game && !third;
  avatars.forEach((a) => (a.visible = false));
  if (!game) {
    muzzle.intensity = 0;
    cam.fov = 60;
    cam.updateProjectionMatrix();
    cam.position.set(0, 0, 0);
    cam.rotation.set(0, 0, 0);
    scene.fog = null;
    scene.background = skyline;
    g.clearRect(0, 0, w, h);
  }
  if (m === "menu") pick(0);
}
function pick(dir) {
  selected = (selected + dir + 2) % 2;
  hero = avatars[selected];
  avatars.forEach((a) => (a.visible = a === hero));
  $("name").textContent = selected ? "Maha" : "Omar";
  $("viewmode").textContent =
    "V   •   " + (third ? "THIRD PERSON" : "FIRST PERSON") + "   ⇄";
}
function view() {
  third = !third;
  if (mode === "menu") pick(0);
  sound(470, 720, 0.11, 0.08);
}
function enableSound() {
  if (!blockedAudio || mode !== "intro") return;
  intro.currentTime = 0;
  intro.muted = false;
  intro
    .play()
    .then(() => {
      blockedAudio = false;
      $("enable").hidden = true;
    })
    .catch(() => {});
}
$("intro").onclick = (e) => {
  if (!e.target.closest("#skip")) enableSound();
};
$("skip").onclick =
  $("back").onclick =
  $("change").onclick =
    () => switchMode("menu");
$("prev").onclick = $("next").onclick = () => pick(1);
$("viewmode").onclick = view;
$("deploy").onclick = $("retry").onclick = deploy;
$("resume").onclick = () => switchMode("play");
intro.onended = () => switchMode("menu");
window.onkeydown = (e) => {
  let k = e.code;
  if (
    ![
      "ArrowUp",
      "ArrowDown",
      "ArrowRight",
      "ArrowLeft",
      "KeyV",
      "Space",
      "Enter",
      "Escape",
      "KeyW",
      "KeyS",
      "KeyA",
      "KeyD",
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  audio();
  if (mode === "intro") {
    if (k === "Enter" || k === "Escape") switchMode("menu");
    else enableSound();
  } else if (mode === "menu") {
    if (k === "Space" || k === "Enter") deploy();
    else if (k === "KeyV" || k === "ArrowUp" || k === "ArrowDown") view();
    else if (k === "Escape") switchMode("intro");
    else if (k.startsWith("Arrow")) pick(1);
  } else if (mode === "result") {
    if (k === "Enter") deploy();
    if (k === "Escape") switchMode("menu");
  } else if (mode === "pause") {
    if (k === "Escape") switchMode("menu");
    else if (k === "Enter") switchMode("play");
  } else if (!down && !finished) {
    if (k === "Escape") switchMode("pause");
    else if (k === "KeyV") view();
    else keys.add(k);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  if (mode === "play" && !down && !finished) switchMode("pause");
};
window.onpointerdown = (e) => {
  if (mode === "play" && e.button === 0) fire = true;
};
window.onpointerup = () => (fire = false);
window.onpointermove = (e) => {
  if (mode === "play" && e.buttons && !down) {
    yaw -= e.movementX * 0.004;
    pitch = clamp(pitch - e.movementY * 0.003, -0.57, 0.74);
  }
};
const shade = new T.Mesh(
  new T.CircleGeometry(1, 16),
  new T.MeshBasicMaterial({
    color: 0x0c1023,
    opacity: 0.31,
    transparent: true,
    depthWrite: false,
  }),
);
shade.rotation.x = -Math.PI / 2;
const shadows = Array.from({ length: 26 }, () => shade.clone());
function footShadows() {
  let i = 0;
  for (let e of [...people, ...enemies, { m: hero }]) {
    if (!e.m.visible || i >= shadows.length) continue;
    let s = shadows[i++],
      v = e.m.position;
    s.visible = true;
    s.position.set(v.x, 0.055, v.z);
    s.scale.set(
      e.type === 2 ? 1.7 : e.civil || e.m === hero ? 0.54 : 1,
      0.54,
      1,
    );
  }
  while (i < shadows.length) shadows[i++].visible = false;
}
const velocity = new V();
let stride = 0,
  arrived = false,
  shoulder = 0.72,
  boom = 4.35;
function facing(actor, angle, dt) {
  const diff = angle - actor.rotation.y;
  actor.rotation.y +=
    Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-14 * dt));
}
function deploy() {
  velocity.set(0, 0, 0);
  stride = 0;
  arrived = false;
  boom = 4.35;
  shoulder = 0.72;
  audio();
  if (!world) {
    world = district();
    scene.add(world.root);
  }
  dyn.clear();
  dyn.add(...shadows);
  enemies = [];

  bits = [];
  labels = [];
  debris = [];
  people = [];
  target = null;
  for (const clip of loops) {
    clip.currentTime = 0;
    clip.volume = clip === ambience ? 0.2 : 0;
  }
  $("hud").hidden = false;
  message.hidden = true;
  messageUntil = 0;
  switchMode("play");
  scene.background = null;
  scene.fog = new T.Fog(0xffbd95, 52, 240);
  renderer.shadowMap.needsUpdate = true;
  yaw =
    pitch =
    turn =
    walk =
    elapsed =
    points =
    kills =
    goal =
    hit =
    hurt =
    delay =
    chain =
    shake =
    recoil =
    pulse =
    down =
    casualties =
      0;
  panicUntil = 0;
  crowdUntil = 1;
  rescued = 0;
  finished = false;
  hp = 100;
  player.set(0, 1.8, 58);
  hero.rotation.set(0, Math.PI, 0);
  hero.scale.setScalar(1);
  for (let [x, z] of [
    [-1.18, 38.45],
    [-1.18, 37.65],
    [-5, 15],
    [8, 33],
    [22, -20],
    [16, -16],
    [-21, -8],
    [-19, -8],
    [-20, -10],
    [-18, -10],
    [-10, -44],
    [12, -46],
  ]) {
    let m = actor(cast[people.length][0]);
    dyn.add(m);
    m.position.set(x, 0, z);
    let id = people.length;
    if (id === 4) {
      m.position.y = 1.17;
      m.rotation.x = -Math.PI / 2;
    }
    if (id < 2) m.visible = false;
    people.push({
      m,
      id,
      phase: rand() * 6,
      health: 3,
      gait: 0,
      pace: 0,
      injury: 0,
      immune: 0,
      dead: 0,
      follow: false,
    });
  }
  wave();
}
function bots(rows) {
  for (let [x, z, type = 1] of rows) {
    let m = actor("bot");
    if (type === 2) m.scale.setScalar(2.25);
    if (world.blocked(x, z, 1.15)) {
      const node = world.closest({ x, z });
      x = node.x;
      z = node.z;
    }
    m.position.set(x, 0, z);
    dyn.add(m);
    enemies.push({
      m,
      type,
      hp: type === 2 ? 28 : 6,
      phase: rand() * 6,
      stun: 0,
      wind: 0,
      pace: 0,
      victim: null,
      aggro: 0,
      gait: rand() * 6,
      cd: 1.15 + rand() * 1.5,
    });
  }
}
function wave() {
  reminderCount = interact = reinforcements = holdTime = 0;
  bestDistance = Infinity;
  nextReminder = elapsed + 8;
  brief(goal);
  const groups = [
    [
      [4, 37],
      [2, 28],
      [9, 28],
    ],
    [
      [-5, 16],
      [4, 11],
      [-14, 26],
      [-7, 7],
    ],
    [
      [-16, -10],
      [-30, 4],
      [-21, 8],
      [-1, -15],
    ],
    [
      [9, -16],
      [17, -4],
      [23, -17],
      [6, 7],
      [-2, -21],
    ],
    [
      [-16, 8],
      [-9, -16],
      [-2, 5],
      [-26, 7],
      [17, -8],
    ],
    [
      [-3, -21],
      [5, -17],
      [0, -37],
      [10, -42],
      [-17, -41],
    ],
    [
      [18, -46],
      [-18, -46],
      [0, -22],
    ],
    [
      [0, -59, 2],
      [15, -51],
      [-14, -50],
      [2, -23],
    ],
    [],
  ];
  bots(groups[goal]);
}
const zone = new T.Group();
const zoneRadius = 2.25;
function band(inner, outer, opacity) {
  const mesh = new T.Mesh(
    new T.RingGeometry(inner, outer, 96),
    new T.MeshBasicMaterial({
      color: 0xffb735,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  zone.add(mesh);
  return mesh;
}
const glowBand = band(0, zoneRadius, 0.12),
  rim = band(zoneRadius - 0.125, zoneRadius, 1),
  progress = band(zoneRadius - 0.29, zoneRadius - 0.18, 1);
progress.material.color.setHex(0xffffff);
progress.position.y = 0.012;
rim.position.y = 0.007;
const lip = new T.Mesh(
  new T.CylinderGeometry(zoneRadius, zoneRadius, 0.16, 96, 1, true),
  new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    opacity: 0.74,
  }),
);
lip.position.y = 0.08;
zone.add(lip);
scene.add(zone);
function showZone(site, duration, ready) {
  zone.visible = goal !== 6 && goal !== 7;
  zone.position.set(site.x, 0.077, site.z);
  const color = ready ? 0x5cff9e : 0xffb322;
  lip.material.color.setHex(color);
  lip.scale.y = 1 + 0.24 * Math.sin(t * 5);
  rim.material.color.setHex(color);
  glowBand.material.color.setHex(color);
  glowBand.material.opacity = 0.16 + 0.07 * Math.sin(t * 5);
  progress.geometry.setDrawRange(
    0,
    6 * Math.floor(96 * Math.min(1, interact / duration)),
  );
}
function mission(dt) {
  const site = world.sites[goal],
    distance = Math.hypot(site.x - player.x, site.z - player.z);
  closeEnough = distance <= zoneRadius && world.clear(player, site);
  let group = people.filter((a) => !a.dead && !a.safe && a.follow);
  escortReady = group.every(
    (a) => Math.hypot(a.m.position.x - site.x, a.m.position.z - site.z) < 8,
  );
  let action = tasks[goal],
    duration = action[3];
  objectiveTip = "";
  $("tip").classList.remove("ready");
  zone.visible = false;
  if (goal === 6) {
    if (distance < 16) holdTime += dt;
    if (reinforcements < 4 && holdTime > 6 * (reinforcements + 1)) {
      const x = reinforcements % 2 ? 1 : -1;
      bots([
        [x * 18, -37],
        [-x * 16, -54],
        [x * 4, -22],
      ]);
      reinforcements++;
    }
    interact = Math.min(duration, holdTime);
    objectiveTip =
      distance >= 16
        ? "RETURN TO THE CONVOY"
        : holdTime < duration
          ? "HOLD THE COURT  •  " + Math.ceil(duration - holdTime) + "s"
          : "CLEAR THE LAST ROBOTS";
    if (holdTime >= duration && !enemies.length) capture();
  } else if (goal === 7) {
    objectiveTip = "DESTROY THE WARDEN AND ITS GUARDS";
    if (!enemies.length) capture();
  } else {
    let clear =
      goal === 0 ||
      !enemies.length ||
      ([2, 3, 4].includes(goal) &&
        closeEnough &&
        !enemies.some((e) => e.m.position.distanceTo(player) < 5));
    showZone(site, duration, closeEnough && clear && escortReady);
    guidePlayer(distance, clear, group.length);
    if (goal === 0) {
      let angle = Math.atan2(site.x - player.x, player.z - site.z) + yaw;
      let delta = Math.atan2(Math.sin(angle), Math.cos(angle));
      objectiveTip = closeEnough
        ? interact > 0
          ? "OPENING DOORS  •  KEEP HOLDING ENTER"
          : "HOLD ENTER FOR 2 SECONDS   /   FREE THE CREW"
        : Math.abs(delta) > 0.26
          ? (delta > 0 ? "TURN RIGHT  →" : "←  TURN LEFT") +
            "   •   FACE THE MARKED AMBULANCE"
          : "↑  ENTER THE GOLD CIRCLE   •   SPACE  FIRE";
      $("tip").classList.toggle("ready", closeEnough);
    } else if (!clear)
      objectiveTip =
        "ELIMINATE " +
        enemies.length +
        " ROBOT" +
        (enemies.length === 1 ? "" : "S") +
        "   •   SPACE FIRE";
    else if (!closeEnough)
      objectiveTip =
        "STAND IN THE GOLD CIRCLE   •   " + Math.ceil(distance) + " m";
    else if (!escortReady) objectiveTip = "WAIT FOR THE SURVIVORS";
    else objectiveTip = "HOLD ENTER   /   " + action[1].toUpperCase();
    if (clear && closeEnough && escortReady && keys.has("Enter"))
      interact += dt;
    else interact = Math.max(0, interact - dt * 2);
    if (interact >= duration) capture();
  }
}
const shard = new T.Mesh(
  new T.BoxGeometry(0.11, 0.09, 0.21),
  new T.MeshStandardMaterial({ color: 0x374459 }),
);
const ember = new T.Mesh(
  new T.BoxGeometry(0.047, 0.052, 0.27),
  new T.MeshBasicMaterial({ color: 0xffac36 }),
);
function scatter(v, count) {
  for (let i = 0; i < count && debris.length < 90; i++) {
    let m = (i % 3 ? ember : shard).clone();
    m.position.copy(v);
    dyn.add(m);
    let vel = new V(rand() - 0.5, rand() * 0.89, rand() - 0.5).multiplyScalar(
      count > 6 ? 13 : 6,
    );
    debris.push({ m, vel, life: 0.28 + rand() * 0.56 });
  }
}
const muzzle = new T.PointLight(0xff9838, 0, 6);
scene.add(muzzle);
function capture() {
  hp = Math.min(100, hp + (goal === 6 ? 100 : 50));
  points += 1000;
  pulse = 1.65;
  stageMessage = tasks[goal][2].toUpperCase();
  if (goal === 2 || goal === 3)
    for (let i = 0; i < 4; i++) sound(740, 770, 0.12, 0.095, "sine", i * 0.48);
  else sound(145, 42, 0.32, 0.19);
  for (let i = 0; i < 3; i++)
    sound(320 + i * 170, 430 + i * 170, 0.38, 0.12, "triangle", i * 0.12);
  function save(i) {
    let a = people[i];
    if (!a.dead && !a.safe) {
      a.safe = true;
      a.m.visible = false;
      rescued++;
    }
  }
  if (goal === 0) {
    people[0].m.visible = true;
    people[0].m.position.set(-0.94, 0, 38);
    people[0].follow = true;
    sound(480, 100, 0.51, 0.14, "triangle");
    sound(2500, 0, 0.38, 0.22, "noise");
    save(1);
  }
  if (goal === 1) {
    save(0);
    save(2);
    save(3);
  }
  if (goal === 3) {
    save(4);
    save(5);
  }
  if (goal === 4) for (let i = 6; i < 10; i++) people[i].follow = true;
  if (goal === 5) for (let i = 6; i < 10; i++) save(i);
  if (goal === 6) {
    save(10);
    save(11);
  }
  if (goal === 8) {
    finished = true;
    $("hud").hidden = true;
    zone.visible = false;
    pulse = 5;
    ambience.volume = 0.23;
    siren.currentTime = 0;
    siren.play().catch(() => {});
    brief(9);
  } else {
    goal++;
    wave();
  }
}
function result(win) {
  g.clearRect(0, 0, w, h);
  switchMode("result");
  const timedOut = elapsed >= missionLimit;
  $("summary").textContent = win
    ? "MISSION COMPLETE   /   OUD METHA"
    : timedOut
      ? "EVACUATION FAILED   /   OUD METHA"
      : "SIGNAL LOST   /   OUD METHA";
  $("outcome").textContent = win
    ? "Hospital secured"
    : timedOut
      ? "Time's up"
      : "Game over";
  $("stats").textContent =
    (win ? 9 : goal) +
    " / 9 objectives   •   " +
    kills +
    " machines   •   " +
    rescued +
    " rescued   •   " +
    casualties +
    " civilian losses   •   " +
    points +
    " points";
  $("retry").innerHTML =
    (win ? "REPLAY MISSION" : "RETRY FROM START") + " <kbd>ENTER</kbd>";
}
function damage(n) {
  if (down || finished || hurt > 0.57 || pulse > 0.8) return;
  hp = Math.max(0, hp - n);
  chain = 0;
  hurt = 1;
  shake = 0.84;
  sound(118, 29, 0.45, 0.38);
  sound(970, 0, 0.38, 0.33, "noise");
  if (!hp) {
    down = 0.01;
    message.hidden = true;
    say(3);
    sound(80, 23, 2, 0.4);
  }
}
function aimAt(v, height) {
  let point = v.clone();
  point.y += height;
  if (
    point.clone().applyMatrix4(cam.matrixWorldInverse).z >= -0.06 ||
    !world.clear(player, v) ||
    !world.clear(cam.position, v)
  )
    return null;
  const screen = project(point);
  if (screen.x < 0 || screen.x > w || screen.y < 0 || screen.y > h) return null;
  return { ...screen, point, d: point.distanceTo(cam.position) };
}
function shoot() {
  delay = 0.112;
  recoil = 1;
  shake = Math.max(0.25, shake);
  sound(235 + rand() * 40, 32, 0.21, 0.38);
  sound(6500, 0, 0.073, 0.28, "noise");
  sound(940, 0, 0.33, 0.28, "noise");
  sound(1100, 170, 0.07, 0.055, "sawtooth", 0.041);
  sound(3100, 1900, 0.11, 0.035, "triangle", 0.135);
  sound(880, 0, 0.24, 0.085, "noise", 0.16);
  if (!target) {
    const ray = new V();
    cam.getWorldDirection(ray);
    let at = player.clone();
    for (let i = 0; i < 85; i++) {
      at.addScaledVector(ray, 0.45);
      if (world.blocked(at.x, at.z, 0.05) || at.y < 0.04) {
        scatter(at.addScaledVector(ray, -0.18), 6);
        sound(2300, 0, 0.12, 0.076, "noise", i * 0.001);
        break;
      }
    }
    return;
  }
  let e = target,
    { x, y, point } = e.p;
  if (e.civil) {
    cry(e);
    e.dead = 0.01;
    casualties++;
    chain = 0;
    points = Math.max(0, points - 500);
    say(casualties % 2 ? 0 : 6);
    labels.push({ x, y, text: "CIVILIAN DOWN", life: 1.3 });
    target = null;
    sound(165, 27, 0.79, 0.38);
    return;
  }
  e.wind = 0;
  e.victim = null;
  e.aggro = 3;
  e.hp--;
  e.stun = 0.13;
  hit = 0.1;
  burst(x, y, 14);
  scatter(point, 4);
  sound(1480 + rand() * 380, 510, 0.12, 0.063, "square");
  if (e.hp <= 0) {
    hit = 0.19;
    shake = 0.56;
    chain = elapsed - lastKill < 2.3 ? Math.min(chain + 1, 10) : 1;
    lastKill = elapsed;
    points += 100 * chain;
    kills++;
    labels.push({
      x,
      y: y - 30,
      text: "+" + 100 * chain + (chain > 1 ? "  ×" + chain : ""),
      life: 0.82,
    });
    burst(x, y, 52);
    scatter(point, 22);
    dyn.remove(e.m);
    let list = enemies;
    list.splice(list.indexOf(e), 1);
    target = null;
    sound(143, 22, 0.56, 0.51);
    sound(1950, 0, 0.59, 0.47, "noise");
    sound(550 + chain * 80, 1330, 0.25, 0.12, "sine", 0.05);
  }
}
function move(v, dest, speed, dt, r) {
  let a = Math.atan2(dest.z - v.z, dest.x - v.x);
  let x = v.x + Math.cos(a) * speed * dt,
    z = v.z + Math.sin(a) * speed * dt;
  if (!world.blocked(x, v.z, r)) v.x = x;
  if (!world.blocked(v.x, z, r)) v.z = z;
}
function chase(v, r) {
  if (world.clear(v, player, r)) return player;
  let node = world.closest(v);
  return node.next && world.clear(v, node.next, r) ? node.next : node;
}
function vulnerable(a) {
  if (a.safe || a.dead || !a.m.visible || a.m.position.distanceTo(player) > 32)
    return false;
  return (
    a.follow ||
    a.id === 3 ||
    (a.id === 2 && goal === 1) ||
    (a.id === 5 && goal >= 2) ||
    (a.id >= 10 && goal >= 5)
  );
}
function strike(a) {
  if (a.immune > 0 || !vulnerable(a)) return;
  cry(a);
  a.health--;
  a.injury = 0.68;
  a.immune = 2.1;
  sound(112, 28, 0.42, 0.23);
  sound(980, 0, 0.16, 0.09, "noise");
  if (!a.health) {
    a.dead = 0.01;
    a.follow = false;
    a.tracked = null;
    casualties++;
    say(6);
    labels.push({ x: w / 2, y: h * 0.39, text: "CIVILIAN DOWN", life: 1.5 });
  }
}
function animateSurvivor(a, x, z, dt) {
  const dist = Math.hypot(a.m.position.x - x, a.m.position.z - z);
  a.gait += dist * 2.38;
  a.pace = T.MathUtils.damp(
    a.pace,
    Math.min(1, dist / Math.max(0.001, dt * 3.45)),
    14,
    dt,
  );
  const threat = enemies.find((e) => e.victim === a);
  const brace = Math.max(Math.min(1, (threat?.wind || 0) * 2), a.injury / 0.68);
  pose(a.m, a.phase + a.gait, a.pace, brace, 0, 0, t + a.phase);
}
function advance(dt) {
  let p = player,
    best = Infinity,
    next = null;
  function lock(e, height) {
    e.p = aimAt(e.m.position, height);
    if (!e.p) return;
    let { x, y, d } = e.p,
      dist = Math.hypot(x - w / 2, (y - h / 2) * 0.54);
    if (e.civil) {
      if (
        Math.abs(x - w / 2) > (h * 0.23) / d ||
        Math.abs(y - h / 2) > (h * 0.75) / d
      )
        return;
      dist = d - 100;
    } else if (e.victim && e.wind && dist < h * 0.16) dist = -101;
    else dist *= target === e ? 0.42 : e.victim ? 0.65 : 1;
    if (dist < best) {
      next = e;
      best = dist;
    }
  }
  for (let a of people) {
    if (a.safe || !a.m.visible) continue;
    let v = a.m.position;
    if (a.dead) {
      a.dead += dt;
      let k = Math.min(1, a.dead / 1.08);
      a.m.rotation.z = k * k * 1.55;
      a.m.position.y = 0.18 * k;
      pose(a.m, k * 4, 1 - k);
      continue;
    }
    a.injury = Math.max(0, a.injury - dt);
    a.immune = Math.max(0, a.immune - dt);
    if (a.id !== 4)
      a.m.rotation.x = -0.47 * Math.sin((a.injury / 0.68) * Math.PI);
    let d = v.distanceTo(p);
    const startX = v.x,
      startZ = v.z;
    if (a.follow) {
      const focus = aimAt(v, 2.15);
      a.tracked = focus;

      let dest = chase(v, 0.42);
      if (dest === p && d < 9 && a.id > 0) {
        const spot = {
          x: p.x + (a.id % 2 ? 1.3 : -1.3),
          z: p.z + (a.id < 8 ? 1.25 : -1.25),
        };
        if (world.clear(v, spot, 0.45)) dest = spot;
      }
      if (d > 2.45 && Math.hypot(dest.x - v.x, dest.z - v.z) > 0.15)
        move(v, dest, Math.min(7.6, d * 1.55) * (1 - a.injury), dt, 0.42);
      facing(a.m, Math.atan2(dest.x - v.x, dest.z - v.z), dt);
      animateSurvivor(a, startX, startZ, dt);
      continue;
    }
    if (a.id === 4 || a.id === 0 || a.id === 1 || (a.id >= 6 && a.id < 10)) {
      pose(a.m, t * 0.7, 0.025);
      continue;
    }
    if (vulnerable(a)) {
      const pursuer = enemies.find((e) => e.victim === a);
      const danger = pursuer?.m.position || p;
      let dir =
        Math.atan2(v.z - danger.z, v.x - danger.x) +
        Math.sin(t * 2 + a.phase) * 0.65;
      let dest = { x: v.x + Math.cos(dir), z: v.z + Math.sin(dir) };
      if (world.blocked(dest.x, dest.z, 0.42)) {
        dir += Math.sin(a.phase) > 0 ? 1.7 : -1.7;
        dest = { x: v.x + Math.cos(dir), z: v.z + Math.sin(dir) };
      }
      move(v, dest, pursuer?.wind ? 0.83 : 2.65 - a.injury * 2, dt, 0.42);
      facing(a.m, Math.PI / 2 - dir, dt);
    }
    animateSurvivor(a, startX, startZ, dt);
    a.civil = true;
    lock(a, 1.18);
  }
  for (let e of enemies) {
    const v = e.m.position,
      d = Math.hypot(p.x - v.x, p.z - v.z);
    e.cd -= dt;
    e.aggro -= dt;
    e.stun = Math.max(0, e.stun - dt);
    if (
      e.victim &&
      (!vulnerable(e.victim) || !world.clear(v, e.victim.m.position, 0.4))
    ) {
      e.wind = 0;
      e.victim = null;
    }
    if (!e.wind) {
      let best = Math.min(14, d + 1.5);
      e.victim = null;
      if (e.aggro <= 0 && d > 3 && e.type === 1)
        for (const a of people) {
          if (
            !vulnerable(a) ||
            a.immune > 0 ||
            enemies.some((o) => o.victim === a)
          )
            continue;
          const range = a.m.position.distanceTo(v);
          if (range < best && world.clear(v, a.m.position, 1.15)) {
            best = range;
            e.victim = a;
          }
        }
    }
    const victim = e.victim,
      focus = victim ? victim.m.position : p;
    const range = Math.hypot(focus.x - v.x, focus.z - v.z);
    const dest = victim ? focus : chase(v, 1.15);
    const reach = e.type === 2 ? 3.2 : 2.45;
    const oldX = v.x,
      oldZ = v.z;
    if (!e.wind && range > reach - 0.55 && e.stun < 0.1) {
      const speed =
        dest !== focus ? 4 : e.type === 2 ? 2.6 : 3.85 + goal * 0.24;
      move(v, dest, speed * (1 - 0.44 * Math.cos(2 * e.gait)), dt, 1.15);
    }
    const travel = Math.hypot(v.x - oldX, v.z - oldZ);
    const prev = e.gait;
    e.gait += travel * (e.type === 2 ? 2.14 : 3.91);
    if (Math.floor(prev / Math.PI) !== Math.floor(e.gait / Math.PI) && d < 15) {
      const vol = 0.13 * (1 - d / 15);
      sound(92, 24, 0.23, vol);
      sound(610, 0, 0.1, vol * 0.5, "noise");
    }
    facing(e.m, Math.atan2(dest.x - v.x, dest.z - v.z), dt);
    if (
      e.wind ||
      (range < reach && e.cd <= 0 && !e.stun && world.clear(v, focus))
    ) {
      if (!e.wind && victim && victim.health === 3) cry(victim);
      if (!e.wind && d < 26) sound(138, 520, 0.36, 0.052, "sawtooth");
      e.wind += dt / (victim ? 0.86 : 0.56);
      if (e.wind > 0.8 && range > 1.46) move(v, focus, 5, dt, 1.15);
      if (e.wind >= 1) {
        if (range < reach + 0.65 && world.clear(v, focus)) {
          if (victim) strike(victim);
          else damage(e.type === 2 ? 26 : 14);
        }
        e.wind = 0;
        e.victim = null;
        e.cd = 0.73;
        e.stun = 0.18;
      }
    }
    const lift = Math.min(1, e.wind * 1.45, (1 - e.wind) * 5);
    e.pace = T.MathUtils.damp(
      e.pace,
      Math.min(1, travel / (dt * 2.5 || 1)),
      12,
      dt,
    );
    pose(e.m, e.gait, e.pace, lift, 0, 0, t + e.phase);
    e.m.rotation.x = e.stun * 1.3;
    if (victim?.dead && next === victim) {
      next = null;
      best = Infinity;
    }
    lock(e, e.type === 2 ? Math.min(2.65, 1.86 + d * 0.21) : 1.6);
  }
  target = next;
  for (let i = debris.length - 1; i >= 0; i--) {
    let b = debris[i];
    b.life -= dt;
    b.vel.y -= dt * 23;
    b.m.position.addScaledVector(b.vel, dt);
    b.m.rotation.x += dt * 16;
    b.m.rotation.z += dt * 12;
    if (b.life <= 0 || b.m.position.y < 0) {
      dyn.remove(b.m);
      debris.splice(i, 1);
    }
  }
}
function project(p) {
  let a = p.clone().project(cam);
  return { x: ((a.x + 1) * w) / 2, y: ((1 - a.y) * h) / 2 };
}
function burst(x, y, n) {
  for (let i = 0; i < n; i++) {
    let a = rand() * 6.28,
      r = rand() * n * 15;
    bits.push({
      x,
      y,
      vx: Math.cos(a) * r,
      vy: Math.sin(a) * r,
      life: 0.08 + rand() * 0.38,
    });
  }
}
function combat(dt, activeSeconds = dt) {
  pulse = Math.max(0, pulse - dt);
  const departure = finished ? 5 - pulse : 0;
  world.update(finished ? 9 : goal, dt, interact, departure);
  if (finished || down) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = down
      ? "rgba(160,9,10," + Math.min(0.42, down * 0.2) + ")"
      : "rgba(40,39,14,.14)";
    g.fillRect(0, 0, w, h);
    if (finished) {
      g.save();
      const gradient = g.createLinearGradient(0, h * 0.69, 0, h);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(1, "#040d1af5");
      g.fillStyle = gradient;
      g.fillRect(0, h * 0.69, w, h * 0.31);
      g.textAlign = "center";
      g.fillStyle = "#ffbd4e";
      g.fillRect(w * 0.47, h * 0.815, w * 0.06, 3);
      g.fillStyle = "white";
      g.font =
        "italic 800 " + Math.min(h * 0.085, w * 0.09) + 'px "Barlow Condensed"';
      g.fillText("EVACUATION COMPLETE", w / 2, h * 0.91);
      g.restore();
      cam.position.set(0, 5.6 + departure * 0.9, -38 - departure ** 2 * 1.18);
      cam.rotation.set(-0.24, 0, 0);
      hero.visible = false;
      gun.visible = false;
    }
    muzzle.intensity = 0;
    flash.visible = false;
    if (down) {
      down += dt;
      let k = Math.min(1, down / 1.7);
      cam.rotation.z = k * k * 1.3;
      cam.position.y = Math.max(0.32, 1.8 - 1.5 * k);
      hero.rotation.z = -k * 1.54;
      if (down > 2.55) result(false);
    } else if (!pulse) result(true);
    return;
  }
  updateClock(activeSeconds);
  if (mode !== "play") return;
  delay -= dt;

  hit -= dt;
  hurt -= dt;
  recoil = Math.max(0, recoil - dt * 10);
  shake = Math.max(0, shake - dt * 3);
  let dx = keys.has("KeyD") - keys.has("KeyA"),
    dz =
      (keys.has("ArrowUp") || keys.has("KeyW")) -
      (keys.has("ArrowDown") || keys.has("KeyS"));
  turn +=
    (keys.has("ArrowLeft") - keys.has("ArrowRight") - turn) *
    (1 - Math.exp(-dt * 19));
  yaw += turn * dt * 2.25;
  const p = player,
    sn = Math.sin(yaw),
    cs = Math.cos(yaw);
  const speed = 8.8 / Math.max(1, Math.hypot(dx, dz));
  const damping = dx || dz ? 13 : 22;
  velocity.x = T.MathUtils.damp(
    velocity.x,
    (dx * cs - dz * sn) * speed,
    damping,
    dt,
  );
  velocity.z = T.MathUtils.damp(
    velocity.z,
    -(dz * cs + dx * sn) * speed,
    damping,
    dt,
  );
  const oldX = p.x,
    oldZ = p.z;
  if (!world.blocked(p.x + velocity.x * dt, p.z)) p.x += velocity.x * dt;
  else velocity.x = 0;
  if (!world.blocked(p.x, p.z + velocity.z * dt)) p.z += velocity.z * dt;
  else velocity.z = 0;
  // Let a first-time player stop beside the ambulance without timing the key release.
  if (
    goal === 0 &&
    !arrived &&
    Math.hypot(p.x, p.z - 38) < zoneRadius * 0.65 &&
    world.clear(p, world.sites[0])
  ) {
    arrived = true;
    for (let key of ["ArrowUp", "ArrowDown", "KeyW", "KeyA", "KeyS", "KeyD"])
      keys.delete(key);
    velocity.set(0, 0, 0);
    sound(720, 980, 0.14, 0.13);
  }
  const step = Math.hypot(p.x - oldX, p.z - oldZ);
  const motion = clamp(step / Math.max(0.001, dt * 8.8), 0, 1);
  stride = T.MathUtils.damp(stride, motion, 17, dt);
  const previous = walk;
  const pivot = Math.abs(turn) * (1 - stride);
  walk += step * 1.84 * (dz < 0 ? -1 : 1) + pivot * dt * 8.4;
  if (
    Math.floor(previous / Math.PI) !== Math.floor(walk / Math.PI) &&
    stride > 0.12
  ) {
    sound(118, 43, 0.107, 0.085 * stride);
    sound(1250, 0, 0.079, 0.052 * stride, "noise");
  }
  const strafe = (velocity.x * cs - velocity.z * sn) / 8.8;
  p.y =
    1.76 +
    0.026 * stride * Math.sin(walk * 2) +
    0.009 * Math.sin(t * 2.35) +
    shake * (rand() - 0.5) * 0.17;
  const wantedFov = 60 + stride * 4 - recoil * 1.1;
  cam.fov = T.MathUtils.damp(cam.fov, wantedFov, 9, dt);
  cam.updateProjectionMatrix();
  cam.rotation.set(
    pitch +
      (third ? 0.125 : 0.212) * clamp(1 - elapsed / 3, 0, 1) +
      0.008 * recoil +
      shake * (rand() - 0.5) * 0.04,
    yaw,
    turn * 0.021 - strafe * 0.019 + shake * (rand() - 0.5) * 0.03,
    "YXZ",
  );
  cam.updateMatrixWorld();
  cam.position.copy(p);
  let dist = third ? 4.35 : 0;
  while (
    dist > 0.05 &&
    (!world.clear(p, { x: p.x + sn * dist, z: p.z + cs * dist }, 0.25) ||
      world.blocked(p.x + sn * dist, p.z + cs * dist, 0.25))
  )
    dist -= 0.2;
  boom = dist < boom ? dist : T.MathUtils.damp(boom, dist, 9, dt);
  dist = boom;
  hero.visible = dist > 0.69;
  gun.visible = !hero.visible;
  if (hero.visible) {
    let offset = world.clear(
      p,
      { x: p.x + sn * dist + cs * 0.72, z: p.z + cs * dist - sn * 0.72 },
      0.3,
    )
      ? 0.72
      : 0;
    shoulder = T.MathUtils.damp(
      shoulder,
      offset,
      offset < shoulder ? 26 : 9,
      dt,
    );
    offset = shoulder;
    cam.position.x += sn * dist + cs * offset;
    cam.position.z += cs * dist - sn * offset;
    cam.position.y += dist * 0.26;
    cam.rotation.x -= 0.213;
  }
  hero.position.set(p.x, 0, p.z);
  facing(hero, yaw + Math.PI - strafe * 0.52, dt);
  pose(
    hero,
    walk,
    stride + pivot * 0.38,
    recoil,
    strafe - turn * pivot * 0.36,
    turn,
    t,
  );
  hero.getObjectByName("upper").rotation.y += turn * 0.138;
  hero.rotation.z = turn * 0.072 * stride;
  cam.updateMatrixWorld();
  world.sky.position.copy(p);
  world.route(p);
  advance(dt);
  machineMix(dt);
  footShadows();
  if (!down) mission(dt);
  let aim = target?.p || { x: w / 2, y: h / 2 };
  let firing = keys.has("Space") || fire;
  if (firing && delay <= 0 && !down) shoot();
  gun.position.set(
    0.51 +
      Math.sin(t * 3) * 0.012 -
      strafe * 0.033 +
      stride * 0.018 * Math.cos(walk),
    -0.57 +
      Math.sin(t * 4) * 0.01 +
      stride * 0.022 * Math.cos(walk * 2) -
      recoil * 0.032,
    -1.41 + 0.14 * recoil,
  );
  gun.rotation.set(
    0.096 + recoil * 0.064 + ((h / 2 - aim.y) / h) * 0.7,
    0.16 + ((w / 2 - aim.x) / h) * 0.7,
    -0.05,
  );
  gun.position.multiplyScalar(0.145);
  flash.visible = recoil > 0.64;
  muzzle.position.copy(player);
  muzzle.intensity = recoil * 4;
  draw(dt, aim);
}
gun.scale.setScalar(0.58 * 0.145);
const cache = {};
function display(id, value) {
  if (cache[id] !== value) {
    $(id).innerHTML = value;
    cache[id] = value;
  }
}
function draw(dt, { x, y }) {
  g.clearRect(0, 0, w, h);
  function line(a, b, c, d, color, size) {
    g.strokeStyle = color;
    g.lineWidth = size;
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }
  if (hurt > 0 || hp < 80) {
    let edge = g.createRadialGradient(
      w / 2,
      h / 2,
      h * 0.21,
      w / 2,
      h / 2,
      w * 0.56,
    );
    edge.addColorStop(0, "transparent");
    edge.addColorStop(
      1,
      "rgba(255,24,0," +
        Math.min(1, Math.max(0, hurt) * 0.87 + (100 - hp) * 0.006) +
        ")",
    );
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < (100 - hp) / 9; i++) {
      let a = i % 2 ? w : 0,
        b = ((i * 0.381) % 1) * h;
      for (let j = 0; j < 6; j++) {
        let c = a + (i % 2 ? -1 : 1) * (15 + 11 * Math.sin(j * 6 + i)),
          d = b + Math.sin(i + j * 3) * 42;
        line(a, b, c, d, "#ffcfb790", 1.5);
        a = c;
        b = d;
      }
    }
  }

  if (recoil > 0.42) {
    const from = hero.visible
      ? project(hero.localToWorld(new V(-0.18, 1.36, 1)))
      : project(flash.getWorldPosition(new V()));
    g.save();
    g.globalCompositeOperation = "lighter";
    const gradient = g.createRadialGradient(
      from.x,
      from.y,
      0,
      from.x,
      from.y,
      82 * recoil,
    );
    gradient.addColorStop(0, "#fff898");
    gradient.addColorStop(0.24, "#ff96299e");
    gradient.addColorStop(1, "#ff7e1500");
    g.fillStyle = gradient;
    g.fillRect(from.x - 90, from.y - 90, 180, 180);
    for (let i = 0; i < 11; i++) {
      let a = rand() * 6.28,
        r = rand() * 65 * recoil;
      line(
        from.x,
        from.y,
        from.x + Math.cos(a) * r,
        from.y + Math.sin(a) * r,
        "#ffb64da9",
        rand() * 6,
      );
    }
    if (target) line(from.x, from.y, x, y, "#ffc68866", 1.8);
    g.restore();
  }
  bits = bits.filter((b) => {
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += dt * 640;
    line(
      b.x,
      b.y,
      b.x - b.vx * 0.022,
      b.y - b.vy * 0.022,
      b.life > 0.2 ? "#fff7b4" : "#ff7123",
      b.life * 9,
    );
    return b.life > 0;
  });
  g.textAlign = "center";
  g.font = 'italic 800 32px "Barlow Condensed"';
  labels = labels.filter((l) => {
    l.life -= dt;
    l.y -= dt * 78;
    g.globalAlpha = Math.min(1, Math.max(0, l.life * 3));
    g.fillStyle = "#110f17";
    g.fillText(l.text, l.x + 2, l.y + 2);
    g.fillStyle = "#fff5c8";
    g.fillText(l.text, l.x, l.y);
    return l.life > 0;
  });
  g.globalAlpha = 1;
  g.shadowBlur = 4;
  g.shadowColor = "black";
  for (let i of [-1, 1]) {
    line(x + 8 * i, y, x + 19 * i, y, "white", 2);
    line(x, y + 8 * i, x, y + 19 * i, "white", 2);
    if (hit > 0)
      for (let j of [-1, 1])
        line(x + i * 10, y + j * 10, x + i * 21, y + j * 21, "#ffcb5f", 4);
  }
  g.fillStyle = "white";
  g.fillRect(x - 2, y - 2, 4, 4);
  g.shadowBlur = 0;
  radar();
  indicators();
  for (const a of people) {
    if (!vulnerable(a) || (!a.injury && !enemies.some((e) => e.victim === a)))
      continue;
    let pos = aimAt(a.m.position, 2.36);
    const x = clamp(
        pos?.x ??
          (Math.sin(yaw) * (a.m.position.z - player.z) -
            Math.cos(yaw) * (a.m.position.x - player.x) >
          0
            ? 0
            : w),
        82,
        w - 82,
      ),
      y = clamp(pos?.y ?? h * 0.42, 100, h - 110);
    g.save();
    g.textAlign = "center";
    g.font = "bold 13px monospace";
    g.fillStyle = "#390a0cec";
    g.fillRect(x - 70, y - 21, 140, 30);
    g.fillStyle = "#fff6e1";
    g.fillText(a.injury ? "WOUNDED" : "!  PROTECT", x, y - 5);
    g.fillStyle = "#ff493b";
    for (let k = 0; k < a.health; k++)
      g.fillRect(x - 66 + k * 45, y + 1, 42, 4);
    g.restore();
  }
  for (let a of people)
    if (
      a.follow &&
      !a.injury &&
      !enemies.some((e) => e.victim === a) &&
      !a.safe &&
      a.tracked &&
      a.tracked.d > 2
    ) {
      g.save();
      g.textAlign = "center";
      g.font = "bold 13px monospace";
      g.fillStyle = "#102522dd";
      g.fillRect(a.tracked.x - 36, a.tracked.y - 17, 72, 23);
      g.fillStyle = "#9bfcb2";
      g.fillText(a.id === 0 ? "+ MEDIC" : "ESCORT", a.tracked.x, a.tracked.y);
      g.restore();
    }

  const task = tasks[goal];
  const site = world.sites[goal];
  let marker = aimAt(new V(site.x, 0, site.z), 2.35);
  if (goal === 0 && !closeEnough) {
    let van = project(new V(-3.3, 3.82, 38));
    const bearing = Math.atan2(site.x - player.x, player.z - site.z) + yaw;
    const dir = Math.atan2(Math.sin(bearing), Math.cos(bearing));
    const inFrame = Math.abs(dir) < 1.12 && van.x > 100 && van.x < w - 100;
    const mx = inFrame ? van.x : dir < 0 ? 115 : w - 115;
    const my = inFrame ? clamp(van.y - 36, 145, h - 140) : h * 0.51;
    g.save();
    g.fillStyle = "#ffba43";
    g.fillRect(mx - 96, my - 16, 192, 32);
    g.fillStyle = "#131320";
    g.font = "bold 14px monospace";
    g.textAlign = "center";
    g.fillText(
      (inFrame ? "AMBULANCE" : dir < 0 ? "← AMBULANCE" : "AMBULANCE →") +
        "  " +
        Math.ceil(Math.hypot(player.x, player.z - 38)) +
        " m",
      mx,
      my + 5,
    );
    if (inFrame) {
      g.fillStyle = "#ffba43";
      g.beginPath();
      g.moveTo(mx - 9, my + 19);
      g.lineTo(mx + 9, my + 19);
      g.lineTo(mx, my + 31 + 3 * Math.sin(t * 6));
      g.fill();
    }
    g.restore();
  } else if (marker && goal !== 7 && goal !== 0 && marker.d > 3.5) {
    g.save();
    g.translate(marker.x, marker.y - 17);
    g.rotate(Math.PI / 4);
    g.fillStyle = "#ffb536";
    g.strokeStyle = "#39250c";
    g.lineWidth = 2;
    g.fillRect(-7, -7, 14, 14);
    g.strokeRect(-7, -7, 14, 14);
    g.restore();
  }
  if (pulse > 0) {
    g.save();
    g.globalAlpha = Math.min(1, pulse * 2);
    g.fillStyle = "#101a28db";
    g.fillRect(w * 0.23, h * 0.256, w * 0.54, h * 0.104);
    g.font = "italic 800 " + Math.round(h * 0.048) + 'px "Barlow Condensed"';
    g.fillStyle = "#ffe2a3";
    g.fillText(stageMessage, w / 2, h * 0.323);
    g.restore();
  }
  display(
    "task",
    "<strong>OBJECTIVE 0" +
      (goal + 1) +
      " / 09</strong>" +
      (goal === 0
        ? closeEnough
          ? "Hold Enter to open the doors"
          : "Approach the marked ambulance"
        : task[0]) +
      (interact > 0
        ? '<progress value="' + interact + '" max="' + task[3] + '"></progress>'
        : ""),
  );
  const tip =
    goal !== 0 && elapsed < 4
      ? "↑↓ MOVE   •   ←→ TURN   •   SPACE FIRE   •   V CAMERA"
      : objectiveTip;
  if (cache.tip !== tip) {
    $("tip").hidden = !tip;
    display("tip", tip);
  }
  display(
    "score",
    "<b>" +
      String(points).padStart(6, "0") +
      "</b><br>" +
      kills +
      " KILLS<br>" +
      rescued +
      " / 12 SAFE" +
      (casualties ? "<br>" + casualties + " LOST" : ""),
  );
  display(
    "armor",
    "SHIELD &nbsp; " +
      Math.ceil(hp) +
      '%<span style="transform-origin:left;transform:scaleX(' +
      hp / 100 +
      ");background:" +
      (hp < 35 ? "#ff4522" : "#4de5ff") +
      '"></span>',
  );
  const left = Math.ceil(missionLimit - elapsed);
  display("stage", "0" + (goal + 1) + " " + stages[goal].toUpperCase());
  display("clock", clockText(left));
  $("district").classList.toggle("urgent", left <= 60);
  $("district").classList.toggle("critical", left <= 10);
}
switchMode("intro");
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  // Cap physics steps, but count real playing time even on slow frames.
  const activeSeconds = Math.max(0, (now - last) / 1000);
  let dt = Math.min(0.05, activeSeconds);
  last = now;
  if (mode === "pause") return;
  t += dt;

  if (speaking() && voice.currentTime >= voiceEnd) voice.pause();
  if (mode === "result") return;
  if (mode === "menu") {
    hero.position.set((0.94 * w) / h, -1, -3.12);
    hero.rotation.set(0, -0.78 + Math.sin(t) * 0.17, 0);
    pose(hero, t * 2, 0.035);
  } else if (mode === "intro") {
    const sec = blockedAudio ? 0.78 : intro.currentTime;
    if (sec >= 22.78) switchMode("menu");
    else {
      renderOpening(renderer, w / h, sec);
      return;
    }
  } else if (mode === "play") combat(dt, activeSeconds);
  renderer.render(scene, cam);
}
requestAnimationFrame(loop);

function radar() {
  const p = player,
    site = world.sites[goal],
    size = Math.min(h * 0.238, w * 0.17),
    cx = w * 0.03 + size / 2,
    cy = h * 0.04 + 68 + size / 2;
  let path = world.directions(p, site),
    waypoint = path[1];
  let name = String(goal + 1),
    distance = Math.round(
      path
        .slice(1)
        .reduce(
          (sum, q, i) => sum + Math.hypot(q.x - path[i].x, q.z - path[i].z),
          0,
        ),
    );
  g.save();
  g.translate(cx, cy);
  g.fillStyle = "#061222de";
  g.fillRect(-size / 2, -size / 2, size, size);
  g.strokeStyle = "#a9d1df70";
  g.lineWidth = 1;
  g.strokeRect(-size / 2, -size / 2, size, size);
  g.scale(size / 134, size / 134);
  g.fillStyle = "#586983";
  for (let b of world.walls) g.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  g.strokeStyle = "#ffc24baa";
  g.lineWidth = 1.4;
  g.beginPath();
  g.setLineDash([3, 2]);
  for (let point of path) g.lineTo(point.x, point.z);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "#90ed9a";
  for (let a of people)
    if (a.follow && !a.safe) {
      g.fillRect(a.m.position.x - 1.5, a.m.position.z - 1.5, 3, 3);
    }
  g.fillStyle = "#ff6742";
  for (let e of enemies) {
    let v = e.m.position;
    g.beginPath();
    g.arc(v.x, v.z, 2.2, 0, 7);
    g.fill();
  }
  g.strokeStyle = g.fillStyle = "#ffc24b";
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(site.x, site.z, 5 + Math.sin(t * 4), 0, 7);
  g.stroke();
  g.fillRect(site.x - 2, site.z - 2, 4, 4);
  g.translate(p.x, p.z);
  g.rotate(-yaw);
  g.fillStyle = "#ffffff38";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-15, -18);
  g.lineTo(15, -18);
  g.fill();
  g.fillStyle = "white";
  g.beginPath();
  g.moveTo(0, -6);
  g.lineTo(4, 4);
  g.lineTo(0, 2);
  g.lineTo(-4, 4);
  g.fill();
  g.restore();
  g.save();
  g.textAlign = "center";
  g.font = "bold 14px monospace";
  g.fillStyle = "#071526da";
  g.fillRect(cx - size / 2, cy + size / 2, size, 30);
  g.fillStyle = "#ffcf82";
  g.fillText("OBJ " + name + " • " + distance + "m", cx, cy + size / 2 + 20);
  if (closeEnough && goal !== 7) {
    g.restore();
    return;
  }
  const angle = Math.atan2(waypoint.x - p.x, p.z - waypoint.z) + yaw;
  const dir = Math.atan2(Math.sin(angle), Math.cos(angle));
  let xx = w * 0.5 + clamp(dir, -1, 1) * w * 0.235;
  g.translate(xx, h * 0.19);
  g.rotate(dir);
  g.fillStyle = "#ffc24b";
  g.strokeStyle = "#071731";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -12);
  g.lineTo(-10, 9);
  g.lineTo(0, 5);
  g.lineTo(10, 9);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
function indicators() {
  g.save();
  g.textAlign = "center";
  g.font = "bold 13px monospace";
  let offscreen = null;
  for (let e of [...enemies]) {
    const v = e.m.position;
    if (e.p) {
      let { x, y, d } = e.p;
      let width = e.type === 2 ? 95 : clamp(600 / d, 24, 62);
      const top =
        y -
        clamp((h * (e.type === 2 ? 1.95 : e.type ? 1.35 : 0.78)) / d, 21, 148);
      g.fillStyle = "#120d1fe3";
      g.fillRect(x - width / 2 - 2, top - 2, width + 4, 8);
      g.fillStyle = "#ff4d2c";
      g.fillRect(
        x - width / 2,
        top,
        (width * e.hp) / (e.type === 2 ? 28 : 6),
        4,
      );
      if (e.type === 2) {
        g.fillStyle = "white";
        g.fillText("WARDEN", x, top - 8);
      }
    } else if (
      !offscreen ||
      player.distanceTo(v) < player.distanceTo(offscreen)
    )
      offscreen = v;
  }
  if (offscreen) {
    let angle =
      Math.atan2(offscreen.x - player.x, player.z - offscreen.z) + yaw;
    let x = w * 0.5 + Math.sin(angle) * w * 0.34,
      y = h * 0.5 - Math.cos(angle) * h * 0.3;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.fillStyle = "#ff6326";
    g.strokeStyle = "#321a12";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -13);
    g.lineTo(-9, 8);
    g.lineTo(0, 4);
    g.lineTo(9, 8);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
  }
  if (target?.civil) {
    g.fillStyle = "#ffdf8d";
    g.fillText("CIVILIAN  /  HOLD FIRE", target.p.x, target.p.y - 36);
  }
  g.restore();
}

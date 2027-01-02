import { machineHits } from "./exit/damage";
import { rescuePack, fitGhutra } from "./exit/rescuePack";
import { takeCover } from "./exit/panic";
import * as exit from "./exit/site";
import {
  conversation,
  dialogue,
  newStory,
  fieldNote,
  aftermath,
  standDown,
  names,
} from "./exit/story";
import { successShot, insertCamera } from "./objectiveShots";
import {
  openingShot,
  openingTimes,
  putPhoneAway,
  ending,
  missed,
} from "./exit/sequence";
import { machine, runHound, ram, vault } from "./exit/machines";
let second = false,
  hospitalWorld,
  hospitalCrowd,
  exitWorld;
import { evacuation } from "./evacuees";
import { trauma } from "./trauma";
import { approaches, encounterPlan } from "./encounters";
import { connectComms } from "./comms";
import { victoryFrame, closingStart, closingLength } from "./victory";
import "./style.css";
import { district } from "./district";
import { rescueFeedback } from "./feedback";
import { briefCaption } from "./briefing";
import { incidentDirector, risks } from "./incidents";
let world,
  evacuees,
  yaw = 0,
  goal = 0,
  turn = 0,
  walk = 0;

import * as T from "three";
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
  recoil = 0;
const damageFX = machineHits();
let enemies = [],
  bits = [],
  labels = [],
  target = null;
const hospital = new T.TextureLoader().load("/hospital.webp");
const exitBackdrop = new T.TextureLoader().load("/last-exit.webp");
hospital.colorSpace = exitBackdrop.colorSpace = T.SRGBColorSpace;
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
  const scale = cam.aspect / (16 / 9);
  hospital.repeat.set(Math.min(1, scale), Math.min(1, 1 / scale));
  hospital.offset.set(
    (1 - hospital.repeat.x) * 0.64,
    (1 - hospital.repeat.y) / 2,
  );
  exitBackdrop.repeat.copy(hospital.repeat);
  exitBackdrop.offset.copy(hospital.offset);
  cam.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);
let feedback,
  charging = false,
  panting,
  familyCry,
  nextCry = 0;
let ac,
  comms,
  noise,
  muted = false;
const alarm = new Audio("/alarm.mp3"),
  ambience = new Audio("/ambience.mp3"),
  ward = new Audio("/ward.mp3"),
  atrium = new Audio("/atrium.mp3"),
  siren = new Audio("/convoy.mp3"),
  crowd = new Audio("/crowd.mp3");
const loops = [ambience, ward, atrium];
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
  const panic = enemies.some(
    (e) => e.victim && e.m.position.distanceTo(player) < 28,
  );
  const duck = speaking() ? 0.47 : 1;
  const indoors = second
    ? player.z > 29
    : Math.abs(player.x) < 36 && player.z < 15 && player.z > -25;
  ambience.volume = T.MathUtils.damp(
    ambience.volume,
    (indoors ? 0.25 : 0.5) * duck,
    4,
    dt,
  );
  ward.volume = T.MathUtils.damp(
    ward.volume,
    indoors && !second ? 0.38 * duck : 0,
    4,
    dt,
  );
  atrium.volume = T.MathUtils.damp(
    atrium.volume,
    indoors ? 0.54 * duck : 0,
    3,
    dt,
  );
  if (panic && elapsed > crowdUntil && !muted) {
    crowdUntil = elapsed + 10 + Math.random() * 5;
    crowd.volume = duck * 0.52;
    crowd.currentTime = 0;
    crowd.play().catch(() => {});
  }
}
const characterSounds = [];
let reaction = 0;
function audio() {
  if (!ac) {
    ac = new AudioContext();
    feedback = rescueFeedback(ac);
    ["omar", "maha"].forEach(async (name, index) => {
      try {
        const file = await fetch("/" + name + ".mp3");
        characterSounds[index] = await ac.decodeAudioData(
          await file.arrayBuffer(),
        );
      } catch (error) {
        console.warn("Could not load character sounds", name, error);
      }
    });
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    let samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
  if (!comms && ac.createMediaElementSource) {
    comms = connectComms(ac, noise, [
      exitVoice,
      nasser,
      hamad,
      actionVoice,
      dispatch,
      medicThanks,
      callouts,
      briefing,
      field,
      power,
      objectives,
    ]);
  }
}
// Each recording contains three hit reactions, then three isolated footfalls.
function characterSound(step = false) {
  const buffer = characterSounds[selected];
  if (muted || !buffer) return;
  const source = ac.createBufferSource();
  const gain = ac.createGain();
  source.buffer = buffer;
  source.playbackRate.value = 0.96 + rand() * 0.08;
  // Let the footfall transient cut through the radio and the ambient bed.
  const footLevel = (selected ? 0.81 : 0.7) * Math.sqrt(stride);
  gain.gain.value = step
    ? footLevel * (speaking() ? 0.82 : 1)
    : 0.64 * (speaking() ? 0.6 : 1);
  if (step) {
    const wood =
      second &&
      ((goal === 2 && world.crossing()) ||
        (goal === 6 && player.z < 31 && player.z > -11));
    sound(wood ? 185 : 128, wood ? 92 : 48, 0.135, 0.091 * stride);
    if (wood) sound(476, 197, 0.111, 0.051 * stride, "triangle", 0.023);
    const at = ac.currentTime;
    gain.gain.setValueAtTime(gain.gain.value, at + 0.16);
    gain.gain.linearRampToValueAtTime(0, at + 0.255);
  }
  source.connect(gain).connect(ac.destination);
  const start = step
    ? 5 + T.MathUtils.euclideanModulo(Math.floor(walk / Math.PI), 3)
    : [0, selected ? 1.5 : 1.65, selected ? 3 : 3.1][reaction++ % 3];
  source.start(0, start, step ? 0.28 : 0.68);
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
  feedback.mute(muted);
  comms?.mute(muted);
  for (const clip of [
    ...effects,
    exitVoice,
    nasser,
    hamad,
    actionVoice,
    dispatch,
    field,
    intro,
    medicThanks,
    callouts,
    briefing,
    power,
    objectives,
  ])
    clip.muted = muted;
  $("waves").setAttribute(
    "d",
    muted ? "M16 9l6 6m0-6l-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14",
  );
  sound(450, 850, 0.15, 0.1);
};
import { actor, pose, cast, braceTime, waitingFamily } from "./actors";
const V = T.Vector3,
  rand = Math.random,
  clamp = T.MathUtils.clamp;
const player = new V(),
  avatars = [actor("Omar"), actor("Maha")],
  dyn = new T.Group();
const packs = avatars.map((avatar) => {
  const pack = rescuePack();
  pack.visible = false;
  avatar.getObjectByName("upper").add(pack);
  return pack;
});
scene.add(dyn, ...avatars);
const intro = new Audio("/prologue.mp3"),
  medicThanks = new Audio("/field.mp3");
intro.preload = medicThanks.preload = "auto";
let rescued = 0,
  selected = 0,
  third = true,
  hero = avatars[0],
  people = [],
  debris = [],
  pulse = 0,
  kneel = 0,
  riseRequested = false,
  rising = false,
  protectedUntil = 0,
  down = 0,
  casualties = 0,
  bystandersLost = 0,
  civilians = [],
  endingTime = 0,
  finished = false;
const hospitalStages = [
  "Ambulance",
  "Generator",
  "Recovery",
  "Lounge",
  "Escort",
  "Convoy",
  "Warden",
  "Dispatch",
];
const hospitalTasks = [
  ["Free the ambulance crew", "Open ambulance", "Crew released", 2],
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
// Independent players share the two cached voice banks. Identity controls
// which messages can interrupt each other, even when their audio URL matches.
const command = () => new Audio("/command-hospital.mp3");
const actionVoice = new Audio("/command-exit.mp3");
const exitVoice = new Audio("/command-exit.mp3");
const nasser = new Audio("/nasser.mp3");
const hamad = new Audio("/hamad.mp3");
let story = newStory();
const dispatch = command(),
  briefing = command(),
  field = command(),
  power = command(),
  objectives = command(),
  callouts = command();
dispatch.preload =
  callouts.preload =
  briefing.preload =
  objectives.preload =
    "auto";
let voice = null,
  voiceEnd = 0,
  pausedVoice = false,
  interact = 0,
  stageMessage = "",
  reinforcements = 0,
  convoyPlan = [],
  closeEnough = false,
  escortReady = false,
  objectiveTip = "",
  holdTime = 0;
function speaking() {
  return voice && !voice.paused;
}
function transmit(clip, start, end) {
  if (second && (voice === nasser || voice === hamad) && clip !== voice)
    message.hidden = true;
  voice?.pause();
  message.classList.toggle("nasser", clip === nasser);
  message.classList.toggle("hamad", clip === hamad);
  message.classList.remove("recording");
  voice = clip;
  voiceEnd = end;
  voice.currentTime = start;
  voice.play().catch(() => {});
}
function brief(i) {
  const start = 14 + i * 4.5;
  transmit(i === 1 ? power : dispatch, start, start + 4.37);
}
function reportLoss() {
  if (!down && speaking()) return;
  transmit(dispatch, ...(down ? [113.5, 116.25] : [140.5, 143.32]));
}

let stages = hospitalStages,
  tasks = hospitalTasks,
  missionLimit = 4 * 60;
// Travel time only. Defending the convoy and fighting the Warden have no circle.
const circleLimits = [30, 40, 40, 35, 40, 0, 0, 20];
let reachDeadline = Infinity;
function clockText(seconds) {
  return (
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0")
  );
}
$("limit").textContent = clockText(missionLimit);

// Navigation reminders and urgent countdowns use separate recording ranges. Keep the caption available when muted.
const reminders = [
  "The crew's still trapped. Get to that ambulance!",
  null, // Unused slot in the original recording.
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
const circleWarnings = [
  "Ten seconds! Get to the ambulance!",
  null,
  "Ten seconds! Reach the generator!",
  "Ten seconds! Get to the monitor!",
  "Ten seconds! Get to the lounge doors!",
  "Ten seconds! Reach the courtyard!",
  "Ten seconds! Get to dispatch!",
  "Five seconds! Inside the circle! Now!",
  "Five seconds! Get in that circle! Move!",
  "Five seconds! Run for the circle!",
];
const message = $("callout");
let messageUntil = 0,
  nextReminder = 0,
  bestDistance = Infinity,
  reminderCount = 0;
function announce(slot, text, urgent = false, clip = callouts) {
  message.textContent = text;
  message.classList.toggle("urgent", urgent);
  messageUntil = elapsed + 3.8;
  // A deadline still gets a caption and alarm during a mission briefing.
  if (!speaking() || voice === callouts || clip === objectives || urgent) {
    const [offset, length] = clip === objectives ? [110.5, 3] : [65, 3.5];
    const start = offset + slot * length;
    transmit(clip, start, start + length - 0.11);
  }
  message.hidden = false;
}
function clearReminder() {
  if (message.hidden || message.classList.contains("urgent")) return;
  message.hidden = true;
  if (voice === callouts) voice.pause();
}
// Close contacts occupy six short slots in the command recording.
const proximityCalls = [
  [
    [50.11, 52.4, "They're behind you!"],
    [52.56, 54.89, "Watch your back!"],
    [55, 57.43, "Turn around! Behind you!"],
  ],
  [
    [57.5, 59.89, "They're closing in!"],
    [60, 62.44, "Too close! Move!"],
    [62.51, 64.89, "Watch out! Right there!"],
  ],
];
const lastWarning = [-1, -1];
let nextWarning = 0;
function warnOfRobots() {
  if (
    elapsed < nextWarning ||
    down ||
    finished ||
    kneel ||
    speaking() ||
    !message.hidden ||
    Math.min(reachDeadline, missionLimit) - elapsed < 6
  )
    return;
  let group;
  for (const enemy of enemies) {
    const v = enemy.m.position,
      dx = v.x - player.x,
      dz = v.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d > 9 || enemy.victim || !world.clear(v, player, 0.1)) continue;
    if (dx * Math.sin(yaw) + dz * Math.cos(yaw) > 0.36 * d) {
      group = 0;
      break;
    }
    if (d < 4.9) group = 1;
  }
  if (group === undefined) return;
  const lines = proximityCalls[group];
  const previous = lastWarning[group];
  const index =
    previous < 0
      ? Math.floor(rand() * lines.length)
      : (previous + 1 + Math.floor(rand() * (lines.length - 1))) % lines.length;
  lastWarning[group] = index;
  const [start, end, text] = lines[index];
  transmit(field, start, end);
  message.textContent = text;
  message.classList.add("urgent");
  message.hidden = false;
  messageUntil = elapsed + end - start + 0.18;
  nextWarning = elapsed + 8 + rand() * 4;
}
function recordingSlot() {
  return [0, 2, 3, 4, 5, null, null, 6][goal];
}
function guidePlayer(distance, clear, escorts) {
  const fighting = enemies.length && keys.has("Space");
  if (closeEnough || !clear || fighting || kneel) {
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
    Math.min(missionLimit, reachDeadline) - elapsed <= 14
  )
    return;

  // Lead with the current objective, then cycle through navigation hints.
  // Skip escort dialogue if nobody survived to follow the player.
  if (!escorts && goal === 4 && !reminderCount) reminderCount = 1;
  const specific = recordingSlot();
  const slot = reminderCount === 0 ? specific : 7 + ((reminderCount - 1) % 3);
  announce(slot, reminders[slot]);
  reminderCount++;
  nextReminder = elapsed + 18;
}
function updateClock(seconds) {
  const previous = Math.ceil(missionLimit - elapsed);
  const before = Math.ceil(reachDeadline - elapsed);
  elapsed = Math.min(missionLimit, elapsed + seconds);
  const left = Math.ceil(missionLimit - elapsed);
  if (!message.hidden && elapsed >= messageUntil) message.hidden = true;
  const reach = Math.ceil(reachDeadline - elapsed);
  if (left === 0 || reach <= 0) {
    sound(290, 65, 0.85, 0.19, "triangle");
    if (second || reachDeadline <= missionLimit || goal === 5 || goal === 6)
      startIncident();
    else result(false);
    return;
  }
  if (reachDeadline <= missionLimit && reach <= 15) {
    if (before === reach) return;
    const severity = reach <= 5 ? 2 : reach <= 10 ? 1 : 0;
    if (before > [15, 10, 5][severity]) {
      if (second) dispatchExit(8 + severity);
      else {
        const slot =
          severity === 2 || (!severity && reminderCount)
            ? 7 + (goal % 3)
            : recordingSlot();
        const clip = severity ? objectives : callouts;
        const line = severity ? circleWarnings[slot] : reminders[slot];
        announce(slot, line, true, clip);
        const warning = document.createElement("strong");
        warning.textContent = risks[goal].lines[severity];
        message.prepend(warning);
      }
    }
    if (severity)
      sound(
        severity === 2 ? 1100 : 810,
        740,
        0.13,
        severity === 2 ? 0.16 : 0.1,
      );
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
const sceneLights = scene.children.filter(
  (x) => x.isDirectionalLight || x.isHemisphereLight,
);
function lighting(dark = false) {
  const powers =
    mode !== "play" || !second
      ? [1.65, 5, 2.1]
      : dark
        ? [0.18, 0.18, 0.38]
        : [1.03, 1.5, 1.25];
  sceneLights.forEach((l, i) => (l.intensity = powers[i]));
}
function selectMission(isExit) {
  second = isExit;
  for (const pack of packs) pack.visible = second;
  fitGhutra(avatars[0], second);
  stages = second ? exit.stages : hospitalStages;
  tasks = second ? exit.tasks : hospitalTasks;
  missionLimit = second ? 300 : 240;
  $("limit").textContent = clockText(missionLimit);
  $("clockLabel").textContent = second ? "LAST BUS" : "TIME LEFT";
  $("chapter1").setAttribute("aria-pressed", !second);
  $("chapter2").setAttribute("aria-pressed", second);
  $("location").textContent = second
    ? "DUBAI   /   AL KHAWANEEJ   /   2049"
    : "DUBAI   /   OUD METHA";
  document.querySelector(".brief h2").innerHTML = second
    ? "Last Exit<br><em>Fridays Off</em>"
    : "American Hospital<br><em>Rescue</em>";
  switchMode("menu");
}
$("chapter1").onclick = () => selectMission(false);
$("chapter2").onclick = () => selectMission(true);
function exitCaption() {
  const u = exitVoice.currentTime;
  if (exitVoice.paused && (u < 0.1 || u >= 14.96))
    return "A father locked in the cinema. His son across the lake. Five minutes until the last bus leaves.";
  return exit.captions[u < 3.56 ? 0 : u < 7.47 ? 1 : u < 12.02 ? 2 : 3];
}
function report(slot) {
  transmit(actionVoice, 15 + slot * 4.1, 15 + (slot + 1) * 4.1 - 0.042);
  message.classList.toggle("urgent", slot === 6);
  message.textContent = exit.radioLines[slot];
  message.hidden = false;
  messageUntil = elapsed + 4.1;
}
function dispatchExit(slot) {
  if (slot < 4) return report([3, 4, 5, 7][slot]);
  if (slot === 5) return report(8);
  const [start, end] = {
    4: [56, 59.86],
    6: [60, 63.85],
    7: [64, 67.85],
    8: [68, 71.25],
    9: [71.36, 74.24],
    10: [74.35, 76.78],
  }[slot];
  transmit(exitVoice, start, end);
  message.classList.toggle("urgent", slot >= 8);
  message.textContent = exit.calls[slot - 4];
  message.hidden = false;
  messageUntil = elapsed + 3.94;
}
function playStory(key) {
  const [start, end, , source] = dialogue[key];
  transmit(source ? hamad : nasser, start, end);
}
function nextExchange() {
  const line = story.queue.shift();
  if (typeof line === "number") return dispatchExit(line);
  if (!line) return;
  const source = dialogue[line][3];
  if (source !== "archive" && people[source ? 0 : 4].dead) return;
  playStory(line);
  if (source === "archive") {
    feedback.exit("glitch", 0.35);
    message.classList.add("recording");
  }
  const [start, end, text] = dialogue[line];
  message.classList.remove("urgent");
  message.textContent = text;
  message.hidden = false;
  messageUntil = elapsed + end - start;
}
function switchMode(m) {
  $("fieldNote").hidden = !second || m !== "pause";
  if (!$("fieldNote").hidden)
    $("fieldNote").textContent = fieldNote(goal, story, people);
  if (mode === "menu") endSelection();
  const resumeVoice = m === "play" && mode === "pause" && pausedVoice;
  pausedVoice = m === "pause" && speaking();
  mode = document.body.dataset.screen = m;
  $("mapCredit").hidden = !second || m !== "pause";
  if (m === "menu" || m === "play") lighting(second && goal === 4);
  if (m !== "play") {
    panting?.stop();
    panting = null;
    stopCharge();
    familyCry?.stop();
    familyCry = null;
  }
  if (incident && m !== "result") {
    incident.dispose();
    incident = null;
    $("failureCaption").hidden = true;
  }
  if (m === "play") {
    last = performance.now();
    for (const clip of loops) clip.play().catch(() => {});
  } else for (const clip of effects) clip.pause();
  keys.clear();
  if (resumeVoice) voice.play().catch(() => {});
  else voice?.pause();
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
    scene.background = second ? exitBackdrop : hospital;
    g.clearRect(0, 0, w, h);
  }
  if (m === "menu") {
    pick(0);
    playBriefing();
  }
}
function playBriefing() {
  audio();
  if (second) {
    transmit(exitVoice, 0, 14.99);
    display("subtitles", exit.captions[0]);
    return;
  }
  transmit(briefing, 0, 13.94);
  display("subtitles", briefCaption(0));
}
$("briefing").onclick = playBriefing;
// A single light sweep replaces the old defender from the ground up.
// Preview-only materials keep the cut away from gameplay and shared outfits.
const revealPlane = new T.Plane(),
  hidePlane = new T.Plane();
const previewParts = avatars.map((avatar) => {
  const parts = [],
    materials = new Map();
  avatar.traverse((part) => {
    if (!part.isMesh) return;
    const original = part.material;
    if (!materials.has(original)) materials.set(original, original.clone());
    parts.push({ part, original, preview: materials.get(original) });
  });
  return parts;
});
let changeStarted = -1,
  changeDir = 1;
function endSelection() {
  if (changeStarted < 0) return;
  changeStarted = -1;
  renderer.localClippingEnabled = false;
  $("scan").hidden = true;
  for (const parts of previewParts)
    for (const { part, original } of parts) part.material = original;
  avatars.forEach((avatar) => (avatar.visible = avatar === hero));
}
function pick(dir) {
  endSelection();
  selected = (selected + dir + 2) % 2;
  hero = avatars[selected];
  avatars.forEach((a) => (a.visible = a === hero));
  $("name").textContent = selected ? "Maha" : "Omar";
  if (!dir) return;
  audio();
  sound(1700, 0, 0.21, 0.095, "noise");
  sound(165, 615, 0.2, 0.15, "triangle");
  sound(570, 835, 0.12, 0.12, "sine", 0.27);
  sound(85, 43, 0.28, 0.18, "sine", 0.29);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  renderer.localClippingEnabled = true;
  changeStarted = t;
  changeDir = dir;
  $("scan").hidden = false;
  $("name").animate(
    [
      {
        opacity: 0.1,
        transform: "translateX(" + dir * 18 + "px)",
        color: "#ff833d",
      },
      { opacity: 1, transform: "translateX(0)", color: "#fff" },
    ],
    { duration: 430, easing: "ease-out" },
  );
  previewParts.forEach((parts, i) => {
    const planes = [i === selected ? revealPlane : hidePlane];
    for (const { part, preview } of parts) {
      preview.clippingPlanes = planes;
      part.material = preview;
    }
    avatars[i].visible = true;
  });
}
function previewDefenders() {
  const scale = Math.min(0.91, cam.aspect / 1.5);
  const x = (cam.aspect <= 1 ? 1.08 : 1.26) * cam.aspect;
  const u = changeStarted < 0 ? 1 : Math.min(1, (t - changeStarted) / 0.54);
  if (u >= 1) endSelection();
  if (u < 1) {
    const y =
      -1.14 + (2.35 * scale + 0.15) * T.MathUtils.smoothstep(u, 0, 0.76);
    revealPlane.setComponents(0, -1, -y / 3.12, 0).normalize();
    hidePlane.copy(revealPlane).negate();
    $("scan").style.top = 50 - (y / (6.24 * Math.tan(Math.PI / 6))) * 100 + "%";
    $("scan").style.opacity = Math.sin(Math.PI * Math.min(1, u / 0.77));
  }
  for (const model of avatars) {
    if (!model.visible) continue;
    const turn = model === hero ? (1 - u) ** 2 : -u * 0.55;
    model.scale.setScalar(scale);
    model.position.set(x, -1.04 + 0.055 * Math.sin(Math.PI * u), -3.12);
    model.rotation.set(
      0,
      -0.78 + Math.sin(t) * 0.17 + changeDir * turn * 1.6,
      0,
    );
    pose(model, t * 2, 0.035 + 0.22 * Math.abs(turn));
  }
}
function view() {
  third = !third;
  sound(470, 720, 0.11, 0.08);
}
function enableSound() {
  audio();
  if (!blockedAudio || mode !== "intro") return;
  intro.currentTime = 0;
  intro.muted = muted;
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
$("prev").onclick = () => pick(-1);
$("next").onclick = () => pick(1);
$("deploy").onclick = deploy;
function retry() {
  if (!second && !$("nextMission").hidden) selectMission(true);
  else deploy();
}
$("retry").onclick = retry;
$("resume").onclick = () => switchMode("play");
intro.onended = () => switchMode("menu");
window.onkeydown = (e) => {
  const k = e.code;
  if (e.key === "Enter") {
    e.preventDefault();
    return;
  }
  if (
    ![
      "ArrowUp",
      "ArrowDown",
      "ArrowRight",
      "ArrowLeft",
      "KeyV",
      "Space",
      "Escape",
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  audio();
  if (mode === "intro") {
    if (k === "Escape" || (k === "Space" && !blockedAudio)) switchMode("menu");
    else enableSound();
  } else if (mode === "menu") {
    if (k === "Space") deploy();
    else if (k === "Escape") switchMode("intro");
    else if (k === "ArrowUp" || k === "ArrowDown") selectMission(!second);
    else if (k.startsWith("Arrow")) pick(k === "ArrowLeft" ? -1 : 1);
  } else if (mode === "result") {
    if (k === "Space") retry();
    if (k === "Escape") switchMode("menu");
  } else if (mode === "pause") {
    if (k === "Escape") switchMode("menu");
    else if (k === "Space") switchMode("play");
  } else if (introTime !== null && k === "Space") {
    finishIntro();
  } else if (finished && k === "Escape") {
    if (!second) world.update(tasks.length, 0, 0, 5);
    result(true);
  } else if (!down && !finished && !incident) {
    if (k === "Escape") switchMode("pause");
    else if (cutaway) return;
    else if (k === "KeyV") view();
    else {
      keys.add(k);
      if (kneel && k.startsWith("Arrow")) riseRequested = true;
    }
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  if (mode === "play" && !down && !finished && !incident) switchMode("pause");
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
    const fall = e.m === hero ? down || kneel : e.dead || 0;
    s.rotation.z = e.m.rotation.y;
    s.material = second ? exit.contactShadow(e.type) : shade.material;
    if (second && e.type) {
      if (e.type === 4) s.scale.set(3.72, 4.26, 1);
      else if (e.type === 3) s.scale.set(0.83, 1.37, 1);
      else s.scale.set(0.89, 0.75, 1);
      continue;
    }
    s.scale.set(
      e.type === 2 ? 1.7 : e.civil || e.m === hero ? 0.54 : 1,
      0.54 + 0.52 * T.MathUtils.smoothstep(fall, 0.2, 1.2),
      1,
    );
  }
  while (i < shadows.length) shadows[i++].visible = false;
}
const wounds = trauma();
const velocity = new V();
let houndPitch = 0,
  drive = 0,
  stride = 0,
  arrived = false,
  shoulder = 0.72,
  boom = 4.35;
function facing(actor, angle, dt) {
  const diff = angle - actor.rotation.y;
  actor.rotation.y +=
    Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-14 * dt));
}
let introTime = null,
  cutaway = null,
  lastWreck = null,
  jetTime = 0;
function finishIntro() {
  putPhoneAway();
  for (const e of enemies) e.m.visible = true;
  introTime = null;
  $("hud").hidden = false;
  keys.clear();
  cam.fov = 60;
  cam.updateProjectionMatrix();
  g.clearRect(0, 0, w, h);
  nextExchange();
}
function deploy() {
  putPhoneAway();
  story = newStory();
  $("relay").hidden = $("broadcastChoice").hidden = true;
  introTime = second && mode === "menu" ? 0 : null;
  thrown = null;
  hero.position.y = 0;
  cutaway = lastWreck = null;
  jetTime = 0;
  stopCharge();
  velocity.set(0, 0, 0);
  houndPitch = drive = stride = 0;
  riseRequested = rising = false;
  protectedUntil = kneel = reaction = 0;
  arrived = false;
  boom = 4.35;
  shoulder = 0.72;
  audio();
  if (world) world.root.visible = false;
  if (second) {
    world = exitWorld ??= exit.lastExit();
    world.reset();
    evacuees = null;
  } else {
    world = hospitalWorld ??= district();
    evacuees = hospitalCrowd ??= evacuation(world, shade);
  }
  if (!world.root.parent) scene.add(world.root);
  damageFX.reset();
  dyn.clear();
  wounds.reset();
  dyn.add(...shadows, wounds.drops);
  if (evacuees) dyn.add(evacuees.root);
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
  scene.fog = second
    ? new T.FogExp2(0x191939, 0.0074)
    : new T.Fog(0xffbd95, 52, 240);
  renderer.shadowMap.needsUpdate = true;
  yaw =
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
  panting?.stop();
  panting = null;
  panicUntil = nextCry = nextPursuit = nextWarning = 0;
  crowdUntil = 1;
  rescued = 0;
  finished = false;

  hp = 100;
  player.set(0, 1.8, second ? -96 : 58);
  if (second) yaw = Math.PI;
  evacuees?.reset(player);
  hero.rotation.set(0, second ? 0 : Math.PI, 0);
  hero.scale.setScalar(1);
  const positions = second
    ? exit.placements.map(([, x, z]) => [x, z])
    : [
        [-1.18, 38.45],
        [-1.18, 37.65],
        [-5, 15],
        [8, 33],
        [22, -19.6],
        [16, -16],
        [-20.95, -5.63],
        [-19.45, -8.2],
        [-21.45, -8.5],
        [-18.42, -7.92],
        [-10, -44],
        [12, -46],
      ];
  for (const [x, z] of positions) {
    let m = actor(
      second ? exit.placements[people.length][0] : cast[people.length],
    );
    dyn.add(m);
    m.position.set(x, 0, z);
    let id = people.length;
    if (!second && id < 2) m.visible = false;
    people.push({
      m,
      id,
      phase: rand() * 6,
      health: 3,
      civil: true,
      gait: 0,
      pace: 0,
      injury: 0,
      immune: 0,
      dead: 0,
      follow: false,
    });
  }
  bystandersLost = 0;
  civilians = [
    ...people,
    ...(second ? world.runners : evacuees.runners),
    ...(world.staff || []),
  ];
  world.update(0, 0, 0, second ? player : 0);
  wave();
  if (introTime !== null) {
    last = performance.now();
    $("hud").hidden = true;
    hero.visible = gun.visible = false;
    playStory("coffee");
    feedback.impact("drop", 0.51);
    crowd.volume = 0.23;
    crowd.currentTime = 0;
    crowd.play().catch(() => {});
  }
}
// The player can stand 0.84 m from a wall. A larger clearance than that
// leaves the last leg of a pursuit impossible beside the generator and beds.
const robotRadius = 0.78;
let nextPursuit = 0;
function bots(rows) {
  for (let [x, z, type = 1] of rows) {
    const m = second ? machine(type) : actor("bot");
    if (type === 2) m.scale.setScalar(2.25);
    if (world.blocked(x, z, robotRadius)) {
      const node = world.closest({ x, z });
      x = node.x;
      z = node.z;
    }
    m.position.set(x, 0, z);
    dyn.add(m);
    enemies.push({
      m,
      type,
      hp: type === 4 ? 34 : type === 3 ? 5 : type === 2 ? 28 : 6,
      phase: rand() * 6,
      stun: 0,
      wind: 0,
      pursuit: 0,
      line: null,
      pace: 0,
      victim: null,
      aggro: 0,
      gait: rand() * 6,
      cd: 1.15 + rand() * 1.5,
    });
  }
}
function wave() {
  $("charging").classList.toggle("valve", second || goal === 1);
  reachDeadline = circleLimits[goal] ? elapsed + circleLimits[goal] : Infinity;
  closeEnough = false;
  reminderCount = interact = reinforcements = holdTime = 0;
  bestDistance = Infinity;
  nextReminder = elapsed + 8;
  if (second) {
    reachDeadline = exit.limits[goal] ? elapsed + exit.limits[goal] : Infinity;
    world.useReturnBridge(goal >= 3);
    lighting(goal === 4);
    story.queue = conversation(goal, people);
    if (introTime === null) nextExchange();
    bots(exit.attackers(world, goal, player));
    if (goal === 5 && story.surge) standDown(enemies, 5);
    if (goal === 7) story.pulseUntil = story.nextPulse = 0;
    updateRelay();
    return;
  }
  if (!cutaway) brief(goal);
  if (goal === 5) convoyPlan = encounterPlan();
  bots(approaches(world, goal, player, people, enemies));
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
  zone.visible = second || (goal !== 5 && goal !== 6);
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
function updateRelay() {
  $("broadcastChoice").hidden = goal !== 3;
  const relay = $("relay");
  relay.hidden = !story.linked || goal < 4;
  if (relay.hidden) return;
  const wait = Math.ceil(story.nextPulse - elapsed);
  const boss = goal === 7 && enemies.find((e) => e.type === 4);
  relay.classList.toggle("cooldown", wait > 0);
  display(
    "relay",
    wait > 0
      ? elapsed < story.pulseUntil
        ? "ORDER SENT   /   STAND DOWN"
        : "PA RECHARGING   " + wait + "s"
      : boss
        ? !boss.arrived || boss.open
          ? "PA   /   WAIT FOR CHARGE"
          : "SHOOT TO FORCE CORE OPEN"
        : "PA READY   /   SHOOT TO STUN",
  );
}
function useBroadcast() {
  if (
    !story.linked ||
    elapsed < story.nextPulse ||
    kneel ||
    thrown ||
    !enemies.length
  )
    return;
  const boss = enemies.find((e) => e.type === 4);
  if (boss && (!boss.arrived || boss.open)) return;
  standDown(enemies, 4);
  story.nextPulse = elapsed + 12;
  story.pulseUntil = elapsed + 4;
  feedback.impact("overload", 0.49);
  sound(1320, 240, 0.43, 0.11, "triangle");
  for (const e of enemies)
    scatter(e.m.position.clone().add(new V(0, 1.2, 0)), 7);
}
function mission(dt) {
  if (second) updateRelay();
  const site = world.sites[goal],
    distance = Math.hypot(site.x - player.x, site.z - player.z);
  closeEnough = distance <= zoneRadius && world.clear(player, site);
  if (closeEnough && !second && Number.isFinite(reachDeadline)) {
    reachDeadline = Infinity;
    if (
      voice === objectives ||
      (voice === callouts && message.querySelector("strong"))
    ) {
      voice.pause();
      message.hidden = true;
    }
  }
  let group = people.filter((a) => !a.dead && !a.safe && a.follow);
  escortReady = group.every(
    (a) => Math.hypot(a.m.position.x - site.x, a.m.position.z - site.z) < 8,
  );
  let action = tasks[goal],
    duration = action[3];
  objectiveTip = "";
  $("tip").classList.remove("ready");
  zone.visible = false;
  if (!second && goal === 2 && people[4].dead) {
    startIncident();
    return;
  }
  if (second && goal < 2 && people.slice(0, 4).every((a) => a.dead)) {
    goal = 0;
    startIncident();
    return;
  }
  if (second && (goal === 0 || goal === 2 || goal === 7)) {
    if (goal === 7) {
      const boss = enemies.find((e) => e.type === 4);
      if (!boss) {
        capture();
        return;
      }
      objectiveTip = boss.open
        ? "REACTOR OPEN  •  SPACE  FIRE"
        : boss.rushing
          ? "CHARGE  •  MOVE!"
          : "LEAVE THE RED LANE  •  DODGE THE CHARGE";
      $("tip").classList.toggle("ready", !!boss.open);
      return;
    }
    closeEnough = false;
    if (goal === 0) {
      if (!enemies.length) capture();
      else
        objectiveTip =
          "SPACE  FIRE    /    " +
          (4 - enemies.length) +
          " OF 4 ROBOTS STOPPED";
      return;
    }
    if (
      world.chaseBridge(player, feedback, () => {
        if (voice !== nasser || !speaking()) report(6);
        // Once the first boards fall the pursuers are stranded on shore.
        for (const e of enemies) dyn.remove(e.m);
        enemies = [];
        target = null;
      })
    ) {
      startIncident();
      return;
    }
    objectiveTip = world.crossing()
      ? "↑  KEEP RUNNING  •  DODGE THE RED MARKS"
      : "FOLLOW THE GOLD ROUTE TO THE BRIDGE";
    if (world.ashore(player)) capture();
    return;
  }
  if (!second && goal === 5) {
    if (distance < 16) holdTime += dt;
    const nextGroup = convoyPlan[reinforcements];
    if (nextGroup && holdTime >= nextGroup.at) {
      bots(approaches(world, goal, player, people, enemies, nextGroup.count));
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
  } else if (!second && goal === 6) {
    objectiveTip = "DESTROY THE WARDEN AND ITS GUARDS";
    if (!enemies.length) capture();
  } else {
    // Inside an active circle Space is always reserved for the objective.
    // Staying put under attack is a risk the player can choose to take.
    showZone(site, duration, closeEnough && escortReady);
    if (second) {
      if (goal === 6 && !reminderCount && distance < 50 && !speaking()) {
        report(9);
        reminderCount++;
      }
      if (goal === 6 && !group.length) {
        startIncident();
        return;
      }

      if (distance < bestDistance - 2) {
        bestDistance = distance;
        nextReminder = elapsed + 8;
      }
      if (
        !closeEnough &&
        elapsed > nextReminder &&
        !speaking() &&
        reachDeadline - elapsed > 15
      ) {
        const i = 7 + Math.floor(Math.random() * 3);
        announce(i, reminders[i]);
        nextReminder = elapsed + 9;
      }
    } else guidePlayer(distance, !enemies.length || goal === 0, group.length);
    if (goal === 0) {
      let angle = Math.atan2(site.x - player.x, player.z - site.z) + yaw;
      let delta = Math.atan2(Math.sin(angle), Math.cos(angle));
      objectiveTip = closeEnough
        ? interact > 0
          ? "OPENING DOORS  •  KEEP HOLDING SPACE"
          : "HOLD SPACE FOR 2 SECONDS   /   FREE THE CREW"
        : Math.abs(delta) > 0.26
          ? (delta > 0 ? "TURN RIGHT  →" : "←  TURN LEFT") +
            "   •   FACE THE MARKED AMBULANCE"
          : "↑  REACH THE GOLD CIRCLE   •   SPACE  FIRE";
      $("tip").classList.toggle("ready", closeEnough);
    } else if (!closeEnough && enemies.length)
      objectiveTip =
        enemies.length +
        " ROBOT" +
        (enemies.length === 1 ? "" : "S") +
        "   •   SPACE FIRE";
    else if (!closeEnough)
      objectiveTip =
        "STAND IN THE GOLD CIRCLE   •   " + Math.ceil(distance) + " m";
    else if (!escortReady) objectiveTip = "WAIT FOR THE SURVIVORS";
    else objectiveTip = "HOLD SPACE   /   " + action[1].toUpperCase();
    if (second && goal === 5) {
      const opened = world.bolts.filter((bolt) => bolt.broken).length;
      if (opened === 2) {
        capture();
        return;
      }
      if (!closeEnough)
        objectiveTip =
          "SHOOT RED LOCKS  " + opened + "/2   •   OR USE THE CRANK";
    }
    if (second && goal === 1) {
      if (!closeEnough)
        objectiveTip =
          "SILVER TRAILER   •   RED GAS VALVE   /   " +
          Math.ceil(distance) +
          " m";
      else
        objectiveTip = interact
          ? "KEEP HOLDING   •   CLOSING VALVE"
          : "HOLD SPACE   /   TURN THE RED WHEEL";
      if (closeEnough && keys.has("Space") && !charging)
        feedback.impact("wheel", 0.68);
      jetTime -= dt;
      if (jetTime <= 0) {
        jetTime = 0.115;
        sound(
          3900,
          0,
          0.52,
          0.18 *
            (1 - Math.min(1, interact / duration)) *
            Math.max(0, 1 - distance / 26),
          "noise",
        );
      }
    }
    const relay = second && goal === 3;
    const breaker = second && goal === 4;
    // The full hold is the normal action at both panels. Releasing on
    // the highlighted beat takes the alternate route without a second key.
    const inWindow = (amount) =>
      (relay || breaker) && amount >= duration * 0.52 && amount < duration * 0.8;
    if (relay || breaker) {
      const bonus = inWindow(interact);
      const held = keys.has("Space");
      if (relay) {
        $("broadcastChoice").dataset.choice =
          closeEnough && held ? (bonus ? "link" : "cut") : "";
        objectiveTip = !closeEnough
          ? "REACH THE PA   •   " + Math.ceil(distance) + " m"
          : bonus
            ? "RELEASE TO TAKE PA   /   KEEP HOLDING TO CUT"
            : "HOLD SPACE TO CUT   /   RELEASE ON BLUE TO TAKE PA";
      } else {
        objectiveTip = !closeEnough
          ? "RAISE MAIN BREAKER   •   " + Math.ceil(distance) + " m"
          : bonus
            ? "RELEASE NOW   /   STUN NEXT PATROL"
            : "HOLD SPACE   •   RELEASE ON GREEN FOR STUN";
      }
      if (charging && !kneel && closeEnough && !held && bonus) {
        if (relay) {
          story.linked = true;
          world.linkCamera(true);
        } else {
          story.surge = true;
          feedback.impact("overload", 0.63);
        }
        capture();
        return;
      }
    }
    if (!kneel && closeEnough && escortReady && keys.has("Space")) {
      if (relay || breaker || (!second && goal === 1)) {
        if (!charging) feedback.play("latch", 0.54, 0.87);
        if (
          Math.floor((interact * 3) / duration) !==
          Math.floor(((interact + dt) * 3) / duration)
        )
          feedback.impact("clank", 0.51, 0.82 + (0.31 * interact) / duration);
      }
      interact += dt;
      const fraction = Math.min(1, interact / duration);
      feedback.charge(fraction, sound);
      charging = true;
      const ring = $("charging");
      ring.hidden = false;
      ring.style.setProperty("--amount", fraction * 100 + "%");
      const bonus = inWindow(interact);
      if (bonus && !ring.classList.contains("perfect"))
        sound(840, 1340, 0.13, 0.11);
      ring.classList.toggle("perfect", bonus);
      ring.classList.toggle("scan", relay && bonus);
      ring.firstElementChild.textContent = bonus
        ? "RELEASE"
        : Math.floor(fraction * 100) + "%";
      if (interact >= duration) {
        keys.delete("Space"); // Require release before firing at the next wave.
        capture();
      }
    } else {
      if (charging) sound(370, 65, 0.23, 0.105, "triangle");
      stopCharge();
      interact = Math.max(0, interact - dt * 2);
    }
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
function stopCharge() {
  if (!charging) return;
  feedback.stop();
  charging = false;
  $("charging").classList.remove("perfect", "scan");
  $("charging").hidden = true;
}
function save(i) {
  const a = people[i];
  if (!a.dead && !a.safe) {
    a.safe = true;
    a.m.visible = !!a.m.userData.patient;
    if (second) {
      const end = { x: i < 2 ? -15 : 15, z: -98 };
      a.m.visible = a.evacuating = true;
      a.exitRoute = world.directions(a.m.position, end);
      a.exitIndex = 1;
      world.route(player);
    }
    rescued++;
  }
}
function capture() {
  stopCharge();
  const effect = second
    ? null
    : ["latch", "engine", "pulse", "slide", "slam", null, null, "motor"][goal];
  if (effect) feedback.play(effect, 0.53);
  hp = Math.min(100, hp + (goal === 5 ? 100 : 50));
  points += 1000;
  pulse = 1.65;
  stageMessage = tasks[goal][2].toUpperCase();
  sound(145, 42, 0.32, 0.15);
  for (let i = 0; i < 3; i++)
    sound(320 + i * 170, 430 + i * 170, 0.38, 0.12, "triangle", i * 0.12);
  if (second) {
    if (goal === 0) {
      feedback.impact("snap", 0.68);
      sound(4300, 0, 2.6, 0.47, "noise");
    }
    if (goal === 1) {
      for (let i = 0; i < 4; i++) save(i);
      feedback.play("latch");
    }
    if (goal === 3) {
      stageMessage = story.linked
        ? "PA YOURS   /   FACE COPIED"
        : "FEED CUT   /   SCAN BLOCKED";
      feedback.exit("blackout", 0.84);
      feedback.exit("shutter", 0.5);
      shake = 0.64;
    }
    if (goal === 4) {
      if (story.surge) stageMessage = "SURGE   /   PATROL STUNNED";
      feedback.impact("plate", 0.56);
    }
    if (goal === 5) {
      if (world.bolts.every((bolt) => bolt.broken))
        stageMessage = "LOCKS BROKEN   /   ROXY OPEN";
      feedback.exit("shutter", 0.73);
      for (const a of people.slice(4)) if (!a.dead) a.follow = true;
    }
    if (goal === 6) {
      for (let i = 4; i < 8; i++) save(i);
      for (const e of enemies) dyn.remove(e.m);
      enemies = [];
      target = null;
      hp = 100;
    }
  } else {
    if (goal === 0) {
      people[0].m.visible = true;
      people[0].m.position.set(-0.94, 0, 38);
      people[0].evacuating = true;
      sound(480, 100, 0.51, 0.14, "triangle");
      sound(2500, 0, 0.38, 0.22, "noise");
      save(1);
    }
    if (goal === 2) {
      save(4);
      save(5);
    }
    if (goal === 3) {
      familyCry?.stop();
      familyCry = null;
      for (let i = 6; i < 10; i++)
        if (!people[i].dead) people[i].follow = people[i].exiting = true;
    }
    if (goal === 4) for (let i = 6; i < 10; i++) save(i);
    if (goal === 5) {
      save(10);
      save(11);
    }
  }
  if (second || goal < 7) {
    if (!second && goal === 6 && lastWreck) dyn.add(lastWreck.m);
    cutaway = successShot({
      world,
      cam,
      player,
      feedback,
      second,
      stage: goal,
      people,
      wreck: lastWreck,
      lighting,
      label: stageMessage,
    });
    $("hud").hidden = true;
    gun.visible = hero.visible = zone.visible = flash.visible = false;
    muzzle.intensity = 0;
    velocity.set(0, 0, 0);
    keys.clear();
    g.clearRect(0, 0, w, h);
    if (goal < 7) goal++;
    if (second) {
      voice?.pause();
      message.hidden = true;
    } else brief(goal);
    return;
  }
  finishMission();
}
function finishMission() {
  finished = true;
  $("hud").hidden = true;
  zone.visible = false;
  endingTime = 0;
  voice?.pause();
  panting?.stop();
  dyn.visible = false;
  muzzle.intensity = 0;
  gun.visible = hero.visible = flash.visible = false;
  keys.clear();
  ambience.volume = 0.23;
  if (second) {
    feedback.play("blast", 0.74);
    return;
  }
  siren.currentTime = 0;
  siren.play().catch(() => {});
}
function result(win, missedCircle = false) {
  g.clearRect(0, 0, w, h);
  switchMode("result");
  const timedOut = elapsed >= missionLimit;
  $("nextMission").hidden = !win || second;
  $("summary").textContent = win
    ? second
      ? "MISSION COMPLETE   /   AL KHAWANEEJ"
      : "MISSION COMPLETE   /   OUD METHA"
    : missedCircle
      ? "EVACUATION FAILED   /   " + stages[goal].toUpperCase()
      : timedOut
        ? "EVACUATION FAILED   /   " + (second ? "AL KHAWANEEJ" : "OUD METHA")
        : "SIGNAL LOST   /   " + (second ? "AL KHAWANEEJ" : "OUD METHA");
  $("outcome").textContent = win
    ? second
      ? "Last Exit secured"
      : "Hospital secured"
    : missedCircle
      ? second
        ? exit.losses[goal]
        : risks[goal].title
      : timedOut
        ? "Time's up"
        : "Game over";
  $("stats").textContent =
    (win ? tasks.length : goal) +
    " / " +
    tasks.length +
    " objectives   •   " +
    kills +
    " machines   •   " +
    rescued +
    " rescued   •   " +
    (casualties + bystandersLost) +
    " civilian losses   •   " +
    points +
    " points";
  $("afterword").hidden = !second || !win;
  if (win && second) {
    const [status, storyEnd] = aftermath(story, people);
    $("afterword").innerHTML = "<small>" + status + "</small>" + storyEnd;
  }
  $("retry").innerHTML =
    (win ? (second ? "REPLAY MISSION" : "NEXT MISSION") : "RETRY FROM START") +
    " <kbd>SPACE</kbd>";
}
let thrown = null;
function ramHit(amount, dx, dz) {
  if (down || thrown || finished) return;
  damage(amount);
  thrown = { age: 0, dx, dz, fatal: !!down };
  // Let even a lethal hit complete the flight before the final collapse.
  down = kneel = drive = stride = turn = 0;
  velocity.set(0, 0, 0);
  feedback.exit("crash", 0.75);
  shake = 1.35;
  stopCharge();
}
function fly(dt) {
  const a = thrown,
    duration = 0.78;
  const before = a.age;
  a.age += dt;
  const f = Math.min(1, a.age / duration);
  const arc = 4 * f * (1 - f);
  const step = dt * (12 - 6 * f);
  const x = player.x + a.dx * step,
    z = player.z + a.dz * step;
  if (!world.blocked(x, player.z)) player.x = x;
  if (!world.blocked(player.x, z)) player.z = z;
  if (before < duration && a.age >= duration) {
    shake = 1.28;
    sound(142, 27, 0.41, 0.32);
    feedback.play("slam", 0.4, 0.68);
    scatter(new V(player.x, 0.18, player.z), 9);
  }
  if (a.age >= 1.01) {
    thrown = null;
    if (a.fatal) down = braceTime;
    else {
      kneel = braceTime;
      rising = true;
      protectedUntil = elapsed + 0.75;
    }
  }
  return {
    arc,
    brace: braceTime * T.MathUtils.smoothstep(f, 0.55, 1),
    side: a.dx * Math.cos(yaw) - a.dz * Math.sin(yaw),
  };
}
function damage(n) {
  if (
    down ||
    thrown ||
    finished ||
    hurt > 0.57 ||
    pulse > 0.8 ||
    elapsed < protectedUntil
  )
    return;
  const before = hp;
  hp = Math.max(0, hp - n);
  chain = 0;
  hurt = 1;
  shake = 0.84;
  characterSound();
  sound(118, 29, 0.32, 0.22);
  sound(970, 0, 0.15, 0.12, "noise");
  if (!hp) {
    panting?.stop();
    stopCharge();
    down = kneel || 0.01;
    $("hud").hidden = true;
    message.hidden = true;
    reportLoss();
    sound(80, 23, 2, 0.4);
  } else if (before > 35 && hp <= 35) {
    panting?.stop();
    panting = feedback.pant(selected);
    kneel = 0.01;
    rising = riseRequested = false;
    protectedUntil = elapsed + 2;
    velocity.set(0, 0, 0);
    turn = drive = stride = recoil = 0;
    interact = 0;
  }
}
function recover(dt, moving) {
  if (!kneel) return;
  if (!rising) {
    if (kneel < 0.44 && kneel + dt >= 0.44) sound(104, 40, 0.2, 0.16);
    kneel = Math.min(braceTime, kneel + dt);
    if (kneel === braceTime && (moving || riseRequested)) {
      rising = true;
      protectedUntil = Math.max(protectedUntil, elapsed + 0.75);
    }
  } else {
    kneel = Math.max(0, kneel - dt * 1.35);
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
    strike(e, player, true);
    chain = 0;
    points = Math.max(0, points - (e.dead ? 500 : 125));
    target = null;
    return;
  }
  if (e.bolt) {
    e.m.visible = false;
    e.broken = true;
    target = null;
    hit = 0.16;
    scatter(point, 19);
    burst(x, y, 33);
    feedback.impact("snap", 0.72);
    feedback.impact("clank", 0.54, 1.23);
    points += 150;
    return;
  }
  if (second && story.linked) useBroadcast();
  if (e.type === 4 && !e.open) {
    scatter(point, 4);
    feedback.impact("ping", 0.21, 0.71);
    sound(1950, 430, 0.13, 0.08, "square");
    return;
  }
  e.wind = 0;
  e.line = null;
  e.pursuit = 0;
  e.victim = null;
  e.aggro = 3;
  e.hp--;
  if (second) damageFX.hit(e, feedback);
  e.stun = Math.max(e.stun || 0, 0.13);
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
    if (e.type === 4 || e.type === 2) lastWreck = e;
    if (!second) dyn.remove(e.m);
    let list = enemies;
    list.splice(list.indexOf(e), 1);
    target = null;
    sound(143, 22, 0.56, 0.51);
    sound(1950, 0, 0.59, 0.47, "noise");
    sound(550 + chain * 80, 1330, 0.25, 0.12, "sine", 0.05);
  }
}
function move(v, dest, speed, dt, r) {
  const remaining = Math.hypot(dest.x - v.x, dest.z - v.z);
  if (!remaining) return;
  speed = Math.min(speed, remaining / dt);
  let a = Math.atan2(dest.z - v.z, dest.x - v.x);
  let x = v.x + Math.cos(a) * speed * dt,
    z = v.z + Math.sin(a) * speed * dt;
  if (!world.blocked(x, v.z, r)) v.x = x;
  if (!world.blocked(v.x, z, r)) v.z = z;
}
// Resolve crowding on the floor plane only. A second pass helps a group
// round the same corner without stacking at the front of the queue.
function spaceRobots(dt) {
  function nudge(v, x, z) {
    if (!world.blocked(v.x + x, v.z, robotRadius)) v.x += x;
    if (!world.blocked(v.x, v.z + z, robotRadius)) v.z += z;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i].m;
      for (let j = 0; j < i; j++) {
        const b = enemies[j].m;
        const dx = a.position.x - b.position.x,
          dz = a.position.z - b.position.z;
        const distance = Math.hypot(dx, dz);
        const overlap = 0.42 * (a.scale.x + b.scale.x) - distance;
        if (overlap <= 0) continue;
        const shift = Math.min(overlap / 2, dt * 3.2);
        const x = distance ? (dx * shift) / distance : shift,
          z = distance ? (dz * shift) / distance : 0;
        nudge(a.position, x, z);
        nudge(b.position, -x, -z);
      }
      const ax = a.position.x - player.x,
        az = a.position.z - player.z;
      const gap = Math.hypot(ax, az);
      const space = 0.32 + 0.43 * a.scale.x;
      if (gap < space) {
        const push = Math.min(space - gap, dt * 4);
        nudge(
          a.position,
          gap ? (ax * push) / gap : push,
          gap ? (az * push) / gap : 0,
        );
      }
    }
  }
}
function chase(v, r) {
  if (world.clear(v, player, r)) return player;
  let node = world.closest(v, r);
  return node.next && world.clear(v, node.next, r) ? node.next : node;
}
function vulnerable(a) {
  if (a.safe || a.dead || !a.m.visible || a.m.position.distanceTo(player) > 32)
    return false;
  if (a.ambient) return !a.chef;
  if (second) return a.follow || a.id < 4;
  return (
    a.follow ||
    a.id === 3 ||
    (a.id === 2 && goal === 1) ||
    (a.id === 5 && goal >= 1) ||
    (a.id >= 10 && goal >= 4)
  );
}
function strike(a, source, friendly = false) {
  if (a.dead || (!friendly && (a.immune > 0 || !vulnerable(a)))) return;
  cry(a);
  a.health = Math.max(0, a.health - (friendly ? 2 : second ? 3 : 1));
  wounds.impact(a.m, source, !a.health);
  a.injury = 0.68;
  a.immune = 2.1;
  sound(112, 28, 0.42, 0.23);
  sound(980, 0, 0.16, 0.09, "noise");
  if (
    friendly &&
    !(voice === actionVoice && speaking() && voice.currentTime >= 84)
  )
    transmit(actionVoice, 84, 86.92);
  if (!a.health) {
    a.dead = 0.01;
    a.evacuating = a.follow = false;
    if (a.safe) {
      a.safe = false;
      rescued--;
    }
    a.tracked = null;
    if (a.ambient) bystandersLost++;
    else casualties++;
    if (
      second &&
      ((a === people[4] && voice === nasser) ||
        (a === people[0] &&
          voice === hamad &&
          !message.classList.contains("recording")))
    ) {
      voice.pause();
      message.hidden = true;
    }
    if (!friendly) reportLoss();
  }
  if (friendly || a.dead)
    labels.push({
      x: w / 2,
      y: h * 0.39,
      text: a.dead
        ? (second && !a.ambient ? names[a.id].toUpperCase() : "CIVILIAN") +
          " DOWN"
        : "CHECK FIRE  •  CIVILIAN HIT",
      life: 1.5,
    });
}

// A civilian must actually cross the sight line. Never use the robots' wide
// aim assist on a bystander, or let a target behind cover absorb the shot.
function inSights(enemy) {
  let best = enemy?.p?.d ?? 45,
    found = enemy;
  for (const a of civilians) {
    if (a.dead || !a.m.visible) continue;
    const v = a.m.position;
    if (v.distanceToSquared(player) > 45 * 45) continue;
    const bed = a.m.userData.patient;
    const point = v.clone();
    point.y = bed ? 1.46 : a.chef ? 1.99 : 1.19;
    if (bed) point.z -= 0.44;
    const d = point.distanceTo(cam.position);
    if (
      d > best ||
      point.clone().applyMatrix4(cam.matrixWorldInverse).z > -0.05
    )
      continue;
    const { x, y } = project(point);
    // The controls have no vertical aim. Allow for actor height at
    // mid-range, but require the reticle on the model at long distance.
    const radius = bed ? 0.36 : a.chef ? 0.24 : 0.26;
    if (
      Math.abs(x - w / 2) > (h * radius) / d ||
      Math.abs(y - h / 2) > (h * (bed ? 0.225 : a.chef ? 0.51 : 0.78)) / d
    )
      continue;
    const edge = point.clone();
    if (bed) {
      // Stop at the visible edge of the mattress, which has a floor collider.
      const dx = player.x - point.x,
        dz = player.z - point.z;
      const k = Math.min(
        0.98,
        1.13 / Math.abs(dx),
        (dz > 0 ? 2.47 : 1.59) / Math.abs(dz),
      );
      edge.x += k * dx;
      edge.z += k * dz;
    }
    // A third-person camera may be behind another runner. Only a person
    // ahead of the muzzle can be in the player's line of fire.
    if (
      (v.x - player.x) * Math.sin(yaw) + (v.z - player.z) * Math.cos(yaw) >
      -0.32
    )
      continue;
    if (!world.clear(player, edge) || !world.clear(cam.position, edge))
      continue;
    a.p = { x, y, d, point };
    best = d;
    found = a;
  }
  return found;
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
  evacuees?.step(dt, player, enemies);
  let p = player,
    best = Infinity,
    next = null;
  function lock(e, height) {
    e.p = aimAt(e.m.position, height);
    if (!e.p) return;
    if (second && goal === 0 && e.p.d > 25) return;
    let { x, y, d } = e.p,
      dist = Math.hypot(x - w / 2, (y - h / 2) * 0.54);
    if (e.victim && e.wind && dist < h * 0.16) dist = -101;
    else dist *= target === e ? 0.42 : e.victim ? 0.65 : 1;
    if (dist < best) {
      next = e;
      best = dist;
    }
  }
  for (let a of people) {
    // The patient stays in bed once the monitor is back online.
    if (a.m.userData.patient) {
      if (!a.dead) pose(a.m, t, 0);
      a.injury = Math.max(0, a.injury - dt);
      a.m.getObjectByName("patient-head").rotation.y = a.dead
        ? 0.62
        : 0.4 * Math.sin((a.injury / 0.68) * Math.PI);
      continue;
    }
    if (second && a.safe && a.evacuating) {
      const v = a.m.position;
      const x = v.x,
        z = v.z,
        dest = a.exitRoute[a.exitIndex];
      if (!dest) {
        a.m.visible = a.evacuating = false;
        continue;
      }
      move(v, dest, 5.82, dt, 0.31);
      facing(a.m, Math.atan2(dest.x - v.x, dest.z - v.z), dt);
      animateSurvivor(a, x, z, dt);
      if (Math.hypot(dest.x - v.x, dest.z - v.z) < 0.46) a.exitIndex++;
      if (
        a.exitIndex === a.exitRoute.length ||
        Math.hypot(v.x - player.x, v.z - player.z) > 46
      ) {
        a.evacuating = false;
        a.m.visible = false;
      }
      continue;
    }
    if (a.safe || !a.m.visible) continue;
    let v = a.m.position;
    if (a.dead) {
      if (a.dead < 1.5) {
        a.dead += dt;
        a.m.rotation.x = T.MathUtils.damp(a.m.rotation.x, 0, 16, dt);
        pose(a.m, a.phase, 0, 0, 0, 0, t, 0, a.dead);
      }
      continue;
    }
    a.injury = Math.max(0, a.injury - dt);
    a.immune = Math.max(0, a.immune - dt);
    a.m.rotation.x = -0.47 * Math.sin((a.injury / 0.68) * Math.PI);
    let d = v.distanceTo(p);
    const startX = v.x,
      startZ = v.z;
    if (second && !a.follow) {
      const safeSide = a.id < 2 ? -1 : 1;
      if (a.id < 4) {
        const threat = enemies.find((e) => e.victim === a);
        const pursuer = threat?.m.position;
        const dest = {
          x: safeSide * 4.16,
          z: goal === 0 ? -57 + a.id * 2 : -33 - a.id * 2,
        };
        if (pursuer && pursuer.distanceToSquared(v) < 49) {
          const dx = v.x - pursuer.x,
            dz = v.z - pursuer.z,
            r = Math.max(0.1, Math.hypot(dx, dz));
          for (const angle of [0, 1.24, -1.24]) {
            const x =
              v.x + (3 * (dx * Math.cos(angle) - dz * Math.sin(angle))) / r;
            const z =
              v.z + (3 * (dz * Math.cos(angle) + dx * Math.sin(angle))) / r;
            if (world.clear(v, { x, z }, 0.44)) {
              dest.x = x;
              dest.z = z;
              break;
            }
          }
        }
        if (pursuer || v.z < dest.z - 0.62) {
          const to = world.clear(v, dest, 0.48)
            ? dest
            : world.directions(v, dest)[1];
          move(v, to, threat?.wind ? 1.42 : threat ? 4.69 : 3.23, dt, 0.38);
          facing(a.m, Math.atan2(to.x - v.x, to.z - v.z), dt);
          animateSurvivor(a, startX, startZ, dt);
          if (threat) a.m.getObjectByName("neck").rotation.y = 1.08 * safeSide;
          continue;
        }
        facing(a.m, Math.atan2(p.x - v.x, p.z - v.z), dt);
      }
      takeCover(a.m, t + a.phase, a.id);
      continue;
    }
    if (a.evacuating) {
      // The medic runs down the open centre lane, independently of the player.
      const dest = { x: 0, z: 0 };
      move(v, dest, 6.5, dt, 0.42);
      facing(a.m, Math.atan2(-v.x, -v.z), dt);
      animateSurvivor(a, startX, startZ, dt);
      if (v.z < 1.5) for (const i of [0, 2, 3]) save(i);
      continue;
    }
    if (!second && a.id >= 6 && a.id < 10 && !a.follow) {
      waitingFamily(a.m, a.id - 6, t);
      continue;
    }
    if (a.follow) {
      const focus = aimAt(v, 2.15);
      a.tracked = focus;

      // First clear the sliding doors. The main navigation graph deliberately
      // stays outside the locked room.
      if (a.exiting) {
        const exit = {
          x: -20 + (a.id % 2 ? 0.6 : -0.6),
          z: v.z < -6 ? -5.95 : -3.5,
        };
        if (world.loungeOpen()) move(v, exit, 4.2, dt, 0.34);
        facing(a.m, Math.atan2(exit.x - v.x, exit.z - v.z), dt);
        animateSurvivor(a, startX, startZ, dt);
        if (v.z > -4.1) a.exiting = false;
        continue;
      }
      let dest = chase(v, 0.42);
      const pursuer = second && enemies.find((e) => e.victim === a);
      if (pursuer) {
        const u = pursuer.m.position;
        const gap = Math.hypot(u.x - v.x, u.z - v.z);
        const side = a.id % 2 ? 1 : -1;
        if (
          gap < 5 &&
          (u.x - v.x) * (dest.x - v.x) + (u.z - v.z) * (dest.z - v.z) > 0
        ) {
          for (const j of [side, -side]) {
            const evade = {
              x: v.x + (u.z - v.z) * j,
              z: v.z - (u.x - v.x) * j,
            };
            if (world.clear(v, evade, 0.43)) {
              dest = evade;
              break;
            }
          }
        }
      }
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
    if (a.id === 0 || a.id === 1) {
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
  }
  for (let e of enemies) {
    const v = e.m.position,
      d = Math.hypot(p.x - v.x, p.z - v.z);
    if (e.type === 4) {
      ram(e, dt, p, world, ramHit, feedback, (x, z) => {
        shake = 1;
        scatter(new V(x, 1.5, z), 44);
      });
      lock(e, 2.34);
      continue;
    }
    const hound = e.type === 3;
    if (hound && !e.victim && vault(e, p, world, dt)) {
      runHound(e);
      lock(e, 0.88);
      continue;
    }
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
      if (e.aggro <= 0 && d > 3 && (e.type === 1 || hound))
        for (const a of civilians) {
          if (
            !vulnerable(a) ||
            a.immune > 0 ||
            enemies.some((o) => o.victim === a)
          )
            continue;
          const separation = a.m.position.distanceTo(v);
          if (a.ambient && separation > 5.4) continue;
          const range = separation + (a.ambient ? 1.7 : 0);
          if (range < best && world.clear(v, a.m.position, robotRadius)) {
            best = range;
            e.victim = a;
          }
        }
    }
    const victim = e.victim,
      focus = victim ? victim.m.position : p;
    const range = Math.hypot(focus.x - v.x, focus.z - v.z);
    const dest = victim ? focus : chase(v, robotRadius);
    const reach = hound ? (victim ? 2.68 : 5.3) : e.type === 2 ? 3.2 : 2.45;
    const oldX = v.x,
      oldZ = v.z;
    const boss = e.type === 2;
    const audioLevel = Math.max(0, 1 - d / 22) * (speaking() ? 0.48 : 1);
    const pitch = hound ? 1.46 : boss ? 0.72 : 1 + Math.sin(e.phase) * 0.083;
    // Only one pursuer can sprint at once. Turning a corner or landing a
    // hit breaks the sprint. Keep the slower civilian attack unchanged.
    e.pursuit = Math.max(0, e.pursuit - dt);
    if (dest !== p || e.stun || e.wind) e.pursuit = 0;
    if (
      !boss &&
      !e.stun &&
      !e.wind &&
      dest === p &&
      elapsed >= nextPursuit &&
      d > 2.6 &&
      d < 14 &&
      (p.x - v.x) * velocity.x + (p.z - v.z) * velocity.z > 5 * d
    ) {
      e.pursuit = 1.65;
      nextPursuit = elapsed + 3.85;
      feedback.servo("drive", 0.57 * audioLevel, pitch * 1.38);
    }
    if (!e.wind && range > reach - 0.55 && e.stun < 0.1) {
      const speed = hound
        ? 8.5
        : e.pursuit
          ? 10.85
          : boss
            ? 3.25
            : victim
              ? second
                ? 6.65
                : 4.15
              : 4.9 + goal * 0.21;
      move(v, dest, speed, dt, robotRadius);
    }
    const aim = e.line ?? dest;
    facing(e.m, Math.atan2(aim.x - v.x, aim.z - v.z), dt);
    if (
      e.wind ||
      (range < reach && e.cd <= 0 && !e.stun && world.clear(v, focus))
    ) {
      if (!e.wind) {
        if (victim?.health === 3) cry(victim);
        feedback.servo("strike", 0.67 * audioLevel, pitch);
        e.pursuit = 0;
      }
      if (hound && e.wind === 0) feedback.exit("claws", 0.17 * audioLevel);
      e.wind += dt / (hound ? 0.65 : victim ? 0.86 : boss ? 0.58 : 0.46);
      if (victim) {
        if (range > 1.12 && (second || e.wind > 0.8))
          move(v, focus, second ? 7.1 : 5, dt, robotRadius);
      } else {
        // Track during the windup. Once the arms swing, a sidestep can dodge.
        if (e.wind >= 0.5 && !e.line) {
          const angle = Math.atan2(focus.x - v.x, focus.z - v.z);
          const dx = Math.sin(angle),
            dz = Math.cos(angle);
          e.line = { x: v.x + 6 * dx, z: v.z + 6 * dz, dx, dz };
        }
        if (range > 1.35 && world.clear(v, focus, 0.48))
          move(
            v,
            e.line ?? focus,
            e.line ? (boss ? 8 : 10.8) : 4.65,
            dt,
            robotRadius,
          );
      }
      if (e.wind >= 1) {
        const dx = focus.x - v.x,
          dz = focus.z - v.z;
        const lateral = e.line ? Math.abs(dx * e.line.dz - dz * e.line.dx) : 0;
        if (
          lateral < (boss ? 1.66 : 1.03) &&
          Math.hypot(dx, dz) < (hound ? 2.2 : reach + 0.48) &&
          world.clear(v, focus)
        ) {
          if (victim) strike(victim, v);
          else damage(boss ? 26 : 14);
        }
        e.wind = 0;
        e.line = null;
        e.victim = null;
        e.cd = 0.73;
        e.stun = 0.18;
      }
    }
    const travel = Math.hypot(v.x - oldX, v.z - oldZ);
    const prev = e.gait;
    e.gait += travel * (boss ? 1.09 : 2.48);
    if (Math.floor(prev / Math.PI) !== Math.floor(e.gait / Math.PI))
      // Keep the contact audible beneath the short, loud proximity calls.
      feedback.servo(
        "step",
        (voice === field && speaking() ? 0.72 : 0.48) * audioLevel,
        pitch,
      );
    const lift = Math.min(1, e.wind * 1.25);
    e.pace = T.MathUtils.damp(
      e.pace,
      Math.min(1, travel / (dt * 2.5 || 1)),
      12,
      dt,
    );
    if (hound) runHound(e);
    else pose(e.m, e.gait, e.pace, lift, 0, 0, t + e.phase);
    e.m.rotation.x = -Math.min(0.36, e.stun) * 0.7;
    if (victim?.dead && next === victim) {
      next = null;
      best = Infinity;
    }
    lock(
      e,
      hound
        ? Math.max(1.04, third ? 0 : 1.68 - d * 0.41)
        : e.type === 2
          ? Math.min(2.65, 1.86 + d * 0.21)
          : 1.6,
    );
  }
  if (second) damageFX.step(enemies, dt, scatter);
  wounds.update(dt);
  spaceRobots(dt);
  if (second && goal === 5) {
    // A pin needs deliberate aim. Keep the usual civilian obstruction test
    // and let nearby attackers take priority in a crowded sight line.
    for (const bolt of world.bolts) {
      const p = (bolt.p = bolt.broken ? null : aimAt(bolt.m.position, 0));
      if (!p || p.d > 23) continue;
      const error = Math.abs(p.x - w / 2);
      if (error < h * 0.103 && error < best) {
        best = error;
        next = bolt;
      }
    }
  }
  target = inSights(next);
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
let incident = null,
  incidentTime = 0;
function startIncident() {
  incidentTime = 0;
  panting?.stop();
  keys.clear();
  stopCharge();
  familyCry?.stop();
  voice?.pause();
  for (const clip of effects) clip.pause();
  $("hud").hidden = true;
  zone.visible = dyn.visible = hero.visible = gun.visible = false;
  muzzle.intensity = 0;
  cam.fov = 49;
  cam.updateProjectionMatrix();
  incident = second
    ? missed({ goal, cam, world, scene, feedback, people, player, hero, sound })
    : incidentDirector({
        goal,
        scene,
        world,
        cam,
        people,
        feedback,
        sound,
      });
  incident.frame(0);
  g.clearRect(0, 0, w, h);
}
function combat(dt, activeSeconds = dt) {
  if (introTime !== null) {
    hero.visible = gun.visible = false;
    const before = introTime;
    introTime += activeSeconds;
    const cue = (i) => before < openingTimes[i] && introTime >= openingTimes[i];
    if (cue(1)) {
      feedback.exit("glitch", 0.35);
      transmit(actionVoice, 19.1, 23.17);
    }
    if (cue(2)) playStory("booth");
    if (cue(3)) {
      feedback.impact("overload", 0.44);
      playStory("apron");
    }
    openingShot({
      world,
      cam,
      dt,
      time: introTime,
      enemies,
      people,
      g,
      w,
      h,
      lines: [
        dialogue.coffee[2],
        exit.radioLines[1],
        dialogue.booth[2],
        dialogue.apron[2],
      ],
    });
    if (introTime >= openingTimes[4]) finishIntro();
    return;
  }
  if (cutaway) {
    hero.visible = gun.visible = false;
    if (second) damageFX.step([], dt, scatter);
    if (cutaway.frame(activeSeconds, g, w, h)) {
      g.clearRect(0, 0, w, h);
      if (cutaway.stage === 7) finishMission();
      else {
        $("hud").hidden = false;
        wave();
      }
      cutaway = null;
    }
    return;
  }
  if (incident) {
    world.sail?.(dt);
    incidentTime += activeSeconds;
    incident.frame(incidentTime);
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#02050d";
    g.fillRect(0, 0, w, h * 0.072);
    g.fillRect(0, h * 0.928, w, h * 0.072);
    if (incidentTime > 2.23 && $("failureCaption").hidden) {
      sound(1650, 0, 0.16, 0.11, "noise");
      sound(1120, 1020, 0.09, 0.075);
      $("failureCaption").hidden = false;
      $("failureCaption").textContent = second
        ? incident.caption
        : risks[goal].lines[3];
    }
    if (incidentTime >= 5.1) {
      $("failureCaption").hidden = true;
      if (second) {
        if (goal < 2)
          casualties += people.slice(0, 4).filter((a) => !a.dead).length;
        if (goal >= 3 && goal < 7)
          casualties += people
            .slice(4)
            .filter((a) => !a.dead && !a.safe).length;
        result(false, true);
        return;
      }
      if (goal === 0) casualties += 2;
      if (goal === 2 && !people[4].dead) casualties++;
      if (goal === 3)
        casualties += Math.min(
          2,
          people.slice(6, 10).filter((a) => !a.dead).length,
        );
      if (goal === 4)
        casualties += people.slice(6, 10).filter((a) => !a.dead).length;
      if (goal === 5)
        casualties += people
          .slice(10, 12)
          .filter((a) => !a.dead && !a.safe).length;
      if (goal === 7 || goal === 6) {
        casualties += rescued;
        rescued = 0;
      }
      result(false, true);
    }
    return;
  }
  pulse = Math.max(0, pulse - dt);
  if (finished) {
    const before = endingTime;
    endingTime += activeSeconds;
    if (second) {
      ending({
        time: endingTime,
        prev: before,
        casualties: casualties + bystandersLost,
        world,
        cam,
        hero,
        renderer,
        feedback,
        play: (a, b) => transmit(exitVoice, a, b),
        playStory,
        people,
        story,
        g,
        w,
        h,
        dt,
      });
      if (endingTime >= (story.linked ? 18.8 : 20.8)) result(true);
      return;
    }
    const lostFamily = people.slice(6, 10).some((a) => a.dead);
    world.update(tasks.length, dt, 0, Math.min(5, endingTime));
    if (before < closingStart && endingTime >= closingStart)
      transmit(medicThanks, 15.43, lostFamily ? 18 : 22.71);
    if (lostFamily && before < 8.6 && endingTime >= 8.6)
      transmit(medicThanks, 21.75, 22.71);
    if (before < 9.8 && endingTime >= 9.8) {
      transmit(dispatch, 143.46, 149.82);
      sound(990, 1220, 0.086, 0.14);
      sound(1560, 1220, 0.082, 0.12, "sine", 0.12);
    }
    if (endingTime >= closingLength) {
      result(true);
      return;
    }
    dyn.visible = true;
    if (!before) for (const item of dyn.children) item.visible = false;
    // Use a surviving member of the medical team for the closing salute.
    const medic = (
      people.find((a) => !a.dead && [0, 2, 3, 5].includes(a.id)) || people[0]
    ).m;
    victoryFrame({
      g,
      cam,
      hero,
      medic,
      time: endingTime,
      rescued,
      lostFamily,
    });
    world.sky.position.copy(cam.position);
    return;
  }
  world.update(goal, dt, interact, second ? player : 0, false, damage, enemies);
  if (down) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(160,9,10," + Math.min(0.42, down * 0.2) + ")";
    g.fillRect(0, 0, w, h);
    muzzle.intensity = 0;
    flash.visible = false;
    if (down < 1.25 && down + dt >= 1.25) {
      sound(125, 35, 0.38, 0.26);
      sound(530, 0, 0.3, 0.18, "noise");
    }
    down += dt;
    gun.visible = false;
    pose(hero, walk, 0, 0, 0, 0, t, 0, down);
    footShadows();
    if (hero.visible) {
      cam.position.y = T.MathUtils.damp(
        cam.position.y,
        0.92 + boom * 0.23,
        4,
        dt,
      );
      cam.rotation.x = T.MathUtils.damp(cam.rotation.x, -0.31, 6, dt);
    } else {
      cam.position.y = Math.min(
        cam.position.y,
        1.76 - 1.52 * T.MathUtils.smoothstep(down, 0, 1.3),
      );
      cam.rotation.z = 1.16 * T.MathUtils.smoothstep(down, 0.65, 1.45);
    }
    if (down > 2.55) {
      if (second || goal === 5 || goal === 6) startIncident();
      else result(false);
    }

    return;
  }
  updateClock(activeSeconds);
  if (mode !== "play" || incident) return;
  if (
    second &&
    story.queue.length &&
    !speaking() &&
    message.hidden &&
    elapsed >= messageUntil + 0.28 &&
    reachDeadline - elapsed > 15
  )
    nextExchange();
  delay -= dt;

  hit -= dt;
  hurt -= dt;
  recoil = Math.max(0, recoil - dt * 10);
  shake = Math.max(0, shake - dt * 3);
  if (second && goal === 2) shake = Math.max(shake, world.shake());
  let dz = keys.has("ArrowUp") - keys.has("ArrowDown");
  const rotate = keys.has("ArrowLeft") - keys.has("ArrowRight");
  const flight = thrown && fly(dt);
  if (!flight) recover(dt, dz || rotate);
  if (kneel || flight) dz = 0;
  turn += ((kneel || flight ? 0 : rotate) - turn) * (1 - Math.exp(-dt * 19));
  yaw += turn * dt * 2.25;
  const p = player,
    sn = Math.sin(yaw),
    cs = Math.cos(yaw);
  const speed = 8.8;
  const damping = dz ? 13 : 22;
  velocity.x = T.MathUtils.damp(velocity.x, -dz * sn * speed, damping, dt);
  velocity.z = T.MathUtils.damp(velocity.z, -dz * cs * speed, damping, dt);
  const oldX = p.x,
    oldZ = p.z;
  if (!world.blocked(p.x + velocity.x * dt, p.z)) p.x += velocity.x * dt;
  else velocity.x = 0;
  if (!world.blocked(p.x, p.z + velocity.z * dt)) p.z += velocity.z * dt;
  else velocity.z = 0;
  // Let a first-time player stop beside the ambulance without timing the key release.
  if (
    !second &&
    goal === 0 &&
    !arrived &&
    Math.hypot(p.x, p.z - 38) < zoneRadius * 0.65 &&
    world.clear(p, world.sites[0])
  ) {
    arrived = true;
    keys.delete("ArrowUp");
    keys.delete("ArrowDown");
    velocity.set(0, 0, 0);
    sound(720, 980, 0.14, 0.13);
  }
  const step = Math.hypot(p.x - oldX, p.z - oldZ);
  const motion = clamp(step / Math.max(0.001, dt * 8.8), 0, 1);
  stride = T.MathUtils.damp(stride, motion, 17, dt);
  drive = T.MathUtils.damp(
    drive,
    clamp(
      (-(p.x - oldX) * sn - (p.z - oldZ) * cs) / Math.max(0.001, dt * 8.8),
      -1,
      1,
    ),
    10,
    dt,
  );
  const previous = walk;
  const pivot = Math.abs(turn) * (1 - stride);
  walk += step * 1.49 * (drive < 0 ? -1 : 1) + pivot * dt * 8.4;
  if (
    Math.floor(previous / Math.PI) !== Math.floor(walk / Math.PI) &&
    step > 0 &&
    stride > 0.12
  ) {
    characterSound(true);
  }
  const strafe = (velocity.x * cs - velocity.z * sn) / 8.8;
  const brace = flight?.brace ?? kneel;
  const lowered = T.MathUtils.smoothstep(brace, 0, braceTime);
  p.y =
    1.76 +
    (flight?.arc || 0) * 1.68 -
    0.98 * lowered +
    0.026 * stride * Math.sin(walk * 2) +
    0.009 * Math.sin(t * 2.35) +
    shake * (rand() - 0.5) * 0.17;
  // First-person aim has no manual pitch. Follow low attackers as they close.
  let dip = 0;
  if (second && !third)
    for (const e of enemies) {
      if (e.type !== 3) continue;
      const dx = e.m.position.x - p.x,
        dz = e.m.position.z - p.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 5 && -dx * sn - dz * cs > 0.57 * distance)
        dip = Math.max(
          dip,
          0.42 * (1 - T.MathUtils.smoothstep(distance, 0.82, 4.3)),
        );
    }
  houndPitch = T.MathUtils.damp(houndPitch, dip, 12, dt);
  const wantedFov = 60 + stride * 4 - recoil * 1.1;
  cam.fov = T.MathUtils.damp(cam.fov, wantedFov, 9, dt);
  cam.updateProjectionMatrix();
  cam.rotation.set(
    -houndPitch +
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
  gun.visible = !hero.visible && !kneel && !flight;
  if (flight) {
    cam.rotation.z += (flight.side * 0.42 + 0.13) * flight.arc;
    cam.rotation.x += flight.arc * (hero.visible ? -0.1 : 0.48);
  }
  cam.rotation.x -= 0.16 * lowered;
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
    cam.position.y += dist * (0.26 + 0.15 * lowered);
    cam.rotation.x -= 0.213;
  }
  hero.position.set(p.x, 0, p.z);
  facing(hero, yaw + Math.PI - strafe * 0.52, dt);
  pose(
    hero,
    walk,
    stride + pivot * 0.51,
    recoil,
    strafe - turn * pivot * 0.36,
    turn,
    t,
    drive,
    brace,
  );
  if (flight) {
    const { arc, side } = flight;
    hero.position.y = arc * 1.68;
    const chest = hero.getObjectByName("upper");
    chest.rotation.x -= arc * 0.79;
    chest.rotation.z += arc * side * 0.61;
    for (const j of [-1, 1]) {
      hero.getObjectByName("arm" + j).rotation.z += arc * j * 1.12;
      hero.getObjectByName("leg" + j).rotation.x -= arc * (0.84 + 0.38 * j);
      hero.getObjectByName("knee" + j).rotation.x += arc * 0.86;
    }
  }
  cam.updateMatrixWorld();
  world.sky.position.copy(p);
  world.route(p);
  advance(dt);
  machineMix(dt);
  const loungeDistance = Math.hypot(player.x + 20, player.z + 5);
  if (
    !second &&
    goal <= 3 &&
    !muted &&
    elapsed >= nextCry &&
    loungeDistance < 13
  ) {
    familyCry = feedback.play(
      "family",
      (0.08 + 0.28 * (1 - loungeDistance / 13)) * (speaking() ? 0.45 : 1),
      0.94,
    );
    nextCry = elapsed + 8;
  }
  footShadows();
  const previousGoal = goal;
  if (!down) mission(dt);
  if (second && goal !== previousGoal) {
    zone.visible = false;
    objectiveTip = "FOLLOW THE GOLD ROUTE";
  }
  if (finished || incident || cutaway) return;
  if (interact > 0 && charging && (second || goal === 1)) {
    insertCamera(cam, second, goal, interact / tasks[goal][3]);
    gun.visible = hero.visible = false;
    target = null;
  }
  warnOfRobots();
  let aim = target?.p || { x: w / 2, y: h / 2 };
  const firing = keys.has("Space") && !(zone.visible && closeEnough);
  if (firing && delay <= 0 && !down && !kneel && !thrown && !flight) shoot();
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
  if (second && story.pulseUntil > elapsed) {
    const age = Math.max(0, 4 - (story.pulseUntil - elapsed));
    if (age < 0.6) {
      g.strokeStyle = "rgba(91,255,235," + (1 - age / 0.6) * 0.7 + ")";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(w / 2, h / 2, w * age, 0, Math.PI * 2);
      g.stroke();
    }
  }
  radar();
  indicators();
  if (second && goal === 5 && !closeEnough) {
    for (const bolt of world.bolts) {
      if (bolt.broken || !bolt.p || bolt.p.d > 23) continue;
      const { x, y, d } = bolt.p;
      g.save();
      g.lineWidth = 2;
      g.strokeStyle = target === bolt ? "#a4ffd0" : "#ff6043";
      g.beginPath();
      g.arc(x, y, 8 + (h * 0.37) / d, 0, 2 * Math.PI);
      g.stroke();
      g.restore();
    }
  }
  for (const a of people) {
    if (!vulnerable(a)) continue;
    if (!a.injury && !enemies.some((e) => e.victim === a)) {
      if (second && a.id === 0 && goal < 2) {
        const marker = aimAt(a.m.position, 2.26);
        if (marker) {
          g.save();
          g.font = "bold 13px monospace";
          g.textAlign = "center";
          g.fillStyle = "#062221eb";
          g.fillRect(marker.x - 33, marker.y - 17, 66, 21);
          g.fillStyle = "#80ffce";
          g.fillText("HAMAD", marker.x, marker.y - 2);
          g.restore();
        }
      }
      continue;
    }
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
    const alert = a.injury ? "WOUNDED" : "! PROTECT";
    g.fillText(
      second ? alert + " " + names[a.id].toUpperCase() : alert,
      x,
      y - 5,
      131,
    );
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
      g.fillText(
        second ? names[a.id].toUpperCase() : a.id === 0 ? "+ MEDIC" : "ESCORT",
        a.tracked.x,
        a.tracked.y,
      );
      g.restore();
    }

  const task = tasks[goal];
  const site = world.sites[goal];
  let marker = aimAt(new V(site.x, 0, site.z), 2.35);
  if (!second && goal === 0 && !closeEnough) {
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
  } else if (
    marker &&
    (second ? zone.visible : goal !== 6 && goal !== 0) &&
    marker.d > 3.5
  ) {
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
  if (pulse > 0 && !charging) {
    g.save();
    g.globalAlpha = Math.min(1, pulse * 2);
    if (pulse > 1.32) {
      g.fillStyle = "rgba(70,255,152," + (pulse - 1.32) * 0.65 + ")";
      g.fillRect(0, 0, w, h);
    }
    g.fillStyle = "#082b25e8";
    g.fillRect(w * 0.23, h * 0.256, w * 0.54, h * 0.104);
    g.font = "italic 800 " + Math.round(h * 0.048) + 'px "Barlow Condensed"';
    g.fillStyle = "#8affbf";
    g.fillText(stageMessage, w / 2, h * 0.323);
    g.restore();
  }
  const reach = Math.ceil(reachDeadline - elapsed);
  const urgency = reach <= 5 ? "critical" : reach <= 10 ? "urgent" : "";
  display(
    "task",
    "<strong>OBJECTIVE 0" +
      (goal + 1) +
      " / 0" +
      tasks.length +
      "</strong>" +
      (!second && goal === 0
        ? closeEnough
          ? "Hold Space to open the doors"
          : "Approach the marked ambulance"
        : task[0]) +
      (Number.isFinite(reach)
        ? '<span id="reach" role="timer" class="' +
          urgency +
          '">' +
          (second
            ? [
                "PROTECT  ",
                "IGNITION  ",
                "CROSS  ",
                "OVERRIDE  ",
                "RESTORE  ",
                "UNLOCK  ",
                "ESCORT  ",
              ][goal]
            : "REACH CIRCLE  ") +
          clockText(reach) +
          "</span>"
        : "") +
      (!second && goal === 5 && interact > 0
        ? '<progress value="' + interact + '" max="' + task[3] + '"></progress>'
        : ""),
  );
  const tip = thrown
    ? "IMPACT   •   RECOVERING"
    : kneel
      ? rising
        ? "GETTING UP"
        : "↑  MOVE TO GET UP"
      : !second && goal !== 0 && elapsed < 4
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
      " / " +
      people.length +
      " SAFE" +
      (casualties + bystandersLost
        ? "<br>" + (casualties + bystandersLost) + " LOST"
        : ""),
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
if (new URLSearchParams(location.search).get("mission") === "last-exit")
  selectMission(true);
else switchMode("intro");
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
    display(
      "subtitles",
      second ? exitCaption() : briefCaption(briefing.currentTime),
    );
    previewDefenders();
  } else if (mode === "intro") {
    renderOpening(renderer, w / h, blockedAudio ? 0 : intro.currentTime);
    return;
  } else if (mode === "play") combat(dt, activeSeconds);
  renderer.render(scene, cam);
}
requestAnimationFrame(loop);

function radar() {
  const p = player,
    focus =
      second && (goal === 0 || goal === 7)
        ? enemies.reduce(
            (best, e) =>
              !best || p.distanceTo(e.m.position) < p.distanceTo(best)
                ? e.m.position
                : best,
            null,
          )
        : null,
    site = focus || world.sites[goal],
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
  if (second) {
    g.beginPath();
    g.rect(-size / 2, -size / 2, size, size);
    g.clip();
    g.scale(size / 112, size / 112);
    g.translate(-p.x, -p.z);
    exit.drawMap(g);
  } else g.scale(size / 134, size / 134);
  g.fillStyle = "#586983";
  for (let b of world.walls)
    if (!b.open) {
      g.save();
      g.translate(b.x, b.z);
      g.rotate(-(b.angle || 0));
      g.fillRect(-b.w / 2, -b.d / 2, b.w, b.d);
      g.restore();
    }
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
  g.fillText(
    (focus ? "ROBOT" : "OBJ " + name) + " • " + distance + "m",
    cx,
    cy + size / 2 + 20,
  );
  if ((closeEnough && goal !== 6) || (second && goal === 7)) {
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
      let width =
        e.type === 4 ? 120 : e.type === 2 ? 95 : clamp(600 / d, 24, 62);
      const top =
        y -
        clamp((h * (e.type === 2 ? 1.95 : e.type ? 1.35 : 0.78)) / d, 21, 148);
      g.fillStyle = "#120d1fe3";
      g.fillRect(x - width / 2 - 2, top - 2, width + 4, 8);
      g.fillStyle = "#ff4d2c";
      g.fillRect(
        x - width / 2,
        top,
        (width * e.hp) /
          (e.type === 4 ? 34 : e.type === 3 ? 5 : e.type === 2 ? 28 : 6),
        4,
      );
      if (e.type === 4) {
        g.fillStyle = e.open ? "#ffa746" : "white";
        g.fillText(e.open ? "CORE EXPOSED" : "BULLDOZER", x, top - 8);
      }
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

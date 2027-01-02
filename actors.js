import * as T from "three";
import { omar, fitBelt } from "./omar";
import { maha } from "./maha";
import { patient, breathe } from "./care";
import { gun } from "./models.js";
import { robot, poseRobot } from "./robot";
import { civilian } from "./civilians";
export { cast } from "./civilians";

// One fabric surface from the ankle hem to the neckline. Each row specifies
// height, half-width and depth. The front and back hang clear of the hips.
const cut = [
  [0.108, 0.286, 0.216],
  [0.124, 0.286, 0.216],
  [0.151, 0.285, 0.215],
  [0.24, 0.282, 0.214],
  [0.37, 0.278, 0.208],
  [0.53, 0.274, 0.204],
  [0.69, 0.27, 0.198],
  [0.82, 0.266, 0.194],
  [0.96, 0.263, 0.19],
  [1.08, 0.26, 0.187],
  [1.22, 0.259, 0.184],
  [1.34, 0.268, 0.178],
  [1.405, 0.279, 0.16],
  [1.449, 0.261, 0.142],
  [1.485, 0.146, 0.112],
  [1.494, 0.078, 0.079],
];
const sides = 48;
const garments = new WeakMap();
function makeKandura(color) {
  const geo = new T.BufferGeometry(),
    verts = [],
    idx = [];
  for (let i = 0; i < cut.length; i++) {
    const [y, w, d] = cut[i];
    for (let k = 0; k < sides; k++) {
      const a = (k * 2 * Math.PI) / sides;
      const fold =
        1 +
        (0.024 * Math.cos(9 * a + y * 0.6) +
          0.015 * Math.sin(14 * a - y * 0.83)) *
          (1 - T.MathUtils.smoothstep(y, 1.12, 1.48));
      verts.push(Math.sin(a) * w * fold, y - 0.94, Math.cos(a) * d * fold);
      const p = i * sides + k,
        q = i * sides + ((k + 1) % sides);
      if (i) idx.push(p - sides, q - sides, p, p, q - sides, q);
    }
  }
  geo.setIndex(idx);
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: 0.94, side: T.DoubleSide }),
  );
  mesh.name = "kandura";
  return mesh;
}
const pt = new T.Vector3(),
  turned = new T.Vector3();
const ankles = [new T.Vector3(), new T.Vector3()];
function garmentRest(mesh) {
  let rest = garments.get(mesh);
  if (!rest) {
    // A cutscene can clone a defender mid-stride. Start that copy from the
    // original pattern too, so the previous pose doesn't become its rest pose.
    rest = garments.get(mesh.geometry) ?? mesh.geometry.attributes.position;
    garments.set(mesh, rest);
    mesh.geometry = mesh.geometry.clone();
    garments.set(mesh.geometry, rest);
    mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  }
  return rest;
}
function drapeKandura(mesh, upper, twist, run, side, weight, lift, forward, duck) {
  const rest = garmentRest(mesh);
  const geo = mesh.geometry,
    pos = geo.attributes.position;
  mesh.position.y = upper.position.y;
  const [left, right] = ankles;
  const dz = right.z - left.z;
  const dx = right.x - left.x;
  for (let i = 0; i < cut.length; i++) {
    const y = cut[i][0],
      chest = T.MathUtils.smoothstep(y, 0.58, 1.26);
    const lower = 1 - T.MathUtils.smoothstep(y, 0.1, 0.94);
    const hip = Math.sin(Math.PI * T.MathUtils.smoothstep(y, 0.25, 1.39));
    const knee = Math.exp(-((y - 0.49) ** 2) / 0.042);
    for (let k = i * sides; k < (i + 1) * sides; k++) {
      pt.fromBufferAttribute(rest, k);
      turned.copy(pt).applyQuaternion(upper.quaternion);
      turned.x += upper.position.x;
      pt.lerp(turned, chest);
      // Keep the stance side low while the other knee pulls its half of the cloth up.
      const across = pt.x / 0.285;
      const recovery = run * 0.5 - across * weight * 0.5;
      const front = Math.max(0, pt.z / 0.2);
      pt.z +=
        lower *
          (pt.z * (0.21 * run + 0.45 * Math.abs(twist)) +
            across * twist * 0.135 -
            0.067 * recovery) +
        hip * (across * twist * 0.049 + forward * 0.032) +
        knee * front * (recovery * 0.128 + 0.03 * run + duck * 0.4);
      pt.x +=
        upper.position.x * (1 - chest) * (1 - lower) +
        lower * (twist * 0.04 + side * 0.092) +
        hip * weight * 0.024;
      pt.y +=
        lower *
          (0.023 * run +
            0.141 * recovery -
            lift * 0.64 +
            0.034 * across * twist) -
        hip * across * weight * 0.022;
      if (lower > 0) {
        // Wrap the hem around the segment joining both ankles, then blend into the knees.
        const ax = rest.getX(k),
          az = rest.getZ(k);
        const share = T.MathUtils.smoothstep(
          ax * (0.254 + dx) + az * dz,
          -0.072,
          0.072,
        );
        const ankleZ = left.z + share * dz;
        const raised = left.y + share * (right.y - left.y);
        const follow = 1 - T.MathUtils.smoothstep(y, 0.12, 0.76);
        pt.x = T.MathUtils.lerp(pt.x, ax + left.x + share * dx, follow);
        pt.z = T.MathUtils.lerp(pt.z, az + ankleZ * 0.735, follow);
        pt.y = T.MathUtils.lerp(
          pt.y,
          y - 0.94 - lift + 0.079 * run + raised * 0.233,
          follow,
        );
      }
      if (mesh.parent.userData.role === "Omar") fitBelt(pt, upper, y);
      pos.setXYZ(k, pt.x, pt.y, pt.z);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

const templates = new Map();
function human(type) {
  const root = new T.Group(), upper = new T.Group(), neck = new T.Group();
  upper.name = "upper";
  upper.position.y = 0.94;
  neck.name = "neck";
  neck.position.y = 0.57;
  upper.add(neck);
  root.add(upper);
  if (type === "Omar" || type === "Maha") {
    const garment = makeKandura(type === "Omar" ? 0xf7f4eb : 0x151b32);
    root.add(garment);
    const dress = type === "Omar" ? omar : maha;
    dress(root, upper, neck, garment);
    root.userData = { local: true, draped: true, role: type };
    const weapon = gun.clone();
    weapon.name = "weapon";
    // The first-person muzzle flash is attached to the source model.
    for (const child of weapon.children) if (child.isSprite) child.visible = false;
    weapon.rotation.set(0.08, Math.PI, 0);
    weapon.position.set(-0.12, 0.28, 0.47);
    weapon.scale.setScalar(0.24);
    upper.add(weapon);
  } else {
    civilian(type, root, upper, neck, makeKandura);
  }
  return root;
}

export function actor(type) {
  if (!templates.has(type)) {
    const template = type === "bot" ? robot() : type === "patient" ? patient() : human(type);
    templates.set(type, template);
  }
  return templates.get(type).clone();
}

// Pause at hand contact for a recoverable hit. A fatal hit continues through
// the elbows and hips until the torso rests on the ground.
export const braceTime = 0.68;
const { smoothstep, lerp } = T.MathUtils;
function collapse(root, upper, neck, fall, breath) {
  const drop = smoothstep(fall, 0, 0.44);
  const brace = smoothstep(fall, 0.1, braceTime);
  const sink = smoothstep(fall, braceTime, 1.28);
  const settle = smoothstep(fall, 1.08, 1.46);
  const pitch = -0.63 * Math.sin(Math.PI * drop) - 0.12 * drop + 1.44 * sink;
  const hip = lerp(0.89, 0.5, drop) - 0.397 * (1 - Math.cos(1.32 * sink));
  // Keep the ankle just above the floor as the knee folds under the body.
  const shin = Math.acos(
    T.MathUtils.clamp((hip - 0.397 * Math.cos(pitch) - 0.1) / 0.405, -1, 1),
  );
  const breathLift = (1 - sink) * 0.008 * Math.sin(4.5 * breath);
  upper.position.y = hip + 0.05 - 0.044 * sink + breathLift;
  upper.rotation.x = 0.34 * drop + 0.96 * brace + 0.33 * sink - 0.045 * settle;
  upper.rotation.y = -0.15 * sink;
  upper.rotation.z = 0.1 * Math.sin(Math.PI * brace) - 0.055 * sink;
  neck.rotation.set(
    0.3 * drop - 0.45 * brace + 0.11 * sink,
    -1.22 * smoothstep(fall, 0.82, 1.23),
    0.06 * sink,
  );
  for (const j of [-1, 1]) {
    const leg = root.getObjectByName("leg" + j);
    leg.position.y = hip;
    leg.rotation.set(pitch, 0, j * (0.1 * drop + (0.15 + j * 0.08) * sink));
    root.getObjectByName("knee" + j).rotation.x = shin - pitch;
    root
      .getObjectByName("foot" + j)
      .rotation.set(-shin + 0.22 * drop, 0, -leg.rotation.z);

    const arm = root.getObjectByName("arm" + j);
    const elbow = root.getObjectByName("elbow" + j);
    const reach = smoothstep(fall, 0.04 + j * 0.04, 0.55 + j * 0.045);
    const fold = smoothstep(fall, 0.71 + j * 0.04, 1.28 + j * 0.04);
    // Hands reach ahead, then the elbows spread as they take the weight.
    arm.rotation.x = lerp(
      arm.rotation.x,
      -upper.rotation.x + 0.21 - 0.18 * fold,
      reach,
    );
    arm.rotation.z = lerp(
      arm.rotation.z,
      j * (0.16 + (1 + j * 0.09) * fold),
      reach,
    );
    elbow.rotation.x = lerp(elbow.rotation.x, -0.5 - 1.1 * fold, reach);
    elbow.rotation.z *= 1 - reach;
  }
  const cloth = root.getObjectByName("kandura");
  if (cloth) foldClothing(cloth, upper, pitch, shin);
}

// Follow the chest, thigh and shin separately so a long hem can rest on
// the ground behind the knees. Each actor owns its deformed geometry.
function foldClothing(mesh, upper, pitch, shin) {
  const rest = garmentRest(mesh);
  mesh.position.copy(upper.position);
  mesh.rotation.set(0, 0, 0);
  mesh.scale.setScalar(1);
  const pos = mesh.geometry.attributes.position;
  for (let i = 0; i < rest.count; i++) {
    pt.fromBufferAttribute(rest, i);
    if (pt.y >= 0) pt.applyQuaternion(upper.quaternion);
    else {
      const length = -pt.y;
      const thigh = Math.min(0.44, length);
      const calf = length - thigh;
      const bend = lerp(pitch, shin, smoothstep(length, 0.29, 0.58));
      const angle = lerp(upper.rotation.x, bend, smoothstep(length, 0, 0.21));
      pt.y =
        -thigh * Math.cos(pitch) -
        calf * Math.cos(shin) -
        pt.z * Math.sin(angle);
      pt.z =
        -thigh * Math.sin(pitch) -
        calf * Math.sin(shin) +
        pt.z * Math.cos(angle);
    }
    pos.setXYZ(i, pt.x, Math.max(pt.y, 0.036 - mesh.position.y), pt.z);
  }
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
}

// The grip targets move with the receiver, including its tilt and recoil.
// Solve the two triangles in the chest's space, with elbows down and out.
const hand = new T.Vector3(), axis = new T.Vector3(), bendDir = new T.Vector3();
const joint = new T.Vector3(), inverseArm = new T.Quaternion();
function reachGrip(arm, elbow, weapon, j) {
  if (j < 0) hand.set(0.1, -0.4, 0.16);
  else hand.set(-0.46, -0.36, -0.54);
  hand.multiply(weapon.scale).applyQuaternion(weapon.quaternion).add(weapon.position);
  axis.subVectors(hand, arm.position);
  const length = axis.length();
  axis.normalize();
  const upper = -elbow.position.y, lower = 0.33;
  const along = (length * length + upper * upper - lower * lower) / (2 * length);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along));
  bendDir.set(j * 0.59, -1, 0);
  bendDir.addScaledVector(axis, -bendDir.dot(axis)).normalize();
  joint.copy(axis).multiplyScalar(along).addScaledVector(bendDir, out);
  arm.rotation.set(
    Math.atan2(-joint.z, -joint.y), 0,
    Math.atan2(joint.x, Math.hypot(joint.y, joint.z)),
  );
  hand.sub(arm.position).sub(joint).applyQuaternion(inverseArm.copy(arm.quaternion).invert());
  elbow.rotation.set(
    Math.atan2(-hand.z, -hand.y), 0,
    Math.atan2(hand.x, Math.hypot(hand.y, hand.z)),
  );
}

// Use opposing stride phases, with knee flexion on recovery and a level foot on contact.
export function pose(
  root,
  time,
  run = 1,
  shoot = 0,
  side = 0,
  lean = 0,
  breath = time,
  drive = run,
  fall = 0,
  duck = 0,
) {
  const { local, bot, draped } = root.userData;
  if (root.userData.patient) return breathe(root, breath);
  if (bot) return poseRobot(root, time, run, shoot, breath);
  // Phase zero is ground contact. Weight transfers before each passing step.
  const wave = Math.cos(time + 0.36),
    twist = wave * run;
  const weight = Math.cos(time - 0.82) * run;
  const compression = Math.sin(2 * time) * run;
  const lift = local
    ? -0.068 * run - 0.055 * compression
    : run * (0.032 * Math.cos(2 * time) - 0.029) - 0.43 * duck;
  const forward = local ? drive : run;
  const sway = (local ? 0.058 : 0.028) * weight;
  const upper = root.getObjectByName("upper");
  upper.position.set(sway, 0.94 + lift + 0.009 * Math.sin(breath * 2.35), 0);
  const shoulderYaw = twist * (local ? 0.235 : 0.13);
  upper.rotation.set(
    local
      ? 0.235 * forward + 0.046 * compression - 0.065 * shoot
      : 0.109 * run + shoot * 0.39 + duck,
    shoulderYaw + (local ? lean * 0.155 : 0),
    0.088 * weight - lean * (0.05 + 0.15 * run) - side * 0.13,
    "YXZ",
  );
  const neck = root.getObjectByName("neck");
  neck.rotation.set(
    -0.76 * upper.rotation.x + 0.016 * Math.sin(2 * breath),
    -0.81 * shoulderYaw + lean * 0.084,
    -upper.rotation.z * 0.72,
  );
  const veil = neck.getObjectByName("ghutra");
  if (veil) {
    const swing =
      0.103 * run + 0.044 * run * Math.sin(time * 2) + compression * 0.035;
    veil.rotation.set(swing, 0, -lean * 0.064);
    veil.position.set(
      0,
      0.329 * (1 - Math.cos(swing)),
      -Math.sin(swing) * 0.329,
    );
  }
  const weapon = local && root.getObjectByName("weapon");
  if (weapon) {
    weapon.visible = !fall;
    weapon.position.set(
      -0.088 - 0.036 * twist,
      0.357 - 0.04 * run + 0.022 * compression,
      0.421 - 0.045 * run - shoot * 0.059,
    );
    weapon.rotation.set(
      0.08 - 0.21 * run + shoot * 0.13,
      Math.PI - shoulderYaw * 0.69,
      -0.12 * run - lean * 0.09,
    );
  }
  const garment = draped && root.getObjectByName("kandura");
  let support = Infinity;
  for (let j of [-1, 1]) {
    const phase = time + (j < 0 ? Math.PI : 0),
      swing = j * twist;
    const thigh = root.getObjectByName("leg" + j),
      knee = root.getObjectByName("knee" + j),
      foot = root.getObjectByName("foot" + j);
    thigh.position.y = 0.89 + lift;
    if (local) {
      // The foot sweeps back under the hip, releases at the toes and folds up behind.
      const cycle = T.MathUtils.euclideanModulo(phase / (Math.PI * 2), 1);
      const recovery = T.MathUtils.clamp((cycle - 0.25) / 0.75, 0, 1);
      const arc = Math.sin(Math.PI * recovery);
      const heel = arc * arc * run * (1 + 0.49 * Math.cos(Math.PI * recovery));
      const reach =
        cycle < 0.25
          ? 0.4 - 3.2 * cycle
          : -0.4 * Math.cos(Math.PI * recovery) -
            0.175 * Math.sin(2 * Math.PI * recovery);
      const z = reach * run * (1 - 0.61 * Math.abs(side));
      const x = side * reach * -0.78;
      ankles[j > 0 ? 1 : 0].set(x, heel, z);
      const down = thigh.position.y - 0.088 - 0.25 * heel;
      const bend = 2 * Math.acos(Math.min(1, Math.hypot(x, down, z) / 0.802));
      const pitch = -Math.atan2(z, Math.hypot(x, down)) - bend * 0.5;
      thigh.position.x = j * 0.127 + sway * 0.68;
      thigh.rotation.set(pitch, 0, Math.atan2(x - sway * 0.65, down), "ZXY");
      knee.rotation.x = bend;
      foot.rotation.set(-pitch - bend + heel * 0.89, 0, -thigh.rotation.z);
    } else {
      const flex =
        (0.12 + Math.pow(Math.max(0, Math.cos(phase + 0.38)), 1.5) * 1.19) *
        run + 2.49 * duck;
      thigh.rotation.x = -swing * (draped ? 0.44 : 0.69) - flex * 0.53;
      thigh.rotation.z = -j * 0.035 - side * 0.16 * Math.sin(phase);
      const reach =
        (0.397 * Math.cos(thigh.rotation.x) +
          0.405 * Math.cos(thigh.rotation.x + flex)) *
        Math.cos(thigh.rotation.z);
      support = Math.min(support, thigh.position.y - reach - 0.087);
      knee.rotation.x = flex;
      if (garment) {
        const z = -0.397 * Math.sin(thigh.rotation.x) -
          0.405 * Math.sin(thigh.rotation.x + flex);
        ankles[j > 0 ? 1 : 0].set(0, Math.max(0, (0.802 + lift - reach) * 3), z);
      }
      foot.rotation.x =
        -(thigh.rotation.x + flex) * 0.78 + 0.16 * run * Math.cos(phase);
    }
    const arm = root.getObjectByName("arm" + j);
    const elbow = root.getObjectByName("elbow" + j);
    arm.position.z = 0.041 * swing;
    if (local && !fall) {
      reachGrip(arm, elbow, weapon, j);
      continue;
    }
    arm.rotation.x = local
      ? -0.69 + 0.29 * swing + run * 0.13 - shoot * 0.19
      : -0.05 + swing * 0.86 - shoot * 0.97;
    arm.rotation.z = local ? -j * 0.17 : j * 0.19;
    elbow.rotation.x = local
      ? -1.15 - 0.24 * swing
      : -1.06 - 0.32 * run - shoot * 0.92;
    elbow.rotation.z = local ? -j * 0.44 : 0;
  }
  if (fall) return collapse(root, upper, neck, fall, breath);
  if (garment)
    drapeKandura(garment, upper, twist, run, side, weight, lift, forward, duck);
  if (local) return;
  const settle = T.MathUtils.clamp(support, -0.07, 0.116);
  for (const part of root.children) part.position.y -= settle;
}

// The four family members behind the glass have individual reactions.
export function waitingFamily(root, index, time) {
  const beat = time + index * 1.18;
  const look = Math.sin(beat * 2.2);
  const cower = index === 2;
  pose(root, beat, 0, 0, 0, 0, beat, 0, cower ? 0.39 + 0.018 * look : 0);
  const neck = root.getObjectByName("neck");
  neck.rotation.y = 0.52 * look;
  root.rotation.y = [0, 1.35, 0.72, -1.28][index];
  if (cower) {
    neck.rotation.x = 0.24;
    return;
  }
  for (const side of [-1, 1]) {
    const arm = root.getObjectByName("arm" + side);
    const elbow = root.getObjectByName("elbow" + side);
    if (index === 0) {
      // Two quick knocks, then draw back and listen.
      const cycle = time % 3.2;
      const knock = cycle < 0.72 ? Math.sin((cycle * Math.PI) / 0.36) ** 2 : 0;
      arm.rotation.x = -1.08 - 0.26 * (side < 0 ? knock : 0.8);
      elbow.rotation.x = -1.2 + 0.75 * (side < 0 ? knock : 0.8);
      arm.rotation.z = side * 0.16;
    } else {
      arm.rotation.x = -0.55 + 0.13 * look;
      elbow.rotation.x = index === 1 ? -1.93 : -1.06;
      elbow.rotation.z = -side * 0.45;
    }
  }
}

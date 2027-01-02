import * as T from "three";
import { assembly, alloy, shell } from "../geometry";
import { paint } from "./scenery";
import { decal } from "./materials";
import { glow } from "../models";

const steel = 0xa7b6c3, iron = 0x354353, rubber = 0x141a23,
  brass = 0xe7aa57, copper = 0xad602d, red = 0xe52b16;
const sides = [-1, 1];

// Keep finish variation independent of the seeded stream for the escaping gas.
function scuff(g, w, h) {
  let state = 621;
  const rand = () => (state = (state * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 2800; n++) {
    const x = rand() * w, y = rand() * h;
    g.fillStyle = rand() < 0.5 ? "#1c11133c" : "#ffe5b539";
    g.fillRect(x, y, rand() * 2.5, rand() ** 7 * 14 + 1);
  }
}

function warning(g, w, h) {
  g.fillStyle = "#221d20";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffb323";
  for (let x = -140; x < w; x += 86) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 43, 0);
    g.lineTo(x + 183, h);
    g.lineTo(x + 140, h);
    g.fill();
  }
  g.fillStyle = "#520e14";
  g.fillRect(85, 0, w - 170, h);
  const tint = g.createLinearGradient(0, 0, 0, h);
  tint.addColorStop(0, "#da351f");
  tint.addColorStop(1, "#8c1214");
  g.fillStyle = tint;
  g.fillRect(92, 6, w - 184, h - 12);
  g.strokeStyle = g.fillStyle = "#fff1d2";
  g.lineWidth = 4;
  g.strokeRect(100, 14, w - 200, h - 28);
  g.font = "900 100px Arial";
  g.textAlign = "center";
  g.fillText("GAS SHUTOFF", w / 2, 155, 780);
  g.font = "bold 35px monospace";
  g.fillText("E M E R G E N C Y", w / 2, 57);
  for (const x of [128, 716]) g.fillRect(x, 42, 180, 4);
  scuff(g, w, h);
}

function enamel(g, w, h) {
  const tint = g.createLinearGradient(0, 0, 0, h);
  tint.addColorStop(0, "#ad2715");
  tint.addColorStop(0.21, "#d64224");
  tint.addColorStop(0.85, "#ac2d1a");
  tint.addColorStop(1, "#532018");
  g.fillStyle = tint;
  g.fillRect(0, 0, w, h);
  for (const x of [0, w / 2]) {
    g.fillStyle = "#f9dbac";
    g.fillRect(x, 27, w / 2, 11);
    g.fillRect(x, 45, w / 2, 4);
    g.font = "900 53px Arial";
    g.textAlign = "center";
    g.fillText("LPG", x + 256, 106);
    g.font = "bold 19px monospace";
    g.fillText("FLAMMABLE", x + 256, 131);
    g.save();
    g.translate(x + 256, 335);
    g.rotate(Math.PI / 4);
    g.fillStyle = "#fbe8c2";
    g.fillRect(-56, -56, 112, 112);
    g.fillStyle = "#c61e0e";
    g.fillRect(-49, -49, 98, 98);
    g.rotate(-Math.PI / 4);
    g.fillStyle = "#fff7dc";
    g.fill(new Path2D("M-18 18 Q-33 2 -13 -19 L-12 -6 Q4 -18 -4 -45 Q18 -33 13 -9 L22 -18 Q34 8 14 18 Z"));
    g.fillRect(-21, 22, 42, 4);
    g.fillText("2", 0, 48);
    g.restore();
  }
  scuff(g, w, h);
}

function dial(g) {
  g.translate(256, 256);
  g.fillStyle = "#fff4d6";
  g.beginPath();
  g.arc(0, 0, 255, 0, Math.PI * 2);
  g.fill();
  // The needle travels from the red sector at full pressure to green at zero.
  for (const [lo, hi, color] of [[0, 2, "#008065"], [2, 7, "#b39f76"], [7, 10, "#d63017"]]) {
    g.strokeStyle = color;
    g.lineWidth = 29;
    g.beginPath();
    g.arc(0, 0, 227, lo * 0.35 - 1.82 - Math.PI / 2, hi * 0.35 - 1.82 - Math.PI / 2);
    g.stroke();
  }
  g.fillStyle = "#111b21";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 52px Arial";
  for (let k = 0; k <= 40; k++) {
    const a = k * 3.5 / 40 - 1.82;
    g.save();
    g.rotate(a);
    g.fillRect(-3, -211, 7, k % 4 ? 15 : 39);
    g.restore();
    if (k % 8 === 0) g.fillText(k / 4, 136 * Math.sin(a), -136 * Math.cos(a));
  }
  g.font = "bold 45px monospace";
  g.fillText("bar", 0, 91);
  g.font = "bold 29px monospace";
  g.fillText("PRESSURE", 0, 147);
}

function bank(fixture) {
  // One wrapped, weathered steel sleeve instanced on the three bottles.
  const tanks = new T.InstancedMesh(
    new T.CylinderGeometry(0.3, 0.3, 1.2, 32, 1, true).rotateY(-Math.PI / 2),
    new T.MeshStandardMaterial({ map: paint(1024, 600, enamel), roughness: 0.47 }),
    3,
  );
  for (let i = -1; i <= 1; i++)
    tanks.setMatrixAt(i + 1, new T.Matrix4().makeTranslation(i * 0.68, 0.814, 0));
  fixture.add(tanks);

  assembly(fixture, "trailer gas manifold", [0, 0, 0], ({ add, cylinder, round, pipe }) => {
    function bar(c, x, y, z, w, h, d) {
      add(c, new T.BoxGeometry(w, h, d), x, y, z);
    }
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.68;
      add(0xc8391c, shell([
        [1.393, 0.299, 0.299], [1.43, 0.299, 0.299],
        [1.5, 0.277, 0.277], [1.559, 0.207, 0.207], [1.592, 0.095, 0.095],
      ], 1, 32), x);
      cylinder(iron, x, 0.178, 0, 0.306, 0.136);
      cylinder(steel, x, 0.235, 0, 0.311, 0.025);
      cylinder(copper, x, 1.61, 0, 0.102, 0.072, "y", 0.102, 8);
      cylinder(brass, x, 1.69, 0, 0.06, 0.125);
      cylinder(brass, x, 1.753, 0, 0.074, 0.199, "x", 0.074, 6);
      for (const side of sides)
        cylinder(steel, x + side * 0.117, 1.753, 0, 0.057, 0.031, "x");
      cylinder(steel, x, 0.971, 0, 0.305, 0.085);
      cylinder(rubber, x, 0.971, 0, 0.309, 0.034);
    }
    bar(iron, 0, 0.082, 0, 2.32, 0.124, 0.91);
    for (const j of sides) {
      const x = j * 1.077;
      bar(iron, x, 1.211, -0.06, 0.113, 2.33, 0.14);
      bar(steel, x, 1.012, 0.022, 0.09, 1.711, 0.021);
      for (let i = 0; i < 10; i++)
        bar(rubber, x, 0.24 + i * 0.165, 0.036, 0.04, 0.077, 0.012);
      bar(rubber, x, 0.089, 0, 0.193, 0.133, 1);
      for (const y of [0.28, 1.145]) {
        bar(steel, x, y, 0.167, 0.102, 0.065, 0.41);
        cylinder(steel, x, y, 0.418, 0.035, 0.027, "z", 0.035, 6);
      }
      // A flexible boot and crimped collar join each hose to the valve body.
      pipe(rubber, 0.037, [
        [j * 0.765, 1.75, 0], [j * 0.938, 1.674, 0.366],
        [j * 0.897, 1.302, 0.435], [j * 0.561, 1.25, 0.471],
        [j * 0.194, 1.21, 0.478],
      ]);
      for (let i = 0; i < 7; i++) {
        const x = 0.46 + i * 0.025;
        cylinder(i === 6 ? steel : iron, j * x, 1.235 + i * 0.005,
          0.472, 0.047, 0.011, "x", 0.047, 10);
      }
      cylinder(copper, j * 0.914, 1.75, 0, 0.065, 0.091, "x", 0.065, 6);
      cylinder(iron, j * 0.967, 1.75, 0, 0.049, 0.021, "x");
      for (let i = 0; i < 8; i++)
        cylinder(i % 2 ? iron : brass, j * (0.234 + 0.025 * i),
          1.21 + i * 0.003, 0.478, 0.05, 0.026, "x", 0.05, 10);
    }
    for (const y of [0.28, 1.145]) {
      bar(iron, 0, y, 0.37, 2.27, 0.092, 0.076);
      bar(steel, 0, y + 0.028, 0.412, 2.21, 0.012, 0.01);
    }
    cylinder(brass, 0, 1.753, 0, 0.043, 1.83, "x");
    pipe(brass, 0.055, [[0, 1.753, 0], [0, 1.753, 0.433], [0, 1.207, 0.476]]);
    pipe(rubber, 0.052, [[0.19, 1.735, 0], [0.59, 0.636, -0.653],
      [0.94, 0.412, -1.187], [1.47, 1.063, -1.536]]);
    cylinder(iron, 0, 1.207, 0.479, 0.245, 0.19, "z");
    cylinder(copper, 0, 1.207, 0.577, 0.221, 0.053, "z");
    cylinder(brass, 0, 1.207, 0.63, 0.113, 0.135, "z", 0.113, 8);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * i / 4;
      cylinder(steel, 0.18 * Math.cos(a), 1.207 + 0.18 * Math.sin(a),
        0.607, 0.023, 0.026, "z", 0.023, 6);
    }
    round(iron, 0, 2.142, 0, 2.329, 0.54, 0.135, 0.048);
    round(steel, 0, 2.142, 0.066, 2.289, 0.514, 0.024);
    for (const side of sides)
      for (const y of [1.974, 2.31])
        cylinder(steel, 1.07 * side, y, 0.09, 0.026, 0.036, "z", 0.026, 6);

    // Pressure regulator, instrument bezel and alarm housing.
    for (const x of [-0.71, 0.707]) {
      const height = x < 0 ? 1.544 : 1.621;
      pipe(copper, 0.054, [
        [x, 1.753, 0], [x, 1.753, 0.197], [x, height, 0.307], [x, height, 0.398],
      ]);
      cylinder(brass, x, 1.753, 0.103, 0.079, 0.092, "z", 0.079, 6);
    }
    cylinder(rubber, -0.71, 1.544, 0.416, 0.26, 0.126, "z", 0.26, 40);
    cylinder(steel, -0.71, 1.544, 0.49, 0.251, 0.036, "z", 0.251, 40);
    cylinder(iron, -0.71, 1.544, 0.513, 0.233, 0.024, "z", 0.233, 40);
    cylinder(iron, 0.707, 1.621, 0.442, 0.163, 0.151, "z");
    cylinder(steel, 0.707, 1.621, 0.516, 0.136, 0.032, "z");
    cylinder(rubber, 0.707, 1.621, 0.534, 0.112, 0.014, "z");
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * i / 3;
      cylinder(steel, 0.707 + 0.149 * Math.sin(a), 1.621 + 0.149 * Math.cos(a),
        0.518, 0.011, 0.011, "z", 0.011, 6);
    }
  }, alloy);
  decal(fixture, 0, 2.142, 0.082, 2.232, 0.462, paint(1024, 208, warning), 0);
  decal(fixture, -0.71, 1.544, 0.529, 0.437, 0.437, paint(512, 512, dial), 0);
}

function handwheel(fixture) {
  const wheel = assembly(fixture, "handwheel", [0, 1.207, 0.726], ({ add, ring, cylinder }) => {
    add(red, new T.TorusGeometry(0.413, 0.051, 12, 56));
    ring(0xa51d12, 0, 0, -0.015, 0.386, 0.035);
    cylinder(red, 0, 0, 0, 0.123, 0.092, "z", 0.102);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 2 * i / 5;
      // Flare the spokes at the grip and leave the hub proud of the casting.
      add(red, new T.CylinderGeometry(0.046, 0.026, 0.34, 8),
        -0.237 * Math.sin(a), 0.237 * Math.cos(a), 0.004, -0.085, 0, a);
      for (let k = -1; k <= 1; k++) {
        const u = a + k * 0.078;
        add(0xa51d12, new T.BoxGeometry(0.012, 0.104, 0.099),
          -0.412 * Math.sin(u), 0.412 * Math.cos(u), 0, 0, 0, u);
      }
    }
  }, alloy.clone());
  assembly(wheel, "spindle", [0, 0, 0], ({ round, cylinder }) => {
    cylinder(iron, 0, 0, 0.043, 0.09, 0.028, "z");
    cylinder(steel, 0, 0, 0.066, 0.063, 0.043, "z", 0.063, 6);
    cylinder(brass, 0, 0, 0.093, 0.035, 0.036, "z");
    round(0xffb719, 0, 0.412, 0, 0.092, 0.121, 0.118, 0.026);
    cylinder(steel, 0, 0.356, 0.133, 0.027, 0.218, "z");
    for (let i = 0; i < 6; i++)
      cylinder(i % 2 ? rubber : iron, 0, 0.356, 0.09 + i * 0.027, 0.037, 0.027, "z", 0.037, 12);
    cylinder(0xffb719, 0, 0.356, 0.243, 0.035, 0.018, "z");
  }, alloy);
  return wheel;
}

export function manifold(kit) {
  const { root, wall, random } = kit;
  wall(-20, -47, 1.05, 2.34);
  const fixture = new T.Group();
  fixture.rotation.y = Math.PI / 2;
  fixture.position.set(-20, 0, -47);
  root.add(fixture);
  bank(fixture);
  const pointer = assembly(
    fixture,
    "gauge",
    [-0.71, 1.544, 0.544],
    ({ add, cylinder }) => {
      add(0xcf1408, new T.CylinderGeometry(0.005, 0.014, 0.228, 6), 0, 0.065, 0);
      cylinder(iron, 0, 0, 0, 0.031, 0.037, "z");
      cylinder(brass, 0, 0, 0.018, 0.015, 0.013, "z");
    },
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  const valve = handwheel(fixture);
  const lens = new T.Mesh(
    new T.SphereGeometry(0.104, 16, 12),
    new T.MeshBasicMaterial(),
  );
  lens.position.set(0.707, 1.621, 0.513);
  fixture.add(lens);
  const lamp = glow(0xff3511, 1.62);
  lamp.position.set(0.707, 1.621, 0.633);
  fixture.add(lamp);
  const steam = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      side: T.DoubleSide,
      map: paint(64, 64, (g) => {
        const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        fill.addColorStop(0, "#e8f4ff");
        fill.addColorStop(1, "#cadcea00");
        g.fillStyle = fill;
        g.fillRect(0, 0, 64, 64);
      }),
    }),
    84,
  );
  fixture.add(steam);
  steam.frustumCulled = false;
  const puff = new T.Object3D();
  const windy = Array.from({ length: steam.count }, () => [
    random(),
    random() - 0.5,
    random() - 0.5,
  ]);
  return (stage, time, progress) => {
    const closed =
      stage > 1 ? 1 : stage === 1 ? Math.min(1, progress / 2.2) : 0;
    valve.rotation.z = -closed * 7.86;
    pointer.rotation.z = closed * 3.5 - 1.68;
    valve.material.emissive.setHex(stage === 1 ? 0x9f1604 : 0);
    valve.material.emissiveIntensity = 0.55 + 0.42 * Math.sin(time * 10);
    lamp.material.color.setHex(closed === 1 ? 0x31ff7c : 0xff4507);
    lens.material.color.setHex(closed === 1 ? 0x68ffad : 0xff4b14);
    lamp.scale.setScalar(
      stage === 1 ? 1.85 + 0.57 * Math.sin(time * 13) : 0.87,
    );
    steam.visible = stage === 1 && closed < 1;
    if (!steam.visible) return;
    windy.forEach(([seed, u, v], i) => {
      const f = (time * 1.43 + seed) % 1;
      puff.position.set(
        0.64 + f * (2.14 + u),
        1.7 + f * (v + 1.53),
        -0.21 + f * u * 2,
      );
      puff.scale.setScalar((1 - closed) * (0.34 + 1.421 * f) * (1 - f ** 4));
      puff.rotation.y = i * 1.098;
      puff.updateMatrix();
      steam.setMatrixAt(i, puff.matrix);
    });
    steam.instanceMatrix.needsUpdate = true;
  };
}

import * as T from "three";
import { assembly, alloy } from "../geometry";
import { glow } from "../models";
import { paint } from "./scenery";

const ink = 0x101927, seal = 0x080f16, enamel = 0x45627a,
  steel = 0xbfcdd4, iron = 0x61768a, copper = 0xd99147, red = 0xff481b;
const sides = [-1, 1];

// A backlit scale remains readable on the emergency supply. The tick sweep
// matches the needle stops, including the small oscillation under load.
function dial(pa) {
  return paint(512, 512, (g) => {
    g.translate(256, 256);
    const glass = g.createRadialGradient(-45, -60, 34, 0, 0, 257);
    glass.addColorStop(0, "#fff8df");
    glass.addColorStop(0.87, "#ecdcb9");
    glass.addColorStop(1, "#80775d");
    g.fillStyle = glass;
    g.fillRect(-256, -256, 512, 512);
    const angle = (f) => -Math.PI / 2 - 1.24 + f * 2.46;
    function band(radius, width, start, end, color) {
      g.beginPath();
      g.arc(0, 0, radius, angle(start), angle(end));
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
    band(212, 24, -0.025, 0.176, "#b63025");
    band(212, 24, 0.176, 0.835, "#ce9338");
    band(212, 24, 0.835, 1.025, "#07815e");
    band(157, 3, 0, 1, "#393831");
    g.fillStyle = "#212a33";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 28px Arial";
    for (let i = 0; i <= 40; i++) {
      const a = angle(i / 40);
      g.save();
      g.rotate(a);
      g.fillRect(163 + (i % 5 ? 12 : 0), i % 5 ? -1.5 : -3, i % 5 ? 20 : 34, i % 5 ? 3 : 6);
      g.restore();
      if (!(i % 10)) {
        // At either stop, keep the number clear of the parked pointer.
        const value = String(i / 10 * (pa ? 25 : 60));
        if (i === 0 || i === 40) g.fillText(value, i ? 146 : -146, 4);
        else g.fillText(value, 125 * Math.cos(a), 125 * Math.sin(a));
      }
    }
    g.font = "bold 48px Arial";
    g.fillText(pa ? "%" : "V", 0, 74);
    g.font = "bold 22px monospace";
    g.fillText(pa ? "PA OUTPUT" : "AC VOLTAGE", 0, 122);
    g.fillRect(-58, 150, 116, 3);
    for (const j of sides) {
      g.beginPath();
      g.arc(j * 138, 103, 12, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#c4bda8";
      g.fillRect(j * 138 - 8, 101, 16, 4);
      g.fillStyle = "#212a33";
    }
  });
}

function readout(label, status, color) {
  return paint(960, 168, (g, w, h) => {
    g.fillStyle = "#091620";
    g.fillRect(0, 0, w, h);
    g.fillStyle = color;
    g.fillRect(16, 16, 9, 136);
    g.fillRect(660, 16, 282, 136);
    g.font = "bold 25px monospace";
    g.fillText(label === "PA FEED" ? "03   /   PUBLIC ADDRESS" : "04   /   DISTRIBUTION", 50, 46);
    g.font = "900 84px Arial";
    g.fillStyle = "#edf8ed";
    g.fillText(label, 46, 136, 573);
    g.fillStyle = "#08121a";
    g.font = "900 76px Arial";
    g.textAlign = "center";
    g.fillText(status, 801, 113, 250);
    g.fillStyle = "#00172a20";
    for (let i = 0; i < h; i += 5) g.fillRect(0, i, w, 1);
  });
}

// One printed plate for the detent arrows, contact numbers and hazard strip.
let print, lensMap;
function faceplate() {
  return paint(1024, 1024, (g, w, h) => {
    g.fillStyle = "#263747";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#0c1925";
    g.fillRect(37, 260, 458, 641);
    g.fillRect(531, 687, 461, 214);
    g.fillStyle = "#fdaf2c";
    for (let i = -1; i < 18; i++) {
      g.beginPath();
      g.moveTo(i * 60, 929);
      g.lineTo(i * 60 + 30, 929);
      g.lineTo(i * 60, 976);
      g.lineTo(i * 60 - 30, 976);
      g.fill();
    }
    g.textAlign = "center";
    g.font = "bold 34px monospace";
    for (let i = 0; i < 3; i++) {
      g.fillStyle = "#c1cfce";
      g.fillText("L" + (i + 1), 621 + 140 * i, 874);
    }
    for (const j of sides) {
      g.save();
      g.translate(263, 582);
      g.scale(1, j);
      g.fillStyle = j > 0 ? "#76ecd8" : "#ffa84b";
      for (let i = 0; i < 2; i++) {
        g.translate(0, -46);
        g.beginPath();
        g.moveTo(-50, -78);
        g.lineTo(0, -109);
        g.lineTo(50, -78);
        g.lineTo(50, -57);
        g.lineTo(0, -88);
        g.lineTo(-50, -57);
        g.fill();
      }
      g.restore();
    }
    g.fillStyle = "#efead7";
    g.font = "bold 46px Arial";
    g.fillText("ON", 262, 357);
    g.fillText("OFF", 262, 841);
    let seed = 129;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 3500; i++) {
      g.fillStyle = i % 2 ? "#f2f1db22" : "#0408114a";
      g.fillRect(w * random(), h * random(), 1 + random(), 1 + 13 * random() ** 6);
    }
  });
}

function enclosure({ add, cylinder, pipe, round, ring }) {
  function block(c, x, y, z, w, h, d, a = 0) {
    add(c, new T.BoxGeometry(w, h, d), x, y, z, 0, 0, a);
  }
  function bolt(x, y, z) {
    cylinder(seal, x, y, z, 0.027, 0.012, "z", 0.027, 10);
    cylinder(steel, x, y, z + 0.013, 0.02, 0.018, "z", 0.02, 6);
    block(ink, x, y, z + 0.023, 0.026, 0.005, 0.005, x + y);
  }
  round(ink, 0, 0, 0, 1.45, 1.49, 0.18, 0.05);
  round(iron, 0, 0, 0.08, 1.426, 1.466, 0.055, 0.024);
  round(seal, 0, 0, 0.11, 1.409, 1.431, 0.019, 0.008);
  round(enamel, 0, 0, 0.117, 1.36, 1.391, 0.045, 0.016);
  round(ink, 0, 0.505, 0.151, 1.245, 0.294, 0.091);
  block(iron, 0, 0.662, 0.194, 1.25, 0.02, 0.141);
  for (const j of sides) {
    for (const k of sides) bolt(j * 0.659, k * 0.665, 0.143);
    // Hinge knuckles, end caps and cable glands.
    for (let i = -1; i <= 1; i++)
      cylinder(i ? iron : steel, -0.717, j * 0.371 + 0.083 * i, 0.076, 0.035, 0.078, "y", 0.035, 10);
    pipe(j > 0 ? red : ink, 0.031, [
      [j * 0.47, -0.697, 0.023], [j * 0.47, -0.88, 0.023],
      [j * 0.386, -1.04, 0.043], [j * 0.386, -1.17, -0.02],
    ]);
    cylinder(iron, j * 0.47, -0.765, 0.023, 0.061, 0.067, "y", 0.061, 6);
    for (let i = 0; i < 4; i++)
      cylinder(seal, j * 0.47, -0.81 - 0.017 * i, 0.023, 0.044, 0.012, "y", 0.044, 10);
    // Recessed guide rails and copper terminals.
    const rail = -0.31 + j * 0.184;
    round(iron, rail, -0.109, 0.172, 0.105, 0.795, 0.08);
    block(seal, rail, -0.109, 0.207, 0.078, 0.733, 0.033);
    for (const k of sides) {
      block(steel, rail + k * 0.046, -0.109, 0.213, 0.009, 0.73, 0.014);
      const end = -0.11 + k * 0.336;
      block(copper, rail, end, 0.232, 0.105, 0.107, 0.055);
      bolt(rail, end, 0.263);
    }
    cylinder(ink, rail, -0.11, 0.227, 0.091, 0.14, "x", 0.091, 12);
    cylinder(steel, rail + j * 0.075, -0.11, 0.227, 0.059, 0.021, "x", 0.059, 8);
  }
  cylinder(iron, -0.31, -0.11, 0.24, 0.043, 0.41, "x");
  cylinder(ink, 0.307, 0.069, 0.173, 0.284, 0.105, "z", 0.284, 44);
  ring(steel, 0.307, 0.069, 0.222, 0.259, 0.016);
  ring(seal, 0.307, 0.069, 0.232, 0.241, 0.009);
  for (let i = 0; i < 3; i++) {
    const x = 0.135 + 0.172 * i;
    cylinder(steel, x, -0.32, 0.166, 0.074, 0.053, "z");
    cylinder(ink, x, -0.32, 0.2, 0.064, 0.032, "z");
  }
}

function lever({ cylinder, round, add }) {
  for (const j of sides) {
    const x = 0.184 * j;
    round(steel, x, 0, 0.17, 0.06, 0.098, 0.374, 0.015);
    add(iron, new T.BoxGeometry(0.033, 0.104, 0.205), x, 0, 0.166);
    cylinder(red, x, 0, 0.36, 0.094, 0.09, "x", 0.094, 12);
    cylinder(ink, j * 0.237, 0, 0.36, 0.086, 0.019, "x");
    cylinder(steel, j * 0.25, 0, 0.36, 0.066, 0.018, "x");
    cylinder(ink, j * 0.263, 0, 0.36, 0.037, 0.018, "x", 0.037, 6);
  }
  cylinder(ink, 0, 0, 0.36, 0.072, 0.29, "x");
  for (let i = -5; i <= 5; i++)
    cylinder(Math.abs(i) === 4 ? 0xffb42d : red, i * 0.026, 0, 0.36, 0.079, 0.022, "x");
}

export function switchgear(root, x, y, z, angle, label) {
  const box = new T.Group();
  box.name = label;
  box.position.set(x, y, z);
  box.rotation.y = angle;
  root.add(box);
  const pa = label === "PA FEED";
  assembly(box, "isolator housing", [0, 0, 0], enclosure, alloy);
  const handle = assembly(box, "breaker handle", [-0.31, -0.11, 0.24], lever, alloy);
  function panel(geometry, map, x, y, z) {
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ map }));
    mesh.position.set(x, y, z);
    box.add(mesh);
    return mesh;
  }
  panel(new T.PlaneGeometry(1.26, 1.28), print ??= faceplate(), 0, 0, 0.141);
  panel(new T.CircleGeometry(0.237, 52), dial(pa), 0.307, 0.069, 0.23);
  const screens = [
    readout(label, "OFF", "#ff5932"),
    readout(label, "ON", "#4fffa4"),
    readout(label, pa ? "CUT" : "RESET", "#ffbe42"),
  ];
  const display = panel(new T.PlaneGeometry(1.19, 0.209), screens[0], 0, 0.505, 0.198);
  const needle = assembly(box, "load needle", [0.307, 0.069, 0.245], ({ round, cylinder }) => {
    round(0xc32a14, 0, 0.079, 0, 0.013, 0.237, 0.012, 0.005);
    cylinder(ink, 0, 0, 0.007, 0.03, 0.019, "z");
    cylinder(iron, 0, 0, 0.021, 0.016, 0.012, "z");
  }, new T.MeshBasicMaterial({ vertexColors: true }));
  // A shared moulded diffuser keeps the lamps legible without scene lighting.
  lensMap ??= paint(128, 128, (g) => {
    const beam = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    beam.addColorStop(0, "white");
    beam.addColorStop(0.64, "#eeeeee");
    beam.addColorStop(0.9, "#949494");
    beam.addColorStop(1, "#353535");
    g.fillStyle = beam;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#30303047";
    g.lineWidth = 2;
    for (let i = 1; i <= 7; i++) {
      g.beginPath();
      g.arc(64, 64, i * 8, 0, Math.PI * 2);
      g.stroke();
    }
    g.lineWidth = 7;
    g.beginPath();
    g.arc(64, 64, 45, 3.42, 4.6);
    g.strokeStyle = "white";
    g.stroke();
  });
  const lens = new T.CircleGeometry(0.052, 28);
  const lamps = [0, 1, 2].map((i) =>
    panel(lens, lensMap, 0.135 + i * 0.172, -0.32, 0.219),
  );
  const halo = glow(0xff6121, 0.74);
  halo.position.set(0.307, -0.32, 0.272);
  box.add(halo);
  return (position, time) => {
    const f = T.MathUtils.clamp(position, 0, 1), on = f === 1;
    const snap = T.MathUtils.smoothstep(f, 0.78, 0.98);
    handle.rotation.x = 1.09 - 2.18 * (0.64 * f + 0.36 * snap);
    needle.rotation.z = 1.24 - 2.46 * f + Math.sin(time * 31) * 0.035 * f;
    display.material.map = screens[on ? 1 : f === 0 ? 0 : 2];
    lamps.forEach((m, i) => m.material.color.setHex(f >= (i + 1) / 3 ? 0x40ff91 : 0xff491d));
    halo.material.color.setHex(on ? 0x44ff91 : 0xff4926);
    halo.scale.setScalar(on ? 0.34 : 0.41 + 0.07 * Math.sin(time * 13));
  };
}

import * as T from "three";
import { assembly, alloy, shell } from "../geometry";
import { glow } from "../models";
import { paint } from "./scenery";

const carbon = 0x131824,
  iron = 0x313c4c,
  blueSteel = 0x5e7081,
  steel = 0xb8bab6,
  chrome = 0xf2eee2,
  ochre = 0xaf4515,
  orange = 0xf58219,
  amber = 0xffb52e;
const sides = [-1, 1];
const lit = new T.MeshBasicMaterial({ vertexColors: true });

// A single instanced belt shared by both crawlers. The center of each link
// follows the same straight runs and semicircles as the idler and drive wheel.
const run = 4.24, radius = 0.748, arc = Math.PI * radius;
const circumference = 2 * (run + arc), links = 40;
const dummy = new T.Object3D();
function roll(belt, travel) {
  belt.userData.travel = travel % circumference;
  for (let i = 0; i < links; i++) {
    const s = (travel + i * circumference / links) % circumference;
    const a = s < run ? 0 : s < run + arc ? (s - run) / radius :
      s < run * 2 + arc ? Math.PI : Math.PI + (s - run * 2 - arc) / radius;
    const z = s < run ? s - run / 2 :
      s < run + arc ? run / 2 : s < run * 2 + arc ?
        run / 2 - (s - run - arc) : -run / 2;
    dummy.rotation.x = a;
    dummy.position.set(1.79, 0.84 + Math.cos(a) * radius, z + Math.sin(a) * radius);
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
    dummy.position.x *= -1;
    dummy.updateMatrix();
    belt.setMatrixAt(links + i, dummy.matrix);
  }
  belt.instanceMatrix.needsUpdate = true;
}

function crawlers(root) {
  const shoe = assembly(new T.Group(), "shoe", [0, 0, 0], ({ add, cylinder }) => {
    add(iron, new T.BoxGeometry(1.09, 0.126, 0.292));
    add(blueSteel, new T.BoxGeometry(1.12, 0.06, 0.065), 0, 0.087, -0.058);
    cylinder(carbon, 0, -0.034, 0.133, 0.063, 1.125, "x", 0.063, 8);
    cylinder(steel, 0, -0.034, 0.133, 0.036, 1.141, "x", 0.036, 6);
  }, alloy);
  const belt = new T.InstancedMesh(shoe.geometry, shoe.material, links * 2);
  belt.name = "treads";
  belt.instanceMatrix.setUsage(T.DynamicDrawUsage);
  roll(belt, 0);
  root.add(belt);
}

// Paint runs across the moldboard's actual concave profile. Cold scrapes
// expose bare steel along the lower lip and the high spots by the end plates.
const profile = [
  [0.24, 3.565], [0.4, 3.405], [0.62, 3.286], [0.85, 3.245],
  [1.08, 3.258], [1.31, 3.333], [1.5, 3.45],
];
function bladeSkin(root) {
  const map = paint(1024, 256, (g, w, h) => {
    const undercoat = g.createLinearGradient(0, 0, 0, h);
    undercoat.addColorStop(0, "#e07317");
    undercoat.addColorStop(0.26, "#ffa320");
    undercoat.addColorStop(0.75, "#de631c");
    undercoat.addColorStop(1, "#7c3720");
    g.fillStyle = undercoat;
    g.fillRect(0, 0, w, h);
    for (const j of sides) {
      g.save();
      g.translate(512, 0);
      g.scale(j, 1);
      g.fillStyle = "#202330";
      for (let i = 99; i < 600; i += 122) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + 63, 0);
        g.lineTo(i + 198, 256);
        g.lineTo(i + 135, 256);
        g.fill();
      }
      g.restore();
    }
    g.fillStyle = "#272632";
    g.textAlign = "center";
    g.font = "900 110px Arial, sans-serif";
    g.fillText("07", 512, 152);
    g.font = "bold 22px monospace";
    g.fillText("KEEP CLEAR", 512, 189);
    let seed = 384;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1900; i++) {
      const x = rand() * w, y = h * (1 - rand() ** 2.25);
      g.fillStyle = rand() > 0.5 ? "#f0e7ce52" : "#2719175a";
      g.fillRect(x, y, rand() * 4 + 0.5, rand() ** 5 * 47 + 1);
    }
    for (let i = 0; i < 25; i++) {
      const x = rand() * w;
      g.fillStyle = "#d3ccb784";
      g.fillRect(x, h - 9, 0.8 + rand() * 3, -rand() * 172);
    }
  });
  const skin = new T.PlaneGeometry(1, 1, 1, profile.length - 1);
  profile.slice().reverse().forEach(([y, z], i) => {
    skin.attributes.position.setXYZ(i * 2, -2.65, y, z);
    skin.attributes.position.setXYZ(i * 2 + 1, 2.65, y, z);
  });
  skin.computeVertexNormals();
  root.add(new T.Mesh(skin, new T.MeshStandardMaterial({
    map, roughness: 0.57, metalness: 0.12,
  })));
}

function stencils(root) {
  const map = paint(512, 160, (g) => {
    g.font = "900 106px Arial, sans-serif";
    g.fillStyle = "#f9eaca";
    g.fillText("DX-07", 18, 118);
    g.fillStyle = "#ffad23";
    for (let i = 0; i < 3; i++) {
      const x = 354 + i * 44;
      g.beginPath();
      g.moveTo(x, 118);
      g.lineTo(x + 36, 42);
      g.lineTo(x + 62, 42);
      g.lineTo(x + 26, 118);
      g.fill();
    }
  });
  const plate = new T.Mesh(new T.PlaneGeometry(1.37, 0.43),
    new T.MeshBasicMaterial({ map, alphaTest: 0.45 }));
  for (const j of sides) {
    const label = plate.clone();
    label.position.set(j * 1.634, 3.19, -0.071);
    label.rotation.set(0, j * Math.PI / 2, j * 0.309, "ZYX");
    root.add(label);
  }
}

function blade({ add, round, cylinder }) {
  const side = new T.Shape();
  side.moveTo(0.12, 3.6);
  for (const [y, z] of profile) side.lineTo(y, z - 0.046);
  side.lineTo(1.51, 3.11);
  side.lineTo(1.08, 2.89);
  side.lineTo(0.56, 2.9);
  side.lineTo(0.12, 3.3);
  side.closePath();
  function scoop(color, x, width, scale) {
    const geo = new T.ExtrudeGeometry(side, {
      depth: width, bevelEnabled: false,
    });
    // Cycle the axes so the extrusion follows the width of the blade.
    geo.rotateZ(Math.PI / 2).rotateY(Math.PI / 2);
    geo.scale(1, scale, 1);
    add(color, geo, x - width / 2, 0, 0);
  }
  scoop(ochre, 0, 5.38, 1);
  round(orange, 0, 1.53, 3.32, 5.57, 0.14, 0.36, 0.032);
  round(steel, 0, 1.59, 3.49, 5.51, 0.048, 0.066);
  round(blueSteel, 0, 0.234, 3.53, 5.5, 0.215, 0.17, 0.025, -0.63);
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.414;
    add(iron, new T.BoxGeometry(0.366, 0.165, 0.43), x, 0.171, 3.534, 0.26);
    add(steel, new T.BoxGeometry(0.358, 0.101, 0.11), x, 0.108, 3.748, 0.2);
    cylinder(carbon, x, 1.522, 3.51, 0.03, 0.034, "z", 0.03, 6);
  }
  for (const j of sides) {
    scoop(amber, j * 2.704, 0.154, 1.08);
    for (const y of [0.39, 0.92, 1.374])
      cylinder(iron, j * 2.783, y, 3.121, 0.056, 0.04, "x", 0.056, 6);
  }
}

function runningGear({ add, round, cylinder, pipe }) {
  for (const j of sides) {
    const x = 1.79 * j;
    round(carbon, x, 0.84, 0, 1.01, 1.23, 4.36, 0.28);
    round(blueSteel, x, 1.675, -0.14, 1.24, 0.104, 4.76);
    for (let i = -2; i <= 2; i++) {
      const outer = Math.abs(i) === 2;
      const z = outer ? i * run / 4 : i * 0.952;
      const y = outer ? 0.84 : 0.637;
      const r = outer ? 0.657 : 0.43;
      cylinder(carbon, x, y, z, r, 1.06, "x", r, 24);
      cylinder(blueSteel, j * 2.323, y, z, r * 0.86, 0.063, "x");
      cylinder(iron, j * 2.363, y, z, r * 0.72, 0.054, "x");
      cylinder(outer ? orange : steel, j * 2.402, y, z, r * 0.396, 0.086, "x");
      cylinder(carbon, j * 2.448, y, z, r * 0.174, 0.034, "x", r * 0.174, 8);
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * i / 4;
        cylinder(steel, j * 2.397, y + r * 0.57 * Math.sin(a),
          z + r * 0.57 * Math.cos(a), 0.032, 0.034, "x", 0.032, 6);
      }
    }
    // Pivot, push arm and twin hydraulic lines on the outside of the track.
    round(ochre, j * 2.573, 0.867, 1.336, 0.245, 0.334, 3.473, 0.065, 0.17);
    round(orange, j * 2.573, 0.965, 1.332, 0.265, 0.147, 3.396, 0.027, 0.17);
    for (const [y, z] of [[1.12, -0.306], [0.611, 2.879], [2.069, 0.16]]) {
      cylinder(iron, j * 2.49, y, z, 0.213, 0.522, "x");
      cylinder(steel, j * 2.763, y, z, 0.121, 0.04, "x", 0.121, 8);
    }
    const anchor = new T.Vector3(j * 2.553, 2.069, 0.16);
    const end = new T.Vector3(j * 2.553, 0.611, 2.879);
    const stroke = anchor.distanceTo(end);
    function piston(color, f, length, r) {
      const p = anchor.clone().lerp(end, f);
      const angle = Math.atan2(end.z - anchor.z, end.y - anchor.y);
      add(color, new T.CylinderGeometry(r, r, length, 12), p.x, p.y, p.z, angle);
    }
    piston(chrome, 0.5, stroke, 0.083);
    piston(orange, 0.304, stroke * 0.55, 0.142);
    for (const f of [0.11, 0.5, 0.579]) piston(iron, f, 0.102, 0.164);
    for (const offset of [-0.049, 0.049])
      pipe(carbon, 0.036, [
        [j * 1.81, 2.13, -0.43], [j * 2.49, 2.427 + offset, -0.424],
        [j * 2.65, 2.287 + offset, 0.417], [j * 2.65, 1.438 + offset, 1.496],
      ]);
  }
}

function carriage({ add, cylinder, ring, round, pipe }) {
  round(iron, 0, 1.17, -0.12, 2.87, 1.41, 4.78, 0.19);
  round(carbon, 0, 1.888, -0.32, 4.32, 0.32, 4.526, 0.115);
  round(ochre, 0, 2.263, -0.314, 3.86, 0.88, 3.932, 0.144);
  // The cab is a raked armored sensor turret. The roof overhang shields
  // the red rangefinder from above without hiding it at eye level.
  add(iron, shell([
    [2.49, 1.48, 1.47, -0.43], [2.85, 1.58, 1.524, -0.46],
    [3.61, 1.29, 1.31, -0.536], [3.94, 1.116, 1.102, -0.544],
  ], 0.38, 20));
  round(orange, 0, 3.898, -0.529, 2.48, 0.261, 2.62, 0.104);
  round(carbon, 0, 4.044, -0.583, 1.68, 0.11, 1.5, 0.04);
  for (let i = -3; i <= 3; i++)
    add(blueSteel, new T.BoxGeometry(1.48, 0.048, 0.107), 0, 4.102, -0.6 + i * 0.189, 0.26);
  round(carbon, 0, 3.36, 0.894, 2.579, 0.643, 0.591, 0.18);
  round(orange, 0, 3.718, 0.943, 2.65, 0.22, 0.708, 0.074, 0.12);
  round(blueSteel, 0, 3.094, 0.948, 2.34, 0.11, 0.529, 0.049);
  round(carbon, 0, 3.281, -1.867, 2.56, 0.993, 0.32, 0.119);
  round(blueSteel, 0, 1.077, -2.517, 2.49, 0.564, 0.148, 0.061);
  for (const j of sides) {
    round(orange, j * 0.704, 1.082, -2.674, 0.16, 0.435, 0.327);
    cylinder(steel, j * 0.704, 1.082, -2.745, 0.089, 0.248, "x");
  }
  for (let k = -2; k <= 2; k++)
    add(blueSteel, new T.BoxGeometry(2.26, 0.093, 0.193), 0, 3.28 + k * 0.167, -2.065, 0.355);
  for (const j of sides) {
    round(orange, j * 1.4, 2.337, -0.425, 1.06, 0.754, 4.239, 0.1);
    round(amber, j * 1.395, 2.67, -0.41, 1.089, 0.132, 4.07, 0.036);
    round(iron, j * 1.963, 2.261, -0.356, 0.111, 0.54, 3.919, 0.045);
    for (let k = 0; k < 8; k++)
      add(steel, new T.BoxGeometry(0.072, 0.415, 0.066),
        j * 2.024, 2.27, -2.109 + k * 0.179, 0.33);
    round(orange, j * 1.468, 3.208, -0.081, 0.239, 0.939, 1.74, 0.11, 0, 0, j * 0.309);
    round(carbon, j * 1.572, 3.19, -0.071, 0.096, 0.646, 1.49, 0.036, 0, 0, j * 0.309);
    round(iron, j * 1.475, 2.344, 1.696, 0.786, 0.492, 0.22, 0.08);
    round(iron, j * 1.464, 2.325, -2.567, 0.751, 0.524, 0.195, 0.05);
    for (let m = 0; m < 3; m++)
      add(amber, new T.BoxGeometry(0.072, 0.276, 0.08),
        j * (1.273 + m * 0.18), 2.316, -2.665, 0, 0, j * 0.35);
    cylinder(carbon, j * 1.681, 3.342, -1.711, 0.171, 1.632);
    cylinder(blueSteel, j * 1.681, 3.242, -1.711, 0.216, 0.88);
    for (const y of [2.87, 3.56, 4.091])
      cylinder(steel, j * 1.681, y, -1.711, 0.226, 0.074);
    pipe(amber, 0.055, [
      [j * 1.93, 2.64, -1.06], [j * 1.95, 2.966, -0.97],
      [j * 1.95, 2.966, 0.794], [j * 1.93, 2.64, 0.936],
    ]);
    pipe(blueSteel, 0.094, [
      [j * 1.66, 2.57, -1.238], [j * 1.481, 3.916, -1.146],
      [j * 1.31, 4.046, 0.69], [j * 1.256, 3.82, 1.079],
      [j * 1.234, 2.561, 1.184],
    ]);
  }
  for (const z of [1.91, -2.47]) {
    const j = Math.sign(z);
    cylinder(carbon, 0, 2.29, z - j * 0.206, 0.774, 0.571, "z", 0.774, 32);
    ring(steel, 0, 2.29, z + j * 0.062, 0.64, 0.069);
    ring(ochre, 0, 2.29, z + j * 0.096, 0.517, 0.038);
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI / 6;
      add(n % 3 ? blueSteel : amber, new T.BoxGeometry(0.174, 0.145, 0.136),
        Math.sin(a) * 0.68, 2.29 + Math.cos(a) * 0.68, z + j * 0.102, 0, 0, -a);
      add(iron, new T.BoxGeometry(0.147, 0.359, 0.05),
        Math.sin(a) * 0.279, 2.29 + Math.cos(a) * 0.279, z + j * 0.106, 0, 0, -a + 0.31);
    }
  }
}

export function bulldozer() {
  const root = new T.Group();
  assembly(root, "crusher", [0, 0, 0], (kit) => {
    runningGear(kit);
    carriage(kit);
    blade(kit);
  }, alloy);
  bladeSkin(root);
  stencils(root);
  crawlers(root);
  assembly(root, "rangefinder", [0, 0, 0], ({ round, cylinder }) => {
    for (const j of sides) {
      round(0xff310c, j * 0.59, 3.382, 1.196, 0.948, 0.088, 0.049, 0.017, 0, 0, 0.105 * j);
      round(0xffd48b, j * 1.476, 2.343, 1.816, 0.546, 0.126, 0.036);
      round(0xff4015, j * 1.456, 1.909, -2.591, 0.743, 0.098, 0.054);
    }
    cylinder(0xff4817, 0, 3.355, 1.206, 0.157, 0.087, "z");
    cylinder(0xffebe1, 0, 3.355, 1.255, 0.082, 0.034, "z");
  }, lit);
  const optic = glow(0xff2200, 1.63);
  optic.position.set(0, 3.355, 1.31);
  root.add(optic);
  const core = new T.Group();
  core.name = "reactor";
  core.visible = false;
  root.add(core);
  assembly(core, "heat", [0, 2.29, 0], ({ cylinder, ring }) => {
    for (const z of [1.91, -2.47]) {
      const j = Math.sign(z);
      ring(0xff4900, 0, 0, z + j * 0.173, 0.485, 0.058);
      cylinder(0xff6c13, 0, 0, z + j * 0.186, 0.392, 0.097, "z");
      cylinder(0xfff4af, 0, 0, z + j * 0.229, 0.302, 0.065, "z");
      const flare = glow(0xff5500, 3.34);
      flare.position.set(0, 2.29, z + j * 0.326);
      core.add(flare);
    }
  }, lit);
  const warning = new T.Mesh(
    new T.PlaneGeometry(4, 30),
    new T.MeshBasicMaterial({
      color: 0xff2b14, transparent: true, opacity: 0.33, depthWrite: false,
    }),
  );
  warning.rotation.x = -Math.PI / 2;
  warning.position.set(0, 0.092, 16);
  warning.name = "lane";
  root.add(warning);
  return root;
}

export function updateBulldozer(root, distance, open) {
  if (distance > 0) {
    const belt = root.getObjectByName("treads");
    roll(belt, belt.userData.travel + distance);
  }
  if (open) {
    const heat = root.getObjectByName("heat");
    const pulse = 1 + 0.09 * Math.sin(open * 14);
    heat.scale.set(pulse, pulse, 1);
  }
}

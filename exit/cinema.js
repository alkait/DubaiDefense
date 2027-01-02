import * as T from "three";
import { paint } from "./scenery";
import { assembly, alloy } from "../geometry";

const wine = 0x781d32, brass = 0xc28c46, ink = 0x131a27, jade = 0x093e46;
const gold = 0xffc771, pearl = 0xffefca, neon = 0x59ead5;

// The four channel letters share one extrusion. Their enamel returns and
// luminous faces use separate materials so power can cut out mid-shot.
function letters(root) {
  const path = (x, pairs) => new T.Shape(
    pairs.map(([u, v]) => new T.Vector2(x + u, v)),
  );
  const R = path(-4.25, [[0, 0], [0, 2], [1.02, 2]]);
  R.bezierCurveTo(-2.16, 2, -2.14, 0.87, -2.91, 0.69);
  R.lineTo(-2.27, 0).lineTo(-2.99, 0).lineTo(-3.69, 0.89);
  R.lineTo(-3.69, 1.06).lineTo(-3.26, 1.06);
  R.bezierCurveTo(-2.85, 1.06, -2.85, 1.56, -3.26, 1.56);
  R.lineTo(-3.74, 1.56).lineTo(-3.74, 0);
  const O = new T.Shape();
  O.absarc(-1.13, 1, 1.025, 0, Math.PI * 2);
  const aperture = new T.Path();
  aperture.absarc(-1.13, 1, 0.537, 0, Math.PI * 2, true);
  O.holes.push(aperture);
  const X = path(-0.16, [
    [0, 0], [0.752, 1.02], [0.035, 2], [0.66, 2], [1.08, 1.39],
    [1.51, 2], [2.105, 2], [1.40, 1.02], [2.17, 0], [1.51, 0],
    [1.08, 0.628], [0.63, 0],
  ]);
  const Y = path(2.08, [
    [0.84, 0], [0.84, 0.77], [0, 2], [0.64, 2], [1.11, 1.245],
    [1.59, 2], [2.2, 2], [1.37, 0.77], [1.37, 0],
  ]);
  const shape = new T.ExtrudeGeometry([R, O, X, Y], {
    depth: 0.18, bevelThickness: 0.042, bevelSize: 0.026,
    bevelSegments: 2, curveSegments: 22,
  });
  // Group all the caps first, then the bevels for two draws total.
  const indices = [];
  const groups = shape.groups.slice();
  shape.clearGroups();
  for (const id of [0, 1]) {
    const start = indices.length;
    for (const group of groups) {
      if (group.materialIndex !== id) continue;
      for (let i = 0; i < group.count; i++) indices.push(group.start + i);
    }
    shape.addGroup(start, indices.length - start, id);
  }
  shape.setIndex(indices);
  const caps = new T.MeshBasicMaterial({ color: pearl });
  const sign = new T.Mesh(shape, [caps, new T.MeshStandardMaterial({
    color: brass, metalness: 0.36, roughness: 0.45,
  })]);
  sign.rotation.y = Math.PI;
  sign.position.set(40, 5.62, 78.37);
  sign.name = "Roxy channel letters";
  root.add(sign);
  return caps;
}

function lightbox(j) {
  const map = paint(1024, 192, (g, w, h) => {
    const glass = g.createLinearGradient(0, 0, 0, h);
    glass.addColorStop(0, "#061b27");
    glass.addColorStop(0.45, "#165055");
    glass.addColorStop(1, "#092330");
    g.fillStyle = glass;
    g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.fillStyle = "#ffdc96";
    for (const side of [-1, 1]) {
      g.save();
      g.translate(410 * side, 0);
      for (let k = 0; k < 8; k++) {
        g.rotate(Math.PI / 4);
        g.fill(new Path2D("M-6 0 L0 " + (k % 2 ? 51 : 26) + " L6 0Z"));
      }
      g.restore();
    }
    const title = j > 0 ? "C I N E M A S" : "روكسي";
    g.font = j > 0 ? "900 112px Arial" : "bold 150px Arial";
    g.scale((j > 0 ? 618 : 486) / g.measureText(title).width, 1);
    g.textAlign = "center";
    g.fillStyle = "#ffedc1";
    g.shadowColor = "#ffd16080";
    g.shadowBlur = 12;
    g.fillText(title, 0, j > 0 ? 40 : 28);
  });
  return new T.MeshBasicMaterial({ map });
}

// One continuous printed fan across the linked steel laths. Recessed
// seams and beveled edges are geometry, visible from the release camera.
function grille(root) {
  const map = paint(2048, 920, (g, w, h) => {
    const enamel = g.createLinearGradient(0, 0, w, 0);
    for (const [t, c] of [[0, "#13232d"], [0.18, "#447277"], [0.5, "#193447"],
      [0.82, "#447277"], [1, "#13232d"]]) enamel.addColorStop(t, c);
    g.fillStyle = enamel;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    for (const j of [-1, 1]) {
      g.save();
      g.scale(j, 1);
      for (let b = 0; b < 5; b++) {
        const y = 92 * b - 196;
        g.fillStyle = "#d2b378";
        g.beginPath();
        g.moveTo(238, y);
        g.lineTo(832 - 91 * b, y);
        g.lineTo(777 - 91 * b, y + 26);
        g.lineTo(238, y + 26);
        g.fill();
      }
      for (const x of [96, 118, 152]) {
        g.fillStyle = "#101d27";
        g.fillRect(1024 - x, -460, 6, 920);
      }
      g.restore();
    }
    g.beginPath();
    g.arc(0, 0, 288, 0, Math.PI * 2);
    g.fillStyle = "#152530";
    g.fill();
    g.strokeStyle = "#efc67f";
    for (const r of [252, 270]) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.lineWidth = r === 252 ? 9 : 4;
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = i % 2 ? "#ce9853" : "#ffdc8d";
      g.fill(new Path2D("M-158 -126 Q-68 -235 75 -189 L-55 -31Z"));
    }
    g.restore();
    for (let i = 0; i < 20; i++) {
      const y = i * 46;
      g.fillStyle = "#040c17ad";
      g.fillRect(0, y, w, 6);
      g.fillStyle = "#fff7d958";
      g.fillRect(0, y + 6, w, 3);
      for (const x of [43, 186, w - 186, w - 43]) {
        g.fillStyle = "#10202a";
        g.beginPath();
        g.arc(x, y + 23, 7, 0, 2 * Math.PI);
        g.fill();
        g.fillStyle = "#a6a894";
        g.fillRect(x - 4, y + 18, 8, 6);
      }
    }
  });
  const shutter = new T.Group();
  root.add(shutter);
  const panel = new T.PlaneGeometry(10.52, 4.7, 1, 80);
  const pos = panel.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, [0.078, 0.135, 0.132, 0.126][(i >> 1) % 4]);
  panel.computeVertexNormals();
  const surface = new T.Mesh(panel, new T.MeshLambertMaterial({
    map, side: T.DoubleSide,
  }));
  surface.position.set(40, 2.37, 83);
  surface.rotation.y = Math.PI;
  shutter.add(surface);
  assembly(shutter, "shutter bottom bar", [40, 0.14, 82.88], ({ add }) => {
    add(ink, new T.BoxGeometry(10.48, 0.222, 0.22));
    add(brass, new T.BoxGeometry(10.43, 0.052, 0.094), 0, 0.046, -0.11);
    for (let j of [-1, 1]) {
      add(ink, new T.BoxGeometry(1.52, 0.291, 0.25), j * 3.9, 0.042, -0.052);
      for (let i = 0; i < 6; i++)
        add(gold, new T.BoxGeometry(0.131, 0.251, 0.026), j * (3.31 + i * 0.235),
          0.04, -0.181, 0, 0, j * 0.53);
    }
  }, alloy);
  return shutter;
}

export function cinema(kit, power) {
  const { root, wall, box } = kit;
  const caps = letters(root), ivory = caps.color.clone(), panels = [];
  function marquee() {
    caps.color.copy(power.color).multiply(ivory);
    for (const panel of panels) panel.color.copy(power.color);
  }
  box(40, 4.93, 81.3, 31, 0.4, 5.8, ink);
  box(40, 6.49, 80.55, 30.7, 2.87, 3.78, jade);
  box(40, 6.59, 78.6, 11.3, 3.3, 0.42, wine);
  // Housing conceals the shutter when the survivors clear the threshold.
  box(40, 6.8, 83, 10.62, 4.06, 0.96, ink);
  for (const y of [4.89, 5.17, 7.86]) {
    box(40, y, 78.34, 31, 0.178, 0.39, brass);
    box(40, y, 78.13, 30.94, 0.057, 0.052, y === 4.89 ? neon : gold, power);
  }
  for (let k = 0; k < 3; k++) {
    const w = 11.65 - k * 2.4;
    box(40, 8.06 + k * 0.195, 78.46, w, 0.25, 0.61, brass);
    box(40, 8.06 + k * 0.195, 78.14, w, 0.068, 0.07, gold, power);
  }
  for (let i = -18; i <= 18; i++) {
    const x = 40 + i * 0.81;
    box(x, 4.725, 81.19, 0.107, 0.069, 5.12, brass);
    for (let j = 0; j < 5; j++)
      box(x, 4.669, 79 + j, 0.124, 0.082, 0.124, pearl, power);
  }
  for (const j of [-1, 1]) {
    wall(40 + j * 10.2, 83, 10, 1.4);
    box(40 + j * 10.2, 3.99, 83, 10, 8, 1.37, wine);
    const x = 40 + j * 9;
    box(x, 2.51, 82, 6.63, 3.61, 0.205, brass);
    box(x, 2.51, 81.91, 6.48, 3.48, 0.107, gold, power);
    for (let i = 0; i < 8; i++) {
      const u = 40 + j * (12.64 + 0.326 * i);
      const h = 4.32 - i * 0.25;
      box(u, 2.37, 82.02, 0.144, h, 0.72, brass);
      box(u, 2.37, 81.62, 0.054, h - 0.19, 0.11, neon, power);
    }
    const rail = 40 + j * 5.43;
    box(rail, 2.395, 82.45, 0.478, 4.79, 1.35, ink);
    for (const edge of [-0.195, 0.195])
      box(rail + edge, 2.39, 81.762, 0.07, 4.78, 0.074, brass);
    for (let k = 0; k < 3; k++) {
      box(rail, 1.08 + k * 1.24, 81.711, 0.13, 1.07, 0.127, gold, power);
      box(rail, 0.45 + k * 1.24, 81.71, 0.441, 0.098, 0.177, brass);
    }
    for (let k = 0; k < 3; k++) {
      const u = 40 + j * (5.47 + 0.321 * k);
      box(u, 6.52, 78.28, 0.261, 3.91 - 0.442 * k, 0.66, brass);
      box(u, 6.52, 77.939, 0.08, 3.79 - 0.442 * k, 0.07, neon, power);
      for (const y of [5.59, 7.44])
        box(x + 1.56 * j, y + (y > 6 ? 1 : -1) * k * 0.133,
          78.529, 8.4, 0.048, 0.319, k === 0 ? neon : brass, k === 0 ? power : undefined);
    }
    const panel = lightbox(j);
    panels.push(panel);
    box(x + j * 1.56, 6.514, 78.56, 8.3, 1.51, 0.11, 0xffffff, panel, Math.PI);
  }
  const gate = wall(40, 83, 10.55, 0.31);
  // Exposed actuator housings on either side of the grille. They only
  // energize with the main breaker. Shooting both bypasses the manual crank.
  const bolts = [-1,1].map(side => {
    const m = new T.Group();
    root.add(m);
    m.visible = false;
    m.position.set(40 + 3.84*side, 1.65, 82.45);
    assembly(m, "emergency release", [0,0,0], ({add}) => {
      add(ink, new T.BoxGeometry(0.78, 0.97, 0.44),0,0,0.17);
      add(brass, new T.BoxGeometry(0.68, 0.87, 0.066),0,0,-0.08);
      add(ink, new T.CylinderGeometry(0.31,0.32,0.132,12),0,0,-0.16,Math.PI/2);
      add(ink, new T.BoxGeometry(1.1,0.24,0.21),side*0.86,0,0.08);
      for(const j of [-1,1]) for(const k of [-1,1])
        add(pearl, new T.CylinderGeometry(0.037,0.037,0.044,6),j*0.26,k*0.355,-0.13,Math.PI/2);
    },alloy);
    const pin = new T.Mesh(new T.CylinderGeometry(0.237,0.237,0.1,16),
      new T.MeshBasicMaterial({color: 0xff371d}));
    pin.rotation.x = Math.PI/2;
    pin.position.z = -0.26;
    m.add(pin);
    return {m, bolt: true, p: null, broken: false};
  });
  return { shutter: grille(root), gate, marquee, bolts };
}

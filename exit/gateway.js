import * as T from "three";
import { assembly, alloy } from "../geometry";
import { paint } from "./scenery";

const iron = 0x272636, steel = 0x778291, bronze = 0xb97941;
const enamel = 0x9c231b, ivory = 0xffedbe, neon = 0xff8a3e;
const sides = [-1, 1];

// The same outlines drive the shadow on the enamel and the actual raised
// channel letters. Coordinates are in tenths of the cap height, from the foot.
const letters = {
  L: [[0,0],[0,10],[2.3,10],[2.3,2.1],[6.5,2.1],[6.5,0]],
  A: [[0,0],[1.85,10],[5.5,10],[7.35,0],[5.05,0],[4.7,2.15],[2.65,2.15],[2.3,0]],
  S: [[1.25,0],[0,1.25],[0,3.24],[2.35,3.24],[2.35,2],[4.75,2],
    [4.75,4],[1.19,4],[0,5.19],[0,8.8],[1.2,10],[5.9,10],[7.1,8.8],
    [7.1,6.76],[4.75,6.76],[4.75,8],[2.35,8],[2.35,6],[5.91,6],[7.1,4.81],
    [7.1,1.25],[5.85,0]],
  T: [[2.33,0],[2.33,7.9],[0,7.9],[0,10],[7,10],[7,7.9],[4.67,7.9],[4.67,0]],
  E: [[0,0],[0,10],[6.8,10],[6.8,8],[2.35,8],[2.35,6],[6.13,6],
    [6.13,4],[2.35,4],[2.35,2],[6.8,2],[6.8,0]],
  X: [[0,0],[2.27,5],[0,10],[2.63,10],[3.72,7.03],[4.88,10],[7.5,10],
    [5.19,5],[7.5,0],[4.88,0],[3.72,3.02],[2.63,0]],
  I: [[0,0],[0,2],[1.55,2],[1.55,8],[0,8],[0,10],[5.45,10],[5.45,8],
    [3.9,8],[3.9,2],[5.45,2],[5.45,0]],
};
function word(text, center) {
  const widths = [...text].map((c) => Math.max(...letters[c].map(([x]) => x)));
  const scale = 4.58 / (widths.reduce((a, b) => a + b) + 3.6);
  let start = center - 2.29;
  return [...text].map((c, i) => {
    const points = (pairs) => pairs.map(([x, y]) =>
      new T.Vector2(start + x * scale + (y - 5) * 0.017, (y - 5) * 0.143));
    const glyph = new T.Shape(points(letters[c]));
    if (c === "A")
      glyph.holes.push(new T.Path(points([[2.94,4.03],[4.41,4.03],[3.67,8.2]])));
    start += (widths[i] + 1.2) * scale;
    return glyph;
  });
}

function faceplate(glyphs, lamps) {
  const width = 12.38, height = 2.45;
  const map = paint(2048, 416, (g, w, h) => {
    const red = g.createLinearGradient(0, 0, 0, h);
    red.addColorStop(0, "#551521");
    red.addColorStop(0.2, "#b42823");
    red.addColorStop(0.7, "#9b181e");
    red.addColorStop(1, "#420f20");
    g.fillStyle = red;
    g.fillRect(0, 0, w, h);
    // Small chips and hairline scratches use a local seed, independent of spawns.
    let seed = 1492;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 8700; i++) {
      g.fillStyle = i % 3 ? "#210d152f" : "#ffce9833";
      g.fillRect(random() * w, random() * h, 1 + 7 * random() ** 4, random() * 3);
    }
    g.translate(w / 2, h / 2);
    g.scale(w / width, -h / height);
    for (const y of [-0.89, 0.89]) {
      g.fillStyle = "#f5a963";
      g.fillRect(-5.81, y, 11.62, 0.022);
    }
    for (const [x, y] of lamps) {
      const aura = g.createRadialGradient(x, y, 0, x, y, 0.245);
      aura.addColorStop(0, "#fff9b8");
      aura.addColorStop(0.36, "#ff7119d4");
      aura.addColorStop(1, "#ff380000");
      g.fillStyle = aura;
      g.fillRect(x - 0.25, y - 0.25, 0.5, 0.5);
    }
    g.shadowColor = "#ff8c34";
    g.shadowBlur = 27;
    g.fillStyle = "#4b111c";
    g.lineWidth = 0.05;
    g.strokeStyle = "#611324";
    for (const glyph of glyphs) {
      g.beginPath();
      for (const { x, y } of glyph.getPoints()) g.lineTo(x + 0.049, y - 0.077);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });
  return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map }));
}

function plate(points, depth, bevel = 0.015) {
  const shape = points instanceof T.Shape ? points : new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)));
  return new T.ExtrudeGeometry(shape, {
    depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1,
  });
}

function marquee() {
  const glyphs = [...word("LAST", -3.15), ...word("EXIT", 3.15)];
  const lamps = [];
  for (const j of sides)
    for (let n = 0; n < 14; n++) lamps.push([j * (0.55 + n * 0.4), 1.06], [j * (0.55 + n * 0.4), -1.06]);
  const panel = faceplate(glyphs, lamps);
  const diamond = (w, h) => [[0,h],[w,0],[0,-h],[-w,0]];
  assembly(panel, "marquee trim", [0,0,0], ({ add, round }) => {
    for (const glyph of glyphs) add(bronze, plate(glyph, 0.106, 0.033));
    add(iron, plate(diamond(0.773, 1.82), 0.16, 0.041));
    add(bronze, plate(diamond(0.725, 1.73), 0.08), 0,0,0.18);
    add(0x0b4751, plate(diamond(0.67, 1.59), 0.06), 0,0,0.262);
    for (const j of sides) {
      for (let k = -1; k <= 1; k++) {
        const w = k === 0 ? 1.49 : 1.13;
        round(iron, j * (5.57 + w / 2), k * 0.428, 0.05, w, 0.35, 0.26, 0.085);
        round(bronze, j * (5.57 + w / 2), k * 0.428, 0.18, w, 0.27, 0.11, 0.049);
      }
    }
  }, alloy);
  assembly(panel, "illuminated lettering", [0,0,0], ({ add, round }) => {
    // A centimetre of standoff avoids z-fighting from the far end of the street.
    for (const glyph of glyphs) add(ivory, new T.ShapeGeometry(glyph), 0,0,0.155);
    // Compass rose and turquoise neon on the fins.
    add(0xffb146, plate(diamond(0.603, 1.31), 0.02), 0,0,0.334);
    add(0x0f4751, plate(diamond(0.543, 1.21), 0.02), 0,0,0.369);
    add(ivory, plate([[0,0.93],[0.09,0.139],[0.43,0],[0.09,-0.139],
      [0,-0.93],[-0.09,-0.139],[-0.43,0],[-0.09,0.139]], 0.02), 0,0,0.405);
    for (const j of sides) {
      for (let k = -1; k <= 1; k++) {
        const w = k === 0 ? 1.49 : 1.13;
        round(0x74f7e8, j * (5.57 + w / 2), k * 0.428, 0.239, w - 0.14, 0.113, 0.042, 0.021);
      }
      round(neon, 0, j * 1.285, 0, 12.17, 0.039, 0.044);
    }
    for (const [x, y] of lamps)
      add(0xffedac, new T.SphereGeometry(0.065, 7, 4, 0, Math.PI), x, y, 0.002);
  }, new T.MeshBasicMaterial({ vertexColors: true }));
  return panel;
}

export function gateway({ root, box, beam, lit, pool }) {
  const sign = new T.Group();
  sign.name = "LAST EXIT";
  sign.position.set(0, 7.2, -59);
  root.add(sign);
  assembly(sign, "enamel lightbox", [0,0,0], ({ add, round }) => {
    round(iron, 0, 0, 0, 12.86, 2.79, 0.86, 0.155);
    round(bronze, 0, 0, 0, 12.61, 2.65, 0.89, 0.086);
    round(enamel, 0, 0, 0, 12.49, 2.5, 0.93, 0.046);
    // A return between the two diamond caps, visible when passing underneath.
    add(iron, plate([[0,1.79],[0.74,0],[0,-1.79],[-0.74,0]], 0.98), 0,0,-0.49);
  }, alloy);
  const front = marquee();
  front.position.z = 0.48;
  const back = front.clone();
  back.position.z *= -1;
  back.rotation.y = Math.PI;
  sign.add(front, back);

  for (const j of sides) {
    const x = 6 * j;
    pool(x, -59, 4, 0xf98743);
    box(x, 0.25, -59, 0.92, 0.5, 0.91, 0x655d60);
    box(x, 0.947, -59, 0.76, 0.945, 0.74, enamel);
    box(x, 5.42, -59, 0.85, 0.82, 0.85, enamel);
    for (const y of [0.52, 1.38, 5.05, 5.76]) box(x, y, -59, 0.885, 0.103, 0.884, bronze);
    for (const side of sides) {
      const z = -59 + side * 0.278;
      for (const corner of sides)
        box(x + corner * 0.276, 3.2, z, 0.117, 3.8, 0.116, steel);
      for (let i = 0; i < 6; i++) {
        const dx = i % 2 ? -0.264 : 0.264, y = 1.38 + i * 0.614;
        beam([x - dx, y, z], [x + dx, y + 0.614, z], 0.088, bronze);
        beam([x + side * 0.27, y, -59 - dx], [x + side * 0.27, y + 0.614, -59 + dx], 0.085, iron);
      }
      beam([x, 4.55, z], [x - j * 1.44, 5.9, z], 0.195, iron);
      beam([x, 4.55, z + side * 0.105], [x - j * 1.44, 5.9, z + side * 0.105], 0.052, neon, lit);
      for (let k = -1; k <= 1; k++) box(x, 5.41 + k * 0.155, -59 + side * 0.432, 0.54, 0.058, 0.03, ivory, lit);
      box(x, 0.94, -59 + side * 0.379, 0.48, 0.47, 0.025, iron);
      for (let k = -1; k <= 1; k++) box(x + k * 0.13, 0.94, -59 + side * 0.399, 0.048, 0.29, 0.025, neon, lit, 0, -0.28);
    }
  }
}

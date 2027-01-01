import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const dark = 0x131b2b,
  steel = 0x485369,
  white = 0xdce0e2,
  orange = 0xff5412,
  red = "#ff2800",
  ice = "#62ffff";
const glowCanvas = document.createElement("canvas");
glowCanvas.width = glowCanvas.height = 128;
let ctx = glowCanvas.getContext("2d"),
  gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
["#ffffffff", "#ffffff66", "#ffffff22", "#ffffff08", "#ffffff00"].forEach(
  (c, i) => gradient.addColorStop(i / 4, c),
);
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 128, 128);
let map = new T.CanvasTexture(glowCanvas);
export function glow(color, size) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.scale.setScalar(size);
  return s;
}
function build(draw) {
  let group = new T.Group(),
    parts = {};
  function add(geo, c, x, y, z, a = 0, b = 0, d = 0) {
    if (geo.index) geo = geo.toNonIndexed();
    geo.rotateX(a);
    geo.rotateY(b);
    geo.rotateZ(d);
    geo.translate(x, y, z);
    (parts[c] ??= []).push(geo);
  }
  draw(
    (x, y, z, w, h, l, c, d = 0, a = 0, b = 0) =>
      add(
        new RoundedBoxGeometry(
          w,
          h,
          l,
          1,
          Math.min(0.065, w * 0.17, h * 0.17, l * 0.17),
        ),
        c,
        x,
        y,
        z,
        a,
        b,
        d,
      ),
    (x, y, z, r, h, c, a = 0) =>
      add(new T.CylinderGeometry(r, r, h, 20), c, x, y, z, a),
    (x, y, z, c, w) => {
      let s = glow(c, w);
      s.position.set(x, y, z);
      group.add(s);
    },
  );
  for (let [c, list] of Object.entries(parts)) {
    let mat = c.startsWith("#")
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshStandardMaterial({
          color: +c,
          metalness: 0.33,
          roughness: 0.46,
        });
    group.add(new T.Mesh(mergeGeometries(list), mat));
  }
  return group;
}
export const gun = build((box, tube) => {
  box(0, 0, 0, 0.53, 0.58, 2.3, dark);
  box(0, 0.23, -0.45, 0.49, 0.27, 1.8, steel);
  tube(0, 0.1, -1.6, 0.17, 0.86, dark, 1.571);
  box(0, 0.05, 0.58, 0.59, 0.5, 1.15, white);
  box(0, 0.05, 0.92, 0.61, 0.51, 0.15, orange);
  box(0, 0.07, 1.17, 0.41, 0.23, 0.03, dark);
  box(0, 0.07, 1.19, 0.3, 0.05, 0.02, ice);
  for (let i = 0; i < 10; i++)
    box(0, 0.39, -1.22 + i * 0.12, 0.36, 0.07, 0.072, dark);
  for (let j of [-1, 1]) {
    box(j * 0.28, 0.02, -0.54, 0.12, 0.49, 1, orange);
    box(j * 0.226, 0.57, 0.12, 0.067, 0.4, 0.17, dark, -j * 0.18);
    box(j * 0.22, 0.5, 0.22, 0.04, 0.09, 0.035, ice);
    for (let i = 0; i < 5; i++)
      box(0.34 * j, 0.05, -0.84 + i * 0.15, 0.02, 0.28, 0.073, dark, 0, 0.3);
  }
  box(0, 0.78, 0.12, 0.43, 0.07, 0.17, dark);
  box(-0.36, -0.32, -0.65, 0.36, 0.42, 0.68, steel);
  box(-0.59, -0.69, 0.01, 0.51, 0.54, 1.63, dark, -0.45, 0.52, -0.3);
});

// The surveillance machines only appear in the opening transmission.
export const watcher = build((box, tube, light) => {
  const graphite = 0x242932,
    rim = 0x98a4ac;
  box(0, 0, 0, 2.06, 0.88, 1.39, graphite);
  box(0, 0.46, 0, 1.72, 0.21, 1.32, rim);
  box(0, -0.34, 0, 1.83, 0.34, 1.17, steel);
  for (let j of [-1, 1]) {
    box(0.89 * j, 0.23, 0.64, 0.79, 0.29, 0.29, rim, j * 0.31);
    box(0.82 * j, -0.22, 0.62, 0.51, 0.18, 0.27, steel, j * -0.37);
    box(1.62 * j, 0.13, 0, 1.32, 0.32, 0.48, steel, j * 0.29);
    box(1.35 * j, 0.49, -0.38, 0.9, 0.14, 0.67, rim, j * 0.46);
    box(0.81 * j, 0.84, -0.28, 0.043, 0.77, 0.045, steel, -j * 0.26);
    tube(2.18 * j, 0.37, 0, 0.732, 0.54, graphite);
    tube(2.18 * j, 0.51, 0, 0.778, 0.21, rim);
    tube(2.18 * j, 0.23, 0, 0.754, 0.048, "#ff210d");
    tube(2.18 * j, 0.073, 0, 0.55, 0.18, steel);
    tube(2.18 * j, -0.032, 0, 0.51, 0.07, "#ff1503");
    for (let slot = 0; slot < 12; slot++) {
      const a = (slot * Math.PI) / 6;
      box(
        2.18 * j + 0.73 * Math.sin(a),
        0.35,
        0.73 * Math.cos(a),
        0.16,
        0.14,
        0.022,
        dark,
        0,
        0,
        a,
      );
    }
    for (let n = 0; n < 4; n++)
      box(
        (1.04 + n * 0.11) * j,
        0.04 + n * 0.034,
        0.25,
        0.049,
        0.2,
        0.06,
        dark,
        j * 0.29,
      );
    light(2.18 * j, -0.09, 0.21, "#ff1803", 1.4);
    box(1.35 * j, -0.35, 0.02, 0.17, 0.89, 0.32, graphite, j * 0.36);
    box(1.54 * j, -0.75, 0.16, 0.51, 0.49, 0.81, steel);
    for (let k of [-1, 1]) {
      tube(
        1.54 * j + 0.128 * k,
        -0.74,
        0.73,
        0.111,
        0.71,
        graphite,
        Math.PI / 2,
      );
      tube(
        1.54 * j + 0.128 * k,
        -0.74,
        1.08,
        0.066,
        0.03,
        "#fa200d",
        Math.PI / 2,
      );
    }
  }
  box(0, 0.06, 0.74, 1.55, 0.095, 0.08, "#ff1900");
  for (let [z, r, c] of [
    [0.84, 0.58, graphite],
    [0.96, 0.5, rim],
    [1.01, 0.435, graphite],
  ])
    tube(0, 0.055, z, r, 0.09, c, Math.PI / 2);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    box(
      0.47 * Math.cos(a),
      0.055 + 0.47 * Math.sin(a),
      1.01,
      0.064,
      0.035,
      0.035,
      dark,
      a,
    );
  }
});
// Independently powered optics stay visible before the chassis is exposed.
const lens = build((box, tube, light) => {
  for (let [z, r, c] of [
    [1.074, 0.329, "#ff1500"],
    [1.095, 0.26, 0x410000],
    [1.12, 0.214, "#ff3005"],
    [1.14, 0.108, "#fff3c2"],
  ])
    tube(0, 0.055, z, r, 0.09, c, Math.PI / 2);
  light(0, 0.055, 1.26, "#ff0a00", 2.73);
});
lens.name = "lens";
const flare = glow("#ff1a06", 1);
flare.position.set(0, 0.055, 1.27);
flare.scale.set(4.6, 0.125, 1);
lens.add(flare);
watcher.add(lens);

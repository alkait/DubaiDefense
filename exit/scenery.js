import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function paint(w, h, fn) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  fn(canvas.getContext("2d"), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function scenery(root) {
  const lit = new T.MeshBasicMaterial(),
    stone = new T.MeshLambertMaterial();
  const glass = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const boxShape = new T.BoxGeometry(),
    postShape = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const ballShape = new T.SphereGeometry(0.5, 10, 8);
  const softShape = new RoundedBoxGeometry(1, 1, 1, 1, 0.09);
  const halo = new T.MeshBasicMaterial({
    map: paint(96, 96, (g) => {
      const gradient = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      gradient.addColorStop(0, "#ffffffa0");
      gradient.addColorStop(0.42, "#ffffff43");
      gradient.addColorStop(1, "#ffffff00");
      g.fillStyle = gradient;
      g.fillRect(0, 0, 96, 96);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const batches = new Map(),
    obj = new T.Object3D(),
    signs = new Map(),
    walls = [];
  let seed = 20;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function box(
    x,
    y,
    z,
    w,
    h,
    d,
    color,
    mat = stone,
    angle = 0,
    tilt = 0,
    shape = boxShape,
    rx = 0,
  ) {
    const key = shape.uuid + mat.uuid;
    if (!batches.has(key)) batches.set(key, { shape, mat, list: [] });
    obj.rotation.set(rx, angle, tilt, "YXZ");
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    batches.get(key).list.push([obj.matrix.clone(), color]);
  }
  function wall(x, z, w, d, angle = 0) {
    const b = { x, z, w, d, angle };
    walls.push(b);
    return b;
  }
  function beam(a, b, r, color, mat) {
    const [x, y, z] = a,
      [u, v, w] = b;
    box(
      (x + u) / 2,
      (y + v) / 2,
      (z + w) / 2,
      Math.hypot(u - x, v - y, w - z),
      r,
      r,
      color,
      mat,
      Math.atan2(z - w, u - x),
      Math.atan2(v - y, Math.hypot(u - x, w - z)),
    );
  }
  function sign(
    x,
    y,
    z,
    width,
    height,
    txt,
    angle = 0,
    bg = "#201924",
    fg = "#fff4db",
  ) {
    const key = txt + bg + fg;
    if (!signs.has(key)) {
      const map = paint(1024, 192, (g) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, 1024, 192);
        g.fillStyle = fg;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "900 117px Arial";
        g.fillText(txt, 512, 102, 962);
        g.strokeStyle = fg + "85";
        g.lineWidth = 3;
        g.strokeRect(8, 8, 1008, 176);
      });
      signs.set(key, new T.MeshBasicMaterial({ map }));
    }
    box(x, y, z, width, height, 0.11, 0xffffff, signs.get(key), angle);
  }
  function post(x, y, z, r, h, color, mat) {
    box(x, y, z, r, h, r, color, mat, 0, 0, postShape);
  }
  function bulb(x, y, z, d = 0.17, c = 0xffd99b) {
    box(x, y, z, d, d * 1.22, d, c, lit, 0, 0, ballShape);
  }
  function pool(x, z, r, c = 0xff9238) {
    box(x, 0.044, z, r, 0.002, r, c, halo);
  }
  const leafCard = new T.PlaneGeometry(1, 1);
  const canopy = new T.MeshLambertMaterial({
    alphaTest: 0.42,
    side: T.DoubleSide,
    map: paint(256, 256, (g) => {
      for (let i = 0; i < 880; i++) {
        const a = random() * 6.28,
          r = Math.sqrt(random()) * 112;
        g.fillStyle = ["#9fb27e", "#eff0d9", "#677a51", "#dee7b8", "#879a65"][
          i % 5
        ];
        g.beginPath();
        g.ellipse(
          128 + Math.cos(a) * r,
          128 + Math.sin(a) * r,
          5 + random() * 10,
          3 + random() * 5,
          a + random(),
          0,
          7,
        );
        g.fill();
      }
    }),
  });
  function tree(x, z, s = 1, inside = false) {
    wall(x, z, s * 2.15, s * 2.15);
    post(x, 0.47, z, 2.65 * s, 0.94, 0x845237);
    post(x, 0.98, z, 2.75 * s, 0.08, 0xd19c5a);
    post(x, 1.05, z, s * 2.5, 0.13, 0x33482c);
    post(x, 2.65, z, s * 0.41, 3.65, 0x6c4633);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39,
        dx = Math.sin(a) * s,
        dz = Math.cos(a) * s;
      const y = 4 + (i % 4) * 0.58;
      beam([x, 2.55, z], [x + dx * 1.56, y, z + dz * 1.56], 0.13, 0x664838);
      for (let j = 0; j < 4; j++) {
        const col = inside
          ? [0x689546, 0x7f9c40, 0x9aae49]
          : [0x2d7634, 0x498145, 0x79a447];
        box(
          x + dx * (1.3 + random()),
          y + random() * 0.875,
          z + dz * (1.2 + random()),
          s * (2.05 + random()),
          s * (1.6 + random()),
          1,
          col[(j + i) % 3],
          canopy,
          a + j * 1.5,
          random(),
          leafCard,
          random() * 0.94 - 0.45,
        );
      }
    }
    if (!inside)
      for (let i = 0; i < 22; i++)
        bulb(
          x + Math.sin(i) * 0.24 * s,
          1.2 + 0.104 * i,
          z + Math.cos(i) * 0.24 * s,
          0.085,
        );
  }
  function string(a, b, y) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    let prev;
    const count = Math.ceil(Math.hypot(dx, dz) / 1.2);
    for (let i = 0; i <= count; i++) {
      const f = i / count,
        x = a[0] + dx * f,
        z = a[1] + dz * f,
        v = y - Math.sin(f * Math.PI) * 0.88;
      if (prev) beam(prev, [x, v, z], 0.036, 0x191526);
      post(x, v - 0.064, z, 0.063, 0.135, 0x2d2425);
      bulb(x, v - 0.183, z, 0.139, 0xffe2a1);
      prev = [x, v, z];
    }
  }
  function instance(shape, mat, list) {
    const mesh = new T.InstancedMesh(shape, mat, list.length);
    list.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(c));
    });
    root.add(mesh);
  }
  function bake() {
    for (const { shape, mat, list } of batches.values()) {
      // Keep small batches together. Separate dense static fittings by area
      // so a close-up at the trucks can cull the mall and its lighting.
      const vertices = shape.index?.count ?? shape.attributes.position.count;
      if (mat.transparent || vertices * list.length < 240000) {
        instance(shape, mat, list);
        continue;
      }
      const areas = new Map();
      for (const item of list) {
        const e = item[0].elements;
        const key = Math.floor(e[12] / 64) + 64 * Math.floor(e[14] / 64);
        if (!areas.has(key)) areas.set(key, []);
        areas.get(key).push(item);
      }
      for (const area of areas.values()) instance(shape, mat, area);
    }
    batches.clear();
  }
  return {
    root,
    lit,
    stone,
    glass,
    box,
    post,
    beam,
    sign,
    bulb,
    pool,
    tree,
    string,
    wall,
    walls,
    bake,
    softShape,
    ballShape,
    random,
  };
}

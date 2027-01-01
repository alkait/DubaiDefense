import * as T from "three";

export function district(id = 0) {
  const root = new T.Group(),
    walls = [],
    sites = [],
    batches = new Map();
  let seed = 787 + id;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const accent = [0xffab45, 0x23fbe0, 0xff5cb3][id],
    stone = [0xcab7aa, 0xffebc3, 0x897eac][id];
  const plain = new T.MeshLambertMaterial(),
    lit = new T.MeshBasicMaterial();
  const cube = new T.BoxGeometry(),
    post = new T.CylinderGeometry(0.5, 0.5, 1, 9);
  function box(
    x,
    y,
    z,
    a,
    b,
    c,
    color,
    mat = plain,
    rot = 0,
    tilt = 0,
    geo = cube,
  ) {
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.rotation.set(0, rot, tilt, "YXZ");
    obj.scale.set(a, b, c);
    obj.updateMatrix();
    const key = mat.uuid + geo.uuid;
    if (!batches.has(key)) batches.set(key, { geo, mat, list: [] });
    batches.get(key).list.push([obj.matrix, color]);
  }
  function wall(x, z, w, d) {
    walls.push({ x, z, w, d });
  }
  function texture(w, h, paint) {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d"));
    let map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  const glass = new T.MeshLambertMaterial({
    map: texture(512, 512, (g) => {
      g.fillStyle = "#161f34";
      g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 64)
        for (let x = 0; x < 512; x += 32) {
          let grad = g.createLinearGradient(0, y, 0, y + 60);
          let on = random() < 0.18;
          grad.addColorStop(0, on ? "#ffe9ac" : "#668ba2");
          grad.addColorStop(1, on ? "#a46845" : "#243149");
          g.fillStyle = grad;
          g.fillRect(x + 2, y + 2, 29, 53);
          g.fillStyle = "#181c3255";
          g.fillRect(x + 2, y + 42, 29, 13);
        }
    }),
  });
  const pavement = texture(512, 512, (g) => {
    g.fillStyle = "#686578";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40000; i++) {
      g.fillStyle = random() < 0.5 ? "#ffffff0f" : "#00000012";
      g.fillRect(random() * 512, random() * 512, 2, 2);
    }
    for (let i = 0; i < 512; i += 128) {
      g.fillStyle = "#222338";
      g.fillRect(i, 0, 2, 512);
      g.fillRect(0, i, 512, 2);
    }
  });
  pavement.wrapS = pavement.wrapT = T.RepeatWrapping;
  pavement.repeat.set(16, 16);
  box(
    0,
    -0.26,
    0,
    128,
    0.5,
    128,
    0xffffff,
    new T.MeshLambertMaterial({ map: pavement, emissive: 0 }),
  );
  box(0, -1.5, 0, 650, 1, 650, 0x207599);
  const bridgeHalf = 11;
  for (let j of [-1, 1]) {
    for (let i of [0, 1]) {
      if (!i && j === -1) {
        // Leave a real opening in the north seawall for the two exit lanes.
        for (const side of [-1, 1]) {
          const x = (side * (63 + bridgeHalf)) / 2;
          box(x, 0.43, -63, 63 - bridgeHalf, 0.86, 0.4, 0x263147);
          box(x, 0.89, -63, 63 - bridgeHalf, 0.065, 0.4, accent, lit);
        }
        continue;
      }
      const edge = (y, b, col, mat) =>
        box(
          i ? 63 * j : 0,
          y,
          i ? 0 : 63 * j,
          i ? 0.4 : 126,
          b,
          i ? 126 : 0.4,
          col,
          mat,
        );
      edge(0.43, 0.86, 0x263147);
      edge(0.89, 0.065, accent, lit);
    }
  }
  function palm(x, z) {
    wall(x, z, 1.5, 1.5);
    box(x, 0.41, z, 1.5, 0.82, 1.5, stone);
    box(x, 0.69, z, 1.55, 0.085, 1.55, accent, lit);
    box(x, 3, z, 0.42, 5, 0.42, 0x765035, plain, 0, 0, post);
    for (let i = 0; i < 14; i++) {
      let a = i * 2.4;
      for (let k = 0; k < 3; k++) {
        let r = (0.48 + k) * (0.73 + (i % 2) * 0.27);
        box(
          x + r * Math.cos(a),
          5.3 + [0.25, 0.4, 0.03][k] + (i % 2) * 0.44,
          z - r * Math.sin(a),
          1.25,
          0.12,
          0.52 - k * 0.09,
          i % 2 ? 0x246258 : 0x438459,
          plain,
          a,
          0.53 - k * 0.55,
        );
      }
    }
  }
  sites.push(
    ...[
      [0, 38],
      [0, -1],
      [-26, -11],
      [19, -17],
      [-17, -2],
      [0, -40],
      [0, -40],
      [0, -40],
      [5, -44],
    ].map(([x, z]) => ({ x, z })),
  );
  const cream = 0xe8e6df,
    brick = 0xc2c3c7,
    trim = 0xf8f8f2,
    blue = 0x16364c;
  function signage(x, y, z, width, height, txt, color = "#102f49") {
    const m = new T.MeshBasicMaterial({
      map: texture(1536, 192, (g) => {
        g.fillStyle = color;
        g.fillRect(0, 0, 1536, 192);
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.font = "bold 109px Arial";
        g.fillText(txt, 768, 137, 1450);
      }),
    });
    box(x, y, z, width, height, 0.16, 0xffffff, m);
  }
  // The causeway runs from the loading bays to the far bank.
  box(0, -0.54, -244, 180, 1, 176, stone);
  box(0, -0.49, -189, bridgeHalf * 2, 1, 276, 0x414657);
  for (let z = -54; z > -250; z -= 7) box(0, 0.019, z, 0.21, 0.015, 3.5, trim);
  for (const side of [-1, 1]) {
    const x = side * bridgeHalf;
    box(x, 0.43, -110, 0.5, 0.86, 94, 0x263147);
    box(x, 0.89, -110, 0.53, 0.065, 94, accent, lit);
    box(x - side, 0.019, -154, 0.16, 0.015, 206, 0xffca62);
    for (let z = -67; z > -157; z -= 16) {
      box(x, 3.5, z, 0.17, 7, 0.17, blue);
      box(x - side, 7, z, 2.15, 0.17, 0.28, blue);
      box(x - side * 1.62, 6.88, z, 0.91, 0.1, 0.32, 0xffefb8, lit);
      box(x, 1, z, 0.56, 0.27, 0.55, 0xffcc5c, lit);
    }
    box(x, 3.6, -110, 0.41, 7.2, 0.41, blue);
    for (let i = 0; i < 4; i++) {
      let height = 18 + ((i * 13 + side * 4) % 31);
      box(
        side * (25 + (i % 2) * 10),
        height / 2,
        -170 - i * 19,
        16,
        height,
        15,
        0xc6d2eb,
        glass,
      );
    }
  }
  box(0, 7.1, -110, 22.5, 0.36, 0.41, blue);
  signage(0, 7.2, -109.6, 16, 2, "↑   EVACUATION ROUTE   ↑", "#107169");
  function wing(x, z, w, d, levels) {
    wall(x, z, w, d);
    for (let i = 0; i < levels; i++) {
      let y = i * 4;
      box(x, y + 2, z, w, 4, d, cream);
      box(x, y + 2.32, z, w + 0.16, 1.84, d + 0.16, 0xa8cbdd, glass);
      box(x, y + 0.97, z, w + 0.45, 0.85, d + 0.45, brick);
      box(x, y + 3.39, z, w + 0.42, 0.23, d + 0.42, trim);
    }
    for (let j of [-1, 1])
      for (let a = -w / 2; a <= w / 2; a += 4)
        box(x + a, levels * 2, z + (j * d) / 2, 0.38, 4 * levels, 0.54, cream);
    box(x, levels * 4, z, w + 0.7, 0.48, d + 0.7, cream);
  }
  for (let j of [-1, 1]) {
    wing(j * 42, 10, 28, 22, j < 0 ? 3 : 6);
    wing(j * 47, -20, 21, 34, 5);
    wing(j * 18, 17, 20, 8, 4);
    wing(j * 48, 47, 17, 22, j < 0 ? 2 : 3);
    for (let z of [28, 39, 50, 60]) palm(j * 13, z);
    for (let z of [-35, -48]) palm(j * 25, z);
    for (let z of [-20, -7, 6]) {
      for (let k of [1, 2]) {
        let x = j * k * 13;
        wall(x, z, 1.16, 1.16);
        box(x, 6, z, 1.18, 12, 1.18, cream, plain, 0, 0, post);
        for (let y of [0.4, 5.4, 10.7])
          box(x, y, z, 1.42, 0.55, 1.42, brick, plain, 0, 0, post);
      }
    }
    for (let z of [22, 28]) {
      wall(j * 7, z, 1, 1);
      box(j * 7, 3.2, z, 1, 6.4, 1, trim, plain, 0, 0, post);
    }
    box(j * 8, 0.015, 41, 0.24, 0.025, 44, 0xf8b33d, lit);
    for (let i = 0; i < 7; i++)
      box(j * 4, 0.02, 32 + i * 0.8, 6, 0.025, 0.41, 0xeeeeec);
  }
  // Pale stone, a recessed curtain wall and an oversailing roof.
  const facade = new T.MeshBasicMaterial({
    map: texture(768, 1024, (g) => {
      let grad = g.createLinearGradient(0, 0, 0, 1024);
      grad.addColorStop(0, "#a2bfce");
      grad.addColorStop(0.48, "#617c8c");
      grad.addColorStop(1, "#243b49");
      g.fillStyle = grad;
      g.fillRect(0, 0, 768, 1024);
      for (let x = 0; x < 768; x += 64)
        for (let y = 0; y < 1024; y += 64) {
          g.fillStyle = random() < 0.5 ? "#f7ecd511" : "#12233112";
          g.fillRect(x, y, 64, 64);
          g.strokeStyle = "#263948";
          g.lineWidth = 2;
          g.strokeRect(x, y, 64, 64);
          g.fillStyle = "#fff6";
          g.fillRect(x, y, 64, 1);
        }
    }),
  });
  box(0, 17, 16, 16, 24, 8, 0xffffff, facade);
  box(0, 29.5, 17, 23, 0.47, 16, trim);
  box(0, 29.02, 17, 22, 0.48, 15, blue);
  for (let i = -4; i <= 4; i++) box(i * 2, 28, 20, 0.16, 2, 0.17, blue);
  for (let j of [-1, 1]) {
    box(j * 8.1, 14.5, 20, 0.89, 29, 1.9, cream);
    box(j * 23, 12.8, 20, 5.7, 25.6, 4, cream);
    box(j * 23.1, 17, 22.02, 1.55, 14, 0.14, 0x97a8b7);
    box(j * 15, 21, 18, 13, 9, 6, trim);
    box(j * 15, 18, 21.13, 12, 11, 0.23, 0xa5b7ae, facade);
    for (let y = 13; y < 24; y += 2)
      box(j * 15, y, 21.36, 12, 0.52, 0.37, trim);
    for (let i = 0; i < 24; i++)
      box(j * (9 + i * 0.47), 24.7, 21.1, 0.18, 2.2, 0.6, 0xaab4be);
  }
  box(0, 5.97, 25, 17, 0.33, 10, cream);
  box(0, 5.75, 25, 17, 0.08, 10, 0xffe0a5, lit);
  // Bilingual illuminated lettering and the four lobes of the hospital crest.
  const identity = new T.MeshBasicMaterial({
    map: texture(2048, 410, (g) => {
      const ivory = g.createLinearGradient(0, 0, 0, 410);
      ivory.addColorStop(0, "#d9d7cc");
      ivory.addColorStop(0.5, "#fffef1");
      ivory.addColorStop(1, "#e3dfce");
      g.fillStyle = ivory;
      g.fillRect(0, 0, 2048, 410);
      function crest(x) {
        g.save();
        g.translate(x, 70);
        g.fillStyle = "#23435d";
        g.beginPath();
        g.moveTo(-113, 0);
        g.lineTo(113, 0);
        g.lineTo(113, 141);
        g.bezierCurveTo(113, 190, 63, 241, 0, 270);
        g.bezierCurveTo(-63, 241, -113, 190, -113, 141);
        g.closePath();
        g.fill();
        g.fillStyle = "#fffbea";
        for (let j of [-1, 1])
          for (let k of [-1, 1]) {
            g.save();
            g.translate(j * 9, 109 + k * 9);
            g.scale(j, k);
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(0, 52);
            g.bezierCurveTo(0, 105, 74, 90, 75, 42);
            g.bezierCurveTo(110, 10, 73, 0, 46, 0);
            g.fill();
            g.restore();
          }
        g.restore();
      }
      crest(150);
      crest(1895);
      g.fillStyle = "#233d53";
      g.textAlign = "center";
      g.shadowBlur = 4;
      g.shadowColor = "#10243055";
      g.shadowOffsetY = 4;
      g.font = "bold 132px Georgia,serif";
      g.fillText("AMERICAN", 640, 149, 690);
      g.font = "bold 119px Georgia,serif";
      g.fillText("H O S P I T A L", 640, 278, 684);
      g.font = "bold 57px Georgia,serif";
      g.fillText("D     U     B     A     I", 640, 359, 633);
      g.direction = "rtl";
      g.font = "bold 129px Arial";
      g.fillText("المستشفى", 1403, 169, 654);
      g.fillText("الأمريكي دبي", 1403, 316, 666);
      g.fillStyle = "#4b4d4d";
      g.fillRect(1021, 0, 9, 410);
    }),
  });
  function hospitalSign(x, y, z, width) {
    box(x, y, z, width + 0.25, width * 0.2 + 0.28, 0.28, 0x343638);
    box(x, y, z + 0.16, width, width * 0.2, 0.08, 0xffffff, identity);
  }
  hospitalSign(0, 9.8, 21.35, 19);
  hospitalSign(-8.25, 1.37, 32.5, 6.6);
  wall(-8.25, 32.5, 6.85, 0.4);
  box(-8.25, 0.31, 32.5, 7, 0.62, 0.72, 0x343638);
  for (let j of [-1, 1])
    for (let i = 0; i < 3; i++)
      box(j * (4.2 + i * 1.38), 2.75, 19, 1.26, 5.45, 0.16, 0xaedee8, facade);
  // A walkable atrium with overhead glass ribs, seating, and reception.
  box(0, 0.012, -6, 64, 0.026, 38, 0xbcb9bc);
  for (let ix = -10; ix < 10; ix++)
    for (let iz = -8; iz < 4; iz++)
      box(
        ix * 3 + 1.5,
        0.029,
        iz * 3 + 1.5,
        2.77,
        0.005,
        2.77,
        (ix + iz) % 2 ? 0xbbafa4 : 0xeee1ce,
      );
  for (let z = -25; z < 14; z += 2) box(0, 12.3, z, 64, 0.17, 0.14, trim);
  for (let j of [-1, 1]) {
    box(j * 28, 8.55, -6, 0.42, 6.6, 38, 0xffffff, facade);
    for (let z = -24; z <= 12; z += 6)
      box(j * 27.62, 8.6, z, 0.49, 6.74, 0.46, trim);
    box(j * 27.5, 9, -6, 0.51, 0.45, 38, trim);
  }
  for (let x = -30; x <= 30; x += 3)
    box(x, 0.03, -6, 0.034, 0.006, 38, 0x917661);
  for (let z = -25; z <= 13; z += 3)
    box(0, 0.031, z, 64, 0.006, 0.034, 0x917661);
  for (let i = -8; i <= 8; i++) {
    box(i * 4, 12, -6, 0.26, 0.52, 40, trim);
    box(i * 4, 11.7, -6, 0.11, 0.12, 40, 0xffeca3, lit);
  }
  for (let j of [-1, 1]) {
    box(j * 24, 5.85, -5, 16, 0.6, 38, cream);
    box(j * 16, 6.42, -5, 0.22, 1.32, 38, blue);
    box(j * 16, 7.11, -5, 0.22, 0.09, 38, 0xffdaa8, lit);
    wing(j * 21, -29, 24, 9, 2);
    for (let z of [-12, 1]) {
      palm(j * 8, z);
      for (let i = -2; i <= 2; i++) {
        box(j * 22 + i, 0.45, z, 0.94, 0.2, 0.8, blue);
        box(j * 22 + i, 0.85, z - 0.35, 0.94, 0.85, 0.18, blue);
        box(j * 22 + i, 0.21, z, 0.18, 0.42, 0.18, cream);
      }
      wall(j * 22, z, 5, 0.84);
    }
  }
  // Cream reception plinth, rounded walnut counter, inset brass trim and palm planters.
  const walnut = 0x995435,
    brass = 0xe3b46e;
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 40);
  for (const [y, ht, width, depth, col] of [
    [0.12, 0.24, 9.14, 3.3, walnut],
    [0.64, 1.08, 9, 3.18, 0xffebcb],
    [1.12, 0.05, 9.12, 3.27, brass],
    [1.28, 0.27, 9.37, 3.56, walnut],
    [1.438, 0.042, 9.43, 3.6, brass],
  ]) {
    box(0, y, -5, width, ht, depth, col, plain, 0, 0, drum);
  }
  wall(0, -5, 9, 3.3);
  hospitalSign(0, 0.7, -3.35, 3.3);
  for (let j of [-1, 1]) {
    box(j * 2.05, 1.63, -5, 0.86, 0.54, 0.1, blue);
    box(j * 2.05, 1.5, -5, 0.12, 0.34, 0.15, blue);
    let x = j * 3.56;
    box(x, 1.72, -4.83, 0.29, 0.55, 0.29, 0x226957, plain, 0, 0, post);
    for (let k = -2; k <= 2; k++) {
      box(
        x + 0.064 * k,
        2.1,
        -4.83,
        0.042,
        0.54,
        0.044,
        0x27613f,
        plain,
        0,
        -k * 0.15,
      );
      box(
        x + 0.117 * k,
        2.34 - 0.04 * Math.abs(k),
        -4.82,
        0.17,
        0.23,
        0.17,
        k % 2 ? 0xffebdc : 0xe14e76,
        plain,
        0,
        0,
        post,
      );
    }
    const px = j * 4.65;
    box(px, 4.7, -6.6, 0.4, 9.4, 0.4, 0x8c593b, plain, 0, 0, post);
    for (let k = 0; k < 45; k++)
      box(px, 0.22 * k, -6.6, 0.445, 0.063, 0.445, 0x673726, plain, 0, 0, post);
    for (let k = 0; k < 23; k++) {
      let angle = k * 2.4;
      for (let q = 0; q < 4; q++) {
        let r = (q + 0.45) * 0.73;
        box(
          px + Math.cos(angle) * r,
          9.23 + 0.45 * Math.sin(q + 0.13) + (k % 3) * 0.23,
          -6.6 - Math.sin(angle) * r,
          0.97,
          0.085,
          0.45 - 0.06 * q,
          k % 2 ? 0x285738 : 0x517753,
          plain,
          angle,
          0.6 - q * 0.43,
        );
      }
    }
  }
  signage(0, 5, -24, 15, 1.4, "↑    EVACUATION COURT    ↑", "#107169");
  box(0, 5.8, -25, 19, 0.48, 3, cream);
  for (let x of [-24, 24])
    for (let z of [-46]) {
      wall(x, z, 3.3, 7.4);
      box(x, 1.57, z, 3.3, 2.4, 6, 0xf7f8ff);
      box(x, 1.24, z + 3, 3.22, 1.45, 2.5, cream);
      box(x, 2.04, z + 2.7, 3.16, 0.96, 1.5, blue);
      box(x, 1.25, z, 3.4, 0.4, 6, 0xe72b1d);
      for (let j of [-1, 1]) {
        for (let k of [-1, 1])
          box(x + j * 1.6, 0.57, z + k * 2, 0.37, 1.08, 1.08, 0x1d2026);
        box(
          x + j * 0.86,
          2.89,
          z + 2,
          0.96,
          0.26,
          0.49,
          j < 0 ? 0xff2417 : 0x17caff,
          lit,
        );
        box(x + j, 0.99, z + 4.28, 0.68, 0.34, 0.12, 0xfff1ae, lit);
      }
      signage(x, 1.68, z + 4.29, 3, 0.38, "AMBULANCE", "#b4322a");
    }
  const devices = [],
    doors = [],
    convoy = [],
    gates = [],
    beacons = [];
  function prop(group, x, y, z, w, h, d, color, bright = false) {
    let m = new T.Mesh(
      cube,
      bright
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshLambertMaterial({ color }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    group.add(m);
    return m;
  }
  function panel(i, x, z, title) {
    box(x, 1.07, z, 1.38, 2.14, 0.69, blue);
    box(x, 1.15, z + 0.35, 1.16, 1.73, 0.066, 0x8798a2);
    signage(x, 1.84, z + 0.4, 1.16, 0.24, title);
    devices[i] = prop(
      root,
      x,
      1.33,
      z + 0.399,
      0.95,
      0.48,
      0.07,
      0xff5628,
      true,
    );
    for (let j = -1; j <= 1; j++)
      box(x + j * 0.31, 0.81, z + 0.41, 0.14, 0.14, 0.08, 0x1f2734);
    for (let j = 0; j < 6; j++)
      box(x, 0.34 + j * 0.041, z + 0.41, 1, 0.02, 0.03, blue);
    wall(x, z, 1.38, 0.69);
  }
  panel(2, -26, -14, "BACKUP POWER");
  box(-29, 1.23, -14, 4.4, 2.46, 2, 0xfb9b31);
  wall(-29, -14, 4.4, 2);
  for (let j = 0; j < 10; j++)
    box(-29, 0.51 + j * 0.16, -12.98, 3.88, 0.09, 0.17, 0x17273a);
  panel(3, 19, -20, "MONITOR");
  panel(4, -17, -5, "RELEASE");
  panel(8, 5, -47, "DISPATCH");
  for (let j of [-1, 1]) {
    let m = prop(root, -20 + j * 1.4, 1.75, -5, 2.81, 3.5, 0.14, 0x5a798a);
    doors.push(m);
    box(-20 + 3 * j, 1.85, -5, 0.4, 3.7, 0.39, cream);
  }
  signage(-20, 3.85, -5, 6.6, 0.75, "FAMILY LOUNGE");
  for (let x of [22, 28]) {
    box(x, 1.9, -22, 5, 3.8, 0.3, 0x774034);
    box(x, 0.65, -19.6, 2.2, 0.59, 4, 0xfbf6ec);
    wall(x, -19.6, 2.2, 4);
    box(x, 1, -20.98, 1.44, 0.25, 0.82, 0xffffff);
    box(x, 1, -19, 2.09, 0.22, 2.52, 0x7c9fa6);
    box(x, 2.1, -21.8, 4, 0.4, 0.32, trim);
    for (let j of [-1, 1]) {
      box(x + j * 1.13, 0.8, -19.5, 0.06, 1, 3, trim);
      box(x + j * 0.84, 0.2, -19.5, 0.16, 0.4, 3, blue);
    }
  }
  signage(25, 3.5, -21.75, 8, 0.73, "RECOVERY   /   02");
  const wardLights = new T.MeshBasicMaterial({ color: 0x563823 });
  for (let x of [-23, 0, 23])
    for (let z of [-16, -9, 2, 9])
      box(x, 5.38, z, 5, 0.12, 0.44, 0xffffff, wardLights);
  for (let j of [-1, 1]) {
    let x = j * 7;
    const van = new T.Group(),
      gate = new T.Group();
    van.name = "evacuation-ambulance";
    root.add(van, gate);
    convoy.push(van);
    gates.push(gate);
    gate.position.set(j * 10.6, 1.18, -63);
    box(j * 10.6, 0.72, -63, 0.62, 1.44, 0.65, blue);
    for (let i = 0; i < 10; i++)
      prop(gate, -j * (i + 0.5), 0, 0, 1, 0.25, 0.19, i % 2 ? trim : 0xce3026);
    wall(x, -55, 3, 8);
    // Static shadow maps cannot follow the convoy.
    const shadow = prop(van, x, 0.04, -55.45, 3.58, 0.01, 8.7, 0x111528, true);
    shadow.material.transparent = true;
    shadow.material.opacity = 0.52;
    prop(van, x, 1.59, -55, 3, 2.7, 7, 0xffffff);
    prop(van, x, 0.45, -55, 3.11, 0.29, 7.28, blue);
    prop(van, x, 1.23, -55, 3.04, 0.49, 7.1, 0xbb2826);
    prop(van, x, 1.64, -59, 2.9, 2.4, 1.68, trim);
    prop(van, x, 2.16, -59, 2.95, 0.89, 1.71, blue);
    for (let k of [-1, 1]) {
      prop(van, x + k * 0.61, 2.21, -51.45, 1.09, 0.85, 0.18, blue);
      prop(van, x + k * 1.28, 0.82, -51.45, 0.24, 0.4, 0.18, 0xff3827, true);
      beacons.push(
        prop(van, x + k * 0.83, 3, -53, 0.8, 0.32, 0.8, 0xff3617, true),
      );
      for (let a of [-1, 1]) {
        const wheel = prop(
          van,
          x + k * 1.45,
          0.54,
          -55 + a * 2,
          1.07,
          0.4,
          1.07,
          0x151923,
        );
        wheel.geometry = post;
        wheel.rotation.z = Math.PI / 2;
      }
    }
  }
  const statusScreens = [false, true].map((on) =>
    texture(512, 256, (g) => {
      g.fillStyle = "#09151b";
      g.fillRect(0, 0, 512, 256);
      g.lineWidth = 6;
      g.strokeStyle = g.fillStyle = on ? "#59ff9a" : "#ff8656";
      g.font = "bold 42px monospace";
      g.fillText(on ? "PULSE       78" : "SIGNAL OFF", 30, 62);
      g.beginPath();
      g.moveTo(0, 177);
      for (let x = 0; x <= 512; x += 128)
        for (let [a, b] of [
          [0, 177],
          [31, 177],
          [42, 156],
          [54, 201],
          [67, 88],
          [79, 184],
          [92, 177],
          [128, 177],
        ])
          g.lineTo(x + a, on ? b : 177);
      g.stroke();
    }),
  );
  const ecg = prop(root, 20.7, 2.39, -21.58, 2.12, 1.06, 0.11, 0xffffff, true);
  const rearLabel = texture(512, 100, (g) => {
    g.fillStyle = "#bd3431";
    g.fillRect(0, 0, 512, 100);
    g.fillStyle = "white";
    g.font = "bold 63px sans-serif";
    g.fillText("AMBULANCE", 30, 73);
  });
  for (const [i, van] of convoy.entries()) {
    let m = prop(
      van,
      i ? 7 : -7,
      1.26,
      -51.42,
      2.91,
      0.5,
      0.035,
      0xffffff,
      true,
    );
    m.material.map = rearLabel;
  }
  // A side-loading ambulance. Its doors face the player's approach lane.
  const ambulance = new T.Group();
  root.add(ambulance);
  ambulance.position.set(-3.3, 0, 37.5);
  wall(-3.3, 37.5, 3.35, 7.7);
  const van = (x, y, z, w, h, d, c, lit = false) =>
    prop(ambulance, x, y, z, w, h, d, c, lit);
  van(0, 0.47, 0, 3.38, 0.42, 7.35, blue);
  van(-0.15, 1.64, 0.57, 3.03, 2.18, 5.8, 0x182632);
  van(0, 2.86, 0.58, 3.45, 0.24, 5.89, trim);
  van(0, 1.4, -2.84, 3.34, 1.81, 2.1, trim);
  van(0, 2, -2.94, 3.37, 1.01, 1.86, blue);
  van(0, 1.7, 3.54, 3.4, 2.23, 0.16, trim);
  van(0, 1.34, 3.65, 3.41, 0.48, 0.07, 0xd62421);
  van(0, 1.34, 3.71, 2.76, 0.44, 0.03, 0xffffff, true).material.map = rearLabel;
  for (let j of [-1, 1]) {
    van(j * 0.78, 2.16, 3.652, 1.28, 0.74, 0.05, blue);
    van(j * 1.49, 0.83, 3.65, 0.21, 0.36, 0.07, 0xff3827, true);
    for (let z of [2.48, -2.44]) {
      const wheel = van(j * 1.58, 0.59, z, 1.19, 0.38, 1.19, 0x17202d);
      wheel.geometry = post;
      wheel.rotation.z = Math.PI / 2;
      const hub = van(j * 1.58, 0.59, z, 0.67, 0.42, 0.67, 0x76899c);
      hub.geometry = post;
      hub.rotation.z = Math.PI / 2;
    }
  }
  const strobes = [-1, 1].map((j) =>
    van(j * 0.84, 3.1, 2.86, 1.13, 0.24, 0.52, 0xff2012, true),
  );
  const sliding = [];
  for (const j of [-1, 1]) {
    let door = new T.Group();
    ambulance.add(door);
    sliding.push(door);
    door.position.set(1.62, 1.67, 0.55 + j * 1.43);
    prop(door, 0, 0, 0, 0.14, 2.18, 2.85, trim);
    prop(door, 0.09, -0.33, 0, 0.04, 0.47, 2.86, 0xd62421);
    prop(door, 0.09, 0.5, 0, 0.04, 0.69, 2.27, blue);
    prop(door, 0.14, 0, -j * 1.18, 0.06, 0.26, 0.085, blue);
  }
  const latch = van(1.82, 1.55, 0.55, 0.08, 0.32, 0.24, 0xffaa22, true);
  let blink = 0;
  function update(stage, dt, progress, departure = 0) {
    blink += dt;
    strobes.forEach((m, i) =>
      m.material.color.set(
        stage
          ? 0x631321
          : Math.sin(blink * 12 + i * Math.PI) > 0
            ? 0xff3519
            : 0x530a08,
      ),
    );
    latch.visible = stage === 0;
    latch.material.color.set(progress > 0 ? 0x45ff94 : 0xffbc26);
    sliding.forEach((m, i) => {
      m.position.z =
        stage === 0
          ? 0.55 + (i ? 1 : -1) * 1.43
          : T.MathUtils.damp(m.position.z, 0.55 + (i ? 1 : -1) * 2.69, 6, dt);
    });

    ecg.material.map = statusScreens[stage > 3 ? 1 : 0];

    devices.forEach((m, i) =>
      m.material.color.set(
        stage > i ? 0x72fe9a : stage === i ? 0xffb22c : 0x332c36,
      ),
    );
    doors.forEach(
      (m, i) => (m.position.x = -20 + (i ? 1 : -1) * (stage > 4 ? 4.25 : 1.4)),
    );
    wardLights.color.set(stage > 2 ? 0xfff8d9 : 0x563823);
    gates.forEach((gate, i) => {
      gate.rotation.z =
        (i ? -1 : 1) * 1.5 * T.MathUtils.smoothstep(departure, 0, 1);
    });
    convoy.forEach((van, i) => {
      const seconds = Math.max(0, departure - 0.45 - i * 0.55);
      van.position.z = -2.2 * seconds ** 2;
    });
    beacons.forEach((light, i) => {
      const on = Math.sin(blink * 13 + i * 2.8) > 0;
      light.material.color.set(
        i % 2 ? (on ? 0x40cdff : 0x143375) : on ? 0xff3219 : 0x831923,
      );
    });
  }
  // The skyline sits beyond the sea wall, with a distinct landmark to the north.
  for (let i = 0; i < 90; i++) {
    let a = i * 2.4,
      r = 105 + random() * 98,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (Math.abs(x) < 52 && z < 0) continue;
    let height = random() * 54 + 10;
    box(x, height / 2 - 1, z, 13, height, 13, 0xbac8e3, glass);
    box(x, height, z, 10, 2, 10, stone);
    box(x, height + 3, z, 0.18, 7, 0.18, accent, lit);
  }
  for (let { geo, mat, list } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, list.length);
    list.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.castShadow = mesh.receiveShadow = mat !== lit;
    root.add(mesh);
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(370, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new T.Color([0x336397, 0x188bcc, 0x21144d][id]) },
        horizon: { value: new T.Color([0xffb478, 0xffdcc0, 0xee6998][id]) },
      },
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;uniform vec3 top,horizon;void main(){
 vec3 d=normalize(v);float r=distance(d,normalize(vec3(.36,.29,-1.)));
 gl_FragColor=vec4(mix(horizon,top,smoothstep(-.07,.56,d.y))+vec3(1.,.62,.21)*(.045/(r+.016)+1.-smoothstep(.056,.06,r)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  root.add(sky);
  function blocked(x, z, r = 0.84) {
    return (
      Math.abs(x) > 62.7 - r ||
      Math.abs(z) > 62.7 - r ||
      walls.some(
        (b) =>
          Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r,
      )
    );
  }
  function clear(a, b, r = 0) {
    let dx = b.x - a.x,
      dz = b.z - a.z;
    for (let box of walls) {
      let l = box.w / 2 + r,
        d = box.d / 2 + r,
        x = box.x - a.x,
        z = box.z - a.z;
      let u = (x - l) / (dx || 1e-8),
        v = (x + l) / (dx || 1e-8),
        s = (z - d) / (dz || 1e-8),
        t = (z + d) / (dz || 1e-8);
      if (
        Math.max(0, Math.min(u, v), Math.min(s, t)) <=
        Math.min(1, Math.max(u, v), Math.max(s, t))
      )
        return false;
    }
    return true;
  }
  // A shared breadth-first search routes every robot around the same obstacles.
  const nodes = [];
  for (let x = -60; x <= 60; x += 4)
    for (let z = -60; z <= 60; z += 4)
      if (!blocked(x, z, 1.45)) nodes.push({ x, z });
  for (let a of nodes)
    a.links = nodes.filter(
      (b) =>
        b !== a &&
        Math.abs(a.x - b.x) <= 4 &&
        Math.abs(a.z - b.z) <= 4 &&
        clear(a, b, 1.35),
    );
  function closest(p, r = 0.82) {
    let best = Infinity,
      node;
    for (let a of nodes) {
      let d = (p.x - a.x) ** 2 + (p.z - a.z) ** 2;
      if (d < best && d < 225 && clear(a, p, r)) {
        best = d;
        node = a;
      }
    }
    return node || (r > 0 ? closest(p, 0) : nodes[0]);
  }
  let origin;
  function route(p) {
    let start = closest(p);
    if (start === origin) return;
    origin = start;
    for (let n of nodes) n.next = null;
    let queue = [start];
    start.next = start;
    for (let a of queue)
      for (let b of a.links)
        if (!b.next) {
          b.next = a;
          queue.push(b);
        }
  }
  function directions(p, site) {
    route(p);
    let path = [site],
      node = closest(site);
    while (node && node !== origin) {
      path.push(node);
      node = node.next;
    }
    path.push(origin);
    // Skip intermediate grid cells only where the whole player fits.
    let result = [p],
      start = p;
    while (path.length) {
      let index = path.findIndex((n) => clear(start, n, 0.85));
      if (index < 0) index = path.length - 1;
      start = path[index];
      result.push(start);
      path.length = index;
    }
    return result;
  }
  return {
    directions,
    root,
    walls,
    sites,
    update,
    blocked,
    clear,
    nodes,
    closest,
    route,
    sky,
  };
}

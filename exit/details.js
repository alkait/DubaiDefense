import * as T from "three";

// Keep the navmesh and the visual border together at the edges of the plaza.
export function details(kit) {
  const {
    box,
    beam,
    wall,
    root,
    ballShape,
    post,
    lit,
    bulb,
    tree,
    random,
    pool,
    sign,
  } = kit;
  const rail = 0x452b29,
    iron = 0x201c24;
  for (const [x, z, w, d] of [
    [-55, -73, 0.18, 60],
    [49, -80, 0.18, 49],
    [0, -102, 105, 0.18],
    [-26, -103, 50, 0.16],
  ]) {
    for (const y of [0.33, 0.91]) box(x, y, z, w, 0.18, d, rail);
    const count = Math.floor(Math.max(w, d) / 3);
    for (let i = 0; i < count; i++)
      post(
        x + (i / count - 0.5) * w,
        0.57,
        z + (i / count - 0.5) * d,
        0.25,
        1.14,
        rail,
      );
  }
  // Lower planting around the banks. Leave both deck landings clear.
  for (const [x, z, w] of [
    [-16, -10, 10],
    [-32, -27, 5],
    [16, -24, 6],
    [-82, 14, 8],
    [-68, 41, 8],
    [15, 38, 8],
    [38, 33, 8],
    [-6, 49, 13],
    [-102, 11, 5],
  ]) {
    wall(x, z, w, 1.2);
    box(x, 0.31, z, w, 0.62, 1.2, 0x724e3b);
    for (let k = 0; k < w * 4; k++) {
      const u = x + (random() - 0.5) * w,
        v = z + random() - 0.5;
      box(
        u,
        0.89,
        v,
        1.04,
        0.6 + random(),
        0.98,
        k % 2 ? 0x326a48 : 0x355133,
        undefined,
        0,
        0,
        ballShape,
      );
      if (k % 2)
        box(
          u,
          1.37,
          v,
          0.18,
          0.17,
          0.19,
          k % 3 ? 0xc3496c : 0xeea154,
          undefined,
          0,
          0,
          ballShape,
        );
    }
  }
  for (const [x, z] of [
    [-3, -15],
    [-31, -13],
    [-65, 45],
    [-92, 7],
    [10, 43],
    [42, 32],
    [-16, 50],
  ])
    tree(x, z);
  for (const [x, z] of [
    [-98, 17],
    [-72, 46],
    [-7, 51],
    [32, 37],
    [-36, -10],
    [17, -20],
  ]) {
    post(x, 2.42, z, 0.159, 4.84, iron);
    post(x, 4.78, z, 0.74, 0.24, iron);
    post(x, 4.55, z, 0.38, 0.49, 0xffcb8e, lit);
    pool(x, z, 11);
  }
  // Concave glass hall has a second roof line visible above the doors.
  for (const [x, z, a] of [
    [-85.4, 24.7, 2.096],
    [28, 45, Math.PI + 0.373],
  ]) {
    const p = (u, y, v) => [
      x + u * Math.cos(a) + v * Math.sin(a),
      y,
      z - u * Math.sin(a) + v * Math.cos(a),
    ];
    for (let k = -1; k <= 1; k += 2) {
      box(
        ...p(k * 5.4, 11.49, -8.3),
        12.34,
        0.25,
        16.8,
        0x302734,
        undefined,
        a,
        -k * 0.467,
      );
      for (let i = 0; i < 10; i++)
        beam(
          p(k * 10.95, 8.66, -i * 1.69),
          p(0, 14.18, -i * 1.69),
          0.167,
          0x624f38,
        );
      for (let i = 0; i < 6; i++) {
        const y = 2.6 + i * 1.19;
        box(...p(k * 9, y, -0.22), 3.56, 0.102, 0.28, 0x785342, undefined, a);
        box(...p(k * 9, y + 0.15, -0.28), 3.32, 0.053, 0.07, 0xffd18a, lit, a);
      }
    }
  }
  // Cinema queues and lounge seating sit outside the walking line.
  for (const [x, z, a] of [
    [-71, 76, 0.16],
    [-56, 71, -0.17],
    [-22, 83, -0.17],
    [4, 68, 0.24],
    [17, 74, 0.28],
    [28, 77, 0],
    [54, 69, 0],
  ]) {
    wall(x, z, 4.4, 1.05, a).low = true;
    box(x, 0.49, z, 4.35, 0.17, 1.05, 0xb9794d, undefined, a);
    for (const j of [-1, 1])
      box(
        x + j * 1.69 * Math.cos(a),
        0.255,
        z - j * 1.69 * Math.sin(a),
        0.24,
        0.48,
        1,
        iron,
        undefined,
        a,
      );
    box(x, 0.97, z, 4.3, 0.766, 0.12, 0x956443, undefined, a);
  }
  for (let j of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const x = 40 + j * (5.87 + k * 1.35);
      post(x, 0.58, 76, 0.083, 1.16, 0xb3864c);
      post(x, 0.091, 76, 0.38, 0.15, iron);
      if (k) box(x - 0.675 * j, 0.966, 76, 1.35, 0.155, 0.083, 0xb11932);
    }
    const x = 40 + j * 14;
    wall(x, 78, 1.39, 1.03);
    box(x, 1.21, 78, 1.35, 2.42, 1, 0xd23732);
    box(x, 1.56, 77.472, 1.09, 1.14, 0.11, 0x251733);
    for (let k = 0; k < 4; k++)
      box(x, 1.28 + 0.19 * k, 77.396, 0.77, 0.084, 0.03, 0xd2b9e2, lit);
    sign(x, 2.27, 77.372, 1.4, 0.32, "TICKETS", Math.PI);
  }
  const dust = new T.InstancedMesh(
    new T.TetrahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: 0xbce4fd,
      transparent: true,
      opacity: 0.76,
    }),
    108,
  );
  dust.frustumCulled = false;
  root.add(dust);
  const shards = Array.from({ length: dust.count }, () => [
    random() * 10 - 5,
    random() * 4 + 0.72,
    random() * 7 - 3,
    random() * 3.7,
    random() * 0.14 + 0.034,
  ]);
  const m = new T.Object3D();
  let age = 0;
  return (stage, dt) => {
    if (stage < 4) age = 0;
    dust.visible = stage >= 4;
    if (!dust.visible || age > 1.7) return;
    age += dt;
    shards.forEach(([x, y, v, z, r], i) => {
      const t = Math.min(age, Math.sqrt(y / 8));
      m.position.set(
        -94 + x + v * t,
        Math.max(0.094, y - 8 * t * t),
        33.4 - z * t,
      );
      m.rotation.set(t * 19, i + t * 13, t * 4);
      m.scale.set(r * 1.6, age > t ? 0.04 : r, r * 0.7);
      m.updateMatrix();
      dust.setMatrixAt(i, m.matrix);
    });
    dust.instanceMatrix.needsUpdate = true;
  };
}

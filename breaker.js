import * as T from "three";
import { assembly, alloy } from "./geometry";
import { decal } from "./exit/materials";
import { paint } from "./exit/scenery";
import { glow } from "./models";

// Cabinet face points down local +Z. The meter and the moving contacts
// display the actual state, including a partially released Space hold.
export function switchgear(root, x, y, z, angle, label, scale = 1) {
  const box = new T.Group();
  box.name = label;
  box.position.set(x, y, z);
  box.rotation.y = angle;
  box.scale.setScalar(scale);
  root.add(box);
  const ink = 0x121d27,
    steel = 0xa1aab0,
    gold = 0xe89928;
  assembly(
    box,
    "isolator housing",
    [0, 0, 0],
    ({ round, cylinder, pipe, ring }) => {
      round(ink, 0, 0, 0, 1.45, 1.49, 0.18, 0.067);
      round(0x536577, 0, 0, 0.092, 1.37, 1.4, 0.034);
      round(ink, -0.28, -0.13, 0.14, 0.65, 0.96, 0.09);
      for (const j of [-1, 1]) {
        round(steel, -0.28 + j * 0.207, -0.14, 0.186, 0.056, 0.81, 0.087);
        round(ink, -0.28 + j * 0.207, -0.14, 0.234, 0.023, 0.71, 0.022);
        for (const k of [-1, 1])
          cylinder(steel, 0.636 * j, 0.647 * k, 0.117, 0.028, 0.034, "z");
        pipe(j === 1 ? 0xe74c24 : ink, 0.032, [
          [j * 0.44, -0.6, 0.05],
          [j * 0.44, -0.86, 0.08],
          [j * 0.35, -1.14, 0.01],
        ]);
      }
      for (let i = 0; i < 3; i++) {
        round(ink, 0.17 + i * 0.17, -0.419, 0.15, 0.143, 0.275, 0.13);
        round(steel, 0.17 + i * 0.17, -0.43, 0.226, 0.099, 0.065, 0.034);
      }
      cylinder(ink, 0.33, 0.06, 0.148, 0.285, 0.12, "z");
      cylinder(0xfff2c9, 0.33, 0.06, 0.212, 0.233, 0.028, "z");
      ring(steel, 0.33, 0.06, 0.228, 0.248, 0.015);
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.228;
        round(
          i > 4 ? 0x168252 : ink,
          0.33 + Math.sin(a) * 0.192,
          0.06 + Math.cos(a) * 0.192,
          0.232,
          0.013,
          i % 3 ? 0.032 : 0.062,
          0.01,
          0.001,
          0,
          0,
          -a,
        );
      }
    },
    alloy,
  );
  const handle = assembly(
    box,
    "breaker handle",
    [-0.28, -0.14, 0.24],
    ({ round, cylinder }) => {
      for (const j of [-1, 1])
        round(steel, j * 0.211, 0, 0.161, 0.069, 0.076, 0.39);
      cylinder(0xe0481d, 0, 0, 0.362, 0.085, 0.655, "x");
      for (let i = -3; i <= 3; i++)
        cylinder(gold, i * 0.058, 0, 0.362, 0.088, 0.036, "x");
    },
    alloy,
  );
  const needle = assembly(
    box,
    "load needle",
    [0.33, 0.061, 0.243],
    ({ round, cylinder }) => {
      round(0xbc160e, 0, 0.085, 0, 0.018, 0.179, 0.017);
      cylinder(ink, 0, 0, 0.011, 0.036, 0.023, "z");
    },
  );
  const lamps = [0, 1, 2].map((i) => {
    const m = new T.Mesh(
      new T.BoxGeometry(0.102, 0.052, 0.026),
      new T.MeshBasicMaterial(),
    );
    m.position.set(0.17 + i * 0.17, -0.323, 0.23);
    box.add(m);
    return m;
  });
  const halo = glow(0xff6121, 0.91);
  halo.position.set(0.334, -0.32, 0.27);
  box.add(halo);
  const screens = ["OFF", "ON", label === "PA FEED" ? "CUT" : "RESET"].map(
    (status, i) =>
      paint(640, 124, (g) => {
        g.fillStyle = "#0e1820";
        g.fillRect(0, 0, 640, 124);
        g.fillStyle = "#f1efde";
        g.font = "bold 48px Arial";
        g.fillText(label, 19, 78, 385);
        g.fillStyle = ["#ff582b", "#3affb7", "#ffbf4c"][i];
        g.fillRect(416, 10, 214, 104);
        g.fillStyle = "#051117";
        g.textAlign = "center";
        g.fillText(status, 522, 78, 185);
      }),
  );
  const display = decal(box, 0, 0.501, 0.13, 1.19, 0.23, screens[0], 0);
  return (position, time) => {
    const f = T.MathUtils.clamp(position, 0, 1),
      on = f === 1;
    const snap = T.MathUtils.smoothstep(f, 0.78, 0.98);
    handle.rotation.x = 1.09 - 2.18 * (0.64 * f + 0.36 * snap);
    needle.rotation.z = 1.24 - 2.46 * f + Math.sin(time * 31) * 0.035 * f;
    display.material.map = screens[on ? 1 : f === 0 ? 0 : 2];
    lamps.forEach((m, i) =>
      m.material.color.setHex(f >= (i + 1) / 3 ? 0x40ff91 : 0xff491d),
    );
    halo.material.color.setHex(on ? 0x44ff91 : 0xff4926);
    halo.scale.setScalar(on ? 0.46 : 0.73 + 0.19 * Math.sin(time * 13));
  };
}

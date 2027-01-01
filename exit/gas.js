import * as T from "three";
import { assembly, alloy } from "../geometry";
import { paint } from "./scenery";
import { decal } from "./materials";
import { glow } from "../models";

export function manifold(kit) {
  const { root, wall, random } = kit;
  wall(-20, -47, 1.05, 2.34);
  const fixture = new T.Group();
  fixture.rotation.y = Math.PI / 2;
  fixture.position.set(-20, 0, -47);
  root.add(fixture);
  const metal = 0xb6c1c7,
    dark = 0x202128,
    brass = 0xc49b52;
  assembly(
    fixture,
    "trailer gas manifold",
    [0, 0, 0],
    ({ cylinder, round, ring, pipe, oval }) => {
      for (let j = -1; j <= 1; j++) {
        cylinder(0x9e392d, j * 0.68, 0.78, 0, 0.31, 1.29);
        oval(0xc3492d, j * 0.68, 1.416, 0, 0.607, 0.355, 0.608);
        cylinder(0x642027, j * 0.68, 0.127, 0, 0.297, 0.22);
        cylinder(brass, j * 0.68, 1.646, 0, 0.072, 0.17);
        cylinder(metal, j * 0.68, 0.986, 0, 0.314, 0.091);
        ring(brass, j * 0.68, 1.572, 0, 0.187, 0.031, "y");
      }
      cylinder(brass, 0, 1.749, 0, 0.051, 1.94, "x");
      pipe(brass, 0.062, [
        [0, 1.75, 0.05],
        [0, 1.75, 0.41],
        [0, 1.226, 0.45],
        [0, 1.205, 0.629],
      ]);
      pipe(dark, 0.052, [
        [0.191, 1.723, -0.05],
        [0.59, 0.636, -0.653],
        [0.94, 0.412, -1.187],
        [1.47, 1.063, -1.536],
      ]);
      cylinder(dark, 0, 1.22, 0.51, 0.238, 0.17, "z");
      for (const j of [-1, 1])
        round(metal, j * 1.099, 1.13, 0, 0.059, 2.26, 0.067);
      round(dark, 0, 2.136, 0, 2.264, 0.571, 0.103);
      cylinder(dark, 0.728, 1.61, 0.363, 0.239, 0.123, "z");
      cylinder(0xfff1d1, 0.728, 1.61, 0.433, 0.204, 0.035, "z");
    },
    alloy,
  );
  decal(
    fixture,
    0,
    2.137,
    0.061,
    2.226,
    0.525,
    paint(512, 128, (g) => {
      g.fillStyle = "#8f2017";
      g.fillRect(0, 0, 512, 128);
      g.fillStyle = "#ffeccc";
      g.font = "bold 67px Arial";
      g.textAlign = "center";
      g.fillText("GAS SHUTOFF", 256, 88, 486);
    }),
    0,
  );
  const pointer = assembly(
    fixture,
    "gauge",
    [0.728, 1.61, 0.478],
    ({ round }) => round(0x9d1209, 0, 0.081, 0, 0.021, 0.209, 0.019),
  );
  const valve = assembly(
    fixture,
    "handwheel",
    [0, 1.207, 0.726],
    ({ round, ring, cylinder }) => {
      ring(0xff2912, 0, 0, 0, 0.411, 0.059);
      cylinder(metal, 0, 0, 0, 0.081, 0.19, "z");
      for (let i = 0; i < 3; i++)
        round(
          0xf53212,
          0,
          0,
          0,
          0.052,
          0.798,
          0.056,
          0.023,
          0,
          0,
          (i * Math.PI) / 3,
        );
      round(0xffdd6c, 0, 0.418, 0.044, 0.083, 0.129, 0.048);
      cylinder(dark, 0, 0.331, 0.096, 0.044, 0.203, "z");
    },
  );
  valve.material = valve.material.clone();
  const lamp = glow(0xff3511, 1.62);
  lamp.position.set(-0.71, 1.719, 0.37);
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

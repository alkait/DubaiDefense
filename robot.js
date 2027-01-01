import * as T from "three";
import { assembly, alloy, shell } from "./geometry";
import { glow } from "./models";

// Ceramic covers over a dark skeletal frame, with the motors exposed at each pivot.
const white = 0xe0e6eb,
  silver = 0x8795a6,
  steel = 0x49556a,
  rubber = 0x151c28,
  glass = 0x090e19;
const axis = (parent, name, x, y, z, build) =>
  assembly(parent, name, [x, y, z], build, alloy);
function motor({ cylinder, ring }, side, y, r, span) {
  cylinder(rubber, 0, y, 0, r, span, "x");
  const x = (side * span) / 2;
  cylinder(silver, x, y, 0, r * 0.86, 0.021, "x");
  cylinder(steel, x + side * 0.014, y, 0, r * 0.63, 0.018, "x");
  ring(white, x + side * 0.024, y, 0, r * 0.51, 0.004, "x");
}
function cuff(cylinder, y, r) {
  cylinder(rubber, 0, y, 0, r, 0.056);
  cylinder(silver, 0, y - 0.023, 0, r * 1.02, 0.014);
}
export function robot() {
  const root = new T.Group();
  root.userData.bot = true;
  const hips = axis(root, "pelvis", 0, 0.98, 0, ({ add, cylinder, oval }) => {
    add(
      white,
      shell(
        [
          [-0.1, 0, 0],
          [-0.09, 0.1, 0.085],
          [-0.04, 0.158, 0.114],
          [0.06, 0.17, 0.13],
          [0.12, 0.14, 0.12],
          [0.13, 0, 0],
        ],
        0.72,
      ),
    );
    cylinder(rubber, 0, 0.135, 0, 0.124, 0.06);
    cylinder(silver, 0, 0.175, 0, 0.105, 0.055);
    cylinder(steel, 0, 0.21, 0, 0.073, 0.12);
    for (const s of [-1, 1]) oval(silver, s * 0.14, 0, 0, 0.18, 0.185, 0.2);
  });
  const chest = axis(
    hips,
    "upper",
    0,
    0.18,
    0,
    ({ add, cylinder, round, pipe }) => {
      add(
        white,
        shell(
          [
            [0.012, 0, 0],
            [0.025, 0.113, 0.105],
            [0.055, 0.16, 0.116],
            [0.2, 0.175, 0.134],
            [0.39, 0.19, 0.152],
            [0.455, 0.182, 0.147],
            [0.5, 0.139, 0.115],
            [0.516, 0.08, 0.09],
            [0.52, 0, 0],
          ],
          0.72,
        ),
      );
      add(
        silver,
        shell(
          [
            [0.075, 0.097, 0.012, 0.113],
            [0.101, 0.123, 0.019, 0.113],
            [0.316, 0.135, 0.029, 0.13],
            [0.4, 0.15, 0.023, 0.136],
            [0.425, 0.118, 0.021, 0.13],
            [0.43, 0, 0, 0.13],
          ],
          0.6,
        ),
      );
      pipe(steel, 0.009, [
        [-0.146, 0.388, 0.122],
        [0, 0.368, 0.158],
        [0.146, 0.388, 0.122],
      ]);
      for (let k = 0; k < 6; k++)
        round(steel, 0, 0.23 + k * 0.022, -0.143, 0.195, 0.009, 0.013, 0.004);
      cylinder(steel, 0, 0.538, 0, 0.078, 0.064);
      cylinder(rubber, 0, 0.575, 0, 0.064, 0.056);
      for (const s of [-1, 1]) {
        cylinder(silver, s * 0.19, 0.387, 0, 0.086, 0.104, "x");
        pipe(steel, 0.012, [
          [s * 0.068, -0.01, -0.024],
          [s * 0.108, 0.032, -0.063],
          [s * 0.12, 0.11, -0.06],
        ]);
        for (let k = 0; k < 5; k++)
          round(
            rubber,
            s * 0.149,
            0.205 + k * 0.019,
            0.108,
            0.009,
            0.01,
            0.012,
          );
      }
    },
  );
  const head = axis(
    chest,
    "optic",
    0,
    0.717,
    0.025,
    ({ cylinder, oval, ring }) => {
      cylinder(silver, 0, 0, -0.015, 0.13, 0.285, "z", 0.096, 40);
      for (let i = 0; i < 6; i++)
        cylinder(steel, 0, 0, -0.097 + i * 0.019, 0.132, 0.01, "z");
      cylinder(white, 0, 0, -0.115, 0.138, 0.051, "z", 0.116, 40);
      cylinder(white, 0, 0, 0.07, 0.153, 0.118, "z", 0.15, 40);
      ring(white, 0, 0, 0.131, 0.137, 0.016);
      cylinder(steel, 0, 0, 0.133, 0.128, 0.015, "z", 0.128, 40);
      oval(glass, 0, 0, 0.143, 0.229, 0.226, 0.054);
      ring(0x3b2c1c, 0, 0, 0.152, 0.105, 0.006);
      oval(0x48647a, -0.048, 0.051, 0.167, 0.047, 0.021, 0.004);
      cylinder(white, 0.088, 0.136, -0.1, 0.009, 0.108);
      cylinder(steel, 0.088, 0.18, -0.1, 0.01, 0.01);
    },
  );
  const iris = new T.Mesh(
    new T.TorusGeometry(0.118, 0.0095, 8, 48),
    new T.MeshBasicMaterial({ color: 0xffdc79 }),
  );
  iris.position.z = 0.152;
  head.add(iris);
  const beam = glow(0xff4b16, 0.28);
  beam.name = "sensor";
  beam.position.z = 0.177;
  head.add(beam);
  for (const j of [-1, 1]) {
    const arm = axis(chest, "arm" + j, 0.25 * j, 0.389, 0, (p) => {
      const { add, cylinder, oval } = p;
      motor(p, j, 0, 0.092, 0.153);
      oval(white, 0.012 * j, -0.038, -0.012, 0.17, 0.206, 0.186);
      oval(rubber, 0, 0, 0.063, 0.15, 0.137, 0.086);
      add(
        white,
        shell(
          [
            [-0.296, 0, 0],
            [-0.283, 0.061, 0.064],
            [-0.15, 0.072, 0.084],
            [-0.05, 0.082, 0.087],
            [0, 0.057, 0.053],
          ],
          0.83,
        ),
      );
      cuff(cylinder, -0.24, 0.073);
    });
    const forearm = axis(arm, "elbow" + j, 0, -0.324, 0, (p) => {
      const { cylinder, add, pipe } = p;
      motor(p, j, 0, 0.075, 0.15);
      cylinder(steel, 0, -0.13, 0, 0.045, 0.18);
      add(
        silver,
        shell([
          [-0.251, 0.046, 0.053],
          [-0.207, 0.07, 0.072],
          [-0.17, 0.069, 0.071],
          [-0.12, 0.045, 0.048],
          [-0.068, 0.054, 0.054],
        ]),
      );
      cuff(cylinder, -0.224, 0.063);
      pipe(rubber, 0.012, [
        [0, -0.011, -0.063],
        [0, -0.063, -0.087],
        [0, -0.169, -0.066],
      ]);
    });
    axis(forearm, "grip" + j, 0, -0.286, 0, ({ round, oval, cylinder }) => {
      oval(rubber, 0, 0, 0, 0.111, 0.122, 0.108);
      round(silver, 0, -0.047, 0.011, 0.112, 0.079, 0.13, 0.028);
      for (const k of [-1, 0, 1]) {
        const x = 0.039 * k;
        cylinder(steel, x, -0.082, 0.038, 0.023, 0.032, "x");
        round(rubber, x, -0.115, 0.049, 0.031, 0.08, 0.038, 0.012, -0.19);
        round(steel, x, -0.16, 0.025, 0.031, 0.066, 0.032, 0.01, 0.97);
      }
      round(
        steel,
        -j * 0.052,
        -0.097,
        -0.04,
        0.044,
        0.093,
        0.046,
        0.012,
        0.24,
        0,
        -j * 0.33,
      );
    });
    const leg = axis(hips, "leg" + j, 0.155 * j, 0, 0, (p) => {
      const { add, cylinder } = p;
      motor(p, j, 0, 0.088, 0.17);
      cylinder(steel, 0, -0.122, 0, 0.072, 0.17);
      cuff(cylinder, -0.135, 0.096);
      add(
        white,
        shell(
          [
            [-0.444, 0.061, 0.066],
            [-0.399, 0.085, 0.089, 0.013],
            [-0.235, 0.111, 0.116, 0.02],
            [-0.181, 0.097, 0.106, 0.008],
            [-0.16, 0.076, 0.08],
          ],
          0.63,
        ),
      );
      cylinder(silver, j * 0.087, -0.263, 0.006, 0.085, 0.06, "x");
      cylinder(steel, j * 0.119, -0.263, 0.006, 0.061, 0.008, "x");
    });
    const shin = axis(leg, "knee" + j, 0, -0.46, 0, (p) => {
      const { add, round, cylinder, pipe } = p;
      motor(p, j, 0, 0.084, 0.164);
      round(white, 0, -0.009, 0.07, 0.133, 0.136, 0.055, 0.027);
      add(
        rubber,
        shell(
          [
            [-0.45, 0.038, 0.04],
            [-0.373, 0.053, 0.057, -0.021],
            [-0.163, 0.078, 0.09, -0.026],
            [-0.097, 0.074, 0.082, -0.011],
            [-0.046, 0.055, 0.056],
          ],
          0.74,
        ),
      );
      pipe(silver, 0.016, [
        [0, -0.081, 0.063],
        [0, -0.172, 0.054],
        [0, -0.369, 0.019],
      ]);
      cylinder(steel, 0, -0.418, 0, 0.05, 0.084);
    });
    axis(shin, "foot" + j, 0, -0.46, 0, (p) => {
      motor(p, j, 0, 0.055, 0.107);
      p.round(rubber, 0, -0.064, 0.063, 0.148, 0.044, 0.32, 0.02);
      p.add(
        white,
        shell(
          [
            [-0.047, 0.073, 0.154, 0.061],
            [-0.021, 0.072, 0.151, 0.06],
            [0.009, 0.064, 0.101, 0.025],
            [0.039, 0.042, 0.045],
            [0.04, 0, 0],
          ],
          0.52,
        ),
      );
    });
  }
  return root;
}

export function poseRobot(root, phase, run, attack, clock) {
  const hips = root.getObjectByName("pelvis"),
    chest = root.getObjectByName("upper");
  const thrust = T.MathUtils.smoothstep(attack, 0.68, 1);
  const sway = Math.cos(phase);
  hips.position.y =
    0.987 - run * (0.118 + 0.032 * Math.sin(2 * phase)) - 0.083 * attack;
  chest.rotation.set(
    0.035 + run * 0.21 + thrust * 0.25,
    run * sway * 0.19 + attack * 0.28,
    run * sway * 0.052,
    "YXZ",
  );
  const head = root.getObjectByName("optic");
  head.rotation.set(
    -chest.rotation.x + 0.075 + 0.041 * Math.sin(clock * 3),
    -chest.rotation.y + 0.19 * Math.sin(clock * 2) * (1 - run),
    0,
  );
  head.getObjectByName("sensor").scale.setScalar(0.16 + attack * 0.65);
  for (const j of [-1, 1]) {
    const u = T.MathUtils.euclideanModulo(
      phase / (2 * Math.PI) + (j < 0 ? 0.5 : 0),
      1,
    );
    // One planted part of each stride, then a bent-knee airborne return.
    const recovery = T.MathUtils.clamp((u - 0.32) / 0.68, 0, 1);
    const z =
      run *
      (u < 0.32 ? 0.391 - 2.445 * u : -0.391 * Math.cos(Math.PI * recovery));
    const lift = run * 0.36 * Math.sin(recovery * Math.PI) ** 2;
    const down = hips.position.y - 0.087 - lift;
    const knee = 2 * Math.acos(Math.min(1, Math.hypot(down, z) / 0.92));
    const angle = -Math.atan2(z, down) - knee * 0.5;
    const leg = root.getObjectByName("leg" + j);
    leg.rotation.x = angle;
    leg.getObjectByName("knee" + j).rotation.x = knee;
    leg.getObjectByName("foot" + j).rotation.x = -angle - knee + lift * 1.67;
    const arm = root.getObjectByName("arm" + j);
    const reach = j < 0 ? thrust : 0;
    arm.rotation.x = T.MathUtils.lerp(
      -0.08 + run * (0.33 + j * 0.69 * Math.cos(phase + 0.49)) + attack * 0.32,
      -1.96,
      reach,
    );
    arm.rotation.z = j * (0.18 + attack * 0.17);
    arm.getObjectByName("elbow" + j).rotation.x = T.MathUtils.lerp(
      -0.25 - run * 0.87 - attack * 0.71,
      -0.18,
      reach,
    );
    arm.getObjectByName("grip" + j).rotation.x = 0.16 - 0.36 * reach;
  }
}

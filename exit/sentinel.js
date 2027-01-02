import * as T from "three";
import { assembly, alloy } from "../geometry";
import { armorPlate } from "./armor";
import { glow } from "../models";

// Last Exit's armoured response unit. Each moving part is a single draw.
// Model each section in millimetres, then convert to metres so poseRobot
// and the knockdown animation can use the same pivots as the standard bot.
const ceramic = 0xeceae1,
  edge = 0x9daec0,
  steel = 0x536179,
  carbon = 0x252e40,
  seal = 0x0d1320,
  glass = 0x050911,
  amber = 0xff6917,
  copper = 0xbd4718;
const sides = [-1, 1];

function section(parent, name, x, y, z, draw, material = alloy) {
  const part = assembly(parent, name, [x / 1000, y / 1000, z / 1000], (kit) => {
    const { add, cylinder } = kit;
    function box(c, x, y, z, w, h, d, ...angles) {
      add(c, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
    }
    function plate(c, rows, ...transform) {
      add(c, armorPlate(rows), ...transform);
    }
    function servo(side, radius, width) {
      cylinder(seal, 0, 0, 0, radius, width, "x", radius, 16);
      const x = side * width * 0.5;
      cylinder(edge, x, 0, 0, radius * 0.89, 14, "x", radius * 0.89, 12);
      cylinder(carbon, x + side * 8, 0, 0, radius * 0.73, 12, "x");
      cylinder(amber, x + side * 16, 0, 0, radius * 0.44, 6, "x", radius * 0.44, 12);
      cylinder(seal, x + side * 20, 0, 0, radius * 0.3, 7, "x", radius * 0.3, 6);
    }
    draw({ ...kit, box, plate, servo });
  }, material);
  part.geometry.scale(0.001, 0.001, 0.001);
  return part;
}

function helmet(chest) {
  const head = section(chest, "optic", 0, 668, 56, ({ plate, box, cylinder }) => {
    plate(carbon, [
      [-141, 62, 72, 8], [-95, 108, 117], [-37, 140, 151],
      [53, 139, 152], [112, 101, 110, -13],
    ]);
    // Black wraparound visor and a swept ceramic brow over the ranging lens.
    plate(glass, [[-42, 134, 59, 109], [38, 150, 63, 108], [64, 140, 50, 100]]);
    plate(ceramic, [
      [25, 154, 168, 7], [51, 160, 171, 9],
      [122, 125, 132, -13], [151, 91, 92, -22],
    ]);
    plate(steel, [[145, 77, 68, -36], [157, 66, 57, -37]]);
    box(amber, 0, 89, 151, 33, 94, 7, -0.71);
    for (let k = 0; k < 4; k++)
      box(seal, 0, -56 + 20 * k, -144 - k * 2, 119, 11, 20, -0.19);
    cylinder(seal, 0, -6, 174, 55, 28, "z", 55, 24);
    cylinder(steel, 0, -6, 192, 47, 13, "z", 49, 24);
    cylinder(glass, 0, -6, 201, 41, 9, "z", 41, 24);
    plate(steel, [[-130, 54, 37, 88], [-69, 72, 40, 113], [-40, 58, 32, 121]]);
    for (let i = 0; i < 3; i++)
      box(seal, 0, -74 - 17 * i, 153 - i * 7, 78 - 9 * i, 10, 10, 0.4);
    for (const s of sides) {
      plate(edge, [
        [-110, 16, 50, 69, 75 * s], [-62, 32, 66, 88, 91 * s],
        [-37, 29, 65, 87, 106 * s],
      ]);
      box(ceramic, s * 94, 38, 158, 111, 27, 43, 0, 0, 0.18 * s);
      box(seal, s * 81, 87, 148, 48, 12, 6, -0.71);
      cylinder(seal, 143 * s, -12, -24, 76, 38, "x", 76, 12);
      cylinder(steel, 163 * s, -12, -24, 62, 15, "x", 62, 12);
      cylinder(amber, 172 * s, -12, -24, 38, 9, "x", 38, 6);
      cylinder(carbon, 178 * s, -12, -24, 24, 9, "x", 24, 6);
      box(edge, 184 * s, -12, -24, 6, 8, 35, -0.7);
      box(carbon, s * 137, 52, -99, 37, 104, 42, -0.35);
      box(steel, s * 137, 131, -129, 18, 102, 21, -0.35);
      box(amber, s * 137, 169, -143, 19, 12, 23, -0.35);
    }
  });
  section(head, "rangefinder", 0, 0, 0, ({ cylinder, box }) => {
    cylinder(0xff2e0a, 0, -6, 207, 35, 10, "z", 35, 24);
    cylinder(0xffdfae, 0, -6, 213, 16, 4, "z", 16, 16);
    for (const s of sides) {
      box(0xff2408, s * 83, -3, 173, 65, 16, 8, 0, 0, 0.18 * s);
      box(0xff7040, s * 111, -2, 172, 8, 32, 8);
    }
  }, new T.MeshBasicMaterial({ vertexColors: true }));
  const sensor = glow(0xff2d0b, 0.24);
  sensor.name = "sensor";
  sensor.position.set(0, -0.006, 0.218);
  head.add(sensor);
}

function torso(hips) {
  return section(hips, "upper", 0, 180, 0, ({ plate, box, cylinder, pipe }) => {
    plate(seal, [
      [-18, 101, 83], [78, 133, 96], [312, 221, 146],
      [427, 205, 134], [503, 108, 93],
    ]);
    // Overlapping abdominal lames, with the waist actuators left exposed.
    for (let n = 0; n < 3; n++) {
      const y = n * 60;
      plate(n === 2 ? edge : steel, [
        [9 + y, 88 + n * 16, 54, 60 + 9 * n],
        [24 + y, 119 + n * 16, 65, 65 + 9 * n],
        [61 + y, 114 + n * 16, 57, 62 + 9 * n],
      ]);
    }
    cylinder(steel, 0, 530, 20, 76, 126);
    for (let i = 0; i < 3; i++) cylinder(seal, 0, 509 + 22 * i, 20, 84, 12);
    cylinder(amber, 0, 544, 20, 81, 8);
    plate(carbon, [[146, 143, 131], [279, 212, 171], [463, 214, 149], [506, 142, 113]]);
    for (const s of sides) {
      cylinder(steel, 226 * s, 390, 0, 84, 143, "x");
      pipe(edge, 15, [[90 * s, -16, -55], [139 * s, 42, -93], [170 * s, 209, -79]]);
      pipe(copper, 9, [[99 * s, -12, -38], [147 * s, 58, -53], [158 * s, 165, -42]]);
      plate(ceramic, [
        [181, 42, 35, 127, 68 * s], [276, 93, 64, 133, 111 * s],
        [402, 104, 76, 137, 124 * s], [450, 93, 71, 117, 122 * s],
        [483, 48, 52, 69, 136 * s],
      ]);
      box(steel, s * 116, 318, 204, 149, 16, 11, 0, 0, 0.39 * s);
      box(amber, s * 116, 343, 208, 149, 25, 10, 0, 0, 0.39 * s);
      cylinder(steel, s * 74, 404, 213, 11, 9, "z", 11, 6);
      // Dorsal heat exchangers and their protected feed lines.
      plate(steel, [
        [159, 44, 27, -119, s * 108], [211, 62, 59, -147, s * 119],
        [435, 63, 65, -138, s * 119], [506, 46, 42, -102, s * 119],
      ]);
      box(seal, s * 119, 314, -205, 94, 185, 12);
      for (let i = 0; i < 6; i++)
        box(edge, s * 119, 240 + i * 29, -212, 86, 9, 23, -0.43);
      box(amber, s * 119, 423, -203, 83, 19, 9);
      pipe(seal, 12, [[91 * s, 400, -180], [89 * s, 468, -188], [60 * s, 474, -145]]);
    }
    plate(carbon, [[207, 19, 39, 136], [348, 44, 40, 167], [472, 37, 30, 140]]);
    cylinder(seal, 0, 340, 206, 37, 18, "z", 37, 8);
    cylinder(amber, 0, 340, 217, 25, 7, "z", 25, 8);
    cylinder(carbon, 0, 340, 222, 16, 7, "z", 16, 6);
    for (let i = 0; i < 5; i++) {
      box(steel, 0, 145 + 61 * i, -145, 79, 41, 61, -0.19);
      box(i < 3 ? edge : amber, 0, 145 + 61 * i, -176, 41, 11, 9, -0.19);
    }
  });
}

function armature(chest, s) {
  const arm = section(chest, "arm" + s, s * 288, 389, 0, ({ servo, cylinder, plate, box, pipe }) => {
    servo(s, 107, 203);
    cylinder(carbon, 0, -163, 0, 73, 255);
    cylinder(edge, 0, -228, 0, 74, 57);
    cylinder(seal, 0, -187, 0, 85, 31);
    for (const j of sides) cylinder(steel, s * 62, -165, j * 40, 24, 157);
    cylinder(edge, 0, -164, 76, 21, 141);
    cylinder(copper, 0, -129, 76, 25, 37);
    pipe(seal, 13, [[0, -53, -88], [s * 50, -145, -108], [s * 23, -294, -51]]);
    plate(ceramic, [
      [-115, 65, 93, 0, s * 73], [-48, 110, 128, 0, s * 45],
      [60, 125, 142, 0, s * 19], [126, 106, 116, 0, s * 6],
      [140, 73, 89, 0, s * 2],
    ]);
    // Bold asymmetric identification band on the striking shoulder.
    const stripe = s < 0 ? amber : steel;
    for (const j of sides) {
      box(stripe, s * 47, 28, j * 141, 53, 106, 10, 0.13 * j, 0, -0.24 * s);
      for (let i = 0; i < 2; i++)
        box(ceramic, s * (47 + i * 4), 26 + i * 17, j * (147 + i * 2), 42, 7, 7, 0.13 * j, 0, 0.32 * s);
    }
    box(carbon, s * 152, 5, 0, 14, 76, 120, 0, 0, 0.105 * s);
    for (const j of [-1, 0, 1])
      box(j ? edge : amber, s * 162, 5, j * 29, 9, 49, 14, 0.41);
  });
  const wrist = section(arm, "elbow" + s, 0, -324, 0, ({ servo, cylinder, plate, pipe, box }) => {
    servo(s, 78, 165);
    cylinder(steel, 0, -141, 0, 56, 274);
    plate(carbon, [[-247, 64, 76], [-207, 90, 95], [-99, 112, 110], [-64, 81, 81]]);
    plate(ceramic, [
      [-222, 46, 53, 24, 34 * s], [-197, 61, 71, 28, 41 * s],
      [-77, 76, 91, 28, 43 * s], [-44, 48, 64, 33, 36 * s],
    ]);
    for (let k = 0; k < 3; k++)
      box(steel, s * 43, -106 - k * 28, 116 - k * 5, 66, 11, 13, 0.17);
    pipe(edge, 16, [[s * 27, 0, -64], [s * 50, -78, -106], [s * 32, -215, -86]]);
    plate(amber, [[-239, 75, 83], [-221, 88, 91]]);
    cylinder(seal, 0, -254, 0, 69, 31);
  });
  section(wrist, "grip" + s, 0, -286, 0, ({ plate, box, cylinder }) => {
    cylinder(steel, 0, -4, 0, 53, 77);
    plate(carbon, [[-103, 64, 55, 8], [-62, 77, 65, 7], [-17, 54, 46]]);
    box(steel, 0, -60, 68, 122, 51, 22, -0.15);
    for (const j of [-1, 0, 1]) {
      const x = 48 * j;
      box(edge, x * 0.89, -67, 81, 35, 33, 10, -0.15);
      cylinder(seal, x, -101, 44, 29, 44, "x", 29, 10);
      box(steel, x, -135, 47, 39, 73, 48, 0.26);
      cylinder(carbon, x, -152, 44, 24, 44, "x", 24, 10);
      box(edge, x, -127, 76, 33, 26, 11, 0.26);
      box(edge, x, -169, 9, 37, 36, 65, -0.36);
      box(seal, x, -163, -31, 32, 30, 40, 0.62);
    }
    box(steel, -63 * s, -103, -42, 48, 102, 43, 0.25, 0, -0.31 * s);
  });
}

function undercarriage(hips, s) {
  const leg = section(hips, "leg" + s, s * 147, 0, 0, ({ servo, plate, cylinder, pipe, box }) => {
    servo(s, 90, 168);
    cylinder(steel, 0, -209, 0, 73, 414);
    cylinder(seal, 0, -143, 0, 93, 47);
    plate(carbon, [[-420, 69, 71], [-291, 108, 104], [-167, 102, 104]]);
    plate(ceramic, [
      [-397, 63, 69, 19], [-353, 91, 85, 24, s * 9],
      [-218, 111, 117, 29, s * 12], [-168, 90, 97, 20, s * 9],
    ]);
    plate(amber, [[-339, 95, 91, 24, s * 9], [-318, 99, 96, 25, s * 9]]);
    cylinder(steel, s * 108, -231, 16, 69, 57, "x", 69, 12);
    cylinder(carbon, s * 137, -231, 16, 50, 10, "x", 50, 12);
    cylinder(edge, s * 143, -231, 16, 26, 6, "x", 26, 6);
    for (let k = 0; k < 3; k++)
      box(steel, s * 15, -238 - 18 * k, 143 - k * 5, 62, 9, 11, 0.26);
    for (const j of sides) {
      cylinder(edge, j * 37, -267, -99, 18, 229, "y", 18, 10);
      cylinder(steel, j * 37, -252, -99, 27, 114, "y", 27, 10);
      cylinder(amber, j * 37, -206, -99, 29, 12, "y", 29, 10);
    }
    pipe(seal, 21, [[s * 54, -98, -57], [s * 88, -222, -97], [s * 55, -393, -62]]);
  });
  const shin = section(leg, "knee" + s, 0, -460, 0, ({ servo, plate, cylinder, box }) => {
    servo(s, 94, 187);
    plate(steel, [[-74, 64, 41, 68], [-14, 96, 48, 81], [64, 83, 41, 67]]);
    box(amber, 0, -4, 128, 94, 21, 8);
    for (const j of sides)
      cylinder(carbon, j * 51, 27, 122, 9, 12, "z", 9, 6);
    plate(carbon, [[-431, 47, 57], [-230, 90, 105, -32], [-110, 84, 92, -35], [-51, 59, 60]]);
    plate(ceramic, [
      [-392, 45, 34, 36], [-272, 72, 65, 33],
      [-126, 91, 68, 45], [-86, 72, 54, 46],
    ]);
    for (const j of sides) {
      cylinder(edge, j * 53, -309, -52, 16, 195);
      cylinder(seal, j * 53, -268, -52, 23, 121);
    }
    box(steel, 0, -202, 105, 22, 135, 12, 0.1);
    plate(steel, [
      [-291, 44, 32, -80], [-195, 67, 48, -97], [-110, 54, 36, -91],
    ]);
    for (let i = 0; i < 4; i++)
      box(i === 0 ? amber : seal, 0, -124 - 19 * i, -132 - i * 4, 64, 10, 11, -0.21);
    cylinder(steel, 0, -412, 0, 57, 64);
  });
  section(shin, "foot" + s, 0, -460, 0, ({ plate, servo, box }) => {
    servo(s, 59, 116);
    plate(seal, [[-83, 89, 165, 63], [-50, 94, 166, 63], [-26, 84, 153, 61]]);
    plate(steel, [[-33, 88, 158, 62], [11, 79, 137, 47], [47, 51, 63]]);
    plate(ceramic, [[-38, 91, 82, 146], [-3, 87, 72, 141], [23, 62, 46, 108]]);
    for (const j of sides) {
      box(carbon, j * 34, -21, 221, 7, 37, 8, -0.42);
      box(amber, j * 87, -21, 113, 12, 21, 61);
    }
    for (let k = 0; k < 5; k++)
      box(carbon, 0, -77, -52 + 59 * k, 188, 19, 33);
  });
}

export function sentinel() {
  const template = new T.Group();
  template.userData.bot = true;
  const hips = section(template, "pelvis", 0, 987, 0, ({ plate, cylinder }) => {
    plate(carbon, [[-91, 66, 75], [-4, 171, 126], [99, 168, 132], [125, 127, 93]]);
    plate(edge, [[-43, 52, 61, 54], [64, 113, 59, 83], [92, 102, 46, 81]]);
    cylinder(seal, 0, 151, 0, 117, 72);
    cylinder(steel, 0, 145, 0, 126, 17);
  });
  const chest = torso(hips);
  helmet(chest);
  for (const side of sides) {
    armature(chest, side);
    undercarriage(hips, side);
  }
  return template;
}

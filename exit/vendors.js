import * as T from "three";
import { assembly } from "../geometry";
import { paint } from "./scenery";
import { coat, decal } from "./materials";

// Shapes, finishes and counter props are based on the supplied night/day views.
// The first five units form the gas yard. The rest line the two drive aisles.
const stalls = [
  [
    "CUPAGAHWA",
    "silver",
    0xb8b9bc,
    0x084d44,
    "Karak|Gahwa|Luqaimat",
    "قهوة",
    "coffee",
  ],
  [
    "SHE BURGER",
    "ribbed",
    0x454651,
    0xdac593,
    "Classic|Double|Smash",
    "SHE",
    "grill",
  ],
  [
    "POUNDERS",
    "diner",
    0xdeb680,
    0x993323,
    "Slider|Truffle|Fries",
    "P",
    "grill",
  ],
  [
    "SLICE & BUN",
    "cab",
    0xb84224,
    0xf5bc4d,
    "Margherita|Pepperoni|Garlic",
    "S+B",
    "pizza",
  ],
  [
    "Thai Corner",
    "pagoda",
    0x1e7665,
    0xffb345,
    "Tom Yum|Pad Thai|Mango",
    "TC",
    "wok",
  ],
  [
    "NASH",
    "flame",
    0xd3261f,
    0x211c24,
    "Hot chicken|Tenders|Pickles",
    "HOT",
    "grill",
  ],
  [
    "SADDLE",
    "timber",
    0x995433,
    0x292329,
    "Flat white|Cortado|Crepes",
    "S",
    "coffee",
  ],
  [
    "Baskin Robbins",
    "scoop",
    0x3755a0,
    0xef659e,
    "Praline|Mint|Vanilla",
    "31",
    "ice",
  ],
  [
    "% ARABICA",
    "round",
    0xe6dfcf,
    0x211d1b,
    "Espresso|Latte|Matcha",
    "%",
    "coffee",
  ],
  ["DIP’D", "cab", 0xeaa531, 0x5a2920, "Wagyu|Cheese|Smoky", "D", "grill"],
  ["RUMAILAH", "dairy", 0x9ecfde, 0x173e5d, "Milk|Mango|Pistachio", "R", "ice"],
  [
    "Steaks & Butter",
    "ribbed",
    0x372629,
    0xf19727,
    "Rib eye|Butter|Chips",
    "S&B",
    "grill",
  ],
  [
    "LOBSTER & CO",
    "silver",
    0xb5ae9e,
    0x9b2529,
    "Lobster|Rolls|Bisque",
    "L",
    "sea",
  ],
  [
    "JOE & THE JUICE",
    "juice",
    0xd896b1,
    0x1f1d25,
    "Ginger|Apple|Avocado",
    "J",
    "juice",
  ],
  [
    "YUKINOHANA",
    "pagoda",
    0x70412c,
    0x3c84d7,
    "Snow ice|Melon|Mochi",
    "雪",
    "ice",
  ],
  [
    "Surge",
    "cab",
    0x31688d,
    0xebb14c,
    "V60|Cold brew|Affogato",
    "SG",
    "coffee",
  ],
  [
    "THE MATCHA TOKYO",
    "timber",
    0xa1ad6d,
    0x25412e,
    "Matcha|Yuzu|Tea",
    "茶",
    "tea",
  ],
  ["Chopstx", "wok", 0x2d2831, 0xca4130, "Bao|Ramen|Gyoza", "CX", "wok"],
  [
    "BBQ Station",
    "smoke",
    0x5f3433,
    0xf3b967,
    "Brisket|Ribs|Slaw",
    "BBQ",
    "grill",
  ],
];
const ink = 0x201f27,
  cream = 0xffefd1,
  chrome = 0xb6b6b1;
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
function label(info, id, menu = false) {
  const [title, style, color, accent, items, logo] = info;
  return paint(menu ? 256 : 768, menu ? 448 : 152, (g, w, h) => {
    const bright = [1, 3, 4, 11, 15, 18].includes(id);
    const paper = hex(bright ? ink : accent),
      type = hex(bright ? accent : cream);
    g.fillStyle = paper;
    if (
      menu ||
      !["timber", "ribbed", "juice", "flame", "dairy"].includes(style)
    ) {
      g.beginPath();
      g.roundRect(0, 0, w, h, menu ? 12 : id % 2 ? 2 : 62);
      g.fill();
      g.strokeStyle = type;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(7, 7, w - 14, h - 14, id % 2 ? 1 : 40);
      g.stroke();
    }
    g.textAlign = "center";
    g.fillStyle = type;
    g.textBaseline = "middle";
    if (!menu) {
      g.shadowBlur = 12;
      g.shadowColor = type;
      g.font = [
        "900 93px Arial",
        "800 110px Barlow Condensed",
        "italic bold 100px Georgia",
        "bold 89px IBM Plex Mono",
      ][id % 4];
      g.fillText(title, w / 2, h / 2 + 3, w - 84);
      return;
    }
    g.font = "bold 61px Georgia";
    g.fillText(logo, 128, 73, 178);
    g.font = "bold 20px Arial";
    g.fillText("MENU     /     AED", 128, 133);
    g.fillRect(24, 158, 208, 3);
    g.font = "bold 25px Arial";
    items.split("|").forEach((v, k) => {
      g.textAlign = "left";
      g.fillText(v, 22, 196 + k * 57, 154);
      g.textAlign = "right";
      g.fillText(String(12 + ((id * 5 + k * 7) % 25)), 232, 196 + k * 57);
    });
    g.fillRect(24, 352, 208, 2);
    g.textAlign = "center";
    g.fillText("BAY    " + String(id + 1).padStart(2, "0"), 128, 397);
  });
}
function cook(m, id, color, accent) {
  const skin = [0xc5855a, 0x965039, 0xf3b983, 0x774330, 0xa8654a][id % 5];
  const chef = assembly(
    m,
    "counter staff",
    [0.83, 1.51, 1],
    ({ oval, cylinder, round }) => {
      oval(id % 2 ? cream : color, 0, 0.21, 0, 0.48, 0.69, 0.57);
      round(accent, 0.19, 0.18, 0, 0.1, 0.57, 0.36, 0.045);
      cylinder(skin, 0, 0.55, 0, 0.102, 0.27);
      oval(skin, 0, 0.74, 0, 0.35, 0.45, 0.32);
      oval(ink, -0.05, 0.81, 0, 0.34, 0.37, 0.345);
      oval(skin, 0.176, 0.715, 0, 0.056, 0.081, 0.05);
      for (const j of [-1, 1]) {
        oval(ink, 0.155, 0.763, j * 0.064, 0.028, 0.026, 0.029);
        oval(skin, 0, 0.716, j * 0.16, 0.047, 0.079, 0.034);
        oval(id % 2 ? cream : color, 0.066, 0.338, j * 0.295, 0.23, 0.24, 0.19);
      }
      cylinder(id % 3 ? accent : cream, 0, 0.926, 0, 0.204, 0.125);
      if (id % 3) oval(accent, 0.167, 0.908, 0, 0.261, 0.031, 0.312);
      else oval(cream, 0, 1.006, 0, 0.49, 0.204, 0.431);
    },
  );
  for (const j of [-1, 1])
    assembly(chef, "reach" + j, [0.082, 0.34, j * 0.28], ({ oval, round }) => {
      round(skin, 0.123, -0.108, 0, 0.347, 0.129, 0.14, 0.055, 0, 0, -0.7);
      oval(skin, 0.321, -0.127, 0, 0.321, 0.119, 0.115, 0, 0, 0.54);
      oval(ink, 0.476, -0.032, 0, 0.16, 0.146, 0.133);
    });
  return chef;
}
export function vendor(id) {
  const info = stalls[id],
    [title, style, color, accent, , , meal] = info;
  const root = new T.Group();
  root.name = title;
  const cab = style === "cab" || style === "diner",
    silver = ["silver", "round", "scoop", "juice", "dairy"].includes(style);
  const start = cab ? -1.68 : -4.04,
    mid = (4.12 + start) * 0.5,
    len = 4.12 - start;
  const height = 3.25 + (id % 4) * 0.115,
    lip = height - 0.41,
    trim = id % 3 === 0 ? chrome : accent;
  assembly(
    root,
    "kitchen",
    [0, 0, 0],
    ({ round, cylinder, oval, pipe, ring }) => {
      round(ink, 0, 0.52, 0, 2.63, 0.24, 8, 0.09);
      if (cab) {
        round(color, 0, 1.64, -2.87, 2.75, 2.31, 2.25, 0.31);
        round(color, 0, 1, -3.92, 2.78, 1.14, 1.01, 0.23);
        round(0x243347, 0, 2.17, -3.901, 2.54, 0.98, 0.26, 0.1, 0.27);
        round(chrome, 0, 0.54, -4.426, 2.89, 0.207, 0.18, 0.065);
        for (let k = 0; k < 6; k++)
          round(ink, 0, 0.78 + k * 0.114, -4.428, 1.55, 0.061, 0.07);
        for (const j of [-1, 1]) {
          round(0x293748, j * 1.367, 2.17, -2.79, 0.06, 0.91, 1.64, 0.028);
          round(chrome, j * 1.39, 1.56, -2.36, 0.07, 0.069, 0.334);
          cylinder(cream, j * 1.086, 1.14, -4.43, 0.17, 0.12, "z");
          round(ink, j * 1.56, 2.1, -3.38, 0.27, 0.44, 0.127, 0.06);
        }
      } else {
        pipe(chrome, 0.054, [
          [-0.86, 0.48, -3.9],
          [0, 0.46, -4.64],
          [0.86, 0.48, -3.9],
        ]);
        cylinder(ink, 0, 0.25, -4.52, 0.081, 0.5);
      }
      round(color, 0, 1.024, mid, 3.08, 0.93, len, silver ? 0.39 : 0.07);
      round(color, -1.38, 2.11, mid, 0.32, 2.08, len, 0.13);
      round(
        color,
        0,
        (height + lip) / 2,
        mid,
        3.08,
        height - lip,
        len,
        silver ? 0.205 : 0.04,
      );
      round(
        color,
        0,
        height - 0.06,
        mid,
        silver ? 2.986 : 3.19,
        silver ? 0.71 : 0.19,
        len,
        silver ? 0.354 : 0.05,
      );
      round(0x26222a, -0.69, 2.06, mid, 0.17, 1.76, len - 0.7);
      for (const j of [-1, 1]) {
        const z = j < 0 ? start : 4.12,
          band = j < 0 ? -1.01 : 3.29;
        round(
          color,
          0,
          2.008,
          (z + band) / 2,
          3.08,
          2.24,
          Math.abs(z - band) + 0.039,
          silver ? 0.415 : 0.036,
        );
        for (const wheel of cab ? [-2.99, 2.69] : [-0.71, 0.71]) {
          cylinder(0x101117, 1.38 * j, 0.555, wheel, 0.552, 0.559, "x");
          cylinder(chrome, 1.654 * j, 0.555, wheel, 0.343, 0.091, "x");
          cylinder(ink, 1.708 * j, 0.555, wheel, 0.203, 0.044, "x");
          for (let b = 0; b < 5; b++)
            cylinder(
              chrome,
              j * 1.743,
              0.555 + 0.124 * Math.cos(b * 1.257),
              wheel + 0.124 * Math.sin(b * 1.257),
              0.035,
              0.047,
              "x",
              0.035,
              6,
            );
        }
        round(0xc23420, 1.18 * j, 1.046, 4.11, 0.267, 0.47, 0.098, 0.036);
        round(chrome, 0, 2.08, z, 2.34, 0.085, 0.07);
        const dz = j < 0 ? -0.977 : 3.243;
        round(trim, 1.526, 2.23, dz, 0.145, 1.51, 0.11);
        pipe(chrome, 0.027, [
          [1.5, 2.12, dz],
          [2.53, lip - 0.18, dz],
        ]);
      }
      round(trim, 1.5, 0.74, mid, 0.08, 0.098, len - 0.541);
      round(0x905537, 1.49, 1.517, 1.127, 1.06, 0.125, 4.663);
      round(trim, 2.02, 1.537, 1.127, 0.061, 0.103, 4.601);
      if (silver) {
        for (let k = 0; k < 9; k++)
          round(
            k % 2 ? chrome : color,
            1.522,
            1.61 + 0.155 * k,
            -2.53,
            0.055,
            0.055,
            2.15,
          );
        for (let n = -3; n < 4; n++)
          round(chrome, 0, 2 + n * 0.232, start, 0.0 + 2.18, 0.033, 0.042);
      } else if (
        style === "ribbed" ||
        style === "timber" ||
        style === "smoke"
      ) {
        for (let n = 0; n < 34; n++) {
          let z = start + 0.24 + ((len - 0.42) * n) / 34;
          const full = z < -1.06 || z > 3.42;
          round(
            n % 4 ? color : trim,
            1.553,
            full ? 1.965 : 1.045,
            z,
            0.104,
            full ? 2.54 : 0.769,
            0.092,
          );
        }
      } else if (!cab) {
        for (let n = 0; n < 16; n++) {
          const z = start + 0.37 + n * 0.477;
          round(
            id % 2 ? cream : accent,
            1.55,
            1.089,
            z,
            0.052,
            0.33,
            0.174,
            0.02,
            0.31,
          );
        }
      }
      const striped = [2, 3, 7, 9, 13, 16].includes(id),
        awning = striped ? 10 : 1;
      for (let n = 0; n < awning; n++) {
        const z = 1.12 + ((n + 0.5) / awning - 0.5) * 4.61;
        round(
          striped && n % 2 ? cream : accent,
          2.033,
          lip - 0.026,
          z,
          1.35,
          0.106,
          4.61 / awning,
          0.031,
          0,
          0,
          -0.145,
        );
        if (striped)
          round(
            n % 2 ? cream : accent,
            2.67,
            lip - 0.19,
            z,
            0.067,
            0.212,
            0.464,
          );
      }
      if (style === "pagoda") {
        for (const j of [-1, 1])
          round(
            ink,
            0.84 * j,
            height + 0.267,
            mid,
            1.99,
            0.151,
            len + 0.4,
            0.055,
            0,
            0,
            -j * 0.48,
          );
      } else {
        round(0x6b6966, -0.42, height + 0.34, 3, 1.17, 0.62, 1.32, 0.087);
        for (let i = 0; i < (id % 3) + 1; i++) {
          cylinder(ink, -0.68, height + 0.4, -0.45 - i * 0.702, 0.202, 0.994);
          cylinder(
            chrome,
            -0.68,
            height + 0.865,
            -0.45 - i * 0.702,
            0.27,
            0.104,
          );
        }
      }
      if (["wok", "tea", "sea"].includes(meal)) {
        for (let k = 0; k < 4; k++) {
          oval(
            meal === "wok" ? 0xff4926 : cream,
            2.586,
            lip - 0.346,
            -0.55 + k * 1.1,
            0.286,
            0.431,
            0.287,
          );
          cylinder(ink, 2.586, lip - 0.117, -0.55 + k * 1.1, 0.086, 0.123);
        }
      }
      for (let k = 0; k < 6; k++) {
        const z = 1.86 + k * 0.204;
        if (meal === "ice" || meal === "juice") {
          oval(
            [0xffba87, 0xc04659, 0x83ad4b, cream, 0xfcbe26, 0x673346][k],
            1.69,
            1.69,
            z,
            0.22,
            0.211,
            0.21,
          );
        } else {
          cylinder(k % 2 ? 0xe14527 : 0xfdbd44, 1.48, 1.73, z, 0.067, 0.32);
          cylinder(cream, 1.48, 1.918, z, 0.037, 0.084);
        }
      }
      const coffee = meal === "coffee" || meal === "tea";
      round(
        coffee ? chrome : ink,
        1,
        coffee ? 1.91 : 1.7,
        -0.43,
        0.66,
        coffee ? 0.635 : 0.26,
        0.85,
        0.084,
      );
      for (let i = 0; i < 3; i++) {
        if (coffee) {
          cylinder(
            cream,
            1.526,
            1.671,
            -0.7 + i * 0.22,
            0.085,
            0.186,
            "y",
            0.059,
          );
          cylinder(ink, 1.341, 2.07, -0.72 + i * 0.24, 0.052, 0.17, "x");
        } else if (meal === "grill" || meal === "pizza") {
          oval(0xcb7736, 1.12, 1.872, -0.71 + i * 0.27, 0.29, 0.125, 0.255);
        } else
          cylinder(
            accent,
            1.5,
            1.659,
            -0.669 + i * 0.32,
            0.146,
            0.134,
            "y",
            0.082,
          );
      }
      for (let k = 0; k < 2; k++)
        round(chrome, 1.17, height + 0.21, 0.14 + 2.11 * k, 0.087, 0.79, 0.087);
    },
    coat(silver ? "steel" : style === "timber" ? "wood" : "enamel"),
  );
  const signZ = cab ? 1 : 0;
  decal(
    root,
    1.45,
    height + (style === "pagoda" ? 0.99 : 0.57),
    signZ,
    cab ? 5 : 6.21,
    1.16,
    label(info, id),
  );
  decal(
    root,
    1.62,
    2.223,
    cab ? 3.739 : -1.72,
    0.81,
    1.368,
    label(info, id, true),
  );
  if (!cab)
    decal(
      root,
      1.576,
      2.08,
      -3.003,
      1.45,
      1.74,
      paint(256, 300, (g) => {
        g.translate(128, 150);
        g.fillStyle = hex(accent);
        if (style === "flame") {
          g.fillStyle = "#fff7da";
          g.beginPath();
          g.moveTo(-100, 112);
          g.bezierCurveTo(-57, 77, -132, 25, -27, -80);
          g.quadraticCurveTo(-33, 4, -2, 14);
          g.quadraticCurveTo(27, -26, 21, -149);
          g.bezierCurveTo(142, -14, 109, 72, 76, 115);
          g.fill();
          g.fillStyle = "#b32321";
          g.beginPath();
          g.arc(0, 14, 79, 0, 7);
          g.fill();
        } else if (style === "juice" || style === "ribbed") {
          g.rotate(-0.17);
          g.fillRect(-120, -64, 240, 128);
          g.strokeStyle = hex(cream);
          g.lineWidth = 4;
          g.strokeRect(-111, -58, 222, 116);
        } else if (meal === "ice") {
          g.fillStyle = "#e7ad6c";
          g.beginPath();
          g.moveTo(-80, 23);
          g.lineTo(0, 149);
          g.lineTo(80, 23);
          g.fill();
          g.fillStyle = hex(accent);
          g.beginPath();
          g.arc(0, -15, 90, 0, 7);
          g.fill();
        } else if (style === "timber" || style === "wok") {
          g.beginPath();
          g.moveTo(-113, -125);
          g.lineTo(113, -125);
          g.lineTo(113, 57);
          g.lineTo(0, 138);
          g.lineTo(-113, 57);
          g.fill();
        } else {
          if (id % 2 === 0)
            for (let k = 0; k < 22; k++) {
              g.rotate(Math.PI / 11);
              g.fillStyle = hex(k % 2 ? accent : cream);
              g.fillRect(-5, 86, 10, 18 + (k % 4) * 6);
            }
          g.fillStyle = hex(accent);
          g.beginPath();
          g.arc(0, 0, 86, 0, 7);
          g.fill();
          g.strokeStyle = hex(cream);
          g.lineWidth = 6;
          g.stroke();
        }
        g.fillStyle = "#fff1bf";
        g.font = "900 59px Georgia";
        g.textAlign = "center";
        g.fillText(info[5], 0, 19, 121);
      }),
    );
  // Product lettering on the approach end and a recipe-specific livery below the hatch.
  decal(root, 0, 2.19, 4.137, 2.3, 0.68, label(info, id), 0);
  if (!cab)
    decal(root, 0, 2.32, start - 0.048, 2.29, 0.66, label(info, id), Math.PI);
  if (!["ribbed", "timber", "smoke"].includes(style)) {
    decal(
      root,
      1.607,
      1.137,
      1.21,
      3.96,
      0.549,
      paint(640, 96, (g) => {
        if (style === "flame") {
          g.fillStyle = "#fffad4";
          g.beginPath();
          g.moveTo(0, 96);
          for (let k = 0; k <= 16; k++) {
            const x = k * 40;
            g.quadraticCurveTo(x - 19, 41, x + 24, 19 - (k % 3) * 9);
            g.quadraticCurveTo(x + 8, 45, x + 40, 74);
          }
          g.lineTo(640, 96);
          g.fill();
        } else {
          g.fillStyle = hex(accent);
          g.beginPath();
          g.roundRect(0, 0, 640, 96, style === "silver" ? 48 : 3);
          g.fill();
          g.font = "bold 41px Arial";
          g.textAlign = "center";
          g.fillStyle = hex(cream);
          g.fillText(
            info[4].replaceAll("|", "   •   ").toUpperCase(),
            320,
            63,
            574,
          );
        }
      }),
    );
  }
  const light = new T.Mesh(
    new T.BoxGeometry(0.061, 0.049, 4.238),
    new T.MeshBasicMaterial({ color: 0xffdf9b }),
  );
  light.position.set(1.77, lip - 0.15, 1.12);
  root.add(light);
  const chef = cook(root, id, color, accent);
  const kitchen = new T.Mesh(
    new T.PlaneGeometry(4.24, 1.29),
    new T.MeshBasicMaterial({
      map: paint(512, 162, (g) => {
        g.fillStyle = hex(id % 2 ? ink : color);
        g.fillRect(0, 0, 512, 162);
        for (let n = 0; n < 4; n++) {
          g.fillStyle = "#fff2b931";
          g.fillRect(0, 39 * n, 512, 2);
          for (let l = 0; l < 8; l++)
            g.fillRect(l * 82 + (n % 2) * 41, 39 * n, 2, 39);
        }
        g.fillStyle = "#241f28";
        g.fillRect(0, 112, 512, 12);
        for (let i = 0; i < 13; i++) {
          g.fillStyle = hex([cream, accent, 0x8f3528, 0xb68e39][(i + id) % 4]);
          const h = 25 + (i % 3) * 11;
          g.fillRect(i * 41, 112 - h, 25, h);
          g.fillRect(i * 41 + 6, 102 - h, 13, 12);
        }
      }),
    }),
  );
  kitchen.rotation.y = Math.PI / 2;
  kitchen.position.set(-0.48, 2.17, 1.11);
  root.add(kitchen);
  const arms = [
    chef.getObjectByName("reach-1"),
    chef.getObjectByName("reach1"),
  ];
  return {
    model: root,
    gesture(t, alert) {
      const u = t * 3 + id * 2.3;
      chef.position.y =
        1.52 +
        0.028 * Math.sin(u) -
        (alert ? 0.169 + 0.135 * Math.sin(u * 0.61) : 0);
      chef.rotation.y = Math.sin(u * 0.74) * (alert ? 0.87 : 0.36);
      chef.rotation.z = alert
        ? -0.18 + 0.086 * Math.sin(u)
        : 0.04 * Math.cos(u);
      arms[0].rotation.z = alert
        ? 1.44 + 0.36 * Math.cos(u * 1.64)
        : 0.25 * Math.cos(u);
      arms[1].rotation.z = alert
        ? 0.53 + 0.161 * Math.cos(u)
        : 0.22 * Math.sin(u);
    },
  };
}

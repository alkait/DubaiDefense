import { paint } from "./scenery";
import { decal, finish } from "./materials";
// In order along the two sides of the curved arcade, starting in the west.
const directory = [
  ["spinneys", "fruit", 0x155835, "PRODUCE"],
  ["BinSina", "pharmacy", 0x193153, "PHARMACY"],
  ["Al Jaber", "optics", 0x8c573d, "OPTICAL"],
  ["Wanderlust", "dress", 0xab795d, "THE COLLECTION"],
  ["Carter & White", "dress", 0x344442, "LINEN"],
  ["Home Bakery", "bread", 0x8b5d49, "KITCHEN"],
  ["LEZZET", "cafe", 0x395442, "LOKUM"],
  ["ATELIER", "scent", 0x2b2531, "PARFUMERIE"],
  ["PICCOLI", "ball", 0xc56463, "PLAY"],
  ["AL ROMAIZAN", "gold", 0x835231, "GOLD"],
  ["STARBUCKS", "cafe", 0x005639, "COFFEE"],
  ["39 STUDIO", "dress", 0x573642, "DESIGN"],
  ["GEEKAY", "arcade", 0x034d9b, "GAMES"],
  ["SALT", "bread", 0x315159, "BURGER"],
  ["CROCHET", "flowers", 0x8c4053, "FLOWERS"],
  ["MIRZAM", "scent", 0x344873, "CHOCOLATE"],
  ["Blu", "pizza", 0x305ea1, "PIZZERIA"],
  ["Patchi", "gold", 0x574736, "CHOCOLAT"],
  ["AROUND THE BLOCK", "cafe", 0x574541, "BREW BAR"],
  ["Al Madani", "dress", 0x1a2b3d, "TAILORING"],
  ["WOLFI’S", "bike", 0x9c231c, "CYCLING"],
  ["TOUCH OF OUD", "scent", 0x32282d, "عـود"],
  ["HUB ZERO", "arcade", 0x472676, "THE ARCADE"],
  ["EARLY LEARNING", "ball", 0x007587, "TOYS"],
  ["Life", "pharmacy", 0x106f93, "PHARMACY"],
  ["The Body Shop", "scent", 0x153b26, "BEAUTY"],
  ["Yi Fang", "juice", 0xad503a, "FRUIT TEA"],
  ["Black Clover", "dress", 0x1a2623, "GOLF"],
  ["Garrett", "bread", 0x385291, "POPCORN"],
  ["WAREHOUSE", "gym", 0x4b482f, "GYM"],
  ["FEELS", "juice", 0xa56842, "JUICE"],
  ["D1 MILANO", "optics", 0x1e2937, "WATCHES"],
  ["HIGH STREET", "gold", 0x473642, "JEWELLERY"],
  ["FORET", "flowers", 0x285946, "BOTANIQUE"],
  ["DUOZOULU", "dress", 0x934324, "SPORT"],
  ["SCENTITUDE", "scent", 0x5b4f79, "PARFUMS"],
  ["CARETTI", "bread", 0x933b4b, "PATISSERIE"],
  ["SOEUR", "dress", 0x836857, "BOUTIQUE"],
  ["AKC", "pharmacy", 0x234770, "CLINIC"],
  ["CODE 8", "scent", 0xae7e42, "FRAGRANCE"],
  ["NOURISH", "fruit", 0x37663c, "FRESH MARKET"],
  ["ASMA", "cafe", 0x784935, "KITCHEN"],
  ["SEVEN MILES", "juice", 0x966336, "JUICE BAR"],
  ["TROPICFEEL", "dress", 0x4c6767, "TRAVEL"],
];
export function storefront(kit, id, x, z, width, a, power) {
  const { box, beam, post, glass, ballShape, root, pool } = kit;
  const [name, kind, color, tag] = directory[id];
  const wood = finish("wood"),
    c = Math.cos(a),
    s = Math.sin(a),
    lit = power;
  const p = (u, y, v) => [x + c * u + s * v, y, z - s * u + c * v];
  const b = (u, y, v, w, h, d, col, m, roll = 0, shape) =>
    box(...p(u, y, v), w, h, d, col, m, a, roll, shape);
  const pipe = (u, v, r, col) => beam(p(...u), p(...v), r, col);
  const ball = (u, y, v, w, h, d, col, mat) =>
    b(u, y, v, w, h, d, col, mat, 0, ballShape);
  const ivory = 0xffe5b1,
    dark = 0x261f22,
    brass = 0xd0a366;
  const accent = [0xffac5d, 0xffedcb, 0xa2dbeb, 0xffb8ad, 0xb4d889][id % 5];
  const height = 4.3 + (id % 4) * 0.25,
    facade = width * 0.493;
  b(0, 3.8, -1.577, width, 7.6, 0.24, color, wood);
  b(0, 0.15, 0.13, width, 0.23, 3.3, 0x634636, wood);
  b(
    0,
    6.78,
    0.12,
    width,
    2.88,
    3.3,
    id % 2 ? 0x866046 : dark,
    id % 2 ? wood : undefined,
  );
  for (let j of [-1, 1]) {
    b(j * facade, 2.85, 0.09, 0.24, 5.72, 3.27, dark);
    for (let k = 0; k < (id % 4) + 1; k++)
      b(
        j * (facade - 0.14 - k * 0.133),
        2.7,
        1.79,
        0.073,
        4.96,
        0.11,
        id % 2 ? brass : ivory,
        wood,
      );
    b(j * (facade - 0.64), 2.66, 1.71, 0.04, 4.77, 0.07, accent, lit);
  }
  const open = ["bread", "fruit", "juice", "pizza", "cafe"].includes(kind);
  if (!open) {
    b(0, 2.42, 1.576, width - 0.6, 4.6, 0.042, 0x8da1b7, glass);
    for (let j of [-1, 1])
      b(j * width * 0.158, 2.39, 1.62, 0.06, 4.43, 0.075, dark);
  } else {
    b(0, 0.72, 1.03, width - 1, 1.03, 0.99, color, wood);
    b(0, 1.24, 1.11, width - 0.84, 0.098, 1.14, ivory);
    for (let j = 0; j < 16; j++)
      b(
        ((j - 7.5) * (width - 0.94)) / 16,
        height - 0.32,
        1.878,
        (width - 0.91) / 16,
        0.142,
        1.179,
        j % 2 ? color : ivory,
      );
  }
  if (["gold", "scent", "optics"].includes(kind)) {
    for (let k = -1; k <= 1; k++)
      for (let i = 0; i < 14; i++) {
        const arc = (t) => [
          k * width * 0.29 + Math.cos(t) * width * 0.126,
          2.72 + Math.sin(t) * 1.4,
          1.781,
        ];
        pipe(
          arc((i * Math.PI) / 14),
          arc(((i + 1) * Math.PI) / 14),
          0.101,
          brass,
        );
      }
  }
  const theme = id % 5;
  const map = paint(768, 160, (g) => {
    const fg = theme === 2 ? "#291d1a" : "#fff0c6";
    g.fillStyle =
      theme === 2 ? "#f1dac2" : "#" + color.toString(16).padStart(6, "0");
    g.fillRect(0, 0, 768, 160);
    g.textAlign = "center";
    g.fillStyle = fg;
    g.font = [
      "bold 92px Georgia",
      "900 95px Arial",
      "italic bold 85px Georgia",
      "700 98px Barlow Condensed",
      "bold 77px IBM Plex Mono",
    ][theme];
    g.fillText(name, 384, 95, 689);
    g.font = "bold 26px Arial";
    g.fillText(tag.split("").join(" "), 384, 137, 550);
  });
  b(0, 5.16, 1.32, width, 1.71, 1.24, color);
  decal(root, ...p(0, 5.16, 1.962), width - 0.41, 1.62, map, a).material.color =
    power.color;
  b(0, 4.23, 1.82, width, 0.064, 0.132, accent, power);
  pool(x + 2 * s, z + 2 * c, width * 0.92, accent);
  const colors = [0xd74938, 0xdda949, 0x9fb551, 0x427b99, 0xd491b0, ivory];
  const n = kind === "bike" ? 2 : 3 + (id % 3);
  for (let k = 0; k < n; k++) {
    const u = ((k - (n - 1) / 2) * width * 0.77) / n,
      col = colors[(k + id) % colors.length];
    const y = 3.49 + (k % 3) * 0.234;
    post(...p(u, (y + 4.43) / 2, 0.42), 0.044, 4.43 - y, dark);
    ball(u, y, 0.42, 0.31, 0.34, 0.31, ivory, power);
    if (kind === "dress") {
      pipe([u, 3.14, -0.23], [u, 2.655, -0.23], 0.054, brass);
      b(u, 1.879, -0.23, 0.721, 1.54 + 0.16 * (k % 2), 0.342, col);
      for (const j of [-1, 1])
        b(
          u + j * 0.453,
          2.118,
          -0.23,
          0.3,
          1.06,
          0.328,
          col,
          undefined,
          j * 0.29,
        );
      ball(u, 2.682, -0.23, 0.329, 0.246, 0.24, brass);
      b(u, 1.958, -0.012, 0.03, 1.254, 0.024, dark);
    } else if (kind === "bike") {
      for (const j of [-1, 1]) {
        for (let l = 0; l < 16; l++) {
          const q = (t) => [
            u + j * 1.02 + 0.69 * Math.sin(t),
            1.07 + 0.69 * Math.cos(t),
            0.5,
          ];
          pipe(q((l * Math.PI) / 8), q(((l + 1) * Math.PI) / 8), 0.085, dark);
        }
        pipe([u + j * 1.02, 1.07, 0.5], [u + j * 0.46, 2.17, 0.5], 0.083, col);
        pipe([u, 1.14, 0.5], [u + j * 0.46, 2.17, 0.5], 0.091, col);
      }
      b(u, 2.05, 0.5, 0.98, 0.087, 0.1, col);
    } else if (kind === "arcade" || kind === "gym") {
      b(u, 1.55, 0.15, 1.21, 2.8, 1, dark);
      b(u, 2, 0.68, 0.988, 0.942, 0.074, col, power);
      b(u, 1.294, 0.918, 1.11, 0.17, 0.723, color);
      for (let t = 0; t < 4; t++)
        ball(u + t * 0.136, 1.434, 1, 0.096, 0.096, 0.096, colors[t], lit);
      if (kind === "gym") {
        pipe([u - 0.674, 2, 0.99], [u + 0.674, 2, 0.99], 0.09, brass);
        for (let j of [-1, 1])
          ball(u + j * 0.571, 2, 0.99, 0.247, 0.64, 0.6, dark);
      }
    } else if (kind === "flowers" || kind === "fruit" || kind === "ball") {
      for (let h = 0; h < 3; h++) {
        b(
          u,
          0.85 + h * 0.408,
          0.954 - h * 0.464,
          (width * 0.7) / n,
          0.37,
          0.56,
          0x96613d,
          wood,
        );
        for (let f = -2; f <= 2; f++)
          ball(
            u + f * 0.209,
            1.122 + h * 0.419,
            0.994 - h * 0.464,
            0.253,
            0.27,
            0.294,
            colors[(h + k + id) % 6],
          );
      }
      if (kind !== "fruit")
        for (let f = 0; f < 7; f++)
          ball(
            u + Math.cos(f) * 0.42,
            2.27 + f * 0.106,
            0.193,
            0.452,
            0.52,
            0.48,
            colors[(k + f) % 6],
          );
    } else if (
      kind === "pizza" ||
      kind === "bread" ||
      kind === "cafe" ||
      kind === "juice"
    ) {
      if (kind === "pizza" || kind === "bread") {
        for (let q = 0; q < 4; q++)
          ball(
            u + (q - 1.5) * 0.261,
            1.411,
            1.15,
            0.292,
            0.19,
            0.412,
            q % 2 ? 0xe68b40 : 0xc3713a,
          );
        if (k === 0) {
          ball(u, 1.766, -0.259, 1.842, 2, 1.23, 0xb06942);
          ball(u, 1.588, 0.331, 1.09, 0.863, 0.17, 0xff9232, lit);
        }
      } else {
        b(u, 1.766, 0.218, 1, 0.936, 0.78, id % 2 ? 0xb7987c : dark);
        for (let l = -1; l <= 1; l++)
          post(
            ...p(u + l * 0.32, 1.52, 1.137),
            0.205,
            0.402,
            l ? ivory : accent,
          );
      }
    } else
      for (let j = 0; j < 3; j++) {
        const sy = 0.85 + j * 0.884;
        b(u, sy, 0.081, (width * 0.717) / n, 0.075, 1.223, ivory, lit);
        if (kind === "gold") {
          ball(u, sy + 0.352, 0.244, 0.546, 0.69, 0.328, dark);
          for (let l = 0; l <= 12; l++)
            ball(
              u + 0.23 * Math.cos(l * 0.26),
              sy + 0.52 - 0.316 * Math.sin(l * 0.26),
              0.422,
              0.055,
              0.059,
              0.05,
              brass,
              lit,
            );
        } else if (kind === "optics") {
          for (const h of [-1, 1])
            ball(u + 0.173 * h, sy + 0.285, 0.367, 0.32, 0.27, 0.084, 0x1f2934);
          b(u, sy + 0.315, 0.38, 0.15, 0.025, 0.045, brass);
        } else {
          for (let t = -2; t <= 2; t++) {
            const dx = u + t * 0.263;
            b(
              dx,
              sy + 0.222,
              0.15,
              0.191,
              0.419,
              0.236,
              kind === "pharmacy" ? ivory : col,
            );
            b(dx, sy + 0.289, 0.284, 0.186, 0.105, 0.037, color);
            post(...p(dx, sy + 0.491, 0.15), 0.125, 0.128, brass);
          }
        }
      }
  }
}

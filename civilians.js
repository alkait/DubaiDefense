import * as T from "three";
import { assembly, shell } from "./geometry";

// Hospital objectives address these survivors by index, including the patient
// on the trolley. The circulating crowds have their own independent roster.
export const cast = [
  "medic",
  "driver",
  "doctor",
  "nurse",
  "patient",
  "surgeon",
  "emirati",
  "abaya",
  "visitor",
  "guest",
  "porter",
  "physician",
];

const ink = 0x182135,
  black = 0x20181b,
  chestnut = 0x633829,
  grey = 0x969292,
  cream = 0xffeed5,
  brass = 0xf3b251,
  snow = 0xeff5f5,
  denim = 0x324766;

// The three draped outfits in each block use the same route seeding as the
// original crowd. People in the same evacuation group have different looks.
export const street = [
  "skater",
  "elder",
  "teacher",
  "traveller",
  "steward",
  "artist",
  "jogger",
  "tourist",
  "mechanic",
  "musician",
  "reader",
  "uncle",
  "aunt",
  "lifeguard",
  "student",
  "technician",
  "architect",
  "cyclist",
  "coach",
  "shopper",
  "guide",
  "tailor",
  "sailor",
  "commuter",
  "clerk",
  "runner",
  "hiker",
];

function outfit(style, hair, skin, color, top, trim, pants, height, width, ...details) {
  return { style, hair, skin, color, top, trim, pants, height, width, details };
}

const wardrobe = {
  medic: outfit("rescue", "crop", 0xb57049, black, 0x107c82, 0x98edcc, 0x123947, 0.96, 0.96, "badge"),
  driver: outfit("utility", "peak", 0x834933, black, 0x214361, brass, ink, 1.05, 1.1, "beard", "badge"),
  doctor: outfit("coat", "side", 0xa36343, black, snow, 0x178b86, denim, 1.04, 1.03, "beard", "scope"),
  nurse: outfit("scrubs", "bun", 0xce895f, chestnut, 0x58becf, 0x215f89, 0x3589a7, 0.95, 0.91, "badge"),
  surgeon: outfit(
    "scrubs",
    "surgical",
    0x70412e,
    black,
    0x254680,
    0x6fd7d3,
    0x20385b,
    1.07,
    1.04,
    "mask",
    "badge",
  ),
  emirati: outfit("kandura", "ghutra", 0xaf6c47, black, 0xfff6df, snow, cream, 1.055, 1.05, "beard"),
  abaya: outfit("abaya", "shayla", 0xc8885e, black, 0x221e34, 0x813e62, ink, 0.94, 0.98, "brooch"),
  visitor: outfit("shirt", "side", 0xe5ab7e, chestnut, 0xb45828, cream, denim, 1, 1.14, "specs", "bag"),
  guest: outfit("blouse", "bun", 0x824226, black, 0xa23f68, brass, 0x372545, 0.965, 0.91, "pendant"),
  porter: outfit(
    "utility",
    "crop",
    0x814327,
    black,
    0x315856,
    0x9bcbb3,
    0x22403d,
    1.01,
    1.13,
    "badge",
    "moustache",
  ),
  physician: outfit("coat", "bob", 0xe4b090, chestnut, snow, 0x4a6598, ink, 0.99, 0.94, "scope", "specs"),
  // Last Exit's four vendors and two younger cinema evacuees.
  barista: outfit("apron", "peak", 0xa86a4e, black, cream, 0x156555, ink, 1, 0.97, "stubble"),
  cook: outfit("chef", "band", 0x80432c, black, snow, 0xcf492a, ink, 1.045, 1.15, "moustache"),
  baker: outfit("apron", "puff", 0x70412e, 0x2d1c20, 0xffab47, 0x7f3041, 0x413045, 0.915, 0.94, "hoops"),
  courier: outfit(
    "safety",
    "peak",
    0xcd8755,
    chestnut,
    0xff6925,
    0xfaf1b7,
    0x273554,
    1.03,
    1.01,
    "beard",
    "pack",
  ),
  designer: outfit("hood", "braids", 0x96512f, black, 0x0a8899, 0xb4e8de, denim, 0.925, 0.9, "pack"),
  photographer: outfit(
    "shirt",
    "curls",
    0xe3ac80,
    0x512f28,
    0xcf9349,
    cream,
    0x37424a,
    1,
    1,
    "camera",
    "specs",
  ),
  // Street clothes and work uniforms.
  skater: outfit("hood", "curls", 0x864b36, black, 0xd6522e, 0xffb136, denim, 1.03, 0.94, "phones"),
  elder: outfit("kandura", "ghutra", 0xa25b38, grey, 0xd8d9dc, cream, snow, 0.998, 1.1, "specs", "beard"),
  teacher: outfit("abaya", "shayla", 0x855139, black, 0x294856, 0x59aca9, ink, 0.94, 0.99, "bag"),
  traveller: outfit("kandura", "kufi", 0x693f2b, black, 0xe5c798, snow, cream, 1.07, 0.94, "beard", "pack"),
  steward: outfit("safety", "peak", 0x975132, black, 0xedcb36, snow, ink, 1.055, 1.11, "badge"),
  artist: outfit(
    "blouse",
    "bob",
    0xeeb891,
    0x793425,
    0x883965,
    0xffcb72,
    denim,
    0.98,
    1.03,
    "bag",
    "hoops",
  ),
  jogger: outfit("sport", "band", 0x62351e, black, 0x199da5, 0xffd474, ink, 1.06, 0.95, "stubble"),
  tourist: outfit(
    "shirt",
    "sun",
    0xdc9d6e,
    grey,
    0x51967e,
    cream,
    0x886346,
    1.01,
    1.16,
    "camera",
    "moustache",
  ),
  mechanic: outfit(
    "utility",
    "crop",
    0x895032,
    chestnut,
    0x485677,
    0xf5ae42,
    0x2f3858,
    0.96,
    1.06,
    "beard",
  ),
  musician: outfit("sport", "puff", 0x87442b, black, 0x6653ac, 0xf9efe4, 0x2c2345, 0.945, 0.92, "phones"),
  reader: outfit("abaya", "shayla", 0xe3ab7f, chestnut, 0x633351, 0xd39d94, ink, 1, 1, "specs"),
  uncle: outfit("kandura", "ghutra", 0xbe7f52, black, 0xd5e1e7, 0xaa4546, cream, 1.045, 1.07, "moustache"),
  aunt: outfit("abaya", "shayla", 0xad754b, grey, 0x201e30, 0x41425a, ink, 0.965, 1.13, "brooch", "specs"),
  lifeguard: outfit("sport", "peak", 0xb67848, black, 0xd44233, cream, ink, 1.04, 0.94, "bag"),
  student: outfit("hood", "bun", 0xdd9467, black, 0xf4b55c, 0x91374e, denim, 0.93, 1, "specs", "pack"),
  technician: outfit("utility", "band", 0x834831, black, 0x22717e, brass, ink, 1.015, 1.04, "stubble"),
  architect: outfit(
    "shirt",
    "side",
    0x71432c,
    0x393034,
    0xe1e7dc,
    0x177e78,
    0x353744,
    1.07,
    0.94,
    "specs",
    "beard",
  ),
  cyclist: outfit("sport", "braids", 0x9b5c3b, 0x362421, 0xc33263, snow, ink, 1, 1, "bag"),
  coach: outfit("sport", "crop", 0xe9ad83, grey, 0x335388, 0x89d9da, ink, 1.02, 1.17, "stubble"),
  shopper: outfit("abaya", "shayla", 0xd38c5f, black, 0x26354a, 0xe7b866, ink, 0.935, 0.9, "bag"),
  guide: outfit(
    "kandura",
    "ghutra",
    0x764630,
    0x36221c,
    0xeee7d6,
    0xfdf4db,
    cream,
    1.05,
    0.99,
    "specs",
    "stubble",
  ),
  tailor: outfit("kandura", "kufi", 0xac724a, grey, 0x788e95, cream, ink, 0.985, 1.08, "beard"),
  sailor: outfit("shirt", "crop", 0x9c5338, black, 0x216592, snow, 0xdcbf8c, 1.03, 0.99, "moustache"),
  commuter: outfit("blouse", "braids", 0xbb7854, chestnut, 0x298474, cream, 0x19283d, 0.96, 0.93, "bag"),
  clerk: outfit("shirt", "bob", 0xe8b18f, black, 0xe38470, cream, 0x452b41, 0.975, 0.99, "badge", "specs"),
  runner: outfit("hood", "band", 0xbb7450, black, 0x556092, 0x73d6d3, ink, 1.035, 1.02, "phones"),
  hiker: outfit(
    "utility",
    "sun",
    0x814728,
    black,
    0xb79563,
    0x47332a,
    0x365045,
    1.01,
    1.12,
    "beard",
    "pack",
  ),
};

// Smaller segments than the two lead characters. One merged mesh per joint,
// including the face, clothing and accessories. All copies share the template.
function section(parent, name, pivot, draw) {
  return assembly(parent, name, pivot, ({ add, cylinder }) => {
    const oval = (color, x, y, z, w, h, d, ...angles) =>
      add(color, new T.SphereGeometry(0.5, 8, 5).scale(w, h, d), x, y, z, ...angles);
    const block = (color, x, y, z, w, h, d, ...angles) =>
      add(color, new T.BoxGeometry(w, h, d), x, y, z, ...angles);
    const panel = (color, rows, power = 0.83, count = 12) => add(color, shell(rows, power, count));
    const loop = (color, x, y, z, size, radius, ...angles) =>
      add(color, new T.TorusGeometry(size, radius, 5, 16), x, y, z, ...angles);
    draw({ add, cylinder, oval, panel, block, loop });
  });
}

const sides = [-1, 1];
const shade = (color, factor) => new T.Color(color).multiplyScalar(factor);
function portrait({ hair, skin, color, top, trim, details, width }, kit) {
  const { panel, block, oval, loop, cylinder } = kit;
  const has = (what) => details.includes(what);
  const jaw = 0.118 + (width - 1) * 0.12;
  const full = ["crop", "peak", "band", "ghutra", "surgical"].includes(hair);
  const eye = full ? 0.062 : 0.068;
  const lip = new T.Color(skin).lerp(new T.Color(0x6a2230), 0.57);
  panel(
    skin,
    [
      [-0.005, 0, 0, 0.084],
      [0.022, jaw * 0.65, 0.095, 0.073],
      [0.063, jaw, 0.128, 0.058],
      [0.151, 0.154, 0.159, 0.036],
      [0.205, 0.159, 0.166, 0.031],
      [0.279, 0.155, 0.168, 0.021],
      [0.344, 0.134, 0.145, 0.009],
      [0.384, 0.084, 0.111],
      [0.396, 0, 0],
    ],
    0.86,
    20,
  );
  // Faces share eye height, but jaw, brows, hairline and facial hair vary.
  for (const j of sides) {
    const yaw = j * 0.34;
    oval(skin, 0.154 * j, 0.167, 0.025, 0.058, 0.094, 0.051, 0, 0, -0.16 * j);
    oval(shade(skin, 0.64), 0.167 * j, 0.168, 0.042, 0.026, 0.053, 0.021);
    if (has("hoops")) loop(brass, 0.169 * j, 0.108, 0.045, 0.024, 0.005);
    const x = eye * j;
    oval(0xffeddb, x, 0.193, 0.188, 0.072, full ? 0.028 : 0.034, 0.017, 0, yaw);
    oval(0x462a23, x, 0.194, 0.196, 0.033, 0.032, 0.013, 0, yaw);
    oval(0x191620, x, 0.195, 0.202, 0.02, 0.022, 0.007, 0, yaw);
    oval(snow, x - 0.005, 0.199, 0.206, 0.008, 0.009, 0.004);
    oval(black, x, 0.206, 0.192, 0.077, 0.008, 0.011, 0, yaw, j * 0.046);
    const brow = has("beard") || has("moustache") ? 0.022 : 0.014;
    oval(color, 0.067 * j, 0.234, 0.184, 0.095, brow, 0.018, 0, yaw, j * (width - 1) * 1.23 - 0.06 * j);
    if (has("specs")) {
      loop(ink, j * 0.067, 0.191, 0.213, 0.054, 0.006, 0, yaw);
      block(ink, j * 0.143, 0.202, 0.112, 0.01, 0.012, 0.165, 0, -0.25 * j);
    }
  }
  if (has("specs")) block(ink, 0, 0.198, 0.23, 0.038, 0.009, 0.009);
  if (!has("mask")) {
    panel(
      skin,
      [
        [0.132, 0, 0, 0.2],
        [0.14, full ? 0.03 : 0.023, 0.022, 0.207],
        [0.153, 0.022, 0.023, 0.209],
        [0.209, 0.013, 0.013, 0.193],
        [0.225, 0, 0, 0.181],
      ],
      0.92,
      10,
    );
    for (const j of sides) {
      oval(skin, 0.019 * j, 0.143, 0.205, 0.031, 0.021, 0.028);
      oval(shade(skin, 0.43), 0.016 * j, 0.137, 0.214, 0.013, 0.005, 0.011);
      oval(lip, 0.021 * j, 0.099, 0.19, 0.057, 0.014, 0.013, 0, 0.19 * j, 0.031 * j);
    }
    oval(lip, 0, 0.09, 0.189, 0.078, 0.015, 0.015);
    oval(0x47242a, 0, 0.096, 0.197, 0.099, 0.006, 0.007);
  }
  if (has("beard") || has("stubble")) {
    const wool = has("beard") ? color : new T.Color(color).lerp(new T.Color(skin), 0.48);
    panel(wool, [
      [has("beard") ? -0.014 : 0.002, 0, 0, 0.081],
      [0.015, jaw * 0.83, 0.126, 0.065],
      [0.055, jaw + 0.014, 0.131, 0.065],
      [0.088, jaw + 0.017, 0.135, 0.045],
    ]);
    for (const j of sides)
      oval(wool, 0.123 * j, 0.107, 0.067, 0.053, 0.176, 0.149, -0.22, 0.33 * j, -0.31 * j);
  }
  if (has("moustache") || has("beard"))
    for (const j of sides) oval(color, 0.037 * j, 0.117, 0.193, 0.09, 0.027, 0.021, 0, 0.3 * j, -0.24 * j);
  if (has("mask")) {
    oval(0x9de1db, 0, 0.098, 0.15, 0.321, 0.157, 0.192);
    for (const j of sides) block(snow, j * 0.148, 0.14, 0.099, 0.013, 0.014, 0.124, 0.48);
    for (let n = 0; n < 3; n++)
      block(0x53afbb, 0, 0.08 + 0.021 * n, n === 1 ? 0.247 : 0.242, 0.1, 0.006, 0.007);
  }
  if (hair === "shayla" || hair === "ghutra") {
    const scarf = hair === "shayla",
      edge = shade(trim, 0.7);
    oval(trim, 0, 0.206, -0.051, 0.395, 0.484, 0.377);
    panel(trim, [
      [0.266, 0.164, 0.167, 0.017],
      [0.315, 0.196, 0.203],
      [0.388, 0.159, 0.168, -0.012],
      [0.447, 0.081, 0.105, -0.019],
      [0.455, 0, 0],
    ]);
    for (const j of sides) {
      const end = scarf ? -0.048 : -0.16;
      panel(trim, [
        [end, 0.065, 0.11, 0, 0.18 * j],
        [0.118, 0.056, 0.15, 0.004, 0.18 * j],
        [0.267, 0.044, 0.129, 0.026, 0.161 * j],
        [0.347, 0.035, 0.101, 0.031, 0.132 * j],
      ]);
      oval(edge, 0.155 * j, 0.257, 0.132, 0.019, 0.155, 0.028, 0.58, 0, 0.41 * j);
    }
    if (scarf) {
      oval(trim, 0, 0.331, 0.116, 0.336, 0.107, 0.175, 0.14, 0, 0.21);
      for (let n = 0; n < 2; n++)
        oval(
          n ? trim : edge,
          0,
          -0.016 + n * 0.021,
          0.004,
          0.474 - n * 0.04,
          0.144,
          0.425,
          0.06,
          0,
          0.28 - n * 0.5,
        );
    } else {
      for (const y of [0.338, 0.366]) loop(black, 0, y, 0.005, 0.203, 0.016, Math.PI / 2 - 0.045);
      oval(trim, 0, 0.304, 0.14, 0.33, 0.053, 0.145);
    }
    return;
  }
  oval(color, 0, 0.221, -0.073, 0.338, 0.325, 0.234);
  oval(color, 0, 0.324, 0.012, 0.357, 0.187, 0.363);
  for (const j of sides) oval(color, j * 0.15, 0.261, 0.043, 0.048, 0.17, 0.149, 0, 0, -0.1 * j);
  if (["peak", "sun", "kufi", "surgical", "band"].includes(hair)) {
    const cap =
      hair === "peak" && has("stubble")
        ? trim
        : hair === "sun"
          ? 0xf7cb84
          : hair === "kufi"
            ? trim
            : hair === "surgical"
              ? 0x91d6e1
              : hair === "band"
                ? trim
                : top;
    const band = shade(cap, 0.64);
    if (hair !== "band") {
      panel(
        cap,
        [
          [0.271, 0.189, 0.202, 0.014],
          [0.32, 0.193, 0.198, 0.009],
          [0.405, 0.154, 0.161],
          [0.437, 0.092, 0.105],
          [0.443, 0, 0],
        ],
        0.86,
        16,
      );
      cylinder(band, 0, 0.301, 0.011, 0.205, 0.027, "y", 0.206, 16);
      if (hair === "peak") {
        oval(cap, 0, 0.279, 0.209, 0.331, 0.034, 0.306, 0.22);
        block(cream, 0, 0.348, 0.205, 0.081, 0.034, 0.012, -0.32);
      }
      if (hair === "sun") cylinder(cap, 0, 0.284, 0.008, 0.278, 0.02);
    } else {
      cylinder(trim, 0, 0.303, 0.016, 0.199, 0.074);
      oval(trim, -0.087, 0.28, -0.176, 0.124, 0.085, 0.109);
    }
  } else if (hair === "curls" || hair === "puff") {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      oval(
        color,
        0.134 * Math.sin(a),
        0.315 + 0.023 * Math.sin(3 * a),
        0.018 + 0.135 * Math.cos(a),
        0.151,
        0.151,
        0.139,
      );
    }
    if (hair === "puff") oval(color, 0, 0.434, -0.102, 0.276, 0.252, 0.265);
    else oval(color, 0, 0.39, 0.012, 0.29, 0.148, 0.296);
  } else {
    oval(color, -0.03, 0.323, 0.118, 0.298, 0.109, 0.153, -0.14, 0.1, 0.245);
    if (hair === "bob" || hair === "braids")
      for (const j of sides) {
        oval(color, 0.151 * j, 0.185, -0.021, 0.098, 0.349, 0.252, -0.2, 0, 0.083 * j);
        if (hair === "braids")
          for (let i = 0; i < 5; i++)
            oval(
              i === 4 ? trim : color,
              j * (0.166 + 0.009 * i),
              0.104 - 0.052 * i,
              0.02 + i * 0.014,
              0.078,
              0.09,
              0.094,
            );
      }
    if (hair === "bun") oval(color, 0, 0.361, -0.136, 0.201, 0.202, 0.202);
  }
  if (has("phones")) {
    loop(ink, 0, 0.211, 0.013, 0.207, 0.016);
    for (const j of sides) {
      cylinder(ink, 0.19 * j, 0.168, 0, 0.09, 0.072, "x");
      cylinder(trim, 0.229 * j, 0.168, 0, 0.062, 0.012, "x");
    }
  }
}

function torso({ style, top, trim, details, skin }, draped, kit) {
  const { panel, oval, block, cylinder, loop } = kit;
  const dark = shade(top, 0.68);
  const has = (what) => details.includes(what);
  const reflective = ["utility", "safety", "rescue"].includes(style);
  const long = ["coat", "apron", "chef", "blouse"].includes(style);
  const collar = style === "scrubs" || style === "coat" || style === "chef";
  cylinder(skin, 0, 1.498, 0, 0.092, 0.187, "y", 0.081, 12);
  if (!draped) {
    const hip = long ? 0.701 : 0.847;
    panel(top, [
      [hip, 0, 0],
      [hip, 0.25, 0.18],
      [0.937, 0.233, 0.174],
      [1.064, 0.215, 0.153],
      [1.313, 0.253, 0.172],
      [1.405, 0.264, 0.143],
      [1.436, 0.226, 0.127],
      [1.483, 0.121, 0.098],
      [1.484, 0.058, 0.047],
    ]);
    panel(dark, [
      [hip, 0.253, 0.183],
      [hip + 0.025, 0.253, 0.183],
    ]);
    if (style === "hood") {
      oval(top, 0, 1.385, -0.153, 0.474, 0.378, 0.287, 0.26);
      oval(dark, 0, 1.459, -0.145, 0.392, 0.19, 0.26);
      for (const j of sides) {
        oval(top, 0.131 * j, 1.436, 0.05, 0.176, 0.127, 0.247, 0.27);
        block(cream, 0.078 * j, 1.331, 0.173, 0.012, 0.188, 0.012, 0.1, 0, j * 0.13);
        block(dark, 0.134 * j, 1.019, 0.139, 0.025, 0.144, 0.023, 0, 0.47 * j, 0.53 * j);
      }
    } else {
      cylinder(collar ? trim : dark, 0, 1.479, 0, 0.135, 0.046, "y", 0.14, 16);
      if (style !== "sport" && style !== "blouse") {
        for (const j of sides) {
          block(collar ? trim : dark, 0.062 * j, 1.389, 0.147, 0.042, 0.197, 0.031, -0.21, 0, -0.59 * j);
          if (style === "coat")
            block(0xc2d1db, 0.098 * j, 1.273, 0.173, 0.059, 0.346, 0.026, 0, 0, -0.4 * j);
        }
      }
    }
    if (style === "coat" || style === "shirt" || reflective) {
      block(dark, 0, 1.134, 0.168, 0.02, 0.398, 0.019);
      for (let n = 0; n < 4; n++) cylinder(cream, 0, 1.236 - 0.092 * n, 0.18, 0.013, 0.008, "z", 0.013, 8);
    }
    if (style === "chef")
      for (const j of sides)
        for (let k = 0; k < 4; k++)
          cylinder(ink, j * 0.069, 1.32 - 0.096 * k, 0.167, 0.016, 0.011, "z", 0.016, 8);
    if (style === "sport" || reflective) {
      for (const j of sides) {
        block(trim, 0, 1.121, 0.159 * j, 0.37, 0.055, 0.022);
        block(trim, 0, 1.045, 0.157 * j, 0.346, 0.021, 0.024);
        if (reflective)
          for (const k of sides)
            block(
              trim,
              0.154 * j,
              1.311,
              0.145 * k,
              0.042,
              0.294,
              0.029,
              -0.118 * k,
              k * j * 0.42,
              -0.1 * j,
            );
      }
    }
    if (style === "apron") {
      for (const j of sides) block(trim, 0.124 * j, 1.413, 0.134, 0.037, 0.153, 0.025, -0.42, 0, 0.23 * j);
      block(trim, 0, 1.144, 0.172, 0.315, 0.51, 0.034);
      panel(trim, [
        [0.623, 0.251, 0.205],
        [0.93, 0.258, 0.202],
        [1.09, 0.232, 0.166],
      ]);
      block(shade(trim, 0.65), 0, 0.88, 0.197, 0.294, 0.171, 0.036);
      block(brass, 0, 0.955, 0.22, 0.303, 0.016, 0.012);
      block(cream, 0, 1.249, 0.194, 0.094, 0.042, 0.012);
      for (let k = 0; k < 3; k++)
        block(dark, -0.026 + 0.023 * k, 1.249, 0.201, 0.012, 0.025 - k * 0.004, 0.004);
      for (const j of sides) cylinder(brass, 0.126 * j, 1.362, 0.192, 0.014, 0.012, "z", 0.014, 8);
    }
  } else if (style === "kandura") {
    block(shade(top, 0.79), 0, 1.279, 0.184, 0.035, 0.279, 0.017);
    cylinder(trim, 0.012, 1.27, 0.203, 0.012, 0.328, "y", 0.011, 8);
    cylinder(trim, 0.012, 1.082, 0.203, 0.014, 0.139, "y", 0.029, 8);
  }
  if (has("scope")) {
    // A single length of tubing crosses the shoulder, clear of the lapels.
    const path = new T.CatmullRomCurve3([
      [-0.121, 1.087, 0.171], [-0.181, 1.229, 0.161], [-0.15, 1.424, 0.155],
      [-0.142, 1.49, 0.059], [0, 1.46, -0.134], [0.138, 1.49, 0.041],
      [0.167, 1.422, 0.135], [0.176, 1.32, 0.152],
    ].map(p => new T.Vector3(...p)));
    kit.add(ink, new T.TubeGeometry(path, 20, 0.011, 6, false));
    cylinder(ink, -0.121, 1.078, 0.178, 0.041, 0.024, "z");
    cylinder(0xaac5d1, -0.121, 1.078, 0.196, 0.027, 0.013, "z");
    cylinder(ink, 0.176, 1.32, 0.153, 0.017, 0.015, "z");
  }
  if (has("badge") || style === "coat") {
    block(snow, 0.11, 1.265, 0.169, 0.114, 0.107, 0.024, 0, 0.25);
    block(0x186377, 0.11, 1.301, 0.184, 0.112, 0.022, 0.007, 0, 0.25);
    block(0x8ea8bc, 0.087, 1.25, 0.188, 0.043, 0.042, 0.009, 0, 0.25);
  }
  if (style === "rescue") {
    block(snow, 0, 1.29, -0.164, 0.229, 0.21, 0.026);
    for (let n = 0; n < 3; n++)
      block(0xcc4a27, 0, 1.29, -0.184, 0.045, 0.165, 0.008, 0, 0, (Math.PI * n) / 3);
  }
  if (has("pendant") || has("brooch")) {
    if (has("pendant"))
      for (const j of sides)
        block(brass, 0.064 * j, 1.377, 0.156, 0.011, 0.222, 0.011, 0.339, 0, -0.64 * j);
    loop(brass, has("brooch") ? 0.141 : 0, 1.28, 0.19, 0.033, 0.009);
  }
  if (has("bag")) {
    block(0x392723, 0, 1.222, 0.186, 0.052, 0.63, 0.022, 0, 0, -0.68);
    block(0x392723, 0, 1.222, -0.186, 0.052, 0.63, 0.022, 0, 0, -0.68);
    block(0x904524, -0.155, 0.959, 0.173, 0.252, 0.215, 0.11);
    block(0xbe713c, -0.155, 1.023, 0.23, 0.261, 0.106, 0.029);
    block(brass, -0.155, 0.988, 0.248, 0.054, 0.041, 0.021);
  }
  if (has("pack")) {
    for (const j of sides) {
      block(ink, j * 0.154, 1.27, draped ? 0.175 : 0.147, 0.062, 0.38, 0.041, -0.04, 0.45 * j, -0.13 * j);
      block(trim, j * 0.154, 1.28, draped ? 0.201 : 0.173, 0.065, 0.039, 0.019, 0, 0.45 * j);
      block(ink, j * 0.14, 1.449, -0.048, 0.075, 0.067, 0.28);
    }
    panel(
      ink,
      [
        [0.856, 0, 0, -0.216],
        [0.886, 0.191, 0.121, -0.234],
        [1.29, 0.215, 0.122, -0.226],
        [1.43, 0.16, 0.089, -0.215],
        [1.444, 0, 0, -0.211],
      ],
      0.57,
    );
    block(trim, 0, 1.068, -0.356, 0.286, 0.16, 0.055);
    block(ink, 0, 1.117, -0.388, 0.268, 0.017, 0.011);
  }
  if (has("camera")) {
    for (const j of sides)
      block(0x483021, j * 0.091, 1.312, 0.172, 0.019, 0.323, 0.023, 0.28, 0, -0.17 * j);
    block(ink, 0, 1.114, 0.198, 0.252, 0.167, 0.093);
    block(0xadbac3, 0, 1.186, 0.202, 0.251, 0.036, 0.098);
    cylinder(0x374252, 0, 1.111, 0.278, 0.069, 0.086, "z");
    cylinder(0x102334, 0, 1.111, 0.328, 0.055, 0.019, "z");
  }
}

function limbs(root, upper, { top, trim, skin, style, pants }, draped) {
  const short = ["apron", "sport", "scrubs", "safety"].includes(style);
  const shoes = ["scrubs", "sport", "coat", "hood"].includes(style) ? snow : ink;
  const seam = shade(pants, 0.68);
  for (const j of sides) {
    const arm = section(upper, "arm" + j, [j * 0.247, 0.468, 0], ({ panel }) => {
      const end = short ? -0.19 : -0.302;
      panel(top, [
        [end - 0.024, 0, 0],
        [end, 0.079, 0.081],
        [-0.14, 0.083, 0.089],
        [-0.018, 0.091, 0.096],
        [0.042, 0.077, 0.08],
        [0.081, 0.038, 0.044],
        [0.085, 0, 0],
      ]);
      if (short)
        panel(skin, [
          [-0.317, 0.065, 0.068],
          [-0.172, 0.068, 0.071],
        ]);
      panel(short || draped ? trim : shade(top, 0.78), [
        [end, 0.082, 0.085],
        [end + 0.027, 0.083, 0.087],
      ]);
    });
    section(arm, "elbow" + j, [0, -0.29, 0], ({ panel, oval, cylinder }) => {
      const cloth = short ? skin : top;
      panel(cloth, [
        [-0.29, 0.051, 0.054],
        [-0.234, 0.06, 0.064],
        [-0.082, 0.076, 0.08],
        [0.002, 0.073, 0.074],
        [0.056, 0.039, 0.04],
        [0.068, 0, 0],
      ]);
      if (!short || j === 1) cylinder(short ? ink : trim, 0, -0.248, 0, 0.068, 0.035, "y", 0.067, 10);
      oval(skin, 0, -0.319, 0.002, 0.111, 0.139, 0.125);
      for (let i = 0; i < 4; i++)
        oval(skin, -0.012 * j, -0.369 + 0.005 * i, 0.043 - 0.029 * i, 0.085, 0.07, 0.038, 0, 0, -j * 0.37);
      oval(skin, -0.037 * j, -0.322, 0.047, 0.056, 0.1, 0.052, -0.39);
    });
    // A robe obscures both legs. Empty pivots keep the same collapse rig.
    const thigh = draped
      ? new T.Group()
      : section(root, "leg" + j, [j * 0.118, 0.89, 0], ({ panel }) => {
          panel(pants, [
            [-0.453, 0, 0],
            [-0.407, 0.083, 0.089],
            [-0.149, 0.113, 0.128],
            [0, 0.111, 0.128],
            [0.071, 0.086, 0.091],
            [0.08, 0, 0],
          ]);
        });
    const shin = draped
      ? new T.Group()
      : section(thigh, "knee" + j, [0, -0.397, 0], ({ panel }) => {
          panel(pants, [
            [-0.378, 0.081, 0.079],
            [-0.322, 0.074, 0.08],
            [-0.11, 0.086, 0.094],
            [0.016, 0.085, 0.084],
            [0.038, 0.04, 0.048],
          ]);
          panel(seam, [
            [-0.383, 0.084, 0.084],
            [-0.348, 0.084, 0.085],
          ]);
        });
    if (draped) {
      thigh.name = "leg" + j;
      thigh.position.set(j * 0.12, 0.89, 0);
      root.add(thigh);
      shin.name = "knee" + j;
      shin.position.y = -0.397;
      thigh.add(shin);
    }
    section(shin, "foot" + j, [0, -0.405, 0], ({ panel, block }) => {
      panel(
        shoes,
        [
          [-0.068, 0.093, 0.174, 0.068],
          [-0.004, 0.09, 0.166, 0.064],
          [0.042, 0.08, 0.116, 0.022],
          [0.101, 0.069, 0.074],
          [0.102, 0, 0],
        ],
        0.62,
      );
      panel(
        shoes === snow ? 0x748597 : 0x39414f,
        [
          [-0.088, 0, 0, 0.071],
          [-0.087, 0.096, 0.18, 0.069],
          [-0.051, 0.096, 0.18, 0.069],
        ],
        0.62,
      );
      for (let i = 0; i < 3; i++)
        block(
          shoes === snow ? trim : 0x5f6d80,
          0,
          0.058 - i * 0.016,
          0.102 + i * 0.026,
          0.113,
          0.011,
          0.018,
          0.52,
        );
    });
  }
}

export function civilian(type, root, upper, neck, makeKandura) {
  const look = wardrobe[type];
  const draped = look.style === "kandura" || look.style === "abaya";
  if (draped) {
    const cloth = makeKandura(look.top);
    const p = cloth.geometry.attributes.position;
    const colors = new Float32Array(p.count * 3);
    const base = new T.Color(look.top),
      edge = new T.Color(look.trim);
    for (let i = 0; i < p.count; i++) {
      const band = Math.abs(p.getY(i) + 0.816) < 0.001;
      const line = Math.abs(p.getX(i)) < 0.01 && p.getZ(i) > 0.12 && look.style === "abaya";
      (band || line ? edge : base).toArray(colors, 3 * i);
    }
    cloth.geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    cloth.material.vertexColors = true;
    cloth.material.color.setHex(0xffffff);
    if (look.style === "abaya") {
      for (let i = 0; i < p.count; i++) {
        const f = 1 + 0.16 * T.MathUtils.smoothstep(-p.getY(i), 0, 0.85);
        p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
      }
      cloth.geometry.computeVertexNormals();
    }
    root.add(cloth);
  }
  section(upper, "body", [0, -0.94, 0], (kit) => torso(look, draped, kit));
  section(neck, "head", [0, 0, 0], (kit) => portrait(look, kit));
  limbs(root, upper, look, draped);
  root.scale.set(look.width, look.height, look.width);
  root.userData = { civil: true, draped, role: type };
}

import * as T from "three";
import { assembly } from "../geometry";

const steel = 0x747f8a, chrome = 0xd0cfc9, black = 0x161925, amber = 0xf49529;
const sides = [-1, 1];
const cube = new T.BoxGeometry();
const lit = new T.MeshBasicMaterial({ vertexColors: true });

// Small hard-edged fittings are baked into the existing kitchen mesh.
function block(add) {
  return (c, x, y, z, w, h, d, ...angles) =>
    add(c, cube.clone().scale(w, h, d), x, y, z, ...angles);
}

function wheel({ add, cylinder }, side, z) {
  const x = side * 1.65;
  // Rolled aluminium mudguard with a dark inner lining.
  add(steel, new T.CylinderGeometry(0.62, 0.62, 0.29, 16, 1, true, 0, Math.PI),
    x, 0.555, z, 0, 0, Math.PI / 2);
  for (const [color, outer, inner, offset] of [
    [chrome, 0.623, 0.575, 0.146],
    [black, 0.576, 0.551, 0.142],
  ]) {
    add(color, new T.RingGeometry(inner, outer, 16, 1, 0, Math.PI),
      x + offset * side, 0.555, z, 0, side * Math.PI / 2);
  }
  const rim = (c, at, r, h, n = 20) =>
    cylinder(c, side * at, 0.555, z, r, h, "x", r, n);
  rim(0x101117, 1.38, 0.552, 0.559);
  rim(0x262732, 1.657, 0.483, 0.043);
  rim(chrome, 1.688, 0.34, 0.049);
  rim(steel, 1.712, 0.308, 0.036);
  rim(black, 1.73, 0.185, 0.047);
  rim(chrome, 1.764, 0.102, 0.049, 10);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    for (const [color, at, r, size] of [
      [black, 1.732, 0.241, 0.047],
      [chrome, 1.761, 0.142, 0.023],
    ]) {
      cylinder(color, side * at, 0.555 + Math.sin(a) * r, z + Math.cos(a) * r,
        size, 0.027, "x", size, 6);
    }
  }
}

export function bodywork(kit, { start, mid, len, height, lip, cab, silver, style, accent }) {
  const { add, cylinder } = kit;
  const box = block(add);
  for (const j of sides) {
    for (const z of cab ? [-2.99, 2.69] : [-0.71, 0.71]) wheel(kit, j, z);
    box(steel, j * 1.38, 0.479, mid, 0.14, 0.162, len);
    box(black, j * 1.45, 0.414, cab ? 3.32 : 1.342, 0.513, 0.48, 0.041);
    box(chrome, j * 1.535, 2.948, mid, 0.075, 0.05, len - 0.64);
    // Rear service hatch, recessed vent, grab handles and tail lamp clusters.
    box(black, j * 0.84, 1.959, 4.153, 0.031, 2.23, 0.029);
    box(chrome, j * 0.875, 1.959, 4.158, 0.039, 2.23, 0.034);
    for (const y of [1.042, 1.664, 2.826]) {
      box(steel, j * 0.928, y, 4.187, 0.22, 0.065, 0.048);
      cylinder(chrome, j * 0.848, y, 4.213, 0.034, 0.116, "y", 0.034, 6);
    }
    box(black, j * 1.161, 1.234, 4.156, 0.296, 0.88, 0.096);
    box(steel, j * 1.161, 1.234, 4.208, 0.244, 0.812, 0.027);
    box(chrome, j * 0.15, 1.35, 4.19, 0.064, 0.375, 0.138);
    box(black, j * 0.15, 1.35, 4.254, 0.067, 0.27, 0.061);
    box(steel, j * 1.21, 0.688, 4.139, 0.25, 0.109, 0.186);
    // Awning end caps and braces under the serving counter.
    box(steel, 2.656, lip - 0.298, 1.12 + j * 2.34, 0.162, 0.107, 0.041);
    box(chrome, 1.616, 1.377, 1.12 + j * 2.08, 0.52, 0.053, 0.084, 0, 0, 0.54);
    if (!cab) {
      box(steel, 1.547 * j, 1.818, -3.741, 0.046, 2.189, 0.056);
      box(chrome, j * 1.08, 1.854, start - 0.031, 0.065, 2.22, 0.035);
      box(steel, j * 0.375, 0.864, start - 0.069, 0.621, 0.482, 0.14);
      box(black, j * 0.375, 0.864, start - 0.148, 0.523, 0.388, 0.037);
      for (let k = -2; k <= 2; k++)
        box(chrome, j * 0.375, 0.864 + 0.074 * k, start - 0.184, 0.535, 0.032, 0.063, 0.31);
    } else {
      box(chrome, j * 1.38, 1.609, -2.874, 0.062, 0.045, 1.76);
      box(steel, j * 1.409, 2.046, -3.018, 0.032, 1.122, 0.057);
      box(steel, j * 0.6, 1.82, -4.124, 0.961, 0.038, 0.035, 0, 0, j * 0.109);
      box(black, j * 1.456, 2.13, -3.38, 0.279, 0.038, 0.055);
    }
    // Hinged access panels on the service side, opposite the open counter.
    const z = mid + j * len * 0.215;
    box(steel, -1.565, 1.944, z, 0.061, 1.246, 1.559);
    box(black, -1.602, 1.944, z, 0.027, 1.142, 1.459);
    for (let k = 0; k < 7; k++)
      box(steel, -1.633, 1.487 + k * 0.149, z, 0.08, 0.095, 1.389, 0, 0, -0.31);
  }
  box(chrome, 0, 2.19, 4.173, 2.389, 0.767, 0.064);
  box(black, 0, 2.19, 4.209, 2.336, 0.712, 0.025);
  for (const y of [0.845, 3.07]) box(steel, 0, y, 4.157, 1.752, 0.049, 0.042);
  box(black, 0, 2.75, 4.168, 1.29, 0.318, 0.095);
  for (let n = 0; n < 4; n++)
    box(chrome, 0, 2.647 + n * 0.072, 4.231, 1.23, 0.035, 0.065, -0.39);
  box(steel, 0, 0.514, 4.108, 2.86, 0.192, 0.282);
  box(black, 0, 0.515, 4.259, 2.809, 0.076, 0.057);
  box(chrome, 0, 0.398, 4.26, 1.446, 0.071, 0.307);
  box(black, 0, 1.461, 4.166, 0.022, 0.826, 0.044);
  // Edge lighting, valance, warmers and a card reader on the counter.
  box(steel, 2.602, lip - 0.126, 1.12, 0.065, 0.12, 4.508);
  box(black, 2.66, lip - 0.291, 1.12, 0.117, 0.068, 4.651);
  box(accent, 2.661, lip - 0.184, 1.12, 0.057, 0.186, 4.625);
  box(black, 1.772, lip - 0.135, 1.12, 0.117, 0.089, 4.298);
  box(steel, -0.436, 2.011, 1.12, 0.376, 0.051, 4.255);
  box(steel, -0.448, 2.69, 1.12, 0.376, 0.042, 4.255);
  box(black, 1.718, 1.622, 0.069, 0.287, 0.099, 0.254);
  box(steel, 1.718, 1.73, 0.069, 0.081, 0.192, 0.092);
  box(black, 1.718, 1.809, 0.069, 0.114, 0.317, 0.339, 0, 0, 0.46);
  box(steel, 1.482, 1.635, 2.329, 0.375, 0.075, 1.319);
  if (style !== "pagoda") {
    const roof = height + (silver ? 0.31 : 0.125);
    box(black, -0.435, height + 0.465, 3.663, 0.951, 0.269, 0.043);
    for (let i = -1; i <= 1; i++)
      box(chrome, -0.435, height + 0.465 + i * 0.081, 3.697, 0.915, 0.044, 0.047, -0.43);
    for (const j of sides)
      box(steel, 0, roof, mid + j * (len / 2 - 0.44), 2.48, 0.096, 0.063);
  }
}

// One self-lit batch per truck replaces the previous single strip light.
export function lamps(root, { cab, lip, start }) {
  assembly(root, "marker lights", [0, 0, 0], ({ add }) => {
    const box = block(add);
    box(0xffedb4, 1.77, lip - 0.186, 1.12, 0.076, 0.045, 4.238);
    box(0x90d8ce, 1.745, 1.899, 0.069, 0.015, 0.114, 0.267, 0, 0, 0.46);
    box(0xffedb4, -0.281, 2.654, 1.12, 0.031, 0.033, 4.139);
    box(0xffda81, 2.723, lip - 0.287, 1.12, 0.023, 0.026, 4.552);
    for (let i = 0; i < 14; i++)
      box(0xfff0bf, 2.662, lip - 0.335, -0.983 + 0.323 * i, 0.07, 0.058, 0.09);
    for (const j of sides) {
      for (const [y, c] of [[1.002, 0xfb3421], [1.24, 0xff4d21], [1.48, 0xffb443]])
        box(c, 1.161 * j, y, 4.231, 0.195, 0.173, 0.046);
      box(amber, 1.557 * j, 0.961, 3.603, 0.071, 0.073, 0.23);
      box(amber, 1.557 * j, 0.961, start + 0.408, 0.071, 0.073, 0.23);
      if (!cab) box(amber, j * 1.14, 2.889, start - 0.062, 0.183, 0.093, 0.065);
    }
  }, lit);
}

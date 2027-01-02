import * as T from "three";
import { alloy } from "../geometry";
import { finish } from "./materials";

// Loft armour between chamfered sections. Varying the centres lets a
// plate follow the frame while maintaining crisp changes of plane.
// Row: elevation, half width, half depth, forward offset, lateral offset.
export function armorPlate(rows, tapered = false) {
  const vertices = [], indices = [];
  for (const [y, w, d, z = 0, x = 0] of rows) {
    const start = vertices.length / 3;
    const bevel = Math.min(w * 0.42, d * 0.52);
    const a = tapered ? w * 0.58 : w - bevel,
      b = tapered ? d * 0.55 : d - bevel;
    for (const [u, v] of [
      [-a, d], [a, d], [w, b], [w, -b],
      [a, -d], [-a, -d], [-w, -b], [-w, b],
    ]) vertices.push(x + u, y, z + v);
    if (start) {
      for (let i = 0; i < 8; i++) {
        const p = start + i, q = start + ((i + 1) % 8);
        indices.push(p - 8, q - 8, p, p, q - 8, q);
      }
    }
  }
  const last = vertices.length / 3 - 8;
  for (let i = 1; i < 7; i++)
    indices.push(0, i + 1, i, last, last + i, last + i + 1);
  const shape = new T.BufferGeometry();
  shape.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  shape.setIndex(indices);
  const faceted = shape.toNonIndexed();
  faceted.computeVertexNormals();
  return faceted;
}

// The same brushed finish stays attached to each moving panel. Project
// once per triangle on the merged model, before cloning it for a wave.
let paintedSteel;
export function finishArmor(root) {
  if (!paintedSteel) {
    paintedSteel = alloy.clone();
    paintedSteel.map = finish("steel").map;
    paintedSteel.roughness = 0.45;
    paintedSteel.metalness = 0.23;
  }
  root.traverse((part) => {
    if (part.material !== alloy) return;
    const geo = part.geometry;
    part.material = paintedSteel;
    if (geo.hasAttribute("uv")) return;
    const { position, normal } = geo.attributes;
    const uv = new T.BufferAttribute(new Float32Array(position.count * 2), 2);
    for (let i = 0; i < position.count; i += 3) {
      const x = Math.abs(normal.getX(i)), y = Math.abs(normal.getY(i)),
        z = Math.abs(normal.getZ(i));
      const top = y > x && y > z;
      for (let j = i; j < i + 3; j++) {
        const u = !top && x > z ? position.getZ(j) : position.getX(j);
        const v = top ? position.getZ(j) : position.getY(j);
        uv.setXY(j, u, v);
      }
    }
    geo.setAttribute("uv", uv);
  });
  return root;
}

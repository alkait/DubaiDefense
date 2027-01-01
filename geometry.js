import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Smooth sections perpendicular to Y. Each ring specifies height, half-width,
// half-depth and optional offsets. Lower powers give the section flatter sides.
export function shell(rows, power = 1, count = 24) {
  const pts = [],
    indices = [];
  const curve = (v) => Math.sign(v) * Math.abs(v) ** power;
  for (const [y, w, d, z = 0, x = 0] of rows) {
    const base = pts.length / 3;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count;
      pts.push(x + w * curve(Math.sin(a)), y, z + d * curve(Math.cos(a)));
      if (base) {
        const p = base + i,
          q = base + ((i + 1) % count);
        indices.push(p - count, q - count, p, p, q - count, q);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
const matte = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.66,
});
export const alloy = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.34,
  metalness: 0.29,
});

// Bake all rigid details into a single vertex-coloured draw per moving part.
export function assembly(parent, name, position, draw, material = matte) {
  const parts = [];
  function add(color, geometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    const tint = new T.Color(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(g);
  }
  function round(c, x, y, z, w, h, d, r = 0.02, ...angles) {
    add(c, new RoundedBoxGeometry(w, h, d, 1, r), x, y, z, ...angles);
  }
  function oval(c, x, y, z, w, h, d, ...angles) {
    add(
      c,
      new T.SphereGeometry(0.5, 18, 12).scale(w, h, d),
      x,
      y,
      z,
      ...angles,
    );
  }
  function cylinder(c, x, y, z, r, h, axis = "y", r2 = r, n = 20) {
    add(
      c,
      new T.CylinderGeometry(r, r2, h, n),
      x,
      y,
      z,
      axis === "z" ? Math.PI / 2 : 0,
      0,
      axis === "x" ? Math.PI / 2 : 0,
    );
  }
  function ring(c, x, y, z, r, thickness, axis = "z", arc = Math.PI * 2) {
    add(
      c,
      new T.TorusGeometry(r, thickness, 8, 32, arc),
      x,
      y,
      z,
      axis === "y" ? Math.PI / 2 : 0,
      axis === "x" ? Math.PI / 2 : 0,
    );
  }
  function pipe(c, r, points) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
    );
    add(
      c,
      new T.TubeGeometry(curve, Math.max(6, points.length * 3), r, 8, false),
    );
  }
  draw({ add, round, oval, cylinder, ring, pipe });
  const mesh = new T.Mesh(mergeGeometries(parts), material);
  mesh.name = name;
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

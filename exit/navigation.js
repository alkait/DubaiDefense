import footprint from "./footprint.json";

export const point = ([x, z]) => ({ x, z });
export function crossing([[x, z], [u, v]]) {
  const length = Math.hypot(u - x, v - z);
  const dx = (u - x) / length,
    dz = (v - z) / length;
  return {
    x,
    z,
    length,
    dx,
    dz,
    angle: Math.atan2(dx, dz),
    at: (s, offset = 0) => ({
      x: x + dx * s + dz * offset,
      z: z + dz * s - dx * offset,
    }),
    along: (a, b) => (a - x) * dx + (b - z) * dz,
    across: (a, b) => (a - x) * dz - (b - z) * dx,
  };
}
export const diagonal = crossing(footprint.diagonal),
  promise = crossing(footprint.promise);

// Meters east and south of the lake centre. Rasterize the shoreline once.
// This lets pedestrians, the shoulder camera and the route use the same deck edges.
export function navigation(walls) {
  const size = 576,
    ground = new Uint8Array(size * size);
  const banks = footprint.lake
    .slice(1)
    .map(([x, z], i) => [x, z, ...footprint.lake[i]]);
  for (let j = 0; j < size; j++) {
    const z = j / 2 - 128;
    const cuts = banks
      .filter(([, a, , b]) => a > z !== b > z)
      .map(([x, a, u, b]) => x + ((u - x) * (z - a)) / (b - a));
    for (let i = 0; i < size; i++) {
      const x = i / 2 - 144;
      let land =
        (z >= -102 && z < 1 && x >= -55 && x <= 49) ||
        (z > 1 && z <= 96 && x >= -136 && x <= 90) ||
        (x >= -136 && x <= -91 && z >= -44 && z <= 1);
      if (land && cuts.filter((c) => c > x).length % 2) land = false;
      let tile = land ? 1 : 0;
      for (const b of [diagonal, promise]) {
        const s = b.along(x, z);
        if (s >= -3 && s <= b.length + 3 && Math.abs(b.across(x, z)) < 3.4)
          tile = s > 2 && s < b.length - 2 ? (b === diagonal ? 2 : 3) : 1;
      }
      ground[j * size + i] = tile;
    }
  }
  let span = 2;
  function wet(x, z) {
    const tile =
      ground[Math.round(2 * z + 256) * size + Math.round(2 * x + 288)];
    return !tile || (tile !== 1 && span !== tile);
  }
  const buckets = new Map();
  const key = (x, z) => x + z * 1024;
  for (const b of walls) {
    b.c = Math.cos(b.angle);
    b.s = Math.sin(b.angle);
    const dx = (Math.abs(b.c * b.w) + Math.abs(b.s * b.d)) / 2 + 2;
    const dz = (Math.abs(b.s * b.w) + Math.abs(b.c * b.d)) / 2 + 2;
    for (
      let x = Math.floor((b.x - dx) / 8);
      x <= Math.floor((b.x + dx) / 8);
      x++
    )
      for (
        let z = Math.floor((b.z - dz) / 8);
        z <= Math.floor((b.z + dz) / 8);
        z++
      ) {
        const k = key(x, z);
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(b);
      }
  }
  function blocked(x, z, r = 0.84, over = false) {
    if (
      x < -136 ||
      x > 91 ||
      Math.abs(z) > 107 ||
      wet(x, z) ||
      (r && (wet(x - r, z) || wet(x + r, z) || wet(x, z + r) || wet(x, z - r)))
    )
      return true;
    const list = buckets.get(key(Math.floor(x / 8), Math.floor(z / 8)));
    if (list)
      for (const b of list) {
        const u = x - b.x,
          v = z - b.z;
        if (
          !b.open &&
          !(over && b.low) &&
          Math.abs(u * b.c - v * b.s) < b.w / 2 + r &&
          Math.abs(u * b.s + v * b.c) < b.d / 2 + r
        )
          return true;
      }
    return false;
  }
  function clear(a, b, r = 0, over = false) {
    const dx = b.x - a.x,
      dz = b.z - a.z,
      n = Math.ceil(Math.hypot(dx, dz) * 2.5) || 1;
    for (let i = 0; i <= n; i++)
      if (blocked(a.x + (i * dx) / n, a.z + (i * dz) / n, r, over))
        return false;
    return true;
  }
  // Both crossings exist in the graph. Switch the cut at the mall landing.
  const nodes = [],
    cells = new Map();
  let origin;
  function add(x, z, deck = 0) {
    if (blocked(x, z, 0.93)) return;
    const n = { x, z, links: [], deck };
    const ix = Math.floor(x / 3),
      iz = Math.floor(z / 3),
      k = key(ix, iz);
    for (let i = ix - 2; i <= ix + 2; i++)
      for (let j = iz - 2; j <= iz + 2; j++) {
        const neighbors = cells.get(key(i, j));
        if (neighbors)
          for (const other of neighbors) {
            if (
              Math.hypot(x - other.x, z - other.z) < 4.8 &&
              clear(n, other, 0.85)
            ) {
              n.links.push(other);
              other.links.push(n);
            }
          }
      }
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(n);
    nodes.push(n);
  }
  span = 1;
  for (let x = -129; x <= 87; x += 3)
    for (let z = -99; z <= 90; z += 3) add(x, z);
  for (const b of [diagonal, promise]) {
    span = b === diagonal ? 2 : 3;
    for (let s = -3; s <= b.length + 3; s += 2) {
      const { x, z } = b.at(s);
      add(x, z, span);
    }
  }
  span = 2;
  function closest(p, r = 0.8) {
    let node,
      best = Infinity;
    for (const a of nodes) {
      if (a.deck && a.deck !== span) continue;
      const d = (p.x - a.x) ** 2 + (p.z - a.z) ** 2;
      if (d < best && d < 225 && clear(a, p, r)) {
        best = d;
        node = a;
      }
    }
    return node || (r ? closest(p, 0) : nodes[0]);
  }
  function route(p) {
    const start = closest(p);
    if (start === origin) return;
    origin = start;
    for (const a of nodes) a.next = null;
    const queue = [start];
    start.next = start;
    for (const a of queue)
      for (const b of a.links)
        if (!b.next && (!b.deck || b.deck === span)) {
          b.next = a;
          queue.push(b);
        }
  }
  function directions(p, site) {
    if (clear(p, site, 0.85)) return [p, site];
    route(p);
    let n = closest(site);
    const path = [site];
    while (n && n !== origin) {
      path.push(n);
      n = n.next;
    }
    path.push(origin);
    const out = [p];
    while (path.length) {
      const i = path.findIndex((n) => clear(out.at(-1), n, 0.85));
      const k = i < 0 ? path.length - 1 : i;
      out.push(path[k]);
      path.length = k;
    }
    return out;
  }
  return {
    blocked,
    clear,
    closest,
    route,
    directions,
    nodes,
    useReturnBridge(on) {
      const next = on ? 3 : 2;
      if (span !== next) {
        span = next;
        origin = null;
      }
    },
  };
}

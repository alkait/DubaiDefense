// Build encounters from the live navigation grid. The target and enemy budget
// are fixed, but the approach, spacing and cadence change on every run.
const budgets = [3, 4, 5, 5, 5, 3, 4, 0];

export function encounterPlan(random = Math.random) {
  const sizes = [2, 3, 3, 4];
  for (let i = sizes.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [sizes[i], sizes[j]] = [sizes[j], sizes[i]];
  }
  return sizes.map((count, i) => ({ count, at: 5 + i * 6 + random() * 2.6 }));
}

export function approaches(
  world,
  goal,
  player,
  people,
  enemies,
  count = budgets[goal],
  random = Math.random,
) {
  if (!count) return [];
  world.route(player);
  const site = world.sites[goal],
    court = goal >= 4;
  const occupied = [
    ...enemies.map((e) => e.m.position),
    ...people
      .filter((a) => a.m.visible && !a.dead && !a.safe)
      .map((a) => a.m.position),
  ];
  const distance = (x, z, p) => Math.hypot(x - p.x, z - p.z);
  const rows = [];
  // Rotating the starting bearing changes which entrance is pressured first.
  const bearing = random() * 2 * Math.PI;
  const wings = random() < 0.5 ? 1 : -1;
  const candidates = [];
  for (const n of world.nodes) {
    if (
      !n.next ||
      Math.abs(n.x) > 32 ||
      (court
        ? n.z > -15
        : goal === 0
          ? n.z < 21 || n.z > 49
          : n.z > 12 || n.z < -23)
    )
      continue;
    const x = n.x + (random() - 0.5) * 2.8,
      z = n.z + (random() - 0.5) * 2.8;
    if (world.blocked(x, z, 0.85) || !world.clear(n, { x, z }, 0.82)) continue;
    const radius = distance(x, z, site),
      gap = distance(x, z, player);
    if (
      radius < 5 ||
      radius > (court ? 28 : 32) ||
      gap < (goal === 0 ? 17 : 12) ||
      occupied.some((p) => distance(x, z, p) < 6)
    )
      continue;
    candidates.push({
      x,
      z,
      radius,
      gap,
      angle: Math.atan2(z - site.z, x - site.x),
    });
  }
  for (let i = 0; i < count; i++) {
    const boss = goal === 6 && i === 0;
    const angle = bearing + wings * i * 2.4;
    const ideal = boss ? 19 : i === 0 ? 8 : 12 + random() * 11;
    let best = Infinity,
      choice;
    for (const p of candidates) {
      if (rows.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 6)) continue;
      const score =
        Math.abs(p.radius - ideal) +
        8 * (1 - Math.cos(angle - p.angle)) +
        (p.gap > 38 ? (p.gap - 38) * 0.32 : 0) +
        random() * 6;
      if (score < best) {
        choice = p;
        best = score;
      }
    }
    if (!choice) break;
    rows.push([choice.x, choice.z, boss ? 2 : 1]);
  }
  return rows;
}

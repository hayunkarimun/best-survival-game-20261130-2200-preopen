// Wild Haven world: a seeded procedural clearing — pines, boulders, berry
// bushes, ferns, a pond, deer trails — plus rain weather and regrowing plants.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const rand = mulberry32(seed);
  const nodes = [];
  const pond = { x: 1650, y: 330, rx: 210, ry: 130 };

  function farFromPond(x, y, pad) {
    const dx = (x - pond.x) / (pond.rx + pad);
    const dy = (y - pond.y) / (pond.ry + pad);
    return dx * dx + dy * dy > 1;
  }
  function scatter(kind, count, minX, maxX, minY, maxY) {
    let placed = 0;
    let guard = 0;
    while (placed < count && guard++ < count * 40) {
      const x = minX + rand() * (maxX - minX);
      const y = minY + rand() * (maxY - minY);
      if (!farFromPond(x, y, 30)) continue;
      if (Math.hypot(x - 1100, y - 750) < 120) continue;
      nodes.push({ kind, x, y, hp: kind === 'tree' ? 3 : kind === 'rock' ? 3 : 1, maxHp: 3, sway: rand() * Math.PI * 2, amount: kind === 'tree' ? 3 : kind === 'rock' ? 3 : kind === 'bush' ? 3 : 2, regrow: 0 });
      placed++;
    }
  }

  scatter('tree', 64, 60, 2140, 60, 1440);
  scatter('rock', 22, 60, 2140, 60, 1440);
  scatter('bush', 26, 60, 2140, 60, 1440);
  scatter('fern', 30, 60, 2140, 60, 1440);
  // A few guaranteed starters near spawn so day one always works.
  nodes.push(
    { kind: 'tree', x: 980, y: 640, hp: 3, maxHp: 3, sway: 1, amount: 3, regrow: 0 },
    { kind: 'tree', x: 1240, y: 660, hp: 3, maxHp: 3, sway: 2, amount: 3, regrow: 0 },
    { kind: 'bush', x: 1020, y: 880, hp: 1, maxHp: 1, sway: 3, amount: 3, regrow: 0 },
    { kind: 'rock', x: 1260, y: 900, hp: 3, maxHp: 3, sway: 0, amount: 3, regrow: 0 },
    { kind: 'fern', x: 1120, y: 560, hp: 1, maxHp: 1, sway: 4, amount: 2, regrow: 0 },
  );

  const world = {
    nodes,
    pond,
    rain: 0,
    rainTimer: 40 + rand() * 60,
    time: 0,
    update(dt) {
      world.time += dt;
      world.rainTimer -= dt;
      if (world.rainTimer <= 0) {
        world.rain = world.rain > 0 ? 0 : 1;
        world.rainTimer = world.rain ? 25 + rand() * 25 : 60 + rand() * 90;
      }
      for (const n of nodes) {
        if (n.hp <= 0) {
          n.regrow += dt;
          if (n.regrow > 45) { n.hp = n.maxHp; n.regrow = 0; }
        }
      }
    },
    nearestNode(x, y, range) {
      let best = null;
      let bestD = range;
      for (const n of nodes) {
        if (n.hp <= 0) continue;
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < bestD) { bestD = d; best = n; }
      }
      return best;
    },
    nodeAt(x, y, range) {
      return world.nearestNode(x, y, range);
    },
  };
  return world;
}

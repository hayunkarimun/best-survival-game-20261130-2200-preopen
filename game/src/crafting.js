// Inventory, gathering yields and haven building: campfire, log shelter and
// spike wall, plus cooking berries into a hot meal at a lit campfire.
import { CONFIG } from './config.js';

export function createInventory() {
  const items = { wood: 0, stone: 0, berry: 0, fibre: 0, meal: 0 };
  return {
    items,
    add(kind, n) { items[kind] = (items[kind] || 0) + n; },
    count(kind) { return items[kind] || 0; },
    canAfford(cost) {
      return Object.entries(cost).every(([k, v]) => (items[k] || 0) >= v);
    },
    pay(cost) {
      if (!this.canAfford(cost)) return false;
      for (const [k, v] of Object.entries(cost)) items[k] -= v;
      return true;
    },
    get total() { return Object.values(items).reduce((a, b) => a + b, 0); },
  };
}

export function createHaven() {
  return {
    fires: [],
    shelters: [],
    walls: [],
    build(kind, x, y, inv) {
      const cost = CONFIG.costs[kind];
      if (!cost || !inv.pay(cost)) return null;
      const built = { kind, x, y, lit: kind === 'campfire', hp: kind === 'wall' ? 60 : 100 };
      if (kind === 'campfire') this.fires.push(built);
      else if (kind === 'shelter') this.shelters.push(built);
      else this.walls.push(built);
      return built;
    },
    nearFire(x, y, range) {
      return this.fires.some((f) => Math.hypot(f.x - x, f.y - y) < range);
    },
    inShelter(x, y) {
      return this.shelters.some((s) => Math.hypot(s.x - x, s.y - y) < 70);
    },
    get hasFire() { return this.fires.length > 0; },
    get hasShelter() { return this.shelters.length > 0; },
    get hasWall() { return this.walls.length > 0; },
    get complete() { return this.hasFire && this.hasShelter && this.hasWall; },
    get builtCount() { return this.fires.length + this.shelters.length + this.walls.length; },
  };
}

export function gatherYield(node) {
  if (node.kind === 'tree') return { kind: 'wood', n: CONFIG.treeWood };
  if (node.kind === 'rock') return { kind: 'stone', n: CONFIG.rockStone };
  if (node.kind === 'bush') return { kind: 'berry', n: CONFIG.bushBerries };
  if (node.kind === 'fern') return { kind: 'fibre', n: CONFIG.fernFibre };
  return { kind: 'wood', n: 1 };
}

export function gatherLabel(node) {
  if (node.kind === 'tree') return 'Chop pine';
  if (node.kind === 'rock') return 'Mine boulder';
  if (node.kind === 'bush') return 'Pick berries';
  return 'Gather fibre';
}

// Wild Haven — game loop, day/night state machine and win/lose rules.
// WASD/arrows move, click/E gathers or swings the axe, 1/2/3 builds the haven,
// Q eats a berry, F cooks a meal at a lit campfire. Survive to dawn of Day 6.
import { CONFIG } from './config.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createInventory, createHaven, gatherYield, gatherLabel } from './crafting.js';
import { createWildlife } from './wolves.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const audio = createAudio();
const input = createInput(canvas);
const renderer = createRenderer(canvas);
const world = createWorld(seed);
const player = createPlayer();
const inv = createInventory();
const haven = createHaven();
const wildlife = createWildlife(seed * 13 + 5);

const state = {
  phase: 'title',
  day: 1,
  dayFrac: 0,
  isNight: false,
  world,
  player,
  inv,
  haven,
  wildlife,
  message: '',
  messageTimer: 0,
  wolvesSlain: 0,
  objective: 'Gather wood, stone and berries — build a campfire before nightfall.',
  get nearFire() { return haven.nearFire(player.x, player.y, 130); },
  get inShelter() { return haven.inShelter(player.x, player.y); },
};

const game = { state };
if (shot) applyShot(game, shot);

let last = performance.now();
let clock = 0;
let nightSpawned = false;
let dawnPlayed = false;

function setMessage(text, secs) {
  state.message = text;
  state.messageTimer = secs || 4;
}

function updateObjective() {
  if (!haven.hasFire) state.objective = 'Gather wood + stone — build a campfire [1] before nightfall.';
  else if (!haven.hasShelter) state.objective = 'Campfire lit! Now raise a log shelter [2] to rest and heal.';
  else if (!haven.hasWall) state.objective = 'Shelter up! Add a spike wall [3] — the wolves come tonight.';
  else state.objective = 'Haven complete! Hold out until the dawn of Day 6.';
}

function advanceTime(dt) {
  const span = state.isNight ? CONFIG.nightLength : CONFIG.dayLength;
  state.dayFrac += dt / span;
  if (state.dayFrac >= 1) {
    state.dayFrac = 0;
    if (state.isNight) {
      state.isNight = false;
      state.day += 1;
      wildlife.clearNight();
      nightSpawned = false;
      dawnPlayed = false;
      audio.dawn();
      setMessage(`☀️ Dawn of Day ${state.day} — the wolves retreat. Gather and build!`, 5);
      if (state.day >= CONFIG.winDay) {
        state.phase = 'won';
        audio.win();
      }
    } else {
      state.isNight = true;
      nightSpawned = false;
      setMessage('🌙 Night falls — wolves are hunting. Stay near the fire!', 5);
    }
  }
  if (state.isNight && !nightSpawned) {
    nightSpawned = true;
    const n = wildlife.spawnNight(state.day);
    setMessage(`🐺 ${n} wolves prowl the dark — firelight keeps them back!`, 5);
  }
}

function tryGather(targetX, targetY) {
  const node = world.nearestNode(targetX, targetY, CONFIG.gatherRange);
  if (node) {
    node.hp -= 1;
    audio.chop();
    renderer.burst(node.x, node.y - 10, node.kind === 'tree' ? '#8a5a2e' : node.kind === 'bush' ? '#e33e5f' : '#a9adb3', 8);
    if (node.hp <= 0) {
      const y = gatherYield(node);
      inv.add(y.kind, y.n);
      renderer.floatText(node.x, node.y - 30, `+${y.n} ${y.kind}`, '#ffe066');
      audio.pickup();
      setMessage(`${gatherLabel(node)} — +${y.n} ${y.kind}`, 2.5);
    }
    return true;
  }
  return false;
}

function tryAttack(wx, wy) {
  const angle = Math.atan2(wy - player.y, wx - player.x);
  player.startSwing(angle);
  audio.chop();
  const before = wildlife.threatCount;
  const hits = wildlife.hitAt(player.x + Math.cos(angle) * 60, player.y + Math.sin(angle) * 60, CONFIG.axeRange, CONFIG.axeDamage);
  if (hits > 0) {
    state.wolvesSlain += before - wildlife.threatCount;
    renderer.floatText(player.x + Math.cos(angle) * 70, player.y + Math.sin(angle) * 70 - 20, 'HIT!', '#ff6b5e');
    setMessage(hits > 1 ? `Axe swing hits ${hits} wolves!` : 'Axe swing hits a wolf!', 2);
    return true;
  }
  return false;
}

function tryBuild(kind) {
  const bx = player.x + player.facing * 60;
  const by = player.y + 30;
  const built = haven.build(kind, bx, by, inv);
  if (built) {
    audio.build();
    renderer.burst(bx, by, '#ffe066', 12);
    setMessage(kind === 'campfire' ? '🔥 Campfire lit — its light holds the wolves back!' : kind === 'shelter' ? '🏕 Shelter raised — rest here to heal.' : '🛡 Spike wall built — the haven grows stronger!', 3.5);
    updateObjective();
  } else {
    const cost = CONFIG.costs[kind];
    const need = Object.entries(cost).map(([k, v]) => `${v} ${k}`).join(' + ');
    setMessage(`Need ${need} to build that — gather more!`, 3);
  }
}

function step(dt) {
  clock += dt;
  world.update(dt);
  if (state.phase === 'title') {
    if (input.consumePress('Enter') || input.consumeClick()) {
      state.phase = 'play';
      audio.unlock();
      setMessage('Day 1 — gather wood, stone and berries. Night is coming!', 5);
    }
    input.endFrame();
    return;
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    if (input.consumePress('r')) location.reload();
    input.endFrame();
    return;
  }

  player.move(input.axisX(), input.axisY(), dt, world);
  advanceTime(dt);
  wildlife.update(dt, player, haven, state.isNight, audio);
  player.tickNeeds(dt, state.nearFire, state.inShelter, state.isNight);
  updateObjective();

  if (input.consumePress('e')) {
    if (!tryGather(player.x, player.y)) setMessage('Nothing to gather here — walk up to a pine, boulder, bush or fern.', 2.5);
  }
  if (input.consumeClick()) {
    const cam = camera();
    const wx = input.mouse.clickX + cam.x;
    const wy = input.mouse.clickY + cam.y;
    if (!tryAttack(wx, wy)) tryGather(wx, wy);
  }
  if (input.consumePress('1')) tryBuild('campfire');
  if (input.consumePress('2')) tryBuild('shelter');
  if (input.consumePress('3')) tryBuild('wall');
  if (input.consumePress('q')) {
    if (inv.count('berry') > 0) { inv.pay({ berry: 1 }); player.eat(CONFIG.berryFood); audio.eat(); setMessage(`Ate a berry (+${CONFIG.berryFood} hunger).`, 2); }
    else setMessage('No berries — pick some from the bushes!', 2.5);
  }
  if (input.consumePress('f')) {
    if (!state.nearFire) setMessage('Cooking needs a lit campfire — stand close to one!', 2.5);
    else if (inv.pay(CONFIG.costs.meal)) { inv.add('meal', 1); player.eat(CONFIG.mealFood); player.heal(CONFIG.mealHeal); audio.eat(); setMessage(`🍲 Cooked a hot meal (+${CONFIG.mealFood} hunger, +${CONFIG.mealHeal} health)!`, 3); }
    else setMessage('Need 2 berries to cook a meal.', 2.5);
  }
  if (input.consumePress('m')) { const m = audio.toggleMute(); setMessage(m ? 'Sound off.' : 'Sound on.', 1.5); }

  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) state.message = '';
  }
  if (!player.alive && state.phase === 'play') {
    state.phase = 'lost';
    audio.lose();
  }
  if (state.isNight && !dawnPlayed && state.dayFrac > 0.9) dawnPlayed = true;
  input.endFrame();
}

function camera() {
  const w = canvas.clientWidth || CONFIG.viewWidth;
  const h = canvas.clientHeight || CONFIG.viewHeight;
  return {
    x: Math.max(0, Math.min(CONFIG.worldWidth - w, player.x - w / 2)),
    y: Math.max(0, Math.min(CONFIG.worldHeight - h, player.y - h / 2)),
  };
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  renderer.render(state, camera(), clock);
  statusEl.textContent = `Day ${state.day}, ${state.isNight ? 'night' : 'day'}, health ${Math.ceil(player.health)}, hunger ${Math.ceil(player.hunger)}, wood ${inv.count('wood')}, stone ${inv.count('stone')}, berries ${inv.count('berry')}, wolves ${wildlife.threatCount}. ${state.objective}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

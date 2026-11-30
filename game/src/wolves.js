// Wildlife of the haven: wolf packs that hunt after dark, and shy deer that
// graze by day and scatter when you get close.
import { CONFIG } from './config.js';

export function createWildlife(seed) {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const wolves = [];
  const deer = [];
  for (let i = 0; i < 5; i++) {
    deer.push({ x: 400 + rnd() * 1400, y: 300 + rnd() * 900, vx: 0, vy: 0, graze: rnd() * 3, dir: rnd() * Math.PI * 2 });
  }

  return {
    wolves,
    deer,
    spawnNight(day) {
      const count = Math.min(2 + day, 6);
      wolves.length = 0;
      for (let i = 0; i < count; i++) {
        const edge = Math.floor(rnd() * 4);
        const x = edge === 0 ? 60 : edge === 1 ? CONFIG.worldWidth - 60 : 100 + rnd() * (CONFIG.worldWidth - 200);
        const y = edge === 2 ? 60 : edge === 3 ? CONFIG.worldHeight - 60 : 100 + rnd() * (CONFIG.worldHeight - 200);
        wolves.push({ x, y, hp: CONFIG.wolfHealth, biteCd: 0, state: 'hunt', flash: 0, howled: false });
      }
      return wolves.length;
    },
    clearNight() { wolves.length = 0; },
    update(dt, player, haven, isNight, audio) {
      for (const d of deer) {
        d.graze -= dt;
        const pd = Math.hypot(d.x - player.x, d.y - player.y);
        if (pd < 110) {
          d.dir = Math.atan2(d.y - player.y, d.x - player.x);
          d.x += Math.cos(d.dir) * 190 * dt;
          d.y += Math.sin(d.dir) * 190 * dt;
        } else if (d.graze <= 0) {
          d.dir += (rnd() - 0.5) * 1.6;
          d.graze = 1 + rnd() * 3;
          d.x += Math.cos(d.dir) * 28 * dt;
          d.y += Math.sin(d.dir) * 28 * dt;
        }
        d.x = Math.max(30, Math.min(CONFIG.worldWidth - 30, d.x));
        d.y = Math.max(30, Math.min(CONFIG.worldHeight - 30, d.y));
      }
      for (const w of wolves) {
        if (w.biteCd > 0) w.biteCd -= dt;
        if (w.flash > 0) w.flash -= dt;
        const pd = Math.hypot(w.x - player.x, w.y - player.y);
        const nearFire = haven.nearFire(w.x, w.y, 170);
        if (!isNight) { w.state = 'flee'; }
        else if (nearFire) { w.state = 'circle'; }
        else { w.state = 'hunt'; }
        let tx = player.x;
        let ty = player.y;
        let speed = CONFIG.wolfSpeed;
        if (w.state === 'flee') { tx = w.x * 2 - player.x; ty = w.y * 2 - player.y; speed = CONFIG.wolfSpeed * 1.1; }
        else if (w.state === 'circle') {
          const a = Math.atan2(w.y - player.y, w.x - player.x) + 0.9 * dt;
          tx = player.x + Math.cos(a) * 200;
          ty = player.y + Math.sin(a) * 200;
          speed = CONFIG.wolfSpeed * 0.6;
        }
        const d = Math.hypot(tx - w.x, ty - w.y);
        if (d > 4) { w.x += ((tx - w.x) / d) * speed * dt; w.y += ((ty - w.y) / d) * speed * dt; }
        if (w.state === 'hunt' && pd < 34 && w.biteCd <= 0) {
          player.hurt(CONFIG.wolfBite);
          w.biteCd = 1.1;
          if (audio) audio.hurt();
        }
        if (isNight && !w.howled && pd < 500) { w.howled = true; if (audio) audio.wolfHowl(); }
      }
    },
    hitAt(x, y, range, damage) {
      let hits = 0;
      for (const w of wolves) {
        if (Math.hypot(w.x - x, w.y - y) < range) {
          w.hp -= damage;
          w.flash = 0.2;
          hits++;
        }
      }
      for (let i = wolves.length - 1; i >= 0; i--) {
        if (wolves[i].hp <= 0) wolves.splice(i, 1);
      }
      return hits;
    },
    get threatCount() { return wolves.length; },
  };
}

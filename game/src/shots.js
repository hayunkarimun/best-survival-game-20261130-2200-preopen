// Staged screenshot scenes for Wild Haven (?shot=start|play|night|haven).
// Each scene seeds the same world and poses a complete survival moment so the
// screenshots show the real game: HUD, inventory, a built haven and wolves.
import { CONFIG } from './config.js';

export function applyShot(game, name) {
  const s = game.state;
  if (name === 'start') {
    s.phase = 'title';
    s.day = 1;
    s.dayFrac = 0.1;
    s.isNight = false;
    return;
  }
  s.phase = 'play';
  if (name === 'play') {
    s.day = 2;
    s.dayFrac = 0.45;
    s.isNight = false;
    s.inv.add('wood', 9);
    s.inv.add('stone', 5);
    s.inv.add('berry', 6);
    s.inv.add('fibre', 4);
    s.player.x = 1060;
    s.player.y = 700;
    s.haven.build('campfire', 1180, 780, s.inv);
    s.message = 'Day 2 — chop pines, pick berries, raise your haven before dark';
    return;
  }
  if (name === 'night') {
    s.day = 3;
    s.dayFrac = 0.1;
    s.isNight = true;
    s.inv.add('wood', 18);
    s.inv.add('stone', 6);
    s.inv.add('berry', 2);
    s.inv.add('fibre', 4);
    s.player.x = 1150;
    s.player.y = 760;
    s.player.health = 72;
    s.player.hunger = 48;
    s.haven.build('campfire', 1180, 780, s.inv);
    s.haven.build('shelter', 1000, 700, s.inv);
    s.wildlife.spawnNight(3);
    s.wildlife.wolves[0].x = 990; s.wildlife.wolves[0].y = 640;
    if (s.wildlife.wolves[1]) { s.wildlife.wolves[1].x = 1330; s.wildlife.wolves[1].y = 880; }
    if (s.wildlife.wolves[2]) { s.wildlife.wolves[2].x = 960; s.wildlife.wolves[2].y = 920; }
    if (s.wildlife.wolves[3]) { s.wildlife.wolves[3].x = 1380; s.wildlife.wolves[3].y = 640; }
    s.message = 'Night 3 — wolves hunt! Stay in the firelight and fight back';
    return;
  }
  if (name === 'haven') {
    s.day = 5;
    s.dayFrac = 0.85;
    s.isNight = false;
    s.phase = 'play';
    s.inv.add('wood', 20);
    s.inv.add('stone', 6);
    s.inv.add('berry', 8);
    s.inv.add('fibre', 4);
    s.inv.add('meal', 2);
    s.player.x = 1100;
    s.player.y = 700;
    s.player.health = 88;
    s.player.hunger = 76;
    s.haven.build('campfire', 1180, 780, s.inv);
    s.haven.build('shelter', 1000, 700, s.inv);
    s.haven.build('wall', 1090, 620, s.inv);
    s.wolvesSlain = 4;
    s.message = 'Day 5 — your haven stands complete. One more dawn to survive!';
    return;
  }
}

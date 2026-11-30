// Wild Haven renderer: canvas world, day/night lighting, fire glow, rain,
// particles, and the full survival HUD in the same wood-and-leaf art.
import { CONFIG } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  const floats = [];

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      particles.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 120, life: 0.5 + Math.random() * 0.4, color });
    }
  }
  function floatText(x, y, text, color) {
    floats.push({ x, y, text, color: color || '#fff', life: 1.4 });
  }

  function drawTree(c, n, t) {
    const sway = Math.sin(t * 1.2 + n.sway) * 3;
    c.fillStyle = '#6b4423';
    c.fillRect(n.x - 4, n.y - 6, 8, 26);
    c.fillStyle = '#1d5c2e';
    c.beginPath(); c.moveTo(n.x - 26 + sway, n.y - 2); c.lineTo(n.x + sway, n.y - 52); c.lineTo(n.x + 26 + sway, n.y - 2); c.closePath(); c.fill();
    c.fillStyle = '#2a7a3a';
    c.beginPath(); c.moveTo(n.x - 20 + sway, n.y - 22); c.lineTo(n.x + sway, n.y - 66); c.lineTo(n.x + 20 + sway, n.y - 22); c.closePath(); c.fill();
  }

  function drawWorld(c, state, cam, t) {
    const { world, haven, wildlife, player } = state;
    c.fillStyle = '#3f7a3a';
    c.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
    // Grass mottling.
    c.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 90; i++) {
      const gx = ((i * 173) % CONFIG.worldWidth) - cam.x;
      const gy = ((i * 311) % CONFIG.worldHeight) - cam.y;
      if (gx > -20 && gx < CONFIG.viewWidth + 20 && gy > -20 && gy < CONFIG.viewHeight + 20) {
        c.beginPath(); c.ellipse(gx, gy, 26, 12, 0, 0, Math.PI * 2); c.fill();
      }
    }
    // Pond.
    c.fillStyle = '#3d7fa8';
    c.beginPath(); c.ellipse(world.pond.x - cam.x, world.pond.y - cam.y, world.pond.rx, world.pond.ry, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5aa3c9';
    c.beginPath(); c.ellipse(world.pond.x - cam.x, world.pond.y - cam.y - 8, world.pond.rx - 26, world.pond.ry - 22, 0, 0, Math.PI * 2); c.fill();
    // Haven clearing ring.
    c.strokeStyle = 'rgba(255, 235, 180, 0.5)';
    c.lineWidth = 3;
    c.setLineDash([10, 8]);
    c.beginPath(); c.arc(1100 - cam.x, 750 - cam.y, 150, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    // Resource nodes, sorted by y for depth.
    const nodes = [...world.nodes].sort((a, b) => a.y - b.y);
    for (const n of nodes) {
      if (n.hp <= 0) continue;
      const x = n.x - cam.x;
      const y = n.y - cam.y;
      if (x < -80 || x > CONFIG.viewWidth + 80 || y < -90 || y > CONFIG.viewHeight + 80) continue;
      if (n.kind === 'tree') drawTree(c, { x, y, sway: n.sway }, t);
      else if (n.kind === 'rock') {
        c.fillStyle = '#8a8f96'; c.beginPath(); c.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#a9adb3'; c.beginPath(); c.ellipse(x - 6, y - 6, 14, 9, 0, 0, Math.PI * 2); c.fill();
      } else if (n.kind === 'bush') {
        c.fillStyle = '#1e6b2f'; c.beginPath(); c.arc(x, y - 6, 20, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#e33e5f';
        for (let b = 0; b < 5; b++) { c.beginPath(); c.arc(x - 12 + b * 6, y - 12 + (b % 2) * 8, 3.5, 0, Math.PI * 2); c.fill(); }
      } else {
        c.strokeStyle = '#2f8f46'; c.lineWidth = 3;
        for (let f = 0; f < 4; f++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 10 + f * 6, y - 18, x - 14 + f * 8, y - 26); c.stroke(); }
      }
    }
    // Shelter, walls, campfires.
    for (const s of haven.shelters) {
      const x = s.x - cam.x; const y = s.y - cam.y;
      c.fillStyle = '#7a5230'; c.beginPath(); c.moveTo(x - 46, y + 18); c.lineTo(x, y - 44); c.lineTo(x + 46, y + 18); c.closePath(); c.fill();
      c.fillStyle = '#5d3d22'; c.beginPath(); c.moveTo(x - 30, y + 18); c.lineTo(x, y - 28); c.lineTo(x + 30, y + 18); c.closePath(); c.fill();
      c.fillStyle = '#2c1c0e'; c.fillRect(x - 12, y - 2, 24, 20);
    }
    for (const w of haven.walls) {
      const x = w.x - cam.x; const y = w.y - cam.y;
      c.strokeStyle = '#8a5a2e'; c.lineWidth = 6;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 16, y + 14); c.lineTo(x + i * 16, y - 26); c.stroke(); }
      c.strokeStyle = '#6b4423'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 36, y - 4); c.lineTo(x + 36, y - 4); c.stroke();
    }
    for (const f of haven.fires) {
      const x = f.x - cam.x; const y = f.y - cam.y;
      const flick = Math.sin(t * 9 + f.x) * 3;
      const glow = c.createRadialGradient(x, y, 6, x, y, 120);
      glow.addColorStop(0, 'rgba(255, 190, 80, 0.55)');
      glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
      c.fillStyle = glow; c.beginPath(); c.arc(x, y, 120, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7a5230'; c.beginPath(); c.ellipse(x, y + 8, 26, 9, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff9d2e'; c.beginPath(); c.moveTo(x - 12, y + 6); c.quadraticCurveTo(x - 16 + flick, y - 22, x, y - 30 + flick); c.quadraticCurveTo(x + 16 - flick, y - 22, x + 12, y + 6); c.fill();
      c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(x - 6, y + 6); c.quadraticCurveTo(x - 8, y - 12, x, y - 18); c.quadraticCurveTo(x + 8, y - 12, x + 6, y + 6); c.fill();
    }
    // Deer.
    for (const d of wildlife.deer) {
      const x = d.x - cam.x; const y = d.y - cam.y;
      if (x < -40 || x > CONFIG.viewWidth + 40 || y < -40 || y > CONFIG.viewHeight + 40) continue;
      c.fillStyle = '#a67c52'; c.beginPath(); c.ellipse(x, y, 20, 11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#a67c52'; c.beginPath(); c.arc(x + 20, y - 8, 8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#7a5230'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x + 22, y - 14); c.lineTo(x + 26, y - 26); c.moveTo(x + 18, y - 14); c.lineTo(x + 14, y - 26); c.stroke();
    }
    // Wolves.
    for (const w of wildlife.wolves) {
      const x = w.x - cam.x; const y = w.y - cam.y;
      if (x < -50 || x > CONFIG.viewWidth + 50 || y < -50 || y > CONFIG.viewHeight + 50) continue;
      c.strokeStyle = 'rgba(255, 120, 110, 0.85)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(x, y, 27, 16, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = w.flash > 0 ? '#ffdddd' : '#4a4a55';
      c.beginPath(); c.ellipse(x, y, 24, 13, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x + 18, y - 6); c.lineTo(x + 30, y - 14); c.lineTo(x + 28, y + 2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + 22, y - 12); c.lineTo(x + 26, y - 24); c.lineTo(x + 30, y - 12); c.closePath(); c.fill();
      c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(x + 24, y - 8, 2.5, 0, Math.PI * 2); c.fill();
      // Health bar.
      c.fillStyle = '#222'; c.fillRect(x - 18, y - 32, 36, 5);
      c.fillStyle = '#e33e5f'; c.fillRect(x - 18, y - 32, 36 * Math.max(0, w.hp / CONFIG.wolfHealth), 5);
    }
    // Player.
    const px = player.x - cam.x;
    const py = player.y - cam.y;
    if (player.swing > 0) {
      const a = player.swingAngle;
      c.strokeStyle = '#c9a06a'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 44, py + Math.sin(a) * 44); c.stroke();
      c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(px + Math.cos(a) * 48, py + Math.sin(a) * 48, 7, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = player.hurtFlash > 0 ? '#ff6b5e' : '#2e6b3a';
    c.beginPath(); c.arc(px, py, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f2c89b'; c.beginPath(); c.arc(px, py - 2, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5d3d22'; c.beginPath(); c.arc(px, py - 6, 10, Math.PI, 0); c.fill();
    c.fillStyle = '#2e6b3a'; c.fillRect(px - 10, py + 8, 20, 5);
    // Particles and floating text.
    for (const p of particles) {
      c.globalAlpha = Math.max(0, p.life);
      c.fillStyle = p.color; c.fillRect(p.x - cam.x, p.y - cam.y, 4, 4);
    }
    c.globalAlpha = 1;
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    for (const f of floats) {
      c.globalAlpha = Math.min(1, f.life);
      c.fillStyle = f.color; c.fillText(f.text, f.x - cam.x, f.y - cam.y);
    }
    c.globalAlpha = 1;
    // Night darkness + fireflies.
    if (state.isNight) {
      c.fillStyle = 'rgba(6, 10, 38, 0.55)';
      c.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
      for (let i = 0; i < 24; i++) {
        const fx = ((i * 197 + t * 12) % CONFIG.worldWidth) - cam.x;
        const fy = ((i * 131 + Math.sin(t + i) * 20) % CONFIG.worldHeight) - cam.y;
        c.fillStyle = 'rgba(220, 255, 140, 0.9)';
        c.beginPath(); c.arc(fx, fy, 2, 0, Math.PI * 2); c.fill();
      }
    }
    // Rain.
    if (world.rain) {
      c.strokeStyle = 'rgba(180, 210, 255, 0.5)'; c.lineWidth = 1;
      for (let i = 0; i < 70; i++) {
        const rx = ((i * 97 + t * 420) % (CONFIG.viewWidth + 40)) - 20;
        const ry = ((i * 53 + t * 620) % (CONFIG.viewHeight + 40)) - 20;
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 16); c.stroke();
      }
    }
  }

  function bar(c, x, y, w, h, frac, fill, label) {
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
    c.fillStyle = '#222'; c.fillRect(x, y, w, h);
    c.fillStyle = fill; c.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
    c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'left';
    c.fillText(label, x + 6, y + h - 4);
  }

  function drawHUD(c, state) {
    const { player, inv, haven, day, dayFrac, isNight, message } = state;
    c.fillStyle = 'rgba(10, 24, 14, 0.72)';
    c.fillRect(0, 0, CONFIG.viewWidth, 116);
    c.fillStyle = '#ffe9b0'; c.font = 'bold 26px sans-serif'; c.textAlign = 'left';
    c.fillText('🌲 WILD HAVEN', 18, 34);
    c.fillStyle = '#fff'; c.font = 'bold 17px sans-serif';
    c.fillText(`Day ${Math.min(day, 5)} of 5  •  ${isNight ? '🌙 NIGHT — wolves hunt!' : '☀️ DAY ' + Math.round(dayFrac * 100) + '%'}${state.world.rain ? '  •  🌧 RAIN' : ''}`, 18, 60);
    c.fillStyle = '#cfe8c0'; c.font = '15px sans-serif';
    c.fillText(state.objective, 18, 84);
    // Health / hunger.
    bar(c, 18, 92, 220, 16, player.health / 100, '#e33e5f', `❤ ${Math.ceil(player.health)}`);
    bar(c, 252, 92, 220, 16, player.hunger / 100, player.starving ? '#ff9d2e' : '#7bc96f', `🍖 ${Math.ceil(player.hunger)}`);
    // Inventory strip.
    const items = [['🪵 Wood', inv.count('wood')], ['🪨 Stone', inv.count('stone')], ['🫐 Berry', inv.count('berry')], ['🌿 Fibre', inv.count('fibre')], ['🍲 Meal', inv.count('meal')]];
    c.fillStyle = 'rgba(10, 24, 14, 0.72)';
    c.fillRect(CONFIG.viewWidth - 560, 8, 544, 40);
    c.font = 'bold 16px sans-serif'; c.textAlign = 'left';
    items.forEach(([label, n], i) => {
      c.fillStyle = '#ffe9b0'; c.fillText(label, CONFIG.viewWidth - 546 + i * 108, 26);
      c.fillStyle = '#fff'; c.fillText(String(n), CONFIG.viewWidth - 546 + i * 108, 44 - 12 + 12);
    });
    // Build bar.
    c.fillStyle = 'rgba(10, 24, 14, 0.72)';
    c.fillRect(18, CONFIG.viewHeight - 52, 760, 40);
    c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.textAlign = 'left';
    c.fillText('Build: [1] 🔥 Campfire 5🪵3🪨   [2] 🏕 Shelter 8🪵2🌿   [3] 🛡 Wall 4🪵      [Q] Eat berry   [F] Cook meal at fire   [E] Gather   Click: chop / attack', 30, CONFIG.viewHeight - 26);
    // Haven checklist.
    c.fillStyle = 'rgba(10, 24, 14, 0.72)';
    c.fillRect(CONFIG.viewWidth - 250, CONFIG.viewHeight - 116, 234, 104);
    c.fillStyle = '#ffe9b0'; c.font = 'bold 15px sans-serif';
    c.fillText('🏕 HAVEN CHECKLIST', CONFIG.viewWidth - 236, CONFIG.viewHeight - 92);
    c.fillStyle = '#fff'; c.font = '15px sans-serif';
    c.fillText(`${haven.hasFire ? '✅' : '⬜'} Campfire lit`, CONFIG.viewWidth - 236, CONFIG.viewHeight - 68);
    c.fillText(`${haven.hasShelter ? '✅' : '⬜'} Log shelter`, CONFIG.viewWidth - 236, CONFIG.viewHeight - 46);
    c.fillText(`${haven.hasWall ? '✅' : '⬜'} Spike wall`, CONFIG.viewWidth - 236, CONFIG.viewHeight - 24);
    if (message) {
      c.fillStyle = 'rgba(0,0,0,0.65)';
      const w = c.measureText(message).width + 28;
      c.fillRect((CONFIG.viewWidth - w) / 2, 128, w, 34);
      c.fillStyle = '#ffe9b0'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center';
      c.fillText(message, CONFIG.viewWidth / 2, 151);
      c.textAlign = 'left';
    }
    if (state.phase === 'title') {
      c.fillStyle = 'rgba(5, 15, 8, 0.78)';
      c.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
      c.fillStyle = '#ffe9b0'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center';
      c.fillText('🌲 WILD HAVEN', CONFIG.viewWidth / 2, 300);
      c.fillStyle = '#fff'; c.font = '24px sans-serif';
      c.fillText('Gather. Build. Survive five days and nights.', CONFIG.viewWidth / 2, 350);
      c.font = '18px sans-serif'; c.fillStyle = '#cfe8c0';
      c.fillText('WASD move  •  Click / E gather  •  1 / 2 / 3 build  •  Q eat  •  F cook', CONFIG.viewWidth / 2, 400);
      c.fillStyle = '#ff9d2e'; c.font = 'bold 22px sans-serif';
      c.fillText('Click anywhere or press ENTER to begin', CONFIG.viewWidth / 2, 460);
      c.textAlign = 'left';
    }
    if (state.phase === 'won' || state.phase === 'lost') {
      c.fillStyle = 'rgba(5, 15, 8, 0.8)';
      c.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
      c.textAlign = 'center';
      if (state.phase === 'won') {
        c.fillStyle = '#ffe066'; c.font = 'bold 58px sans-serif';
        c.fillText('🏕 YOU SURVIVED!', CONFIG.viewWidth / 2, 320);
        c.fillStyle = '#fff'; c.font = '24px sans-serif';
        c.fillText(`Dawn of Day 6 — your haven stands, the wild is yours.`, CONFIG.viewWidth / 2, 370);
        c.fillText(`Haven built: ${haven.builtCount} structures  •  Wolves fought off: ${state.wolvesSlain}`, CONFIG.viewWidth / 2, 410);
      } else {
        c.fillStyle = '#ff6b5e'; c.font = 'bold 58px sans-serif';
        c.fillText('💀 THE WILD WINS', CONFIG.viewWidth / 2, 320);
        c.fillStyle = '#fff'; c.font = '24px sans-serif';
        c.fillText(`You fell on Day ${day}. The haven waits for another survivor.`, CONFIG.viewWidth / 2, 370);
      }
      c.fillStyle = '#ffe9b0'; c.font = 'bold 20px sans-serif';
      c.fillText('Press R to try again', CONFIG.viewWidth / 2, 470);
      c.textAlign = 'left';
    }
  }

  return {
    burst,
    floatText,
    render(state, cam, t) {
      const w = canvas.clientWidth || CONFIG.viewWidth;
      const h = canvas.clientHeight || CONFIG.viewHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(0, 0);
      drawWorld(ctx, state, cam, t);
      for (const p of particles) { p.x += p.vx * 0.016; p.y += p.vy * 0.016; p.life -= 0.016; }
      for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
      for (const f of floats) { f.y -= 0.5; f.life -= 0.016; }
      for (let i = floats.length - 1; i >= 0; i--) if (floats[i].life <= 0) floats.splice(i, 1);
      drawHUD(ctx, state);
      ctx.restore();
    },
  };
}

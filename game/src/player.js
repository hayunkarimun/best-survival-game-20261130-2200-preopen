// The survivor: movement, hunger, health, rest and the axe swing.
import { CONFIG } from './config.js';

export function createPlayer() {
  return {
    x: 1100,
    y: 750,
    vx: 0,
    vy: 0,
    facing: 1,
    health: 100,
    hunger: 100,
    swing: 0,
    swingAngle: 0,
    hurtFlash: 0,
    rested: 0,

    move(dx, dy, dt, world) {
      const len = Math.hypot(dx, dy);
      if (len > 0) {
        const s = CONFIG.playerSpeed * (world.rain ? 0.9 : 1);
        this.vx = (dx / len) * s;
        this.vy = (dy / len) * s;
        this.facing = dx !== 0 ? Math.sign(dx) : this.facing;
      } else {
        this.vx = 0;
        this.vy = 0;
      }
      this.x = Math.max(24, Math.min(CONFIG.worldWidth - 24, this.x + this.vx * dt));
      this.y = Math.max(24, Math.min(CONFIG.worldHeight - 24, this.y + this.vy * dt));
      if (this.swing > 0) this.swing -= dt;
      if (this.hurtFlash > 0) this.hurtFlash -= dt;
    },

    tickNeeds(dt, nearFire, inShelter, isNight) {
      this.hunger = Math.max(0, this.hunger - CONFIG.hungerDrain * dt * (isNight ? 1.15 : 1));
      if (this.hunger <= 0) {
        this.health = Math.max(0, this.health - CONFIG.hungerStarve * dt);
      } else if (nearFire && this.health < 100) {
        this.health = Math.min(100, this.health + CONFIG.healthRegenFire * dt);
      } else if (inShelter && this.health < 100) {
        this.health = Math.min(100, this.health + CONFIG.healthRegenShelter * dt);
      }
      if (inShelter) this.rested += dt;
    },

    eat(amount) {
      this.hunger = Math.min(100, this.hunger + amount);
    },

    heal(amount) {
      this.health = Math.min(100, this.health + amount);
    },

    hurt(amount) {
      this.health = Math.max(0, this.health - amount);
      this.hurtFlash = 0.35;
    },

    startSwing(angle) {
      this.swing = 0.28;
      this.swingAngle = angle;
    },

    get alive() { return this.health > 0; },
    get starving() { return this.hunger < 25; },
  };
}

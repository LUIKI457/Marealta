import { Graphics } from 'pixi.js';
import { toScreen } from './iso.js?v=20261128m';

const COLORS = [0xff5d8f, 0xffd166, 0x06d6a0, 0x4cc9f0, 0xb388ff, 0xff9f1c];

// Fogos de artifício: partículas leves num único Graphics.
export class Fireworks {
  constructor() { this.g = new Graphics(); this.ps = []; }

  burst(wx, wy) {
    if (this.ps.length > 150) return;
    const o = toScreen(wx, wy), col = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 130;
      this.ps.push({ x: o.x, y: o.y - 90, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 1.4, col: Math.random() < 0.3 ? 0xffffff : col });
    }
  }

  update(dt) {
    this.g.clear();
    for (let i = this.ps.length - 1; i >= 0; i--) {
      const p = this.ps[i];
      p.life -= dt;
      if (p.life <= 0) { this.ps.splice(i, 1); continue; }
      p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      this.g.circle(p.x, p.y, 2.6).fill({ color: p.col, alpha: Math.min(1, p.life) });
    }
  }
}

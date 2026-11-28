import { Graphics } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128c';
import { screenDirToWorld, toScreen } from './iso.js?v=20261128c';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.sprite = new Graphics();
    // Personagem provisório (arte placeholder)
    this.sprite.ellipse(0, 0, 14, 7).fill({ color: 0x000000, alpha: 0.3 });
    this.sprite.roundRect(-8, -30, 16, 26, 6).fill(0xff4f81);
    this.sprite.circle(0, -38, 9).fill(0xffd9b0);
  }

  update(dt, input, world) {
    const mag = Math.min(1, Math.hypot(input.x, input.y));
    if (mag > 0.05) {
      const d = screenDirToWorld(input.x, input.y);
      const step = CONFIG.playerSpeed * mag * dt;
      if (!world.isSolid(this.x + d.x * step, this.y)) this.x += d.x * step;
      if (!world.isSolid(this.x, this.y + d.y * step)) this.y += d.y * step;
    }
    const p = toScreen(this.x, this.y);
    this.sprite.position.set(p.x, p.y);
    this.sprite.zIndex = this.x + this.y;
  }
}

import { Graphics } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128d';
import { screenDirToWorld, toScreen } from './iso.js?v=20261128d';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.sprite = new Graphics();
    // Silhueta vista de cima, com direção legível mesmo em tela pequena.
    this.sprite.ellipse(0, 3, 11, 8).fill({ color: 0x071b27, alpha: 0.34 });
    this.sprite.circle(0, 0, 9).fill(0xff4f81);
    this.sprite.circle(0, -1, 5.2).fill(0xffd9b0);
    this.sprite.circle(-1.8, -2, 1).fill(0x34263a);
    this.sprite.circle(1.8, -2, 1).fill(0x34263a);
    this.sprite.roundRect(-2, 4, 4, 4, 1.5).fill(0xffd36d);
  }

  update(dt, input, world) {
    const mag = Math.min(1, Math.hypot(input.x, input.y));
    if (mag > 0.05) {
      const d = screenDirToWorld(input.x, input.y);
      this.sprite.rotation = Math.atan2(d.y, d.x) + Math.PI / 2;
      const step = CONFIG.playerSpeed * mag * dt;
      if (!world.isSolid(this.x + d.x * step, this.y)) this.x += d.x * step;
      if (!world.isSolid(this.x, this.y + d.y * step)) this.y += d.y * step;
    }
    const p = toScreen(this.x, this.y);
    this.sprite.position.set(p.x, p.y);
    this.sprite.zIndex = this.y;
  }
}

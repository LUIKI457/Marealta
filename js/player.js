import { Graphics } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128i';
import { screenDirToWorld, toScreen } from './iso.js?v=20261128i';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.sprite = new Graphics();
    // Silhueta vista de cima, com direção legível mesmo em tela pequena.
    this.sprite.ellipse(0, 3, 11, 8).fill({ color: 0x071b27, alpha: 0.42 });
    this.sprite.circle(0, 3, 9).fill(0x29324c);
    this.sprite.circle(0, 2, 7).fill(0xff4f81);
    this.sprite.circle(0, -4, 5.5).fill(0xffd9b0);
    this.sprite.circle(-1.8, -2, 1).fill(0x34263a);
    this.sprite.circle(1.8, -2, 1).fill(0x34263a);
    this.sprite.ellipse(0, -7, 5.5, 2.5).fill(0x633654);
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

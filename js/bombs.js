import { Container, Graphics, Text } from 'pixi.js';
import { toScreen } from './iso.js?v=20261128m';

// Brinquedos de desenho animado: servem para criar caos e empurrões, sem dano realista.
function star(g, x, y, radius, inner, color) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? inner : radius;
    points.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.poly(points).fill(color);
}

export class BombField {
  constructor() { this.g = new Container(); this.bombs = []; this.bursts = []; }

  drop(x, y) {
    if (this.bombs.length >= 5) return false;
    const root = new Container();
    const shadow = new Graphics().ellipse(1, 3, 13, 8).fill({ color: 0x071b27, alpha: 0.38 });
    const body = new Graphics().circle(0, 0, 9).fill(0x202538).circle(-3, -3, 2.4).fill(0xffffff);
    const fuse = new Graphics().moveTo(3, -7).lineTo(8, -13).stroke({ color: 0xffd17b, width: 3 });
    const spark = new Graphics(); star(spark, 9, -14, 4, 1.8, 0xff714e);
    root.addChild(shadow, body, fuse, spark);
    this.g.addChild(root);
    this.bombs.push({ x, y, root, life: 1.7, phase: Math.random() * 6 });
    return true;
  }

  update(dt) {
    const blasts = [];
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i]; b.life -= dt; b.phase += dt * 13;
      const p = toScreen(b.x, b.y); b.root.position.set(p.x, p.y);
      const pulse = 1 + Math.max(0, Math.sin(b.phase)) * 0.18;
      b.root.scale.set(pulse); b.root.rotation = Math.sin(b.phase * 0.3) * 0.08;
      if (b.life <= 0) {
        this.g.removeChild(b.root); b.root.destroy({ children: true }); this.bombs.splice(i, 1);
        const fx = new Container(), art = new Graphics();
        art.circle(0, 0, 10).fill({ color: 0xffd74f, alpha: 0.86 });
        art.circle(0, 0, 6).fill({ color: 0xff754f, alpha: 0.95 });
        art.circle(0, 0, 2.5).fill(0xfff5cd);
        art.circle(0, 0, 14).stroke({ color: 0xffec97, width: 4, alpha: 0.9 });
        star(art, -14, -8, 6, 3, 0xff9b54); star(art, 15, 8, 6, 3, 0xff9b54);
        const label = new Text({ text: 'BOOM!', style: { fontFamily: 'system-ui, sans-serif', fontSize: 16, fontWeight: '900', fill: 0xffffff, stroke: { color: 0xe34f53, width: 4 } } });
        label.anchor.set(0.5); label.y = -23; fx.addChild(art, label); this.g.addChild(fx);
        const pos = toScreen(b.x, b.y); fx.position.set(pos.x, pos.y);
        this.bursts.push({ fx, art, life: 0.55 }); blasts.push({ x: b.x, y: b.y, radius: 3.5 });
      }
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i]; b.life -= dt; const t = Math.max(0, b.life / 0.55);
      b.fx.scale.set(1 + (1 - t) * 1.5); b.fx.alpha = t;
      if (b.life <= 0) { this.g.removeChild(b.fx); b.fx.destroy({ children: true }); this.bursts.splice(i, 1); }
    }
    return blasts;
  }
}

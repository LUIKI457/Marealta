import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128k';
import { toScreen } from './iso.js?v=20261128k';
import { generateMap, LANDMARKS } from './mapgen.js?v=20261128k';
import { shadeColor } from './colorUtils.js?v=20261128k';

const PALETTE = [0xff6f91, 0xffc75f, 0x845ec2, 0x00c9a7, 0xf9a826, 0x4cc9f0];

// Desenha a cidade a partir do mapa puro. Chão = 1 Graphics; construções e detalhes = objetos ordenáveis.
export class World {
  constructor() {
    Object.assign(this, generateMap());
    this.ground = new Container();
    this.buildingsG = [];
    this.decor = [];
    this.lights = []; // luzes que acendem à noite
    this.drawGround();
    for (const b of this.buildings) this.buildingsG.push(this.box(b));
    for (const p of this.palms) this.decor.push(this.palm(p.x, p.y));
    for (const l of this.lamps) this.decor.push(this.lamp(l.x, l.y));
    this.decor.push(this.lightHouse());
    for (const landmark of LANDMARKS) this.decor.push(this.landmark(landmark));
  }

  isSolid(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= this.size || ty >= this.size) return true;
    return this.solid[ty][tx];
  }

  applyPalmTexture(texture) {
    this.palms.forEach((tree, i) => {
      const p = toScreen(tree.x + 0.5, tree.y + 0.5), sprite = new Sprite(texture);
      sprite.anchor.set(0.5); sprite.width = 56; sprite.height = 56;
      sprite.position.set(p.x, p.y); sprite.zIndex = tree.y + 0.5;
      this.decor[i]?.destroy(); this.decor[i] = sprite;
    });
  }

  drawGround() {
    const { w, h } = CONFIG.tile;
    const g = new Graphics();
    const colors = { water: [0x1686b5, 0x1a92c0], sand: [0xf4d49a, 0xeccb8c], street: [0x4d5664, 0x535d69], block: [0x58b368, 0x4fa75f] };
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++) {
        const p = toScreen(x, y), mark = (x * 37 + y * 71) % 29;
        const tile = this.tiles[y][x];
        const shade = tile === 'block' ? 0 : (x + y) & 1;
        g.rect(p.x, p.y, w + 1, h + 1).fill(colors[tile][shade]);
        if (this.tiles[y][x] === 'water' && mark < 3) {
          g.roundRect(p.x + ((x * 11 + y * 7) % 25) + 5, p.y + 13 + (mark % 2) * 12, 10 + mark, 2, 1).fill({ color: 0xb5e6d7, alpha: 0.38 });
        } else if (this.tiles[y][x] === 'sand' && mark === 4) {
          g.circle(p.x + ((x + y) % 31) + 7, p.y + 12 + (mark % 2) * 13, 1.6).fill({ color: 0xfff0c6, alpha: 0.7 });
        } else if (this.tiles[y][x] === 'block' && mark === 5) {
          g.circle(p.x + ((x * 3 + y) % 31) + 7, p.y + 10 + (mark % 2) * 14, 1.5).fill({ color: 0xd5ef9a, alpha: 0.48 });
        }
        if (this.tiles[y][x] === 'street' && ((x % 8 === 0) !== (y % 8 === 0)) && (x + y) % 2 === 0)
          g.roundRect(p.x + w * 0.39, p.y + h * 0.42, w * 0.22, h * 0.16, 2).fill({ color: 0xf4d46c, alpha: 0.9 });
      }
    this.ground.addChild(g);
  }

  // Prédio com janelas acesas/apagadas nas duas fachadas.
  box(b) {
    const { x0, y0, sz, seed } = b, color = PALETTE[b.ci];
    const g = new Graphics();
    const { w, h } = CONFIG.tile, p = toScreen(x0, y0), size = sz * w;
    g.roundRect(p.x + 4, p.y + 5, size, size, 12).fill({ color: 0x092d36, alpha: 0.28 });
    g.roundRect(p.x, p.y, size, size, 11).fill(color);
    g.roundRect(p.x + 5, p.y + 5, size - 10, size - 10, 8).fill(shadeColor(color, 1.12));
    g.roundRect(p.x + 9, p.y + 9, size - 18, size - 18, 6).stroke({ color: 0xffffff, width: 2, alpha: 0.4 });
    // Rooftop doodads: HVAC, piscina ou heliponto conforme a semente do quarteirão.
    if (seed % 3 === 0) {
      g.roundRect(p.x + size * 0.23, p.y + size * 0.22, size * 0.23, size * 0.2, 5).fill(0xd9e4df);
      g.roundRect(p.x + size * 0.57, p.y + size * 0.52, size * 0.22, size * 0.25, 5).fill(0xe7b0aa);
    } else if (seed % 3 === 1) {
      g.roundRect(p.x + size * 0.23, p.y + size * 0.23, size * 0.54, size * 0.34, 11).fill(0x55c9cf);
      g.roundRect(p.x + size * 0.26, p.y + size * 0.26, size * 0.48, size * 0.28, 9).stroke({ color: 0xe4ffff, width: 2, alpha: 0.8 });
    } else {
      g.circle(p.x + size / 2, p.y + size / 2, size * 0.18).stroke({ color: 0xfff4d4, width: 3, alpha: 0.8 });
      g.circle(p.x + size / 2, p.y + size / 2, size * 0.07).fill(0xfff4d4);
    }
    g.roundRect(p.x, p.y, size, size, 11).stroke({ color: 0x26324c, width: 4, alpha: 0.95 });
    g.zIndex = y0 + sz;
    return g;
  }

  palm(tx, ty) {
    const g = new Graphics(), p = toScreen(tx + 0.5, ty + 0.5);
    g.position.set(p.x, p.y);
    g.ellipse(2, 3, 14, 10).fill({ color: 0x064537, alpha: 0.24 });
    g.circle(0, 0, 12).fill(0x167b47);
    for (const [dx, dy, col] of [[-7, -5, 0x35b95c], [7, -5, 0x43ce67], [-6, 6, 0x43ce67], [6, 6, 0x35b95c], [0, 0, 0x71d86c]]) g.ellipse(dx, dy, 7, 4).fill(col);
    g.circle(0, 0, 2.5).fill(0x8a5a2b);
    g.zIndex = ty + 0.5;
    return g;
  }

  lamp(tx, ty) {
    const g = new Graphics(), p = toScreen(tx + 0.5, ty + 0.5);
    g.position.set(p.x, p.y);
    g.circle(2, 3, 6).fill({ color: 0x000000, alpha: 0.25 });
    g.circle(0, 0, 4).fill(0x283344);
    g.circle(0, -2, 2.4).fill(0xffe9a8);
    g.zIndex = ty + 0.5;
    this.lights.push({ sx: p.x, sy: p.y, r: 24, wx: tx, wy: ty });
    return g;
  }

  landmark(item) {
    const p = toScreen(item.x, item.y), g = new Container();
    const marker = new Graphics();
    marker.circle(0, 0, 13).fill({ color: 0x123d50, alpha: 0.9 });
    marker.circle(0, 0, 13).stroke({ color: 0xffd28c, width: 2, alpha: 0.9 });
    marker.circle(0, 0, 4).fill(0xffd28c);
    const label = new Text({ text: item.title, style: { fontFamily: 'Avenir Next, Segoe UI, sans-serif', fontSize: 9, fontWeight: '800', fill: 0xfff3d9, stroke: { color: 0x123d50, width: 3 }, letterSpacing: 1 } });
    label.anchor.set(0.5, 1);
    label.y = -20;
    g.addChild(marker, label);
    g.position.set(p.x, p.y - 4);
    g.zIndex = item.y - 0.4;
    return g;
  }

  // Farol visto de cima: plataforma listrada e cúpula luminosa.
  lightHouse() {
    const { x, y } = this.lighthouse, g = new Graphics(), p = toScreen(x + 0.5, y + 0.5);
    g.position.set(p.x, p.y);
    g.circle(2, 3, 15).fill({ color: 0x092d36, alpha: 0.28 });
    g.circle(0, 0, 14).fill(0xf4eee0);
    g.circle(0, 0, 10).fill(0xe66760);
    g.circle(0, 0, 6).fill(0xffe28a);
    g.circle(0, 0, 3).fill(0xffffff);
    g.zIndex = y + 0.5;
    this.lights.push({ sx: p.x, sy: p.y, r: 60, wx: x, wy: y });
    return g;
  }
}

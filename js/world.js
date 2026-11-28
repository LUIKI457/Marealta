import { Container, Graphics, Text } from 'pixi.js';
import { CONFIG } from './config.js';
import { toScreen } from './iso.js';
import { generateMap, LANDMARKS } from './mapgen.js';

const PALETTE = [0xff6f91, 0xffc75f, 0x845ec2, 0x00c9a7, 0xf9a826, 0x4cc9f0];
const shade = (c, f) => (Math.floor(((c >> 16) & 255) * f) << 16) | (Math.floor(((c >> 8) & 255) * f) << 8) | Math.floor((c & 255) * f);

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

  drawGround() {
    const { w, h } = CONFIG.tile;
    const g = new Graphics();
    const colors = { water: [0x1d6fa5, 0x2380b8], sand: [0xf2d49b, 0xeccb8c], street: [0x3a3550, 0x433d5a], block: [0x58b368, 0x4fa75f] };
    const diamond = (x, y, col, k = 1) => {
      const p = toScreen(x, y);
      g.poly([p.x, p.y + h / 2 * (1 - k), p.x + w / 2 * k, p.y + h / 2, p.x, p.y + h / 2 * (1 + k), p.x - w / 2 * k, p.y + h / 2]).fill(col);
    };
    for (let y = 0; y < this.size; y++)
      for (let x = 0; x < this.size; x++) {
        diamond(x, y, colors[this.tiles[y][x]][(x + y) & 1]);
        const p = toScreen(x, y), mark = (x * 37 + y * 71) % 29;
        if (this.tiles[y][x] === 'water' && mark < 3) {
          g.ellipse(p.x + ((x * 11 + y * 7) % 21) - 10, p.y + 15, 8 + mark, 1.15).fill({ color: 0xb5e6d7, alpha: 0.3 });
        } else if (this.tiles[y][x] === 'sand' && mark === 4) {
          g.ellipse(p.x + ((x + y) % 15) - 7, p.y + 16, 2.4, 1.4).fill({ color: 0xfff0c6, alpha: 0.7 });
        } else if (this.tiles[y][x] === 'block' && mark === 5) {
          g.circle(p.x + ((x * 3 + y) % 15) - 7, p.y + 16, 1.2).fill({ color: 0xd5ef9a, alpha: 0.48 });
        }
        // Faixa central tracejada nas ruas e calçada clara nas bordas dos quarteirões.
        if (this.tiles[y][x] === 'street' && ((x % 8 === 0) !== (y % 8 === 0)) && (x + y) % 2 === 0) diamond(x, y, 0xe9d36b, 0.28);
        if (this.tiles[y][x] === 'block' && (x % 8 === 1 || y % 8 === 1 || x % 8 === 7 || y % 8 === 7)) diamond(x, y, 0xcfcfd8, 0.9);
      }
    this.ground.addChild(g);
  }

  // Prédio com janelas acesas/apagadas nas duas fachadas.
  box(b) {
    const { x0, y0, sz, h: hgt, seed } = b, color = PALETTE[b.ci];
    const g = new Graphics();
    const top = toScreen(x0, y0), right = toScreen(x0 + sz, y0), bottom = toScreen(x0 + sz, y0 + sz), left = toScreen(x0, y0 + sz);
    g.poly([left.x, left.y, bottom.x, bottom.y, bottom.x, bottom.y - hgt, left.x, left.y - hgt]).fill(shade(color, 0.75));
    g.poly([bottom.x, bottom.y, right.x, right.y, right.x, right.y - hgt, bottom.x, bottom.y - hgt]).fill(shade(color, 0.55));
    g.poly([top.x, top.y - hgt, right.x, right.y - hgt, bottom.x, bottom.y - hgt, left.x, left.y - hgt]).fill(color);
    g.poly([top.x, top.y - hgt - 6, right.x, right.y - hgt - 6, bottom.x, bottom.y - hgt - 6, left.x, left.y - hgt - 6]).fill(shade(color, 1.12)); // telhado
    const windows = (P0, P1) => {
      const rows = Math.floor(hgt / 20) - 1;
      for (let c = 0; c < sz; c++) for (let r = 0; r < rows; r++) {
        const u0 = (c + 0.25) / sz, u1 = (c + 0.7) / sz, v0 = 14 + r * 20, v1 = v0 + 11;
        const B = (u) => ({ x: P0.x + (P1.x - P0.x) * u, y: P0.y + (P1.y - P0.y) * u });
        const a = B(u0), d = B(u1);
        g.poly([a.x, a.y - v0, d.x, d.y - v0, d.x, d.y - v1, a.x, a.y - v1]).fill({ color: (c * 7 + r * 13 + seed) % 3 === 0 ? 0x2b2145 : 0xfff3b0, alpha: 0.85 });
      }
    };
    windows(left, bottom); windows(bottom, right);
    g.zIndex = x0 + sz + y0 + sz;
    return g;
  }

  palm(tx, ty) {
    const g = new Graphics(), p = toScreen(tx + 0.5, ty + 0.5);
    g.position.set(p.x, p.y + 16);
    g.ellipse(0, 0, 14, 6).fill({ color: 0x000000, alpha: 0.25 });
    g.rect(-2.5, -40, 5, 40).fill(0x8a5a2b);
    for (const [dx, dy, col] of [[-13, -38, 0x2fa84f], [13, -38, 0x2fa84f], [0, -46, 0x3fc863], [-8, -33, 0x3fc863], [8, -33, 0x3fc863]])
      g.ellipse(dx, dy, 13, 4.5).fill(col);
    g.zIndex = tx + ty + 1;
    return g;
  }

  lamp(tx, ty) {
    const g = new Graphics(), p = toScreen(tx + 0.5, ty + 0.5);
    g.position.set(p.x, p.y + 16);
    g.rect(-1.5, -42, 3, 42).fill(0x2b2b3a);
    g.circle(0, -44, 4).fill(0xffe9a8);
    g.zIndex = tx + ty + 1;
    this.lights.push({ sx: p.x, sy: p.y + 16 - 44, r: 24, wx: tx, wy: ty });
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
    g.zIndex = item.x + item.y + 0.2;
    return g;
  }

  // Farol listrado: referência visual no fim da avenida.
  lightHouse() {
    const { x, y } = this.lighthouse, g = new Graphics(), p = toScreen(x + 0.5, y + 0.5);
    g.position.set(p.x, p.y + 16);
    const H = 150, stripes = 6;
    for (let i = 0; i < stripes; i++) {
      const y0 = -(H * i) / stripes, y1 = -(H * (i + 1)) / stripes, w0 = 16 - i * 1.8, w1 = 16 - (i + 1) * 1.8;
      g.poly([-w0, y0, w0, y0, w1, y1, -w1, y1]).fill(i % 2 ? 0xffffff : 0xe63946);
    }
    g.rect(-9, -H - 12, 18, 12).fill(0xffe28a);
    g.poly([-12, -H - 12, 12, -H - 12, 0, -H - 28]).fill(0x2b2b3a);
    g.zIndex = x + y + 1;
    this.lights.push({ sx: p.x, sy: p.y + 16 - H - 6, r: 60, wx: x, wy: y });
    return g;
  }
}

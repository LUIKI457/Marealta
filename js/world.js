import { Container, Graphics } from 'pixi.js';
import { CONFIG } from './config.js';
import { toScreen } from './iso.js';

// Cidade procedural: mar nas bordas, areia, ruas em grade e quarteirões com prédios.
export class World {
  constructor() {
    this.size = CONFIG.mapSize;
    this.tiles = [];
    this.solid = [];
    this.ground = new Container();
    this.buildings = [];
    const n = this.size;
    for (let y = 0; y < n; y++) {
      this.tiles.push([]);
      this.solid.push([]);
      for (let x = 0; x < n; x++) {
        const edge = Math.min(x, y, n - 1 - x, n - 1 - y);
        let t;
        if (edge < 3) t = 'water';
        else if (edge < 5) t = 'sand';
        else if (x % CONFIG.blockSize === 0 || y % CONFIG.blockSize === 0) t = 'street';
        else t = 'block';
        this.tiles[y].push(t);
        this.solid[y].push(t === 'water');
      }
    }
    this.drawGround();
    this.placeBuildings();
  }

  isSolid(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= this.size || ty >= this.size) return true;
    return this.solid[ty][tx];
  }

  drawGround() {
    const { w, h } = CONFIG.tile;
    const g = new Graphics();
    const colors = {
      water: [0x1d6fa5, 0x2380b8],
      sand: [0xf2d49b, 0xeccb8c],
      street: [0x3a3550, 0x433d5a],
      block: [0x58b368, 0x4fa75f],
    };
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const p = toScreen(x, y);
        g.poly([p.x, p.y, p.x + w / 2, p.y + h / 2, p.x, p.y + h, p.x - w / 2, p.y + h / 2])
          .fill(colors[this.tiles[y][x]][(x + y) & 1]);
      }
    }
    this.ground.addChild(g);
  }

  placeBuildings() {
    const palette = [0xff6f91, 0xffc75f, 0x845ec2, 0x00c9a7, 0xf9f871, 0xff9671];
    const bs = CONFIG.blockSize;
    for (let by = 8; by + bs < this.size - 4; by += bs) {
      for (let bx = 8; bx + bs < this.size - 4; bx += bs) {
        const x0 = bx + 2, y0 = by + 2, sz = bs - 4;
        const seed = (bx * 31 + by * 17) >>> 0;
        for (let y = y0; y < y0 + sz; y++) for (let x = x0; x < x0 + sz; x++) this.solid[y][x] = true;
        this.buildings.push(this.box(x0, y0, sz, 40 + (seed % 5) * 24, palette[seed % palette.length]));
      }
    }
  }

  box(x0, y0, sz, hgt, color) {
    const g = new Graphics();
    const top = toScreen(x0, y0), right = toScreen(x0 + sz, y0);
    const bottom = toScreen(x0 + sz, y0 + sz), left = toScreen(x0, y0 + sz);
    const shade = (c, f) =>
      (Math.floor(((c >> 16) & 255) * f) << 16) | (Math.floor(((c >> 8) & 255) * f) << 8) | Math.floor((c & 255) * f);
    g.poly([left.x, left.y, bottom.x, bottom.y, bottom.x, bottom.y - hgt, left.x, left.y - hgt]).fill(shade(color, 0.75));
    g.poly([bottom.x, bottom.y, right.x, right.y, right.x, right.y - hgt, bottom.x, bottom.y - hgt]).fill(shade(color, 0.55));
    g.poly([top.x, top.y - hgt, right.x, right.y - hgt, bottom.x, bottom.y - hgt, left.x, left.y - hgt]).fill(color);
    g.zIndex = x0 + sz + y0 + sz;
    return g;
  }
}
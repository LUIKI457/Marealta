import { Application, Container, Graphics } from 'pixi.js';
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { toScreen } from './iso.js';
import { World } from './world.js';
import { Player } from './player.js';

export class Game {
  constructor() {
    this.app = new Application();
    this.camera = new Container();
    this.entities = new Container();
    this.night = new Graphics();
    this.world = new World();
    this.input = new Input(document.getElementById('stick'), document.getElementById('knob'));
    this.clockEl = document.getElementById('hud-clock');
    this.time = 0.3; // fração do dia (0 = meia-noite)
    this.player = new Player(CONFIG.blockSize * 3 + 0.5, CONFIG.blockSize * 3 + 0.5);
  }

  async start() {
    await this.app.init({
      resizeTo: window,
      background: 0x1b1033,
      antialias: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    document.body.prepend(this.app.canvas);
    this.entities.sortableChildren = true;
    this.entities.addChild(...this.world.buildings, this.player.sprite);
    this.camera.addChild(this.world.ground, this.entities);
    this.app.stage.addChild(this.camera, this.night);
    this.app.ticker.add((t) => this.tick(t.deltaMS / 1000));
  }

  tick(dt) {
    this.player.update(dt, this.input.vector, this.world);
    const p = toScreen(this.player.x, this.player.y);
    const k = Math.min(1, dt * 8);
    this.camera.x += (this.app.screen.width / 2 - p.x - this.camera.x) * k;
    this.camera.y += (this.app.screen.height / 2 - p.y + 20 - this.camera.y) * k;
    this.updateDayNight(dt);
  }

  updateDayNight(dt) {
    this.time = (this.time + dt / CONFIG.dayLengthSeconds) % 1;
    const hours = this.time * 24;
    const hh = Math.floor(hours), mm = Math.floor((hours % 1) * 60);
    this.clockEl.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

    let color = 0x000000, alpha = 0;
    if (hours >= 17 && hours < 19) { color = 0xff7a3d; alpha = 0.25 * ((hours - 17) / 2); }
    else if (hours >= 19 && hours < 21) { color = 0x2a1a6e; alpha = 0.25 + 0.3 * ((hours - 19) / 2); }
    else if (hours >= 21 || hours < 5) { color = 0x120a40; alpha = 0.55; }
    else if (hours >= 5 && hours < 7) { color = 0xff9a5c; alpha = 0.3 * (1 - (hours - 5) / 2); }
    this.night.clear().rect(0, 0, this.app.screen.width, this.app.screen.height).fill({ color, alpha });
  }
}
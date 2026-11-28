import { Application, Assets, Container, Graphics, Sprite } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128k';
import { Input } from './input.js?v=20261128k';
import { toScreen } from './iso.js?v=20261128k';
import { World } from './world.js?v=20261128k';
import { Player } from './player.js?v=20261128k';
import { Remote } from './remote.js?v=20261128k';
import { Vehicle } from './vehicle.js?v=20261128k';
import { drawCar } from './vehicleView.js?v=20261128k';
import { Fireworks } from './fx.js?v=20261128k';
import { BombField } from './bombs.js?v=20261128k';
import { createResidents } from './npc.js?v=20261128k';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SPAWN = CONFIG.blockSize * 3 + 0.5;

export class Game {
  constructor() {
    this.app = new Application();
    this.camera = new Container();
    this.entities = new Container();
    this.night = new Graphics();
    this.lightsLayer = new Container();
    this.glow = new Graphics();
    this.glow.blendMode = 'add';
    this.world = new World();
    this.input = new Input(document.getElementById('stick'), document.getElementById('knob'));
    this.clockEl = document.getElementById('hud-clock');
    this.player = new Player(SPAWN, SPAWN);
    this.car = new Vehicle(SPAWN + 2, SPAWN, -Math.PI / 2); // carro pessoal: só você o vê estacionado
    this.carG = new Graphics();
    this.driving = false;
    this.remotes = new Map();
    this.fx = new Fireworks();
    this.bombs = new BombField();
    this.residents = createResidents();
    this.fxCooldown = 0;
    this.bombCooldown = 0;
    this.paused = false;
    this.zoom = 1;
    this.time = 0.35; // fração do dia (0 = meia-noite)
    this.nightAlpha = 0;
    this.onTick = null;
    this.onHud = null;
  }

  async start() {
    await this.app.init({ resizeTo: window, background: 0x1b1033, antialias: false, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true });
    const [happyFace, winkFace, surprisedFace, swordArt, blasterArt, palmArt, carArt] = await Promise.all([
      Assets.load(new URL('../assets/mask-happy.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/mask-wink.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/mask-surprised.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/sword-cartoon.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/blaster-cartoon.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/palm-cartoon-512.png?v=20261128k', import.meta.url).href).catch(() => null),
      Assets.load(new URL('../assets/car-cartoon-512.png?v=20261128k', import.meta.url).href).catch(() => null),
    ]);
    this.player.setArt({ faces: { happy: happyFace, wink: winkFace, surprised: surprisedFace }, sword: swordArt, blaster: blasterArt });
    if (palmArt) this.world.applyPalmTexture(palmArt);
    if (carArt) {
      const sprite = new Sprite(carArt); sprite.anchor.set(0.5); sprite.width = 60; sprite.height = 62;
      this.carG.destroy(); this.carG = sprite;
    }
    document.body.prepend(this.app.canvas);
    this.entities.sortableChildren = true;
    this.entities.addChild(...this.world.buildingsG, ...this.world.decor, ...this.residents.map((r) => r.sprite), this.player.sprite, this.carG);
    this.camera.addChild(this.world.ground, this.entities, this.bombs.g, this.fx.g);
    this.lightsLayer.addChild(this.glow);
    this.app.stage.addChild(this.camera, this.night, this.lightsLayer);
    this.app.ticker.add((t) => this.tick(Math.min(t.deltaMS / 1000, 0.05)));
  }

  setSpawn(x, y) {
    if (this.world.isSolid(x, y)) return;
    this.player.x = x; this.player.y = y;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
      if (!this.world.isSolid(x + dx, y + dy)) { this.car.x = x + dx; this.car.y = y + dy; break; }
    }
  }

  get nearCar() { return !this.driving && Math.hypot(this.player.x - this.car.x, this.player.y - this.car.y) < 2.2; }
  get closestResident() {
    if (this.driving) return null;
    let nearest = null, distance = 2.35;
    for (const resident of this.residents) {
      const d = Math.hypot(this.player.x - resident.x, this.player.y - resident.y);
      if (d < distance) { nearest = resident; distance = d; }
    }
    return nearest;
  }

  greetResident() { return this.closestResident?.greet() ?? null; }

  toggleCar() {
    if (this.driving) {
      const { x, y, a } = this.car;
      for (const d of [1.1, -1.1]) { // sai pelo lado que estiver livre
        const px = x - Math.sin(a) * d, py = y + Math.cos(a) * d;
        if (!this.world.isSolid(px, py)) { this.player.x = px; this.player.y = py; break; }
      }
      this.driving = false; this.car.s = 0;
    } else if (this.nearCar) this.driving = true;
  }

  cycleEquipment() { return this.player.cycleEquipment(); }

  fireworks() {
    if (this.fxCooldown > 0) return false;
    this.fxCooldown = 3;
    this.fx.burst(this.player.x, this.player.y);
    return true;
  }
  remoteFireworks(x, y) { this.fx.burst(x, y); }

  bomb() {
    if (this.bombCooldown > 0 || !this.bombs.drop(this.player.x, this.player.y)) return false;
    this.bombCooldown = 2.2;
    return true;
  }

  state() { return { x: this.player.x, y: this.player.y, a: this.car.a, c: this.driving ? 1 : 0 }; }

  upsertRemote(id, name) {
    const r = this.remotes.get(id);
    if (r) return r.setName(name);
    const n = new Remote(name);
    this.remotes.set(id, n);
    this.entities.addChild(n.sprite);
  }
  moveRemote(id, x, y, a, c) { this.remotes.get(id)?.moveTo(x, y, a || 0, c); }
  setPaused(paused) {
    this.paused = Boolean(paused);
    this.input.keys.clear();
    this.input.stick = { x: 0, y: 0 };
    document.getElementById('knob').style.transform = '';
  }
  keepRemotes(ids) {
    for (const [id, r] of this.remotes) {
      if (ids.has(id)) continue;
      this.entities.removeChild(r.sprite);
      r.sprite.destroy({ children: true });
      this.remotes.delete(id);
    }
  }

  tick(dt) {
    if (this.paused) return;
    this.fxCooldown = Math.max(0, this.fxCooldown - dt);
    this.bombCooldown = Math.max(0, this.bombCooldown - dt);
    for (const r of this.remotes.values()) r.update(dt);
    for (const r of this.residents) r.update(dt);
    const v = this.input.vector;
    if (this.driving) {
      this.car.update(dt, clamp(-v.y, -1, 1), clamp(v.x, -1, 1), (x, y) => this.world.isSolid(x, y));
      this.player.x = this.car.x; this.player.y = this.car.y;
    } else this.player.update(dt, v, this.world);
    this.player.sprite.visible = !this.driving;

    for (const blast of this.bombs.update(dt)) {
      const push = (target, weight) => {
        const dx = target.x - blast.x, dy = target.y - blast.y, dist = Math.hypot(dx, dy);
        if (dist >= blast.radius) return;
        const nxDir = dist < 0.01 ? 0 : dx / dist, nyDir = dist < 0.01 ? -1 : dy / dist;
        const force = (blast.radius - dist) * 0.34 / weight;
        const nx = target.x + nxDir * force, ny = target.y + nyDir * force;
        if (!this.world.isSolid(nx, target.y)) target.x = nx;
        if (!this.world.isSolid(target.x, ny)) target.y = ny;
      };
      push(this.player, 1);
      push(this.car, 1.8);
      if (this.driving) { this.player.x = this.car.x; this.player.y = this.car.y; this.car.s += 2.5; }
    }

    const cp = toScreen(this.car.x, this.car.y);
    this.carG.position.set(cp.x, cp.y);
    this.carG.zIndex = this.car.y;
    if (this.carG instanceof Graphics) drawCar(this.carG, this.car.a, 0xff7a3d);
    else this.carG.rotation = this.car.a + Math.PI / 2;

    // Câmera: segue o jogador e afasta um pouco em alta velocidade.
    const p = toScreen(this.player.x, this.player.y);
    const targetZ = this.driving ? 1 - 0.18 * Math.min(1, Math.abs(this.car.s) / 11) : 1;
    this.zoom += (targetZ - this.zoom) * Math.min(1, dt * 3);
    const k = Math.min(1, dt * 8), z = this.zoom;
    this.camera.scale.set(z);
    this.camera.x += (this.app.screen.width / 2 - p.x * z - this.camera.x) * k;
    this.camera.y += (this.app.screen.height / 2 - p.y * z + 20 - this.camera.y) * k;

    this.fx.update(dt);
    this.updateDayNight(dt);
    this.onHud?.({ driving: this.driving, near: this.nearCar, nearPerson: Boolean(this.closestResident), kmh: Math.round(Math.abs(this.car.s) * 12), equipment: this.player.equipment });
    this.onTick?.(dt);
  }

  updateDayNight(dt) {
    this.time = (this.time + dt / CONFIG.dayLengthSeconds) % 1;
    const hours = this.time * 24;
    this.clockEl.textContent = `${String(Math.floor(hours)).padStart(2, '0')}:${String(Math.floor((hours % 1) * 60)).padStart(2, '0')}`;
    let color = 0x000000, alpha = 0;
    if (hours >= 17 && hours < 19) { color = 0xff7a3d; alpha = 0.25 * ((hours - 17) / 2); }
    else if (hours >= 19 && hours < 21) { color = 0x2a1a6e; alpha = 0.25 + 0.3 * ((hours - 19) / 2); }
    else if (hours >= 21 || hours < 5) { color = 0x120a40; alpha = 0.55; }
    else if (hours >= 5 && hours < 7) { color = 0xff9a5c; alpha = 0.3 * (1 - (hours - 5) / 2); }
    this.nightAlpha = alpha;
    this.night.clear().rect(0, 0, this.app.screen.width, this.app.screen.height).fill({ color, alpha });

    // Luzes (postes e farol) brilham à noite; só as próximas do jogador são desenhadas.
    this.glow.clear();
    this.lightsLayer.position.copyFrom(this.camera.position);
    this.lightsLayer.scale.copyFrom(this.camera.scale);
    const f = Math.min(1, Math.max(0, (alpha - 0.2) / 0.35));
    if (f <= 0) return;
    for (const l of this.world.lights) {
      if (Math.hypot(l.wx - this.player.x, l.wy - this.player.y) > 16) continue;
      this.glow.circle(l.sx, l.sy, l.r).fill({ color: 0xffd27a, alpha: 0.35 * f });
      this.glow.circle(l.sx, l.sy + 40, l.r * 1.4).fill({ color: 0xffd27a, alpha: 0.12 * f });
    }
  }
}

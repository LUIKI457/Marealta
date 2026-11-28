import { Container, Graphics, Text } from 'pixi.js';
import { toScreen } from './iso.js?v=20261128c';
import { drawCar } from './vehicleView.js?v=20261128c';

// Outro jogador real: posição vem da rede e é suavizada. Mostra o carro se estiver dirigindo.
export class Remote {
  constructor(name) {
    this.x = 0; this.y = 0; this.tx = 0; this.ty = 0; this.a = 0; this.driving = false;
    this.placed = false;
    this.sprite = new Container();
    this.sprite.visible = false; // só aparece quando chega a 1ª posição
    this.body = new Graphics();
    this.body.ellipse(0, 0, 14, 7).fill({ color: 0x000000, alpha: 0.3 });
    this.body.roundRect(-8, -30, 16, 26, 6).fill(0x3da5ff);
    this.body.circle(0, -38, 9).fill(0xffd9b0);
    this.car = new Graphics();
    this.label = new Text({ text: name, style: { fontSize: 12, fill: 0xffffff, stroke: { color: 0x000000, width: 3 } } });
    this.label.anchor.set(0.5, 1);
    this.label.y = -50;
    this.sprite.addChild(this.body, this.car, this.label);
  }

  setName(name) { this.label.text = name; }

  moveTo(x, y, a, c) {
    this.tx = x; this.ty = y; this.a = a; this.driving = !!c;
    if (!this.placed) { this.x = x; this.y = y; this.placed = true; this.sprite.visible = true; }
  }

  update(dt) {
    const k = Math.min(1, dt * 10);
    this.x += (this.tx - this.x) * k;
    this.y += (this.ty - this.y) * k;
    const p = toScreen(this.x, this.y);
    this.sprite.position.set(p.x, p.y);
    this.sprite.zIndex = this.x + this.y;
    this.body.visible = !this.driving;
    this.car.visible = this.driving;
    this.label.y = this.driving ? -34 : -50;
    if (this.driving) drawCar(this.car, this.a, 0x3da5ff);
  }
}

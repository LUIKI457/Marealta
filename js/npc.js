import { Container, Graphics, Text } from 'pixi.js';
import { toScreen } from './iso.js?v=20261128j';
import { RESIDENT_ROUTES } from './mapgen.js?v=20261128j';

// Moradores locais (NPCs), deliberadamente distintos dos jogadores remotos.
// Rotas fixas em ruas evitam colisões caras e deixam o bairro com movimento.
const COLORS = [0xffbd69, 0x54c9a5, 0x9a8cf5, 0xf07d8f];
const GREETINGS = ['O mar tá bonito hoje!', 'Vai até o farol. A vista compensa.', 'Boa tarde! Aproveita a brisa.', 'A praça fica mais viva no fim do dia.'];

export class Resident {
  constructor(index) {
    this.index = index;
    this.route = RESIDENT_ROUTES[index % RESIDENT_ROUTES.length];
    this.segment = index % 2;
    this.progress = (index * 0.23) % 0.75;
    this.speed = 1.15 + (index % 3) * 0.12;
    this.phase = index * 1.7;
    this.sprite = new Container();
    this.body = new Graphics();
    this.body.ellipse(0, 2, 9, 6).fill({ color: 0x071b27, alpha: 0.38 });
    this.body.circle(0, 2, 8).fill(0x29324c);
    this.body.circle(0, 1, 6).fill(COLORS[index % COLORS.length]);
    this.body.circle(0, -5, 4.5).fill(0xffd9b7);
    this.body.circle(-2, -29, 1).fill(0x382a35);
    this.label = new Text({ text: 'Morador', style: { fontSize: 9, fill: 0xfff3dd, stroke: { color: 0x24303a, width: 2 } } });
    this.label.anchor.set(0.5, 1);
    this.label.y = -13;
    this.label.visible = false;
    this.bubble = new Container();
    this.bubbleBg = new Graphics();
    this.bubbleBg.roundRect(-78, -15, 156, 27, 9).fill({ color: 0x123d50, alpha: 0.96 });
    this.bubbleBg.roundRect(-78, -15, 156, 27, 9).stroke({ color: 0xffd28c, width: 1, alpha: 0.8 });
    this.bubbleText = new Text({ text: '', style: { fontSize: 10, fontWeight: '700', fill: 0xfff3d9 } });
    this.bubbleText.anchor.set(0.5);
    this.bubble.addChild(this.bubbleBg, this.bubbleText);
    this.bubble.y = -34;
    this.bubble.visible = false;
    this.sprite.addChild(this.body, this.label, this.bubble);
    this.x = this.y = 0;
    this.greetingTime = 0;
    this.update(0);
  }
  update(dt) {
    this.greetingTime = Math.max(0, this.greetingTime - dt);
    this.bubble.visible = this.greetingTime > 0;
    const [a, b] = this.route;
    const from = this.segment ? b : a;
    const to = this.segment ? a : b;
    this.progress += dt * this.speed / Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (this.progress >= 1) { this.progress = 0; this.segment = 1 - this.segment; }
    const [f, t] = this.segment ? [b, a] : [a, b];
    this.x = f[0] + (t[0] - f[0]) * this.progress;
    this.y = f[1] + (t[1] - f[1]) * this.progress;
    this.sprite.rotation = Math.atan2(t[1] - f[1], t[0] - f[0]) + Math.PI / 2;
    const p = toScreen(this.x, this.y);
    this.sprite.position.set(p.x, p.y + Math.sin((this.phase += dt * 8)) * 1.3);
    this.sprite.zIndex = this.y;
  }
  greet() {
    const message = GREETINGS[this.index % GREETINGS.length];
    this.index++;
    this.bubbleText.text = message;
    this.greetingTime = 2.8;
    return message;
  }
}

export function createResidents() { return RESIDENT_ROUTES.map((_, i) => new Resident(i)); }

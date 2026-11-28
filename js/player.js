import { Container, Graphics, Sprite } from 'pixi.js';
import { CONFIG } from './config.js?v=20261128k';
import { screenDirToWorld, toScreen } from './iso.js?v=20261128k';

const ITEMS = ['sword', 'blaster'];
const ITEM_LABELS = { sword: 'ESPADA', blaster: 'BLASTER' };

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.sprite = new Container();
    this.sprite.sortableChildren = true;
    this.equipment = 'sword';
    this.faces = {};
    this.expressionIndex = 0;
    this.expressionTimer = 2.4;
    this.weaponTextures = {};

    const shadow = new Graphics();
    shadow.ellipse(0, 13, 12, 4).fill({ color: 0x071b27, alpha: 0.38 });
    shadow.zIndex = 0;
    this.sprite.addChild(shadow);

    this.leftHand = this.makeHand(-1);
    this.leftHand.zIndex = 1;
    this.sprite.addChild(this.leftHand);
    this.rightHand = this.makeHand(1);
    this.rightHand.zIndex = 1;
    this.sprite.addChild(this.rightHand);

    this.faceGraphic = this.drawFallbackFace();
    this.faceGraphic.zIndex = 2;
    this.sprite.addChild(this.faceGraphic);

    this.faceSprite = null;
    this.weaponHolder = new Container();
    this.weaponHolder.position.set(24, 2);
    this.weaponHolder.zIndex = 3;
    this.sprite.addChild(this.weaponHolder);
    this.drawFallbackWeapon();
  }

  makeHand(side) {
    const root = new Container();
    root.position.set(side * 20, 1);
    const g = new Graphics();
    g.roundRect(-4, -4, 8, 8, 3).fill(0xffc49a).stroke({ color: 0x26324c, width: 1.7 });
    g.circle(-side * 4, 0, 2.2).fill(0xffd0a7).stroke({ color: 0x26324c, width: 1.1 });
    g.ellipse(-side * 1.2, -2, 1, 1.5).fill(0xffe0c2);
    root.addChild(g);
    return root;
  }

  drawFallbackFace() {
    const g = new Graphics();
    g.circle(0, 0, 17).fill(0x17131d);
    g.circle(0, 0, 17).stroke({ color: 0xff813d, width: 3.2 });
    g.ellipse(-6, -3, 4.8, 5.4).fill(0xfffaf5);
    g.ellipse(6, -3, 4.8, 5.4).fill(0xfffaf5);
    g.circle(-5, -2, 1.8).fill(0x30323a);
    g.circle(6.5, -2, 1.8).fill(0x30323a);
    g.roundRect(-4.5, 6, 9, 2.5, 1.2).fill(0xff813d);
    return g;
  }

  drawFallbackWeapon() {
    this.weaponHolder.removeChildren().forEach((child) => child.destroy());
    const g = new Graphics();
    if (this.equipment === 'sword') {
      g.poly([0, -14, 3, -5, 1.5, 1, -1.5, 1, -3, -5]).fill(0xffec8a).stroke({ color: 0x26324c, width: 1.5 });
      g.roundRect(-5, 0, 10, 2.5, 1).fill(0xff597f).stroke({ color: 0x26324c, width: 1.2 });
      g.roundRect(-1.5, 2, 3, 7, 1).fill(0x25b8b7).stroke({ color: 0x26324c, width: 1.2 });
    } else {
      g.roundRect(-4, -4, 11, 7, 2).fill(0x35c2c8).stroke({ color: 0x26324c, width: 1.6 });
      g.roundRect(4, -2, 6, 3, 1).fill(0xffd45c).stroke({ color: 0x26324c, width: 1.2 });
      g.roundRect(-3, 2, 4, 7, 1).fill(0xff597f).stroke({ color: 0x26324c, width: 1.2 });
      g.circle(-1, -1, 1).fill(0xfff5c7);
    }
    g.position.set(0, -4);
    this.weaponHolder.addChild(g);
  }

  setArt({ faces = {}, sword = null, blaster = null } = {}) {
    this.faces = { happy: faces.happy, wink: faces.wink, surprised: faces.surprised };
    this.weaponTextures = { sword, blaster };
    if (this.faces.happy) {
      this.faceSprite = new Sprite(this.faces.happy);
      this.faceSprite.anchor.set(0.5);
      this.faceSprite.width = 36;
      this.faceSprite.height = 36;
      this.faceSprite.position.set(0, 0);
      this.faceSprite.zIndex = 2;
      this.faceGraphic.visible = false;
      this.sprite.addChild(this.faceSprite);
    }
    this.renderWeapon();
  }

  setExpression(name) {
    const texture = this.faces[name];
    if (texture && this.faceSprite) this.faceSprite.texture = texture;
  }

  cycleEquipment() {
    const current = ITEMS.indexOf(this.equipment);
    this.equipment = ITEMS[(current + 1) % ITEMS.length];
    this.renderWeapon();
    return ITEM_LABELS[this.equipment];
  }

  renderWeapon() {
    const texture = this.weaponTextures[this.equipment];
    if (!texture) { this.drawFallbackWeapon(); return; }
    this.weaponHolder.removeChildren().forEach((child) => child.destroy());
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.width = this.equipment === 'sword' ? 24 : 30;
    sprite.height = this.equipment === 'sword' ? 30 : 22;
    sprite.position.set(this.equipment === 'sword' ? 0 : 2, this.equipment === 'sword' ? -7 : 0);
    this.weaponHolder.addChild(sprite);
  }

  update(dt, input, world) {
    this.expressionTimer -= dt;
    if (this.expressionTimer <= 0) {
      this.expressionIndex = (this.expressionIndex + 1) % 3;
      this.setExpression(['happy', 'wink', 'surprised'][this.expressionIndex]);
      this.expressionTimer = 2.7;
    }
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

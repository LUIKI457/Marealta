// Teclado (WASD/setas) + joystick de toque. Devolve vetor em espaço de TELA.
export class Input {
  constructor(stickEl, knobEl) {
    this.keys = new Set();
    this.stick = { x: 0, y: 0 };
    window.addEventListener('keydown', (e) => { if (e.target.tagName !== 'INPUT') this.keys.add(e.key.toLowerCase()); });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    const radius = 45;
    let activeId = null;
    const move = (e) => {
      const r = stickEl.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const len = Math.hypot(dx, dy);
      if (len > radius) { dx = (dx / len) * radius; dy = (dy / len) * radius; }
      this.stick = { x: dx / radius, y: dy / radius };
      knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const end = () => { activeId = null; this.stick = { x: 0, y: 0 }; knobEl.style.transform = ''; };
    stickEl.addEventListener('pointerdown', (e) => { activeId = e.pointerId; stickEl.setPointerCapture(e.pointerId); move(e); });
    stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === activeId) move(e); });
    stickEl.addEventListener('pointerup', end);
    stickEl.addEventListener('pointercancel', end);
  }

  get vector() {
    const k = (a, b) => (this.keys.has(a) || this.keys.has(b) ? 1 : 0);
    return {
      x: k('d', 'arrowright') - k('a', 'arrowleft') + this.stick.x,
      y: k('s', 'arrowdown') - k('w', 'arrowup') + this.stick.y,
    };
  }
}

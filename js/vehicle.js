const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Física arcade do carro (PURA, sem gráficos). Unidades: tiles e segundos.
// Ângulo `a` cresce no sentido horário na tela (virar à direita).
export class Vehicle {
  constructor(x, y, a = 0) { this.x = x; this.y = y; this.a = a; this.s = 0; }

  update(dt, throttle, steer, isSolid) {
    const MAX = 11, REV = -4, ACC = 9, BRAKE = 16, DRAG = 4;
    if (throttle > 0.05) this.s += (this.s < 0 ? BRAKE : ACC) * throttle * dt;
    else if (throttle < -0.05) this.s -= (this.s > 0 ? BRAKE : ACC * 0.7) * -throttle * dt;
    else {
      const d = DRAG * dt;
      this.s = Math.abs(this.s) <= d ? 0 : this.s - Math.sign(this.s) * d;
    }
    this.s = clamp(this.s, REV, MAX);
    const grip = Math.min(1, Math.abs(this.s) / 3); // não gira parado
    // Girar também não pode enfiar o carro na parede.
    const na = this.a + steer * 2.6 * grip * Math.sign(this.s) * dt;
    if (!this.blocked(this.x, this.y, isSolid, na)) this.a = na;

    const nx = this.x + Math.cos(this.a) * this.s * dt;
    const ny = this.y + Math.sin(this.a) * this.s * dt;
    if (!this.blocked(nx, ny, isSolid)) { this.x = nx; this.y = ny; return false; }
    this.s *= -0.35; // batida: quica de leve
    return true;
  }

  blocked(x, y, isSolid, a = this.a) {
    const c = Math.cos(a), s = Math.sin(a), L = 0.5, W = 0.25;
    for (const [fx, fy] of [[L, W], [L, -W], [-L, W], [-L, -W]])
      if (isSolid(x + c * fx - s * fy, y + s * fx + c * fy)) return true;
    return false;
  }
}

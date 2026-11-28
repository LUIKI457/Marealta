import { toScreen } from './iso.js?v=20261128c';

// Desenha o carro (relativo à origem do Graphics, que fica no centro do carro).
export function drawCar(g, a, color) {
  g.clear();
  const c = Math.cos(a), s = Math.sin(a);
  const pt = (fx, fy) => toScreen(c * fx - s * fy, s * fx + c * fy);
  const poly = (pts, dy, col) => g.poly(pts.flatMap((p) => [p.x, p.y + dy])).fill(col);
  const body = [[0.55, 0.28], [0.55, -0.28], [-0.55, -0.28], [-0.55, 0.28]].map(([x, y]) => pt(x, y));
  const cabin = [[0.2, 0.2], [0.2, -0.2], [-0.3, -0.2], [-0.3, 0.2]].map(([x, y]) => pt(x, y));
  g.ellipse(0, 0, 28, 13).fill({ color: 0x000000, alpha: 0.3 });
  poly(body, -4, 0x20202e); poly(body, -8, 0x34344a); poly(body, -12, color);
  poly(cabin, -18, 0x9fd8ff);
  const f = pt(0.52, 0);
  g.circle(f.x, f.y - 9, 2.5).fill(0xffffaa); // farol: mostra a frente do carro
}

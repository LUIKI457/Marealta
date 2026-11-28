// Desenha o carro (relativo à origem do Graphics, que fica no centro do carro).
export function drawCar(g, a, color) {
  g.clear();
  const c = Math.cos(a), s = Math.sin(a);
  const pt = (x, y) => [x * c - y * s, x * s + y * c];
  const poly = (pts, col) => g.poly(pts.flatMap(([x, y]) => pt(x, y))).fill(col);
  g.ellipse(0, 3, 29, 17).fill({ color: 0x061824, alpha: 0.35 });
  poly([[-27, -13], [23, -13], [29, -8], [29, 8], [23, 13], [-27, 13], [-31, 8], [-31, -8]], 0x20202e);
  poly([[-27, -11], [23, -11], [27, -7], [27, 7], [23, 11], [-27, 11], [-29, 7], [-29, -7]], color);
  poly([[-10, -9], [12, -9], [17, -6], [17, 6], [12, 9], [-10, 9], [-14, 5], [-14, -5]], 0x9fd8ff);
  poly([[19, -9], [24, -8], [24, -4], [19, -4]], 0xffffaa);
  poly([[19, 4], [24, 4], [24, 8], [19, 9]], 0xffffaa);
  poly([[-26, -9], [-21, -8], [-21, -4], [-26, -4]], 0xff5269);
  poly([[-26, 4], [-21, 4], [-21, 8], [-26, 9]], 0xff5269);
}

import { CONFIG } from './config.js?v=20261128c';
const { w, h } = CONFIG.tile;

// Mundo (tiles) -> tela isométrica
export function toScreen(wx, wy) {
  return { x: (wx - wy) * (w / 2), y: (wx + wy) * (h / 2) };
}

// Direção na tela (joystick) -> direção no mundo, normalizada
export function screenDirToWorld(sx, sy) {
  const wx = sx * 0.5 + sy;
  const wy = sy - sx * 0.5;
  const len = Math.hypot(wx, wy);
  return len === 0 ? { x: 0, y: 0 } : { x: wx / len, y: wy / len };
}

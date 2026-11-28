import { CONFIG } from './config.js?v=20261128d';
const { w, h } = CONFIG.tile;

// Coordenadas do mapa para tela: visão superior, sem projeção isométrica.
export function toScreen(wx, wy) {
  return { x: wx * w, y: wy * h };
}

// Na visão top-down, a direção do joystick já é a direção do mundo.
export function screenDirToWorld(sx, sy) {
  const len = Math.hypot(sx, sy);
  return len === 0 ? { x: 0, y: 0 } : { x: sx / len, y: sy / len };
}

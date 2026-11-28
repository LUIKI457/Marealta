import { CONFIG } from './config.js?v=20261128d';

// Trilhas de moradores seguem os eixos das avenidas principais.
export const RESIDENT_ROUTES = [
  [[8.5, 16.5], [39.5, 16.5]],
  [[24.5, 8.5], [24.5, 39.5]],
  [[8.5, 32.5], [39.5, 32.5]],
  [[16.5, 8.5], [16.5, 39.5]],
];

export const LANDMARKS = [
  { x: 24.5, y: 24.5, title: 'PONTO DE ENCONTRO', symbol: '✦' },
  { x: 16.5, y: 32.5, title: 'AVENIDA DO SOL', symbol: '☼' },
  { x: 40.5, y: 24.5, title: 'CAMINHO DO FAROL', symbol: '⌁' },
];

// Geração PURA do mapa (sem gráficos), para poder ser testada fora do navegador.
export function generateMap() {
  const n = CONFIG.mapSize, bs = CONFIG.blockSize;
  const tiles = [], solid = [];
  for (let y = 0; y < n; y++) {
    tiles.push([]); solid.push([]);
    for (let x = 0; x < n; x++) {
      const edge = Math.min(x, y, n - 1 - x, n - 1 - y);
      const t = edge < 3 ? 'water' : edge < 5 ? 'sand' : (x % bs === 0 || y % bs === 0) ? 'street' : 'block';
      tiles[y].push(t); solid[y].push(t === 'water');
    }
  }
  const buildings = [], palms = [], lamps = [];
  const mark = (x, y) => { solid[y][x] = true; };

  // Quarteirões: prédio ou praça com palmeiras (1 a cada 5).
  for (let by = 8; by + bs < n - 4; by += bs) {
    for (let bx = 8; bx + bs < n - 4; bx += bs) {
      const seed = (bx * 31 + by * 17) >>> 0;
      if (seed % 5 === 0) {
        for (const [dx, dy] of [[2, 2], [5, 2], [2, 5], [5, 5]]) { palms.push({ x: bx + dx, y: by + dy }); mark(bx + dx, by + dy); }
      } else {
        const x0 = bx + 2, y0 = by + 2, sz = bs - 4;
        for (let y = y0; y < y0 + sz; y++) for (let x = x0; x < x0 + sz; x++) mark(x, y);
        buildings.push({ x0, y0, sz, h: 48 + (seed % 5) * 24, ci: seed % 6, seed });
      }
    }
  }
  // Farol: ponto de referência no fim da avenida principal (praia).
  const lighthouse = { x: n - 5, y: Math.floor(n / 2) };
  mark(lighthouse.x, lighthouse.y);

  // Postes nas calçadas.
  const addLamp = (x, y) => { if (tiles[y]?.[x] === 'block' && !solid[y][x]) { lamps.push({ x, y }); mark(x, y); } };
  for (let b = 8; b < n - 4; b += bs) for (let t = 7; t < n - 5; t += 6) { addLamp(t, b + 1); addLamp(b + 1, t); }

  // Palmeiras na praia.
  for (let t = 8; t < n - 8; t += 5)
    for (const [x, y] of [[4, t], [t, 4], [n - 5, t], [t, n - 5]])
      if (tiles[y][x] === 'sand' && !solid[y][x]) { palms.push({ x, y }); mark(x, y); }

  return { size: n, tiles, solid, buildings, palms, lamps, lighthouse };
}

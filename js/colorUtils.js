// Ajusta o brilho sem permitir que nenhum canal RGB ultrapasse 255.
export function shadeColor(color, factor) {
  const channel = (shift) => Math.max(0, Math.min(255, Math.floor(((color >>> shift) & 0xff) * factor)));
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

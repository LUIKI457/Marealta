// O modo de demonstração é somente local no navegador: não concede privilégios,
// não inicializa serviços remotos e não persiste estado.
export function shouldUseGuestDemo(search) {
  return new URLSearchParams(search).get('guest') === '1';
}

import { Game } from './game.js';

new Game().start().catch((err) => {
  console.error('Falha ao iniciar o jogo', err);
  document.body.insertAdjacentHTML('beforeend', '<p style="color:#fff;padding:16px">Erro ao iniciar. Abra o console (F12).</p>');
});
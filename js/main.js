import { Game } from './game.js';
import { Network } from './network.js';
import { supabase, signOut, loadCharacter, savePosition } from './backend.js';
import { showLogin, hideLogin, setNetStatus, setHud, bindActions, addChatLine, setupLogout } from './ui.js';
import { CONFIG } from './config.js';

const num = (v) => typeof v === 'number' && Number.isFinite(v);
const inWorld = (v) => num(v) && v >= 0 && v < CONFIG.mapSize;

async function main() {
  // 1) Sessão: restaura se já logado, senão mostra a tela de login.
  let { data: { session } } = await supabase.auth.getSession();
  if (!session) session = await showLogin();
  hideLogin();
  const user = session.user;

  // 2) Dados do servidor (RLS): perfil e personagem.
  const { data: profile } = await supabase.from('profiles').select('username').eq('id', user.id).single();
  const { data: character } = await loadCharacter();
  const me = { id: user.id, name: profile?.username ?? 'jogador' };

  // 3) Jogo.
  const game = new Game();
  await game.start();
  game.onHud = setHud;
  if (character) game.setSpawn(character.pos_x, character.pos_y);

  // 4) Multiplayer real (Realtime): presença, posição, fogos e chat.
  const lastFx = new Map();
  const net = new Network({
    onStatus: setNetStatus,
    onPresence: (id, name) => game.upsertRemote(id, name),
    onPresenceDone: (ids) => game.keepRemotes(ids),
    onPos: (p) => {
      if (typeof p?.id !== 'string' || p.id === me.id || !inWorld(p.x) || !inWorld(p.y)) return;
      if (p.c !== 0 && p.c !== 1) return;
      game.moveRemote(p.id, p.x, p.y, num(p.a) ? p.a : 0, p.c);
    },
    onFx: (p) => {
      if (typeof p?.id !== 'string' || p.id === me.id || !inWorld(p.x) || !inWorld(p.y) || Date.now() - (lastFx.get(p.id) ?? 0) < 2000) return; // 1 fogo / 2 s por jogador
      lastFx.set(p.id, Date.now());
      game.remoteFireworks(p.x, p.y);
    },
    onChat: (m) => addChatLine(String(m.name ?? '?').slice(0, 20), String(m.text ?? '').slice(0, 140)),
  });
  net.join(me);
  game.onTick = () => { const s = game.state(); net.sendPos(s.x, s.y, performance.now(), s.a, s.c); };

  const fire = () => { if (game.fireworks()) net.sendFx(game.player.x, game.player.y); };
  const toggleChat = bindActions({
    onCar: () => game.toggleCar(),
    onFx: fire,
    onSendChat: (text) => { if (net.sendChat(text)) addChatLine(me.name, text); else addChatLine('sistema', 'Sem conexão.'); },
  });
  // Teclado: E = carro, F = fogos, T = chat.
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'e') game.toggleCar();
    else if (k === 'f') fire();
    else if (k === 't') { e.preventDefault(); toggleChat(); }
  });

  // 5) Salvamento automático (posição validada no servidor).
  const save = () => savePosition(game.player.x, game.player.y);
  setInterval(save, 15000);
  window.addEventListener('pagehide', save);
  setupLogout(async () => { await save(); await signOut(); location.reload(); });
}

main().catch((err) => {
  console.error('Falha ao iniciar o jogo', err);
  document.body.insertAdjacentHTML('beforeend', '<p style="color:#fff;padding:16px;position:fixed;top:40px;z-index:20">Erro ao iniciar. Abra o console (F12).</p>');
});

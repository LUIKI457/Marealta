import { Game } from './game.js?v=20261128m';
import { CONFIG } from './config.js?v=20261128m';
import { shouldUseGuestDemo } from './runtimeMode.js?v=20261128m';
import {
  addChatLine, bindActions, bindPause, hideLogin, offerGuestDemo,
  setHud, setNetStatus, setPlayerName, setupLogout, showLogin, showWorldToast,
} from './ui.js?v=20261128m';

const num = (value) => typeof value === 'number' && Number.isFinite(value);
const inWorld = (value) => num(value) && value >= 0 && value < CONFIG.mapSize;

function guestDemoUrl() {
  const url = new URL(location.href);
  url.searchParams.set('guest', '1');
  location.assign(url);
}

async function startGame({ name, online = false, backend = null, userId = null, character = null, storyMode = false }) {
  hideLogin();
  document.body.classList.add('playing');
  const game = new Game({ storyMode });
  await game.start();
  game.onHud = setHud;
  game.onStory = (message) => showWorldToast(message);
  setPlayerName(name, online ? 'CIDADE ONLINE' : 'DEMO · SEM CONTA');
  setNetStatus(online ? 'reconnecting' : 'local');
  if (character && num(character.pos_x) && num(character.pos_y)) game.setSpawn(character.pos_x, character.pos_y);

  let net = null;
  if (online) {
    // Estes módulos só são carregados após autenticação: o visitante local não importa
    // o cliente Supabase, não abre canais e não faz qualquer leitura/escrita remota.
    const { Network } = await import('./network.js?v=20261128m');
    const lastFx = new Map();
    net = new Network({
      onStatus: setNetStatus,
      onPresence: (id, playerName) => game.upsertRemote(id, playerName),
      onPresenceDone: (ids) => game.keepRemotes(ids),
      onPos: (payload) => {
        if (typeof payload?.id !== 'string' || payload.id === userId || !inWorld(payload.x) || !inWorld(payload.y)) return;
        if (payload.c !== 0 && payload.c !== 1) return;
        game.moveRemote(payload.id, payload.x, payload.y, num(payload.a) ? payload.a : 0, payload.c);
      },
      onFx: (payload) => {
        if (typeof payload?.id !== 'string' || payload.id === userId || !inWorld(payload.x) || !inWorld(payload.y)) return;
        if (Date.now() - (lastFx.get(payload.id) ?? 0) < 2000) return;
        lastFx.set(payload.id, Date.now());
        game.remoteFireworks(payload.x, payload.y);
      },
      onChat: (message) => addChatLine(message?.name ?? 'Jogador', message?.text ?? ''),
    });
    net.join({ id: userId, name });
    game.onTick = () => {
      const state = game.state();
      net.sendPos(state.x, state.y, performance.now(), state.a, state.c);
    };
  }

  const fire = () => {
    if (!game.fireworks()) return;
    if (net) net.sendFx(game.player.x, game.player.y);
  };
  const greet = () => {
    const greeting = game.greetResident();
    if (greeting) showWorldToast(greeting);
  };
  const equip = () => showWorldToast(`${game.cycleEquipment()} equipado`);
  const actions = bindActions({
    onCar: () => game.toggleCar(),
    onEquip: equip,
    onFx: fire,
    onBomb: () => { if (game.bomb()) showWorldToast('Bomba de desenho armada — sai de perto!'); },
    onTalk: greet,
    onSendChat: (text) => {
      if (net) {
        if (net.sendChat(text)) addChatLine(name, text);
        else addChatLine('Sistema', 'Sem conexão com a sala.');
      } else {
        addChatLine(name, text);
      }
    },
  });
  const pause = bindPause(game);

  window.addEventListener('keydown', (event) => {
    if (event.target.tagName === 'INPUT' || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      event.preventDefault();
      if (pause.isOpen()) pause.toggle();
      else if (actions.chatOpen()) actions.toggleChat();
      else pause.toggle();
      return;
    }
    if (pause.isOpen()) return;
    if (key === 'e') game.toggleCar();
    else if (key === 'q') equip();
    else if (key === 'g') greet();
    else if (key === 'f') fire();
    else if (key === 'b') { if (game.bomb()) showWorldToast('Bomba de desenho armada — sai de perto!'); }
    else if (key === 't') { event.preventDefault(); actions.toggleChat(); }
  });

  if (online && backend) {
    const save = () => backend.savePosition(game.player.x, game.player.y);
    const saveTimer = window.setInterval(save, 15000);
    window.addEventListener('pagehide', () => { window.clearInterval(saveTimer); save(); }, { once: true });
    setupLogout(async () => {
      window.clearInterval(saveTimer);
      await save();
      await backend.signOut();
      location.reload();
    });
  }
}

async function main() {
  offerGuestDemo(guestDemoUrl);
  document.getElementById('btn-story-start').addEventListener('click', () => {
    const button = document.getElementById('btn-story-start');
    button.disabled = true;
    startGame({ name: 'Convidado', online: false, storyMode: true }).catch((error) => {
      console.error('Falha ao iniciar modo história', error);
      button.disabled = false;
      showWorldToast('Não deu para iniciar. Recarregue a página e tente de novo.');
    });
  });
  if (shouldUseGuestDemo(location.search)) {
    await startGame({ name: 'Convidado', online: false });
    return;
  }

  // Backend e credenciais só entram no grafo de módulos do modo autenticado.
  const backend = await import('./backend.js?v=20261128m');
  let { data: { session } } = await backend.supabase.auth.getSession();
  if (!session) session = await showLogin({ signIn: backend.signIn, signUp: backend.signUp });
  const user = session.user;
  const [{ data: profile }, { data: character }] = await Promise.all([
    backend.supabase.from('profiles').select('username').eq('id', user.id).single(),
    backend.loadCharacter(),
  ]);
  await startGame({
    name: profile?.username ?? 'Jogador',
    online: true,
    backend,
    userId: user.id,
    character,
  });
}

main().catch((error) => {
  console.error('Falha ao iniciar Maré Alta', error);
  const message = document.createElement('p');
  message.className = 'fatal-message';
  message.textContent = `Não foi possível iniciar. ${error?.message || 'Confira a conexão e tente novamente.'}`;
  document.body.appendChild(message);
});

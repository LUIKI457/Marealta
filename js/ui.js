const $ = (id) => document.getElementById(id);

export function showLogin({ signIn, signUp }) {
  $('auth').hidden = false;
  return new Promise((resolve) => {
    const msg = (text, kind = '') => {
      $('auth-msg').textContent = text;
      $('auth-msg').dataset.kind = kind;
    };
    const run = async (fn, isSignup) => {
      const email = $('auth-email').value.trim();
      const pass = $('auth-pass').value;
      if (!email || pass.length < 6) return msg('Informe um e-mail e uma senha com pelo menos 6 caracteres.', 'error');
      msg('Conectando à cidade…', 'loading');
      try {
        const { data, error } = await fn(email, pass);
        if (error) return msg(error.message, 'error');
        if (data.session) return resolve(data.session);
        msg(isSignup
          ? 'Conta criada. Confirme o e-mail e depois entre.'
          : 'O Supabase não retornou uma sessão. Se acabou de criar a conta, confirme o e-mail e tente entrar novamente. Você também pode jogar a demo sem conta.', isSignup ? 'success' : 'error');
      } catch (error) {
        msg(error?.message || 'Sem conexão. Tente novamente.', 'error');
      }
    };
    $('btn-login').onclick = () => run(signIn, false);
    $('btn-signup').onclick = () => run(signUp, true);
  });
}

export function offerGuestDemo(onVisit) {
  const button = $('btn-visitor');
  button.hidden = false;
  button.onclick = onVisit;
}

export function hideLogin() { $('auth').hidden = true; }

export function setNetStatus(status) {
  const el = $('net');
  el.dataset.status = status;
  el.textContent = ({ online: 'Online', reconnecting: 'Reconectando', offline: 'Offline', local: 'Demo local' })[status] ?? '';
  el.setAttribute('aria-label', `Conexão: ${el.textContent}`);
}

export function setPlayerName(name, mode = '') {
  $('player-name').textContent = name;
  $('player-mode').textContent = mode;
}

let lastHud = '';
export function setHud({ driving, near, nearPerson, nearStoryGuide = false, kmh, equipment = 'sword', storyActive = false, storyObjective = '', storyStage = 0 }) {
  const signature = `${driving}|${near}|${nearPerson}|${nearStoryGuide}|${kmh}|${equipment}|${storyActive}|${storyObjective}|${storyStage}`;
  if (signature === lastHud) return;
  lastHud = signature;
  const car = $('btn-car');
  car.hidden = !(driving || near);
  car.textContent = driving ? '↗' : '🚗';
  car.setAttribute('aria-label', driving ? 'Sair do carro' : 'Entrar no carro');
  const sword = equipment === 'sword';
  $('equip-icon').textContent = sword ? '⚔️' : '🔫';
  $('equip-label').textContent = sword ? 'ESPADA' : 'BLASTER';
  $('btn-equip').setAttribute('aria-label', `Equipamento atual: ${sword ? 'espada' : 'blaster'}. Toque para trocar.`);
  $('btn-equip').hidden = driving;
  $('btn-talk').hidden = !(nearPerson || nearStoryGuide);
  $('btn-talk').setAttribute('aria-label', nearStoryGuide ? 'Conversar com Duda' : 'Cumprimentar morador próximo');
  $('btn-talk').querySelector('small').textContent = nearStoryGuide ? 'FALAR' : 'OI!';
  $('speed').hidden = !driving;
  $('speed').textContent = `${kmh} km/h`;
  const panel = $('story-panel');
  panel.hidden = !storyActive;
  if (storyActive) {
    $('story-objective').textContent = storyObjective;
    $('story-step').textContent = storyStage >= 4 ? '4/4' : `${Math.max(1, storyStage + 1)}/4`;
  }
}

export function bindActions({ onCar, onEquip, onFx, onBomb, onTalk, onSendChat }) {
  $('btn-chat').hidden = false;
  $('btn-equip').hidden = false;
  $('btn-fx').hidden = false;
  $('btn-bomb').hidden = false;
  $('chat').hidden = false;
  const press = (id, fn) => $(id).addEventListener('click', fn);
  press('btn-car', onCar);
  press('btn-equip', onEquip);
  press('btn-fx', onFx);
  press('btn-bomb', onBomb);
  press('btn-talk', onTalk);
  const input = $('chat-input');
  const toggleChat = () => {
    const open = !input.hidden;
    input.hidden = open;
    if (!open) input.focus(); else input.blur();
    $('btn-chat').setAttribute('aria-pressed', String(!open));
  };
  press('btn-chat', toggleChat);
  let lastSent = 0;
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); toggleChat(); return; }
    if (event.key !== 'Enter') return;
    const text = input.value.trim().slice(0, 140);
    if (!text || Date.now() - lastSent < 1000) return;
    lastSent = Date.now();
    input.value = '';
    onSendChat(text);
    toggleChat();
  });
  return { toggleChat, chatOpen: () => !input.hidden };
}

export function bindPause(game) {
  const panel = $('pause-panel');
  const button = $('btn-pause');
  const setOpen = (open) => {
    panel.hidden = !open;
    game.setPaused(open);
    button.setAttribute('aria-expanded', String(open));
    if (open) $('btn-resume').focus(); else button.focus();
  };
  const toggle = () => setOpen(panel.hidden);
  button.addEventListener('click', toggle);
  $('btn-resume').addEventListener('click', () => setOpen(false));
  return { toggle, isOpen: () => !panel.hidden };
}

export function addChatLine(name, text) {
  const log = $('chat-log');
  const line = document.createElement('div');
  line.className = 'chat-line';
  line.textContent = `${String(name).slice(0, 20)}: ${String(text).slice(0, 140)}`;
  log.appendChild(line);
  while (log.children.length > 6) log.removeChild(log.firstChild);
  setTimeout(() => line.remove(), 15000);
}

let toastTimer;
export function showWorldToast(text) {
  const toast = $('world-toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

export function setupLogout(onLogout) {
  const button = $('logout');
  button.hidden = false;
  button.onclick = onLogout;
}

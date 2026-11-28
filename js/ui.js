import { signIn, signUp } from './backend.js';

const $ = (id) => document.getElementById(id);

export function showLogin() {
  $('auth').style.display = 'flex';
  return new Promise((resolve) => {
    const msg = (t) => { $('auth-msg').textContent = t; };
    const run = async (fn, isSignup) => {
      const email = $('auth-email').value.trim(), pass = $('auth-pass').value;
      if (!email || pass.length < 6) return msg('Informe e-mail e senha (mín. 6 caracteres).');
      msg('Aguarde...');
      const { data, error } = await fn(email, pass);
      if (error) return msg(error.message);
      if (data.session) return resolve(data.session);
      msg(isSignup ? 'Conta criada! Confirme o e-mail que enviamos e depois clique em Entrar.' : 'Não foi possível entrar.');
    };
    $('btn-login').onclick = () => run(signIn, false);
    $('btn-signup').onclick = () => run(signUp, true);
  });
}

export function hideLogin() { $('auth').style.display = 'none'; }

export function setNetStatus(s) {
  $('net').textContent = { online: '🟢', reconnecting: '🟡 reconectando...', offline: '🔴' }[s] ?? '';
}

// HUD de jogo: botões e velocímetro (só mexe no DOM quando algo muda).
let last = '';
export function setHud({ driving, near, kmh }) {
  const key = `${driving}|${near}|${kmh}`;
  if (key === last) return;
  last = key;
  const car = $('btn-car');
  car.style.display = driving || near ? 'block' : 'none';
  car.textContent = driving ? '🚪' : '🚗';
  $('speed').style.display = driving ? 'block' : 'none';
  $('speed').textContent = `🚗 Dirigindo · ${kmh} km/h`;
}

export function bindActions({ onCar, onFx, onSendChat }) {
  for (const id of ['btn-chat', 'btn-fx']) $(id).style.display = 'block';
  $('chat').style.display = 'flex';
  const press = (id, fn) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
  press('btn-car', onCar);
  press('btn-fx', onFx);
  const input = $('chat-input');
  const toggleChat = () => {
    const open = input.style.display === 'block';
    input.style.display = open ? 'none' : 'block';
    if (!open) input.focus(); else input.blur();
  };
  press('btn-chat', toggleChat);
  let lastSent = 0;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return toggleChat();
    if (e.key !== 'Enter') return;
    const text = input.value.trim();
    if (!text || Date.now() - lastSent < 1000) return; // 1 msg/s
    lastSent = Date.now();
    input.value = '';
    onSendChat(text);
    toggleChat();
  });
  return toggleChat;
}

export function addChatLine(name, text) {
  const log = $('chat-log');
  const line = document.createElement('div');
  line.textContent = `${name}: ${text}`; // textContent: sem risco de injeção de HTML
  log.appendChild(line);
  while (log.children.length > 6) log.removeChild(log.firstChild);
  setTimeout(() => line.remove(), 15000);
}

export function setupLogout(onLogout) {
  const b = $('logout');
  b.style.display = 'inline';
  b.onclick = onLogout;
}

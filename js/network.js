import { supabase } from './backend.js?v=20261128d';

// Sala única "cidade-1" (instâncias de 20-30 jogadores ficam para depois).
// Presence = quem está online. Broadcast = posição e chat (efêmeros, não salvos).
export class Network {
  constructor(h) {
    this.h = h; this.me = null; this.channel = null;
    this.status = 'offline'; this.retry = 0; this.lastSent = 0;
  }

  join(me) { this.me = me; this.connect(); }

  connect() {
    if (this.channel) supabase.removeChannel(this.channel);
    const ch = supabase.channel('room:cidade-1', {
      config: { private: true, broadcast: { self: false }, presence: { key: this.me.id } },
    });
    this.channel = ch;
    ch.on('presence', { event: 'sync' }, () => this.syncPresence());
    ch.on('broadcast', { event: 'pos' }, ({ payload }) => this.h.onPos(payload));
    ch.on('broadcast', { event: 'fx' }, ({ payload }) => this.h.onFx(payload));
    ch.on('broadcast', { event: 'chat' }, ({ payload }) => this.h.onChat(payload));
    ch.subscribe(async (status) => {
      if (this.channel !== ch) return; // canal antigo, ignorar
      if (status === 'SUBSCRIBED') {
        this.retry = 0; this.setStatus('online');
        await ch.track({ name: this.me.name });
      } else if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) {
        this.setStatus('reconnecting');
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.connect(), Math.min(15000, 1000 * 2 ** this.retry++));
      }
    });
  }

  setStatus(s) { this.status = s; this.h.onStatus(s); }

  syncPresence() {
    const ids = new Set();
    for (const [id, metas] of Object.entries(this.channel.presenceState())) {
      if (id === this.me.id) continue;
      ids.add(id);
      this.h.onPresence(id, metas[0]?.name ?? 'jogador');
    }
    this.h.onPresenceDone(ids);
  }

  sendPos(x, y, now, a = 0, c = 0) {
    if (this.status !== 'online' || now - this.lastSent < 100) return; // ~10 envios/s
    this.lastSent = now;
    this.channel.send({ type: 'broadcast', event: 'pos', payload: { id: this.me.id, x: +x.toFixed(2), y: +y.toFixed(2), a: +a.toFixed(2), c } });
  }

  sendFx(x, y) {
    if (this.status !== 'online') return;
    this.channel.send({ type: 'broadcast', event: 'fx', payload: { id: this.me.id, x: +x.toFixed(2), y: +y.toFixed(2) } });
  }

  sendChat(text) {
    if (this.status !== 'online') return null;
    const payload = { id: this.me.id, name: this.me.name, text };
    this.channel.send({ type: 'broadcast', event: 'chat', payload });
    return payload;
  }
}

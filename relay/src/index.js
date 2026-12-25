/* Запасной путь для игры по сети: передаёт сообщения между игроками одной команды, когда их устройства
   не могут соединиться напрямую. Ничего не хранит, ключей и паролей здесь нет.
   Создатель команды: /r/КОД?as=host&k=случайная-строка, остальные: /r/КОД?as=guest */
import { DurableObject } from 'cloudflare:workers';

const SITES = ['https://dont-let-go.pages.dev', 'null'];
const CODE = /^\/r\/([A-HJ-NP-Z2-9]{5})$/;
const MAX_GUESTS = 6, MAX_SIZE = 1_000_000;
/* коды закрытия, по ним игра понимает причину */
const NO_TEAM = 4404, TAKEN = 4409, FULL = 4403, HOST_LEFT = 4410, BAD = 4400;

const shut = (ws, code) => { try { ws.close(code); } catch {} };
const pass = (ws, data) => { try { ws.send(data); } catch {} };

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  open(tag) { return this.ctx.getWebSockets(tag).filter(ws => ws.readyState === 1); }

  fetch(request) {
    const url = new URL(request.url), host = url.searchParams.get('as') === 'host';
    const { 0: client, 1: server } = new WebSocketPair();
    const refuse = code => { server.accept(); server.close(code); return new Response(null, { status: 101, webSocket: client }); };
    if (host) {
      const key = (url.searchParams.get('k') || '').slice(0, 40), old = this.open('host')[0];
      /* тот же создатель вернулся после обрыва: старое соединение заменяем */
      if (old && (!key || old.deserializeAttachment()?.key !== key)) return refuse(TAKEN);
      this.ctx.acceptWebSocket(server, ['host']);
      server.serializeAttachment({ host: true, key });
      if (old) { old.serializeAttachment({}); shut(old, TAKEN); }
      for (const g of this.open('guest')) shut(g, HOST_LEFT);
    } else {
      const boss = this.open('host')[0];
      if (!boss) return refuse(NO_TEAM);
      if (this.open('guest').length >= MAX_GUESTS) return refuse(FULL);
      const id = crypto.randomUUID().slice(0, 8);
      this.ctx.acceptWebSocket(server, ['guest', id]);
      server.serializeAttachment({ id });
      pass(boss, JSON.stringify({ on: id }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > MAX_SIZE) return ws.close(BAD);
    const me = ws.deserializeAttachment() || {};
    let m;
    try { m = JSON.parse(text); } catch { return ws.close(BAD); }
    if (me.host) {
      /* создатель: { to: { игрок: [сообщения] } } или { off: игрок } */
      if (m?.off) for (const g of this.open(String(m.off))) shut(g, HOST_LEFT);
      if (m?.to && typeof m.to === 'object') for (const [id, list] of Object.entries(m.to))
        for (const g of this.open(id)) if (!g.deserializeAttachment()?.host) pass(g, JSON.stringify(list));
    } else if (me.id && Array.isArray(m)) {
      const boss = this.open('host')[0];
      if (boss) pass(boss, JSON.stringify({ from: me.id, list: m }));
    }
  }

  gone(ws) {
    const me = ws.deserializeAttachment() || {};
    if (me.host) for (const g of this.open('guest')) shut(g, HOST_LEFT);
    else if (me.id) for (const boss of this.open('host')) pass(boss, JSON.stringify({ off: me.id }));
  }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
}

export default {
  fetch(request, env) {
    const url = new URL(request.url), code = CODE.exec(url.pathname)?.[1];
    if (!code) return new Response("Don't Let Go relay", { status: url.pathname === '/' ? 200 : 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
    const from = request.headers.get('Origin') || 'null';
    if (!SITES.includes(from) && !/^(file:|http:\/\/localhost(:\d+)?$)/.test(from)) return new Response('Forbidden', { status: 403 });
    return env.ROOMS.getByName(code).fetch(request);
  },
};

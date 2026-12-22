// Servidor de xadrez online — Node.js 18+, sem dependências.  Uso: node server.js  (PORT opcional)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = process.env.PORT || 3000, rooms = new Map();
const rid = () => crypto.randomBytes(4).toString('hex'), tok = () => crypto.randomBytes(12).toString('hex');
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const who = (r, t) => (t && r.tok.w === t ? 'w' : t && r.tok.b === t ? 'b' : null);
const pub = r => ({ id: r.id, m: r.moves, c: r.chat, n: r.names, p: { w: !!r.tok.w, b: !!r.tok.b } });
const send = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
function push(r) { const d = 'data: ' + JSON.stringify(pub(r)) + '\n\n'; for (const c of r.cl) c.write(d); r.at = Date.now(); }
function body(req) {
  return new Promise(ok => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > 3e5) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (_) { ok({}); } });
  });
}

http.createServer(async (req, res) => {
  try {
    const p = new URL(req.url, 'http://x').pathname;
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
    }
    let m = p.match(/^\/api\/(events|state)\/(\w+)$/);
    if (m && req.method === 'GET') {
      const r = rooms.get(m[2]);
      if (!r) return send(res, 404, { e: 'Sala não encontrada ou expirada' });
      if (m[1] === 'state') return send(res, 200, pub(r));
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 2000\n\ndata: ' + JSON.stringify(pub(r)) + '\n\n');
      r.cl.add(res); req.on('close', () => r.cl.delete(res));
      return;
    }
    if (req.method !== 'POST') return send(res, 404, { e: 'não encontrado' });
    const b = await body(req);

    if (p === '/api/create') {
      const r = {
        id: rid(), tok: {}, cl: new Set(), at: Date.now(), names: { w: '', b: '' },
        moves: Array.isArray(b.moves) ? b.moves.slice(0, 600).map(s => clean(s, 10)) : [],
        chat: Array.isArray(b.chat) ? b.chat.slice(-100).map(x => [x && x[0] === 'b' ? 'b' : 'w', clean(x && x[1], 200)]) : [],
      };
      const c = b.color === 'b' ? 'b' : 'w';
      r.tok[c] = tok(); r.names[c] = clean(b.name, 20) || (c === 'w' ? 'Brancas' : 'Pretas');
      rooms.set(r.id, r);
      return send(res, 200, { room: r.id, token: r.tok[c], color: c });
    }
    if (p === '/api/short') {
      const u = String(b.url || '');
      if (!/^https?:\/\//.test(u) || u.length > 2000) return send(res, 400, { e: 'URL inválida' });
      if (typeof fetch !== 'function') return send(res, 500, { e: 'Servidor sem fetch: use Node.js 18 ou mais novo' });
      let err = '';
      for (const host of ['is.gd', 'v.gd']) {
        try {
          const j = await (await fetch('https://' + host + '/create.php?format=json&url=' + encodeURIComponent(u), { signal: AbortSignal.timeout(8000) })).json();
          if (j.shorturl) return send(res, 200, { shorturl: j.shorturl, via: host });
          err = host + ': ' + (j.errormessage || 'erro');
        } catch (e) { err = host + ': ' + e.message; }
        console.log('encurtar falhou ->', err);
      }
      return send(res, 502, { e: err });
    }
    const r = rooms.get(b.room);
    if (!r) return send(res, 404, { e: 'Sala não encontrada ou expirada' });

    if (p === '/api/join') {
      const c = !r.tok.w ? 'w' : !r.tok.b ? 'b' : null;
      if (!c) return send(res, 200, { room: r.id, color: null });
      r.tok[c] = tok(); r.names[c] = clean(b.name, 20) || (c === 'w' ? 'Brancas' : 'Pretas');
      push(r);
      return send(res, 200, { room: r.id, token: r.tok[c], color: c });
    }
    const c = who(r, b.token);
    if (!c) return send(res, 403, { e: 'Você não é jogador desta sala' });

    if (p === '/api/move') {
      if (c !== (r.moves.length % 2 ? 'b' : 'w')) return send(res, 409, { e: 'Não é sua vez' });
      const san = clean(b.san, 10); if (!san) return send(res, 400, { e: 'jogada inválida' });
      r.moves.push(san); push(r); return send(res, 200, { ok: 1 });
    }
    if (p === '/api/undo') {
      const last = r.moves.length % 2 ? 'w' : 'b';
      if (!r.moves.length || c !== last) return send(res, 409, { e: 'Só quem jogou por último pode desfazer' });
      r.moves.pop(); push(r); return send(res, 200, { ok: 1 });
    }
    if (p === '/api/chat') {
      const t = clean(b.text, 200);
      if (t) { r.chat.push([c, t]); if (r.chat.length > 200) r.chat.shift(); push(r); }
      return send(res, 200, { ok: 1 });
    }
    if (p === '/api/name') { r.names[c] = clean(b.name, 20) || r.names[c]; push(r); return send(res, 200, { ok: 1 }); }
    send(res, 404, { e: 'não encontrado' });
  } catch (e) { try { send(res, 500, { e: 'erro no servidor' }); } catch (_) {} }
}).listen(PORT, () => console.log('Xadrez online em http://localhost:' + PORT));

setInterval(() => { for (const r of rooms.values()) r.cl.forEach(c => c.write(': ping\n\n')); }, 25000);
setInterval(() => { for (const [k, r] of rooms) if (!r.cl.size && Date.now() - r.at > 48 * 3600e3) rooms.delete(k); }, 600000);

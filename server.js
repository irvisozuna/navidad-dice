'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { dice } = require('./preguntas.js');
const { juegos, musica } = require('./juegos.js');

// Empaquetado como ejecutable (node herramientas/ejecutable.js): las páginas van dentro del archivo
// y la partida y las fotos se guardan junto al ejecutable
const sea = (() => { try { const m = require('node:sea'); return m.isSea() ? m : null; } catch { return null; } })();
const DATA = sea ? path.dirname(process.execPath) : __dirname;
let PORT = Number(process.env.PORT) || 3000;
const SAVE = path.join(DATA, 'partida.json');
const WINDOW_MS = 150;     // espera para comparar pulsaciones casi simultáneas
const MAX_LAG_MS = 250;    // máximo que se le reconoce a un celular con red lenta

const fresh = names => ({
  phase: 'lobby', names: names || ['Familia Piñata', 'Familia Ponche'], score: [0, 0],
  round: 0, qi: null, used: [], game: null, card: null, seen: {}, showAns: false,
  running: false, team: null, hits: 0, cmd: null, trap: false, early: null, dance: false, revealed: [], strikes: 0,
  bank: 0, mult: 1, control: null, turn: null, winner: null, open: false, locked: null, buzz: null, imp: null, armado: false, ruleta: null,
});
// Un reloj no sobrevive a deshacer ni a reiniciar: se queda en pausa
const calm = x => Object.assign(x, { running: false, trap: false, dance: false });
let key = crypto.randomBytes(4).toString('hex'), s = fresh();
try { const d = JSON.parse(fs.readFileSync(SAVE, 'utf8')); key = d.key; s = calm({ ...fresh(), ...d.s }); } catch {}

const history = [], players = new Map(), clients = new Set();
// Los celulares unidos (con su foto) se guardan para que un reinicio del servidor no los olvide
const FOTOS = path.join(DATA, 'fotos'), fotoPath = pub => path.join(FOTOS, pub + '.jpg');
const newPub = () => crypto.randomBytes(4).toString('hex');   // id público: el id del celular nunca se comparte
try {
  for (const [id, p] of JSON.parse(fs.readFileSync(SAVE, 'utf8')).players || []) if (p && /^[a-z0-9]{1,40}$/.test(id)) players.set(id, {
    team: p.team === 0 || p.team === 1 ? p.team : null, name: String(p.name || 'Jugador').slice(0, 16),
    pub: /^[a-f0-9]{8}$/.test(p.pub) ? p.pub : newPub(), foto: Number(p.foto) || 0, sin: !!p.sin, conn: 0 });
} catch {}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let spin = null;
const smaller = () => {   // equipo con menos gente; si van parejos, al azar
  const k = [0, 1].map(t => [...players.values()].filter(x => x.team === t).length);
  return k[0] === k[1] ? (Math.random() < 0.5 ? 0 : 1) : k[0] < k[1] ? 0 : 1;
};
let fx = { n: 0, type: '' }, pending = [], timer = null, openedAt = 0, clock = null, endsAt = 0;
const boom = type => { fx = { n: fx.n + 1, type }; };

// ---------- Reglas ----------
const openBuzz = (locked = null) => {
  Object.assign(s, { open: true, buzz: null, turn: null, locked }); openedAt = Date.now();
};
const award = team => {
  s.score[team] += s.bank * s.mult;
  Object.assign(s, { winner: team, phase: 'end', open: false }); boom('win');
};
const later = (ms, fn) => { clearTimeout(clock); clock = setTimeout(() => { clock = null; fn(); push(); }, ms); };
const halt = () => { clearTimeout(clock); clock = null; calm(s); };
const give = (team, pts) => { s.score[team] += pts; s.winner = team; boom('win'); };
const deal = (id, i) => {
  halt(); Object.assign(s, { game: id, card: i, showAns: false, winner: null, open: false, buzz: null, turn: null, locked: null, early: null, cmd: null });
  if (i !== null) (s.seen[id] ||= []).includes(i) || s.seen[id].push(i);
};
const has = id => Object.hasOwn(juegos, id);
const fresca = id => {              // carta al azar que no haya salido
  const all = juegos[id].cartas.map((_, i) => i);
  let left = all.filter(i => !(s.seen[id] || []).includes(i));
  if (!left.length) { s.seen[id] = []; left = all; }
  return left[Math.floor(Math.random() * left.length)];
};
const runClock = secs => {
  s.running = true; endsAt = Date.now() + secs * 1000; boom('go');
  later(secs * 1000, () => { s.running = false; boom('fin'); });
};
const command = left => {
  if (!left) { s.trap = false; s.cmd = '¡Botón!'; openBuzz(); boom('boton'); return; }
  const c = juegos.reflejos.cartas.filter(x => x !== s.cmd);
  s.cmd = c[Math.floor(Math.random() * c.length)]; boom('cmd');
  later(1500, () => command(left - 1));
};
const dancing = on => {
  s.dance = on; boom(on ? 'dance' : 'freeze');
  later(on ? 5000 + Math.random() * 8000 : 5000, () => dancing(!on));
};
const isTeam = t => t === 0 || t === 1;

const nextWord = () => { s.card = fresca(s.game); (s.seen[s.game] ||= []).push(s.card); };
// El impostor: hay n turnos para ver la palabra; los turnos de `bad` no la reciben. Nunca sale del servidor.
const dealImp = n => {
  const slots = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  return { n, bad: slots.slice(0, n >= 9 ? 2 : 1), seen: 0 };
};

const actions = {
  names({ names }) {
    if (Array.isArray(names)) s.names = [0, 1].map(i => String(names[i] || '').trim().slice(0, 22) || s.names[i]);
  },
  question({ i }) {
    if (!dice[i]) return false;
    halt(); s.game = 'dice'; s.round++;
    Object.assign(s, { phase: 'faceoff', qi: i, revealed: [], strikes: 0, bank: 0, control: null, winner: null, mult: [1, 1, 2][s.round - 1] || 3 });
    if (!s.used.includes(i)) s.used.push(i);
    openBuzz(); boom('open');
  },
  reopen() { if (!['faceoff', 'quiz'].includes(s.phase) || s.showAns) return false; openBuzz(); boom(s.game === 'villancico' ? 'song' : 'open'); },
  mult({ m }) { if (![1, 2, 3].includes(m)) return false; s.mult = m; },
  control({ team }) {
    if (s.phase !== 'faceoff' || !isTeam(team)) return false;
    Object.assign(s, { control: team, phase: 'play', open: false, turn: null });
    if (s.revealed.length === dice[s.qi].a.length) award(team);
  },
  reveal({ i }) {
    if (!['faceoff', 'play', 'steal', 'end'].includes(s.phase)) return false;
    const list = dice[s.qi].a;
    if (!list[i] || s.revealed.includes(i)) return false;
    s.revealed.push(i); boom('ding');
    if (s.phase === 'end') return;
    s.bank += list[i][1]; s.open = false;
    if (s.phase === 'steal') award(1 - s.control);
    else if (s.phase === 'play' && s.revealed.length === list.length) award(s.control);
    else if (s.phase === 'faceoff' && i !== 0 && s.turn !== null) s.turn = 1 - s.turn;
  },
  strike() {
    if (s.phase === 'faceoff') { if (s.turn !== null) s.turn = 1 - s.turn; s.open = false; boom('x1'); }
    else if (s.phase === 'play') {
      s.strikes++; boom('x' + s.strikes);
      if (s.strikes >= 3) s.phase = 'steal';
    } else if (s.phase === 'steal') { award(s.control); boom('x1'); }
    else return false;
  },
  menu() { deal(null, null); s.phase = 'menu'; },
  play({ game, i }) {
    if (!has(game) || game === 'dice') return false;
    const g = juegos[game];
    if (g.tipo === 'reflejos' || g.tipo === 'congelados') { deal(game, null); s.phase = g.tipo; return; }
    deal(game, g.cartas[i] !== undefined ? i : fresca(game)); s.phase = g.tipo;
    if (g.tipo === 'mimica') Object.assign(s, { team: null, hits: 0 });
    if (g.tipo === 'quiz') { openBuzz(); boom(game === 'villancico' ? 'song' : 'open'); }
    if (g.tipo === 'impostor') s.imp = dealImp(s.imp ? s.imp.n : 6);
  },
  quizOk() {
    if (s.phase !== 'quiz' || !s.buzz || s.showAns) return false;
    s.showAns = true; give(s.buzz.team, juegos[s.game].pts);
  },
  quizBad() {
    if (s.phase !== 'quiz' || !s.buzz || s.showAns) return false;
    if (s.locked !== null) { s.showAns = true; s.open = false; } else openBuzz(s.buzz.team);
    boom('x1');
  },
  quizShow() { if (s.phase !== 'quiz') return false; s.showAns = true; s.open = false; boom('ding'); },
  start({ team }) {
    if (s.running) return false;
    if (s.phase === 'reloj') { s.winner = null; runClock(juegos[s.game].secs); }
    else if (s.phase === 'mimica' && isTeam(team)) { Object.assign(s, { team, hits: 0 }); runClock(juegos[s.game].secs); }
    else if (s.phase === 'reflejos') { deal('reflejos', null); s.running = s.trap = true; command(3 + Math.floor(Math.random() * 6)); }
    else if (s.phase === 'congelados') { s.winner = null; s.running = true; dancing(true); }
    else return false;
  },
  stop() { if (!s.running) return false; halt(); boom('fin'); },
  hit() { if (s.phase !== 'mimica' || !s.running) return false; s.hits++; s.score[s.team] += juegos[s.game].pts; nextWord(); boom('ding'); },
  pass() { if (s.phase !== 'mimica' || !s.running) return false; nextWord(); boom('paso'); },
  impN({ d }) {
    if (s.phase !== 'impostor' || s.showAns || ![-1, 1].includes(d)) return false;
    const n = s.imp.n + d;
    if (n < 3 || n > 20 || (d < 0 && s.imp.seen > 0)) return false;
    if (s.imp.seen === 0) s.imp = dealImp(n); else s.imp.n = n;
  },
  impRedo() { if (s.phase !== 'impostor') return false; s.imp = dealImp(s.imp.n); Object.assign(s, { showAns: false, winner: null }); },
  impShow() { if (s.phase !== 'impostor' || s.showAns) return false; s.showAns = true; boom('ding'); },
  point({ team }) {
    if (!['reloj', 'congelados', 'impostor'].includes(s.phase) || s.running || !isTeam(team) || s.winner !== null) return false;
    give(team, juegos[s.game].pts);
  },
  adjust({ team, d }) { if (!isTeam(team) || ![-10, 10].includes(d)) return false; s.score[team] = Math.max(0, s.score[team] + d); },
  lobby() { halt(); s.phase = 'lobby'; s.open = false; },
  final() { halt(); s.phase = 'final'; s.open = false; boom('win'); },
  reset() { halt(); const a = s.armado; s = fresh(s.names); s.armado = a; },
  armar() {   // la ruleta: revuelve a todos los de la sala y los reparte parejo
    if (!['lobby', 'ruleta'].includes(s.phase) || players.size < 2) return false;
    const list = shuffle([...players.values()]), first = Math.random() < 0.5 ? 0 : 1;
    list.forEach((p, i) => { p.team = (first + i) % 2; });
    const step = list.length > 14 ? 900 : 1300, n = (s.ruleta ? s.ruleta.n : 0) + 1;
    halt(); Object.assign(s, { phase: 'ruleta', armado: true, open: false, buzz: null, ruleta: { n, step, orden: list.map(p => ({ pub: p.pub, team: p.team })), done: false } });
    clearTimeout(spin);
    spin = setTimeout(() => { if (s.ruleta && s.ruleta.n === n) { s.ruleta.done = true; push(); } }, 1200 + list.length * step + 700);
  },
  agregar({ name }) {   // alguien sin celular: el conductor lo mete a la sala y también entra a la ruleta
    const nm = String(name || '').trim().slice(0, 16);
    if (!nm) return false;
    players.set('sin' + crypto.randomBytes(6).toString('hex'), { conn: 0, team: s.armado ? smaller() : null, foto: 0, pub: newPub(), sin: true, name: nm });
  },
  quitar({ pub }) {
    const e = [...players].find(([, p]) => p.pub === pub);
    if (!e) return false;
    players.delete(e[0]); fs.rm(fotoPath(pub), () => {});
  },
  vaciar() {
    players.clear(); fs.rm(FOTOS, { recursive: true, force: true }, () => {});
    Object.assign(s, { armado: false, ruleta: null }); if (s.phase === 'ruleta') s.phase = 'lobby';
  },
};

function act(body) {
  const fn = Object.hasOwn(actions, body.type) ? actions[body.type] : null;
  if (body.type === 'undo') { if (!history.length) return; halt(); s = calm(JSON.parse(history.pop())); }
  else {
    if (!fn) return;
    const before = JSON.stringify(s);
    if (fn(body) === false) return;
    history.push(before); if (history.length > 60) history.shift();
  }
  clearTimeout(timer); timer = null; pending = [];
  push();
}

function buzz({ id, t }) {
  const p = players.get(id), now = Date.now();
  if (!p || !isTeam(p.team)) return;
  const at = Math.max(openedAt, Math.min(now, Math.max(now - MAX_LAG_MS, Number(t) || now)));
  if (s.trap) {                      // salida en falso: punto para el otro equipo
    halt(); s.early = { team: p.team, name: p.name, pub: p.pub }; give(1 - p.team, juegos.reflejos.pts); boom('x1');
    return push();
  }
  if (!s.open) {
    if (s.buzz && s.buzz.diff === null && p.team !== s.buzz.team && now - s.buzz.at < 3000) {
      s.buzz.diff = Math.max(1, Math.round(at - s.buzz.at)); push();
    }
    return;
  }
  if (p.team === s.locked) return;
  pending.push({ at, team: p.team, name: p.name, pub: p.pub });
  if (!timer) timer = setTimeout(() => {
    timer = null;
    const list = pending.sort((a, b) => a.at - b.at); pending = [];
    if (!s.open || !list.length) return;
    const w = list[0], other = list.find(x => x.team !== w.team);
    s.open = false; s.turn = w.team;
    s.buzz = { ...w, diff: other ? Math.max(1, Math.round(other.at - w.at)) : null };
    boom('buzz' + w.team);
    if (s.phase === 'reflejos') { s.running = false; give(w.team, juegos.reflejos.pts); }
    push();
  }, WINDOW_MS);
}

// ---------- Vistas: las respuestas ocultas solo viajan al conductor ----------
function view(role, cl) {
  const all = [...players.values()];
  const v = { ...s, fx, on: [0, 1].map(t => all.filter(p => p.team === t && p.conn > 0).map(p => p.name)),
    sala: all.map(p => ({ pub: p.pub, name: p.name, team: p.team, foto: p.foto || 0, on: p.conn > 0, sin: !!p.sin })) };
  if (s.imp) v.imp = { n: s.imp.n, seen: s.imp.seen, k: s.imp.bad.length };
  if (role === 'player') {
    const me = cl && players.get(cl.id);
    if (me) v.you = { pub: me.pub, name: me.name, team: me.team, foto: me.foto || 0 };
    delete v.used; delete v.seen; return v;
  }
  const d = s.qi === null ? null : dice[s.qi];
  v.q = d && d.q;
  v.answers = d && d.a.map(([x, n], i) => role === 'host' || s.revealed.includes(i) ? [x, n] : null);
  const g = s.game && juegos[s.game], c = g && g.cartas && s.card !== null ? g.cartas[s.card] : null;
  if (g) v.info = { nombre: g.nombre, como: g.como, pts: g.pts, secs: g.secs, verbo: g.verbo, antes: g.antes, lema: g.lema };
  v.left = s.running ? Math.max(0, endsAt - Date.now()) : null;
  v.menu = Object.entries(juegos).map(([id, x]) => ({ id, nombre: x.nombre, como: x.como }));
  if (s.phase === 'quiz' && c) { v.rq = c[0]; v.ra = role === 'host' || s.showAns ? c[1] : null; if (s.game === 'villancico') v.song = musica[s.card].slice(1); }
  else if (c && (role === 'host' || !(s.phase === 'mimica' || (s.phase === 'impostor' && !s.showAns)))) v.c = Array.isArray(c) ? c : [c, ''];
  if (role === 'host') { v.canUndo = history.length > 0; v.dice = dice.map(x => x.q); v.deck = g && g.cartas && s.phase !== 'reflejos' ? g.cartas.map(x => s.game === 'villancico' ? x[1] : g.tipo === 'impostor' ? x[1] + ' · ' + x[0] : Array.isArray(x) ? x[0] : x) : null; }
  return v;
}
const send = c => c.res.write(`data: ${JSON.stringify(view(c.role, c))}\n\n`);
function push() {
  for (const c of clients) send(c);
  fs.writeFile(SAVE, JSON.stringify({ key, s, players: [...players].map(([id, p]) => [id, { team: p.team, name: p.name, pub: p.pub, foto: p.foto, sin: p.sin }]) }), () => {});
}
setInterval(() => { for (const c of clients) c.res.write(': ok\n\n'); }, 15000).unref();

// ---------- HTTP ----------
// Con --abrir (lo usan los lanzadores iniciar.command e iniciar.bat) la tele se abre sola en el navegador
const abrir = url => {
  const [cmd, args, opts] = process.platform === 'darwin' ? ['open', [url], {}]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url], { windowsVerbatimArguments: true }]
    : ['xdg-open', [url], {}];
  try { require('child_process').spawn(cmd, args, { stdio: 'ignore', detached: true, ...opts }).on('error', () => {}).unref(); } catch {}
};
const ips = Object.entries(os.networkInterfaces())
  .filter(([n]) => !/docker|veth|br-|vethernet|virtual|vmware|vbox|utun|tun|tailscale|wsl/i.test(n))
  .flatMap(([, a]) => a).filter(a => a.family === 'IPv4' && !a.internal).map(a => a.address)
  .sort((a, b) => b.startsWith('192.168.') - a.startsWith('192.168.'));
const files = { '/': 'boton.html', '/tv': 'tv.html', '/conductor': 'conductor.html', '/qrcode.js': 'qrcode.js', '/base.css': 'base.css', '/lilita.woff2': 'lilita.woff2', '/rubik-latin.woff2': 'rubik-latin.woff2', '/rubik-latin-ext.woff2': 'rubik-latin-ext.woff2' };
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), isHost = u.searchParams.get('k') === key;
  const json = (o, c = 200) => { res.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };

  const fm = req.method === 'GET' && /^\/foto\/([a-f0-9]{8})\.jpg$/.exec(u.pathname);
  if (fm) return fs.readFile(fotoPath(fm[1]), (e, buf) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'max-age=86400' }); res.end(buf);
  });
  if (req.method === 'GET' && files[u.pathname]) {
    const f = files[u.pathname];
    if (['/tv', '/conductor'].includes(u.pathname) && !isHost) { res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Abre el enlace completo que aparece en la terminal.'); }
    res.writeHead(200, { 'content-type': mime[path.extname(f)] + '; charset=utf-8', 'cache-control': 'no-store' });
    if (sea) return res.end(Buffer.from(sea.getAsset(f)));
    return fs.createReadStream(path.join(__dirname, 'public', f)).pipe(res);
  }
  if (u.pathname === '/api/time') return json(Date.now());
  if (u.pathname === '/api/info') return isHost ? json({ ips, port: PORT }) : json({}, 403);
  if (u.pathname === '/api/events') {
    const role = u.searchParams.get('role');
    if (!['tv', 'host', 'player'].includes(role) || (role !== 'player' && !isHost)) return json({}, 403);
    // Celular con equipo que el servidor no conoce: el 409 cierra su conexión y su página se vuelve a unir sola
    if (role === 'player' && !u.searchParams.has('guest') && !players.has(u.searchParams.get('id'))) return json({}, 409);
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
    const c = { res, role, id: u.searchParams.get('id') }, p = role === 'player' ? players.get(c.id) : null;
    clients.add(c);
    if (p) { p.conn++; push(); } else send(c);
    return req.on('close', () => { clients.delete(c); if (p) { p.conn--; push(); } });
  }
  if (req.method === 'POST') {
    let raw = '';
    req.on('data', d => { raw += d; if (raw.length > (u.pathname === '/api/foto' ? 500000 : 4000)) req.destroy(); });
    return req.on('end', () => {
      let b; try { b = JSON.parse(raw); } catch { return json({}, 400); }
      if (!b || typeof b !== 'object') return json({}, 400);
      if (u.pathname === '/api/join') {
        const id = String(b.id || '');
        if (!/^[a-z0-9]{1,40}$/.test(id)) return json({}, 400);
        const old = players.get(id), p = old || { conn: 0, team: null, foto: 0, pub: newPub() };
        if (isTeam(b.team) && p.team === null) p.team = b.team;   // celulares con la página anterior, que elegían equipo
        else if (!old && s.armado) p.team = smaller();           // llegó tarde: al equipo con menos gente
        p.name = String(b.name || '').trim().slice(0, 16) || 'Jugador';
        players.set(id, p); push(); return json({ ok: true });
      }
      if (u.pathname === '/api/foto') {   // llega ya recortada y comprimida desde el celular
        const p = players.get(String(b.id || '')), m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.img || ''));
        if (!p || !m) return json({}, 400);
        const buf = Buffer.from(m[1], 'base64');
        if (buf.length > 300000 || buf[0] !== 0xff || buf[1] !== 0xd8) return json({}, 400);
        fs.mkdirSync(FOTOS, { recursive: true });
        return fs.writeFile(fotoPath(p.pub), buf, e => { if (e) return json({}, 500); p.foto = (p.foto || 0) + 1; push(); json({ ok: true }); });
      }
      if (u.pathname === '/api/peek') {   // la palabra viaja solo al celular que la pide
        if (!players.has(String(b.id || '')) || s.phase !== 'impostor' || !s.imp || s.showAns) return json({ off: true });
        if (s.imp.seen >= s.imp.n) return json({ full: true });
        const slot = s.imp.seen++, [cat, word] = juegos[s.game].cartas[s.card];
        push();
        return json(s.imp.bad.includes(slot) ? { cat, bad: true } : { cat, word });
      }
      if (u.pathname === '/api/buzz') { buzz(b); return json({ ok: true }); }
      if (u.pathname === '/api/act' && isHost) { act(b); return json({ ok: true }); }
      json({}, 403);
    });
  }
  json({}, 404);
});
// El ejecutable abre la tele solo; con node, al pasar --abrir
const abreTele = process.argv.includes('--abrir') || (sea && !process.argv.includes('--no-abrir'));
const tvUrl = () => `http://localhost:${PORT}/tv?k=${key}`;
server.on('listening', () => {
  push();   // guarda la clave desde el arranque: así una segunda ventana reconoce que el juego ya está corriendo
  console.log(`\n  Pantalla (tele o laptop):  ${tvUrl()}`);
  console.log(`  Red detectada:             ${ips.join(', ') || 'ninguna, conéctate al WiFi'}`);
  console.log('  Los QR para conductor y jugadores salen en la pantalla.');
  console.log('  Para apagar el juego: Ctrl+C o cierra esta ventana.\n');
  if (abreTele) abrir(tvUrl());
});
// Puerto ocupado: si es este mismo juego (misma clave), solo se abre la tele; si es otro programa, se prueba el siguiente puerto
const fijo = !!process.env.PORT;
let intentos = 0;
server.on('error', e => {
  if (e.code !== 'EADDRINUSE') { console.error(e); process.exit(1); }
  let listo = false;
  const otro = () => {
    if (listo) return; listo = true;
    if (fijo || ++intentos > 10) {
      console.error(`\n  El puerto ${PORT} está ocupado. Cierra el programa que lo usa, o elige otro: PORT=3001 node server.js\n`);
      process.exit(1);
    }
    console.log(`  El puerto ${PORT} está ocupado; uso el ${PORT + 1}.`);
    PORT++; server.close(); server.listen(PORT, '0.0.0.0');
  };
  http.get(`http://127.0.0.1:${PORT}/api/info?k=${key}`, r => {
    r.resume();
    if (listo) return;
    if (r.statusCode !== 200) return otro();
    listo = true;
    console.log(`\n  El juego ya está abierto en otra ventana: ${tvUrl()}\n`);
    if (abreTele) abrir(tvUrl());
    setTimeout(() => process.exit(0), 500);
  }).on('error', otro).setTimeout(2000, otro);
});
server.listen(PORT, '0.0.0.0');

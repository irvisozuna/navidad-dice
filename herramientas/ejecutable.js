// Arma un ejecutable de "La familia dice: Navidad" que se abre con doble clic y no necesita Node instalado.
//
//   node herramientas/ejecutable.js
//
// Deja el resultado en dist/: "La familia dice" en Mac y Linux, "La familia dice.exe" en Windows.
// Se arma para el sistema en el que lo corres: para Windows, ármalo en una Windows.
// Para armarlo sí hace falta Node 20 o más nuevo, e internet la primera vez (descarga postject con npx).
// Usa la función oficial de Node para ejecutables (Single Executable Applications).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

const raiz = path.join(__dirname, '..'), dist = path.join(raiz, 'dist'), tmp = path.join(dist, 'armado');
const win = process.platform === 'win32', mac = process.platform === 'darwin';
const final = path.join(dist, 'La familia dice' + (win ? '.exe' : ''));
// En Windows npx es un .cmd y necesita shell: ahí las rutas con espacios van entre comillas
const run = (cmd, args) => win
  ? execFileSync(cmd, args.map(a => /[\s"]/.test(a) ? `"${a}"` : a), { stdio: 'inherit', shell: true })
  : execFileSync(cmd, args, { stdio: 'inherit' });

if (parseInt(process.versions.node) < 20) { console.error('Para armar el ejecutable se necesita Node 20 o más nuevo.'); process.exit(1); }
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

// 1) Un solo archivo: el ejecutable solo carga un script, así que el servidor y sus módulos van juntos
const mod = f => `function (module, exports, require) {\n${fs.readFileSync(path.join(raiz, f), 'utf8')}\n}`;
fs.writeFileSync(path.join(tmp, 'main.js'), `'use strict';
const __mods = { './preguntas.js': ${mod('preguntas.js')}, './juegos.js': ${mod('juegos.js')} }, __cache = {};
const __require = n => {
  if (!__mods[n]) return require(n);
  if (!__cache[n]) { const m = { exports: {} }; __cache[n] = m; __mods[n](m, m.exports, __require); }
  return __cache[n].exports;
};
(${mod('server.js')})({ exports: {} }, {}, __require);
`);

// 2) Las páginas, letras y el generador de QR van dentro del ejecutable
const assets = {};
for (const f of fs.readdirSync(path.join(raiz, 'public'))) assets[f] = path.join(raiz, 'public', f);
fs.writeFileSync(path.join(tmp, 'sea.json'), JSON.stringify({
  main: path.join(tmp, 'main.js'), output: path.join(tmp, 'sea.blob'),
  disableExperimentalSEAWarning: true, useCodeCache: false, useSnapshot: false, assets,
}, null, 2));
run(process.execPath, ['--experimental-sea-config', path.join(tmp, 'sea.json')]);

// 3) Una copia de este mismo Node con el juego inyectado (y firmada otra vez en Mac)
const exe = path.join(tmp, 'navidad-dice' + (win ? '.exe' : ''));
fs.copyFileSync(process.execPath, exe);
fs.chmodSync(exe, 0o755);
if (mac) run('codesign', ['--remove-signature', exe]);
run(win ? 'npx.cmd' : 'npx', ['--yes', 'postject@1.0.0-alpha.6', exe, 'NODE_SEA_BLOB', path.join(tmp, 'sea.blob'),
  '--sentinel-fuse', 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2', ...(mac ? ['--macho-segment-name', 'NODE_SEA'] : [])]);
if (mac) run('codesign', ['--sign', '-', exe]);

fs.rmSync(final, { force: true });
fs.renameSync(exe, final);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n  Listo: ${path.relative(raiz, final)} (${Math.round(fs.statSync(final).size / 1048576)} MB)\n`);

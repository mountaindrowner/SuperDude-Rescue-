// keep3d.js <build folder>: takes the old 2D game (Story + Snack Attack) out of a build (v1.0.9, DECISIONS F82).
// It stays in the project: only the download is smaller. What to KEEP is read from the 3D game itself, never from a
// list someone has to remember: the scripts play3d.html names, the pictures its code names (or builds from a prefix
// like 'icon_weapon_' + key), and the music sets it starts. tools/build_itch.sh runs it on its copy.
const fs = require('fs'), path = require('path'), B = process.argv[2];
if (!B || !fs.existsSync(path.join(B, 'play3d.html')) || fs.existsSync(path.join(B, '.git'))) { console.error('keep3d: give me a BUILD folder, never the project'); process.exit(1); }
const at = f => path.join(B, f), rd = f => fs.readFileSync(at(f), 'utf8'), html = rd('play3d.html');
const scripts = (html.match(/'(?:src|src3d|vendor|assets)\/[^']+\.js'/g) || []).map(s => s.slice(1, -1)); if (scripts.length < 50) { console.error('keep3d: only ' + scripts.length + ' scripts found in play3d.html'); process.exit(1); }
scripts.forEach(f => { if (!fs.existsSync(at(f))) { console.error('keep3d: missing ' + f); process.exit(1); } });
const code = html + scripts.filter(f => !/^vendor/.test(f)).map(f => rd(f).replace(/data:image[^'"]+/g, '')).join('\n');
let out = 0; const rm = f => { fs.unlinkSync(at(f)); out++; };
const walk = d => fs.readdirSync(at(d), { withFileTypes: true }).forEach(e => { const f = d + '/' + e.name; if (e.isDirectory()) { walk(f); if (!fs.readdirSync(at(f)).length) fs.rmdirSync(at(f)); } else if (scripts.indexOf(f) < 0 && /\.js$/.test(f)) rm(f); });
walk('src'); walk('vendor');
const pre = new Set(); code.replace(/'([a-z0-9]+(?:_[a-z0-9]+)*_)'\s*\+/g, (m, p) => { pre.add(p); });
fs.readdirSync(at('assets/art')).forEach(n => { const k = n.replace(/\.png$/, ''); if (!/\.png$/.test(n) || !(new RegExp("['\"/]" + k + "['\".?]").test(code) || [...pre].some(p => k.indexOf(p) === 0))) rm('assets/art/' + n); });
const sets = new Set(); code.replace(/startMusic\(([^)]*)\)/g, (m, a) => { (a.match(/'([a-z]+)'/g) || []).forEach(q => sets.add(q.slice(1, -1))); }); sets.delete('story');      // (audio.js's voice lines: the 2D game's)
['city', 'boss', 'results', 'gameover'].forEach(k => { if (!sets.has(k)) { console.error('keep3d: the 3D game no longer starts "' + k + '"?'); process.exit(1); } });
fs.readdirSync(at('assets/music')).forEach(n => { if (!sets.has(n.replace(/(_[a-z])?\.mp3$/, ''))) rm('assets/music/' + n); });
if (fs.existsSync(at('assets/art3d/manifest3d.json'))) rm('assets/art3d/manifest3d.json');
const ver = /PC_BUILD = '([\d.]+)'/.exec(html)[1];
fs.writeFileSync(at('index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>Portion Control - A Super Dude Danny Adventure</title>
<meta name="description" content="Adventure City is full of runaway snacks. Pick your hero, grow your powers and beat the Snack Kings.">
<style>html, body { margin: 0; height: 100%; background: #1b1530; }</style>
<script>window.PC_BUILD = '${ver}'; location.replace('play3d.html' + location.search + location.hash);</script>
</head>
<body><noscript><p style="color:#f7f4ef;font-family:monospace;padding:16px">Portion Control needs JavaScript turned on.</p></noscript></body>
</html>
`);
console.log('  the 2D game stays home: ' + out + ' files out');

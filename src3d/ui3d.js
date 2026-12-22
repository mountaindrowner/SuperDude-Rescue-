// ui3d.js - the MAD SCIENTIST CONSOLE UI kit (v0.99.47). Mark: "pixelify ...
// the menus and intro ... little borders and designs ... like a mad scientist
// science console ... the game should be more prominently called PORTION
// CONTROL ... sound effects for the menus".
//   PC3.UI.text(str, o)   pixel lettering: a hand-made 5 x 7 bitmap font drawn
//                         into a canvas (outline, extrude, a gradient face),
//                         shown at a whole-number scale with crisp pixels
//   PC3.UI.title(el, str) a heading in that lettering (its text kept for readers)
//   PC3.UI.logo(parent)   the PORTION CONTROL logo with its glint and beakers
//   PC3.UI.panel(parent, label)  a console panel: riveted metal frame, LEDs,
//                         a hazard-striped header; returns its body
//   PC3.UI.sfx(name)      a console sound from the bank (sfx3d.js), with a fallback
//   PC3.UI.wire(root)     hover blips on every console key inside root
// The styles live in play3d.html (the ui- classes and the restyled f- / h- ones).
window.PC3 = window.PC3 || {};
(function () {
  var UI = PC3.UI = {};

  // ---- the font: 5 x 7, '#' = ink ----------------------------------------------
  var G = {
    A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.###.#...##....#....#....#...#.###.',
    D: '####.#...##...##...##...##...#####.', E: '######....#....####.#....#....#####', F: '######....#....####.#....#....#....',
    G: '.###.#...##....#.####...##...#.####', H: '#...##...##...#######...##...##...#', I: '#####..#....#....#....#....#..#####',
    J: '..###...#....#....#.#..#.#..#..##..', K: '#...##..#.#.#..##...#.#..#..#.#...#', L: '#....#....#....#....#....#....#####',
    M: '#...###.###.#.##.#.##...##...##...#', N: '#...###..##.#.##..###...##...##...#', O: '.###.#...##...##...##...##...#.###.',
    P: '####.#...##...#####.#....#....#....', Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#',
    S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..', U: '#...##...##...##...##...##...#.###.',
    V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.###.###...#', X: '#...##...#.#.#...#...#.#.#...##...#',
    Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
    '0': '.###.#...##..###.#.###..##...#.###.', '1': '..#...##....#....#....#....#...###.', '2': '.###.#...#....#...#...#...#...#####',
    '3': '####.....#....#.###.....#....#####.', '4': '...#...##..#.#.#..#.#####...#....#.', '5': '######....####.....#....##...#.###.',
    '6': '.###.#....#....####.#...##...#.###.', '7': '#####....#...#...#...#....#....#...', '8': '.###.#...##...#.###.#...##...#.###.',
    '9': '.###.#...##...#.####....#....#.###.',
    '!': '..#....#....#....#....#.........#..', '?': '.###.#...#....#...#...#.........#..', '.': '................................#..',
    ',': '.........................#...#.....', ':': '.......#....#.........#....#.......', "'": '..#....#...#.......................',
    '-': '................###................', '+': '.......#....#..#####..#....#.......', '/': '....#...#....#...#...#....#...#....',
    '&': '.##..#..#.#.#...#...#.#.##..#..##.#', '(': '...#...#...#....#....#.....#.....#.', ')': '.#.....#.....#....#....#...#...#...',
    '%': '##..###.#....#...#...#....#.###..##', '*': '.....#.#.#.###.#####.###.#.#.#.....', '"': '.#.#..#.#..........................',
  };
  var W = 5, Hh = 7;
  function glyph(ch) {
    var g = G[ch];
    if (!g) return null;
    var rows = [], x0 = 5, x1 = -1, i, j;
    for (j = 0; j < Hh; j++) { rows.push(g.substr(j * W, W)); for (i = 0; i < W; i++) if (rows[j][i] === '#') { x0 = Math.min(x0, i); x1 = Math.max(x1, i); } }
    var alnum = /[A-Z0-9]/.test(ch);
    if (alnum || x1 < 0) { x0 = 0; x1 = W - 1; }
    return { rows: rows, x0: x0, w: x1 - x0 + 1 };
  }
  var CACHE = {};
  function cached(ch) { return CACHE[ch] || (CACHE[ch] = glyph(ch)); }
  // the face colours: top to bottom (a gradient across the 7 rows)
  var FACES = {
    gold: ['#fff6c8', '#ffe27a', '#f2c33c', '#f2c33c', '#ffa83b', '#ff8a2a', '#e86a1a'], gold_ext: '#8a3a10',
    cyan: ['#f0fdff', '#a8f0ff', '#35d0ff', '#35d0ff', '#2aa8ef', '#2a7ad0', '#2458b0'], cyan_ext: '#122a6a',
    lime: ['#f6ffd8', '#d4f88a', '#a8e04a', '#a8e04a', '#7fc43a', '#5fa02a', '#3f7a1a'], lime_ext: '#1f4a0a',
    white: ['#ffffff', '#ffffff', '#f7f4ef', '#e8e4f0', '#dcd8ea', '#cfcbe0', '#bdb8d4'], white_ext: '#3a3550',
    pink: ['#fff0f8', '#ffc2dc', '#ff9ecb', '#ff9ecb', '#ff6fb5', '#e04a96', '#b02a70'], pink_ext: '#5a1038',
    red: ['#ffe0e0', '#ffa0a0', '#ff6b6b', '#ff6b6b', '#e84a4a', '#c43a3a', '#9a2a2a'], red_ext: '#4a1010',
    purple: ['#f4e8ff', '#d8b4ff', '#b45ce8', '#b45ce8', '#9a3ad0', '#7a2ab0', '#5a1a90'], purple_ext: '#2a0a4a',
  };
  UI.FACES = FACES;
  function hexRgb(h) { if (h.charAt(0) !== '#') return [255, 255, 255]; return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  // a solid colour turned into a 7-row face (lighter at the top)
  function faceOf(col) {
    if (FACES[col]) return { face: FACES[col], ext: FACES[col + '_ext'] };
    var c = hexRgb(col), face = [], k;
    for (k = 0; k < 7; k++) { var f = 1.35 - k * 0.09; face.push('rgb(' + Math.min(255, c[0] * f | 0) + ',' + Math.min(255, c[1] * f | 0) + ',' + Math.min(255, c[2] * f | 0) + ')'); }
    return { face: face, ext: 'rgb(' + (c[0] * 0.3 | 0) + ',' + (c[1] * 0.3 | 0) + ',' + (c[2] * 0.3 | 0) + ')' };
  }
  // draw text into a canvas at FONT-PIXEL resolution; o = { col, depth, outline, scale, max (css px) }
  // v0.99.76: kept as UI.pixText for signs IN the pixel world (DANNY'S LAB); the screens use UI.text below
  UI.pixText = function (str, o) {
    o = o || {};
    str = String(str).toUpperCase().replace(/<[^>]*>/g, '');
    var gl = [], w = 0, i, j, k;
    for (i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === ' ') { gl.push(null); w += 3; continue; }
      var g = cached(ch);
      if (!g) continue;
      gl.push(g); w += g.w + 1;
    }
    w = Math.max(1, w - 1);
    var depth = o.depth === undefined ? 2 : o.depth, pad = 1, cw = w + pad * 2, ch2 = Hh + pad * 2 + depth;
    var mask = new Uint8Array(cw * ch2), x = pad;                      // 1 face, 2 extrude, 3 outline
    var ii = 0;
    for (i = 0; i < str.length; i++) {
      var c = str.charAt(i);
      if (c === ' ') { x += 3; continue; }
      var g2 = cached(c);
      if (!g2) continue;
      for (j = 0; j < Hh; j++) for (k = 0; k < g2.w; k++) if (g2.rows[j][g2.x0 + k] === '#') mask[(pad + j) * cw + x + k] = 1;
      x += g2.w + 1; ii++;
    }
    for (j = ch2 - 1; j >= 0; j--) for (i = 0; i < cw; i++) {         // the extrude: the face pushed down
      if (mask[j * cw + i]) continue;
      for (k = 1; k <= depth; k++) if (j - k >= 0 && mask[(j - k) * cw + i] === 1) { mask[j * cw + i] = 2; break; }
    }
    if (o.outline !== false) {
      var out = [];
      for (j = 0; j < ch2; j++) for (i = 0; i < cw; i++) {
        if (mask[j * cw + i]) continue;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var X = i + dx, Y = j + dy;
          if (X >= 0 && Y >= 0 && X < cw && Y < ch2 && (mask[Y * cw + X] === 1 || mask[Y * cw + X] === 2)) { out.push(j * cw + i); dx = dy = 2; }
        }
      }
      out.forEach(function (p) { mask[p] = 3; });
    }
    var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch2;
    var g3 = cv.getContext('2d'), F = faceOf(o.col || 'gold'), olc = o.outlineCol || '#0b0d18';
    for (j = 0; j < ch2; j++) for (i = 0; i < cw; i++) {
      var m = mask[j * cw + i];
      if (!m) continue;
      g3.fillStyle = m === 1 ? F.face[Math.max(0, Math.min(6, j - pad))] : m === 2 ? F.ext : olc;
      g3.fillRect(i, j, 1, 1);
    }
    // the size on screen: a whole-number scale (crisp, even pixels)
    var s = o.scale || 3;
    if (o.max) s = Math.max(1, Math.min(s, Math.floor(o.max / cw)));
    cv.style.width = cw * s + 'px'; cv.style.height = ch2 * s + 'px';
    cv.className = 'ui-px';
    cv._s = s;
    return cv;
  };
  // v0.99.76 THE POKEBONK-STYLE UI (Mark: "I wouldn't mind if our UI very closely matched Pokebonk ...
  // icon size and font and look"): real lettering in a heavy ROUNDED font (M PLUS Rounded 1c 900, the
  // same open font family PokéBonk uses), a thick ink outline and a solid drop under it. The size
  // follows the old pixel scale (7 rows a letter), shrunk to fit `max`. Returns a span; `_s` = scale.
  var TXCOL = { gold: 1, cyan: 1, white: 1, lime: 1, red: 1, pink: 1, purple: 1, orange: 1, blue: 1 };
  UI.text = function (str, o) {
    o = o || {};
    var txt = String(str).replace(/<[^>]*>/g, ''), s = document.createElement('span');
    var named = TXCOL[o.col] ? o.col : (o.col && o.col.charAt(0) === '#' ? 'custom' : 'gold');
    s.className = 'ui-tx tx-' + named;
    if (named === 'custom') s.style.setProperty('--fc', o.col);
    s.textContent = txt;
    var px = (o.scale || 3) * 7;
    if (o.max) px = Math.min(px, o.max / Math.max(1, txt.length * 0.66));
    px = Math.max(11, Math.round(px));
    s.style.fontSize = px + 'px';
    s.style.setProperty('--sw', Math.max(1.5, Math.min(5, px * 0.075)).toFixed(1) + 'px');
    s._s = px / 7;
    return s;
  };
  // a heading in the rounded lettering (the words are the element's own text)
  UI.title = function (el, str, o) {
    o = o || {};
    el.innerHTML = '';
    var vw = Math.min(window.innerWidth || 800, 900) / (PC3.uiZ || 1);
    el.appendChild(UI.text(str, { col: o.col || 'gold', scale: o.scale || 4, max: o.max || vw * 0.9 }));
    return el;
  };

  // ---- the PORTION CONTROL logo -------------------------------------------------
  // two lines of chunky lettering, a glint sweeping across, bubbling beakers either side
  var BEAKER = ['....####....', '.....##.....', '.....##.....', '.....##.....', '....#..#....', '...#....#...', '..#gggggg#..', '.#gggggggg#.', '#gggGggggGg#', '#ggggggGggg#', '#gGgggggggg#', '.##########.'];
  function beaker(col, lit) {
    var cv = document.createElement('canvas'); cv.width = 12; cv.height = 12;
    var g = cv.getContext('2d');
    BEAKER.forEach(function (row, j) { for (var i = 0; i < 12; i++) { var c = row.charAt(i); if (c === '.') continue; g.fillStyle = c === '#' ? '#cfe8f0' : c === 'G' ? lit : col; g.fillRect(i, j, 1, 1); } });
    cv.className = 'ui-px ui-beaker';
    return cv;
  }
  // v0.99.77 (Mark: "Return the intro screen back to normal, the way we had it before"): the TITLE keeps
  // the pixel logo of v0.99.47 (two lines in the pixel font, glints, bubbling beakers)
  UI.logo = function (parent, small) {
    var vw = Math.min(window.innerWidth || 800, 1000) / (PC3.uiZ || 1);
    var wrap = document.createElement('div'); wrap.className = 'ui-logo' + (small ? ' small' : '');
    var maxW = small ? Math.min(vw * 0.8, 360) : Math.min(vw * 0.86, 620);
    var vh = (window.innerHeight || 700) / (PC3.uiZ || 1), sH = Math.max(2, Math.floor((vh * (small ? 0.16 : 0.3) - 6) / 24));   // two 12-px lines must fit the height too
    var sW = Math.max(2, Math.floor((Math.min(vw * 0.94, 700) - 30) / (45 + 2 * 12 * 0.6)));   // the lettering plus a beaker either side must fit the width
    var l1 = UI.pixText('PORTION', { col: 'gold', depth: 3, scale: Math.min(10, sH, sW), max: maxW });
    var l2 = UI.pixText('CONTROL', { col: 'cyan', depth: 3, scale: l1._s, max: maxW });
    var row = document.createElement('div'); row.className = 'ui-logorow';
    var b1 = beaker('#7fd04a', '#d8ffa8'), b2 = beaker('#ff6fb5', '#ffd0ea');
    var lines = document.createElement('div'); lines.className = 'ui-loglines';
    lines.appendChild(l1); lines.appendChild(l2);
    // the glint: a bright band masked by the lettering's own shape
    [l1, l2].forEach(function (c, n) {
      var sh = document.createElement('div'); sh.className = 'ui-glint' + (n ? ' g2' : '');
      var url = 'url(' + c.toDataURL() + ')';
      sh.style.webkitMaskImage = url; sh.style.maskImage = url;
      sh.style.width = c.style.width; sh.style.height = c.style.height; sh.style.top = (n ? c.offsetTop : 0) + 'px';
      c._glint = sh;
    });
    row.appendChild(b1); row.appendChild(lines); row.appendChild(b2);
    var bs = Math.max(2, Math.round(l1._s * 0.6));
    [b1, b2].forEach(function (b) { b.style.width = 12 * bs + 'px'; b.style.height = 12 * bs + 'px'; });
    wrap.appendChild(row);
    var sub = document.createElement('div'); sub.className = 'ui-logosub';
    sub.appendChild(UI.pixText('A SUPER DUDE DANNY ADVENTURE', { col: 'white', depth: 1, scale: Math.max(2, Math.round(l1._s / 3)), max: maxW }));
    wrap.appendChild(sub);
    var sr = document.createElement('span'); sr.className = 'ui-sr'; sr.textContent = 'PORTION CONTROL'; wrap.appendChild(sr);
    parent.appendChild(wrap);
    // place the glints once laid out
    [l1, l2].forEach(function (c) { var sh = c._glint; sh.style.left = c.offsetLeft + 'px'; sh.style.top = c.offsetTop + 'px'; lines.appendChild(sh); });
    // bubbles in the beakers
    [b1, b2].forEach(function (b, n) {
      for (var k = 0; k < 3; k++) { var bb = document.createElement('i'); bb.className = 'ui-bub'; bb.style.left = (b.offsetLeft + bs * (4 + k * 2)) + 'px'; bb.style.top = (b.offsetTop + bs * 6) + 'px';
        bb.style.width = bb.style.height = bs + 'px'; bb.style.animationDelay = (k * 0.45 + n * 0.2) + 's'; bb.style.background = n ? '#ffd0ea' : '#d8ffa8'; row.appendChild(bb); }
    });
    return wrap;
  };

  UI.wordmark = function (parent, small) {
    // v0.99.76 THE WORDMARK (PokéBonk's logo treatment, our name + our beakers): two words in the heavy
    // rounded font, a thick navy outline behind the fill, a solid drop, tilted, a glint sweeping across
    var vw = Math.min(window.innerWidth || 800, 1000) / (PC3.uiZ || 1), vh = (window.innerHeight || 700) / (PC3.uiZ || 1);
    var px = Math.round(Math.max(30, Math.min(small ? 46 : 92, vw * (small ? 0.09 : 0.13), vh * (small ? 0.07 : 0.11))));
    var wrap = document.createElement('div'); wrap.className = 'ui-logo' + (small ? ' small' : '');
    var row = document.createElement('div'); row.className = 'ui-logorow';
    var bs = Math.max(2, Math.round(px / 16));
    var b1 = beaker('#7fd04a', '#d8ffa8'), b2 = beaker('#ff6fb5', '#ffd0ea');
    [b1, b2].forEach(function (b) { b.style.width = 12 * bs + 'px'; b.style.height = 12 * bs + 'px'; });
    var word = document.createElement('div'); word.className = 'ui-word'; word.style.fontSize = px + 'px';
    word.innerHTML = '<span class="w1">PORTION</span> <span class="w2">CONTROL</span>';
    row.appendChild(b1); row.appendChild(word); row.appendChild(b2);
    wrap.appendChild(row);
    var sub = document.createElement('div'); sub.className = 'ui-logosub'; sub.textContent = 'A SUPER DUDE DANNY ADVENTURE';
    sub.style.fontSize = Math.max(11, Math.round(px * 0.2)) + 'px';
    wrap.appendChild(sub);
    parent.appendChild(wrap);
    // bubbles in the beakers
    [b1, b2].forEach(function (b, n) {
      for (var k = 0; k < 3; k++) { var bb = document.createElement('i'); bb.className = 'ui-bub'; bb.style.left = (b.offsetLeft + bs * (4 + k * 2)) + 'px'; bb.style.top = (b.offsetTop + bs * 6) + 'px';
        bb.style.width = bb.style.height = bs + 'px'; bb.style.animationDelay = (k * 0.45 + n * 0.2) + 's'; bb.style.background = n ? '#ffd0ea' : '#d8ffa8'; row.appendChild(bb); }
    });
    return wrap;
  };

  // ---- a console panel ------------------------------------------------------------
  UI.panel = function (parent, label, o) {
    o = o || {};
    var p = document.createElement('div'); p.className = 'ui-panel' + (o.cls ? ' ' + o.cls : '');
    var head = document.createElement('div'); head.className = 'ui-head';
    head.innerHTML = '<i class="ui-haz"></i><span class="ui-leds"><b></b><b></b><b></b></span><span class="ui-lbl">' + (label || 'SDL CONSOLE') + '</span><i class="ui-haz r"></i>';
    p.appendChild(head);
    var body = document.createElement('div'); body.className = 'ui-body';
    p.appendChild(body);
    parent.appendChild(p);
    body._panel = p;
    return body;
  };

  // ---- sounds ------------------------------------------------------------------------
  var FALL = { uiHover: 'ui', uiClick: 'cardSelect', uiBack: 'ui', uiOpen: 'ui', uiBuy: 'levelup', uiDeny: 'hurt', uiToggle: 'ui',
    chestShake: 'clank', chestCharge: 'ui', chestOpen: 'chest', rollTick: 'ui', reveal: 'fanfare', revealBig: 'evolve', notify: 'ui', alert: 'ui', chestRiser: 'ui' };
  UI.sfx = function (name, o) {
    try {
      if (PC3.SFX && PC3.SFX.play(name, o || null)) return;
      var f = FALL[name];
      if (f && PC.audio && PC.audio[f]) PC.audio[f]();
    } catch (e) {}
  };
  // hover blips on every console key (mouse only: a tap already clicks)
  var lastHover = null, hoverT = 0;
  UI.wire = function (root) {
    if (!root || root._uiWired) return;
    root._uiWired = true;
    root.addEventListener('pointerover', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var t = e.target && e.target.closest ? e.target.closest('button, .f-stage.on, .h-card') : null;
      if (!t || t === lastHover || t.disabled) return;
      lastHover = t;
      var now = Date.now();
      if (now - hoverT < 45) return;
      hoverT = now;
      UI.sfx('uiHover');
    });
  };
})();

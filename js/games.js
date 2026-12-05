/* Schooly – leerspellen. start(stage, ctx) => stop()   ctx = {p, group, end(score,label)} */

function mathQ(g) {
  const r = Math.random();
  const pm = max => { const plus = Math.random() < .5; let a = rnd(0, max), b = plus ? rnd(0, max - a) : rnd(0, a); return plus ? { q: `${a} + ${b}`, a: a + b } : { q: `${a} − ${b}`, a: a - b }; };
  const tab = (pool, div) => { const a = rnd(1, 10), b = pick(pool); return div && Math.random() < .4 ? { q: `${a * b} : ${b}`, a } : { q: `${a} × ${b}`, a: a * b }; };
  if (g <= 3) return pm(r < .5 ? 10 : 20);
  if (g === 4) return r < .5 ? pm(20) : tab([1, 2, 5, 10]);
  if (g === 5) return r < .6 ? tab([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], true) : pm(100);
  return r < .7 ? tab([2, 3, 4, 5, 6, 7, 8, 9, 11, 12], true) : pm(200);
}
function fitCanvas(cv, w, h) { const d = devicePixelRatio || 1; cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return c; }
function keyListen(fn) { document.addEventListener('keydown', fn); return () => document.removeEventListener('keydown', fn); }
function startScreen(stage, icon, title, text, btn = 'Start!') {
  return new Promise(res => {
    const g = GAMES.find(x => x.name === title);
    stage.innerHTML = `<div class="panel center pop-in game-intro"><div class="intro-art">${Art.owl('happy', 96)}<i class="intro-ic">${g ? Art.game[g.id] : ''}</i></div><h2>${title}</h2><p>${text}</p><div id="gopts"></div><button class="btn primary big" id="gstart">${btn}</button></div>`;
    $('#gstart', stage).onclick = () => { Sound.click(); res(); };
  });
}
const noAcc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

const GAMES = [
  /* ---------------- TAFELRACE ---------------- */
  { id: 'tafelrace', name: 'Tafelrace', icon: '🏎️', color: '#ff7a59', subjects: ['rekenen'], desc: 'Race tegen de klok met de tafels!', coinRate: .8,
    start(stage, ctx) {
      let timer, raf, unkey; const max = ctx.group >= 6 ? 12 : 10;
      stage.innerHTML = `<div class="panel center pop-in game-intro"><div class="intro-art">${Art.owl('happy', 96)}<i class="intro-ic">${Art.game.tafelrace}</i></div><h2>Tafelrace</h2><p>Beantwoord in 60 seconden zoveel mogelijk keersommen. Elke goede som laat je auto harder rijden!</p>
        <h3>Kies je tafel</h3><div class="seg wrap" id="tsel"><button data-t="0" class="on">🔀 Alles door elkaar</button>${Array.from({ length: max }, (_, i) => `<button data-t="${i + 1}">Tafel van ${i + 1}</button>`).join('')}</div>
        <button class="btn primary big" id="tgo">Start de race! 🏁</button></div>`;
      let table = 0;
      $$('#tsel button', stage).forEach(b => b.onclick = () => { table = +b.dataset.t; $$('#tsel button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      $('#tgo', stage).onclick = () => go();
      function go() {
        let score = 0, time = 60, q, input = '', ghost = 0; const target = 30, ghostRate = Math.max(10, ctx.p.gameBest.tafelrace || 12) / 60;
        stage.innerHTML = `<div class="race"><div class="track"><div class="lane"><span class="car" id="car">${Art.game.tafelrace}</span></div><div class="lane"><span class="car ghost" id="ghost">${Art.game.tafelrace}</span></div><span class="finish"></span></div>
          <div class="hud"><span>⏱️ <b id="tt">60</b></span><span>✅ <b id="ts">0</b></span></div>
          <div class="race-q card"><span id="rq"></span> = <span class="race-in" id="ri">?</span></div>
          <div class="keypad big">${['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0', 'ok'].map(k => `<button data-k="${k}" class="${k === 'ok' ? 'ok' : k === 'del' ? 'del' : ''}">${k === 'del' ? '⌫' : k === 'ok' ? '✔' : k}</button>`).join('')}</div></div>`;
        const newQ = () => { const b = table || rnd(1, max), a = rnd(1, 10); q = { q: `${a} × ${b}`, a: a * b }; input = ''; $('#rq', stage).textContent = q.q; $('#ri', stage).textContent = '?'; };
        const press = k => {
          if (k === 'del') input = input.slice(0, -1);
          else if (k === 'ok') { if (!input) return; if (+input === q.a) { score++; Sound.good(); $('#ri', stage).classList.add('ok'); } else { Sound.bad(); $('.race-q', stage).classList.add('shake'); } setTimeout(() => { $('#ri', stage)?.classList.remove('ok'); $('.race-q', stage)?.classList.remove('shake'); }, 300); $('#ts', stage).textContent = score; $('#car', stage).style.left = Math.min(92, score / target * 92) + '%'; newQ(); return; }
          else if (input.length < 4) input += k;
          $('#ri', stage).textContent = input || '?';
          if (input && String(q.a).length === input.length && +input === q.a) press('ok');
        };
        $$('.keypad button', stage).forEach(b => b.onclick = () => press(b.dataset.k));
        unkey = keyListen(e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok'); });
        newQ();
        timer = setInterval(() => { time--; $('#tt', stage).textContent = time; if (time <= 0) { stop(); ctx.end(score, 'sommen goed'); } }, 1000);
        const t0 = performance.now();
        const loop = t => { ghost = (t - t0) / 1000 * ghostRate; const g = $('#ghost', stage); if (g) g.style.left = Math.min(92, ghost / target * 92) + '%'; raf = requestAnimationFrame(loop); };
        raf = requestAnimationFrame(loop);
      }
      function stop() { clearInterval(timer); cancelAnimationFrame(raf); unkey && unkey(); }
      return stop;
    } },

  /* ---------------- BALLONNEN ---------------- */
  { id: 'ballonnen', name: 'Ballonnen knallen', icon: '🎈', color: '#fd79a8', subjects: ['rekenen'], desc: 'Knal de ballon met het goede antwoord!',
    start(stage, ctx) {
      let raf, stopped = false;
      startScreen(stage, '🎈', 'Ballonnen knallen', 'Er vliegen ballonnen omhoog. Tik op de ballon met het goede antwoord voordat hij wegvliegt! Je hebt 3 levens.').then(() => {
        stage.innerHTML = `<div class="hud"><span>❤️ <b id="bl">3</b></span><span class="bq" id="bq"></span><span>⭐ <b id="bs">0</b></span></div><div class="sky" id="sky"></div>`;
        const sky = $('#sky', stage); let lives = 3, score = 0, balloons = [], q, last = performance.now(), speed = 45;
        const colors = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fab1a0', '#fd79a8'];
        function round() {
          balloons.forEach(b => b.el.remove()); balloons = [];
          q = mathQ(ctx.group); $('#bq', stage).textContent = q.q + ' = ?';
          const vals = shuffle([q.a, ...sample(numWrongs(q.a, 5, 0, 8), 3)]), W = sky.clientWidth, H = sky.clientHeight;
          vals.forEach((v, i) => {
            const el = h(`<button class="balloon" style="--bc:${pick(colors)}"><span>${v}</span></button>`);
            const b = { el, v, x: (W / 4) * i + (W / 4 - 70) / 2 + rnd(-8, 8), y: H + rnd(0, 120), sp: speed * (0.85 + Math.random() * .35) };
            el.onpointerdown = e => { e.preventDefault(); hit(b); };
            sky.appendChild(el); balloons.push(b);
          });
        }
        function hit(b) {
          if (b.popped) return; b.popped = true; b.el.classList.add('popped');
          if (b.v === q.a) { score++; speed += 4; Sound.pop(); Sound.good(); $('#bs', stage).textContent = score; setTimeout(round, 350); }
          else { Sound.bad(); lose(); }
        }
        function lose() { lives--; $('#bl', stage).textContent = lives; sky.classList.add('shake'); setTimeout(() => sky.classList.remove('shake'), 400); if (lives <= 0) { stopped = true; cancelAnimationFrame(raf); ctx.end(score, 'ballonnen'); } }
        function loop(t) {
          if (stopped) return;
          const dt = Math.min(.05, (t - last) / 1000); last = t;
          balloons.forEach(b => { if (b.popped) return; b.y -= b.sp * dt; b.el.style.transform = `translate(${b.x}px, ${b.y}px)`; });
          const good = balloons.find(b => b.v === q.a);
          if (good && !good.popped && good.y < -110) { good.popped = true; lose(); if (lives > 0) round(); }
          raf = requestAnimationFrame(loop);
        }
        round(); raf = requestAnimationFrame(loop);
      });
      return () => { stopped = true; cancelAnimationFrame(raf); };
    } },

  /* ---------------- MEMORY ---------------- */
  { id: 'memory', name: 'Memory', icon: '🃏', color: '#6c5ce7', subjects: ['rekenen', 'engels', 'taal'], desc: 'Zoek de paren: som & antwoord of Engels & Nederlands.', coinRate: .5,
    start(stage, ctx) {
      const g = ctx.group, modes = [['sommen', '🔢 Sommen']];
      if (g <= 4) modes.push(['plaatjes', '🖼️ Plaatje & woord']);
      if (g >= 4) modes.push(['engels', '🇬🇧 Engels']);
      if (g >= 6) modes.push(['tegen', '↔️ Tegenstellingen']);
      let mode = modes[0][0], timer;
      startScreen(stage, '🃏', 'Memory', 'Draai steeds twee kaartjes om. Horen ze bij elkaar? Dan heb je een paar! Probeer zo weinig mogelijk beurten te gebruiken.').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg wrap">${modes.map(([k, l], i) => `<button data-m="${k}" class="${i ? '' : 'on'}">${l}</button>`).join('')}</div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      function play() {
        const n = g <= 4 ? 6 : 8; let pairs = [];
        if (mode === 'sommen') { const seen = new Set(); while (pairs.length < n) { const q = mathQ(g); if (!seen.has(q.a)) { seen.add(q.a); pairs.push([q.q, String(q.a)]); } } }
        else if (mode === 'plaatjes') pairs = sample(C.plaatjes, n);
        else if (mode === 'engels') pairs = sample([...C.en.dieren, ...C.en.kleuren, ...(g >= 5 ? C.en.eten : [])], n);
        else pairs = sample(C.tegen, n);
        const cards = shuffle(pairs.flatMap((p, i) => [{ t: p[0], id: i }, { t: p[1], id: i }]));
        let open = [], found = 0, moves = 0, lock = false, secs = 0;
        stage.innerHTML = `<div class="hud"><span>🔄 <b id="mm">0</b> beurten</span><span>✅ <b id="mf">0</b>/${n}</span><span>⏱️ <b id="mt">0</b>s</span></div>
          <div class="mem-grid c${n === 6 ? 3 : 4}">${cards.map((c, i) => `<button class="mem" data-i="${i}"><span class="front">❓</span><span class="back ${c.t.length > 8 ? 'small' : ''}">${esc(c.t)}</span></button>`).join('')}</div>`;
        timer = setInterval(() => { secs++; $('#mt', stage).textContent = secs; }, 1000);
        $$('.mem', stage).forEach(b => b.onclick = () => {
          const i = +b.dataset.i; if (lock || b.classList.contains('flip')) return;
          b.classList.add('flip'); Sound.click(); open.push([i, b]);
          if (mode === 'engels' && /^[a-z ]+$/.test(cards[i].t) && C.en.dieren.concat(C.en.kleuren, C.en.eten).some(x => x[0] === cards[i].t)) Speech.speak(cards[i].t, 'en-GB');
          if (open.length === 2) {
            moves++; $('#mm', stage).textContent = moves;
            const [[a, ba], [c, bc]] = open;
            if (cards[a].id === cards[c].id) { found++; Sound.good(); ba.classList.add('done'); bc.classList.add('done'); open = []; $('#mf', stage).textContent = found;
              if (found === n) { clearInterval(timer); setTimeout(() => ctx.end(Math.max(5, n * 6 - (moves - n) * 2), 'punten'), 600); } }
            else { lock = true; setTimeout(() => { ba.classList.remove('flip'); bc.classList.remove('flip'); open = []; lock = false; }, 900); }
          }
        });
      }
      return () => clearInterval(timer);
    } },

  /* ---------------- WOORDZOEKER ---------------- */
  { id: 'woordzoeker', name: 'Woordzoeker', icon: '🔎', color: '#0984e3', subjects: ['taal', 'spelling', 'engels', 'wereld'], desc: 'Vind alle verstopte woorden in het letterrooster.', coinRate: .6,
    start(stage, ctx) {
      const g = ctx.group, themes = {
        '🐾 Dieren': ['hond', 'kat', 'paard', 'koe', 'geit', 'vos', 'beer', 'uil', 'muis', 'eend', 'leeuw', 'aap', 'slak', 'spin', 'zebra', 'tijger'],
        '🍎 Eten': ['appel', 'peer', 'kaas', 'brood', 'melk', 'soep', 'taart', 'ijs', 'rijst', 'pizza', 'banaan', 'friet'],
        '🏫 School': ['juf', 'meester', 'pen', 'gum', 'boek', 'klas', 'tas', 'les', 'pauze', 'schrift', 'liniaal', 'bord']
      };
      if (g >= 4) themes['🇬🇧 Engels'] = ['red', 'blue', 'green', 'dog', 'cat', 'horse', 'apple', 'bread', 'house', 'school', 'yellow', 'pink'];
      if (g >= 6) themes['🇳🇱 Provincies'] = ['utrecht', 'zeeland', 'limburg', 'drenthe', 'friesland', 'groningen', 'flevoland', 'gelderland', 'overijssel'];
      if (g >= 6) themes['🌍 Landen'] = ['spanje', 'italie', 'polen', 'belgie', 'zweden', 'kenia', 'china', 'japan', 'peru', 'canada', 'egypte'];
      let theme = Object.keys(themes)[0], timer;
      startScreen(stage, '🔎', 'Woordzoeker', 'Zoek de woorden in het rooster. Sleep met je vinger of muis van de eerste tot de laatste letter.').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg wrap">${Object.keys(themes).map((k, i) => `<button data-t="${k}" class="${i ? '' : 'on'}">${k}</button>`).join('')}</div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { theme = b.dataset.t; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      function play() {
        const N = g <= 4 ? 8 : 10, dirs = [[1, 0], [0, 1]]; if (g >= 5) dirs.push([1, 1]); if (g >= 7) dirs.push([-1, 0], [0, -1], [1, -1]);
        const grid = Array.from({ length: N }, () => Array(N).fill('')), words = [];
        for (const w of shuffle(themes[theme].filter(w => w.length <= N))) {
          if (words.length >= (g <= 4 ? 6 : 8)) break;
          for (let t = 0; t < 120; t++) {
            const [dx, dy] = pick(dirs), x0 = rnd(0, N - 1), y0 = rnd(0, N - 1), x1 = x0 + dx * (w.length - 1), y1 = y0 + dy * (w.length - 1);
            if (x1 < 0 || y1 < 0 || x1 >= N || y1 >= N) continue;
            let ok = true; for (let k = 0; k < w.length; k++) { const c = grid[y0 + dy * k][x0 + dx * k]; if (c && c !== w[k]) { ok = false; break; } }
            if (!ok) continue;
            for (let k = 0; k < w.length; k++) grid[y0 + dy * k][x0 + dx * k] = w[k];
            words.push(w); break;
          }
        }
        const abc = 'abcdefghijklmnoprstuvwz';
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x]) grid[y][x] = pick(abc);
        let found = new Set(), secs = 0, sel = null;
        stage.innerHTML = `<div class="hud"><span>${theme}</span><span>✅ <b id="wf">0</b>/${words.length}</span><span>⏱️ <b id="wt">0</b>s</span></div>
          <div class="ws-wrap"><div class="ws-grid" id="wg" style="grid-template-columns:repeat(${N},1fr)">${grid.flatMap((r, y) => r.map((c, x) => `<div class="ws-cell" data-x="${x}" data-y="${y}">${c.toUpperCase()}</div>`)).join('')}</div>
          <ul class="ws-words">${words.map(w => `<li data-w="${w}">${w}</li>`).join('')}</ul></div>`;
        timer = setInterval(() => { secs++; $('#wt', stage).textContent = secs; }, 1000);
        const wg = $('#wg', stage), cell = (x, y) => $(`.ws-cell[data-x="${x}"][data-y="${y}"]`, wg);
        const line = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, len = Math.max(Math.abs(dx), Math.abs(dy)); if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null; const sx = Math.sign(dx), sy = Math.sign(dy); return Array.from({ length: len + 1 }, (_, k) => ({ x: a.x + sx * k, y: a.y + sy * k })); };
        const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains('ws-cell') ? { x: +el.dataset.x, y: +el.dataset.y } : null; };
        const paint = cells => { $$('.ws-cell.sel', wg).forEach(c => c.classList.remove('sel')); (cells || []).forEach(p => cell(p.x, p.y).classList.add('sel')); };
        wg.onpointerdown = e => { const a = at(e); if (!a) return; e.preventDefault(); sel = { a, cells: [a] }; paint(sel.cells); };
        wg.onpointermove = e => { if (!sel) return; const b = at(e); if (!b) return; const l = line(sel.a, b); if (l) { sel.cells = l; paint(l); } };
        const up = () => {
          if (!sel) return; const s = sel.cells.map(p => grid[p.y][p.x]).join(''), r = [...s].reverse().join('');
          const w = words.find(w => !found.has(w) && (w === s || w === r));
          if (w) { found.add(w); Sound.good(); sel.cells.forEach(p => cell(p.x, p.y).classList.add('found')); $(`li[data-w="${w}"]`, stage).classList.add('done'); $('#wf', stage).textContent = found.size;
            if (found.size === words.length) { clearInterval(timer); setTimeout(() => ctx.end(words.length * 5 + Math.max(0, 60 - Math.floor(secs / 3)), 'punten'), 500); } }
          else if (sel.cells.length > 1) Sound.bad();
          paint(null); sel = null;
        };
        wg.onpointerup = up; wg.onpointerleave = up;
      }
      return () => clearInterval(timer);
    } },

  /* ---------------- WOORD RADEN ---------------- */
  { id: 'woordraden', name: 'Woord raden', icon: '🎈', color: '#00b894', subjects: ['spelling', 'taal'], desc: 'Raad het woord letter voor letter voordat alle ballonnen weg zijn.', coinRate: .7,
    start(stage, ctx) {
      const g = ctx.group, cats = {
        'een dier': C.en.dieren.map(x => x[1]).concat(['giraf', 'zebra', 'pinguin', 'krokodil', 'eekhoorn']),
        'iets om te eten': C.en.eten.map(x => x[1]).concat(['pannenkoek', 'spaghetti', 'hagelslag']),
        'een beroep': ['bakker', 'dokter', 'piloot', 'kapper', 'boer', 'juf', 'kok', 'tandarts', 'brandweerman', 'schilder', 'timmerman'],
        'iets op school': C.en.school.map(x => x[1])
      };
      if (g >= 6) cats['een land in Europa'] = C.europa.map(x => noAcc(x[0]).toLowerCase()).filter(w => !w.includes(' '));
      if (g >= 6) cats['een hoofdstad'] = C.europa.map(x => noAcc(x[1]).toLowerCase()).filter(w => !w.includes(' '));
      let round = 0, score = 0, unkey;
      startScreen(stage, '🎈', 'Woord raden', 'Raad het geheime woord door letters te kiezen. Bij elke foute letter vliegt er een ballon weg. Raad 5 woorden!').then(next);
      function next() {
        if (round >= 5) return ctx.end(score, 'punten');
        round++;
        const cat = pick(Object.keys(cats)), word = noAcc(pick(cats[cat].filter(w => /^[a-z]+$/.test(noAcc(w)) && w.length <= (g <= 4 ? 6 : 12)))).toLowerCase();
        let guessed = new Set(), lives = 7;
        const render = () => {
          const shown = [...word].map(c => guessed.has(c) ? c : '_');
          stage.innerHTML = `<div class="hud"><span>Woord ${round}/5</span><span>⭐ <b>${score}</b></span></div>
            <div class="panel center"><p>Hint: het is <b>${cat}</b></p><div class="balloons-left">${Array.from({ length: 7 }, (_, k) => `<span class="bl ${k < lives ? '' : 'flown'}" style="--bc:${['#ff6b6b', '#ffb020', '#ffe066', '#2ecc71', '#4c9aff', '#a259ff', '#ff8fc7'][k]}"></span>`).join('')}</div>
            <div class="secret">${shown.map(c => `<span>${c.toUpperCase()}</span>`).join('')}</div>
            <div class="kb">${'abcdefghijklmnopqrstuvwxyz'.split('').map(c => `<button data-c="${c}" ${guessed.has(c) ? 'disabled' : ''} class="${guessed.has(c) ? (word.includes(c) ? 'hit' : 'miss') : ''}">${c.toUpperCase()}</button>`).join('')}</div></div>`;
          $$('.kb button', stage).forEach(b => b.onclick = () => guess(b.dataset.c));
          if (!shown.includes('_')) { score += lives + 3; Sound.win(); setTimeout(() => { toast(`🎉 Goed! Het woord was <b>${word}</b>`); next(); }, 700); }
          else if (lives <= 0) { Sound.lose(); toast(`Het woord was: <b>${word}</b>`, 3500); setTimeout(() => ctx.end(score, 'punten'), 1200); }
        };
        const guess = c => { if (guessed.has(c) || lives <= 0) return; guessed.add(c); if (word.includes(c)) Sound.good(); else { lives--; Sound.pop(); } render(); };
        unkey && unkey();
        unkey = keyListen(e => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toLowerCase()); });
        render();
      }
      return () => unkey && unkey();
    } },

  /* ---------------- REKENSLANG ---------------- */
  { id: 'slang', name: 'Rekenslang', icon: '🐍', color: '#27ae60', subjects: ['rekenen'], desc: 'Stuur de slang naar het goede antwoord en word steeds langer!',
    start(stage, ctx) {
      let tick, unkey, alive = true;
      startScreen(stage, '🐍', 'Rekenslang', 'Stuur de slang met de pijltjes (of veeg over het scherm) naar het goede antwoord. Pas op: bots niet tegen jezelf! Fout antwoord = 1 leven kwijt.').then(() => {
        const N = 14, size = Math.min(stage.clientWidth - 8, 440), cs = size / N;
        stage.innerHTML = `<div class="hud"><span>❤️ <b id="sl">3</b></span><span class="bq" id="sq"></span><span>⭐ <b id="ss">0</b></span></div>
          <canvas id="cv" class="game-canvas"></canvas>
          <div class="dpad"><button data-d="up">⬆️</button><button data-d="left">⬅️</button><button data-d="down">⬇️</button><button data-d="right">➡️</button></div>`;
        const cv = $('#cv', stage), c = fitCanvas(cv, size, size);
        let snake = [{ x: 4, y: 7 }, { x: 3, y: 7 }, { x: 2, y: 7 }], dir = { x: 1, y: 0 }, nd = dir, grow = 0, lives = 3, score = 0, q, tokens = [], speed = 230;
        const D = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
        const setDir = d => { const v = D[d]; if (v && !(v.x === -dir.x && v.y === -dir.y)) nd = v; };
        const free = () => { for (let t = 0; t < 200; t++) { const p = { x: rnd(0, N - 1), y: rnd(0, N - 1) }; if (!snake.some(s => s.x === p.x && s.y === p.y) && !tokens.some(s => s.x === p.x && s.y === p.y) && Math.abs(p.x - snake[0].x) + Math.abs(p.y - snake[0].y) > 2) return p; } return { x: 0, y: 0 }; };
        const newQ = () => { q = mathQ(ctx.group); $('#sq', stage).textContent = q.q + ' = ?'; tokens = []; [q.a, ...sample(numWrongs(q.a, 4, 0, 6), 2)].forEach(v => tokens.push({ ...free(), v })); };
        const draw = () => {
          c.fillStyle = '#e8f8f0'; c.fillRect(0, 0, size, size);
          for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) { c.fillStyle = '#d4f2e2'; c.fillRect(i * cs, j * cs, cs, cs); }
          tokens.forEach(t => { c.fillStyle = '#fdcb6e'; c.beginPath(); c.arc(t.x * cs + cs / 2, t.y * cs + cs / 2, cs * .48, 0, 7); c.fill(); c.fillStyle = '#2d3436'; c.font = `bold ${String(t.v).length > 2 ? cs * .36 : cs * .5}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t.v, t.x * cs + cs / 2, t.y * cs + cs / 2 + 1); });
          snake.forEach((s, i) => { c.fillStyle = i ? (i % 2 ? '#27ae60' : '#2ecc71') : '#1e8449'; const r = cs * .18; c.beginPath(); c.roundRect ? c.roundRect(s.x * cs + 1, s.y * cs + 1, cs - 2, cs - 2, r) : c.rect(s.x * cs + 1, s.y * cs + 1, cs - 2, cs - 2); c.fill(); });
          const hd = snake[0]; c.fillStyle = '#fff'; c.beginPath(); c.arc(hd.x * cs + cs * .35, hd.y * cs + cs * .38, cs * .12, 0, 7); c.arc(hd.x * cs + cs * .65, hd.y * cs + cs * .38, cs * .12, 0, 7); c.fill();
        };
        const step = () => {
          if (!alive) return;
          dir = nd; const hd = { x: (snake[0].x + dir.x + N) % N, y: (snake[0].y + dir.y + N) % N };
          if (snake.some(s => s.x === hd.x && s.y === hd.y)) { alive = false; Sound.lose(); draw(); return ctx.end(score, 'sommen goed'); }
          snake.unshift(hd);
          const t = tokens.find(t => t.x === hd.x && t.y === hd.y);
          if (t) {
            if (t.v === q.a) { score++; grow += 2; Sound.good(); speed = Math.max(110, speed - 8); $('#ss', stage).textContent = score; newQ(); }
            else { lives--; Sound.bad(); tokens = tokens.filter(x => x !== t); $('#sl', stage).textContent = lives; cv.classList.add('shake'); setTimeout(() => cv.classList.remove('shake'), 400); if (lives <= 0) { alive = false; draw(); return ctx.end(score, 'sommen goed'); } }
          }
          if (grow > 0) grow--; else snake.pop();
          draw(); tick = setTimeout(step, speed);
        };
        unkey = keyListen(e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key]; if (m) { e.preventDefault(); setDir(m); } });
        $$('.dpad button', stage).forEach(b => b.onpointerdown = e => { e.preventDefault(); setDir(b.dataset.d); });
        let sx, sy; cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        cv.addEventListener('touchmove', e => { e.preventDefault(); }, { passive: false });
        cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
        newQ(); draw(); tick = setTimeout(step, 600);
      });
      return () => { alive = false; clearTimeout(tick); unkey && unkey(); };
    } },

  /* ---------------- VANGEN ---------------- */
  { id: 'vangen', name: 'Vangbal', icon: '🧺', color: '#e17055', subjects: ['rekenen', 'spelling', 'engels'], desc: 'Vang alleen wat bij de opdracht past!',
    start(stage, ctx) {
      const g = ctx.group, tab = n => ({ label: `de tafel van ${n}`, gen: () => { const ok = Math.random() < .5; let v = ok ? n * rnd(1, 10) : rnd(1, n * 10); if (!ok) while (v % n === 0) v = rnd(1, n * 10); return { t: v, ok: v % n === 0 }; } });
      const words = (a, b, label) => ({ label, gen: () => { const ok = Math.random() < .5; return { t: pick(ok ? a : b), ok }; } });
      const rules = [];
      if (g <= 4) rules.push({ label: 'even getallen', gen: () => { const v = rnd(1, 20); return { t: v, ok: v % 2 === 0 }; } }, { label: 'getallen groter dan 10', gen: () => { const v = rnd(1, 20); return { t: v, ok: v > 10 }; } });
      if (g >= 4) rules.push(tab(2), tab(5), tab(10));
      if (g >= 5) rules.push(tab(3), tab(4), tab(6), words(C.ei, C.ij, 'woorden met ei'), words(C.au, C.ou, 'woorden met au'));
      if (g >= 6) rules.push(tab(7), tab(8), tab(9), words(C.en.dieren.map(x => x[0]), C.en.kleuren.map(x => x[0]).concat(C.en.eten.map(x => x[0])), 'Engelse dierennamen'), words(C.dehet.filter(x => x[1] === 'het').map(x => x[0]), C.dehet.filter(x => x[1] === 'de').map(x => x[0]), 'het-woorden'));
      if (g >= 8) rules.push({ label: 'priemgetallen', gen: () => { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]; const ok = Math.random() < .5; let v = ok ? pick(P) : rnd(2, 50); if (!ok) while (P.includes(v)) v = rnd(2, 50); return { t: v, ok: P.includes(v) }; } });
      let rule = pick(rules), raf, timer, unkey, alive = true;
      startScreen(stage, '🧺', 'Vangbal', `Beweeg je mandje met je vinger, muis of de pijltjes. Vang alleen <b>${rule.label}</b>! Een verkeerde vangst kost een leven.`).then(() => {
        const W = Math.min(stage.clientWidth - 8, 480), H = 440;
        stage.innerHTML = `<div class="hud"><span>❤️ <b id="vl">3</b></span><span class="bq">Vang: ${rule.label}</span><span>⏱️ <b id="vt">60</b></span><span>⭐ <b id="vs">0</b></span></div><canvas id="cv" class="game-canvas"></canvas>`;
        const cv = $('#cv', stage), c = fitCanvas(cv, W, H);
        let bx = W / 2, items = [], score = 0, lives = 3, time = 60, last = performance.now(), spawn = 0, keys = {}, fx = [];
        cv.onpointermove = e => { const r = cv.getBoundingClientRect(); bx = clamp(e.clientX - r.left, 40, W - 40); };
        cv.onpointerdown = cv.onpointermove; cv.style.touchAction = 'none';
        unkey = keyListen(e => { if (e.key === 'ArrowLeft') bx = Math.max(40, bx - 30); if (e.key === 'ArrowRight') bx = Math.min(W - 40, bx + 30); });
        timer = setInterval(() => { time--; $('#vt', stage).textContent = time; if (time <= 0) finish(); }, 1000);
        const finish = () => { if (!alive) return; alive = false; clearInterval(timer); cancelAnimationFrame(raf); ctx.end(score, 'goed gevangen'); };
        const loop = t => {
          if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; spawn -= dt;
          if (spawn <= 0) { const it = rule.gen(); items.push({ ...it, x: rnd(30, W - 30), y: -30, v: 90 + score * 3 + Math.random() * 40 }); spawn = Math.max(.55, 1.1 - score * .02); }
          c.clearRect(0, 0, W, H); const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#dff9fb'); sky.addColorStop(1, '#c7ecee'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
          c.fillStyle = '#6ab04c'; c.fillRect(0, H - 14, W, 14);
          items.forEach(it => {
            it.y += it.v * dt;
            const txt = String(it.t); c.font = `bold ${txt.length > 6 ? 15 : 20}px sans-serif`; const w = Math.max(44, c.measureText(txt).width + 20);
            c.fillStyle = '#fff'; c.strokeStyle = '#e17055'; c.lineWidth = 3; c.beginPath(); c.roundRect ? c.roundRect(it.x - w / 2, it.y - 20, w, 40, 20) : c.rect(it.x - w / 2, it.y - 20, w, 40); c.fill(); c.stroke();
            c.fillStyle = '#2d3436'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, it.x, it.y + 1);
            if (!it.done && it.y > H - 60 && it.y < H - 25 && Math.abs(it.x - bx) < 55) {
              it.done = true;
              if (it.ok) { score++; Sound.good(); $('#vs', stage).textContent = score; fx.push({ x: it.x, y: it.y, t: '+1', c: '#00b894', life: 1 }); }
              else { lives--; Sound.bad(); $('#vl', stage).textContent = lives; fx.push({ x: it.x, y: it.y, t: '✖', c: '#d63031', life: 1 }); if (lives <= 0) return finish(); }
            }
          });
          items = items.filter(it => !it.done && it.y < H + 30);
          fx.forEach(f => { f.life -= dt; f.y -= 40 * dt; c.globalAlpha = Math.max(0, f.life); c.fillStyle = f.c; c.font = 'bold 26px sans-serif'; c.fillText(f.t, f.x, f.y); c.globalAlpha = 1; }); fx = fx.filter(f => f.life > 0);
          c.font = '58px serif'; c.textAlign = 'center'; c.fillText('🧺', bx, H - 38);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      });
      return () => { alive = false; clearInterval(timer); cancelAnimationFrame(raf); unkey && unkey(); };
    } },

  /* ---------------- ZINNENBOUWER ---------------- */
  { id: 'zinnen', name: 'Zinnenbouwer', icon: '🧱', color: '#4c9aff', subjects: ['taal', 'engels'], desc: 'Zet de woorden in de goede volgorde.',
    start(stage, ctx) {
      const g = ctx.group;
      let list = g <= 4 ? C.zinnen.laag : g <= 6 ? C.zinnen.laag.slice(4).concat(C.zinnen.midden) : C.zinnen.midden.concat(C.zinnen.hoog);
      let lang = 'nl';
      startScreen(stage, '🧱', 'Zinnenbouwer', 'Tik de woorden aan in de goede volgorde om een zin te bouwen. Tik op een woord in je zin om het terug te zetten.').then(play);
      if (g >= 6) { $('#gopts', stage).innerHTML = `<div class="seg"><button data-l="nl" class="on">🇳🇱 Nederlands</button><button data-l="en">🇬🇧 Engels</button></div>`; $$('#gopts button', stage).forEach(b => b.onclick = () => { lang = b.dataset.l; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); }); }
      function play() {
        const rounds = sample(lang === 'en' ? C.zinnen.engels : list, 6); let i = 0, score = 0;
        const next = () => {
          if (i >= rounds.length) return ctx.end(score, 'punten');
          const target = rounds[i].split(' '); let pool = shuffle(target.map((w, k) => ({ w, k }))), built = [], tries = 0;
          while (pool.map(x => x.w).join(' ') === target.join(' ') && target.length > 1) pool = shuffle(pool);
          const render = () => {
            stage.innerHTML = `<div class="hud"><span>Zin ${i + 1}/${rounds.length}</span><span>⭐ <b>${score}</b></span></div>
              <div class="panel"><div class="built" id="zb">${built.map((x, k) => `<button class="chip in" data-k="${k}">${x.w}</button>`).join('') || '<span class="ph">Tik de woorden in de goede volgorde…</span>'}</div>
              <div class="pool">${pool.map((x, k) => `<button class="chip" data-k="${k}">${x.w}</button>`).join('')}</div>
              <div class="row center"><button class="btn primary" id="zc" ${pool.length ? 'disabled' : ''}>Check ✔</button>${lang === 'en' ? '<button class="btn" id="zs">🔊</button>' : ''}</div></div>`;
            $$('.pool .chip', stage).forEach(b => b.onclick = () => { Sound.click(); built.push(pool.splice(+b.dataset.k, 1)[0]); render(); });
            $$('.built .chip', stage).forEach(b => b.onclick = () => { pool.push(built.splice(+b.dataset.k, 1)[0]); render(); });
            const zs = $('#zs', stage); if (zs) zs.onclick = () => Speech.speak(rounds[i], 'en-GB');
            $('#zc', stage).onclick = () => {
              if (built.map(x => x.w).join(' ') === target.join(' ')) { score += tries ? 1 : 3; Sound.good(); $('#zb', stage).classList.add('good'); if (lang === 'en') Speech.speak(rounds[i], 'en-GB'); i++; setTimeout(next, 900); }
              else { tries++; Sound.bad(); $('#zb', stage).classList.add('shake');
                if (tries >= 2) { toast(`De goede zin is: <b>${rounds[i]}</b>`, 3200); i++; setTimeout(next, 2200); }
                else setTimeout(() => { pool = shuffle(target.map((w, k) => ({ w, k }))); built = []; render(); toast('Nog een keer proberen!'); }, 600); }
            };
          };
          render();
        };
        next();
      }
    } },

  /* ---------------- KLOKZETTER ---------------- */
  { id: 'klokzetter', name: 'Klokzetter', icon: '⏰', color: '#a29bfe', subjects: ['rekenen'], desc: 'Zet de wijzers op de goede tijd.',
    start(stage, ctx) {
      const g = ctx.group;
      startScreen(stage, '⏰', 'Klokzetter', 'Zet de klok op de goede tijd. Sleep de grote wijzer rond of gebruik de knoppen. Klaar? Druk op Klaar!').then(play);
      function play() {
        let i = 0, score = 0; const R = 8;
        const next = () => {
          if (i >= R) return ctx.end(score, 'goed');
          const mins = g <= 4 ? [0, 30, 15, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], th = rnd(1, 12), tm = pick(g <= 4 && i < 4 ? [0, 30] : mins);
          const h24 = th === 12 ? (Math.random() < .5 ? 0 : 12) : th + (Math.random() < .5 ? 12 : 0);
          const label = g >= 6 && Math.random() < .6 ? `${h24}:${pad2(tm)}` : timeWords(th, tm);
          let t = rnd(0, 11) * 60; // minuten sinds 12:00
          stage.innerHTML = `<div class="hud"><span>Klok ${i + 1}/${R}</span><span>⭐ <b>${score}</b></span></div>
            <div class="panel center"><p>Zet de klok op:</p><div class="big-eq">${label}</div><div id="ck" class="clock-wrap"></div>
            <div class="row center"><button class="btn" data-a="-60">−1 uur</button><button class="btn" data-a="-5">−5 min</button><button class="btn" data-a="5">+5 min</button><button class="btn" data-a="60">+1 uur</button></div>
            <button class="btn primary big" id="kc">Klaar</button></div>`;
          const draw = () => { $('#ck', stage).innerHTML = clockSVG(Math.floor(t / 60), t % 60, 230, 'kk'); bindDrag(); };
          const bindDrag = () => {
            const svg = $('#kk', stage); let drag = false;
            svg.style.touchAction = 'none';
            svg.onpointerdown = e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); };
            svg.onpointermove = e => { if (drag) move(e); };
            svg.onpointerup = () => { drag = false; };
            const move = e => {
              const r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
              let ang = Math.atan2(x, -y) * 180 / Math.PI; if (ang < 0) ang += 360;
              const m = Math.round(ang / 30) * 5 % 60, pm = t % 60; let hh = Math.floor(t / 60);
              if (pm >= 45 && m <= 15) hh++; else if (pm <= 15 && m >= 45) hh--;
              const nt = ((hh * 60 + m) % 720 + 720) % 720; if (nt !== t) { t = nt; $('.hand-m', svg).setAttribute('transform', `rotate(${m * 6} 100 100)`); $('.hand-h', svg).setAttribute('transform', `rotate(${(Math.floor(t / 60) % 12) * 30 + m * .5} 100 100)`); }
            };
          };
          $$('[data-a]', stage).forEach(b => b.onclick = () => { t = ((t + +b.dataset.a) % 720 + 720) % 720; Sound.click(); draw(); });
          $('#kc', stage).onclick = () => {
            const ok = t === (th % 12) * 60 + tm;
            if (ok) { score++; Sound.good(); toast('✅ Helemaal goed!'); }
            else { Sound.bad(); toast(`❌ Niet goed. Zo had het gemoeten 👉`); t = (th % 12) * 60 + tm; draw(); }
            i++; setTimeout(next, ok ? 700 : 1800);
          };
          draw();
        };
        next();
      }
    } },

  /* ---------------- FLITSQUIZ ---------------- */
  { id: 'flitsquiz', name: 'Flitsquiz', icon: '⚡', color: '#f9a825', subjects: ['rekenen', 'taal', 'spelling', 'engels', 'wereld'], desc: '60 seconden snelle vragen. Maak een combo!', coinRate: .5,
    start(stage, ctx) {
      const g = ctx.group; let sub = 'mix', timer, unkey;
      startScreen(stage, '⚡', 'Flitsquiz', 'Beantwoord zo snel mogelijk meerkeuzevragen. Meerdere goed op een rij? Dan krijg je een combo-bonus!').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg wrap"><button data-s="mix" class="on">🔀 Alles</button>${SUBJECTS.map(s => `<button data-s="${s.id}"><i class="seg-ic">${Art.icons[s.id]}</i> ${s.name}</button>`).join('')}</div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { sub = b.dataset.s; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      function play() {
        const ts = TOPICS.filter(t => (sub === 'mix' || t.s === sub) && g >= t.g[0] && g <= t.g[1] && t.id !== 'dictee' && t.id !== 'en-luisteren' && t.id !== 'lezen');
        let score = 0, combo = 0, time = 60, q, lock = false;
        const getQ = () => { for (let k = 0; k < 30; k++) { const t = pick(ts), x = t.gen(g, rnd(1, 3)); if (x.type === 'mc') return x; } return MC('2 + 2 = ?', 4, [3, 5, 6]); };
        stage.innerHTML = `<div class="hud"><span>⏱️ <b id="ft">60</b></span><span>🔥 combo <b id="fc">0</b></span><span>⭐ <b id="fs">0</b></span></div><div id="fq"></div>`;
        const show = () => {
          q = getQ(); lock = false;
          $('#fq', stage).innerHTML = `<div class="board pop-in"><div class="qtext">${q.q}</div>${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}
            <div class="answers mc ${q.options.length === 2 ? 'two' : ''} ${q.options.some(o => o.length > 22) ? 'long' : ''}">${q.options.map((o, k) => `<button class="opt" data-v="${esc(o)}" style="--oc:${ANS_COL[k % 4]}"><span class="k">${'ABCD'[k]}</span><span class="ot">${renderOpt(o)}</span></button>`).join('')}</div></div>`;
          $$('.opt', stage).forEach(b => b.onclick = () => ans(b));
        };
        const ans = b => {
          if (lock) return; lock = true; const ok = b.dataset.v === q.answer;
          $$('.opt', stage).forEach(x => { if (x.dataset.v === q.answer) x.classList.add('right'); });
          if (ok) { combo++; score += 1 + Math.floor(combo / 3); Sound.good(); } else { combo = 0; b.classList.add('wrong'); Sound.bad(); }
          $('#fs', stage).textContent = score; $('#fc', stage).textContent = combo;
          setTimeout(show, ok ? 450 : 1300);
        };
        unkey = keyListen(e => { if (/^[1-4]$/.test(e.key)) { const b = $$('.opt', stage)[+e.key - 1]; if (b) ans(b); } });
        timer = setInterval(() => { time--; $('#ft', stage).textContent = time; if (time <= 0) { clearInterval(timer); unkey(); lock = true; ctx.end(score, 'punten'); } }, 1000);
        show();
      }
      return () => { clearInterval(timer); unkey && unkey(); };
    } }
];

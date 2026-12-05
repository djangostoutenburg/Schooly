/* Slimzy – leerspellen. start(stage, ctx) => stop()   ctx = {p, group, end(score,label)}
   Elk spel speelt zich af in een getekende wereld (zie js/world.js). */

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
/* titelscherm; opties komen in #gopts */
function startScreen(stage, icon, title, text, btn = 'Spelen!') {
  return new Promise(res => {
    const g = GAMES.find(x => x.name === title) || { id: '', name: title };
    stage.innerHTML = World.intro(g, text, '', btn);
    $('#gstart', stage).onclick = () => { Sound.click(); res(); };
  });
}
const noAcc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const BCOL = ['#ff5a5f', '#4cc9ff', '#7bed6f', '#ffd32a', '#a98bff', '#ff9f43', '#ff6bb5'];
/* een rondje "+1" en sterretjes op de plek van een element */
function fxAt(host, el, text, cls) { if (!host || !el) return; const [x, y] = World.at(host, el); if (cls !== 'bad') World.burst(host, x, y); if (text) World.float(host, x, y - 20, text, cls); }

const GAMES = [
  /* ---------------- TAFELRACE ---------------- */
  { id: 'tafelrace', name: 'Tafelrace', icon: '', color: '#ff7a59', scene: 'road', subjects: ['rekenen'], desc: 'Race tegen Olli met de tafels!', coinRate: .8,
    start(stage, ctx) {
      let timer, raf, unkey, alive = true; const max = ctx.group >= 6 ? 12 : 10;
      stage.innerHTML = World.intro(this, 'Jij racet tegen Olli! Elke goede keersom geeft je auto een turbo. Wie is het eerst bij de finish?',
        `<h3>Kies je tafel</h3><div class="seg wrap" id="tsel"><button data-t="0" class="on">Alles door elkaar</button>${Array.from({ length: max }, (_, i) => `<button data-t="${i + 1}">Tafel van ${i + 1}</button>`).join('')}</div>`, 'Start de race!');
      let table = 0;
      $$('#tsel button', stage).forEach(b => b.onclick = () => { table = +b.dataset.t; $$('#tsel button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      $('#gstart', stage).onclick = () => { Sound.click(); go(); };
      function go() {
        let score = 0, time = 60, q, input = '', boost = 0, rate = -1; const target = 30, ghostRate = Math.max(10, ctx.p.gameBest.tafelrace || 12) / 60;
        stage.innerHTML = `<div class="gw gw-race" id="rw">${World.scene('road', { moving: true, ground: 96 })}
            <div class="r-road"><i></i></div><div class="r-finish">${World.IC.flag}</div>
            <div class="ghud">${World.pill(World.IC.clock, 'tt', 60, 'time')}${World.pill(World.IC.check, 'ts', 0)}</div>
            <div class="r-car mine" id="car">${World.kidCar(ctx.p.look)}</div><div class="r-car rival" id="ghost">${World.owlCar()}</div></div>
          <div class="dashb"><div class="race-q"><span id="rq"></span> = <span class="race-in" id="ri">?</span></div>
          <div class="keypad big arcade">${['7', '8', '9', '4', '5', '6', '1', '2', '3', 'del', '0', 'ok'].map(k => `<button data-k="${k}" class="${k === 'ok' ? 'ok' : k === 'del' ? 'del' : ''}">${k === 'del' ? '⌫' : k === 'ok' ? Ico.vink : k}</button>`).join('')}</div></div>`;
        const rw = $('#rw', stage), car = $('#car', stage), ghost = $('#ghost', stage);
        const place = (el, v) => { const p = Math.min(1, v / target) * 82; el.style.left = p + '%'; };
        const newQ = () => { const b = table || rnd(1, max), a = rnd(1, 10); q = { q: `${a} × ${b}`, a: a * b }; input = ''; $('#rq', stage).textContent = q.q; $('#ri', stage).textContent = '?'; };
        const press = k => {
          if (!alive) return;
          if (k === 'del') input = input.slice(0, -1);
          else if (k === 'ok') {
            if (!input) return;
            if (+input === q.a) { score++; boost = 1.6; Sound.good(); $('#ri', stage).classList.add('ok'); car.classList.remove('turbo'); void car.offsetWidth; car.classList.add('turbo'); setTimeout(() => fxAt(rw, car, '+1'), 60); }
            else { Sound.bad(); $('.race-q', stage).classList.add('shake'); car.classList.remove('spin'); void car.offsetWidth; car.classList.add('spin'); }
            setTimeout(() => { $('#ri', stage)?.classList.remove('ok'); $('.race-q', stage)?.classList.remove('shake'); }, 300);
            $('#ts', stage).textContent = score; World.bump($('#ts', stage)); place(car, score); newQ(); return;
          }
          else if (input.length < 4) { input += k; Sound.click(); }
          $('#ri', stage).textContent = input || '?';
          if (input && String(q.a).length === input.length && +input === q.a) press('ok');
        };
        $$('.keypad button', stage).forEach(b => b.onpointerdown = e => { e.preventDefault(); press(b.dataset.k); });
        unkey = keyListen(e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok'); });
        newQ(); place(car, 0); place(ghost, 0);
        World.countdown(rw).then(() => {
          if (!alive) return;
          timer = setInterval(() => { time--; $('#tt', stage).textContent = time; $('#tt', stage).closest('.gpill').classList.toggle('warn', time <= 10); if (time <= 0) { stop(); ctx.end(score, 'sommen goed'); } }, 1000);
          let t0 = performance.now(), last = t0;
          const loop = t => {
            if (!alive) return; const dt = (t - last) / 1000; last = t;
            boost = Math.max(0, boost - dt * .8);
            const r = Math.round((.6 + boost) * 10) / 10; if (r !== rate) { rate = r; World.speed(rw, r); }
            place(ghost, (t - t0) / 1000 * ghostRate);
            raf = requestAnimationFrame(loop);
          };
          raf = requestAnimationFrame(loop);
        });
      }
      function stop() { alive = false; clearInterval(timer); cancelAnimationFrame(raf); unkey && unkey(); }
      return stop;
    } },

  /* ---------------- BALLONNEN ---------------- */
  { id: 'ballonnen', name: 'Ballonnen knallen', icon: '', color: '#fd79a8', scene: 'sky', subjects: ['rekenen'], desc: 'Knal de ballon met het goede antwoord!',
    start(stage, ctx) {
      let raf, stopped = false;
      startScreen(stage, '', 'Ballonnen knallen', 'Er vliegen ballonnen omhoog boven het dorp. Knal de ballon met het goede antwoord voordat hij wegvliegt! Je hebt 3 hartjes.').then(() => {
        stage.innerHTML = `<div class="gw gw-balloons" id="sky">${World.scene('sky')}<div class="b-field" id="bf"></div>
          <div class="ghud">${World.hearts('bl')}${World.pill(World.IC.star, 'bs', 0)}</div><div class="gsign" id="bq"></div>${World.owl('happy', 66, 'br')}</div>`;
        const sky = $('#sky', stage), bf = $('#bf', stage); let lives = 3, score = 0, balloons = [], q, last = performance.now(), speed = 45;
        function round() {
          balloons.forEach(b => b.el.remove()); balloons = [];
          q = mathQ(ctx.group); $('#bq', stage).textContent = q.q + ' = ?';
          const vals = shuffle([q.a, ...sample(numWrongs(q.a, 5, 0, 8), 3)]), W = bf.clientWidth, H = bf.clientHeight, cols = shuffle(BCOL.slice());
          vals.forEach((v, i) => {
            const el = h(`<button class="balloon2" aria-label="${v}"><span class="sway" style="animation-delay:-${(Math.random() * 2).toFixed(2)}s">${World.balloon(cols[i], v)}</span></button>`);
            const b = { el, v, x: (W / 4) * i + (W / 4 - 76) / 2 + rnd(-6, 6), y: H + rnd(0, 120), sp: speed * (0.85 + Math.random() * .35), c: cols[i] };
            el.onpointerdown = e => { e.preventDefault(); hit(b); };
            bf.appendChild(el); balloons.push(b);
          });
        }
        function hit(b) {
          if (b.popped || stopped) return; b.popped = true;
          const [x, y] = World.at(sky, b.el.querySelector('svg')); b.el.classList.add('popped');
          World.burst(sky, x, y - 20, { colors: [b.c, b.c, '#fff', '#ffd32a'], n: 16 }); Sound.pop();
          if (b.v === q.a) { score++; speed += 4; Sound.good(); World.float(sky, x, y - 40, '+1'); $('#bs', stage).textContent = score; World.bump($('#bs', stage)); World.say(sky, 'good'); setTimeout(round, 450); }
          else { Sound.bad(); World.float(sky, x, y - 40, '×', 'bad'); World.say(sky, 'bad'); lose(); }
        }
        function lose() { lives--; World.setHearts($('#bl', stage), lives); World.shake(sky); if (lives <= 0) { stopped = true; cancelAnimationFrame(raf); setTimeout(() => ctx.end(score, 'ballonnen'), 500); } }
        function loop(t) {
          if (stopped) return;
          const dt = Math.min(.05, (t - last) / 1000); last = t;
          balloons.forEach(b => { if (b.popped) return; b.y -= b.sp * dt; b.el.style.transform = `translate(${b.x}px, ${b.y}px)`; });
          const good = balloons.find(b => b.v === q.a);
          if (good && !good.popped && good.y < -140) { good.popped = true; World.say(sky, 'bad', 'Weggevlogen!'); lose(); if (lives > 0) round(); }
          raf = requestAnimationFrame(loop);
        }
        round(); raf = requestAnimationFrame(loop);
      });
      return () => { stopped = true; cancelAnimationFrame(raf); };
    } },

  /* ---------------- MEMORY ---------------- */
  { id: 'memory', name: 'Memory', icon: '', color: '#6c5ce7', scene: 'park', subjects: ['rekenen', 'engels', 'taal'], desc: 'Zoek de paren: som & antwoord of Engels & Nederlands.', coinRate: .5,
    start(stage, ctx) {
      const g = ctx.group, modes = [['sommen', 'Sommen']];
      if (g <= 4) modes.push(['plaatjes', 'Plaatje & woord']);
      if (g >= 4) modes.push(['engels', 'Engels']);
      if (g >= 6) modes.push(['tegen', 'Tegenstellingen']);
      let mode = modes[0][0], timer;
      startScreen(stage, '', 'Memory', 'Draai steeds twee kaarten om. Horen ze bij elkaar? Dan heb je een paar! Lukt het met zo weinig mogelijk beurten?').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg wrap">${modes.map(([k, l], i) => `<button data-m="${k}" class="${i ? '' : 'on'}">${l}</button>`).join('')}</div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      function play() {
        const n = g <= 4 ? 6 : 8; let pairs = [];
        if (mode === 'sommen') { const seen = new Set(); while (pairs.length < n) { const q = mathQ(g); if (!seen.has(q.a)) { seen.add(q.a); pairs.push([q.q, String(q.a)]); } } }
        else if (mode === 'plaatjes') pairs = sample(C.plaatjes, n).map(([, w]) => ['@' + w, w]);
        else if (mode === 'engels') pairs = sample([...C.en.dieren, ...C.en.kleuren, ...(g >= 5 ? C.en.eten : [])], n);
        else pairs = sample(C.tegen, n);
        const cards = shuffle(pairs.flatMap((p, i) => [{ t: p[0], id: i }, { t: p[1], id: i }]));
        let open = [], found = 0, moves = 0, lock = false, secs = 0;
        stage.innerHTML = `<div class="gw gw-mem" id="mw">${World.scene('table')}
          <div class="ghud">${World.pill(World.IC.turn, 'mm', 0)}${World.pill(World.IC.check, 'mf', '0/' + n)}${World.pill(World.IC.clock, 'mt', 0)}</div>
          <div class="mem-grid c${n === 6 ? 3 : 4}">${cards.map((c, i) => `<button class="mem" data-i="${i}" style="--d:${i * 40}ms"><span class="front">${World.cardBack()}</span><span class="back ${c.t[0] === '@' ? 'pic' : c.t.length > 8 ? 'small' : ''}"><em>${c.t[0] === '@' ? Pic(c.t.slice(1)) : esc(c.t)}</em></span></button>`).join('')}</div>
          ${World.owl('happy', 60, 'br')}</div>`;
        const mw = $('#mw', stage);
        timer = setInterval(() => { secs++; $('#mt', stage).textContent = secs; }, 1000);
        $$('.mem', stage).forEach(b => b.onclick = () => {
          const i = +b.dataset.i; if (lock || b.classList.contains('flip')) return;
          b.classList.add('flip'); Sound.click(); open.push([i, b]);
          if (mode === 'engels' && /^[a-z ]+$/.test(cards[i].t) && C.en.dieren.concat(C.en.kleuren, C.en.eten).some(x => x[0] === cards[i].t)) Speech.speak(cards[i].t, 'en-GB');
          if (open.length === 2) {
            moves++; $('#mm', stage).textContent = moves;
            const [[a, ba], [c, bc]] = open;
            if (cards[a].id === cards[c].id) {
              found++; Sound.good(); open = []; $('#mf', stage).textContent = found + '/' + n; World.bump($('#mf', stage));
              setTimeout(() => { ba.classList.add('done'); bc.classList.add('done'); fxAt(mw, ba); fxAt(mw, bc, '+1'); World.say(mw, 'good'); }, 380);
              if (found === n) { clearInterval(timer); setTimeout(() => ctx.end(Math.max(5, n * 6 - (moves - n) * 2), 'punten'), 900); }
            }
            else { lock = true; Sound.bad(); setTimeout(() => { ba.classList.add('nope'); bc.classList.add('nope'); World.say(mw, 'bad'); }, 420); setTimeout(() => { ba.classList.remove('flip', 'nope'); bc.classList.remove('flip', 'nope'); open = []; lock = false; }, 1100); }
          }
        });
      }
      return () => clearInterval(timer);
    } },

  /* ---------------- WOORDZOEKER ---------------- */
  { id: 'woordzoeker', name: 'Woordzoeker', icon: '', color: '#0984e3', scene: 'park', subjects: ['taal', 'spelling', 'engels', 'wereld'], desc: 'Vind alle verstopte woorden in het letterrooster.', coinRate: .6,
    start(stage, ctx) {
      const g = ctx.group, themes = {
        'Dieren': ['hond', 'kat', 'paard', 'koe', 'geit', 'vos', 'beer', 'uil', 'muis', 'eend', 'leeuw', 'aap', 'slak', 'spin', 'zebra', 'tijger'],
        'Eten': ['appel', 'peer', 'kaas', 'brood', 'melk', 'soep', 'taart', 'ijs', 'rijst', 'pizza', 'banaan', 'friet'],
        'School': ['juf', 'meester', 'pen', 'gum', 'boek', 'klas', 'tas', 'les', 'pauze', 'schrift', 'liniaal', 'bord']
      };
      if (g >= 4) themes['Engels'] = ['red', 'blue', 'green', 'dog', 'cat', 'horse', 'apple', 'bread', 'house', 'school', 'yellow', 'pink'];
      if (g >= 6) themes['Provincies'] = ['utrecht', 'zeeland', 'limburg', 'drenthe', 'friesland', 'groningen', 'flevoland', 'gelderland', 'overijssel'];
      if (g >= 6) themes['Landen'] = ['spanje', 'italie', 'polen', 'belgie', 'zweden', 'kenia', 'china', 'japan', 'peru', 'canada', 'egypte'];
      let theme = Object.keys(themes)[0], timer;
      startScreen(stage, '', 'Woordzoeker', 'Zoek de verstopte woorden tussen de letterblokjes. Sleep met je vinger of muis van de eerste tot de laatste letter.').then(play);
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
        const WC = ['#ff6b9a', '#4cc9ff', '#7bed6f', '#ffb020', '#a98bff', '#ff7a59', '#2ee6c5', '#ffd32a'];
        stage.innerHTML = `<div class="gw gw-ws" id="ww">${World.scene('park')}
          <div class="ghud">${World.pill(World.IC.check, 'wf', '0/' + words.length)}${World.pill(World.IC.clock, 'wt', 0)}</div>
          <div class="ws-wrap"><div class="ws-board"><div class="ws-grid" id="wg" style="grid-template-columns:repeat(${N},1fr)">${grid.flatMap((r, y) => r.map((c, x) => `<div class="ws-cell" data-x="${x}" data-y="${y}">${c.toUpperCase()}</div>`)).join('')}</div></div>
          <ul class="ws-words"><li class="ws-th">${theme}</li>${words.map((w, k) => `<li data-w="${w}" style="--wc:${WC[k % WC.length]}">${w}</li>`).join('')}</ul></div></div>`;
        const ww = $('#ww', stage);
        timer = setInterval(() => { secs++; $('#wt', stage).textContent = secs; }, 1000);
        const wg = $('#wg', stage), cell = (x, y) => $(`.ws-cell[data-x="${x}"][data-y="${y}"]`, wg);
        const line = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, len = Math.max(Math.abs(dx), Math.abs(dy)); if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null; const sx = Math.sign(dx), sy = Math.sign(dy); return Array.from({ length: len + 1 }, (_, k) => ({ x: a.x + sx * k, y: a.y + sy * k })); };
        const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains('ws-cell') ? { x: +el.dataset.x, y: +el.dataset.y } : null; };
        const paint = cells => { $$('.ws-cell.sel', wg).forEach(c => c.classList.remove('sel')); (cells || []).forEach(p => cell(p.x, p.y).classList.add('sel')); };
        wg.onpointerdown = e => { const a = at(e); if (!a) return; e.preventDefault(); sel = { a, cells: [a] }; paint(sel.cells); Sound.click(); };
        wg.onpointermove = e => { if (!sel) return; const b = at(e); if (!b) return; const l = line(sel.a, b); if (l) { sel.cells = l; paint(l); } };
        const up = () => {
          if (!sel) return; const s = sel.cells.map(p => grid[p.y][p.x]).join(''), r = [...s].reverse().join('');
          const w = words.find(w => !found.has(w) && (w === s || w === r));
          if (w) {
            found.add(w); Sound.good(); const col = WC[words.indexOf(w) % WC.length];
            sel.cells.forEach((p, k) => { const el = cell(p.x, p.y); el.style.setProperty('--fc', col); el.style.animationDelay = k * 50 + 'ms'; el.classList.add('found'); });
            const li = $(`li[data-w="${w}"]`, stage); li.classList.add('done'); $('#wf', stage).textContent = found.size + '/' + words.length; World.bump($('#wf', stage));
            fxAt(ww, cell(sel.cells[sel.cells.length >> 1].x, sel.cells[sel.cells.length >> 1].y), '+1');
            if (found.size === words.length) { clearInterval(timer); setTimeout(() => ctx.end(words.length * 5 + Math.max(0, 60 - Math.floor(secs / 3)), 'punten'), 700); }
          }
          else if (sel.cells.length > 1) { Sound.bad(); World.shake(wg); }
          paint(null); sel = null;
        };
        wg.onpointerup = up; wg.onpointerleave = up;
      }
      return () => clearInterval(timer);
    } },

  /* ---------------- WOORD RADEN ---------------- */
  { id: 'woordraden', name: 'Woord raden', icon: '', color: '#00b894', scene: 'sky', subjects: ['spelling', 'taal'], desc: 'Houd je luchtballon in de lucht: raad het woord letter voor letter.', coinRate: .7,
    start(stage, ctx) {
      const g = ctx.group, cats = {
        'een dier': C.en.dieren.map(x => x[1]).concat(['giraf', 'zebra', 'pinguin', 'krokodil', 'eekhoorn']),
        'iets om te eten': C.en.eten.map(x => x[1]).concat(['pannenkoek', 'spaghetti', 'hagelslag']),
        'een beroep': ['bakker', 'dokter', 'piloot', 'kapper', 'boer', 'juf', 'kok', 'tandarts', 'brandweerman', 'schilder', 'timmerman'],
        'iets op school': C.en.school.map(x => x[1])
      };
      if (g >= 6) cats['een land in Europa'] = C.europa.map(x => noAcc(x[0]).toLowerCase()).filter(w => !w.includes(' '));
      if (g >= 6) cats['een hoofdstad'] = C.europa.map(x => noAcc(x[1]).toLowerCase()).filter(w => !w.includes(' '));
      let round = 0, score = 0, unkey, alive = true;
      startScreen(stage, '', 'Woord raden', 'Jij vliegt in een luchtballon! Raad het geheime woord door letters te kiezen. Bij elke foute letter knapt er een ballon en zak je een stukje. Raad 5 woorden!').then(next);
      /* de luchtballon: 7 ballonnen aan een mandje met jouw figuur erin */
      const B = [[150, 52], [104, 72], [196, 72], [80, 118], [220, 118], [124, 112], [176, 112]];
      const craft = () => `<svg viewBox="0 0 300 262" class="wr-svg" aria-hidden="true">
        ${B.map(([x, y], k) => `<path class="hs hs${k}" d="M${x} ${y + 30} Q ${(x + 150) / 2} ${(y + 200) / 2 + 10} ${150 + (x - 150) * .22} 196" stroke="#6b6a85" stroke-width="2" fill="none"/>`).join('')}
        ${B.map(([x, y], k) => `<g class="hb hb${k}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y - 32} C ${x + 20} ${y - 32} ${x + 29} ${y - 16} ${x + 29} ${y} C ${x + 29} ${y + 18} ${x + 14} ${y + 29} ${x} ${y + 32} C ${x - 14} ${y + 29} ${x - 29} ${y + 18} ${x - 29} ${y} C ${x - 29} ${y - 16} ${x - 20} ${y - 32} ${x} ${y - 32}Z" fill="${BCOL[k]}" stroke="${World.O}" stroke-width="2.6"/><ellipse cx="${x - 11}" cy="${y - 13}" rx="5" ry="9" fill="#fff" opacity=".6" transform="rotate(24 ${x - 11} ${y - 13})"/></g>`).join('')}
        ${Art.kid(ctx.p.look, 70).replace(/^<svg/, '<svg x="115" y="130"')}
        <g stroke="${World.O}" stroke-width="2.6" stroke-linejoin="round"><path d="M104 196 H196 L186 252 H114Z" fill="#d08a45"/><path d="M110 214 H190 M112 232 H188" stroke="#a8652a" stroke-width="2.4"/><path d="M130 196 L128 252 M150 196 V252 M170 196 L172 252" stroke="#a8652a" stroke-width="2.4"/><rect x="98" y="190" width="104" height="12" rx="6" fill="#e9a45c"/></g></svg>`;
      function next() {
        if (!alive) return;
        if (round >= 5) return ctx.end(score, 'punten');
        round++;
        const cat = pick(Object.keys(cats)), word = noAcc(pick(cats[cat].filter(w => /^[a-z]+$/.test(noAcc(w)) && w.length <= (g <= 4 ? 6 : 12)))).toLowerCase();
        let guessed = new Set(), lives = 7, over = false;
        stage.innerHTML = `<div class="gw gw-wr" id="wr">${World.scene('sky')}
            <div class="ghud">${World.pill(World.IC.flag, '', round + '/5')}${World.pill(World.IC.star, 'wsc', score)}</div>
            <div class="wr-craft" id="craft">${craft()}</div><div class="gsign wr-hint" id="hint">Het is ${cat}</div></div>
          <div class="secret tiles" id="sec"></div>
          <div class="kb wood" id="kb">${'abcdefghijklmnopqrstuvwxyz'.split('').map(c => `<button data-c="${c}">${c.toUpperCase()}</button>`).join('')}</div>`;
        const wr = $('#wr', stage), cr = $('#craft', stage);
        const show = () => { $('#sec', stage).innerHTML = [...word].map(c => `<span class="${guessed.has(c) ? 'on' : ''}">${guessed.has(c) ? c.toUpperCase() : ''}</span>`).join(''); };
        const sink = () => { cr.style.setProperty('--sink', ((7 - lives) * 9) + 'px'); };
        $$('#kb button', stage).forEach(b => b.onclick = () => guess(b.dataset.c));
        const guess = c => {
          if (guessed.has(c) || over) return; guessed.add(c);
          const b = $(`#kb [data-c="${c}"]`, stage); b.disabled = true;
          if (word.includes(c)) { Sound.good(); b.classList.add('hit'); show(); $$('#sec span', stage).forEach((s, k) => { if (word[k] === c) { s.classList.add('pop'); fxAt(wr, $('#hint', stage)); } }); }
          else {
            lives--; Sound.pop(); b.classList.add('miss');
            const k = 6 - lives; $(`.hb${k}`, cr).classList.add('gone'); $(`.hs${k}`, cr).classList.add('gone'); sink(); World.shake(cr);
          }
          if ([...word].every(x => guessed.has(x))) {
            over = true; score += lives + 3; $('#wsc', stage).textContent = score; World.bump($('#wsc', stage)); Sound.win();
            $('#hint', stage).innerHTML = `Goed! Het woord was <b>${word}</b>`; cr.classList.add('up'); fxAt(wr, cr, '+' + (lives + 3));
            setTimeout(next, 1700);
          }
          else if (lives <= 0) {
            over = true; Sound.lose(); cr.classList.add('land'); $('#hint', stage).innerHTML = `Het woord was <b>${word}</b>`;
            guessed = new Set(word); show(); $$('#sec span', stage).forEach(s => s.classList.add('reveal'));
            setTimeout(() => ctx.end(score, 'punten'), 2200);
          }
        };
        unkey && unkey();
        unkey = keyListen(e => { if (/^[a-z]$/i.test(e.key)) guess(e.key.toLowerCase()); });
        show(); sink();
      }
      return () => { alive = false; unkey && unkey(); };
    } },

  /* ---------------- REKENSLANG ---------------- */
  { id: 'slang', name: 'Rekenslang', icon: '', color: '#27ae60', scene: 'garden', subjects: ['rekenen'], desc: 'Stuur de slang naar de appel met het goede antwoord!',
    start(stage, ctx) {
      let tick, raf, unkey, alive = true;
      startScreen(stage, '', 'Rekenslang', 'Stuur de slang door de moestuin met de pijltjes (of veeg over het scherm) naar de appel met het goede antwoord. Pas op: bots niet tegen jezelf! Fout antwoord = 1 hartje kwijt.').then(() => {
        const N = 12, size = Math.max(240, Math.min(stage.clientWidth - 64, 430, innerHeight - 480)), cs = size / N;
        stage.innerHTML = `<div class="gw gw-snake" id="sw">${World.scene('garden')}
            <div class="ghud">${World.hearts('sl')}${World.pill(World.IC.star, 'ss', 0)}</div><div class="gsign" id="sq"></div>
            <div class="sn-field"><canvas id="cv"></canvas></div>${World.owl('happy', 58, 'br')}</div>
          <div class="dpad arcade"><button data-d="up" aria-label="omhoog">▲</button><button data-d="left" aria-label="links">◀</button><button data-d="down" aria-label="omlaag">▼</button><button data-d="right" aria-label="rechts">▶</button></div>`;
        const sw = $('#sw', stage), cv = $('#cv', stage), c = fitCanvas(cv, size, size);
        /* gras en bloemetjes één keer tekenen */
        const bg = document.createElement('canvas'), b = fitCanvas(bg, size, size);
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { b.fillStyle = (i + j) % 2 ? '#8fdc6a' : '#9be676'; b.fillRect(i * cs, j * cs, cs + 1, cs + 1); }
        b.strokeStyle = '#6cc04a'; b.lineWidth = 2; b.lineCap = 'round';
        for (let k = 0; k < 40; k++) { const x = Math.random() * size, y = Math.random() * size; b.beginPath(); b.moveTo(x - 3, y); b.lineTo(x - 5, y - 6); b.moveTo(x, y); b.lineTo(x, y - 8); b.moveTo(x + 3, y); b.lineTo(x + 5, y - 6); b.stroke(); }
        for (let k = 0; k < 10; k++) { const x = Math.random() * size, y = Math.random() * size; b.fillStyle = pick(['#fff', '#ff9ec7', '#ffe066']); for (let a = 0; a < 5; a++) { b.beginPath(); b.arc(x + Math.cos(a * 1.26) * 3.2, y + Math.sin(a * 1.26) * 3.2, 2.4, 0, 7); b.fill(); } b.fillStyle = '#ffb020'; b.beginPath(); b.arc(x, y, 1.8, 0, 7); b.fill(); }
        let snake = [{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }], prev = snake.map(s => ({ ...s })), dir = { x: 1, y: 0 }, nd = dir, grow = 0, lives = 3, score = 0, q, tokens = [], speed = 240, lastStep = performance.now(), fx = [], hurtT = 0;
        const D = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
        const setDir = d => { const v = D[d]; if (v && !(v.x === -dir.x && v.y === -dir.y)) nd = v; };
        const free = () => { for (let t = 0; t < 200; t++) { const p = { x: rnd(0, N - 1), y: rnd(0, N - 1) }; if (!snake.some(s => s.x === p.x && s.y === p.y) && !tokens.some(s => s.x === p.x && s.y === p.y) && Math.abs(p.x - snake[0].x) + Math.abs(p.y - snake[0].y) > 2) return p; } return { x: 0, y: 0 }; };
        const newQ = () => { q = mathQ(ctx.group); $('#sq', stage).textContent = q.q + ' = ?'; tokens = []; [q.a, ...sample(numWrongs(q.a, 4, 0, 6), 2)].forEach((v, k) => tokens.push({ ...free(), v, col: ['#ff4d4d', '#ffb020', '#b06cff'][k % 3], born: performance.now() })); };
        const O = World.O;
        const draw = now => {
          c.drawImage(bg, 0, 0, size, size);
          /* appels met getallen */
          tokens.forEach(t => {
            const s = Math.max(.05, Math.min(1, (now - t.born) / 250)), cx = t.x * cs + cs / 2, cy = t.y * cs + cs / 2 + Math.sin(now / 300 + t.x) * 1.5, r = cs * .46 * s;
            c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(cx, t.y * cs + cs * .92, r * .8, r * .22, 0, 0, 7); c.fill();
            c.fillStyle = t.col; c.strokeStyle = O; c.lineWidth = 2.2; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(cx - r * .45, cy - r * .4, r * .18, r * .28, .5, 0, 7); c.fill();
            c.strokeStyle = '#7a4a22'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx, cy - r); c.lineTo(cx + 2, cy - r - 5); c.stroke();
            c.fillStyle = '#3fbf5a'; c.strokeStyle = O; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx + 6, cy - r - 3, 5, 2.6, -.5, 0, 7); c.fill(); c.stroke();
            const txt = String(t.v); c.font = `800 ${txt.length > 2 ? cs * .38 : cs * .5}px Fredoka, Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.lineWidth = 4; c.strokeStyle = O; c.lineJoin = 'round'; c.strokeText(txt, cx, cy + 1); c.fillStyle = '#fff'; c.fillText(txt, cx, cy + 1);
          });
          /* slang: vloeiend tussen de stappen in */
          const p = Math.min(1, (now - lastStep) / speed);
          const pos = snake.map((s, i) => { const a = prev[i] || prev[prev.length - 1]; if (Math.abs(a.x - s.x) > 1 || Math.abs(a.y - s.y) > 1) return { x: s.x, y: s.y }; return { x: a.x + (s.x - a.x) * p, y: a.y + (s.y - a.y) * p }; });
          const P = pos.map(s => [s.x * cs + cs / 2, s.y * cs + cs / 2]);
          const blink = hurtT > now && Math.floor(now / 90) % 2;
          for (let pass = 0; pass < 2; pass++) for (let i = P.length - 1; i >= 0; i--) {
            const r = cs * (i ? .4 - Math.min(.12, i * .008) : .48) + (pass ? 0 : 2.4);
            c.fillStyle = pass ? (blink ? '#ff8a8a' : i % 2 ? '#38c95c' : '#4bd96c') : O;
            c.beginPath(); c.arc(P[i][0], P[i][1], r, 0, 7); c.fill();
            if (pass && i && i % 2 === 0) { c.fillStyle = '#ffe066'; c.beginPath(); c.arc(P[i][0], P[i][1], r * .3, 0, 7); c.fill(); }
          }
          const [hx, hy] = P[0], dx = dir.x, dy = dir.y, ex = -dy, ey = dx;
          if (Math.floor(now / 700) % 3 === 0) { c.strokeStyle = '#ff3d6e'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(hx + dx * cs * .45, hy + dy * cs * .45); c.lineTo(hx + dx * cs * .78, hy + dy * cs * .78); c.lineTo(hx + dx * cs * .9 + ex * 4, hy + dy * cs * .9 + ey * 4); c.moveTo(hx + dx * cs * .78, hy + dy * cs * .78); c.lineTo(hx + dx * cs * .9 - ex * 4, hy + dy * cs * .9 - ey * 4); c.stroke(); }
          [1, -1].forEach(sd => {
            const x = hx + ex * cs * .2 * sd + dx * cs * .12, y = hy + ey * cs * .2 * sd + dy * cs * .12;
            c.fillStyle = '#fff'; c.strokeStyle = O; c.lineWidth = 1.8; c.beginPath(); c.arc(x, y, cs * .16, 0, 7); c.fill(); c.stroke();
            c.fillStyle = O; c.beginPath(); c.arc(x + dx * cs * .06, y + dy * cs * .06, cs * .075, 0, 7); c.fill();
          });
          c.fillStyle = 'rgba(255,120,150,.5)'; [1, -1].forEach(sd => { c.beginPath(); c.arc(hx + ex * cs * .3 * sd - dx * cs * .14, hy + ey * cs * .3 * sd - dy * cs * .14, cs * .08, 0, 7); c.fill(); });
          /* effecten */
          fx = fx.filter(f => (f.life -= 1 / 60) > 0);
          fx.forEach(f => { f.x += f.vx; f.y += f.vy; f.vy += .15; c.globalAlpha = Math.min(1, f.life * 2); c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); c.globalAlpha = 1; });
        };
        const puff = (x, y, col) => { for (let k = 0; k < 14; k++) { const a = Math.random() * 7, s = 1 + Math.random() * 3; fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, r: 2 + Math.random() * 3, c: pick([col, '#fff', '#ffd32a']), life: .8 }); } };
        const frame = t => { if (!alive) return; draw(t); raf = requestAnimationFrame(frame); };
        const step = () => {
          if (!alive) return;
          dir = nd; const hd = { x: (snake[0].x + dir.x + N) % N, y: (snake[0].y + dir.y + N) % N };
          if (snake.slice(0, -1).some(s => s.x === hd.x && s.y === hd.y)) { alive = false; Sound.lose(); World.shake(cv); World.say(sw, 'bad', 'Au!'); setTimeout(() => ctx.end(score, 'sommen goed'), 600); return; }
          prev = snake.map(s => ({ ...s }));
          snake.unshift(hd);
          const t = tokens.find(t => t.x === hd.x && t.y === hd.y);
          if (t) {
            const [px, py] = [t.x * cs + cs / 2, t.y * cs + cs / 2];
            if (t.v === q.a) { score++; grow += 2; Sound.good(); puff(px, py, t.col); speed = Math.max(120, speed - 8); $('#ss', stage).textContent = score; World.bump($('#ss', stage)); World.say(sw, 'good'); const f = $('.sn-field', stage); World.float(f, px, py - 10, '+1'); newQ(); }
            else {
              lives--; Sound.bad(); puff(px, py, '#888'); hurtT = performance.now() + 700; tokens = tokens.filter(x => x !== t); World.setHearts($('#sl', stage), lives); World.shake(cv); World.say(sw, 'bad');
              if (lives <= 0) { alive = false; setTimeout(() => ctx.end(score, 'sommen goed'), 600); return; }
            }
          }
          if (grow > 0) grow--; else snake.pop();
          lastStep = performance.now(); tick = setTimeout(step, speed);
        };
        unkey = keyListen(e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key]; if (m) { e.preventDefault(); setDir(m); } });
        $$('.dpad button', stage).forEach(b => b.onpointerdown = e => { e.preventDefault(); setDir(b.dataset.d); });
        let sx, sy; cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        cv.addEventListener('touchmove', e => { e.preventDefault(); }, { passive: false });
        cv.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
        newQ(); raf = requestAnimationFrame(frame);
        World.countdown(sw).then(() => { if (alive) { lastStep = performance.now(); tick = setTimeout(step, speed); } });
      });
      return () => { alive = false; clearTimeout(tick); cancelAnimationFrame(raf); unkey && unkey(); };
    } },

  /* ---------------- VANGEN ---------------- */
  { id: 'vangen', name: 'Vangbal', icon: '', color: '#e17055', scene: 'park', subjects: ['rekenen', 'spelling', 'engels'], desc: 'Vang met je mandje alleen wat bij de opdracht past!',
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
      startScreen(stage, '', 'Vangbal', `Er vallen vruchten uit de boom! Beweeg je figuur met je vinger, muis of de pijltjes en vang alleen <b>${rule.label}</b>. Een verkeerde vangst kost een hartje.`).then(() => {
        stage.innerHTML = `<div class="gw gw-catch" id="vw">${World.scene('park')}<canvas id="cv"></canvas>
          <div class="v-kid" id="vk"><span class="v-basket"><svg viewBox="0 0 100 50"><g stroke="${World.O}" stroke-width="2.6" stroke-linejoin="round"><path d="M6 10 H94 L84 46 H16Z" fill="#d08a45"/><path d="M12 24 H88 M15 36 H85" stroke="#a8652a" stroke-width="2.4"/><path d="M30 10 L32 46 M50 10 V46 M70 10 L68 46" stroke="#a8652a" stroke-width="2.4"/><rect x="2" y="4" width="96" height="10" rx="5" fill="#e9a45c"/></g></svg></span>${Art.kid(ctx.p.look, 86)}</div>
          <div class="ghud">${World.hearts('vl')}${World.pill(World.IC.clock, 'vt', 60, 'time')}${World.pill(World.IC.star, 'vs', 0)}</div><div class="gsign small">Vang: <b>${rule.label}</b></div></div>`;
        const vw = $('#vw', stage), cv = $('#cv', stage), kid = $('#vk', stage), W = vw.clientWidth, H = vw.clientHeight, c = fitCanvas(cv, W, H);
        let bx = W / 2, vx = 0, items = [], score = 0, lives = 3, time = 60, last = performance.now(), spawn = .4, fx = [];
        const move = e => { const r = vw.getBoundingClientRect(); bx = clamp(e.clientX - r.left, 46, W - 46); };
        vw.onpointermove = move; vw.onpointerdown = move; vw.style.touchAction = 'none';
        unkey = keyListen(e => { if (e.key === 'ArrowLeft') { e.preventDefault(); bx = Math.max(46, bx - 34); } if (e.key === 'ArrowRight') { e.preventDefault(); bx = Math.min(W - 46, bx + 34); } });
        timer = setInterval(() => { time--; $('#vt', stage).textContent = time; $('#vt', stage).closest('.gpill').classList.toggle('warn', time <= 10); if (time <= 0) finish(); }, 1000);
        const finish = () => { if (!alive) return; alive = false; clearInterval(timer); cancelAnimationFrame(raf); ctx.end(score, 'goed gevangen'); };
        const FR = [['#ff4d4d', '#c92a2a'], ['#ff9f43', '#d9480f'], ['#b06cff', '#7048e8'], ['#4cc9ff', '#1c7ed6'], ['#7bed6f', '#2b8a3e']];
        const O = World.O; let kx = bx;
        const loop = t => {
          if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; spawn -= dt;
          if (spawn <= 0) { const it = rule.gen(); items.push({ ...it, x: rnd(34, W - 34), y: -34, v: 80 + score * 3 + Math.random() * 40, fr: pick(FR), rot: Math.random() * 6, vr: (Math.random() - .5) * 2 }); spawn = Math.max(.6, 1.15 - score * .02); }
          const nk = kx + (bx - kx) * Math.min(1, dt * 14); vx = (nk - kx) / Math.max(dt, .001); kx = nk;
          kid.style.transform = `translateX(${kx - 48}px) rotate(${clamp(vx / 60, -10, 10)}deg)`;
          c.clearRect(0, 0, W, H);
          const cy = H - 128;
          items.forEach(it => {
            it.y += it.v * dt; it.rot += it.vr * dt;
            const txt = String(it.t), long = txt.length > 3;
            c.save(); c.translate(it.x, it.y);
            c.font = `800 ${long ? 17 : 24}px Fredoka, Nunito, system-ui, sans-serif`;
            if (long) {
              const w = c.measureText(txt).width + 26;
              c.fillStyle = it.fr[0]; c.strokeStyle = O; c.lineWidth = 2.6; c.beginPath(); c.roundRect ? c.roundRect(-w / 2, -21, w, 42, 21) : c.rect(-w / 2, -21, w, 42); c.fill(); c.stroke();
              c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.roundRect ? c.roundRect(-w / 2 + 8, -15, w * .4, 7, 4) : c.rect(-w / 2 + 8, -15, w * .4, 7); c.fill();
            } else {
              c.save(); c.rotate(Math.sin(it.rot) * .25);
              c.fillStyle = it.fr[0]; c.strokeStyle = O; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.stroke();
              c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-10, -10, 5, 8, .6, 0, 7); c.fill();
              c.strokeStyle = '#7a4a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -25); c.lineTo(2, -32); c.stroke();
              c.fillStyle = '#3fbf5a'; c.strokeStyle = O; c.lineWidth = 1.8; c.beginPath(); c.ellipse(9, -30, 8, 4, -.4, 0, 7); c.fill(); c.stroke();
              c.restore();
            }
            c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = O; c.strokeText(txt, 0, 2); c.fillStyle = '#fff'; c.fillText(txt, 0, 2);
            c.restore();
            if (!it.done && it.y > cy - 14 && it.y < cy + 22 && Math.abs(it.x - kx) < 50) {
              it.done = true;
              const r = vw.getBoundingClientRect(), cr = cv.getBoundingClientRect(), px = it.x + cr.left - r.left, py = it.y + cr.top - r.top;
              if (it.ok) { score++; Sound.good(); $('#vs', stage).textContent = score; World.bump($('#vs', stage)); World.burst(vw, px, py, { n: 10, dist: 60 }); World.float(vw, px, py - 20, '+1'); kid.classList.remove('yay'); void kid.offsetWidth; kid.classList.add('yay'); }
              else { lives--; Sound.bad(); World.setHearts($('#vl', stage), lives); World.float(vw, px, py - 20, '×', 'bad'); World.shake(vw); kid.classList.remove('ouch'); void kid.offsetWidth; kid.classList.add('ouch'); if (lives <= 0) return finish(); }
            }
          });
          items = items.filter(it => !it.done && it.y < H + 40);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      });
      return () => { alive = false; clearInterval(timer); cancelAnimationFrame(raf); unkey && unkey(); };
    } },

  /* ---------------- ZINNENBOUWER ---------------- */
  { id: 'zinnen', name: 'Zinnentrein', icon: '', color: '#4c9aff', scene: 'park', subjects: ['taal', 'engels'], desc: 'Laad de woorden in de goede volgorde in de trein.',
    start(stage, ctx) {
      const g = ctx.group;
      let list = g <= 4 ? C.zinnen.laag : g <= 6 ? C.zinnen.laag.slice(4).concat(C.zinnen.midden) : C.zinnen.midden.concat(C.zinnen.hoog);
      let lang = 'nl', alive = true;
      startScreen(stage, '', 'Zinnentrein', 'De trein wil vertrekken! Tik de woordkisten aan in de goede volgorde: elk woord wordt een wagon. Tik op een wagon om hem terug te zetten.').then(play);
      if (g >= 6) { $('#gopts', stage).innerHTML = `<div class="seg"><button data-l="nl" class="on">Nederlands</button><button data-l="en">Engels</button></div>`; $$('#gopts button', stage).forEach(b => b.onclick = () => { lang = b.dataset.l; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); }); }
      const O = World.O;
      const loco = `<svg viewBox="0 0 120 92" class="loco-svg" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round">
        <rect x="6" y="22" width="44" height="46" rx="6" fill="#ff5a5f"/><rect x="14" y="30" width="28" height="20" rx="4" fill="#bfe9ff"/><path d="M2 20 H54 V26 H2Z" fill="#c92a2a"/>
        <rect x="50" y="40" width="54" height="28" rx="8" fill="#4c9aff"/><rect x="74" y="20" width="14" height="22" fill="#3a3550"/><path d="M70 14 H92 L88 22 H74Z" fill="#3a3550"/>
        <path d="M104 60 L116 70 H100Z" fill="#ffd32a"/><circle cx="98" cy="50" r="5" fill="#ffe066"/><rect x="4" y="66" width="104" height="8" rx="3" fill="#3a3550"/></g>
        <g class="wh"><circle cx="24" cy="78" r="11" fill="#3a3550" stroke="${O}" stroke-width="2.6"/><circle cx="24" cy="78" r="4" fill="#d0d4e8"/></g><g class="wh"><circle cx="66" cy="80" r="9" fill="#3a3550" stroke="${O}" stroke-width="2.6"/><circle cx="66" cy="80" r="3.5" fill="#d0d4e8"/></g><g class="wh"><circle cx="92" cy="80" r="9" fill="#3a3550" stroke="${O}" stroke-width="2.6"/><circle cx="92" cy="80" r="3.5" fill="#d0d4e8"/></g>
        <g class="smoke"><circle cx="81" cy="8" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="92" cy="2" r="4" fill="#fff" stroke="${O}" stroke-width="2"/></g></svg>`;
      const WAG = ['#ffb020', '#7bed6f', '#ff6bb5', '#4cc9ff', '#a98bff', '#ff9f43'];
      function play() {
        const rounds = sample(lang === 'en' ? C.zinnen.engels : list, 6); let i = 0, score = 0;
        const next = () => {
          if (!alive) return;
          if (i >= rounds.length) return ctx.end(score, 'punten');
          const target = rounds[i].split(' '); let pool = shuffle(target.map((w, k) => ({ w, k }))), built = [], tries = 0, busy = false;
          while (pool.map(x => x.w).join(' ') === target.join(' ') && target.length > 1) pool = shuffle(pool);
          stage.innerHTML = `<div class="gw gw-train" id="tw">${World.scene('park')}
              <div class="ghud">${World.pill(World.IC.flag, '', (i + 1) + '/' + rounds.length)}${World.pill(World.IC.star, 'zsc', score)}</div>
              <div class="tr-area"><div class="train" id="zb"></div><div class="rails"></div></div>${World.owl('happy', 56, 'tl')}</div>
            <div class="crates pool" id="zp"></div>
            <div class="row center"><button class="btn play" id="zc" disabled>Vertrekken!</button>${lang === 'en' ? `<button class="btn" id="zs" aria-label="Voorlezen"><i class="seg-ic">${Art.icons.speaker}</i></button>` : ''}</div>`;
          const tw = $('#tw', stage);
          const render = () => {
            $('#zb', stage).innerHTML = (built.length ? built.map((x, k) => `<button class="wagon" data-k="${k}" style="--wc:${WAG[x.k % WAG.length]}"><span>${esc(x.w)}</span></button>`).join('') : '<span class="ph">Tik de woorden in de goede volgorde…</span>') + `<span class="loco">${loco}</span>`;
            $('#zp', stage).innerHTML = pool.map((x, k) => `<button class="crate" data-k="${k}">${esc(x.w)}</button>`).join('');
            $('#zc', stage).disabled = !!pool.length;
            $$('#zp .crate', stage).forEach(b => b.onclick = () => { if (busy) return; Sound.click(); built.push(pool.splice(+b.dataset.k, 1)[0]); render(); const w = $$('#zb .wagon', stage).pop(); w && w.classList.add('hook'); });
            $$('#zb .wagon', stage).forEach(b => b.onclick = () => { if (busy) return; pool.push(built.splice(+b.dataset.k, 1)[0]); render(); });
          };
          const zs = $('#zs', stage); if (zs) zs.onclick = () => Speech.speak(rounds[i], 'en-GB');
          $('#zc', stage).onclick = () => {
            if (busy) return;
            if (built.map(x => x.w).join(' ') === target.join(' ')) {
              busy = true; score += tries ? 1 : 3; $('#zsc', stage).textContent = score; World.bump($('#zsc', stage)); Sound.good(); World.say(tw, 'good');
              fxAt(tw, $('#zb .loco', stage), '+' + (tries ? 1 : 3)); $('#zb', stage).classList.add('go');
              if (lang === 'en') Speech.speak(rounds[i], 'en-GB'); i++; setTimeout(next, 1500);
            } else {
              tries++; Sound.bad(); World.shake($('#zb', stage)); World.say(tw, 'bad');
              if (tries >= 2) { busy = true; World.say(tw, 'think', 'Zo moet het!'); built = target.map((w, k) => ({ w, k })); pool = []; render(); $('#zc', stage).disabled = true; i++; setTimeout(next, 2600); }
              else setTimeout(() => { pool = shuffle(target.map((w, k) => ({ w, k }))); built = []; render(); }, 600);
            }
          };
          render();
        };
        next();
      }
      return () => { alive = false; };
    } },

  /* ---------------- KLOKZETTER ---------------- */
  { id: 'klokzetter', name: 'Klokzetter', icon: '', color: '#a29bfe', scene: 'town', subjects: ['rekenen'], desc: 'Zet de koekoeksklok op de goede tijd.',
    start(stage, ctx) {
      const g = ctx.group; let alive = true;
      startScreen(stage, '', 'Klokzetter', 'Zet de koekoeksklok op de goede tijd. Sleep de grote wijzer rond of gebruik de knoppen. Klopt het? Dan komt Olli uit het deurtje!').then(play);
      const O = World.O;
      function play() {
        let i = 0, score = 0; const RN = 8;
        const next = () => {
          if (!alive) return;
          if (i >= RN) return ctx.end(score, 'goed');
          const mins = g <= 4 ? [0, 30, 15, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], th = rnd(1, 12), tm = pick(g <= 4 && i < 4 ? [0, 30] : mins);
          const h24 = th === 12 ? (Math.random() < .5 ? 0 : 12) : th + (Math.random() < .5 ? 12 : 0);
          const label = g >= 6 && Math.random() < .6 ? `${h24}:${pad2(tm)}` : timeWords(th, tm);
          let t = rnd(0, 11) * 60, busy = false;
          stage.innerHTML = `<div class="gw gw-clock" id="kw">${World.scene('town')}
              <div class="ghud">${World.pill(World.IC.clock, '', (i + 1) + '/' + RN)}${World.pill(World.IC.star, 'ksc', score)}</div>
              <div class="gsign">Zet de klok op: <b>${label}</b></div>
              <div class="cuckoo"><svg class="ck-house" viewBox="0 0 260 300" aria-hidden="true"><g stroke="${O}" stroke-width="3" stroke-linejoin="round">
                <path d="M10 92 L130 8 L250 92Z" fill="#c0392b"/><path d="M40 72 L130 24 L220 72" fill="none" stroke="#e57368" stroke-width="5"/><rect x="28" y="86" width="204" height="196" rx="10" fill="#b8763e"/>
                <rect x="104" y="40" width="52" height="44" rx="6" fill="#5c3a1c"/><path d="M40 282 V296 M220 282 V296" stroke-width="5"/></g>
                <g class="ck-door"><rect x="104" y="40" width="52" height="44" rx="6" fill="#8d5a2b" stroke="${O}" stroke-width="3"/><circle cx="146" cy="62" r="3" fill="#ffd32a"/></g></svg>
                <div class="ck-bird">${Art.owl('cheer', 46)}</div><div class="ck-face" id="ck"></div>
                <div class="ck-pend"><i></i></div></div></div>
            <div class="row center ck-btns"><button class="btn" data-a="-60">−1 uur</button><button class="btn" data-a="-5">−5 min</button><button class="btn" data-a="5">+5 min</button><button class="btn" data-a="60">+1 uur</button></div>
            <div class="row center"><button class="btn play big" id="kc">Klaar!</button></div>`;
          const kw = $('#kw', stage);
          const draw = () => { $('#ck', stage).innerHTML = clockSVG(Math.floor(t / 60), t % 60, 190, 'kk'); bindDrag(); };
          const bindDrag = () => {
            const svg = $('#kk', stage); let drag = false;
            svg.style.touchAction = 'none';
            svg.onpointerdown = e => { if (busy) return; drag = true; svg.setPointerCapture(e.pointerId); move(e); };
            svg.onpointermove = e => { if (drag) move(e); };
            svg.onpointerup = () => { drag = false; };
            const move = e => {
              const r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
              let ang = Math.atan2(x, -y) * 180 / Math.PI; if (ang < 0) ang += 360;
              const m = Math.round(ang / 30) * 5 % 60, pm = t % 60; let hh = Math.floor(t / 60);
              if (pm >= 45 && m <= 15) hh++; else if (pm <= 15 && m >= 45) hh--;
              const nt = ((hh * 60 + m) % 720 + 720) % 720; if (nt !== t) { t = nt; Sound.click(); $('.hand-m', svg).setAttribute('transform', `rotate(${m * 6} 100 100)`); $('.hand-h', svg).setAttribute('transform', `rotate(${(Math.floor(t / 60) % 12) * 30 + m * .5} 100 100)`); }
            };
          };
          $$('[data-a]', stage).forEach(b => b.onclick = () => { if (busy) return; t = ((t + +b.dataset.a) % 720 + 720) % 720; Sound.click(); draw(); });
          $('#kc', stage).onclick = () => {
            if (busy) return; busy = true;
            const ok = t === (th % 12) * 60 + tm;
            if (ok) { score++; $('#ksc', stage).textContent = score; World.bump($('#ksc', stage)); Sound.good(); $('.cuckoo', stage).classList.add('cuck'); setTimeout(() => fxAt(kw, $('.ck-bird', stage), '+1'), 350); }
            else { Sound.bad(); World.shake($('.cuckoo', stage)); t = (th % 12) * 60 + tm; setTimeout(() => { draw(); World.float(kw, kw.clientWidth / 2, 120, 'Zo moet het!', 'info'); }, 400); }
            i++; setTimeout(next, ok ? 1500 : 2300);
          };
          draw();
        };
        next();
      }
      return () => { alive = false; };
    } },

  /* ---------------- FLITSQUIZ ---------------- */
  { id: 'flitsquiz', name: 'Flitsquiz', icon: '', color: '#f9a825', scene: 'show', subjects: ['rekenen', 'taal', 'spelling', 'engels', 'wereld'], desc: 'De quizshow van Olli: 60 seconden, maak een combo!', coinRate: .5,
    start(stage, ctx) {
      const g = ctx.group; let sub = 'mix', timer, unkey, alive = true;
      startScreen(stage, '', 'Flitsquiz', 'Welkom in de quizshow van Olli! Beantwoord zo snel mogelijk de vragen. Meerdere goed op een rij? Dan maak je een combo en krijg je extra punten!').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg wrap"><button data-s="mix" class="on">Alles</button>${SUBJECTS.map(s => `<button data-s="${s.id}"><i class="seg-ic">${Art.icons[s.id]}</i> ${s.name}</button>`).join('')}</div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { sub = b.dataset.s; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); });
      function play() {
        const ts = TOPICS.filter(t => (sub === 'mix' || t.s === sub) && g >= t.g[0] && g <= t.g[1] && t.id !== 'dictee' && t.id !== 'en-luisteren' && t.id !== 'lezen');
        let score = 0, combo = 0, time = 60, q, lock = true;
        const getQ = () => { for (let k = 0; k < 30; k++) { const t = pick(ts), x = t.gen(g, rnd(1, 3)); if (x.type === 'mc') return x; } return MC('2 + 2 = ?', 4, [3, 5, 6]); };
        stage.innerHTML = `<div class="gw gw-show" id="fw">${World.scene('show')}
          <div class="ghud">${World.pill(World.IC.clock, 'ft', 60, 'time')}${World.pill(World.IC.fire, 'fc', 0, 'combo')}${World.pill(World.IC.star, 'fs', 0)}</div>
          <div class="fuse"><i id="fz"></i></div><div id="fq" class="show-q"></div>${World.owl('happy', 74, 'host')}</div>`;
        const fw = $('#fw', stage);
        const show = () => {
          if (!alive) return;
          q = getQ(); lock = false;
          $('#fq', stage).innerHTML = `<div class="marquee pop-in"><div class="qtext">${q.q}</div>${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}</div>
            <div class="answers mc ${q.options.length === 2 ? 'two' : ''} ${q.options.some(o => o.length > 22) ? 'long' : ''}">${q.options.map((o, k) => `<button class="opt buzz" data-v="${esc(o)}" style="--oc:${ANS_COL[k % 4]};animation-delay:${k * 60}ms"><span class="k">${'ABCD'[k]}</span><span class="ot">${renderOpt(o)}</span></button>`).join('')}</div>`;
          $$('.opt', stage).forEach(b => b.onclick = () => ans(b));
        };
        const ans = b => {
          if (lock) return; lock = true; const ok = b.dataset.v === q.answer;
          $$('.opt', stage).forEach(x => { if (x.dataset.v === q.answer) x.classList.add('right'); });
          if (ok) {
            combo++; const pts = 1 + Math.floor(combo / 3); score += pts; Sound.good(); fxAt(fw, b, '+' + pts);
            if (combo >= 3 && combo % 3 === 0) { World.float(fw, fw.clientWidth / 2, fw.clientHeight / 2, 'COMBO x' + combo + '!', 'combo'); World.say(fw, 'good', 'Combo!'); } else World.say(fw, 'good');
          } else { combo = 0; b.classList.add('wrong'); Sound.bad(); World.say(fw, 'bad'); }
          $('#fs', stage).textContent = score; World.bump($('#fs', stage)); $('#fc', stage).textContent = combo; $('#fc', stage).closest('.gpill').classList.toggle('hot', combo >= 3);
          setTimeout(show, ok ? 500 : 1300);
        };
        unkey = keyListen(e => { if (/^[1-4]$/.test(e.key)) { const b = $$('.opt', stage)[+e.key - 1]; if (b) ans(b); } });
        World.countdown(fw).then(() => {
          if (!alive) return;
          show(); $('#fz', stage).style.animationDuration = '60s'; $('#fz', stage).classList.add('burn');
          timer = setInterval(() => { time--; $('#ft', stage).textContent = time; $('#ft', stage).closest('.gpill').classList.toggle('warn', time <= 10); if (time <= 0) { clearInterval(timer); unkey(); lock = true; ctx.end(score, 'punten'); } }, 1000);
        });
      }
      return () => { alive = false; clearInterval(timer); unkey && unkey(); };
    } }
];

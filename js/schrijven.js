/* Slimzy – spel "Letters schrijven": schrijf letters en cijfers na met je vinger.
   Elke letter is een pad in een vak van 100 x 140 (bovenkant x-hoogte 60, basislijn 110).
   Het spel vergelijkt de inkt met punten op dat pad: is (bijna) alles bedekt en blijf je netjes op de lijn? Dan is het goed. */
(() => {
  const O = World.O;
  /* per teken: pad (elke M is een nieuwe streep) en een woord met een plaatje */
  const LET = {
    a: ['M72 70 C 64 58 30 56 30 85 C 30 114 66 114 72 96 M72 60 V110', 'appel'],
    b: ['M32 20 V110 M32 84 C 36 60 72 56 72 85 C 72 114 36 112 32 92', 'boom'],
    c: ['M72 68 C 62 56 30 58 30 85 C 30 112 62 114 72 102', 'citroen'],
    d: ['M68 70 C 60 58 30 58 30 85 C 30 114 64 112 68 96 M68 20 V110', 'druif'],
    e: ['M30 86 H70 C 70 62 30 56 30 86 C 30 112 62 114 70 102', 'eend'],
    f: ['M66 26 C 58 16 44 20 44 36 V110 M30 62 H62', 'fiets'],
    g: ['M70 70 C 62 58 30 58 30 84 C 30 108 64 108 70 94 M70 60 V120 C 70 140 38 140 32 126', ''],
    h: ['M32 20 V110 M32 80 C 36 58 70 58 70 78 V110', 'hond'],
    i: ['M50 60 V110 M50 38 V43', ''],
    j: ['M56 60 V124 C 56 138 36 138 32 128 M56 38 V43', ''],
    k: ['M34 20 V110 M68 60 L34 90 M46 80 L70 110', 'kat'],
    l: ['M50 20 V110', 'leeuw'],
    m: ['M22 60 V110 M22 78 C 24 58 48 58 48 76 V110 M48 76 C 50 58 76 58 78 76 V110', 'maan'],
    n: ['M32 60 V110 M32 80 C 36 58 70 58 70 78 V110', ''],
    o: ['M50 60 C 24 60 24 110 50 110 C 76 110 76 60 50 60', 'olifant'],
    p: ['M32 60 V136 M32 84 C 36 60 72 58 72 85 C 72 112 36 112 32 92', 'peer'],
    r: ['M34 60 V110 M34 84 C 38 62 56 58 68 64', 'roos'],
    s: ['M68 66 C 58 56 32 58 34 72 C 36 84 66 82 68 96 C 70 112 40 114 30 102', 'ster'],
    t: ['M48 30 V100 C 48 112 62 112 68 106 M32 60 H66', 'trein'],
    u: ['M32 60 V92 C 32 114 68 114 70 92 M70 60 V110', 'uil'],
    v: ['M30 60 L50 110 L70 60', 'vis'],
    w: ['M20 60 L34 110 L50 70 L66 110 L80 60', 'wortel'],
    z: ['M32 60 H68 L32 110 H70', 'zon']
  };
  const NUM = {
    0: 'M50 22 C 22 22 22 110 50 110 C 78 110 78 22 50 22',
    1: 'M36 38 L56 22 V110',
    2: 'M32 42 C 32 16 70 16 70 42 C 70 62 42 82 30 110 H72',
    3: 'M32 34 C 40 16 70 18 68 40 C 66 58 48 62 46 62 C 66 62 72 78 70 90 C 66 116 36 114 30 98',
    4: 'M60 110 V22 L28 84 H76',
    5: 'M68 22 H38 L34 60 C 46 52 72 54 72 82 C 72 112 40 116 30 100',
    6: 'M66 26 C 50 14 30 28 30 76 C 30 112 72 112 72 86 C 72 60 32 60 30 84',
    7: 'M30 22 H72 L44 110',
    8: 'M50 64 C 26 60 30 22 50 22 C 70 22 74 60 50 64 C 22 68 26 110 50 110 C 74 110 78 68 50 64',
    9: 'M70 44 C 70 20 30 20 30 44 C 30 68 70 68 70 44 V110'
  };
  const NUMW = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen'];
  const STEP = 2, NEAR = 11, ON = 16;

  /* punten langs het pad, per streep */
  const NS = 'http://www.w3.org/2000/svg';
  let probe;
  function sample(d) {
    if (!probe) { probe = document.createElementNS(NS, 'svg'); probe.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); document.body.appendChild(probe); }
    return d.split(/(?=M)/).map(sd => {
      const el = document.createElementNS(NS, 'path'); el.setAttribute('d', sd); probe.appendChild(el);
      const L = el.getTotalLength(), pts = [];
      for (let s = 0; s <= L; s += STEP) { const q = el.getPointAtLength(s); pts.push([q.x, q.y]); }
      const e = el.getPointAtLength(L); pts.push([e.x, e.y]); el.remove();
      return { d: sd, L, pts };
    });
  }
  const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const nearest = (p, list) => { let m = Infinity; for (const q of list) { const v = dist2(p, q); if (v < m) m = v; } return Math.sqrt(m); };

  /* hoe goed lijkt de inkt op het voorbeeld? */
  function judge(parts, ink) {
    const inkPts = ink.flat(), tpl = parts.flatMap(x => x.pts);
    if (inkPts.length < 4) return { cover: 0, acc: 0, part: 0, ok: false };
    const covPart = parts.map(x => x.pts.filter(p => nearest(p, inkPts) <= NEAR).length / x.pts.length);
    const cover = tpl.filter(p => nearest(p, inkPts) <= NEAR).length / tpl.length;
    const acc = inkPts.filter(p => nearest(p, tpl) <= ON).length / inkPts.length;
    const part = Math.min(...covPart);
    return { cover, acc, part, ok: cover >= .8 && acc >= .75 && part >= .6 };
  }

  const ICON = `<svg viewBox="0 0 64 64" class="ico ill" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    <rect x="4" y="8" width="44" height="50" rx="6" fill="#fff" transform="rotate(-6 26 33)"/>
    <path d="M9 28 H45 M10 46 H46" fill="none" stroke="#9ec9ff" stroke-width="2" stroke-dasharray="3 3" transform="rotate(-6 26 33)"/>
    <path d="M31 34 C 27 27 15 28 15 38 C 15 48 28 48 31 41 M31 31 V47" fill="none" stroke="#ff5a5f" stroke-width="4.2" transform="rotate(-6 26 33)"/>
    <path d="M38 50 L54 14 L62 18 L46 54 L38 58Z" fill="#ffcc33"/><path d="M38 50 L46 54 L38 58Z" fill="#f5d7a8"/><path d="M38 56 L38 58 L40 57Z" fill="${O}"/>
    <path d="M54 14 L56 9 C 57 7 59 7 61 8 C 63 9 64 11 63 13 L62 18Z" fill="#ff7b9c"/>
    <circle cx="51" cy="31" r="1.6" fill="${O}" stroke="none"/><circle cx="56" cy="34" r="1.6" fill="${O}" stroke="none"/><path d="M50 37 Q52 40 55 39" fill="none" stroke-width="1.8"/>
    <path d="M52 20 L56 22" stroke="#fff" stroke-width="2" opacity=".8"/>
    <path d="M6 6 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1z" fill="#ffd32a" stroke-width="1.4"/></g></svg>`;
  Art.game.schrijven = ICON;

  GAMES.push({ id: 'schrijven', name: 'Letters schrijven', icon: '', color: '#ff5a5f', scene: 'garden', subjects: ['taal', 'rekenen'],
    desc: 'Schrijf letters en cijfers na met je vinger.', coinRate: .6,
    start(stage, ctx) {
      const g = ctx.group; let alive = true, mode = g <= 4 ? 'letters' : 'cijfers', cleanups = [];
      startScreen(stage, '', 'Letters schrijven', 'Schrijf de letter of het cijfer na met je vinger. Begin bij de groene stip met de 1. Lukt het niet? Tik dan op "Kijk hoe" en Olli doet het voor.').then(play);
      $('#gopts', stage).innerHTML = `<div class="seg"><button data-m="letters" class="${mode === 'letters' ? 'on' : ''}">Letters</button><button data-m="cijfers" class="${mode === 'cijfers' ? 'on' : ''}">Cijfers</button></div>`;
      $$('#gopts button', stage).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('#gopts button', stage).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); });

      function play() {
        const RN = 8, list = mode === 'letters' ? shuffle(Object.keys(LET)).slice(0, RN) : shuffle(Object.keys(NUM)).slice(0, RN);
        let i = 0, score = 0;
        const next = () => {
          cleanups.forEach(f => f()); cleanups = [];
          if (!alive) return;
          if (i >= list.length) return ctx.end(score, 'punten');
          const ch = list[i], isL = mode === 'letters', d = isL ? LET[ch][0] : NUM[ch], word = isL ? LET[ch][1] : '';
          const parts = sample(d);
          let ink = [], cur = null, tries = 0, busy = false;
          const pic = `<span class="sw-big">${ch}</span>` + (isL ? (word ? `<span class="sw-pic">${Pic(word)}</span><b class="sw-word"><u>${ch}</u>${esc(word.slice(1))}</b>` : '')
            : `<span class="sw-dots">${Array.from({ length: +ch }, () => '<i></i>').join('') || '<em>niets</em>'}</span><b class="sw-word">${NUMW[ch]}</b>`);
          const dots = parts.map((x, k) => { const [px, py] = x.pts[0]; return `<g class="sw-start"><circle cx="${px}" cy="${py}" r="7.5" fill="#2ecc71" stroke="${O}" stroke-width="1.6"/><text x="${px}" y="${py + 3.6}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">${k + 1}</text></g>`; }).join('');
          stage.innerHTML = `<div class="gw gw-write" id="sw">${World.scene('garden')}
              <div class="ghud">${World.pill(World.IC.flag, '', (i + 1) + '/' + list.length)}${World.pill(World.IC.star, 'swsc', score)}</div>
              ${World.owl('happy', 56, 'tl')}
              <div class="sw-board"><div class="sw-side">${pic}</div>
                <div class="sw-pad" id="swpad"><svg viewBox="0 0 100 140" class="sw-tpl" aria-hidden="true">
                  <path d="M0 60 H100 M0 110 H100" stroke="#bcd8ff" stroke-width="1.2" stroke-dasharray="4 3"/>
                  <path d="${d}" fill="none" stroke="#ece8f8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="${d}" fill="none" stroke="#c9c1e8" stroke-width="1.6" stroke-dasharray="3 4" stroke-linecap="round"/>
                  <g id="swdemo"></g>${dots}</svg><canvas id="swcv"></canvas></div></div></div>
            <div class="row center sw-btns"><button class="btn" id="swkijk">${Ico.mini('hand')}Kijk hoe</button><button class="btn" id="swwis">${Ico.mini('herhaal')}Opnieuw</button><button class="btn play" id="swok">${Ico.mini('check')}Klaar</button></div>`;
          const sw = $('#sw', stage), pad = $('#swpad', stage), cv = $('#swcv', stage);
          let c, k = 1;
          const size = () => { const r = pad.getBoundingClientRect(); c = fitCanvas(cv, r.width, r.height); k = r.width / 100; draw(); };
          const draw = (col = ctx.p && ctx.p.look && ctx.p.look.color || '#4c9aff') => {
            if (!c) return; c.clearRect(0, 0, cv.width, cv.height);
            c.lineCap = c.lineJoin = 'round'; c.lineWidth = 8 * k; c.strokeStyle = col;
            ink.forEach(s => { c.beginPath(); s.forEach(([x, y], n) => n ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); if (s.length === 1) c.lineTo(s[0][0] * k + .1, s[0][1] * k); c.stroke(); });
          };
          const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
          const add = p => { const last = cur[cur.length - 1]; if (!last) return cur.push(p); const L = Math.sqrt(dist2(last, p)); const n = Math.floor(L / STEP); for (let s = 1; s <= n; s++) cur.push([last[0] + (p[0] - last[0]) * s / (n + 1), last[1] + (p[1] - last[1]) * s / (n + 1)]); cur.push(p); };
          cv.onpointerdown = e => { if (busy) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = []; ink.push(cur); add(pos(e)); draw(); sw.classList.add('drawing'); };
          cv.onpointermove = e => { if (!cur) return; e.preventDefault(); add(pos(e)); draw(); };
          const up = () => { if (!cur) return; cur = null; sw.classList.remove('drawing'); const r = judge(parts, ink); if (r.ok && r.cover >= .9) check(); };
          cv.onpointerup = cv.onpointercancel = up;
          const ro = new ResizeObserver(size); ro.observe(pad); cleanups.push(() => ro.disconnect());
          size();

          /* Olli doet het voor: elke streep wordt na elkaar getekend */
          let demoT = [];
          const demo = () => {
            demoT.forEach(clearTimeout); demoT = [];
            const host = $('#swdemo', stage); if (!host) return; host.innerHTML = '';
            let t = 0;
            parts.forEach(x => {
              const dur = Math.max(450, x.L * 9);
              demoT.push(setTimeout(() => {
                if (!alive || !host.isConnected) return;
                const el = document.createElementNS(NS, 'path');
                ['d', x.d, 'fill', 'none', 'stroke', '#ff9f43', 'stroke-width', '7', 'stroke-linecap', 'round', 'stroke-linejoin', 'round', 'stroke-dasharray', x.L + 1, 'stroke-dashoffset', x.L + 1]
                  .reduce((a, v, n, arr) => (n % 2 ? 0 : el.setAttribute(v, arr[n + 1]), 0), 0);
                host.appendChild(el);
                if (el.animate) el.animate([{ strokeDashoffset: x.L + 1 }, { strokeDashoffset: 0 }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
                else el.setAttribute('stroke-dashoffset', 0);
              }, t));
              t += dur + 250;
            });
            demoT.push(setTimeout(() => { if (host.isConnected) host.classList.add('fade'); }, t + 600));
            demoT.push(setTimeout(() => { if (host.isConnected) { host.innerHTML = ''; host.classList.remove('fade'); } }, t + 1300));
          };
          cleanups.push(() => demoT.forEach(clearTimeout));
          const say = () => Speech.speak(isL ? `Schrijf de letter ${ch}${word ? ', van ' + word : ''}.` : `Schrijf het cijfer ${ch}.`, 'nl-NL', .9, null, true);

          $('#swkijk', stage).onclick = () => { Sound.click(); demo(); };
          $('#swwis', stage).onclick = () => { if (busy) return; ink = []; draw(); Sound.click(); };
          $('#swok', stage).onclick = () => check(true);
          function check(byBtn) {
            if (busy) return;
            const r = judge(parts, ink);
            if (r.ok) {
              busy = true; const pts = tries ? 1 : 2; score += pts;
              $('#swsc', stage).textContent = score; World.bump($('#swsc', stage)); Sound.good(); World.say(sw, 'good');
              pad.classList.add('done'); draw('#2ecc71'); fxAt(sw, pad, '+' + pts);
              i++; setTimeout(next, 1400);
            } else if (byBtn) {
              tries++; Sound.bad(); World.shake(pad);
              const tip = ink.flat().length < 4 ? 'Schrijf eerst met je vinger in het vak.' : r.part < .6 || r.cover < .8 ? 'Je mist nog een stukje. Kijk naar de stippen.' : 'Blijf netjes op de grijze lijn.';
              if (tries >= 3) { busy = true; World.say(sw, 'think', 'Deze is lastig. We gaan verder!'); ink = []; draw(); demo(); i++; setTimeout(next, 3200); }
              else if (tries === 2) { World.say(sw, 'think', 'Kijk, zo gaat het!'); ink = []; draw(); demo(); }
              else { World.say(sw, 'bad', tip); ink = []; setTimeout(draw, 500); }
            }
          }
          setTimeout(() => { if (alive && i < list.length) { demo(); say(); } }, 350);
        };
        next();
      }
      return () => { alive = false; cleanups.forEach(f => f()); if (probe) { probe.remove(); probe = null; } };
    } });
})();

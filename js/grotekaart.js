/* Slimzy – de grote kaart.
   Tik op de kaart op het beginscherm: dan opent hij schermvullend. Je kunt inzoomen en uitzoomen
   (knijpen met twee vingers, dubbeltikken, scrollen met de muis of de knoppen) en slepen.
   Op de kaart staan de opdrachten van vandaag: de dagopdracht, het avontuur en fouten oefenen.
   Zoom je verder in, dan zie je per eiland ook de volgende les. Onderaan staan de opdrachten nog een keer op een rij. */
const GroteKaart = (() => {
  /* eilanden op de kaart (zelfde plek als in Art.map): midden x, y en de halve hoogte */
  const ISL = { rekenen: [200, 175, 100, 160], taal: [505, 145, 92, 150], spelling: [812, 185, 98, 158], engels: [190, 470, 92, 150], wereld: [505, 480, 98, 158], spellen: [818, 468, 100, 160] };
  const MW = 1000, MH = 650, MIN = 1, MAX = 4.5;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const GROOT = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  const HEEL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#2d2550" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><rect x="8" y="8" width="8" height="8" rx="2" fill="#5fd0ff"/></svg>';
  let S = null;

  /* de volgende les per vak: de eerste open les zonder ster, anders een die nog geen 3 sterren heeft */
  function volgende(sid, p) {
    if (typeof topicsFor !== 'function') return null;
    const ts = topicsFor(sid, p.group), open = App.openTopics(ts, p);
    return ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 1 && App.inGroup(t, p)) || ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 3 && App.inGroup(t, p)) || null;
  }

  /* alles wat er vandaag te doen is */
  function opdrachten(p) {
    const d = p.days[today()] || { q: 0 }, goal = 30, dagKlaar = p.daily === today();
    const av = typeof Avontuur !== 'undefined' && Avontuur.info ? Avontuur.info(p) : null;
    const L = [];
    L.push({ k: 'daily', ic: dagKlaar ? Art.icons.ster : Art.icons.cadeau, t: dagKlaar ? 'Dagopdracht klaar!' : 'Dagopdracht', s: dagKlaar ? 'Morgen wacht er een nieuwe' : '8 vragen · +30 munten', href: dagKlaar ? '' : '#/daily', klaar: dagKlaar, x: 505, y: 352, c: '#ffb020' });
    if (av) L.push({ k: 'avontuur', ic: Ico.kompas, t: av.klaar ? 'Avontuur gered!' : `Avontuur: hoofdstuk ${av.nr}`, s: av.klaar ? 'Begin een nieuwe ronde' : av.kan ? av.titel : `Morgen verder: ${av.titel}`, href: '#/avontuur', klaar: !av.klaar && !av.kan,
      x: ISL[av.s] ? ISL[av.s][0] - ISL[av.s][3] * .72 : 505, y: ISL[av.s] ? ISL[av.s][1] + ISL[av.s][2] * .15 : 60, c: '#ff7a59' });
    if (p.mistakes.length) L.push({ k: 'review', ic: Ico.herhaal, t: 'Fouten oefenen', s: `${p.mistakes.length} ${p.mistakes.length === 1 ? 'vraag' : 'vragen'} om nog eens te proberen`, href: '#/review', x: 62, y: 318, c: '#a259ff' });
    L.push({ k: 'doel', ic: Ico.doel, t: 'Dagdoel', s: `${Math.min(d.q, goal)} van ${goal} vragen`, pct: Math.min(100, d.q / goal * 100), klaar: d.q >= goal, href: '', c: '#22c55e' });
    return L;
  }

  /* pinnen op de kaart: de opdrachten, en bij inzoomen de volgende les per eiland */
  function pinnen(p) {
    const L = opdrachten(p).filter(o => o.x !== undefined).map(o => ({ ...o, soort: 'taak' }));
    SUBJECTS.forEach(s => {
      const i = ISL[s.id], t = i && volgende(s.id, p); if (!t) return;
      const st = p.stars[t.id] || 0;
      L.push({ soort: 'les', k: 'les-' + s.id, ic: Art.icons[s.id], t: t.name, s: st ? `${st} van 3 sterren` : 'Volgende les', href: '#/play/' + t.id, x: i[0] + i[3] * .55, y: i[1] - i[2] * .62, c: s.color });
    });
    return L;
  }
  const pin = o => `<a draggable="false" class="gk-pin ${o.soort === 'les' ? 'gk-les' : 'gk-taak'} ${o.klaar ? 'klaar' : ''}" ${o.href ? `href="${o.href}"` : 'role="img"'} data-k="${o.k}" style="left:${o.x / MW * 100}%;top:${o.y / MH * 100}%;--c:${o.c}" aria-label="${esc(o.t + '. ' + o.s)}">
      <span class="gk-pi"><i>${o.ic}</i>${o.klaar ? `<em>${Ico.mini('vink')}</em>` : ''}</span><span class="gk-pt"><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span></a>`;
  const kaartje = o => `<${o.href ? `a href="${o.href}"` : 'div'} class="gk-card ${o.klaar ? 'klaar' : ''}" style="--c:${o.c}" data-k="${o.k}"><span class="gk-ci">${o.ic}</span>
      <span class="gk-ct"><b>${esc(o.t)}</b><small>${esc(o.s)}</small>${o.pct !== undefined ? `<span class="gk-bar"><span style="width:${o.pct}%"></span></span>` : ''}</span>${o.href ? '<span class="gk-go">Start</span>' : ''}</${o.href ? 'a' : 'div'}>`;

  function open(app) {
    const p = Store.profile; if (!p || S) return;
    const stars = Object.fromEntries(SUBJECTS.map(s => { const ts = topicsFor(s.id, p.group); return [s.id, [ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0), ts.length * 3]]; }));
    const tot = Object.values(stars).reduce((a, [g]) => a + g, 0), max = Object.values(stars).reduce((a, [, m]) => a + m, 0);
    const eerst = !localStorage.getItem('slimzy_gk_hint');
    const ov = h(`<div class="gk" role="dialog" aria-modal="true" aria-label="Grote kaart">
      <div class="gk-view"><div class="gk-layer">${Art.map(stars, p.look)}<div class="gk-pins">${pinnen(p).map(pin).join('')}</div></div></div>
      <header class="gk-top"><button class="gk-x" aria-label="Kaart sluiten">${X}</button><div class="gk-tt"><b>Slimzy-land</b><small><i>${Ico.mini('ster')}</i>${tot} van ${max} sterren</small></div></header>
      <div class="gk-zoom" role="group" aria-label="Zoomen"><button data-z="in" aria-label="Inzoomen">${Ico.zoomin}</button><button data-z="fit" aria-label="Hele kaart">${HEEL}</button><button data-z="uit" aria-label="Uitzoomen">${Ico.zoomuit}</button></div>
      ${eerst ? '<p class="gk-hint">Knijp met twee vingers om in te zoomen. Zoom in om bij elk eiland je volgende les te zien.</p>' : ''}
      <section class="gk-tasks" aria-label="Opdrachten van vandaag"><h2>Vandaag</h2><div class="gk-row">${opdrachten(p).map(kaartje).join('')}</div></section></div>`);
    document.body.appendChild(ov); document.body.classList.add('gk-on');
    const view = $('.gk-view', ov), layer = $('.gk-layer', ov);
    S = { ov, view, layer, s: 1, x: 0, y: 0, bw: 0, bh: 0, ptr: new Map(), moved: false, last: 0 };
    if (eerst) localStorage.setItem('slimzy_gk_hint', '1');

    /* maten: op schaal 1 past de hele kaart tussen de balk boven en de opdrachten onder */
    const pads = () => ({ t: $('.gk-top', ov).offsetHeight + 8, b: $('.gk-tasks', ov).offsetHeight + 8 });
    function measure() {
      const vw = view.clientWidth, vh = view.clientHeight, P = pads(), ah = Math.max(160, vh - P.t - P.b);
      S.bw = Math.min(vw - 16, ah * MW / MH, 1500); S.bh = S.bw * MH / MW;
      layer.style.width = S.bw + 'px'; layer.style.height = S.bh + 'px';
    }
    function clamp() {
      const vw = view.clientWidth, vh = view.clientHeight, P = pads(), lw = S.bw * S.s, lh = S.bh * S.s;
      S.x = lw <= vw ? (vw - lw) / 2 : Math.min(0, Math.max(vw - lw, S.x));
      const top = P.t, bot = vh - P.b;
      S.y = lh <= bot - top ? top + (bot - top - lh) / 2 : Math.min(top, Math.max(bot - lh, S.y));
    }
    function apply(anim) {
      clamp();
      layer.classList.toggle('anim', !!anim);
      layer.style.transform = `translate(${S.x}px, ${S.y}px) scale(${S.s})`;
      layer.style.setProperty('--inv', (1 / S.s).toFixed(4));
      layer.classList.toggle('gk-detail', S.bw * S.s >= 760); layer.classList.toggle('gk-klein', S.bw * S.s < 700);
      $$('[data-z]', ov).forEach(b => b.disabled = b.dataset.z === 'in' ? S.s >= MAX - .01 : b.dataset.z === 'uit' ? S.s <= MIN + .01 : S.s <= MIN + .01);
    }
    /* zoomen rond een punt op het scherm */
    function zoomAt(ns, px, py, anim) {
      ns = Math.min(MAX, Math.max(MIN, ns));
      const r = view.getBoundingClientRect(), vx = px - r.left, vy = py - r.top;
      S.x = vx - (vx - S.x) * ns / S.s; S.y = vy - (vy - S.y) * ns / S.s; S.s = ns; apply(anim);
    }
    const midden = () => { const r = view.getBoundingClientRect(), P = pads(); return [r.left + r.width / 2, r.top + P.t + (r.height - P.t - P.b) / 2]; };
    measure(); S.s = 1; apply();
    /* op een smalle telefoon meteen wat dichterbij: dan zijn de eilanden goed te zien */
    if (view.clientWidth < 600) { const [cx, cy] = midden(); zoomAt(1.5, cx, cy); }
    requestAnimationFrame(() => ov.classList.add('in'));

    /* slepen, knijpen en tikken */
    const dist = () => { const [a, b] = [...S.ptr.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const mid = () => { const [a, b] = [...S.ptr.values()]; return [(a.x + b.x) / 2, (a.y + b.y) / 2]; };
    view.addEventListener('pointerdown', e => {
      if (!S) return;
      if (e.button > 0) return;
      S.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
      if (S.ptr.size === 1) S.moved = false;
      if (S.ptr.size === 2) { S.d0 = dist(); S.s0 = S.s; S.moved = true; }
    });
    view.addEventListener('pointermove', e => {
      if (!S) return;
      const q = S.ptr.get(e.pointerId); if (!q) return;
      const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (S.ptr.size === 2) { const [mx, my] = mid(); zoomAt(S.s0 * dist() / S.d0, mx, my); return; }
      if (!S.moved && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 8) return;
      if (!S.moved) { S.moved = true; try { view.setPointerCapture(e.pointerId); } catch (x) { } }
      S.x += dx; S.y += dy; apply();
    });
    const up = e => { if (!S) return; S.ptr.delete(e.pointerId); if (S.ptr.size === 1) { const q = [...S.ptr.values()][0]; q.x0 = q.x; q.y0 = q.y; } };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') up(e); });
    view.addEventListener('wheel', e => { e.preventDefault(); if (!S) return; zoomAt(S.s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, { passive: false });
    /* tikken: op een pin of eiland ga je erheen, dubbeltik zoomt in */
    view.addEventListener('click', e => {
      if (!S) return;
      if (S.moved) { e.preventDefault(); e.stopPropagation(); return; }
      const now = Date.now(), dbl = now - S.last < 300; S.last = now;
      const pinA = e.target.closest('.gk-pin[href]'), isl = e.target.closest('.isl');
      if (pinA) { e.preventDefault(); Sound.click(); return go(pinA.getAttribute('href')); }
      if (dbl) { clearTimeout(S.tik); return zoomAt(S.s * 1.8, e.clientX, e.clientY, true); }
      if (isl) { clearTimeout(S.tik); S.tik = setTimeout(() => { Sound.click(); go(isl.dataset.go); }, 260); }
    }, true);
    view.addEventListener('dblclick', e => e.preventDefault());
    view.addEventListener('dragstart', e => e.preventDefault());
    ov.addEventListener('gesturestart', e => e.preventDefault());
    $$('[data-z]', ov).forEach(b => b.onclick = () => {
      Sound.click(); const [cx, cy] = midden();
      if (b.dataset.z === 'fit') { S.s = 1; apply(true); } else zoomAt(S.s * (b.dataset.z === 'in' ? 1.6 : 1 / 1.6), cx, cy, true);
    });
    $('.gk-x', ov).onclick = () => { Sound.click(); close(); };
    $$('.gk-tasks a', ov).forEach(a => a.onclick = e => { e.preventDefault(); Sound.click(); go(a.getAttribute('href')); });
    S.key = e => { if (e.key === 'Escape') close(); if (e.key === '+' || e.key === '=') { const [cx, cy] = midden(); zoomAt(S.s * 1.4, cx, cy, true); } if (e.key === '-') { const [cx, cy] = midden(); zoomAt(S.s / 1.4, cx, cy, true); } };
    S.res = () => { const f = S.s; measure(); S.s = f; apply(); };
    S.hash = () => close();
    addEventListener('keydown', S.key); addEventListener('resize', S.res); addEventListener('hashchange', S.hash);
    setTimeout(() => $('.gk-x', ov).focus({ preventScroll: true }), 50);
    const hint = $('.gk-hint', ov); if (hint) setTimeout(() => hint.classList.add('weg'), 5000);
  }
  function go(href) { close(); if (href) App.go(href); }
  function close() {
    if (!S) return; const { ov } = S;
    removeEventListener('keydown', S.key); removeEventListener('resize', S.res); removeEventListener('hashchange', S.hash);
    clearTimeout(S.tik); S = null; document.body.classList.remove('gk-on');
    ov.classList.remove('in'); ov.classList.add('uit'); setTimeout(() => ov.remove(), 220);
  }

  /* op het beginscherm: tik op de kaart (of op de knop Groot) en hij gaat open */
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments), w = $('.map-wrap', m); if (!w || !Store.profile) return r;
    w.insertAdjacentHTML('beforeend', `<button class="map-groot" aria-label="Kaart groot maken">${GROOT}<span>Groot</span></button>`);
    w.classList.add('map-tik');
    const touch = matchMedia('(pointer: coarse)').matches;
    w.addEventListener('click', e => {
      /* met de muis ga je op een eiland meteen naar het vak; met je vinger opent eerst de grote kaart */
      if (!touch && e.target.closest('.isl') && !e.target.closest('.map-groot')) return;
      e.preventDefault(); e.stopPropagation(); Sound.click(); open(this);
    }, true);
    const old = this.cleanup;
    this.cleanup = () => { if (old) old(); close(); };
    return r;
  };
  return { open, close };
})();

/* Slimzy – de grote kaart (in de stijl van een levelkaart).
   Tik op de kaart op het beginscherm: dan opent een kaart over het hele scherm. Een kronkelend pad loopt
   van onder naar boven door de vijf werelden (een per vak). Elke ronde knop is een les: tik erop en je speelt hem.
   Bij elke knop staan je sterren; lessen die nog dicht zijn hebben een slotje. Je figuur staat bij de les die je nu doet.
   Aan de zijkant staan de opdrachten van vandaag. Scrollen met je vinger, inzoomen door te knijpen of met + en -. */
const GroteKaart = (() => {
  const STEP = 134, HEAD = 190, BOTTOM = 150, TOP = 230, MINZ = .6, MAXZ = 2.2;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const GROOT = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>';
  const MIN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 12h12"/></svg>';
  const SLOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="5.5" y="10.5" width="13" height="10" rx="3" fill="#fff"/><circle cx="12" cy="15.5" r="1.8" fill="#9a93b8"/></svg>';
  const STER = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" fill="${c}" stroke="#2d2550" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  /* versiering per wereld (plaatjes uit Pic) en de kleuren van de achtergrond */
  const DECO = { rekenen: ['ballon', 'boom', 'appel', 'zon', 'peer', 'ster'], taal: ['boek', 'boom', 'vlinder', 'uil', 'tulp', 'muis'], spelling: ['kikker', 'tulp', 'slak', 'vlinder', 'eend', 'roos'],
    engels: ['trein', 'vliegtuig', 'boot', 'kroon', 'sleutel', 'auto'], wereld: ['vis', 'boot', 'schildpad', 'zon', 'regenboog', 'olifant'] };
  const BG = { rekenen: ['#ffe9de', '#ffd2bf'], taal: ['#e3efff', '#c9defd'], spelling: ['#f1e6ff', '#e0cdff'], engels: ['#dcf7ef', '#bdeedf'], wereld: ['#fff3d1', '#ffe3a1'] };
  let S = null;

  const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };
  /* vaste "willekeur", zodat de kaart er elke keer hetzelfde uitziet */
  const rng = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  /* alle lessen per wereld, met plek op de kaart (y van boven) */
  function bouw(p, W) {
    const mid = W / 2 + (W < 700 ? 18 : 0), A = Math.min(130, W * .25), worlds = [];
    let yb = BOTTOM;
    SUBJECTS.forEach((s, wi) => {
      const ts = topicsFor(s.id, p.group), open = App.openTopics(ts, p);
      const nu = ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 1) || ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 3);
      const y0 = yb, nodes = ts.map((t, k) => ({ t, k, s, st: p.stars[t.id] || 0, dicht: !open.has(t.id), nu: nu && nu.id === t.id, prev: open.prev[t.id] || '',
        x: mid + A * Math.sin(k * .95 + wi * 1.7), yb: y0 + 40 + k * STEP }));
      yb = y0 + 40 + Math.max(1, ts.length) * STEP + HEAD;
      worlds.push({ s, nodes, y0, y1: yb, got: ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0), max: ts.length * 3 });
    });
    const H = yb + TOP;
    worlds.forEach(w => { w.top = H - w.y1; w.h = w.y1 - w.y0; w.nodes.forEach(n => n.y = H - n.yb); });
    return { worlds, H, mid, A };
  }
  /* een vloeiende lijn door alle punten */
  function lijn(P) {
    if (P.length < 2) return '';
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }

  function opdrachten(p) {
    const dagKlaar = p.daily === today(), av = typeof Avontuur !== 'undefined' && Avontuur.info ? Avontuur.info(p) : null, L = [];
    L.push({ ic: dagKlaar ? Art.icons.ster : Art.icons.cadeau, t: 'Dagopdracht', href: dagKlaar ? '' : '#/daily', badge: dagKlaar ? 'ok' : '!', c: '#ffb020' });
    if (av) L.push({ ic: Ico.kompas, t: 'Avontuur', href: '#/avontuur', badge: !av.klaar && av.kan ? '!' : '', c: '#ff7a59' });
    if (p.mistakes.length) L.push({ ic: Ico.herhaal, t: 'Fouten', href: '#/review', badge: String(Math.min(99, p.mistakes.length)), c: '#a259ff' });
    L.push({ ic: Art.icons.spellen, t: 'Spellen', href: '#/games', badge: '', c: '#e84393' });
    return L;
  }

  function teken(p, W) {
    const K = bouw(p, W), { worlds, H, mid, A } = K, r = rng(7);
    const all = worlds.flatMap(w => w.nodes), pts = [[mid, H - 40], ...all.map(n => [n.x, n.y]), [mid, 120]];
    const ik = all.find(n => n.nu) || null;
    const banden = worlds.map(w => {
      const [a, b] = BG[w.s.id] || ['#eeeeff', '#ddddff'];
      return `<div class="gk2-band" style="top:${w.top}px;height:${w.h + 2}px;background:radial-gradient(rgba(255,255,255,.55) 2px, transparent 3px) 0 0/30px 30px, linear-gradient(${a}, ${b})"><svg class="gk2-golf" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 V18 C 60 0 120 0 200 16 C 280 32 340 30 400 12 V40Z" fill="${a}"/></svg></div>`;
    }).join('');
    /* versiering langs de randen, niet op het pad */
    const deco = worlds.map(w => {
      const L = DECO[w.s.id] || [], out = [], n = Math.max(4, Math.round(w.h / 140)), ruimte = mid - A - 30;
      for (let i = 0; i < n; i++) {
        const y = w.top + 110 + (w.h - 200) * (i + .5) / n + (r() - .5) * 50, links = (i + (r() < .25 ? 1 : 0)) % 2 === 0;
        const sz = Math.round(Math.min(96, Math.max(58, ruimte * 1.05)) * (.8 + r() * .35)), x = links ? -sz * .22 + r() * Math.max(0, ruimte - sz * .6) : W - sz * .78 - r() * Math.max(0, ruimte - sz * .6);
        out.push(`<i class="gk2-deco" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px;--r:${((r() - .5) * 18).toFixed(1)}deg">${Pic(L[i % L.length])}</i>`);
      }
      return out.join('');
    }).join('');
    const bord = w => `<div class="gk2-bord" style="top:${w.top + 30}px;--c:${w.s.color};--d:${shade(w.s.color, -45)}"><i>${Art.icons[w.s.id]}</i><span><b>${esc(w.s.name)}</b><small>${STER('#ffd32a')}${w.got} / ${w.max}</small></span></div>`;
    const knop = n => {
      const kl = n.dicht ? '#b7b2cc' : n.s.color, links = n.x > mid;
      return `<a class="gk2-n ${n.dicht ? 'dicht' : ''} ${n.st === 3 ? 'goud' : ''} ${n.nu ? 'nu' : ''}" ${n.dicht ? `data-prev="${esc(n.prev)}" role="button"` : `href="#/play/${n.t.id}"`} draggable="false"
          style="left:${n.x.toFixed(1)}px;top:${n.y.toFixed(1)}px;--c:${kl};--l:${shade(kl, 60)};--d:${shade(kl, -60)}" aria-label="${esc(n.t.name)}${n.dicht ? ', nog dicht' : `, ${n.st} van 3 sterren`}">
          <span class="gk2-st">${[0, 1, 2].map(i => `<i class="s${i}">${STER(i < n.st ? '#ffd32a' : '#ffffff')}</i>`).join('')}</span>
          <span class="gk2-b">${n.dicht ? SLOT : `<b>${n.k + 1}</b>`}</span>
          <span class="gk2-naam ${n.nu ? 'o' : links ? 'l' : 'r'}">${esc(n.t.name)}</span></a>`;
    };
    const d = lijn(pts);
    const html = `${banden}
      <svg class="gk2-pad" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <path d="${d}" fill="none" stroke="rgba(45,37,80,.14)" stroke-width="46" stroke-linecap="round" transform="translate(0 7)"/>
        <path d="${d}" fill="none" stroke="#fff" stroke-width="42" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#fde3a7" stroke-width="31" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 17" stroke-linecap="round" opacity=".95"/></svg>
      ${deco}${worlds.map(bord).join('')}
      <div class="gk2-start" style="left:${mid}px;top:${H - 40}px">${Art.owl('happy', 70)}<span>Start</span></div>
      <a class="gk2-eind" href="#/games" draggable="false" style="left:${mid}px;top:120px"><i>${Art.icons.spellen}</i><span>Spellen</span></a>
      ${all.map(knop).join('')}
      ${ik ? `<div class="gk2-ik ${ik.x > mid ? 'l' : 'r'}" style="left:${ik.x.toFixed(1)}px;top:${ik.y.toFixed(1)}px">${Art.kid(p.look, 54)}</div>` : ''}`;
    return { html, H, ik };
  }

  function open() {
    const p = Store.profile; if (!p || S) return;
    const tot = SUBJECTS.reduce((a, s) => a + topicsFor(s.id, p.group).reduce((b, t) => b + (p.stars[t.id] || 0), 0), 0);
    const max = SUBJECTS.reduce((a, s) => a + topicsFor(s.id, p.group).length * 3, 0);
    const ov = h(`<div class="gk2" role="dialog" aria-modal="true" aria-label="Kaart">
      <div class="gk2-scroll"><div class="gk2-sizer"><div class="gk2-map"></div></div></div>
      <div class="gk2-hud"><button class="gk2-sterren" aria-label="Naar je les"><i>${STER('#ffd32a')}</i><b>${tot}</b><small>/ ${max}</small></button>
        <button class="gk2-x" aria-label="Kaart sluiten">${X}</button></div>
      <nav class="gk2-side" aria-label="Opdrachten">${opdrachten(p).map(o => `<${o.href ? `a href="${o.href}"` : 'span'} class="gk2-op" style="--c:${o.c}" draggable="false"><span class="gk2-opi">${o.ic}${o.badge ? `<em class="${o.badge === 'ok' ? 'ok' : ''}">${o.badge === 'ok' ? Ico.mini('vink') : o.badge}</em>` : ''}</span><small>${o.t}</small></${o.href ? 'a' : 'span'}>`).join('')}</nav>
      <div class="gk2-zoom"><button data-z="in" aria-label="Inzoomen">${PLUS}</button><button data-z="uit" aria-label="Uitzoomen">${MIN}</button></div></div>`);
    document.body.appendChild(ov); document.body.classList.add('gk-on');
    const sc = $('.gk2-scroll', ov), sizer = $('.gk2-sizer', ov), map = $('.gk2-map', ov);
    S = { ov, sc, sizer, map, z: 1, W: 0, H: 0 };
    function render() {
      S.W = sc.clientWidth; const r = teken(p, S.W); S.H = r.H; S.ik = r.ik;
      map.innerHTML = r.html; map.style.width = S.W + 'px'; map.style.height = S.H + 'px'; size();
    }
    function size() {
      const w = S.W * S.z, hh = S.H * S.z;
      sizer.style.width = Math.max(w, sc.clientWidth) + 'px'; sizer.style.height = hh + 'px';
      map.style.transform = `translate(${Math.max(0, (sc.clientWidth - w) / 2)}px, 0) scale(${S.z})`;
      $$('[data-z]', ov).forEach(b => b.disabled = b.dataset.z === 'in' ? S.z >= MAXZ - .01 : S.z <= MINZ + .01);
    }
    /* zoomen rond een punt op het scherm: wat onder je vingers staat, blijft daar staan */
    function zoom(nz, cx, cy) {
      nz = Math.min(MAXZ, Math.max(MINZ, nz)); if (Math.abs(nz - S.z) < .001) return;
      const r = sc.getBoundingClientRect(); cx = cx === undefined ? r.width / 2 : cx - r.left; cy = cy === undefined ? r.height / 2 : cy - r.top;
      const off = z => Math.max(0, (sc.clientWidth - S.W * z) / 2);
      const mx = (sc.scrollLeft + cx - off(S.z)) / S.z, my = (sc.scrollTop + cy) / S.z;
      S.z = nz; size();
      sc.scrollLeft = mx * nz + off(nz) - cx; sc.scrollTop = my * nz - cy;
    }
    const naarIk = smooth => { const y = S.ik ? S.ik.y : S.H - 300; sc.scrollTo({ top: y * S.z - sc.clientHeight * .55, left: S.ik ? S.ik.x * S.z - sc.clientWidth / 2 : 0, behavior: smooth ? 'smooth' : 'auto' }); };
    render(); naarIk(false);
    requestAnimationFrame(() => ov.classList.add('in'));

    /* knijpen om te zoomen (twee vingers); met één vinger scroll je gewoon */
    let pinch = null;
    sc.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: S.z }; } }, { passive: true });
    sc.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || !pinch || !S) return; e.preventDefault();
      const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      zoom(pinch.z * d / pinch.d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    }, { passive: false });
    sc.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; });
    ['gesturestart', 'gesturechange'].forEach(n => ov.addEventListener(n, e => e.preventDefault()));
    sc.addEventListener('wheel', e => { if (!e.ctrlKey || !S) return; e.preventDefault(); zoom(S.z * Math.exp(-e.deltaY * .01), e.clientX, e.clientY); }, { passive: false });
    $$('[data-z]', ov).forEach(b => b.onclick = () => { Sound.click(); zoom(S.z * (b.dataset.z === 'in' ? 1.35 : 1 / 1.35)); });

    /* tikken op een les, een opdracht of het einde */
    ov.addEventListener('click', e => {
      if (!S) return;
      const a = e.target.closest('a[href]');
      if (a && ov.contains(a)) { e.preventDefault(); Sound.click(); return go(a.getAttribute('href')); }
      const d = e.target.closest('.gk2-n.dicht');
      if (d) { if (Sound.bad) Sound.bad(); toast(d.dataset.prev ? `Haal eerst een ster bij "${d.dataset.prev}"` : 'Deze les is nog dicht', 2600); d.classList.remove('wiebel'); void d.offsetWidth; d.classList.add('wiebel'); }
    });
    ov.addEventListener('dragstart', e => e.preventDefault());
    $('.gk2-x', ov).onclick = e => { e.stopPropagation(); Sound.click(); close(); };
    $('.gk2-sterren', ov).onclick = () => { Sound.click(); naarIk(true); };
    S.key = e => { if (e.key === 'Escape') close(); };
    let rt; S.res = () => { clearTimeout(rt); rt = setTimeout(() => { if (!S) return; const f = sc.scrollTop / Math.max(1, S.H * S.z); render(); sc.scrollTop = f * S.H * S.z; }, 150); };
    S.hash = () => close();
    addEventListener('keydown', S.key); addEventListener('resize', S.res); addEventListener('hashchange', S.hash);
  }
  function go(href) { close(); if (href) App.go(href); }
  function close() {
    if (!S) return; const { ov } = S;
    removeEventListener('keydown', S.key); removeEventListener('resize', S.res); removeEventListener('hashchange', S.hash);
    S = null; document.body.classList.remove('gk-on');
    ov.classList.remove('in'); ov.classList.add('uit'); setTimeout(() => ov.remove(), 260);
  }

  /* op het beginscherm: tik op de kaart (of op de knop) en de grote kaart gaat open */
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments), w = $('.map-wrap', m); if (!w || !Store.profile) return r;
    w.insertAdjacentHTML('beforeend', `<button class="map-groot" aria-label="Grote kaart openen">${GROOT}<span>Kaart</span></button>`);
    w.classList.add('map-tik');
    const touch = matchMedia('(pointer: coarse)').matches;
    w.addEventListener('click', e => {
      /* met de muis ga je op een eiland meteen naar het vak; met je vinger opent de grote kaart */
      if (!touch && e.target.closest('.isl') && !e.target.closest('.map-groot')) return;
      e.preventDefault(); e.stopPropagation(); Sound.click(); open();
    }, true);
    const old = this.cleanup;
    this.cleanup = () => { if (old) old(); close(); };
    return r;
  };
  return { open, close };
})();

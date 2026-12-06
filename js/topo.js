/* Slimzy – Topografie: echte kaarten, en jij wijst aan waar iets ligt.
   Kaarten: Nederland (provincies, steden, wateren), Europa (landen, hoofdsteden) en de wereld
   (werelddelen, oceanen). Drie manieren: Leren (alle namen staan erbij), Oefenen (10 vragen) en
   Race (zoveel mogelijk goed in 60 seconden). Inzoomen en schuiven kan met twee vingers of de knoppen. */
const Topo = (() => {
  const D = TOPODATA;
  const MODES = [
    { id: 'prov', map: 'nl', name: 'Provincies', g: 5, kind: 'area', vraag: n => `Waar ligt <b>${n}</b>?` },
    { id: 'hoofd', map: 'nl', name: 'Hoofdsteden van de provincies', g: 5, kind: 'dot', vraag: n => `Waar ligt <b>${n}</b>?` },
    { id: 'steden', map: 'nl', name: 'Steden van Nederland', g: 6, kind: 'dot', vraag: n => `Waar ligt <b>${n}</b>?` },
    { id: 'water', map: 'nl', name: 'Wateren', g: 6, kind: 'water', vraag: n => `Waar is <b>${n === 'Rijn' || n === 'Lek' || n === 'Waal' || n === 'Maas' || n === 'IJssel' ? 'de ' + n : 'het ' + n}</b>?`.replace('het Noordzee', 'de Noordzee').replace('het Waddenzee', 'de Waddenzee') },
    { id: 'delen', map: 'wereld', name: 'Werelddelen', g: 5, kind: 'area', vraag: n => `Waar ligt <b>${n}</b>?` },
    { id: 'oce', map: 'wereld', name: 'Oceanen', g: 6, kind: 'ocean', vraag: n => `Waar is de <b>${n}</b>?` },
    { id: 'eu', map: 'eu', name: 'Landen van Europa', g: 7, kind: 'area', vraag: n => `Waar ligt <b>${n}</b>?` },
    { id: 'euhoofd', map: 'eu', name: 'Hoofdsteden van Europa', g: 7, kind: 'dot', vraag: n => `Waar ligt <b>${n}</b>?` }
  ];
  const PAL = ['#ffb4a2', '#ffd6a5', '#fdffb6', '#caffbf', '#f7c6a3', '#e2c2ff', '#bdb2ff', '#ffc6ff', '#ffe0a3', '#b9fbc0', '#ffcad4', '#d8f2b0'];
  const SEA = '#a9dcf7', REST = '#ece6d6', LAKE = '#7cc4f0';

  /* wat je kunt aanwijzen in elke modus */
  const items = md => {
    const m = D[md.map];
    if (md.id === 'prov') return m.provs.map(x => ({ n: x.n }));
    if (md.id === 'hoofd') return m.cities.filter(c => c.h).map(c => ({ n: c.n, tip: `${c.n} is de hoofdstad van ${c.p}.` }));
    if (md.id === 'steden') return m.cities.map(c => ({ n: c.n, tip: `${c.n} ligt in ${c.p}.` }));
    if (md.id === 'water') return m.water.map(w => ({ n: w.n }));
    if (md.id === 'eu') return m.landen.map(x => ({ n: x.n }));
    if (md.id === 'euhoofd') return m.caps.map(c => ({ n: c.n, tip: `${c.n} is de hoofdstad van ${c.land}.` }));
    if (md.id === 'delen') return m.delen.map(x => ({ n: x.n }));
    if (md.id === 'oce') return m.oce.map(x => ({ n: x.n }));
    return [];
  };

  /* oceanen: welke oceaan hoort bij een plek op zee (wereldkaart: lengte- en breedtegraad terugrekenen) */
  const oceaan = (x, y) => {
    const m = D.wereld, lon = x / m.w * 360 - 180, lat = 84 - y / m.w * 360;
    if (lat > 66) return 'Noordelijke IJszee';
    if (lat < -58) return 'Zuidelijke Oceaan';
    if (lat > 30 && lat < 46 && lon > -6 && lon < 42) return null; /* Middellandse Zee en Zwarte Zee */
    if (lat > 36 && lon > 45 && lon < 60) return null; /* Kaspische Zee */
    if (lat > 50 && lon > 0 && lon < 40) return 'Atlantische Oceaan'; /* Noordzee en Oostzee horen bij de Atlantische */
    const westA = lat >= 8 ? -78 - Math.min(1, (lat - 8) / 17) * 22 : -70;
    if (lon > westA && lon < 20) return 'Atlantische Oceaan';
    if (lon >= 20 && lon < (lat < -10 ? 147 : lat < 8 ? 125 : 100) && lat < 31) return 'Indische Oceaan';
    if (lon <= westA || lon >= 100) return 'Stille Oceaan';
    return null;
  };

  /* ---------- de kaart tekenen ---------- */
  function svgMap(md, opts = {}) {
    const m = D[md.map], lab = opts.labels;
    let s = `<rect class="tp-sea" x="-2000" y="-2000" width="${m.w + 4000}" height="${m.h + 4000}" fill="${SEA}" data-sea="1"/>`;
    if (md.map === 'nl') {
      s += `<path d="${m.buren}" fill="${REST}" class="tp-rest"/>`;
      const zee = m.water.filter(w => w.t === 'zee'), meer = m.water.filter(w => w.t === 'meer'), riv = m.water.filter(w => w.t === 'rivier');
      if (md.id === 'water') s += zee.map(w => `<path d="${w.d}" fill="${SEA}" class="tp-hit tp-zee" data-id="${esc(w.n)}"/>`).join('');
      s += m.provs.map((p, i) => `<path d="${p.d}" fill="${PAL[i % PAL.length]}" class="tp-land ${md.id === 'prov' ? 'tp-hit' : ''}" ${md.id === 'prov' ? `data-id="${esc(p.n)}"` : ''}/>`).join('');
      s += meer.map(w => `<path d="${w.d}" fill="${LAKE}" class="tp-meer ${md.id === 'water' ? 'tp-hit' : ''}" ${md.id === 'water' ? `data-id="${esc(w.n)}"` : ''}/>`).join('');
      s += riv.map(w => `<path d="${w.d}" fill="none" stroke="${LAKE}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" class="tp-riv" data-r="${esc(w.n)}"/>`).join('');
      if (md.id === 'water') s += riv.map(w => `<path d="${w.d}" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round" class="tp-hit tp-rivhit" data-id="${esc(w.n)}"/>`).join('');
      const cs = md.id === 'hoofd' ? m.cities.filter(c => c.h) : md.id === 'steden' ? m.cities : [];
      s += cs.map(c => `<g class="tp-dot" data-id="${esc(c.n)}" transform="translate(${c.x} ${c.y})"><circle r="6" fill="#fff" stroke="#2d2550" stroke-width="2.6"/></g>`).join('');
      if (lab) {
        s += m.provs.map(p => lab === 'all' || md.id === 'prov' ? `<text class="tp-lab" x="${p.l[0]}" y="${p.l[1]}">${esc(p.n)}</text>` : '').join('');
        if (md.id === 'water') s += m.water.filter(w => w.l).map(w => `<text class="tp-lab tp-wlab" x="${w.l[0]}" y="${w.l[1]}">${esc(w.n)}</text>`).join('');
        s += cs.map(c => `<text class="tp-lab tp-clab" x="${c.x + 9}" y="${c.y + 4}" text-anchor="start">${esc(c.n)}</text>`).join('');
      }
    } else if (md.map === 'eu') {
      s += `<path d="${m.rest}" fill="${REST}" class="tp-rest"/>`;
      s += m.landen.map((l, i) => `<path d="${l.d}" fill="${PAL[(i * 5) % PAL.length]}" class="tp-land ${md.id === 'eu' ? 'tp-hit' : ''}" ${md.id === 'eu' ? `data-id="${esc(l.n)}"` : ''}/>`).join('');
      /* kleine landen krijgen een grotere tikplek */
      if (md.id === 'eu') s += m.landen.filter(l => l.k < 900).map(l => `<circle cx="${l.l[0]}" cy="${l.l[1]}" r="13" fill="transparent" class="tp-hit tp-small" data-id="${esc(l.n)}"/>`).join('');
      if (md.id === 'euhoofd') s += m.caps.map(c => `<g class="tp-dot" data-id="${esc(c.n)}" transform="translate(${c.x} ${c.y})"><circle r="6" fill="#fff" stroke="#2d2550" stroke-width="2.6"/></g>`).join('');
      if (lab) {
        if (md.id === 'eu') s += m.landen.map(l => `<text class="tp-lab ${l.k < 2500 ? 'tp-mini' : ''}" x="${l.l[0]}" y="${l.l[1]}">${esc(l.n)}</text>`).join('');
        if (md.id === 'euhoofd') s += m.caps.map(c => `<text class="tp-lab tp-clab" x="${c.x + 9}" y="${c.y + 4}" text-anchor="start">${esc(c.n)}</text>`).join('');
      }
    } else {
      s += m.delen.map((d, i) => `<path d="${d.d}" fill="${PAL[(i * 3 + 1) % PAL.length]}" class="tp-land ${md.id === 'delen' ? 'tp-hit' : ''}" ${md.id === 'delen' ? `data-id="${esc(d.n)}"` : ''}/>`).join('');
      if (lab) {
        if (md.id === 'delen') s += m.delen.map(d => `<text class="tp-lab tp-big" x="${d.l[0]}" y="${d.l[1]}">${esc(d.n)}</text>`).join('');
        if (md.id === 'oce') s += m.oce.map(o => `<text class="tp-lab tp-wlab tp-big" x="${o.l[0]}" y="${o.l[1]}">${esc(o.n)}</text>`).join('');
      }
    }
    s += '<g class="tp-fx"></g>';
    return `<svg class="tp-svg" viewBox="0 0 ${m.w} ${m.h}" style="aspect-ratio:${m.w}/${m.h}" preserveAspectRatio="xMidYMid meet">${s}</svg>`;
  }

  /* ---------- inzoomen, schuiven en tikken ---------- */
  function mapCtl(box, md, onTap) {
    const svg = $('svg', box), m = D[md.map];
    const full = { x: 0, y: 0, w: m.w, h: m.h };
    let vb = { ...full };
    const set = () => { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); svg.style.setProperty('--z', (m.w / vb.w).toFixed(3)); };
    const clampVb = () => {
      vb.w = Math.max(m.w / 8, Math.min(m.w, vb.w)); vb.h = vb.w * m.h / m.w;
      vb.x = Math.max(-m.w * .05, Math.min(m.w * 1.05 - vb.w, vb.x)); vb.y = Math.max(-m.h * .05, Math.min(m.h * 1.05 - vb.h, vb.y));
    };
    const pt = (cx, cy) => { const r = svg.getBoundingClientRect(), sc = Math.min(r.width / vb.w, r.height / vb.h), ox = (r.width - vb.w * sc) / 2, oy = (r.height - vb.h * sc) / 2; return { x: vb.x + (cx - r.left - ox) / sc, y: vb.y + (cy - r.top - oy) / sc, sc }; };
    const zoom = (f, cx, cy) => { const r = svg.getBoundingClientRect(); const c = pt(cx ?? r.left + r.width / 2, cy ?? r.top + r.height / 2); const nw = vb.w / f; vb.x = c.x - (c.x - vb.x) * (nw / vb.w); vb.y = c.y - (c.y - vb.y) * (nw / vb.w); vb.w = nw; clampVb(); set(); };
    const ps = new Map(); let start = null, moved = false, pinch = null;
    svg.addEventListener('pointerdown', e => { svg.setPointerCapture && svg.setPointerCapture(e.pointerId); ps.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ps.size === 1) { start = { x: e.clientX, y: e.clientY, vb: { ...vb } }; moved = false; } else if (ps.size === 2) { const [a, b] = [...ps.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), w: vb.w }; moved = true; } });
    svg.addEventListener('pointermove', e => {
      if (!ps.has(e.pointerId)) return; ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ps.size === 2 && pinch) { const [a, b] = [...ps.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 10) { const f = vb.w / (pinch.w * pinch.d / d); zoom(f, (a.x + b.x) / 2, (a.y + b.y) / 2); } return; }
      if (ps.size === 1 && start) { const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.hypot(dx, dy) > 8) moved = true; if (moved && vb.w < m.w - 1) { const sc = pt(0, 0).sc; vb.x = start.vb.x - dx / sc; vb.y = start.vb.y - dy / sc; clampVb(); set(); } }
    });
    const up = e => {
      if (!ps.has(e.pointerId)) return; ps.delete(e.pointerId);
      if (ps.size < 2) pinch = null;
      if (ps.size === 0) { if (!moved && start && e.type === 'pointerup') tap(e); start = null; }
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : .8, e.clientX, e.clientY); }, { passive: false });
    function tap(e) {
      const p = pt(e.clientX, e.clientY);
      /* stippen: de dichtstbijzijnde binnen een vinger-breedte */
      const dots = $$('.tp-dot', svg);
      if (dots.length) {
        let best = null, bd = 1e9;
        dots.forEach(g => { const t = g.transform.baseVal.consolidate(); if (!t) return; const dx = t.matrix.e - p.x, dy = t.matrix.f - p.y, d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = g; } });
        if (best && bd * p.sc < 30) return onTap(best.dataset.id, best, p);
        return onTap(null, null, p);
      }
      if (md.kind === 'ocean') { const land = document.elementFromPoint(e.clientX, e.clientY); return onTap(land && land.classList.contains('tp-land') ? null : oceaan(p.x, p.y), null, p); }
      const els = document.elementsFromPoint(e.clientX, e.clientY);
      const hit = els.find(el => el.classList && el.classList.contains('tp-small')) || els.find(el => el.dataset && el.dataset.id && svg.contains(el));
      onTap(hit ? hit.dataset.id : null, hit, p);
    }
    set();
    return {
      zoom, reset: () => { vb = { ...full }; set(); }, pt,
      focus: (x, y) => { if (vb.w >= m.w - 1) return; vb.x = x - vb.w / 2; vb.y = y - vb.h / 2; clampVb(); set(); }
    };
  }

  /* ---------- het spel ---------- */
  const bestOf = (p, id) => (p.topoBest || {})[id] || 0;
  function start(stage, ctx) {
    const p = ctx.p; let alive = true, timer = 0, ctl = null;
    const stop = () => { alive = false; clearInterval(timer); Speech.stop(); };
    const menu = () => {
      clearInterval(timer);
      const rec = MODES.filter(md => md.g <= p.group);
      stage.innerHTML = `<div class="tp-menu pop-in"><div class="tp-mhead"><span class="tp-mic">${Ico.wereldbol}</span><div><h2>Topografie</h2><p>Kies een kaart. Tik op de plek die Olli vraagt. Inzoomen kan met twee vingers of met de knoppen.</p></div></div>
        ${['nl', 'wereld', 'eu'].map(mp => `<h3 class="tp-mh">${{ nl: 'Nederland', eu: 'Europa', wereld: 'De wereld' }[mp]}</h3><div class="tp-modes">${MODES.filter(md => md.map === mp).map(md => `<button class="tp-mode ${md.g <= p.group ? '' : 'later'}" data-m="${md.id}"><b>${md.name}</b><small>${items(md).length} plekken${md.g > p.group ? ` · vanaf groep ${md.g}` : ''}</small>${bestOf(p, md.id) ? `<em>Record ${bestOf(p, md.id)}</em>` : ''}</button>`).join('')}</div>`).join('')}</div>`;
      $$('.tp-mode', stage).forEach(b => b.onclick = () => { Sound.click(); pickHow(MODES.find(x => x.id === b.dataset.m)); });
      if (rec.length && !(p.topoBest && Object.keys(p.topoBest).length)) $(`.tp-mode[data-m="${rec[0].id}"]`, stage).classList.add('tip');
    };
    const pickHow = md => {
      stage.innerHTML = `<div class="tp-how pop-in"><h2>${esc(md.name)}</h2><div class="tp-hows">
        <button class="tp-hb" data-h="leer"><b>Leren</b><small>Bekijk de kaart met alle namen. Tik ergens op om de naam te horen.</small></button>
        <button class="tp-hb" data-h="oefen"><b>Oefenen</b><small>10 vragen in je eigen tempo. Fout? Dan zie je waar het wel ligt.</small></button>
        <button class="tp-hb race" data-h="race"><b>Race</b><small>Zoveel mogelijk goed in 60 seconden. Haal jij een record?${bestOf(p, md.id) ? ` Nu: ${bestOf(p, md.id)}` : ''}</small></button></div>
        <button class="btn" id="tpback">Andere kaart</button></div>`;
      $$('.tp-hb', stage).forEach(b => b.onclick = () => { Sound.click(); b.dataset.h === 'leer' ? leren(md) : play(md, b.dataset.h === 'race'); });
      $('#tpback', stage).onclick = () => { Sound.click(); menu(); };
    };
    const frame = (md, top) => {
      stage.innerHTML = `<div class="tp-play"><div class="tp-top">${top}</div><div class="tp-mapw tp-${md.map}">${svgMap(md, { labels: md._labels })}
        <div class="tp-zoom"><button class="round-btn" id="tpzi" aria-label="Inzoomen">+</button><button class="round-btn" id="tpzo" aria-label="Uitzoomen">&minus;</button><button class="round-btn" id="tpzr" aria-label="Hele kaart"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
        <div class="tp-name" id="tpname"></div></div></div>`;
      $('#tpzi', stage).onclick = () => ctl.zoom(1.5); $('#tpzo', stage).onclick = () => ctl.zoom(1 / 1.5); $('#tpzr', stage).onclick = () => ctl.reset();
    };
    const fxSvg = () => $('.tp-fx', stage);
    const center = (md, id) => {
      const m = D[md.map];
      const c = (m.cities || []).find(x => x.n === id) || (m.caps || []).find(x => x.n === id);
      if (c) return [c.x, c.y];
      const a = (m.provs || []).concat(m.landen || [], m.delen || [], m.water || [], m.oce || []).find(x => x.n === id);
      return a && a.l ? a.l : null;
    };
    const mark = (md, id, good) => {
      const svg = $('svg', stage); if (!svg || !id) return;
      $$(`[data-id="${CSS.escape(id)}"]:not(.tp-small)`, svg).forEach(el => el.classList.add(good ? 'tp-good' : 'tp-bad'));
      $$(`.tp-riv[data-r="${CSS.escape(id)}"]`, svg).forEach(el => el.classList.add(good ? 'tp-good' : 'tp-bad'));
      const c = center(md, id); if (!c) return;
      const dot = (D[md.map].cities || D[md.map].caps || []).some(x => x.n === id) && md.kind === 'dot';
      fxSvg().insertAdjacentHTML('beforeend', `<g class="tp-flag ${good ? 'good' : 'bad'}" transform="translate(${c[0]} ${c[1]})">${dot || md.kind === 'ocean' ? `<circle r="14" class="tp-ring"/>` : ''}<text y="${dot ? -14 : 0}">${esc(id)}</text></g>`);
      if (!good) ctl.focus(c[0], c[1]);
    };
    const leren = md => {
      frame({ ...md, _labels: 'all' }, `<button class="round-btn" id="tpx" aria-label="Terug"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="tp-q"><b>${esc(md.name)}</b><small>Tik op een plek om de naam te horen</small></div><button class="btn play" id="tpgo">Oefenen</button>`);
      ctl = mapCtl($('.tp-mapw', stage), md, id => { if (!id) return; Speech.speak(id, 'nl-NL', .9); const n = $('#tpname', stage); n.textContent = id; n.classList.remove('show'); void n.offsetWidth; n.classList.add('show'); });
      $('#tpx', stage).onclick = () => pickHow(md); $('#tpgo', stage).onclick = () => play(md, false);
    };
    function play(md, race) {
      const all = items(md); let bag = [], q = null, i = 0, good = 0, wrong = [], busy = false, left = 60;
      const N = race ? 999 : Math.min(10, all.length);
      const next = () => {
        if (!alive) return;
        if (!race && i >= N) return done();
        if (!bag.length) bag = shuffle(all).filter(x => !q || x.n !== q.n);
        q = bag.pop(); busy = false;
        $('#tpq', stage).innerHTML = md.vraag(q.n);
        $('#tpn', stage).textContent = race ? `${good} goed` : `${i + 1} / ${N}`;
        Speech.speak(plain(md.vraag(q.n)), 'nl-NL', .95);
      };
      const plain = s => s.replace(/<[^>]+>/g, '');
      frame(md, `<button class="round-btn" id="tpx" aria-label="Stoppen">${Art.icons.kruis}</button><div class="tp-q"><span id="tpq"></span><small id="tpn"></small></div>${race ? `<span class="tp-timer"><b id="tpt">60</b><small>sec</small></span>` : `<button class="round-btn tp-spk" id="tpspk" aria-label="Voorlezen">${Ico.luidspreker}</button>`}`);
      ctl = mapCtl($('.tp-mapw', stage), md, (id, el, pt) => {
        if (busy || !q) return; busy = true;
        const ok = id === q.n;
        if (ok) { good++; p.topoGoed = (p.topoGoed || 0) + 1; Sound.good(); Haptic && Haptic.go && Haptic.go(15); mark(md, q.n, true); }
        else {
          Sound.bad(); wrong.push(q.n);
          if (id) mark(md, id, false); else { fxSvg().insertAdjacentHTML('beforeend', `<g class="tp-flag bad" transform="translate(${pt.x} ${pt.y})"><circle r="9" class="tp-ring"/></g>`); }
          mark(md, q.n, true);
          if (q.tip && !race) { const n = $('#tpname', stage); n.textContent = q.tip; n.classList.remove('show'); void n.offsetWidth; n.classList.add('show'); }
        }
        i++;
        setTimeout(() => { if (!alive || !$('.tp-fx', stage)) return; $$('.tp-good, .tp-bad', stage).forEach(x => x.classList.remove('tp-good', 'tp-bad')); fxSvg().innerHTML = ''; if (!ok && !race) ctl.reset(); next(); }, ok ? (race ? 450 : 800) : (race ? 1000 : 2000));
      });
      $('#tpx', stage).onclick = () => { stop(); alive = true; menu(); };
      const sp = $('#tpspk', stage); if (sp) sp.onclick = () => q && Speech.speak(plain(md.vraag(q.n)), 'nl-NL', .95, sp);
      if (race) timer = setInterval(() => { left--; const t = $('#tpt', stage); if (t) { t.textContent = left; t.parentElement.classList.toggle('low', left <= 10); } if (left <= 0) { clearInterval(timer); busy = true; done(); } }, 1000);
      const done = () => {
        clearInterval(timer); Speech.stop();
        const score = race ? good : good;
        p.topoBest = p.topoBest || {};
        const rec = score > (p.topoBest[md.id] || 0); if (rec) p.topoBest[md.id] = score;
        Store.save();
        ctx.end(score, race ? 'goed in 60 seconden' : `van de ${N} goed`);
        if (wrong.length) { const ov = $('.overlay .panel', stage); if (ov) ov.insertAdjacentHTML('beforeend', `<p class="tp-oops">Nog eens oefenen: <b>${[...new Set(wrong)].slice(0, 6).map(esc).join(', ')}</b></p>`); }
        const ag = $('#gagain', stage); if (ag) ag.onclick = () => { Sound.click(); alive = true; pickHow(md); };
      };
      next();
    }
    menu();
    return stop;
  }

  Art.game.topo = Ico.wereldbol;
  GAMES.push({ id: 'topo', name: 'Topografie', icon: '', color: '#2bb3a3', subjects: ['wereld'], desc: 'Echte kaarten! Wijs provincies, steden, landen en oceanen aan.', coinRate: 1.2, start });
  return { MODES, items, oceaan };
})();

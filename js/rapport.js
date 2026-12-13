/* Slimzy – uitgebreid rapport in het ouderportaal (tabblad Rapport)
   Laat ouders alles zien: hoeveel, hoe goed, wanneer, per vak en onderwerp, fouten, rondes, toetsen, spellen en beloningen.
   Houdt daarvoor ook bij: op welk uur er geoefend wordt (days[d].h) en een logboek van de laatste rondes (p.log). */

/* ---------- extra bijhouden ---------- */
(function () {
  const _rec = App.recordAnswer;
  App.recordAnswer = function (tid, ok, q) {
    _rec.call(this, tid, ok, q);
    try { const d = App.day(), h = d.h || (d.h = {}), u = new Date().getHours(); h[u] = (h[u] || 0) + 1; } catch (e) { }
  };
  const _fin = Quiz.prototype.finish;
  Quiz.prototype.finish = function () {
    const p = this.p || Store.profile, o = this.o || {};
    try {
      if (p && this.count) {
        const secs = Math.round((Date.now() - this.start) / 1000), pct = this.right / this.count;
        const st = o.mode === 'toets' ? null : pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .55 ? 1 : 0;
        p.log = (p.log || []).concat([{ ts: Date.now(), tid: o.topicId || null, m: o.mode || 'les', r: this.right, n: this.count, s: secs, st, lv: this.lvl || null }]).slice(-150);
      }
    } catch (e) { }
    return _fin.call(this);
  };
})();

const Rapport = (() => {
  const SS = 'slimzy-rper', PER = [[7, '7 dagen'], [30, '30 dagen'], [90, '3 maanden'], [0, 'Alles']];
  const MODE = { les: 'Les', daily: 'Dagopdracht', review: 'Fouten oefenen', toets: 'Toetstraining', lezen: 'Leeshoek', avontuur: 'Avontuur' };
  const WD = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
  const SEQ = ['#f1eff8', '#ddd3ff', '#b7a3ff', '#8c6cf7', '#5b39d6'];
  const pc = (r, n) => n ? Math.round(r / n * 100) : null;
  const nlDate = (d, o = { day: 'numeric', month: 'short' }) => new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('nl-NL', o);
  const mins = s => Math.round((s || 0) / 60);
  const dur = s => { const m = mins(s); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} u ${m % 60} min`; };
  const plain = html => { const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/<\/(div|p|li)>/gi, ' '); return d.textContent.replace(/\s+/g, ' ').trim(); };
  const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  const tipA = t => ` data-tip="${esc(t)}" tabindex="0"`;
  const arr = up => `<svg class="rp-arr" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? 'M5 1.5 L9 7.5 H1Z' : 'M5 8.5 L9 2.5 H1Z'}"/></svg>`;
  const delta = (a, b, unit = '') => {
    if (a == null || b == null) return '';
    const d = a - b; if (!d) return `<span class="rp-cmp gelijk" title="Gelijk aan de periode ervoor">=</span>`;
    return `<span class="rp-cmp ${d > 0 ? 'op' : 'neer'}" title="Vergeleken met de periode ervoor">${arr(d > 0)}${Math.abs(d)}${unit}</span>`;
  };
  const V = { top: { w: 'Uitstekend', c: 'top' }, goed: { w: 'Goed', c: 'goed' }, vold: { w: 'Voldoende', c: 'vold' }, matig: { w: 'Aandacht', c: 'matig' }, none: { w: 'Geen oordeel', c: 'none' } };

  /* ---------- rekenwerk ---------- */
  function range(p, n) {
    if (!n) {
      const first = Object.keys(p.days || {}).filter(d => (p.days[d].q || p.days[d].t || p.days[d].u)).sort()[0];
      n = first ? Math.min(730, dayNo() - dayNo(new Date(first + 'T12:00:00Z').getTime()) + 1) : 1;
    }
    return Array.from({ length: n }, (_, i) => dateOf(dayNo() - (n - 1 - i)));
  }
  function agg(p, dates) {
    const a = { q: 0, r: 0, t: 0, u: 0, act: 0, tp: {}, h: Array(24).fill(0), wd: Array(7).fill(0), best: null };
    dates.forEach(d => {
      const x = p.days[d]; if (!x) return;
      a.q += x.q || 0; a.r += x.r || 0; a.t += x.t || 0; a.u += x.u || 0;
      if (x.q || x.t) a.act++;
      if (x.q && (!a.best || x.q > a.best[1])) a.best = [d, x.q];
      a.wd[(new Date(d + 'T12:00:00').getDay() + 6) % 7] += x.q || 0;
      Object.entries(x.tp || {}).forEach(([t, [r, w]]) => { const s = a.tp[t] || (a.tp[t] = [0, 0]); s[0] += r; s[1] += w; });
      Object.entries(x.h || {}).forEach(([u, n]) => { a.h[+u] += n; });
    });
    return a;
  }
  function streaks(p) {
    const ds = Object.keys(p.days || {}).filter(d => p.days[d].q > 0).map(d => dayNo(new Date(d + 'T12:00:00Z').getTime())).sort((a, b) => a - b);
    let best = 0, run = 0, prev = null;
    ds.forEach(n => { run = prev !== null && n === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = n; });
    return { best, cur: p.streak && (p.streak.last === today() || p.streak.last === dateOf(dayNo() - 1)) ? p.streak.count : 0 };
  }
  function lastSeen(p) {
    const ls = {};
    Object.keys(p.days || {}).sort().forEach(d => Object.keys(p.days[d].tp || {}).forEach(t => { ls[t] = d; }));
    (p.log || []).forEach(l => { if (l.tid) { const d = new Date(l.ts).toISOString().slice(0, 10); if (!ls[l.tid] || ls[l.tid] < d) ls[l.tid] = d; } });
    return ls;
  }
  function weeks(p, k) {
    const ws = weekStart();
    return Array.from({ length: k }, (_, i) => {
      const s = ws - (k - 1 - i) * 7, ds = Array.from({ length: 7 }, (_, j) => dateOf(s + j)).filter(d => d <= today());
      const a = agg(p, ds); return { lab: nlDate(dateOf(s)), from: dateOf(s), q: a.q, r: a.r, t: a.t };
    });
  }

  /* ---------- grafieken (eigen html/svg, met tik- en hovertekst) ---------- */
  function barsStack(items, { label = x => x.lab, every = 1 } = {}) {
    const max = Math.max(5, ...items.map(x => x.q));
    const nice = max <= 10 ? 10 : max <= 25 ? 25 : max <= 50 ? 50 : Math.ceil(max / 50) * 50;
    return `<div class="rp-chart"><div class="rp-yax"><span>${nice}</span><span>${Math.round(nice / 2)}</span><span>0</span></div>
      <div class="rp-cols" style="--n:${items.length}">${items.map((x, i) => `<div class="rp-col"${tipA(`${x.tip || x.lab}: ${x.q} vragen${x.q ? `, ${x.r} goed (${pc(x.r, x.q)}%)` : ''}${x.t ? `, ${mins(x.t)} min` : ''}`)}>
        <div class="rp-stack" style="height:${x.q / nice * 100}%">${x.q - x.r ? `<i class="w" style="flex:${x.q - x.r}"></i>` : ''}${x.r ? `<i class="r" style="flex:${x.r}"></i>` : ''}</div>
        <small>${i % every === 0 ? label(x) : ''}</small></div>`).join('')}</div></div>
      <p class="rp-leg"><span><i class="r"></i>goed</span><span><i class="w"></i>fout</span></p>`;
  }
  function lineAcc(items, every = 1, cw = 360) {
    const W = Math.max(300, Math.min(1000, cw)), H = 170, L = 34, R = 10, T = 12, B = 26, n = items.length;
    const xs = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1)), ys = v => T + (100 - v) * (H - T - B) / 100;
    let path = '', on = false;
    items.forEach((x, i) => { if (x.q >= 3) { const v = pc(x.r, x.q); path += `${on ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(v).toFixed(1)} `; on = true; } else on = false; });
    const pts = items.map((x, i) => x.q >= 3 ? `<g class="rp-pt"${tipA(`${x.tip || x.lab}: ${pc(x.r, x.q)}% goed (${x.q} vragen)`)}><circle cx="${xs(i)}" cy="${ys(pc(x.r, x.q))}" r="12" fill="transparent" stroke="none"/><circle cx="${xs(i)}" cy="${ys(pc(x.r, x.q))}" r="4.5" class="rp-dot"/></g>` : '').join('');
    const grid = [0, 50, 80, 100].map(v => `<line x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}" class="${v === 80 ? 'doel' : ''}"/><text x="${L - 6}" y="${ys(v) + 4}" text-anchor="end">${v}%</text>`).join('');
    const labs = items.map((x, i) => i % every === 0 ? `<text x="${xs(i)}" y="${H - 6}" text-anchor="middle">${esc(x.lab)}</text>` : '').join('');
    return `<svg class="rp-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="Percentage goed per periode">${grid}${labs}<path d="${path}"/>${pts}</svg>
      <p class="rp-leg"><span><i class="ln"></i>% goed</span><span><i class="doel"></i>80%: dit gaat echt goed</span></p>`;
  }
  function heat(p) {
    const ws = weekStart(), start = ws - 11 * 7, cells = [];
    for (let i = 0; i < 84; i++) {
      const n = start + i, d = dateOf(n), x = p.days[d] || {}, q = x.q || 0, fut = d > today();
      const lv = fut ? -1 : !q ? 0 : q < 10 ? 1 : q < 25 ? 2 : q < 50 ? 3 : 4;
      cells.push(`<i class="${fut ? 'fut' : ''}" style="${lv >= 0 ? `background:${SEQ[lv]}` : ''}"${fut ? '' : tipA(`${nlDate(d, { weekday: 'short', day: 'numeric', month: 'short' })}: ${q ? `${q} vragen, ${pc(x.r, q)}% goed${x.t ? `, ${mins(x.t)} min` : ''}` : 'niet geoefend'}`)}></i>`);
    }
    const months = Array.from({ length: 12 }, (_, w) => { const d = new Date((start + w * 7) * 864e5); return d.getDate() <= 7 ? d.toLocaleDateString('nl-NL', { month: 'short' }) : ''; });
    return `<div class="rp-heat"><div class="rp-hm-m">${months.map(m => `<span>${m}</span>`).join('')}</div>
      <div class="rp-hm-body"><div class="rp-hm-d">${WD.map((d, i) => `<span>${i % 2 ? '' : d}</span>`).join('')}</div><div class="rp-hm-g">${cells.join('')}</div></div>
      <p class="rp-leg rp-hm-leg">minder ${SEQ.map(c => `<i style="background:${c}"></i>`).join('')} meer <small>(vragen per dag)</small></p></div>`;
  }
  function colsSimple(vals, labels, tips, cls = '') {
    const max = Math.max(1, ...vals);
    return `<div class="rp-mini ${cls}" style="--n:${vals.length}">${vals.map((v, i) => `<div${tipA(tips[i])}><b style="height:${v / max * 100}%"></b><small>${labels[i]}</small></div>`).join('')}</div>`;
  }

  /* ---------- het rapport ---------- */
  function render(el) {
    const p = Store.profile; if (!p) return;
    const n = +(sessionStorage.getItem(SS) ?? 30), dates = range(p, n), A = agg(p, dates);
    const prevDates = n ? Array.from({ length: n }, (_, i) => dateOf(dayNo() - 2 * n + 1 + i)) : null, B = prevDates ? agg(p, prevDates) : null;
    const name = esc(p.name), acc = pc(A.r, A.q), st = streaks(p), ls = lastSeen(p), mine = TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]);
    const lv = levelInfo(p.xp || 0), log = (p.log || []).slice().reverse();
    const perTxt = n ? `de afgelopen ${PER.find(x => x[0] === n)[1]}` : 'de hele periode';
    const statR = (t, k) => n ? ((A.tp[t] || [0, 0])[k === 'r' ? 0 : 1]) : ((p.stats[t] || {})[k] || 0);

    /* per onderwerp */
    const rows = TOPICS.map(t => {
      const r = statR(t.id, 'r'), w = statR(t.id, 'w'), q = r + w, pr = B && B.tp[t.id], pq = pr ? pr[0] + pr[1] : 0;
      return { t, s: SUBJECTS.find(s => s.id === t.s), q, r, acc: pc(r, q), lvl: p.levels[t.id] || 0, stars: p.stars[t.id] || 0, rounds: (p.stats[t.id] || {}).n || 0, secs: (p.stats[t.id] || {}).t || 0, last: ls[t.id] || '', prev: pq >= 4 ? pc(pr[0], pq) : null };
    }).filter(x => x.q > 0);
    const strong = rows.filter(x => x.q >= 6 && x.acc >= 80).sort((a, b) => b.acc - a.acc || b.q - a.q).slice(0, 5);
    const weak = rows.filter(x => x.q >= 6 && x.acc < 65).sort((a, b) => a.acc - b.acc).slice(0, 5);

    /* per vak */
    const subj = SUBJECTS.map(s => {
      const ts = mine.filter(t => t.s === s.id), all = TOPICS.filter(t => t.s === s.id);
      const r = all.reduce((a, t) => a + statR(t.id, 'r'), 0), w = all.reduce((a, t) => a + statR(t.id, 'w'), 0);
      const pr = B ? all.reduce((a, t) => { const x = B.tp[t.id]; return x ? [a[0] + x[0], a[1] + x[1]] : a; }, [0, 0]) : null;
      const stars = ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0), three = ts.filter(t => p.stars[t.id] === 3).length, done = ts.filter(t => p.stats[t.id]).length;
      const secs = all.reduce((a, t) => a + ((p.stats[t.id] || {}).t || 0), 0);
      return { s, ts, q: r + w, r, acc: pc(r, r + w), prev: pr && pr[0] + pr[1] >= 5 ? pc(pr[0], pr[0] + pr[1]) : null, stars, max: ts.length * 3, three, done, secs, todo: ts.filter(t => !p.stats[t.id]) };
    }).filter(x => x.ts.length || x.q);

    /* verloop */
    const daily = n && n <= 30;
    const items = daily ? dates.map(d => { const x = p.days[d] || {}; return { lab: d.slice(8).replace(/^0/, ''), tip: nlDate(d, { weekday: 'short', day: 'numeric', month: 'short' }), q: x.q || 0, r: x.r || 0, t: x.t || 0 }; })
      : weeks(p, n === 90 || !n ? Math.min(n ? 13 : 26, Math.max(4, Math.ceil(dates.length / 7))) : 13).map(w => ({ ...w, tip: `week van ${w.lab}` }));
    const every = Math.ceil(items.length / 8);

    /* beoordelingen (zoals op een schoolrapport) */
    const weeksN = Math.max(1, dates.length / 7), perWeek = A.act / weeksN;
    const inzet = !A.act ? V.none : perWeek >= 4.5 ? V.top : perWeek >= 3 ? V.goed : perWeek >= 1.5 ? V.vold : V.matig;
    const res = A.q < 20 ? V.none : acc >= 85 ? V.top : acc >= 72 ? V.goed : acc >= 58 ? V.vold : V.matig;
    const bAcc = B && B.q >= 20 ? pc(B.r, B.q) : null, dAcc = bAcc != null && A.q >= 20 ? acc - bAcc : null;
    const groei = dAcc == null ? V.none : dAcc >= 4 ? { ...V.top, w: 'Vooruit' } : dAcc <= -6 ? { ...V.matig, w: 'Iets terug' } : { ...V.goed, w: 'Stabiel' };
    const vakS = x => x.q < 10 ? V.none : x.acc >= 85 ? V.top : x.acc >= 72 ? V.goed : x.acc >= 58 ? V.vold : V.matig;
    const badge = v => `<span class="rp-cijfer ${v.c}">${v.w}</span>`;

    /* opmerking van Olli, kort en gewoon geschreven */
    const best = subj.filter(x => x.q >= 10).sort((a, b) => b.acc - a.acc)[0], zin = [];
    if (!A.q) zin.push(`${name} heeft in deze periode niet geoefend. Een kwartiertje per dag is al genoeg om bij te blijven.`);
    else {
      zin.push(inzet === V.top ? `${name} heeft heel trouw geoefend, bijna elke dag.` : inzet === V.goed ? `${name} oefent regelmatig. Fijn om te zien!` : `${name} heeft af en toe geoefend. Wat vaker een korte ronde helpt meer dan af en toe een lange.`);
      if (best) zin.push(`${best.s.name} gaat het best${strong[0] && strong[0].s.id === best.s.id ? `, met als uitschieter ${strong[0].t.name} (${strong[0].acc}% goed)` : ''}.`);
      zin.push(weak[0] ? `Bij ${weak[0].t.name} (${weak[0].s.name}) gaat nog veel mis. Samen een paar keer oefenen maakt echt verschil.` : 'Er zijn geen onderwerpen die achterblijven.');
    }

    /* fouten */
    const mis = (p.mistakes || []).filter(x => x && x.q), dueNow = mis.filter(x => x.due <= dayNo()).length;
    const misBy = {}; mis.forEach(x => { misBy[x.tid] = (misBy[x.tid] || 0) + 1; });
    const misTop = Object.entries(misBy).filter(([t]) => TOPIC[t]).sort((a, b) => b[1] - a[1]).slice(0, 6);

    /* spellen en beloningen */
    const games = (typeof GAMES !== 'undefined' ? GAMES : []).map(g => ({ g, n: (p.gamesPlayed || {})[g.id] || 0, best: (p.gameBest || {})[g.id] })).sort((a, b) => b.n - a.n);
    const played = games.filter(x => x.n), gotB = BADGES.filter(b => p.badges.includes(b[0])), todoB = BADGES.filter(b => !p.badges.includes(b[0])).slice(0, 4);
    const toets = (p.toetsen || []).slice().reverse(), dst = typeof Dst !== 'undefined' ? Dst.data(p).hist.slice().reverse() : [];
    const av = p.avontuur || {}, stadLv = p.stad ? Object.values(p.stad.lv || {}).reduce((a, b) => a + b, 0) : 0;
    const totStars = Object.values(p.stars || {}).reduce((a, b) => a + b, 0);
    const useDays = dates.filter(d => (p.days[d] || {}).u), avgUse = useDays.length ? Math.round(useDays.reduce((a, d) => a + p.days[d].u, 0) / useDays.length / 60) : 0;
    const overLim = p.limit ? useDays.filter(d => p.days[d].u / 60 >= p.limit).length : 0;
    const totRounds = Object.values(p.stats || {}).reduce((a, s) => a + (s.n || 0), 0);

    const sec = (ic, c, title, sub, body, cls = '') => `<section class="panel rp-sec ${cls}"><header class="rs-h"><i class="rs-ic" style="--c:${c}">${ic}</i><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div></header>${body}</section>`;
    const stat = (v, l, cmp) => `<div class="rc-stat"><b>${v}</b><span>${l}</span>${cmp || ''}</div>`;
    const prd = n ? `${nlDate(dates[0], { day: 'numeric', month: 'long' })} – ${nlDate(today(), { day: 'numeric', month: 'long' })}` : `sinds ${nlDate(dates[0], { day: 'numeric', month: 'long', year: 'numeric' })}`;

    el.innerHTML = `<div class="rp-root">
      <div class="rp-cover">
        <div class="rc-band">
          <div class="rc-owl" aria-hidden="true">${Art.owl(A.q ? 'happy' : 'sad', 86)}</div>
          <div class="rc-tt"><small>Rapport</small><h2>${name}</h2><span>${grpName(p.group)} · ${prd}</span></div>
          <button class="rc-print" id="rpprint" aria-label="Rapport afdrukken" title="Afdrukken">${Ico.bord}</button>
        </div>
        <div class="rc-seg" role="radiogroup" aria-label="Periode">${PER.map(([v, l]) => `<button role="radio" aria-checked="${v === n}" data-n="${v}" class="${v === n ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="rc-stats">
          ${stat(A.q, 'vragen', delta(A.q, B && B.q))}
          ${stat(acc == null ? '–' : acc + '%', 'goed', A.q && bAcc != null ? delta(acc, bAcc, '%') : '')}
          ${stat(dur(A.t), 'geoefend', delta(mins(A.t), B && mins(B.t), ' min'))}
          ${stat(A.act, n ? `van de ${n} dagen` : 'oefendagen', '')}
        </div>
        ${B ? `<p class="rc-note">De pijltjes vergelijken met de ${PER.find(x => x[0] === n)[1]} daarvoor.</p>` : ''}
      </div>

      ${sec(Ico.trofee, '#fff1cf', 'Beoordeling', 'Hoe het ging in deze periode', `
        <div class="rp-oordeel">
          <div><i>${Ico.vuur}</i><span>Inzet</span>${badge(inzet)}<small>${A.act} oefendagen, gemiddeld ${String(Math.round(perWeek * 10) / 10).replace('.', ',')} per week</small></div>
          <div><i>${Ico.check}</i><span>Resultaat</span>${badge(res)}<small>${A.q >= 20 ? `${acc}% van ${A.q} vragen goed` : 'Te weinig vragen om te beoordelen'}</small></div>
          <div><i>${Ico.raket}</i><span>Ontwikkeling</span>${badge(groei)}<small>${dAcc == null ? (n ? 'Nog niets om mee te vergelijken' : 'Kies een periode om te vergelijken') : dAcc === 0 ? 'Even goed als daarvoor' : `${Math.abs(dAcc)}% ${dAcc > 0 ? 'beter' : 'minder'} dan daarvoor`}</small></div>
        </div>
        <div class="rp-olli"><div class="ro-uil" aria-hidden="true">${Art.owl('happy', 56)}</div><div class="ro-bubbel"><b>Olli zegt</b><p>${zin.join(' ')}</p></div></div>`)}

      ${sec(Art.icons.kaart, '#d8f3ff', 'Resultaten per vak', 'Percentage goed in deze periode en sterren op het eiland', `
        <div class="rp-vakken">${subj.map(x => { const v = vakS(x); return `<div class="rp-vak" style="--c:${x.s.color}">
          <i class="rv-ic">${Art.icons[x.s.id] || ''}</i>
          <div class="rv-naam"><b>${x.s.name}</b><small>${x.q} vragen · ${x.done} van ${x.ts.length} onderwerpen · ${x.stars}/${x.max} sterren</small></div>
          <div class="rv-score"><b>${x.acc == null ? '–' : x.acc + '%'}</b>${delta(x.acc, x.prev, '%')}</div>
          ${badge(v)}
          <div class="rv-bar"${tipA(`${x.s.name}: ${x.acc == null ? 'niet geoefend' : x.acc + '% goed'}`)}><i style="width:${x.acc || 0}%"></i></div>
          ${x.todo.length ? `<details class="rv-todo"><summary>Nog niet geoefend: ${x.todo.length} ${x.todo.length === 1 ? 'onderwerp' : 'onderwerpen'}</summary><p>${x.todo.map(t => t.name).join(', ')}</p></details>` : ''}
        </div>`; }).join('')}</div>
        <div class="rp-twee">
          <div class="rp-lijst goed"><h4>${Ico.mini('ster')} Sterke punten</h4>${strong.length ? `<ul>${strong.map(x => `<li><i class="rv-dot" style="--c:${x.s.color}"></i><span>${x.t.name}</span><b>${x.acc}%</b></li>`).join('')}</ul>` : '<p class="muted">Nog te weinig geoefend.</p>'}</div>
          <div class="rp-lijst werk"><h4>${Ico.mini('doel')} Werkpunten</h4>${weak.length ? `<ul>${weak.map(x => `<li><i class="rv-dot" style="--c:${x.s.color}"></i><span>${x.t.name}</span><b>${x.acc}%</b></li>`).join('')}</ul>` : '<p class="muted">Geen werkpunten. Goed bezig!</p>'}</div>
        </div>`)}

      ${sec(Ico.kalender, '#ffe0ef', 'Oefengedrag', 'Wanneer en hoeveel er geoefend wordt. Tik op een vakje of staaf voor details.', `
        <h4>Laatste 12 weken</h4>${heat(p)}
        <h4>Aantal vragen ${daily ? 'per dag' : 'per week'}</h4>${barsStack(items, { every })}
        <h4>Percentage goed ${daily ? 'per dag' : 'per week'}</h4>${items.some(x => x.q >= 3) ? lineAcc(items, every, (el.clientWidth || 400) - 48) : '<p class="muted">Nog te weinig gegevens.</p>'}
        <div class="rp-twee">
          <div><h4>Tijdstip</h4>${A.h.some(Boolean) ? colsSimple(A.h.slice(6, 23), A.h.slice(6, 23).map((_, i) => (i + 6) % 3 === 0 ? i + 6 : ''), A.h.slice(6, 23).map((v, i) => `${i + 6}.00 – ${i + 7}.00 uur: ${v} vragen`), 'rp-uur') : '<p class="muted">Wordt vanaf nu bijgehouden.</p>'}</div>
          <div><h4>Dag van de week</h4>${colsSimple(A.wd, WD, A.wd.map((v, i) => `${WD[i]}: ${v} vragen`), 'rp-wd')}</div>
        </div>
        <dl class="rp-feiten">
          <div><dt>Dagen op rij</dt><dd>${st.cur}</dd></div><div><dt>Record dagen op rij</dt><dd>${st.best}</dd></div>
          <div><dt>Vragen per oefendag</dt><dd>${A.act ? Math.round(A.q / A.act) : 0}</dd></div>
          <div><dt>Drukste dag</dt><dd>${A.best ? `${nlDate(A.best[0], { weekday: 'short', day: 'numeric', month: 'short' })} (${A.best[1]})` : '–'}</dd></div>
        </dl>`)}

      ${sec(Ico.boeken, '#dcf5e1', 'Alle onderwerpen', 'Tik op een kolomkop om te sorteren', `
        <div class="rc-seg klein rp-vf">${['alle', ...subj.map(x => x.s.id)].map(v => `<button data-v="${v}" class="${v === 'alle' ? 'on' : ''}">${v === 'alle' ? 'Alles' : SUBJECTS.find(s => s.id === v).name}</button>`).join('')}</div>
        <div class="scroll"><table class="tbl rp-tbl"><thead><tr>${[['name', 'Onderwerp'], ['q', 'Vragen'], ['acc', 'Goed'], ...(n ? [['d', 'Verschil']] : []), ['lvl', 'Niveau'], ['stars', 'Sterren'], ['last', 'Laatst']].map(([k, l]) => `<th data-k="${k}" tabindex="0">${l}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`)}

      ${sec(Ico.herhaal, '#ece9ff', 'Herhalen en toetsen', 'Fouten die terugkomen, gespeelde rondes en toetsen', `
        <h4>Fouten om te herhalen</h4>
        ${mis.length ? `<p class="rp-tekst">${mis.length} ${mis.length === 1 ? 'vraag staat' : 'vragen staan'} klaar om opnieuw te oefenen${dueNow ? `, ${dueNow} daarvan vandaag` : ''}. Een fout komt terug na 1, 3 en 7 dagen en verdwijnt na drie keer goed.</p>
          <div class="rp-tags">${misTop.map(([t, c]) => `<span>${TOPIC[t].name}<b>${c}</b></span>`).join('')}</div>
          <details class="rp-fold"><summary>Bekijk de vragen</summary><ul class="rp-mis">${mis.slice(0, 20).map(x => { const q = cut(plain(x.q.q), 110), a = x.q.answer != null ? cut(plain(x.q.answer), 40) : ''; const due = x.due - dayNo(); return `<li><small>${TOPIC[x.tid] ? TOPIC[x.tid].name : ''} · ${due <= 0 ? 'vandaag' : due === 1 ? 'morgen' : `over ${due} dagen`}</small><span>${esc(q) || 'Vraag met plaatje'}</span>${a ? `<em>Antwoord: ${esc(a)}</em>` : ''}</li>`; }).join('')}</ul></details>` : `<p class="muted">Er staan geen fouten klaar.</p>`}
        <h4>Laatste rondes</h4>
        ${log.length ? `<div class="scroll"><table class="tbl rp-log"><thead><tr><th>Wanneer</th><th>Onderwerp</th><th>Score</th><th>Tijd</th><th>Sterren</th></tr></thead><tbody>${log.slice(0, 25).map(l => `<tr><td>${new Date(l.ts).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${l.tid && TOPIC[l.tid] ? TOPIC[l.tid].name : MODE[l.m] || ''}${l.m !== 'les' && l.tid ? `<small> ${MODE[l.m] || ''}</small>` : ''}</td><td>${l.r}/${l.n}</td><td>${Slim.mmss(l.s * 1000)}</td><td class="rp-st">${l.st == null ? '–' : l.st ? Ico.mini('ster').repeat(l.st) : '–'}</td></tr>`).join('')}</tbody></table></div>`
          : `<p class="muted">Vanaf nu komt hier elke ronde te staan. In totaal zijn er al ${totRounds} rondes gespeeld.</p>`}
        <h4>Toetstraining</h4>
        ${toets.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Datum</th><th>Score</th><th>Goed</th><th>Tijd</th><th>Per vak</th></tr></thead><tbody>${toets.map(x => `<tr><td>${nlDate(x.d)}</td><td>${x.r}/${x.n}</td><td>${pc(x.r, x.n)}%</td><td>${Slim.mmss((x.secs || 0) * 1000)}</td><td class="rp-per-vak">${Object.entries(x.per || {}).map(([s, [r, q]]) => `<span>${(SUBJECTS.find(v => v.id === s) || { name: s }).name} ${r}/${q}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nog geen toetstraining gemaakt.</p>'}
        ${dst.length ? `<h4>Doorstroomtoets (oefening)</h4><div class="scroll"><table class="tbl"><thead><tr><th>Datum</th><th>Totaal</th><th>Advies</th>${DST_PARTS.map(x => `<th>${x.name}</th>`).join('')}</tr></thead><tbody>${dst.map(x => `<tr><td>${nlDate(x.d)}</td><td>${x.tot}%</td><td>${x.adv}</td>${DST_PARTS.map(d => `<td>${x.per[d.id] ? x.per[d.id].lvl.replace('<1F', 'onder 1F') : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted">Het advies is een indicatie op basis van de oefentoets, geen officiële uitslag.</p>` : ''}`)}

      ${sec(Art.icons.munt, '#fff1cf', 'Beloningen, spellen en schermtijd', '', `
        <div class="rp-loon">
          <div><i>${Ico.medaille}</i><b>Level ${lv.level}</b><small>${lv.cur}/${lv.need} XP</small></div>
          <div><i>${Ico.ster}</i><b>${totStars}</b><small>sterren</small></div>
          <div><i>${Ico.geldzak}</i><b>${p.coins || 0}</b><small>munten</small></div>
          <div><i>${Ico.trofee}</i><b>${gotB.length}/${BADGES.length}</b><small>prijzen</small></div>
        </div>
        ${gotB.length ? `<div class="rp-badges">${gotB.map(b => `<span${tipA(b[3])}><i>${b[1]}</i>${b[2]}</span>`).join('')}</div>` : ''}
        <div class="rp-twee">
          <div><h4>Spellen</h4>${played.length ? `<dl class="rp-dl">${played.slice(0, 8).map(x => `<div><dt>${x.g.name}</dt><dd>${x.n} keer${x.best != null && typeof x.best !== 'object' ? ` · beste ${x.best}` : ''}</dd></div>`).join('')}</dl>` : '<p class="muted">Nog geen spellen gespeeld.</p>'}</div>
          <div><h4>Schermtijd</h4><dl class="rp-dl">
            <div><dt>Gemiddeld in de app</dt><dd>${avgUse} min per dag</dd></div>
            <div><dt>Grens per dag</dt><dd>${p.limit ? p.limit + ' min' : 'geen'}</dd></div>
            ${p.limit ? `<div><dt>Grens bereikt</dt><dd>${overLim} ${overLim === 1 ? 'dag' : 'dagen'}</dd></div>` : ''}
            ${av.done ? `<div><dt>Avonturen gespeeld</dt><dd>${av.done}</dd></div>` : ''}
            ${stadLv ? `<div><dt>Bouwstappen in de stad</dt><dd>${stadLv}</dd></div>` : ''}
            <div><dt>Totale oefentijd</dt><dd>${dur(p.totalTime)}</dd></div></dl></div>
        </div>`)}

      <p class="rp-voet">Slimzy-rapport van ${name} · gemaakt op ${nlDate(today(), { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <div class="rp-tip" hidden></div>
    </div>`;

    /* periode */
    $$('.rc-seg[role=radiogroup] button', el).forEach(b => b.onclick = () => { sessionStorage.setItem(SS, b.dataset.n); Sound.click(); render(el); });
    /* afdrukken */
    $('#rpprint', el).onclick = () => {
      $$('details', el).forEach(d => { d.open = true; });
      document.body.classList.add('rp-printen');
      const off = () => { document.body.classList.remove('rp-printen'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off); setTimeout(() => window.print(), 50);
    };
    /* tabel met sorteren en vakfilter */
    let sk = 'q', sd = -1, vf = 'alle';
    const tb = $('.rp-tbl tbody', el);
    const fill = () => {
      const val = (x, k) => k === 'name' ? x.t.name : k === 'd' ? (x.prev == null || x.acc == null ? -999 : x.acc - x.prev) : x[k] ?? -1;
      const list = rows.filter(x => vf === 'alle' || x.t.s === vf).sort((a, b) => { const A1 = val(a, sk), B1 = val(b, sk); return (typeof A1 === 'string' ? A1.localeCompare(B1) : A1 - B1) * sd; });
      tb.innerHTML = list.length ? list.map(x => `<tr><td><i class="rv-dot" style="--c:${x.s.color}"></i>${x.t.name}</td><td>${x.q}</td><td class="${x.acc < 65 && x.q >= 6 ? 'laag' : x.acc >= 80 ? 'hoog' : ''}">${x.acc}%</td>${n ? `<td>${delta(x.acc, x.prev, '%')}</td>` : ''}<td>${x.lvl || 1}/3</td><td class="rp-st">${x.stars ? Ico.mini('ster').repeat(x.stars) : '–'}</td><td>${x.last ? nlDate(x.last) : '–'}</td></tr>`).join('')
        : `<tr><td colspan="7" class="muted">Geen onderwerpen geoefend in deze periode.</td></tr>`;
      $$('.rp-tbl th', el).forEach(th => { th.classList.toggle('on', th.dataset.k === sk); th.dataset.dir = th.dataset.k === sk ? (sd > 0 ? 'op' : 'af') : ''; });
    };
    $$('.rp-tbl th', el).forEach(th => th.onclick = th.onkeydown = e => { if (e.type === 'keydown' && e.key !== 'Enter') return; const k = th.dataset.k; if (sk === k) sd = -sd; else { sk = k; sd = k === 'name' ? 1 : -1; } fill(); });
    $$('.rp-vf button', el).forEach(b => b.onclick = () => { vf = b.dataset.v; $$('.rp-vf button', el).forEach(x => x.classList.toggle('on', x === b)); fill(); });
    fill();
    /* tik- en hovertekst */
    const tip = $('.rp-tip', el), root = $('.rp-root', el);
    let cur = null;
    const show = t => {
      if (!t) { tip.hidden = true; cur && cur.classList.remove('rp-hl'); cur = null; return; }
      if (cur) cur.classList.remove('rp-hl'); cur = t; t.classList.add('rp-hl');
      tip.textContent = t.dataset.tip; tip.hidden = false;
      const r = t.getBoundingClientRect(), rr = root.getBoundingClientRect(), tw = tip.offsetWidth;
      tip.style.left = Math.max(4, Math.min(rr.width - tw - 4, r.left - rr.left + r.width / 2 - tw / 2)) + 'px';
      tip.style.top = (r.top - rr.top - tip.offsetHeight - 8) + 'px';
    };
    root.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') show(e.target.closest('[data-tip]')); });
    root.addEventListener('pointerleave', () => show(null));
    root.addEventListener('click', e => show(e.target.closest('[data-tip]')));
    root.addEventListener('focusin', e => { const t = e.target.closest('[data-tip]'); if (t) show(t); });
  }
  return { render };
})();

/* ---------- weekrapport per e-mail (instelling bij Afspraken) ----------
   De mail zelf maakt en verstuurt de serverfunctie (functions/weekmail.js), elke zondag om 18.00 uur. */
(function () {
  const _par = App.vParents;
  App.vParents = function (m) {
    _par.call(this, m);
    if (!this.parentOk) return;
    const pane = m.querySelector('[data-pane="regels"]') || m; if (!pane) return;
    const s = Store.data.settings, wm = s.weekmail || {}, user = typeof Cloud !== 'undefined' && Cloud.user;
    const el = h(`<div class="panel wm-panel"><h3>Weekrapport per e-mail</h3>
      ${user ? `<p class="muted">Elke zondag om 18.00 uur een korte samenvatting van de week in je mailbox: hoeveel er geoefend is, hoe het ging per vak, sterke punten en werkpunten.</p>
        <label class="toggle"><input type="checkbox" id="wmaan" ${wm.aan ? 'checked' : ''}> <span>Stuur het weekrapport naar <b>${esc(user.email || '')}</b></span></label>
        <div class="row"><button class="btn" id="wmtest">${Ico.mini('bericht')} Stuur nu een proefmail</button></div>
        <p class="muted">Afmelden kan altijd hier, of met de link onderaan elke mail.</p>`
      : `<p class="muted">Het weekrapport per e-mail werkt met een Slimzy-account. Maak een account aan of log in om het aan te zetten.</p>`}</div>`);
    pane.appendChild(el);
    if (!user) return;
    $('#wmaan', el).onchange = e => {
      s.weekmail = e.target.checked ? { aan: true, sinds: Date.now() } : { aan: false };
      Store.save(); Sound.click();
      toast(e.target.checked ? 'Je krijgt elke zondag het weekrapport' : 'Het weekrapport staat uit');
    };
    $('#wmtest', el).onclick = async e => {
      const b = e.currentTarget; if (b.disabled) return; b.disabled = true;
      try {
        if (Cloud.pending) await Cloud.flush();
        const pid = ((window.SLIMZY_CONFIG || {}).firebase || {}).projectId, tok = await Cloud.user.getIdToken();
        const r = await fetch(`https://europe-west1-${pid}.cloudfunctions.net/weekmailTest`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ data: {} }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) toast(`Proefmail verstuurd naar ${(j.result || {}).to || 'je e-mailadres'}`, 4000);
        else {
          const msg = (j.error || {}).message || '';
          toast(r.status === 404 ? 'De mailfunctie is nog niet geïnstalleerd op de server (firebase deploy --only functions)'
            : r.status === 429 || /RESOURCE_EXHAUSTED/.test(JSON.stringify(j)) ? 'Wacht een minuutje en probeer het opnieuw'
            : msg ? 'Proefmail lukt niet: ' + msg : `Proefmail lukt niet (foutcode ${r.status})`, 7000);
        }
      } catch (x) { toast('De mailfunctie is nog niet bereikbaar. Staat hij al online (firebase deploy --only functions)?', 7000); }
      setTimeout(() => { b.disabled = false; }, 4000);
    };
  };
})();

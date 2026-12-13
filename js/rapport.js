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
  const delta = (a, b, unit = '') => {
    if (a == null || b == null) return '';
    const d = a - b; if (!d) return `<em class="rp-d gelijk">gelijk</em>`;
    return `<em class="rp-d ${d > 0 ? 'op' : 'neer'}">${d > 0 ? '+' : '−'}${Math.abs(d)}${unit}</em>`;
  };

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

    /* samenvatting in woorden */
    const zin = [];
    if (!A.q) zin.push(`${name} heeft in ${perTxt} nog niet geoefend.`);
    else {
      zin.push(`${name} oefende in ${perTxt} op <b>${A.act} ${A.act === 1 ? 'dag' : 'dagen'}</b> en maakte <b>${A.q} vragen</b>, waarvan <b>${acc}%</b> goed.`);
      if (B && B.q) { const d = A.q - B.q; zin.push(d > 0 ? `Dat is <b>${d} vragen meer</b> dan in de periode ervoor.` : d < 0 ? `Dat is <b>${-d} vragen minder</b> dan in de periode ervoor.` : 'Evenveel als in de periode ervoor.'); const da = acc - pc(B.r, B.q); if (Math.abs(da) >= 3) zin.push(da > 0 ? `Het percentage goed ging <b>${da} punten omhoog</b>.` : `Het percentage goed ging <b>${-da} punten omlaag</b>; misschien was de stof moeilijker.`); }
      const topS = subj.filter(x => x.q).sort((a, b) => b.q - a.q)[0]; if (topS) zin.push(`Het meest geoefend: <b>${topS.s.name}</b> (${topS.q} vragen).`);
      const hMax = A.h.indexOf(Math.max(...A.h)); if (A.h[hMax]) zin.push(`Meestal geoefend rond <b>${hMax}.00 uur</b>.`);
      if (strong[0]) zin.push(`Sterk in <b>${strong[0].t.name}</b> (${strong[0].acc}% goed).`);
      if (weak[0]) zin.push(`Extra aandacht kan naar <b>${weak[0].t.name}</b> (${weak[0].acc}% goed).`);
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
    const totRounds = Object.values(p.stats || {}).reduce((a, s) => a + (s.n || 0), 0), logCovers = n && log.length && log[log.length - 1].ts <= Date.now() - n * 864e5, perRounds = logCovers ? log.filter(l => l.ts >= Date.now() - n * 864e5).length : totRounds;

    el.innerHTML = `<div class="rp-root">
      <div class="panel rp-top">
        <div class="rp-title"><div><h3>Rapport van ${name}</h3><p class="muted">${grpName(p.group)} · ${n ? `${nlDate(dates[0])} t/m ${nlDate(today())}` : `sinds ${nlDate(dates[0], { day: 'numeric', month: 'long', year: 'numeric' })}`}</p></div>
          <button class="btn" id="rpprint">${Ico.mini('bord')} Afdrukken</button></div>
        <div class="chips rp-per" role="radiogroup" aria-label="Periode">${PER.map(([v, l]) => `<button role="radio" aria-checked="${v === n}" data-n="${v}" class="chipbtn ${v === n ? 'on' : ''}">${l}</button>`).join('')}</div>
      </div>

      <div class="rp-kpis">
        <div class="kpi panel"><b>${A.q}</b><small>vragen</small>${delta(A.q, B && B.q)}</div>
        <div class="kpi panel"><b>${acc == null ? '–' : acc + '%'}</b><small>goed</small>${A.q && B && B.q ? delta(acc, pc(B.r, B.q), ' pt') : ''}</div>
        <div class="kpi panel"><b>${mins(A.t)}</b><small>min oefenen</small>${delta(mins(A.t), B && mins(B.t))}</div>
        <div class="kpi panel"><b>${A.act}</b><small>dagen actief${n ? ` van ${n}` : ''}</small></div>
        <div class="kpi panel"><b>${perRounds}</b><small>${logCovers || !n ? 'rondes' : 'rondes in totaal'}</small></div>
        <div class="kpi panel"><b>${A.act ? Math.round(A.q / A.act) : 0}</b><small>vragen per oefendag</small></div>
        <div class="kpi panel"><b>${st.cur}</b><small>dagen op rij nu</small></div>
        <div class="kpi panel"><b>${st.best}</b><small>record dagen op rij</small></div>
      </div>

      <div class="panel rp-sum"><h3>In het kort</h3><p>${zin.join(' ')}</p>
        ${A.best ? `<p class="muted">Drukste dag: ${nlDate(A.best[0], { weekday: 'long', day: 'numeric', month: 'long' })} met ${A.best[1]} vragen.</p>` : ''}</div>

      <div class="panel"><h3>Wanneer wordt er geoefend?</h3><p class="muted">De laatste 12 weken. Hoe donkerder, hoe meer vragen die dag. Tik op een vakje voor details.</p>${heat(p)}</div>

      <div class="panel"><h3>Hoeveel ${daily ? 'per dag' : 'per week'}</h3>${barsStack(items, { every })}</div>
      <div class="panel"><h3>Hoe goed ${daily ? 'per dag' : 'per week'}</h3><p class="muted">Alleen ${daily ? 'dagen' : 'weken'} met minstens 3 vragen.</p>${items.some(x => x.q >= 3) ? lineAcc(items, every, (el.clientWidth || 400) - 44) : '<p class="muted">Nog te weinig gegevens.</p>'}</div>

      <div class="rp-two">
        <div class="panel"><h3>Tijdstip</h3>${A.h.some(Boolean) ? colsSimple(A.h.slice(6, 23), A.h.slice(6, 23).map((_, i) => (i + 6) % 3 === 0 ? i + 6 : ''), A.h.slice(6, 23).map((v, i) => `${i + 6}.00 – ${i + 7}.00 uur: ${v} vragen`), 'rp-uur') + (A.h.slice(0, 6).concat(A.h.slice(23)).some(Boolean) ? `<p class="muted">Ook ${A.h.slice(0, 6).concat(A.h.slice(23)).reduce((a, b) => a + b, 0)} vragen tussen 23.00 en 6.00 uur.</p>` : '') : '<p class="muted">Vanaf nu wordt bijgehouden op welk uur er geoefend wordt.</p>'}</div>
        <div class="panel"><h3>Dag van de week</h3>${colsSimple(A.wd, WD, A.wd.map((v, i) => `${WD[i]}: ${v} vragen`), 'rp-wd')}</div>
      </div>

      <div class="panel"><h3>Per vak</h3><div class="rp-vakken">${subj.map(x => `<div class="rp-vak" style="--c:${x.s.color}">
        <div class="rv-top"><b><i class="rv-dot"></i>${x.s.name}</b><span>${x.acc == null ? '–' : x.acc + '%'} goed ${delta(x.acc, x.prev, ' pt')}</span></div>
        <div class="rv-bar"${tipA(`${x.s.name}: ${x.stars} van de ${x.max} sterren`)}><i style="width:${x.max ? x.stars / x.max * 100 : 0}%"></i></div>
        <ul><li><b>${x.q}</b> vragen in deze periode</li><li><b>${x.done}</b> van ${x.ts.length} onderwerpen geoefend</li><li><b>${x.stars}</b> van ${x.max} sterren, <b>${x.three}</b> keer 3 sterren</li><li><b>${dur(x.secs)}</b> geoefend in totaal</li></ul>
        ${x.todo.length ? `<details><summary>Nog niet geoefend (${x.todo.length})</summary><p>${x.todo.map(t => t.name).join(', ')}</p></details>` : `<p class="rv-ok">${Ico.mini('check')} Alle onderwerpen geoefend</p>`}</div>`).join('')}</div></div>

      <div class="rp-two">
        <div class="panel rp-good"><h3>${Ico.mini('trofee')} Gaat goed</h3>${strong.length ? `<ol>${strong.map(x => `<li><span>${x.t.name}<small>${x.s.name}</small></span><b>${x.acc}%</b></li>`).join('')}</ol>` : '<p class="muted">Nog te weinig geoefend (minstens 6 vragen per onderwerp).</p>'}</div>
        <div class="panel rp-hard"><h3>${Ico.mini('doel')} Verdient aandacht</h3>${weak.length ? `<ol>${weak.map(x => `<li><span>${x.t.name}<small>${x.s.name}</small></span><b>${x.acc}%</b></li>`).join('')}</ol><p class="muted">Tip: zet er een weekdoel op bij Afspraken.</p>` : '<p class="muted">Niets opvallends. Mooi zo!</p>'}</div>
      </div>

      <div class="panel"><h3>Alle onderwerpen</h3>
        <div class="chips rp-vf">${['alle', ...subj.map(x => x.s.id)].map(v => `<button data-v="${v}" class="chipbtn ${v === 'alle' ? 'on' : ''}">${v === 'alle' ? 'Alle vakken' : SUBJECTS.find(s => s.id === v).name}</button>`).join('')}</div>
        <div class="scroll"><table class="tbl rp-tbl"><thead><tr>${[['name', 'Onderwerp'], ['q', 'Vragen'], ['acc', 'Goed'], ...(n ? [['d', 'Verschil']] : []), ['lvl', 'Niveau'], ['stars', 'Sterren'], ['rounds', 'Rondes'], ['last', 'Laatst']].map(([k, l]) => `<th data-k="${k}" tabindex="0">${l}</th>`).join('')}</tr></thead><tbody></tbody></table></div>
        <p class="muted">Tik op een kolom om te sorteren. Niveau 1 tot 3 stijgt vanzelf als het goed gaat. Verschil = percentage goed vergeleken met de periode ervoor.</p></div>

      <div class="panel"><h3>Fouten die terugkomen</h3>
        ${mis.length ? `<p>${name} heeft <b>${mis.length}</b> ${mis.length === 1 ? 'vraag' : 'vragen'} om opnieuw te oefenen${dueNow ? `, waarvan <b>${dueNow}</b> vandaag` : ''}. Een fout komt terug na 1, 3 en 7 dagen; na drie keer goed is hij weg.</p>
          <div class="rp-tags">${misTop.map(([t, c]) => `<span>${TOPIC[t].name} <b>${c}</b></span>`).join('')}</div>
          <details class="rp-fold"><summary>Bekijk de vragen (${Math.min(mis.length, 20)})</summary><ul class="rp-mis">${mis.slice(0, 20).map(x => { const q = cut(plain(x.q.q), 110), a = x.q.answer != null ? cut(plain(x.q.answer), 40) : ''; const due = x.due - dayNo(); return `<li><small>${TOPIC[x.tid] ? TOPIC[x.tid].name : ''} · ${due <= 0 ? 'vandaag' : due === 1 ? 'morgen' : `over ${due} dagen`} · stap ${(x.box || 0) + 1} van 4</small><span>${esc(q) || 'Vraag met plaatje'}</span>${a ? `<em>Goed antwoord: ${esc(a)}</em>` : ''}</li>`; }).join('')}</ul></details>` : `<p class="muted">Er staan geen fouten klaar om te herhalen.</p>`}</div>

      <div class="panel"><h3>Laatste rondes</h3>
        ${log.length ? `<div class="scroll"><table class="tbl rp-log"><thead><tr><th>Wanneer</th><th>Wat</th><th>Score</th><th>Tijd</th><th>Sterren</th></tr></thead><tbody>${log.slice(0, 30).map(l => `<tr><td>${new Date(l.ts).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${l.tid && TOPIC[l.tid] ? TOPIC[l.tid].name : ''}${l.m !== 'les' || !l.tid ? `<small> ${MODE[l.m] || l.m}</small>` : ''}</td><td>${l.r}/${l.n} <small>(${pc(l.r, l.n)}%)</small></td><td>${Slim.mmss(l.s * 1000)}</td><td class="rp-st">${l.st == null ? '–' : l.st ? Ico.mini('ster').repeat(l.st) : '0'}</td></tr>`).join('')}</tbody></table></div>`
          : `<p class="muted">Vanaf nu komt hier elke ronde te staan, met score, tijd en sterren. In totaal zijn er al ${totRounds} rondes gespeeld.</p>`}</div>

      <div class="panel"><h3>Toetstraining</h3>
        ${toets.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Datum</th><th>Score</th><th>Goed</th><th>Tijd</th><th>Per vak</th></tr></thead><tbody>${toets.map(x => `<tr><td>${nlDate(x.d)}</td><td>${x.r}/${x.n}</td><td>${pc(x.r, x.n)}%</td><td>${Slim.mmss((x.secs || 0) * 1000)}</td><td class="rp-per-vak">${Object.entries(x.per || {}).map(([s, [r, q]]) => `<span>${(SUBJECTS.find(v => v.id === s) || { name: s }).name} ${r}/${q}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>`
          : '<p class="muted">Nog geen toetstraining gemaakt.</p>'}
        ${dst.length ? `<h4>Doorstroomtoets (oefening)</h4><div class="scroll"><table class="tbl"><thead><tr><th>Datum</th><th>Totaal</th><th>Advies (indicatie)</th>${DST_PARTS.map(x => `<th>${x.name}</th>`).join('')}</tr></thead><tbody>${dst.map(x => `<tr><td>${nlDate(x.d)}</td><td>${x.tot}%</td><td>${x.adv}</td>${DST_PARTS.map(d => `<td>${x.per[d.id] ? `${x.per[d.id].lvl.replace('<1F', 'onder 1F')}` : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</div>

      <div class="rp-two">
        <div class="panel"><h3>Spellen</h3>${played.length ? `<ul class="rp-list">${played.map(x => `<li><span>${x.g.name}</span><small>${x.n} keer${x.best != null ? ` · beste ${typeof x.best === 'object' ? JSON.stringify(x.best) : x.best}` : ''}</small></li>`).join('')}</ul><p class="muted">${played.length} van de ${games.length} spellen gespeeld.</p>` : '<p class="muted">Nog geen spellen gespeeld.</p>'}</div>
        <div class="panel"><h3>Schermtijd</h3><ul class="rp-list">
          <li><span>Gemiddeld in de app</span><small>${avgUse} min per dag</small></li>
          <li><span>Daarvan echt geoefend</span><small>${mins(A.t)} min in ${perTxt}</small></li>
          <li><span>Grens per dag</span><small>${p.limit ? p.limit + ' min' : 'geen'}</small></li>
          ${p.limit ? `<li><span>Dagen waarop de grens is bereikt</span><small>${overLim}</small></li>` : ''}
          <li><span>Totale oefentijd ooit</span><small>${dur(p.totalTime)}</small></li></ul></div>
      </div>

      <div class="panel"><h3>Beloningen en voortgang</h3>
        <div class="rp-kpis small">
          <div class="kpi"><b>${lv.level}</b><small>level</small></div>
          <div class="kpi"><b>${p.xp || 0}</b><small>XP</small></div>
          <div class="kpi"><b>${p.coins || 0}</b><small>munten</small></div>
          <div class="kpi"><b>${totStars}</b><small>sterren</small></div>
          <div class="kpi"><b>${gotB.length}/${BADGES.length}</b><small>prijzen</small></div>
          <div class="kpi"><b>${(p.owned || []).filter(x => String(x).includes(':')).length}</b><small>spullen gekocht</small></div>
          ${av.done ? `<div class="kpi"><b>${av.done}</b><small>avonturen</small></div>` : ''}
          ${stadLv ? `<div class="kpi"><b>${stadLv}</b><small>bouwstappen stad</small></div>` : ''}
        </div>
        <div class="rv-bar xp"${tipA(`Level ${lv.level}: ${lv.cur} van ${lv.need} XP naar het volgende level`)}><i style="width:${lv.cur / lv.need * 100}%"></i></div>
        <p class="muted">Nog ${lv.need - lv.cur} XP tot level ${lv.level + 1}.</p>
        ${gotB.length ? `<h4>Gewonnen prijzen</h4><div class="rp-badges">${gotB.map(b => `<span${tipA(b[3])}><i>${b[1]}</i>${b[2]}</span>`).join('')}</div>` : ''}
        ${todoB.length ? `<h4>Bijna te winnen</h4><ul class="rp-list">${todoB.map(b => `<li><span>${b[2]}</span><small>${b[3]}</small></li>`).join('')}</ul>` : ''}</div>
      <div class="rp-tip" hidden></div>
    </div>`;

    /* periode */
    $$('.rp-per button', el).forEach(b => b.onclick = () => { sessionStorage.setItem(SS, b.dataset.n); Sound.click(); render(el); });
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
      tb.innerHTML = list.length ? list.map(x => `<tr><td><i class="rv-dot" style="--c:${x.s.color}"></i>${x.t.name}</td><td>${x.q}</td><td class="${x.acc < 65 && x.q >= 6 ? 'laag' : x.acc >= 80 ? 'hoog' : ''}">${x.acc}%</td>${n ? `<td>${delta(x.acc, x.prev, '')}</td>` : ''}<td>${x.lvl || 1}/3</td><td class="rp-st">${x.stars ? Ico.mini('ster').repeat(x.stars) : '–'}</td><td>${x.rounds}</td><td>${x.last ? nlDate(x.last) : '–'}</td></tr>`).join('')
        : `<tr><td colspan="8" class="muted">Geen onderwerpen geoefend in deze periode.</td></tr>`;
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

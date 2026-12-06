/* Slimzy – oefenplan: advies voor ouders over wat nog lastig is, en (als het aan staat)
   elke dag dagdoelen voor het kind met precies die onderwerpen. Ook de dagopdracht gaat er dan vaker over. */
const Plan = {
  BONUS: 30,
  mine(p) { return TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]); },
  /* hoe gaat het met één onderwerp? Eerst de laatste 14 dagen, anders alles bij elkaar */
  score(p, t) {
    const st = p.stats[t.id] || { r: 0, w: 0, n: 0 }, rec = [0, 0];
    lastDays(14).forEach(d => { const x = ((p.days[d] || {}).tp || {})[t.id]; if (x) { rec[0] += x[0]; rec[1] += x[1]; } });
    const nr = rec[0] + rec[1], na = st.r + st.w, mist = (p.mistakes || []).filter(x => x.tid === t.id).length;
    const acc = nr >= 4 ? rec[0] / nr : na >= 5 ? st.r / na : null;
    return { t, acc, n: nr >= 4 ? nr : na, recent: nr >= 4, mist, rounds: st.n || 0 };
  },
  /* advies: de onderwerpen die het lastigst zijn, lastigste eerst */
  advice(p) {
    return this.mine(p).map(t => this.score(p, t)).filter(x => x.acc !== null && (x.acc < .75 || x.mist >= 3))
      .sort((a, b) => (a.acc - a.mist * .02) - (b.acc - b.mist * .02)).slice(0, 6);
  },
  why(x) {
    const parts = [`${Math.round(x.acc * 100)}% goed van ${x.recent ? 'de laatste' : ''} ${x.n} vragen`.replace('  ', ' ')];
    if (x.mist) parts.push(`${x.mist} ${x.mist === 1 ? 'fout' : 'fouten'} om nog eens te proberen`);
    return parts.join(' · ');
  },
  label(acc) { return acc < .5 ? ['Heel lastig', 'hard'] : acc < .65 ? ['Lastig', 'mid'] : ['Kan nog beter', 'soft']; },
  /* de onderwerpen van het plan: zelf gekozen, of door Slimzy (de lastigste 3) */
  topics(p) {
    const pl = p.plan || {};
    if (!pl.auto) return (pl.topics || []).filter(id => TOPIC[id]);
    const adv = this.advice(p).slice(0, 3).map(x => x.t.id);
    if (adv.length) return adv;
    /* nog niets lastig: oefen dan wat het minst geoefend is */
    return this.mine(p).map(t => this.score(p, t)).sort((a, b) => a.rounds - b.rounds).slice(0, 3).map(x => x.t.id);
  },
  /* de dagdoelen van vandaag (vast voor de hele dag) */
  today(p) {
    const pl = p.plan; if (!pl || !pl.on) return null;
    if (pl.day !== today()) {
      const ids = this.topics(p), per = Math.min(pl.per || 2, ids.length), k = dayNo();
      const pick = Array.from({ length: per }, (_, i) => ids[(k * per + i) % ids.length]).filter((x, i, a) => a.indexOf(x) === i);
      pl.day = today(); pl.goals = pick; pl.base = Object.fromEntries(pick.map(id => [id, p.stats[id]?.n || 0]));
      pl.start = pl.start || {}; pick.forEach(id => { if (pl.start[id] === undefined) { const s = this.score(p, TOPIC[id]); pl.start[id] = s.acc === null ? null : Math.round(s.acc * 100); } });
      Store.save();
    }
    const goals = (pl.goals || []).filter(id => TOPIC[id]).map(id => ({ t: TOPIC[id], done: (p.stats[id]?.n || 0) - (pl.base[id] || 0) >= 1 }));
    return { goals, all: goals.length > 0 && goals.every(g => g.done), paid: pl.paidDay === today(), auto: !!pl.auto };
  },
  check(p) {
    const d = this.today(p); if (!d || !d.all || d.paid) return;
    p.plan.paidDay = today(); p.plan.daysDone = (p.plan.daysDone || 0) + 1; p.coins += this.BONUS; Store.save();
    setTimeout(() => { toast(`${Ico.mini('doel')} Dagdoelen gehaald! +${this.BONUS} munten`); Sound.win(); confetti.win(); }, 1400);
  }
};

/* router: na elke ronde kijken of de dagdoelen gehaald zijn */
const _routeP = App.route;
App.route = function () { const p = Store.profile; if (p) Plan.check(p); return _routeP.call(this); };

/* ---------- kaart: kaartje met de dagdoelen ---------- */
const _homeP = App.vHome;
App.vHome = function (m) {
  _homeP.call(this, m);
  const p = Store.profile, d = Plan.today(p), at = $('.home-side .goal-card', m); if (!d || !d.goals.length || !at) return;
  at.insertAdjacentHTML('beforebegin', `<div class="quest small plan-card ${d.all ? 'all' : ''}">
    <div class="pl-head">${emo(Ico.doel)}<span class="q-txt"><b>${d.all ? 'Dagdoelen gehaald!' : 'Jouw dagdoelen'}</b><small>${d.all ? 'Super gedaan. Morgen staan er nieuwe klaar.' : `${d.auto ? 'Hier word je nog beter in' : 'Gekozen door je ouders'} · +${Plan.BONUS} munten als alles af is`}</small></span></div>
    ${d.goals.map(g => `<a class="pl-row ${g.done ? 'done' : ''}" href="#/play/${g.t.id}"><span class="pl-ic">${Art.topic[g.t.id] || g.t.icon || ''}</span><span class="pl-txt"><b>${g.t.name}</b><small>${g.done ? 'Klaar!' : 'Oefen 1 ronde'}</small></span>${g.done ? `<span class="pl-ok">${Ico.mini('check')}</span>` : '<span class="go">Start</span>'}</a>`).join('')}</div>`);
};

/* ---------- dagopdracht: met plan gaat de helft over de oefenonderwerpen ---------- */
const _dailyP = App.vDaily;
App.vDaily = function (m) {
  const p = Store.profile, pl = p.plan;
  if (!pl || !pl.on || p.daily === today()) return _dailyP.call(this, m);
  const focus = Plan.topics(p).map(id => TOPIC[id]).filter(Boolean);
  if (!focus.length) return _dailyP.call(this, m);
  const rest = shuffle(Plan.mine(p).filter(t => !focus.includes(t)));
  const ts = shuffle([...Array.from({ length: 4 }, (_, i) => focus[i % focus.length]), ...Array.from({ length: 4 }, (_, i) => rest[i % rest.length] || focus[i % focus.length])]);
  const qs = ts.map(t => { const q = t.gen(clamp(p.group, t.g[0], t.g[1]), 2); q._topic = t.id; q.q = `<small class="tag">${t.name}</small><br>` + q.q; return q; });
  const qz = new Quiz(m, { title: 'Dagopdracht', icon: Ico.cadeau, color: '#e84393', questions: qs, mode: 'daily', again: false, onQuit: () => this.go('#/home') });
  this.cleanup = () => qz.destroy();
};

/* ---------- ouderportaal: advies en oefenplan ---------- */
const _parentsP = App.vParents;
App.vParents = function (m) {
  _parentsP.call(this, m);
  if (!this.parentOk) return;
  const p = Store.profile, wr = $('.week-rep', m); if (!wr) return;
  $$('.warnbox', m).forEach(x => x.remove());   /* de oude "aandachtspunten" staan nu in het advies */
  const pl = p.plan || { on: false, auto: true, per: 2, topics: [] }, adv = Plan.advice(p), d = Plan.today(p);
  const chosen = pl.auto ? Plan.topics(p) : (pl.topics || []);
  const bar = x => { const [l, c] = Plan.label(x.acc); return `<div class="adv-row"><div class="adv-top"><b>${x.t.name}</b><span class="adv-tag ${c}">${l}</span></div>
    <div class="track"><div style="width:${Math.round(x.acc * 100)}%"></div></div><small class="muted">${Plan.why(x)}</small>
    ${!pl.auto ? `<button class="chipbtn adv-pick ${chosen.includes(x.t.id) ? 'on' : ''}" data-t="${x.t.id}">${chosen.includes(x.t.id) ? 'In het plan' : 'Toevoegen aan plan'}</button>` : ''}</div>`; };
  const prog = id => { const s = Plan.score(p, TOPIC[id]), st = (pl.start || {})[id]; if (s.acc === null || st === undefined || st === null || Math.round(s.acc * 100) === st) return ''; const now = Math.round(s.acc * 100), diff = now - st;
    return `<li>${TOPIC[id].name}: was ${st}%, nu <b>${now}%</b> ${diff > 0 ? `<span class="up">+${diff}</span>` : ''}</li>`; };
  const progList = Object.keys(pl.start || {}).filter(id => TOPIC[id]).map(prog).filter(Boolean);
  wr.insertAdjacentHTML('afterend', `<div class="panel plan-panel"><h3>Advies en dagdoelen</h3>
    <p class="muted">Slimzy kijkt welke onderwerpen ${esc(p.name)} nog lastig vindt. Zet het oefenplan aan, dan krijgt ${esc(p.name)} elke dag dagdoelen met precies die onderwerpen, en gaat de helft van de dagopdracht erover.</p>
    ${adv.length ? `<h4>Hier heeft ${esc(p.name)} het nog moeilijk mee</h4>${adv.map(bar).join('')}` : `<p class="adv-none">Er is niets wat echt lastig gaat${Object.keys(p.stats).length ? '. Knap!' : ': er is nog te weinig geoefend om advies te geven.'} Met het plan aan oefent ${esc(p.name)} dan de onderwerpen die het minst geoefend zijn.</p>`}
    <div class="plan-set">
      <label class="toggle big"><input type="checkbox" id="plon" ${pl.on ? 'checked' : ''}> Oefenplan aan</label>
      ${pl.on ? `<label class="lbl">Wie kiest de onderwerpen?</label>
      <div class="chips" id="plmode"><button data-v="auto" class="chipbtn ${pl.auto ? 'on' : ''}">Slimzy kiest de lastigste (aanbevolen)</button><button data-v="zelf" class="chipbtn ${!pl.auto ? 'on' : ''}">Ik kies zelf</button></div>
      ${!pl.auto ? `<label class="lbl" for="pladd">Ander onderwerp toevoegen</label><select class="field" id="pladd"><option value="">Kies een onderwerp…</option>${SUBJECTS.map(s => `<optgroup label="${s.name}">${Plan.mine(p).filter(t => t.s === s.id && !chosen.includes(t.id)).map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</optgroup>`).join('')}</select>
        <div class="chips">${chosen.filter(id => TOPIC[id]).map(id => `<button class="chipbtn on pl-del" data-t="${id}">${TOPIC[id].name} <i aria-hidden="true">×</i></button>`).join('') || '<span class="muted">Nog geen onderwerpen gekozen.</span>'}</div>` : `<p class="muted">Nu in het plan: <b>${chosen.map(id => TOPIC[id].name).join(', ')}</b>. Slimzy past dit elke dag aan: wat beter gaat, maakt plaats voor iets anders.</p>`}
      <label class="lbl">Dagdoelen per dag</label>
      <div class="chips" id="plper">${[1, 2, 3].map(v => `<button data-v="${v}" class="chipbtn ${(pl.per || 2) === v ? 'on' : ''}">${v} ${v === 1 ? 'onderwerp' : 'onderwerpen'}</button>`).join('')}</div>
      ${d && d.goals.length ? `<div class="plan-today"><b>Vandaag</b>${d.goals.map(g => `<span class="${g.done ? 'ok' : ''}">${g.done ? Ico.mini('check') : ''}${g.t.name}</span>`).join('')}<small class="muted">${d.all ? 'Gehaald!' : `Elk doel is 1 ronde. Alles af = ${Plan.BONUS} munten.`}${pl.daysDone ? ` Al ${pl.daysDone} ${pl.daysDone === 1 ? 'dag' : 'dagen'} gehaald.` : ''}</small></div>` : ''}
      ${progList.length ? `<h4>Vooruitgang sinds het plan</h4><ul class="plan-prog">${progList.join('')}</ul>` : ''}` : ''}
    </div></div>`);
  const save = (msg) => { p.plan = pl; pl.day = null; Store.save(); if (msg) toast(msg); this.route(); };
  $('#plon', m).onchange = e => { pl.on = e.target.checked; if (pl.on && !pl.auto && !(pl.topics || []).length) pl.topics = adv.slice(0, 3).map(x => x.t.id); save(pl.on ? 'Oefenplan staat aan' : 'Oefenplan staat uit'); };
  $$('#plmode button', m).forEach(b => b.onclick = () => { pl.auto = b.dataset.v === 'auto'; if (!pl.auto && !(pl.topics || []).length) pl.topics = Plan.advice(p).slice(0, 3).map(x => x.t.id); save(); });
  $$('#plper button', m).forEach(b => b.onclick = () => { pl.per = +b.dataset.v; save(); });
  $$('.adv-pick', m).forEach(b => b.onclick = () => { const id = b.dataset.t; pl.topics = pl.topics || []; pl.topics = pl.topics.includes(id) ? pl.topics.filter(x => x !== id) : [...pl.topics, id]; save(); });
  $$('.pl-del', m).forEach(b => b.onclick = () => { pl.topics = (pl.topics || []).filter(x => x !== b.dataset.t); save(); });
  const add = $('#pladd', m); if (add) add.onchange = () => { if (add.value) { pl.topics = [...(pl.topics || []), add.value]; save('Toegevoegd aan het plan'); } };
};

/* Schooly – oefen-engine (adaptief niveau, feedback, beloningen) */
const PRAISE = ['Goed zo! 🎉', 'Super! ⭐', 'Top gedaan! 👏', 'Knap hoor! 💪', 'Geweldig! 🚀', 'Helemaal goed! ✅', 'Jij bent een kanjer! 🏆', 'Wauw! 🤩'];
const COMFORT = ['Bijna! Kijk nog eens goed.', 'Oei, niet helemaal. Volgende keer beter!', 'Geeft niks, van fouten leer je! 💡', 'Net niet! Probeer de uitleg te lezen.'];

function normalize(s, q) {
  let x = String(s).trim().toLowerCase().replace(/\s+/g, ' ').replace(/[−–]/g, '-');
  if (q && q.numeric) { x = x.replace(/\s/g, '').replace(/^€/, ''); if (q.stripDots) x = x.replace(/\./g, ''); x = x.replace(',', '.'); }
  return x;
}
const stripAccents = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
function isCorrect(q, given) {
  if (q.type === 'mc') return given === q.answer;
  const g = normalize(given, q), cands = [q.answer, ...(q.accept || [])].map(a => normalize(a, q));
  if (q.numeric) { const n = parseFloat(g); return !isNaN(n) && /^-?\d*\.?\d+$/.test(g) && cands.some(c => Math.abs(parseFloat(c) - n) < 1e-9); }
  return cands.includes(g) || cands.map(stripAccents).includes(stripAccents(g));
}
function renderOpt(o) {
  if (/^\d+\/\d+$/.test(o)) { const [a, b] = o.split('/'); return frac(a, b); }
  return esc(o);
}

class Quiz {
  /* opts: {title, color, topicId?, gen(i,lvl)? , questions?, count, mode:'topic'|'daily'|'review', onDone} */
  constructor(el, opts) {
    this.el = el; this.o = opts; this.p = Store.profile;
    this.count = opts.questions ? opts.questions.length : opts.count || 10;
    this.i = 0; this.right = 0; this.results = []; this.seen = new Set();
    this.lvl = opts.topicId ? (this.p.levels[opts.topicId] || 1) : 2;
    this.streak = 0; this.wrongRow = 0; this.start = Date.now(); this.coinsEarned = 0; this.usedJoker = false;
    this.keyHandler = e => this.onKey(e);
    document.addEventListener('keydown', this.keyHandler);
    this.next();
  }
  destroy() { document.removeEventListener('keydown', this.keyHandler); if (Speech.ok) speechSynthesis.cancel(); }
  makeQ() {
    if (this.o.questions) return this.o.questions[this.i];
    let q;
    for (let t = 0; t < 15; t++) { q = this.o.gen(this.i, this.lvl); if (!this.seen.has(q.q + (q.visual || ''))) break; }
    this.seen.add(q.q + (q.visual || ''));
    return q;
  }
  next() {
    if (this.i >= this.count) return this.finish();
    this.q = this.makeQ(); this.answered = false; this.sel = null;
    const q = this.q, pct = (this.i / this.count) * 100;
    const lvlDots = this.o.topicId ? `<span class="lvl" title="Niveau">${'●'.repeat(this.lvl)}${'○'.repeat(3 - this.lvl)}</span>` : '';
    this.el.innerHTML = `
      <div class="quiz" style="--sc:${this.o.color || 'var(--primary)'}">
        <div class="quiz-top">
          <button class="icon-btn" id="qx" title="Stoppen">✕</button>
          <div class="progress"><div style="width:${pct}%"></div></div>
          <span class="qcount">${this.i + 1}/${this.count}</span>${lvlDots}
        </div>
        <div class="quiz-title">${this.o.title}</div>
        <div class="card qcard pop-in">
          <div class="qtext">${q.q}${q.speak ? `<button class="speak" id="qspeak" title="Voorlezen">🔊</button>` : ''}</div>
          ${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}
          <div class="answers" id="answers"></div>
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;
    $('#qx', this.el).onclick = async () => { if (this.i === 0 || await ask('Wil je stoppen? Je voortgang van deze ronde gaat verloren.', 'Stoppen', 'Doorgaan')) { this.destroy(); this.o.onQuit ? this.o.onQuit() : history.back(); } };
    if (q.speak) $('#qspeak', this.el).onclick = () => Speech.speak(q.speak, q.lang || 'nl-NL');
    if (q.autoSpeak && q.speak) setTimeout(() => Speech.speak(q.speak, q.lang || 'nl-NL'), 350);
    const A = $('#answers', this.el);
    if (q.type === 'mc') {
      A.className = 'answers mc' + (q.options.length === 2 ? ' two' : '') + (q.options.some(o => o.length > 22) ? ' long' : '');
      A.innerHTML = q.options.map((o, k) => `<button class="opt" data-v="${esc(o)}"><span class="k">${k + 1}</span>${renderOpt(o)}</button>`).join('') +
        (q.options.length >= 4 ? `<button class="joker" id="joker" ${this.p.coins < 5 || this.usedJoker ? 'disabled' : ''}>💡 50/50 joker <small>(5 🪙)</small></button>` : '');
      $$('.opt', A).forEach(b => b.onclick = () => this.answer(b.dataset.v, b));
      const j = $('#joker', A); if (j) j.onclick = () => this.joker();
    } else {
      A.className = 'answers inp';
      A.innerHTML = `<form id="f" autocomplete="off"><input id="in" ${q.numeric ? 'inputmode="decimal"' : 'autocapitalize="off" spellcheck="false"'} placeholder="Typ je antwoord"><button class="btn primary">Check ✔</button></form>
        ${q.numeric ? `<div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '-'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="del" class="del">⌫</button></div>` : ''}`;
      const inp = $('#in', A);
      $('#f', A).onsubmit = e => { e.preventDefault(); if (inp.value.trim()) this.answer(inp.value); };
      $$('.keypad button', A).forEach(b => b.onclick = () => { Sound.click(); inp.value = b.dataset.k === 'del' ? inp.value.slice(0, -1) : inp.value + b.dataset.k; });
      if (!('ontouchstart' in window)) setTimeout(() => inp.focus(), 50);
    }
  }
  joker() {
    if (this.answered || this.usedJoker || this.p.coins < 5) return;
    this.p.coins -= 5; this.usedJoker = true; Store.save(); App.updateTop();
    const wrong = $$('.opt', this.el).filter(b => b.dataset.v !== this.q.answer);
    sample(wrong, Math.min(2, wrong.length - 1)).forEach(b => { b.disabled = true; b.classList.add('gone'); });
    $('#joker', this.el).disabled = true;
  }
  onKey(e) {
    if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && this.answered) { e.preventDefault(); this.cont(); } return; }
    if (this.answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.cont(); return; }
    if (!this.answered && this.q?.type === 'mc' && /^[1-6]$/.test(e.key)) { const b = $$('.opt', this.el)[+e.key - 1]; if (b && !b.disabled) b.click(); }
  }
  answer(v, btn) {
    if (this.answered) return; this.answered = true;
    const q = this.q, ok = isCorrect(q, v), tid = q._topic || this.o.topicId;
    this.results.push({ ok, tid });
    if (ok) { this.right++; this.streak++; this.wrongRow = 0; Sound.good(); }
    else { this.streak = 0; this.wrongRow++; Sound.bad(); }
    if (this.o.topicId) {
      if (this.streak >= 3 && this.lvl < 3) { this.lvl++; this.streak = 0; toast('⬆️ Niveau omhoog! Het wordt iets moeilijker.'); }
      if (this.wrongRow >= 2 && this.lvl > 1) { this.lvl--; this.wrongRow = 0; }
    }
    App.recordAnswer(tid, ok, q);
    if (q.type === 'mc') {
      $$('.opt', this.el).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); });
      if (!ok && btn) btn.classList.add('wrong');
    } else {
      const inp = $('#in', this.el); inp.disabled = true; inp.classList.add(ok ? 'right' : 'wrong');
      $$('.answers button', this.el).forEach(b => b.disabled = true);
    }
    if (q.speakAfter && q.speak) setTimeout(() => Speech.speak(q.speak, q.lang || 'nl-NL'), 300);
    const fb = $('#fb', this.el);
    fb.className = 'feedback show ' + (ok ? 'ok' : 'nok');
    fb.innerHTML = `<div class="fb-inner"><div class="fb-mascot">${ok ? '🦉' : '🦉'}</div><div class="fb-text">
        <b>${ok ? pick(PRAISE) : pick(COMFORT)}</b>
        ${!ok ? `<div>Het goede antwoord is: <span class="ans">${renderOpt(q.answer)}</span></div>` : ''}
        ${q.explain && (!ok || this.p.group >= 6) ? `<div class="explain">💡 ${q.explain}</div>` : ''}
      </div><button class="btn ${ok ? 'good' : 'primary'}" id="cont">Verder ➜</button></div>`;
    $('#cont', fb).onclick = () => this.cont();
    if (ok) $('.qcard', this.el).classList.add('bounce'); else $('.qcard', this.el).classList.add('shake');
  }
  cont() { if (!this.answered) return; this.i++; this.next(); }
  finish() {
    this.destroy();
    const secs = Math.round((Date.now() - this.start) / 1000), pct = this.right / this.count;
    const stars = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0;
    let coins = this.right * 2 + (stars === 3 ? 10 : 0), xp = this.right * 10 + stars * 5;
    if (this.o.mode === 'daily') { coins += 30; xp += 50; }
    const p = this.p;
    if (this.o.topicId) {
      const prev = p.stars[this.o.topicId] || 0;
      if (stars > prev) p.stars[this.o.topicId] = stars;
      p.levels[this.o.topicId] = this.lvl;
      const st = p.stats[this.o.topicId] || (p.stats[this.o.topicId] = { r: 0, w: 0, n: 0, t: 0 });
      st.n++; st.t += secs;
    }
    p.totalTime = (p.totalTime || 0) + secs;
    const d = App.day(); d.t += secs; d.sessions = (d.sessions || 0) + 1;
    if (this.o.mode === 'daily') p.daily = today();
    App.addReward(coins, xp);
    Store.save();
    const msg = stars === 3 ? 'Fantastisch gedaan!' : stars === 2 ? 'Heel goed gedaan!' : stars === 1 ? 'Goed geprobeerd!' : 'Blijf oefenen, je kunt het!';
    this.el.innerHTML = `
      <div class="result card pop-in">
        <div class="mascot-big">${stars >= 2 ? '🦉🎉' : '🦉'}</div>
        <h2>${msg}</h2>
        <div class="stars-big">${[1, 2, 3].map(s => `<span class="${s <= stars ? 'on' : ''}" style="animation-delay:${s * .25}s">★</span>`).join('')}</div>
        <p class="score">${this.right} van de ${this.count} goed</p>
        <div class="rewards"><div>🪙 +${coins}</div><div>✨ +${xp} XP</div><div>⏱️ ${Math.floor(secs / 60)}:${pad2(secs % 60)}</div></div>
        ${this.o.mode === 'daily' ? '<p class="bonus">🎁 Dagopdracht-bonus binnen!</p>' : ''}
        <div class="row center">
          ${this.o.again !== false ? '<button class="btn primary" id="again">🔁 Nog een keer</button>' : ''}
          <button class="btn" id="back">⬅ Terug</button>
        </div>
      </div>`;
    if (stars >= 2) { confetti(); Sound.win(); } else Sound.coin();
    const again = $('#again', this.el); if (again) again.onclick = () => App.route(true);
    $('#back', this.el).onclick = () => this.o.onQuit ? this.o.onQuit() : history.back();
    App.checkBadges();
    App.updateTop();
  }
}

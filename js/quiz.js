/* Slimzy – oefen-engine (adaptief niveau, feedback, beloningen) */
const PRAISE = ['Goed zo!', 'Super!', 'Top gedaan!', 'Knap hoor!', 'Geweldig!', 'Helemaal goed!', 'Jij bent een kanjer!', 'Wauw!'];
const COMFORT = ['Bijna! Kijk nog eens goed.', 'Oei, net niet.', 'Geeft niks, van fouten leer je!', 'Net niet! Lees de uitleg maar.'];
const ANS_COL = ['#ff6b6b', '#4c9aff', '#ffb020', '#a259ff'];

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
  constructor(el, opts) {
    this.el = el; this.o = opts; this.p = Store.profile;
    this.count = opts.questions ? opts.questions.length : opts.count || 10;
    this.i = 0; this.right = 0; this.marks = []; this.seen = new Set();
    this.lvl = opts.topicId ? (this.p.levels[opts.topicId] || 1) : 2;
    this.streak = 0; this.wrongRow = 0; this.start = Date.now(); this.usedJoker = false;
    this.keyHandler = e => this.onKey(e);
    document.addEventListener('keydown', this.keyHandler);
    this.fitHandler = () => this.fitSoon();
    addEventListener('resize', this.fitHandler);
    document.body.classList.add('in-quiz');
    $('#coach')?.remove();
    this.next();
  }
  destroy() { document.body.classList.remove('in-quiz'); document.removeEventListener('keydown', this.keyHandler); removeEventListener('resize', this.fitHandler); Speech.stop(); if (App.say) App.say = null; }
  /* De hele opdracht past op het scherm, zonder scrollen: is het bord te hoog, dan wordt het iets kleiner getoond */
  fitSoon() { cancelAnimationFrame(this.fitRaf); this.fitRaf = requestAnimationFrame(() => requestAnimationFrame(() => this.fit())); }
  fit() {
    const st = $('.q-stage', this.el), board = $('#board', this.el);
    if (!st || !board || !st.isConnected) return;
    st.style.zoom = '';
    const avail = innerHeight - Math.max(0, st.getBoundingClientRect().top) - 14;
    const need = board.offsetHeight + 24;
    const z = Math.max(.7, Math.min(1, avail / need));
    if (z < .99) st.style.zoom = z.toFixed(3);
  }
  makeQ() {
    if (this.o.questions) return this.o.questions[this.i];
    let q;
    for (let t = 0; t < 15; t++) { q = this.o.gen(this.i, this.lvl); if (!this.seen.has(q.q + (q.visual || ''))) break; }
    this.seen.add(q.q + (q.visual || ''));
    return q;
  }
  /* Lees de vraag (en de antwoorden) voor */
  readQ(btn) {
    const q = this.q; if (!q) return;
    if (Speech.busy) { Speech.stop(); return; }
    /* luister- en dicteevragen: alleen het woord/de zin; anders de vraag plus de antwoorden */
    if (q.speak && (q.autoSpeak || (q.speakAfter && this.answered))) return Speech.speak(q.speak, q.lang || 'nl-NL', (q.lang || '').startsWith('en') ? .85 : .9, btn);
    /* plaatjesvragen voor de jongste groepen hebben een eigen, gesproken vraag */
    if (q.say) return Speech.speak(q.say, 'nl-NL', .9, btn);
    const vis = $('.qvisual .reading', this.el), opts = $$('.opt .ot', this.el).map(o => Speech.clean(o.innerHTML));
    let t = (vis ? ($$('h4, p', vis).map(x => x.textContent).join('. ') || vis.textContent) + '. ' : '') + q.q;
    if (opts.length && !this.answered) t += '. Is het: ' + opts.map((o, k) => 'ABCD'[k] + ', ' + o).join('. ') + '?';
    Speech.speak(t, 'nl-NL', .9, btn);
  }
  dots() {
    return `<ol class="qdots">${Array.from({ length: this.count }, (_, k) => `<li class="${this.marks[k] === true ? 'ok' : this.marks[k] === false ? 'nok' : k === this.i ? 'cur' : ''}">${this.marks[k] === true ? Art.icons.ster : ''}</li>`).join('')}</ol>`;
  }
  next() {
    if (this.i >= this.count) return this.finish();
    this.q = this.makeQ(); this.answered = false;
    const q = this.q;
    this.el.innerHTML = `
      <div class="quiz ${this.p.group <= 4 ? 'young' : ''}" style="--sc:${this.o.color || 'var(--primary)'}">
        <div class="quiz-top">
          <button class="round-btn" id="qx" aria-label="Stoppen">${Art.icons.kruis}</button>
          <div class="qt-title"><span>${this.o.icon || ''}</span> ${this.o.title}${this.o.topicId ? `<em class="lvl">Niveau ${this.lvl}</em>` : ''}</div>
          <button class="q-help" id="qhelp" aria-label="Olli helpt je">${Art.owl('happy', 34)}<span>Hulp</span></button>
          ${this.dots()}
        </div>
        <div class="q-stage">
          <button class="q-owl" id="qowl" aria-label="Olli helpt je">${Art.owl('think', 110)}<span class="q-owl-tip">Tik op mij voor hulp!</span></button>
          <div class="board pop-in" id="board">
            <div class="qtext">${q.q}<button class="speak" id="qspeak" aria-label="Voorlezen">${Art.icons.speaker}</button></div>
            ${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}
            <div class="answers" id="answers"></div>
          </div>
        </div>
        <div class="feedback" id="fb"></div>
      </div>`;
    $('#qx', this.el).onclick = async () => { if (this.i === 0 || await ask('Wil je stoppen? Je voortgang van deze ronde gaat verloren.', 'Stoppen', 'Doorgaan')) { this.destroy(); this.o.onQuit(); } };
    $('#qspeak', this.el).onclick = e => this.readQ(e.currentTarget);
    $('#qowl', this.el).onclick = $('#qhelp', this.el).onclick = () => this.help();
    /* de eerste keer bij een opdracht vertelt Olli vanzelf wat je gaat doen */
    if (this.i === 0 && this.o.topicId && !(this.p.helpSeen || {})[this.o.topicId] && hulpFor(this.o.topicId)) {
      this.p.helpSeen = this.p.helpSeen || {}; this.p.helpSeen[this.o.topicId] = 1; Store.save();
      setTimeout(() => { if (this.q === q && !this.answered && this.el.isConnected) this.help(true); }, 600);
    }
    /* twee keer fout op rij? Dan laat Olli zien dat hij kan helpen */
    if (this.wrongRow >= 2) { $('#qhelp', this.el).classList.add('wave'); $('#qowl', this.el).classList.add('wave'); }
    App.say = btn => this.readQ(btn || $('#qspeak', this.el));
    { const hf = this.o.topicId ? hulpFor(this.o.topicId) : null; if (hf) setTimeout(() => { if (this.q === q) Speech.prefetch(hf[0]); }, 2500); } /* Olli's hulp alvast klaarzetten */
    if (q.autoSpeak && q.speak) setTimeout(() => Speech.speak(q.speak, q.lang || 'nl-NL', .9, null, true), 350);
    /* groep 3 en 4 kunnen nog niet (goed) lezen: de vraag wordt vanzelf voorgelezen */
    else if (this.p.group <= 4) setTimeout(() => { if (this.q === q && !this.answered) { Speech.stop(); this.readQ($('#qspeak', this.el)); } }, 450);
    const A = $('#answers', this.el);
    if (q.type === 'mc') {
      A.className = 'answers mc' + (q.options.length === 2 ? ' two' : '') + (q.options.length === 3 ? ' three' : '') + (q.options.some(o => o.length > 22) ? ' long' : '') + (q.options.every(o => String(o).replace(/<[^>]+>/g, '').length <= 10) ? ' short' : '');
      A.innerHTML = q.options.map((o, k) => `<button class="opt" data-v="${esc(o)}" style="--oc:${ANS_COL[k % 4]}"><span class="k">${'ABCD'[k]}</span><span class="ot">${renderOpt(o)}</span></button>`).join('') +
        (q.options.length >= 4 ? `<button class="joker" id="joker" ${this.p.coins < 5 || this.usedJoker ? 'disabled' : ''}>50/50 joker <i>${Art.icons.munt}</i>5</button>` : '');
      $$('.opt', A).forEach(b => b.onclick = () => this.answer(b.dataset.v, b));
      const j = $('#joker', A); if (j) j.onclick = () => this.joker();
    } else {
      A.className = 'answers inp';
      A.innerHTML = `<form id="f" autocomplete="off"><input id="in" ${q.numeric ? 'inputmode="decimal"' : 'autocapitalize="off" spellcheck="false"'} placeholder="Typ je antwoord" aria-label="Antwoord"><button class="btn primary">Check</button></form>
        ${q.numeric ? `<div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '-'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="del" class="del">wissen</button></div>` : ''}`;
      const inp = $('#in', A);
      $('#f', A).onsubmit = e => { e.preventDefault(); if (inp.value.trim()) this.answer(inp.value); };
      $$('.keypad button', A).forEach(b => b.onclick = () => { Sound.click(); inp.value = b.dataset.k === 'del' ? inp.value.slice(0, -1) : inp.value + b.dataset.k; });
      if (!('ontouchstart' in window)) setTimeout(() => inp.focus(), 50);
    }
    this.fitSoon();
  }
  /* Olli helpt: uitleg van de opdracht, een tip, en hulp bij deze vraag (of uitleg na een fout antwoord) */
  help(intro = false) {
    const q = this.q, hf = this.o.topicId ? hulpFor(this.o.topicId) : null, lines = [];
    const plain = x => String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (this.answered) {
      const ok = this.marks[this.i];
      if (ok) lines.push(`Goed gedaan! ${q.explain ? 'Zo zit het: ' + q.explain : 'Dat antwoord klopt helemaal.'}`);
      else lines.push(`Geeft niks, daar leer je van! Het goede antwoord is <b>${esc(plain(q.answer))}</b>.`, ...(q.explain ? [`Kijk, zo zit het: ${q.explain}`] : []));
      if (hf) lines.push(`Tip: ${hf[1]}`);
      lines.push('Tik op Verder, dan gaan we door naar de volgende vraag.');
    } else if (intro) {
      lines.push(`Hoi ${esc(this.p.name)}! ${hf[0]}`, `Tip: ${hf[1]}`, `Je krijgt ${this.count} vragen. Kom je er niet uit? Tik dan op mij, dan help ik je!`);
    } else {
      if (hf) lines.push(hf[0], `Tip: ${hf[1]}`);
      else lines.push('Ik help je! Lees de vraag rustig door.');
      const k = q.type === 'mc' ? 'Kies het antwoord dat volgens jou klopt.' + (q.options.length >= 4 && !this.usedJoker ? ' Twijfel je echt? Met de 50/50 joker vallen er twee foute antwoorden af.' : ' Streep eerst in je hoofd de antwoorden weg die zeker niet kunnen.')
        : q.numeric ? 'Typ je antwoord met de toetsen en tik op Check. Gebruik een komma voor kommagetallen.' : 'Typ je antwoord en tik op Check. Let goed op elke letter.';
      lines.push(`Bij deze vraag: ${k} Wil je de vraag horen? Tik dan op de luidspreker.`);
    }
    $$('.wave', this.el).forEach(x => x.classList.remove('wave'));
    App.coach(lines, { speakNow: !intro, done: this.answered ? 'Oké!' : 'Aan de slag!' });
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
    if (!this.answered && this.q?.type === 'mc') { const k = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()]; const b = $$('.opt', this.el)[k]; if (b && !b.disabled) b.click(); }
  }
  answer(v, btn) {
    if (this.answered) return; this.answered = true;
    const q = this.q, ok = isCorrect(q, v), tid = q._topic || this.o.topicId;
    this.marks[this.i] = ok;
    if (ok) { this.right++; this.streak++; this.wrongRow = 0; Sound.good(); }
    else { this.streak = 0; this.wrongRow++; Sound.bad(); }
    if (this.o.topicId) {
      if (this.streak >= 3 && this.lvl < 3) { this.lvl++; this.streak = 0; toast('Niveau omhoog! Het wordt iets moeilijker.'); }
      if (this.wrongRow >= 2 && this.lvl > 1) { this.lvl--; this.wrongRow = 0; }
    }
    App.recordAnswer(tid, ok, q);
    if (q.type === 'mc') {
      $$('.opt', this.el).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); else if (b !== btn) b.classList.add('dim'); });
      if (!ok && btn) btn.classList.add('wrong');
    } else {
      const inp = $('#in', this.el); inp.disabled = true; inp.classList.add(ok ? 'right' : 'wrong');
      $$('.answers button', this.el).forEach(b => b.disabled = true);
    }
    $('.qdots', this.el).outerHTML = this.dots();
    $('#qowl .owl', this.el).outerHTML = Art.owl(ok ? (this.streak >= 2 ? 'cheer' : 'happy') : 'sad', 110);
    $('#qowl', this.el).classList.add(ok ? 'jump' : 'droop');
    if (q.speakAfter && q.speak) setTimeout(() => Speech.speak(q.speak, q.lang || 'nl-NL'), 300);
    const fb = $('#fb', this.el);
    fb.className = 'feedback show ' + (ok ? 'ok' : 'nok');
    fb.innerHTML = `<div class="fb-inner"><div class="fb-text">
        <b>${ok ? pick(PRAISE) : pick(COMFORT)}</b>
        ${!ok ? `<div>Het goede antwoord is <span class="ans">${renderOpt(q.answer)}</span></div>` : ''}
        ${q.explain && (!ok || this.p.group >= 6) ? `<div class="explain">${q.explain}</div>` : ''}
      </div><button class="btn ${ok ? 'good' : 'primary'} big" id="cont">Verder</button></div>`;
    $('#cont', fb).onclick = () => this.cont();
    $('#board', this.el).classList.add(ok ? 'bounce' : 'shake');
    if (ok) this.sparkle(btn || $('#in', this.el));
  }
  sparkle(el) {
    if (!el) return; const r = el.getBoundingClientRect();
    for (let k = 0; k < 8; k++) {
      const s = h(`<span class="spark">${Art.icons.ster}</span>`), a = k / 8 * Math.PI * 2;
      s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px';
      s.style.setProperty('--dx', Math.cos(a) * 80 + 'px'); s.style.setProperty('--dy', Math.sin(a) * 60 + 'px');
      document.body.appendChild(s); setTimeout(() => s.parentNode && s.parentNode.removeChild(s), 800);
    }
  }
  cont() { if (!this.answered) return; this.i++; this.next(); }
  finish() {
    this.destroy();
    const secs = Math.round((Date.now() - this.start) / 1000), pct = this.right / this.count;
    const stars = pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .55 ? 1 : 0; /* 1 ster = voldoende: dan gaat de volgende opdracht op het eiland open */
    let coins = this.right * 2 + (stars === 3 ? 10 : 0), xp = this.right * 10 + stars * 5;
    if (this.o.mode === 'daily') { coins += 30; xp += 50; }
    const p = this.p;
    if (this.o.topicId) {
      if (stars > (p.stars[this.o.topicId] || 0)) p.stars[this.o.topicId] = stars;
      p.levels[this.o.topicId] = this.lvl;
      const st = p.stats[this.o.topicId] || (p.stats[this.o.topicId] = { r: 0, w: 0, n: 0, t: 0 });
      st.n++; st.t += secs;
    }
    p.totalTime = (p.totalTime || 0) + secs;
    const d = App.day(); d.t += secs;
    if (this.o.mode === 'daily') p.daily = today();
    App.addReward(coins, xp);
    Store.save();
    const msg = stars === 3 ? 'Fantastisch!' : stars === 2 ? 'Heel goed gedaan!' : stars === 1 ? 'Goed geprobeerd!' : 'Blijf oefenen, je kunt het!';
    this.el.innerHTML = `
      <div class="result panel pop-in" style="--sc:${this.o.color || 'var(--primary)'}">
        <div class="res-ribbon">${msg}</div>
        <div class="stars-big">${[1, 2, 3].map(s => `<span class="${s <= stars ? 'on' : ''}" style="animation-delay:${s * .3}s">${Art.icons.ster}</span>`).join('')}</div>
        <div class="res-scene"><div class="res-owl">${Art.owl(stars >= 2 ? 'cheer' : stars === 1 ? 'happy' : 'sad', 110)}</div>${Art.chest()}</div>
        <p class="score">${this.right} van de ${this.count} goed</p>
        <div class="rewards"><span class="pill big"><i>${Art.icons.munt}</i><b>+<span id="cc">0</span></b></span><span class="pill big xp"><b>+${xp} XP</b></span></div>
        ${this.o.mode === 'daily' ? '<p class="bonus">Dagopdracht-bonus binnen!</p>' : ''}
        ${this.o.topicId && this.o.unlocks && !this.o.wasOpen ? (stars >= 1 ? `<p class="bonus">${Ico.mini('ster')} Voldoende! <b>${this.o.unlocks}</b> is nu open op het eiland.</p>` : `<p class="bonus lockmsg">${Ico.mini('slot')} Haal minstens ${Math.ceil(this.count * .55)} van de ${this.count} goed om <b>${this.o.unlocks}</b> open te maken.</p>`) : ''}
        <div class="row center">
          ${this.o.again !== false ? '<button class="btn primary big" id="again">Nog een keer</button>' : ''}
          <button class="btn big" id="back">Verder</button>
        </div>
      </div>`;
    setTimeout(() => $('.chest', this.el)?.classList.add('open'), 700);
    let c = 0; const ci = setInterval(() => { c = Math.min(coins, c + Math.ceil(coins / 20) || 1); const e = $('#cc', this.el); if (!e) return clearInterval(ci); e.textContent = c; if (c >= coins) { clearInterval(ci); App.updateTop(); } }, 50);
    if (stars >= 2) { setTimeout(() => { confetti.win(); Sound.win(); }, 800); } else setTimeout(() => Sound.coin(), 800);
    const again = $('#again', this.el); if (again) again.onclick = () => App.route();
    $('#back', this.el).onclick = () => this.o.onQuit();
    App.checkBadges();
    const h0 = location.hash, resEl = $('.result', this.el);
    if (this.o.topicId && this.o.unlocks && !this.o.wasOpen) setTimeout(() => {
      if (location.hash !== h0 || !resEl.isConnected) return;
      App.coach(stars >= 1
        ? [`Goed gedaan! Je hebt een voldoende gehaald.`, `Het slotje van <b>${this.o.unlocks}</b> is nu open. Je kunt verder naar het volgende onderdeel!`]
        : [`Bijna! Je had ${this.right} van de ${this.count} goed.`, `Haal minstens ${Math.ceil(this.count * .55)} goed, dan gaat het slotje van <b>${this.o.unlocks}</b> open. Probeer het nog een keer, je kunt het!`],
        { done: stars >= 1 ? 'Verder!' : 'Oké!' });
    }, 1800);
  }
}

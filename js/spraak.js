/* Slimzy – antwoorden inspreken. In de oefenvragen staat een microfoonknop: zeg het antwoord hardop
   en Slimzy kiest het antwoord dat je zei. Werkt alleen als het apparaat spraakherkenning heeft (Safari, Chrome).
   Bij spelling staat de knop uit: "hond" en "hont" klinken hetzelfde. */
const Luister = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const U = { nul: 0, geen: 0, een: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12, dertien: 13, veertien: 14, vijftien: 15, zestien: 16, zeventien: 17, achttien: 18, negentien: 19,
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const T = { twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, zeventig: 70, tachtig: 80, negentig: 90 };
  const flat = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function num(w) {
    w = flat(w);
    if (w in U) return U[w]; if (w in T) return T[w];
    let m = w.match(/^(.*?)duizend(.*)$/);
    if (m) { const a = m[1] ? num(m[1]) : 1, b = m[2] ? num(m[2].replace(/^en/, '')) : 0; return a == null || b == null ? null : a * 1000 + b; }
    m = w.match(/^(.*?)honderd(.*)$/);
    if (m) { const a = m[1] ? num(m[1]) : 1, b = m[2] ? num(m[2].replace(/^en/, '')) : 0; return a == null || b == null || a > 9 ? null : a * 100 + b; }
    m = w.match(/^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)en(twintig|dertig|veertig|vijftig|zestig|zeventig|tachtig|negentig)$/);
    return m ? U[m[1]] + T[m[2]] : null;
  }
  /* "zesenvijftig" -> "56", "drie komma vijf" -> "3,5", "min 4" -> "-4" */
  function words2num(t) {
    const FR = { half: 2, halve: 2, derde: 3, vierde: 4, kwart: 4, vijfde: 5, zesde: 6, zevende: 7, achtste: 8, negende: 9, tiende: 10 };
    let x = flat(t).replace(/[.!?]+$/, '').replace(/(een|twee|drie|vier|vijf|zes|zeven|acht|negen)(kwart|vierde|derde|vijfde|zesde|achtste|tiende)\b/g, '$1 $2').split(/\s+/).map(w => { const n = num(w); return n == null ? w : String(n); }).join(' ');
    x = x.replace(/(\d+) ?(half|halve|derde|vierde|kwart|vijfde|zesde|zevende|achtste|negende|tiende)\b/g, (m, a, c) => a + '/' + FR[c]);
    x = x.replace(/(\d)\.(\d{3})\b/g, '$1$2').replace(/(\d+) ?(komma|punt) ?(\d+)/g, '$1,$3').replace(/\b(min|minus) (\d)/g, '-$2').replace(/(\d+)\.(\d+)/g, '$1,$2');
    return x;
  }
  const clean = s => words2num(String(s).replace(/<[^>]+>/g, ' ')).replace(/[^a-z0-9,\/\- ]/g, ' ').replace(/\s+/g, ' ').trim();
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  /* welk antwoord zei het kind? -1 = niet zeker */
  function match(alts, options) {
    const opts = options.map(o => { let c = clean(o); const f = c.match(/^(\d+)\/(\d+)$/); return f ? [c, `${f[1]} ${f[2]}de`, `${f[1]} ${f[2]}ste`] : [c]; });
    for (const a of alts) {
      const t = clean(a), letter = t.match(/^(antwoord |optie )?([abcd])$/);
      if (letter) { const k = 'abcd'.indexOf(letter[2]); if (k < options.length) return k; }
      let k = opts.findIndex(o => o.includes(t)); if (k >= 0) return k;
      const hits = opts.map((o, k) => o.some(v => v && (' ' + t + ' ').includes(' ' + v + ' ')) ? k : -1).filter(k => k >= 0);
      if (hits.length === 1) return hits[0];
      if (hits.length > 1) return hits.sort((x, y) => opts[y][0].length - opts[x][0].length)[0];
    }
    /* bijna goed verstaan? Alleen als er één duidelijk het dichtst bij ligt */
    const t = clean(alts[0] || ''); if (!t) return -1;
    const sc = opts.map(o => 1 - lev(t, o[0]) / Math.max(t.length, o[0].length, 1)), best = Math.max(...sc), k = sc.indexOf(best);
    return best >= .7 && sc.filter(v => v > best - .15).length === 1 ? k : -1;
  }
  function lastNumber(alts) {
    for (const a of alts) { const m = words2num(a).match(/-?\d+(,\d+)?/g); if (m) return m[m.length - 1]; }
    return null;
  }
  let rec = null;
  function stop() { if (rec) { try { rec.abort(); } catch (e) { } rec = null; } }
  function listen(lang, cb) {
    stop();
    const r = rec = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; const res = e.results[0]; cb('text', Array.from({ length: res.length }, (_, k) => res[k].transcript)); };
    r.onerror = e => { got = true; cb('error', e.error); };
    r.onend = () => { if (rec === r) rec = null; if (!got) cb('error', 'no-speech'); cb('end'); };
    try { r.start(); cb('start'); } catch (e) { cb('error', 'start'); cb('end'); }
  }
  return { get ok() { return !!SR; }, listen, stop, match, lastNumber, words2num };
})();

(() => {
  if (typeof Quiz === 'undefined') return;
  const topicOf = id => (typeof TOPICS !== 'undefined' ? TOPICS.find(t => t.id === id) : null);
  const plain = s => String(s).replace(/<[^>]+>/g, '');
  /* past spreken bij deze vraag? */
  function fits(qz, q) {
    if (!Luister.ok || (Store.profile && Store.profile.noMic)) return false;
    const t = topicOf(q._topic || qz.o.topicId);
    if (t && t.s === 'spelling') return false;
    if (q.speak && q.autoSpeak && q.type !== 'mc') return false; /* dictee */
    if (q.type === 'mc') return q.options.every(o => !/<svg|<img/.test(o) && plain(o).length <= 40);
    return !!q.numeric;
  }
  const langOf = (qz, q) => { const t = topicOf(q._topic || qz.o.topicId); return t && t.s === 'engels' && /in het engels|engelse woord|engels voor/i.test(plain(q.q)) ? 'en-GB' : 'nl-NL'; };

  const _next = Quiz.prototype.next;
  Quiz.prototype.next = function () {
    Luister.stop(); Luister.cur = this;
    const r = _next.apply(this, arguments);
    const q = this.q, A = this.el && $('#answers', this.el);
    if (!q || !A || this.answered || !fits(this, q)) return r;
    const row = document.createElement('div');
    row.className = 'mic-row';
    row.innerHTML = `<button type="button" class="mic-btn" id="qmic" aria-label="Zeg het antwoord">${Ico.microfoon}<span>Zeg het antwoord</span></button><small class="mic-msg" aria-live="polite"></small>`;
    A.after(row);
    const btn = $('#qmic', row), msg = $('.mic-msg', row), lab = $('span', btn);
    const reset = () => { btn.classList.remove('on'); lab.textContent = 'Zeg het antwoord'; };
    btn.onclick = () => {
      if (this.answered) return;
      if (btn.classList.contains('on')) { Luister.stop(); reset(); return; }
      if (typeof Speech !== 'undefined' && Speech.busy) Speech.stop();
      Sound.click(); msg.textContent = ''; msg.className = 'mic-msg';
      Luister.listen(langOf(this, q), (kind, v) => {
        if (this.q !== q || this.answered) return;
        if (kind === 'start') { btn.classList.add('on'); lab.textContent = 'Ik luister...'; }
        else if (kind === 'end') reset();
        else if (kind === 'error') {
          msg.className = 'mic-msg bad';
          msg.textContent = v === 'not-allowed' || v === 'service-not-allowed' ? 'De microfoon mag niet. Zet hem aan bij de instellingen van je telefoon of tablet.'
            : v === 'no-speech' ? 'Ik hoorde niks. Tik nog eens en praat duidelijk.' : v === 'aborted' ? '' : 'Dat lukte niet. Tik op het antwoord.';
          if (v === 'not-allowed' || v === 'service-not-allowed' || v === 'start') btn.disabled = true;
        } else if (kind === 'text') {
          if (q.type === 'mc') {
            const k = Luister.match(v, q.options), b = $$('.opt', this.el)[k];
            if (b && !b.disabled) { msg.textContent = `Je zei: "${v[0]}"`; b.classList.add('heard'); setTimeout(() => { if (this.q === q && !this.answered) b.click(); }, 450); }
            else { msg.className = 'mic-msg bad'; msg.textContent = `Ik hoorde "${v[0]}". Zeg het nog eens of tik op het antwoord.`; }
          } else {
            const n = Luister.lastNumber(v), inp = $('#in', this.el);
            if (n != null && inp) { inp.value = n; msg.textContent = `Je zei: ${n}. Klopt het? Tik op Check.`; inp.classList.add('heard'); }
            else { msg.className = 'mic-msg bad'; msg.textContent = `Ik hoorde "${v[0]}". Zeg alleen het getal.`; }
          }
        }
      });
    };
    if (this.fitSoon) this.fitSoon();
    return r;
  };
  const _ans = Quiz.prototype.answer;
  Quiz.prototype.answer = function () { Luister.stop(); const r = _ans.apply(this, arguments); const row = this.el && $('.mic-row', this.el); if (row) row.remove(); return r; };
  if (Quiz.prototype.destroy) { const _d = Quiz.prototype.destroy; Quiz.prototype.destroy = function () { Luister.stop(); return _d.apply(this, arguments); }; }
})();

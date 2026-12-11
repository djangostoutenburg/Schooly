/* Slimzy – hulpfuncties, geluid, spraak, opslag, confetti */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (arr, n) => shuffle(arr).slice(0, n);
const uniq = arr => [...new Set(arr)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const today = () => new Date().toISOString().slice(0, 10);
const grpName = g => (+g <= 2 ? 'Groep 1-2' : 'Groep ' + g);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Getal in NL-notatie (komma) zonder floating-point-ruis */
function fmt(n) { return String(Number(Number(n).toFixed(6))).replace('.', ','); }
function euro(cents) { return '€ ' + (cents / 100).toFixed(2).replace('.', ','); }
function frac(a, b) { return `<span class="frac"><span>${a}</span><span>${b}</span></span>`; }

function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

function numWrongs(ans, spread = 3, min = 0, count = 6, step = 1) {
  const s = new Set(); let tries = 0;
  while (s.size < count && tries < 200) {
    tries++;
    const v = Number((ans + rnd(-spread, spread) * step).toFixed(6));
    if (v !== ans && v >= min) s.add(v);
  }
  return [...s];
}

/* ---------- Geluid (WebAudio, geen bestanden nodig) ---------- */
const Sound = {
  ctx: null,
  get on() { return Store.data?.settings?.sound !== false; },
  init() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    try { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume(); } catch (e) { }
    AudioFix.unlock();
  },
  tone(freq, dur = .15, type = 'sine', vol = .12, delay = 0) {
    if (!this.on) return; this.init(); if (!this.ctx) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + .02);
  },
  good() { this.tone(660, .12); this.tone(990, .18, 'sine', .12, .1); },
  bad() { this.tone(200, .25, 'triangle', .15); this.tone(150, .3, 'triangle', .12, .12); },
  click() { this.tone(500, .05, 'square', .04); },
  coin() { this.tone(988, .08, 'square', .05); this.tone(1319, .2, 'square', .05, .08); },
  pop() { this.tone(300, .08, 'sawtooth', .08); this.tone(900, .05, 'sine', .06, .03); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .25, 'sine', .12, i * .12)); },
  buy() { this.tone(988, .08, 'square', .05); this.tone(1319, .22, 'square', .05, .08); [1568, 2093, 2637].forEach((f, i) => this.tone(f, .12, 'sine', .06, .2 + i * .06)); },
  lose() { [400, 330, 260].forEach((f, i) => this.tone(f, .3, 'triangle', .12, i * .15)); }
};

/* Trillen bij tikken (op telefoons die het ondersteunen) */
const Haptic = { go(pat) { try { if (Store.data?.settings?.haptic !== false && navigator.vibrate) navigator.vibrate(pat); } catch (e) { } } };
[['good', 18], ['bad', [40, 50, 40]], ['click', 8], ['coin', 12], ['pop', 10], ['win', [20, 60, 20, 60, 80]], ['buy', [12, 40, 12, 40, 30]], ['lose', [60, 40, 60]]].forEach(([k, pat]) => {
  const f = Sound[k]; Sound[k] = function () { Haptic.go(pat); return f.apply(this, arguments); };
});

/* ---------- Voorlezen (natuurlijke stemmen, zie js/stem.js) ---------- */
const Speech = {
  ok: true, gen: 0,
  /* 'apparaat' = de mooiste Nederlandse stem die gratis op het apparaat zelf zit (alleen als er een goede is) */
  get VOICES() { return [['man', 'Man'], ['vrouw', 'Vrouw'], ['kind', 'Kind'], ...(DeviceVoice.best() ? [['apparaat', 'Apparaat (natuurlijk)']] : [])]; },
  TEMPO: [['rustig', 'Rustig', 1.15], ['normaal', 'Normaal', 1], ['vlot', 'Vlot', .88]],
  get voice() { const v = Store.data?.settings?.voiceName; return v === 'apparaat' && DeviceVoice.best() ? v : Stem.VOICES[v] ? v : 'vrouw'; },
  get tempo() { return (this.TEMPO.find(x => x[0] === (Store.data?.settings?.voiceTempo || 'normaal')) || this.TEMPO[1])[2]; },
  /* maak tekst geschikt om voor te lezen: geen HTML, geen emoji, rekentekens als woorden */
  clean(t) {
    return String(t).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, 'en')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/_{2,}/g, ' puntje puntje ').replace(/…|\.{3}/g, '.')
      .replace(/(\d)\s*[×x]\s*(?=\d|\?)/g, '$1 keer ').replace(/(\d)\s*[:÷]\s*(?=\d|\?)/g, '$1 gedeeld door ')
      .replace(/(\d)\s*[−-]\s*(?=\d|\?)/g, '$1 min ').replace(/(\d)\s*\+\s*(?=\d|\?)/g, '$1 plus ')
      .replace(/\s=\s*\?/g, ' is hoeveel?').replace(/\s=\s/g, ' is ').replace(/€\s?/g, 'euro ').replace(/\s+/g, ' ').replace(/([?!.])\s*\./g, '$1').trim();
  },
  /* Met gevoel praten: per zin bepalen hoe Olli het zegt.
     Blij en enthousiast: iets hoger en vlotter. Troostend: rustiger, zachter en lager. Een vraag: iets omhoog.
     Tussen zinnen een korte, natuurlijke adempauze. */
  mood(s) {
    const t = s.toLowerCase().trim();
    if (/geeft niks|bijna|oei|net niet|geen probleem|niet erg|probeer het|rustig|van fouten|jammer|lukt het niet|maak je geen zorgen/.test(t)) return { k: 'troost', pitch: .94, len: 1.17, noise: .62, nw: .78, pause: .26, rate: .9, ppitch: .94, vol: .92 };
    if (/!$/.test(t) || /^(hoi|hallo|goed zo|goed gedaan|super|knap|fantastisch|top|wauw|hoera|welkom|yes|heel goed|prima|lekker)/.test(t)) return { k: 'blij', pitch: 1.09, len: .9, noise: .82, nw: .95, pause: .14, rate: 1.04, ppitch: 1.12, vol: 1 };
    if (/\?$/.test(t)) return { k: 'vraag', pitch: 1.05, len: 1.02, noise: .76, nw: .9, pause: .2, rate: 1, ppitch: 1.07, vol: 1 };
    if (/^(tip|kijk|let op|zo zit het|bij deze vraag)/.test(t)) return { k: 'uitleg', pitch: .99, len: 1.06, noise: .74, nw: .88, pause: .18, rate: .96, ppitch: 1, vol: 1 };
    return { k: 'gewoon', pitch: 1.02, len: 1, noise: .74, nw: .88, pause: .14, rate: 1, ppitch: 1, vol: 1 };
  },
  /* Zinnen samenvoegen tot stukken: het eerste stuk kort (snel beginnen), elk volgend stuk mag iets langer zijn
     dan het vorige. Zo is het volgende stuk al klaar voordat het vorige uitgesproken is: geen gaten. */
  groups(parts) {
    const out = []; let cur = '', max = 45;
    for (const p of parts) {
      if (cur && ((cur + ' ' + p).length > max || this.mood(p).k !== this.mood(cur).k)) { out.push(cur); max = Math.min(260, Math.max(90, cur.length * 1.4)); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    }
    if (cur) out.push(cur);
    return out;
  },
  sentences(t) { return t.split(/(?<=[.!?])\s+/).flatMap(x => x.length > 220 ? this.chunks(x) : [x]).filter(Boolean); },
  chunks(t) {
    const out = []; let cur = '';
    t.split(/(?<=[.!?])\s+/).forEach(sn => { if ((cur + ' ' + sn).length > 220 && cur) { out.push(cur); cur = sn; } else cur = cur ? cur + ' ' + sn : sn; });
    if (cur) out.push(cur); return out;
  },
  on(x, btn) {
    document.body.classList.toggle('talking', x); if (!x && typeof Stem !== 'undefined') setTimeout(() => Stem.pump(), 50);
    $$('.talking-btn').forEach(b => b.classList.remove('talking-btn')); if (x && btn) btn.classList.add('talking-btn');
    TalkOwl.set(x);
  },
  /* Zin voor zin maken en afspelen; de volgende zin wordt al gemaakt terwijl de vorige klinkt.
     Het afspelen gaat via één vast audio-element dat bij de eerste tik is 'ontgrendeld' (iPhone/iPad). */
  speak(text, lang = 'nl-NL', rate = .9, btn = null, quiet = false, voice = null) {
    const t = this.clean(text); if (!t) return false;
    const key = voice || this.voice, english = /^en/i.test(lang);
    if (key === 'apparaat' && DeviceVoice.best()) {
      const g = ++this.gen; this.on(true, btn); Lip.start(null, true); TalkOwl.text(t.length > 160 ? t.slice(0, 157) + '...' : t);
      DeviceVoice.speak(this.sentences(t), english ? lang : 'nl-NL', rate, g).then(() => { if (g === this.gen) this.on(false); });
      return true;
    }
    if (quiet && !Stem.ready(key)) return false;
    const g = ++this.gen, el = AudioFix.player();
    try { el.pause(); } catch (e) { }
    this.on(true, btn); /* meteen laten zien dat er iets gebeurt */
    /* het laadbalkje komt alleen als er echt gedownload wordt; staat de stem al op het apparaat, dan niet */
    Stem.load(key, p => { if (p < 1) VoiceLoad.show(key); VoiceLoad.set(p); }).then(() => {
      VoiceLoad.hide();
      if (g !== this.gen) return;
      const parts = this.groups(this.sentences(t)), tempo = this.tempo * (rate > 0 ? .9 / rate : 1);
      const make = k => k < parts.length ? this.synth(key, parts[k], tempo, english, false).then(u => { if (u) Lip.measure(u); return u; }) : Promise.resolve(null);
      let i = 0, next = make(0);
      const total = parts.join(' ').length || 1; this.pos = { g, done: 0, len: 0, total, el };
      const step = async () => {
        const url = await next; if (g !== this.gen) return;
        if (!url) { this.on(false); return; }
        /* pas verder rekenen als het geluid echt speelt: het rekenen houdt de pagina bezig,
           en dan zou het afspelen pas beginnen als de volgende zin klaar is (gat tussen zinnen) */
        i++; let begun = false; const go = () => { if (!begun && g === this.gen) { begun = true; next = make(i); } };
        el.onplaying = () => setTimeout(go, 30); setTimeout(go, 700);
        el.onended = () => { go(); step().catch(fail); };
        el.onerror = () => this.on(false);
        if (this.pos && this.pos.g === g) { this.pos.done += this.pos.len; this.pos.len = parts[i - 1].length + 1; }
        el.src = url; el.volume = 1; Lip.measure(url); Lip.start(el); TalkOwl.text(parts[i - 1]);
        const pr = el.play(); if (pr && pr.catch) pr.catch(() => { this.on(false); if (!quiet) toast('Tik nog een keer op de luidspreker om voor te lezen.'); });
      };
      const fail = e => { console.warn(e); if (g === this.gen) this.on(false); };
      step().catch(fail);
    }).catch(() => { VoiceLoad.hide(); if (g === this.gen) { this.on(false); if (!quiet) toast('De stem kon niet geladen worden. Controleer de internetverbinding en probeer het nog eens.', 4000); } });
    return true;
  },
  /* Gemaakte stukjes stem worden onthouden: nog een keer horen (of 'Volgende' als hij al vooruit gemaakt is) gaat meteen */
  cache: new Map(), pending: new Map(),
  synth(key, part, tempo, english, bg) {
    const c = key + '|' + tempo.toFixed(2) + '|' + (english ? 1 : 0) + '|' + part;
    if (this.cache.has(c)) { const u = this.cache.get(c); this.cache.delete(c); this.cache.set(c, u); return Promise.resolve(u); }
    if (this.pending.has(c)) { const p = this.pending.get(c); if (!bg && p.job) Stem.promote(p.job); return p; }
    const job = Stem.speak(key, part, { tempo, english, mood: english ? null : this.mood(part) }, bg);
    const p = job.then(u => {
      this.pending.delete(c);
      if (u) { this.cache.set(c, u); while (this.cache.size > 40) { const [k0, u0] = this.cache.entries().next().value; this.cache.delete(k0); URL.revokeObjectURL(u0); } }
      return u;
    }, e => { this.pending.delete(c); throw e; });
    p.job = job.job; this.pending.set(c, p); return p;
  },
  /* alvast maken (bijv. de volgende uitleg van Olli), zodat hij straks zonder wachten praat */
  prefetch(text, lang = 'nl-NL', rate = .9) {
    const key = this.voice, t = this.clean(text); if (!t || key === 'apparaat' || !Stem.ready()) return;
    const english = /^en/i.test(lang), tempo = this.tempo * (rate > 0 ? .9 / rate : 1);
    for (const p of this.groups(this.sentences(t))) this.synth(key, p, tempo, english, true).catch(() => { });
  },
  /* Hoeveel van de tekst is al uitgesproken (0..1)? null als we het niet weten (bijv. apparaatstem of nog niet begonnen) */
  spoken() {
    const p = this.pos; if (!p || p.g !== this.gen || !p.len) return null;
    const el = p.el, f = el.duration > 0 && isFinite(el.duration) ? Math.min(1, el.currentTime / el.duration) : 0;
    return Math.min(1, (p.done + p.len * f) / p.total);
  },
  /* Eerste tik: geluid 'ontgrendelen' (nodig op iPhone/iPad) */
  unlock() { AudioFix.unlock(); },
  get busy() { return document.body.classList.contains('talking'); },
  stop() { this.gen++; if (AudioFix.el) { try { AudioFix.el.pause(); } catch (e) { } } try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } this.on(false); }
};

/* Gratis stemmen van het apparaat zelf (Web Speech). Sommige zijn heel natuurlijk:
   iPhone/iPad/Mac 'Verbeterd' of 'Premium', Microsoft Edge 'Natural', Chrome 'Google Nederlands'.
   We kiezen alleen zo'n goede stem; de simpele robotstemmen niet. */
const DeviceVoice = {
  list: [],
  init() {
    if (!window.speechSynthesis) return;
    const up = () => { try { this.list = speechSynthesis.getVoices() || []; } catch (e) { this.list = []; } };
    up(); try { speechSynthesis.addEventListener('voiceschanged', up); } catch (e) { speechSynthesis.onvoiceschanged = up; }
  },
  score(v, lang = 'nl') {
    if (!v || !String(v.lang).toLowerCase().replace('_', '-').startsWith(lang)) return -1;
    const n = v.name || ''; let s = /nl[-_]nl/i.test(v.lang) || lang !== 'nl' ? 1 : 0;
    if (/premium/i.test(n)) s += 6;
    if (/enhanced|verbeterd|natural|neural/i.test(n)) s += 5;
    if (/online/i.test(n)) s += 3;
    if (/google/i.test(n)) s += 3;
    if (/compact|eloquence|espeak|grandma|grandpa|rocko|shelley|flo|reed|sandy|eddy/i.test(n)) s -= 4;
    return s;
  },
  best(lang = 'nl') { let b = null, bs = 4; this.list.forEach(v => { const sc = this.score(v, lang); if (sc >= bs) { b = v; bs = sc; } }); return b; },
  speak(parts, lang, rate, g) {
    return new Promise(done => {
      const v = this.best(lang.startsWith('en') ? 'en' : 'nl') || this.best('nl');
      let i = 0;
      const next = () => {
        if (g !== Speech.gen || i >= parts.length) return done();
        const p = parts[i++], m = Speech.mood(p), u = new SpeechSynthesisUtterance(p);
        if (v) u.voice = v; u.lang = v ? v.lang : lang;
        u.rate = Math.max(.6, Math.min(1.3, (rate || .9) / .9 * m.rate * .96 / Speech.tempo)); u.pitch = m.ppitch; u.volume = m.vol;
        u.onend = () => setTimeout(next, m.pause * 600); u.onerror = () => done();
        speechSynthesis.speak(u);
      };
      try { speechSynthesis.cancel(); } catch (e) { }
      next();
    });
  }
};
DeviceVoice.init();

/* iPhone/iPad: zonder dit blijft geluid stil als de stille modus aan staat.
   Een (stil) audio-element afspelen zet de app in 'afspeel'-modus, net als een video. */
const AudioFix = {
  done: false,
  wav(freq = 0, secs = .25, vol = .3) {
    const rate = 22050, n = Math.floor(rate * secs), b = new DataView(new ArrayBuffer(44 + n * 2));
    const w = (o, str) => { for (let i = 0; i < str.length; i++) b.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const env = Math.min(1, i / 400, (n - i) / 400); b.setInt16(44 + i * 2, freq ? Math.sin(2 * Math.PI * freq * i / rate) * vol * env * 32767 : 0, true); }
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  },
  el: null,
  player() { if (!this.el) { this.el = new Audio(); this.el.setAttribute('playsinline', ''); this.el.preload = 'auto'; } return this.el; },
  unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    if (this.done) return; this.done = true;
    /* hetzelfde audio-element wordt later gebruikt voor de voorleesstem: eenmaal 'ontgrendeld' mag het altijd spelen */
    try { const a = this.player(); a.src = this.wav(0, .2); a.volume = 0.01; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { this.done = false; }); a.onended = () => { a.volume = 1; }; } catch (e) { this.done = false; }
  },
  beepFile() { try { const a = new Audio(this.wav(660, .5, .4)); a.setAttribute('playsinline', ''); return a.play(); } catch (e) { return Promise.reject(e); } }
};

/* Voortgangsbalkje terwijl een stem (eenmalig ±130 MB) wordt geladen */
/* Olli praat echt: zijn snavel gaat open en dicht op het geluid van de stem.
   Van elk stukje stem (wav) rekenen we eerst uit hoe hard het op elk moment is; tijdens het afspelen
   zetten we dat om in --mo (0 = dicht, 1 = wijd open). Bij de stem van het apparaat weten we dat niet:
   dan beweegt de snavel in lettergrepen. */
const Lip = {
  env: new Map(), el: null, raf: 0, mo: 0, fake: false, t0: 0,
  async measure(url) {
    if (!url || this.env.has(url)) return;
    this.env.set(url, null);
    try {
      const buf = await (await fetch(url)).arrayBuffer(), d = new DataView(buf);
      const rate = d.getUint32(24, true) || 24000, n = (buf.byteLength - 44) >> 1, step = Math.round(rate / 60), out = new Float32Array(Math.ceil(n / step));
      for (let f = 0; f < out.length; f++) { let sum = 0; const a = f * step, b = Math.min(n, a + step); for (let i = a; i < b; i++) { const v = d.getInt16(44 + i * 2, true) / 32768; sum += v * v; } out[f] = Math.sqrt(sum / Math.max(1, b - a)); }
      const sorted = Array.from(out).filter(x => x > .004).sort((x, y) => x - y), peak = sorted.length ? sorted[Math.floor(sorted.length * .9)] : .1;
      this.env.set(url, { fps: 60, data: out, peak: Math.max(.02, peak) });
      while (this.env.size > 60) this.env.delete(this.env.keys().next().value);
    } catch (e) { }
  },
  start(el, fake) {
    this.el = el; this.fake = !!fake; this.t0 = performance.now();
    if (this.raf) return;
    const tick = () => {
      let target = 0;
      if (document.body.classList.contains('talking')) {
        const el = this.el, E = el && this.env.get(el.currentSrc || el.src);
        if (!this.fake && E && !el.paused) { const v = E.data[Math.floor(el.currentTime * E.fps)] || 0; target = Math.min(1, Math.pow(v / E.peak, .6)); if (target < .15) target = 0; }
        else if (this.fake || (el && !el.paused && !E)) { const t = (performance.now() - this.t0) / 1000; target = Math.max(0, Math.sin(t * 13) * .6 + Math.sin(t * 5.3) * .3 + .15); }
      }
      this.mo += (target - this.mo) * (target > this.mo ? .55 : .35);
      if (this.mo < .01 && target === 0 && !document.body.classList.contains('talking')) { this.mo = 0; document.documentElement.style.setProperty('--mo', 0); this.raf = 0; return; }
      document.documentElement.style.setProperty('--mo', this.mo.toFixed(3));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
};

/* wie praat er? de uil die in beeld staat, of anders komt Olli onderin het scherm met een tekstballon */
const TalkOwl = {
  el: null, t: 0, who: null,
  find() {
    return $$('#main [data-owl], .coach [data-owl], .kl-modal [data-owl]').find(o => {
      if (o.closest('.talkowl')) return false;
      const r = o.getBoundingClientRect(); return r.width > 40 && r.bottom > 60 && r.top < innerHeight - 60 && getComputedStyle(o).visibility !== 'hidden';
    });
  },
  set(on) {
    clearTimeout(this.t);
    if (on) {
      if (this.who) this.who.classList.remove('speaking');
      const o = this.find();
      if (o) { this.who = o; o.classList.add('speaking'); this.hide(); return; }
      if (!this.el) { this.el = h(`<div class="talkowl" aria-hidden="true"><div class="to-bub"><p></p></div><span class="to-owl">${Art.owl('happy', 96)}</span></div>`); document.body.appendChild(this.el); }
      this.who = $('[data-owl]', this.el); this.who.classList.add('speaking');
      this.el.classList.remove('bye'); this.el.classList.add('show'); this.text('');
    } else this.t = setTimeout(() => { this.hide(); if (this.who) this.who.classList.remove('speaking'); this.who = null; }, 300);
  },
  text(t) { if (!this.el) return; const p = $('.to-bub p', this.el); p.textContent = t || ''; this.el.classList.toggle('has-text', !!t); },
  hide() { if (this.el && this.el.classList.contains('show')) { this.el.classList.add('bye'); this.el.classList.remove('show'); } }
};

const VoiceLoad = {
  el: null,
  show(key) {
    if (!this.el) { this.el = h(`<div class="vload" role="status"><b>Olli's stem wordt geladen…</b><span class="vl-bar"><i></i></span><small>Alleen de eerste keer. Even geduld!</small></div>`); document.body.appendChild(this.el); }
    this.el.classList.add('show'); this.set(0);
  },
  set(p) { if (this.el) this.el.querySelector('i').style.width = Math.round(p * 100) + '%'; },
  hide() { if (this.el) this.el.classList.remove('show'); }
};

/* Moment van de dag (voor Olli de uil) */
function dayPart(d = new Date()) {
  const hr = d.getHours(), mn = d.getMinutes();
  let r5 = Math.round(mn / 5) * 5, h = hr; if (r5 === 60) { r5 = 0; h++; }
  const words = timeWords(h % 24, r5);
  const parts = hr >= 6 && hr < 12 ? ['ochtend', 'Goedemorgen', 'ochtend', 'Het is ochtend', 'Een frisse start van de dag. Lekker leren met een wakker hoofd!']
    : hr >= 12 && hr < 18 ? ['middag', 'Goedemiddag', 'middag', 'Het is middag', 'Fijn dat je er bent deze middag. Zin in een uitdaging?']
    : hr >= 18 && hr < 23 ? ['avond', 'Goedenavond', 'avond', 'Het is avond', 'Nog even oefenen voor het slapengaan? Niet te lang hoor!']
    : ['nacht', 'Hallo nachtuil', 'nacht', 'Het is nacht', 'Oehoe! Eigenlijk is het nu tijd om te slapen. Zzz...'];
  return { key: parts[0], greet: parts[1], icon: parts[2], label: parts[3], line: parts[4], clock: pad2(hr) + ':' + pad2(mn), words: (r5 === mn % 60 && (h % 24) === hr ? 'precies ' : 'ongeveer ') + words };
}

/* ---------- Opslag ---------- */
const Store = {
  key: 'slimzy_v1', data: null,
  load() {
    /* de app heette eerst Schooly: bewaarde voortgang verhuist eenmalig naar de nieuwe naam */
    try { if (!localStorage.getItem(this.key) && localStorage.getItem('schooly_v1')) { localStorage.setItem(this.key, localStorage.getItem('schooly_v1')); localStorage.removeItem('schooly_v1'); } } catch (e) { }
    try { this.data = JSON.parse(localStorage.getItem(this.key)); } catch (e) { this.data = null; }
    this.data = this.normalize(this.data);
  },
  empty() { return { profiles: [], current: null, settings: { sound: true } }; },
  normalize(d) {
    if (!d || typeof d !== 'object') d = this.empty();
    if (!Array.isArray(d.profiles)) d.profiles = [];
    if (!d.settings) d.settings = { sound: true };
    if (!d.settings.v2) { d.settings.v2 = true; d.settings.sound = true; d.settings.haptic = true; }
    d.profiles.forEach(p => this.fixPets(p));
    return d;
  },
  /* huisdieren hadden eerst een emoji als naam; nu een gewone naam (eigen tekeningen) */
  PETS: { '\u{1F425}': 'kuiken', '\u{1F439}': 'hamster', '\u{1F422}': 'schildpad', '\u{1F415}': 'hond', '\u{1F408}': 'kat', '\u{1F99C}': 'papegaai', '\u{1F994}': 'egel', '\u{1F409}': 'draak' },
  fixPets(p) {
    if (!p || typeof p !== 'object') return;
    if (Array.isArray(p.owned)) p.owned = p.owned.map(x => typeof x === 'string' && x.startsWith('pet:') && this.PETS[x.slice(4)] ? 'pet:' + this.PETS[x.slice(4)] : x);
    if (p.equip && this.PETS[p.equip.pet]) p.equip.pet = this.PETS[p.equip.pet];
  },
  /* lokaal bewaren; met een account ook (iets later) naar de server */
  save(local) {
    const cloud = !local && typeof Cloud !== 'undefined' && Cloud.user;
    if (cloud) this.data._dirty = true;
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { }
    if (cloud) Cloud.queue();
  },
  get profile() { return this.data.profiles.find(p => p.id === this.data.current) || null; },
  /* maximaal aantal kinderen per account */
  get maxKids() { return (window.SLIMZY_CONFIG || {}).maxKinderen || 3; },
  get kidsFull() { return this.data.profiles.length >= this.maxKids; },
  newProfile(name, group, avatar) {
    const p = {
      id: 'p' + Date.now().toString(36), name, group, avatar, created: today(),
      coins: 25, xp: 0, stars: {}, levels: {}, stats: {}, mistakes: [], days: {},
      owned: [avatar], equip: { avatar, hat: null, pet: null, theme: 'zon' },
      badges: [], streak: { last: null, count: 0 }, daily: null, gameBest: {}, gamesPlayed: {}, totalTime: 0
    };
    this.data.profiles.push(p); this.data.current = p.id; this.save(); return p;
  }
};

/* ---------- Toast & confetti ---------- */
let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}
/* Feest! Confetti met echte natuurkunde: papiertjes die omdraaien en dwarrelen, sterretjes en munten
   in Slimzy-stijl (donkere rand), krullende linten, glinsters, een lichtflits en een schokgolf.
   confetti(ms)                  groot feest: kanonnen links en rechts + regen van boven (ms = hoe lang het regent)
   confetti(ms, { at: el })      ontploffing vanaf een knop of plek ({x, y} mag ook)
   confetti.buy(el)              iets gekocht: flits, schokgolf, munten en confetti vanaf het item
   confetti.win()                iets gehaald: groot feest */
const Feest = {
  INK: '#2d2550',
  COLORS: ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#9775fa', '#f783ac', '#ff922b', '#22d3ee'],
  parts: [], fx: [], cv: null, ctx: null, raf: 0, rainUntil: 0, last: 0, dpr: 1,
  calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; },
  setup() {
    const cv = this.cv = $('#confetti'); this.ctx = cv.getContext('2d');
    this.dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * this.dpr; cv.height = innerHeight * this.dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; cv.style.display = 'block';
  },
  r: (a, b) => a + Math.random() * (b - a),
  /* één deeltje; kind: papier, rondje, ster, lint, munt, glinster */
  add(kind, x, y, ang, speed, o = {}) {
    if (this.parts.length > 420) return;
    const r = this.r;
    this.parts.push({
      kind, x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      c: o.c || pick(this.COLORS), size: o.size || (kind === 'munt' ? r(9, 13) : kind === 'ster' ? r(7, 11) : kind === 'glinster' ? r(5, 10) : r(5, 9)),
      rot: r(0, 6.28), vrot: r(-.25, .25), flip: r(0, 6.28), vflip: r(.08, .22),
      sway: r(.02, .06), swayA: r(0, 6.28), born: performance.now(), life: o.life || (kind === 'glinster' ? r(500, 1100) : r(2600, 4200)),
      drag: kind === 'munt' ? .985 : kind === 'lint' ? .955 : .965, g: kind === 'munt' ? .32 : kind === 'glinster' ? .03 : .16,
      trail: kind === 'lint' ? [] : null
    });
  },
  burst(x, y, { n = 90, power = 15, spread = Math.PI * 2, dir = -Math.PI / 2, coins = 0, stars = 10, ribbons = 8, sparks = 18 } = {}) {
    const r = this.r, ang = () => dir + r(-spread / 2, spread / 2), sp = () => r(power * .35, power);
    for (let i = 0; i < n; i++) this.add(Math.random() < .78 ? 'papier' : 'rondje', x, y, ang(), sp());
    for (let i = 0; i < stars; i++) this.add('ster', x, y, ang(), sp(), { c: pick(['#ffd43b', '#ffd43b', '#f783ac', '#22d3ee']) });
    for (let i = 0; i < ribbons; i++) this.add('lint', x, y, ang(), sp() * 1.1);
    for (let i = 0; i < coins; i++) this.add('munt', x, y, dir + r(-.9, .9), r(power * .5, power * 1.05));
    for (let i = 0; i < sparks; i++) this.add('glinster', x + r(-20, 20), y + r(-20, 20), r(0, 6.28), r(1, power * .5), { c: pick(['#fff', '#fff3bf', '#ffd43b']) });
  },
  flash(x, y, big = 1) { this.fx.push({ x, y, born: performance.now(), big }); },
  rain(ms) { this.rainUntil = Math.max(this.rainUntil, performance.now() + ms); },
  start() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.frame(t)); } },
  point(at) {
    if (at && at.getBoundingClientRect) { const b = at.getBoundingClientRect(); if (b.width) return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }
    if (at && at.x != null) return at;
    return { x: innerWidth / 2, y: innerHeight * .42 };
  },
  /* ---------- tekenen ---------- */
  star(ctx, s, sp) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * (sp || .45) : s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath();
  },
  shade(hex, f) { const n = parseInt(hex.slice(1), 16), c = k => Math.max(0, Math.min(255, Math.round(((n >> k) & 255) * f))); return `rgb(${c(16)},${c(8)},${c(0)})`; },
  draw(p, now) {
    const ctx = this.ctx, age = Math.max(0, now - p.born), fade = Math.min(1, (p.life - age) / 500);
    ctx.globalAlpha = Math.max(0, fade);
    if (p.kind === 'lint') {
      if (p.trail.length < 2) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = p.c; ctx.lineWidth = 3.2; ctx.beginPath();
      p.trail.forEach(([x, y], i) => { const w = Math.sin(i * 1.3 + p.swayA) * 4; i ? ctx.lineTo(x + w, y) : ctx.moveTo(x + w, y); });
      ctx.stroke(); return;
    }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    const s = p.size, f = Math.cos(p.flip);
    if (p.kind === 'papier') {
      ctx.scale(1, f); ctx.fillStyle = f > 0 ? p.c : this.shade(p.c, .72);
      ctx.fillRect(-s * .6, -s * .35, s * 1.2, s * .7);
    } else if (p.kind === 'rondje') {
      ctx.scale(1, .45 + .55 * Math.abs(f)); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(0, 0, s * .45, 0, 6.28); ctx.fill();
    } else if (p.kind === 'ster') {
      ctx.scale(.55 + .45 * Math.abs(f), 1);
      this.star(ctx, s); ctx.fillStyle = p.c; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = this.INK; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(-s * .22, -s * .25, s * .16, 0, 6.28); ctx.fill();
    } else if (p.kind === 'munt') {
      ctx.rotate(-p.rot); ctx.scale(Math.max(.12, Math.abs(f)), 1);
      ctx.fillStyle = f > 0 ? '#ffd43b' : '#fab005'; ctx.strokeStyle = this.INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, s, 0, 6.28); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e8590c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, s * .66, 0, 6.28); ctx.stroke();
      this.star(ctx, s * .38, .5); ctx.fillStyle = '#e8590c'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-s * .38, -s * .42, s * .2, s * .11, -.6, 0, 6.28); ctx.fill();
    } else if (p.kind === 'glinster') {
      const k = Math.max(.01, Math.sin(Math.min(1, age / p.life) * Math.PI)); ctx.scale(k, k);
      ctx.fillStyle = p.c; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? s * .22 : s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
  drawFx(e, now) {
    const ctx = this.ctx, t = Math.max(0, (now - e.born) / 650); if (t >= 1) return false;
    const R = (60 + 160 * e.big) * (1 - Math.pow(1 - t, 3));
    /* lichtflits */
    const gl = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, R * .9);
    gl.addColorStop(0, `rgba(255,250,220,${.85 * (1 - t)})`); gl.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(e.x, e.y, R * .9, 0, 6.28); ctx.fill();
    /* schokgolf: twee ringen */
    ctx.lineWidth = 6 * (1 - t) + 1; ctx.strokeStyle = `rgba(255,212,59,${1 - t})`;
    ctx.beginPath(); ctx.arc(e.x, e.y, R, 0, 6.28); ctx.stroke();
    ctx.lineWidth = 3 * (1 - t) + .5; ctx.strokeStyle = `rgba(247,131,172,${.8 * (1 - t)})`;
    ctx.beginPath(); ctx.arc(e.x, e.y, R * .7, 0, 6.28); ctx.stroke();
    /* stralen */
    ctx.strokeStyle = `rgba(255,255,255,${.9 * (1 - t)})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * R * .45, e.y + Math.sin(a) * R * .45); ctx.lineTo(e.x + Math.cos(a) * R * .75, e.y + Math.sin(a) * R * .75); ctx.stroke(); }
    return true;
  },
  frame(now) {
    try { this.step(Math.max(now, this.last)); } catch (e) { console.warn(e); this.parts = []; this.fx = []; this.rainUntil = 0; this.raf = 0; this.cv.style.display = 'none'; }
  },
  step(now) {
    const dt = Math.min(3, (now - this.last) / 16.7); this.last = now;
    const ctx = this.ctx, W = innerWidth, H = innerHeight;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (now < this.rainUntil && Math.random() < .55 * dt) for (let i = 0; i < 2; i++) this.add(Math.random() < .85 ? 'papier' : 'ster', this.r(0, W), -12, Math.PI / 2, this.r(1, 3), { c: undefined });
    this.fx = this.fx.filter(e => this.drawFx(e, now));
    this.parts = this.parts.filter(p => {
      const age = now - p.born; if (age > p.life || p.y > H + 40 || p.x < -60 || p.x > W + 60) return false;
      const dr = Math.pow(p.drag, dt);
      p.vx *= dr; p.vy = p.vy * dr + p.g * dt;
      /* papier dwarrelt: maximale valsnelheid en heen-en-weer */
      if (p.kind === 'papier' || p.kind === 'rondje' || p.kind === 'ster') { if (p.vy > 3.2) p.vy = 3.2 + (p.vy - 3.2) * .8; p.swayA += p.sway * dt * 3; p.x += Math.sin(p.swayA) * .9 * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vrot * dt; p.flip += p.vflip * dt;
      if (p.trail) { p.trail.push([p.x, p.y]); if (p.trail.length > 14) p.trail.shift(); }
      this.draw(p, now); return true;
    });
    ctx.globalAlpha = 1;
    if (this.parts.length || this.fx.length || now < this.rainUntil) this.raf = requestAnimationFrame(t => this.frame(t));
    else { this.raf = 0; ctx.clearRect(0, 0, W, H); this.cv.style.display = 'none'; }
  }
};
function confetti(ms = 2500, o = {}) {
  try {
    Feest.setup(); const calm = Feest.calm(), q = calm ? .35 : 1;
    if (o.at) {
      const { x, y } = Feest.point(o.at);
      Feest.flash(x, y, o.big || .7);
      Feest.burst(x, y, { n: 70 * q, power: 14, coins: (o.coins || 0) * q, stars: 10 * q, ribbons: 6 * q, sparks: 22 * q });
    } else {
      const W = innerWidth, H = innerHeight, p = Math.max(16, Math.min(26, H / 34));
      /* kanonnen links en rechts onderin */
      Feest.burst(0, H, { n: 75 * q, power: p, dir: -Math.PI / 3, spread: .75, stars: 10 * q, ribbons: 8 * q, sparks: 0, coins: (o.coins || 0) * q / 2 });
      Feest.burst(W, H, { n: 75 * q, power: p, dir: -Math.PI * 2 / 3, spread: .75, stars: 10 * q, ribbons: 8 * q, sparks: 0, coins: (o.coins || 0) * q / 2 });
      /* en een knal in het midden, iets later */
      setTimeout(() => { const c = Feest.point(o.from); Feest.flash(c.x, c.y, 1); Feest.burst(c.x, c.y, { n: 60 * q, power: 13, stars: 14 * q, ribbons: 6 * q, sparks: 26 * q }); Feest.start(); }, calm ? 0 : 260);
      if (!calm) Feest.rain(ms);
    }
    Feest.start();
  } catch (e) { console.warn(e); }
}
/* iets gekocht: knal vanaf het item, met munten */
confetti.buy = el => {
  const keep = Feest.point(el); Sound.buy();
  /* het scherm wordt na het kopen opnieuw getekend: knal vanaf je figuur (daar staat het nieuwe item), anders vanaf het item zelf */
  setTimeout(() => {
    const me = $('#me .kid') || $('#me'), b = me && me.getBoundingClientRect(), seen = b && b.width && b.bottom > 60 && b.top < innerHeight - 60;
    confetti(0, { at: seen ? { x: b.left + b.width / 2, y: b.top + b.height * .45 } : keep, coins: 14, big: .9 });
    if (!Feest.calm()) { Feest.rain(900); Feest.start(); }
    if (seen && typeof Figuur !== 'undefined' && !/\/dans/.test(location.hash)) try { Figuur.dance($('#me .kid'), Store.profile?.equip?.dance || 'zwaai'); } catch (e) { }
  }, 60);
};
/* iets gehaald: groot feest */
confetti.win = (ms = 2200) => confetti(ms, { coins: 10 });

/* ---------- Visuals ---------- */
function clockSVG(hh, mm, size = 190, id = '') {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 80 : 86;
    return `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 92 * Math.sin(a)}" y2="${100 - 92 * Math.cos(a)}" stroke="#2d3436" stroke-width="${big ? 3 : 1}"/>`;
  }).join('');
  const nums = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1, a = n * 30 * Math.PI / 180;
    return `<text x="${100 + 66 * Math.sin(a)}" y="${100 - 66 * Math.cos(a) + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#2d3436">${n}</text>`;
  }).join('');
  const ma = mm * 6, ha = (hh % 12) * 30 + mm * .5;
  return `<svg class="clock" ${id ? `id="${id}"` : ''} viewBox="0 0 200 200" width="${size}" height="${size}">
    <circle cx="100" cy="100" r="96" fill="#fff" stroke="#6c5ce7" stroke-width="6"/>${ticks}${nums}
    <line class="hand-h" x1="100" y1="100" x2="100" y2="52" stroke="#2d3436" stroke-width="7" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
    <line class="hand-m" x1="100" y1="100" x2="100" y2="24" stroke="#e17055" stroke-width="4" stroke-linecap="round" transform="rotate(${ma} 100 100)"/>
    <circle cx="100" cy="100" r="6" fill="#2d3436"/></svg>`;
}
const UUR = ['twaalf', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];
function timeWords(h, m) {
  const H = UUR[h % 12 === 0 ? 12 : h % 12], N = UUR[(h % 12) + 1];
  return ({
    0: `${H} uur`, 5: `vijf over ${H}`, 10: `tien over ${H}`, 15: `kwart over ${H}`, 20: `tien voor half ${N}`,
    25: `vijf voor half ${N}`, 30: `half ${N}`, 35: `vijf over half ${N}`, 40: `tien over half ${N}`,
    45: `kwart voor ${N}`, 50: `tien voor ${N}`, 55: `vijf voor ${N}`
  })[m];
}
const pad2 = n => String(n).padStart(2, '0');

function pieSVG(n, k, size = 130) {
  if (n === 1) return `<svg viewBox="0 0 100 100" width="${size}"><circle cx="50" cy="50" r="46" fill="#a29bfe" stroke="#2d3436" stroke-width="2"/></svg>`;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x1 = 50 + 46 * Math.cos(a1), y1 = 50 + 46 * Math.sin(a1), x2 = 50 + 46 * Math.cos(a2), y2 = 50 + 46 * Math.sin(a2);
    s += `<path d="M50,50 L${x1},${y1} A46,46 0 ${1 / n > .5 ? 1 : 0},1 ${x2},${y2} Z" fill="${i < k ? '#a29bfe' : '#fff'}" stroke="#2d3436" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 100 100" width="${size}">${s}</svg>`;
}
function barSVG(n, k, w = 260) {
  const cw = w / n; let s = '';
  for (let i = 0; i < n; i++) s += `<rect x="${i * cw + 1}" y="2" width="${cw - 2}" height="46" rx="4" fill="${i < k ? '#fd79a8' : '#fff'}" stroke="#2d3436" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${w} 50" width="${w}">${s}</svg>`;
}
function rectSVG(w, hgt, unit = 'cm', grid = true) {
  const s = Math.min(22, 240 / Math.max(w, hgt)), W = w * s, H = hgt * s;
  let g = '';
  if (grid) {
    for (let i = 1; i < w; i++) g += `<line x1="${20 + i * s}" y1="10" x2="${20 + i * s}" y2="${10 + H}" stroke="#dfe6e9"/>`;
    for (let j = 1; j < hgt; j++) g += `<line x1="20" y1="${10 + j * s}" x2="${20 + W}" y2="${10 + j * s}" stroke="#dfe6e9"/>`;
  }
  return `<svg viewBox="0 0 ${W + 80} ${H + 45}" width="${Math.min(W + 80, 340)}">
    <rect x="20" y="10" width="${W}" height="${H}" fill="#ffeaa7" stroke="#e17055" stroke-width="3"/>${g}
    <text x="${20 + W / 2}" y="${H + 35}" text-anchor="middle" font-size="16" font-weight="700">${w} ${unit}</text>
    <text x="${W + 28}" y="${10 + H / 2 + 5}" font-size="16" font-weight="700">${hgt} ${unit}</text></svg>`;
}
function coinsHTML(list) {
  return `<div class="coins-row">${list.map(c => c >= 500
    ? `<span class="note n${c}">€${c / 100}</span>`
    : `<span class="coin c${c}">${c >= 100 ? '€' + c / 100 : c + 'c'}</span>`).join('')}</div>`;
}
function toRoman(n) {
  const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let r = ''; for (const [v, s] of m) while (n >= v) { r += s; n -= v; } return r;
}


/* In-page bevestigingsvenster (vervangt confirm(), werkt ook in ingesloten frames) */
function ask(msg, yes = 'Ja', no = 'Nee') {
  return new Promise(res => {
    Haptic.go(10);
    const d = h(`<div class="dialog-bg"><div class="panel dialog sheet"><div class="mascot-big">${Art.owl("think", 90)}</div><p>${msg}</p><div class="row center"><button class="btn" data-r="0">${no}</button><button class="btn primary" data-r="1">${yes}</button></div></div></div>`);
    document.body.appendChild(d);
    const close = r => { d.classList.add('out'); setTimeout(() => d.parentNode && d.parentNode.removeChild(d), 220); res(r); };
    d.querySelectorAll('button').forEach(b => b.onclick = () => close(b.dataset.r === '1'));
    d.addEventListener('click', e => { if (e.target === d) close(false); });
  });
}
const SS = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return SS['_' + k] || null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { SS['_' + k] = v; } } };

/* Scrol alleen binnen Slimzy zelf. scrollIntoView scrolt op de iPhone ook het venster eromheen
   (bijvoorbeeld de app waarin Slimzy draait), waardoor alles even verspringt. */
function scrollToEl(el, block = 'start', offset = 0) {
  if (!el) return;
  const r = el.getBoundingClientRect(), y = Scroller.y;
  const top = block === 'center' ? y + r.top - (innerHeight - r.height) / 2 : y + r.top - offset;
  Scroller.to(Math.max(0, Math.round(top)), true);
}
/* Slimzy scrolt in #app en niet in de hele pagina: zo kan de schuifbalk overal weg, ook op de iPhone
   (daar laat Safari de balk van de pagina zelf altijd zien). */
const Scroller = {
  get el() { return document.getElementById('app') || document.scrollingElement; },
  get y() { return this.el.scrollTop; },
  to(top, smooth) { const e = this.el; if (smooth) e.scrollTo({ top, behavior: 'smooth' }); else e.scrollTop = top; },
  on(fn) { document.addEventListener('scroll', fn, { passive: true, capture: true }); return () => document.removeEventListener('scroll', fn, { capture: true }); }
};

/* ---------- Zuinig: de telefoon niet warm laten worden ----------
   1. Animaties die niet in beeld zijn staan op pauze (klasse zz-off).
   2. Raak je 25 seconden niets aan, dan gaat de versiering (eindeloze animaties) op pauze. Een tik en alles beweegt weer.
      Poppetjes in het Speelhuis (.sh-av), alles met .keep-anim en eenmalige animaties (zoals een lont) lopen gewoon door. */
const Zuinig = (() => {
  const IDLE = 25000, SEL = '#main .panel, #main .quest, #main svg:not(svg svg), .sh-store .sh-item, .sh-store .sh-rcard, .sh-store .sh-sday, .kl-modal svg:not(svg svg)';
  let last = Date.now(), idle = false, timer = 0;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('zz-off', !e.isIntersecting)), { rootMargin: '150px' }) : null;
  const scan = () => { timer = 0; if (!io) return; io.disconnect(); document.querySelectorAll(SEL).forEach(el => io.observe(el)); };
  const later = () => { if (!timer) timer = setTimeout(scan, 250); };
  /* ook de SVG-animaties (draaiende platen, vliegende vlinders) gaan op pauze */
  const smil = on => document.querySelectorAll('svg').forEach(s => { if (!s.ownerSVGElement && s.pauseAnimations && s.querySelector('animate,animateMotion,animateTransform')) try { on ? s.unpauseAnimations() : s.pauseAnimations(); } catch (e) { } });
  /* alleen animaties die eindeloos doorgaan (versiering); een lont of een ster die eenmalig opspringt loopt gewoon door */
  let held = [];
  const hold = () => { held = (document.getAnimations ? document.getAnimations() : []).filter(a => { try { const t = a.effect && a.effect.target; return a.playState === 'running' && a.effect.getTiming().iterations === Infinity && t && !(t.closest && t.closest('.sh-av, .keep-anim')); } catch (e) { return false; } }); held.forEach(a => { try { a.pause(); } catch (e) { } }); };
  const release = () => { held.forEach(a => { try { if (a.playState === 'paused') a.play(); } catch (e) { } }); held = []; };
  const wake = () => { last = Date.now(); if (idle) { idle = false; document.body.classList.remove('zz-idle'); release(); smil(true); } };
  const start = () => {
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(t => addEventListener(t, wake, { passive: true, capture: true }));
    setInterval(() => { if (!idle && Date.now() - last > IDLE && !document.hidden) { idle = true; document.body.classList.add('zz-idle'); hold(); smil(false); } }, 5000);
    scan();
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  return { wake, scan, get idle() { return idle; } };
})();

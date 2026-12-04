/* Schooly – hulpfuncties, geluid, spraak, opslag, confetti */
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
  lose() { [400, 330, 260].forEach((f, i) => this.tone(f, .3, 'triangle', .12, i * .15)); }
};

/* Trillen bij tikken (op telefoons die het ondersteunen) */
const Haptic = { go(pat) { try { if (Store.data?.settings?.haptic !== false && navigator.vibrate) navigator.vibrate(pat); } catch (e) { } } };
[['good', 18], ['bad', [40, 50, 40]], ['click', 8], ['coin', 12], ['pop', 10], ['win', [20, 60, 20, 60, 80]], ['lose', [60, 40, 60]]].forEach(([k, pat]) => {
  const f = Sound[k]; Sound[k] = function () { Haptic.go(pat); return f.apply(this, arguments); };
});

/* ---------- Voorlezen (Web Speech API) ---------- */
const Speech = {
  ok: 'speechSynthesis' in window, voices: [],
  load() { try { this.voices = speechSynthesis.getVoices() || []; } catch (e) { this.voices = []; } },
  pick(lang) {
    const L = lang.toLowerCase(), two = L.slice(0, 2), norm = v => v.lang.replace('_', '-').toLowerCase();
    const vs = this.voices.filter(v => norm(v).startsWith(two));
    return vs.find(v => norm(v) === L && /google|natural|online|siri|premium|enhanced|neural/i.test(v.name)) || vs.find(v => norm(v) === L) || vs[0];
  },
  /* maak tekst geschikt om voor te lezen: geen HTML, geen emoji, rekentekens als woorden */
  clean(t) {
    return String(t).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, 'en')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/_{2,}/g, ' puntje puntje ').replace(/…|\.{3}/g, '.')
      .replace(/(\d)\s*[×x]\s*(?=\d|\?)/g, '$1 keer ').replace(/(\d)\s*[:÷]\s*(?=\d|\?)/g, '$1 gedeeld door ')
      .replace(/(\d)\s*[−-]\s*(?=\d|\?)/g, '$1 min ').replace(/(\d)\s*\+\s*(?=\d|\?)/g, '$1 plus ')
      .replace(/\s=\s*\?/g, ' is hoeveel?').replace(/\s=\s/g, ' is ').replace(/€\s?/g, 'euro ').replace(/\s+/g, ' ').replace(/([?!.])\s*\./g, '$1').trim();
  },
  /* Welke stem? 'auto' = stem van het apparaat, en als die niet werkt de ingebouwde Schooly-stem */
  get mode() { return Store.data?.settings?.voice || 'auto'; },
  useBuiltin() {
    const m = this.mode;
    if (m === 'builtin' || !this.ok) return true;
    if (m === 'device') return false;
    return !!Store.data?.settings?.deviceVoiceFailed || (this.voices.length === 0 && performance.now() > 2500);
  },
  on(x, btn) { document.body.classList.toggle('talking', x); $$('.talking-btn').forEach(b => b.classList.remove('talking-btn')); if (x && btn) btn.classList.add('talking-btn'); },
  /* Belangrijk: speak() moet DIRECT in de tik gebeuren (iPhone/iPad en Chrome blokkeren het anders) */
  speak(text, lang = 'nl-NL', rate = .9, btn = null, quiet = false) {
    const t = this.clean(text); if (!t) return false;
    this.load();
    if (this.useBuiltin()) { if (quiet && !BuiltinVoice.ready) return false; BuiltinVoice.speak(t, lang, rate, btn, quiet); return true; }
    const ss = speechSynthesis;
    try { if (ss.speaking || ss.pending) ss.cancel(); if (ss.paused) ss.resume(); } catch (e) { }
    BuiltinVoice.stop();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = lang; u.rate = rate; u.pitch = 1.1; u.volume = 1;
    const v = this.pick(lang); if (v) u.voice = v;
    let started = false, done = false;
    /* lukt de stem van het apparaat niet? dan meteen de ingebouwde stem, en voortaan die */
    const fallback = why => {
      if (done || started) return; done = true;
      try { ss.cancel(); } catch (e) { }
      if (this.mode === 'auto') { Store.data.settings.deviceVoiceFailed = true; Store.save(); }
      if (!quiet) BuiltinVoice.speak(t, lang, rate, btn, false);
    };
    u.onstart = () => { started = true; this.on(true, btn); };
    u.onend = () => this.on(false);
    u.onerror = e => { this.on(false); if (e && ['interrupted', 'canceled'].includes(e.error)) return; if (this.mode === 'device') { if (!quiet) this.fail(e && e.error); } else fallback(e && e.error); };
    this.cur = u; /* bewaren, anders ruimt Chrome hem soms op voordat hij klaar is */
    try { ss.speak(u); } catch (e) { fallback('exception'); return true; }
    /* Chrome-bug: lange teksten stoppen na ~15 s; af en toe 'resume' houdt hem wakker */
    clearInterval(this.keep); this.keep = setInterval(() => { try { if (!ss.speaking) clearInterval(this.keep); else if (!/iPhone|iPad|Mac/.test(navigator.userAgent)) { ss.pause(); ss.resume(); } } catch (e) { } }, 10000);
    clearTimeout(this.chk); this.chk = setTimeout(() => { if (!started && this.cur === u) { if (this.mode === 'device') { if (!quiet) this.fail('nostart'); } else fallback('nostart'); } }, 1500);
    return true;
  },
  fail(why) {
    if (why === 'not-allowed') { toast('Tik nog een keer op de luidspreker om voor te lezen.'); return; }
    toast('De stem van dit apparaat werkt niet. Kies bij Ouders de Schooly-stem.', 5000);
  },
  /* Eerste tik: stem en geluid 'ontgrendelen' (nodig op iPhone/iPad) */
  unlock() {
    AudioFix.unlock();
    if (this.unlocked || !this.ok) return; this.unlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { }
  },
  get busy() { return document.body.classList.contains('talking'); },
  stop() { try { if (this.ok) speechSynthesis.cancel(); } catch (e) { } BuiltinVoice.stop(); this.on(false); }
};
if (Speech.ok) { Speech.load(); try { speechSynthesis.addEventListener('voiceschanged', () => Speech.load()); } catch (e) { } }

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
    /* hetzelfde audio-element wordt later gebruikt voor de ingebouwde stem: eenmaal 'ontgrendeld' mag het altijd spelen */
    try { const a = this.player(); a.src = this.wav(0, .2); a.volume = 0.01; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { this.done = false; }); a.onended = () => { a.volume = 1; }; } catch (e) { this.done = false; }
  },
  beepFile() { try { const a = new Audio(this.wav(660, .5, .4)); a.setAttribute('playsinline', ''); return a.play(); } catch (e) { return Promise.reject(e); } }
};

/* Ingebouwde Schooly-stem (eSpeak, js/vendor/mespeak.js). Wordt pas geladen als hij nodig is.
   Werkt zonder internet en zonder stem van het apparaat; speelt af via een gewoon audio-element. */
const BuiltinVoice = {
  state: 'none', gen: 0, waiters: [],
  get ready() { return this.state === 'ready'; },
  load() {
    if (this.state === 'ready') return Promise.resolve();
    return new Promise((res, rej) => {
      this.waiters.push([res, rej]);
      if (this.state === 'loading') return;
      this.state = 'loading';
      const sc = document.createElement('script'); sc.src = 'js/vendor/mespeak.js'; sc.async = true;
      const done = ok => { this.state = ok ? 'ready' : 'error'; this.waiters.splice(0).forEach(([r, j]) => ok ? r() : j(new Error('laden mislukt'))); if (!ok) this.state = 'none'; };
      sc.onload = () => done(!!window.meSpeak); sc.onerror = () => done(false);
      document.head.appendChild(sc);
    });
  },
  chunks(t) {
    const out = []; let cur = '';
    t.split(/(?<=[.!?])\s+/).forEach(sn => { if ((cur + ' ' + sn).length > 220 && cur) { out.push(cur); cur = sn; } else cur = cur ? cur + ' ' + sn : sn; });
    if (cur) out.push(cur); return out;
  },
  VOICES: [['natuurlijk', 'Natuurlijk (Pim)'], ['schooly-vrolijk', 'Vrolijk'], ['schooly-juf', 'Juf'], ['schooly-meester', 'Meester'], ['schooly-kind', 'Kind'], ['', 'Robot']],
  TEMPO: [['rustig', 'Rustig', 140], ['normaal', 'Normaal', 160], ['vlot', 'Vlot', 180]],
  wav(text, lang, rate) {
    const en = /^en/i.test(lang), st = Store.data?.settings || {};
    let variant = st.builtinVoice ?? 'natuurlijk'; if (variant === 'natuurlijk') variant = 'schooly-vrolijk';
    const base = (this.TEMPO.find(x => x[0] === (st.voiceTempo || 'normaal')) || this.TEMPO[1])[2];
    const opts = { rawdata: 'array', voice: en ? 'en/en' : 'nl', speed: Math.round(base * rate / .9), pitch: variant ? 50 : 58, amplitude: 120, wordgap: 0 };
    if (variant) opts.variant = variant;
    const arr = window.meSpeak.speak(text, opts);
    return arr ? URL.createObjectURL(new Blob([new Uint8Array(arr)], { type: 'audio/wav' })) : null;
  },
  get natural() { return (Store.data?.settings?.builtinVoice ?? 'natuurlijk') === 'natuurlijk' && typeof PiperVoice !== 'undefined'; },
  tempo() { const t = Store.data?.settings?.voiceTempo || 'normaal'; return t === 'rustig' ? 1.15 : t === 'vlot' ? .88 : 1; },
  /* Natuurlijke stem (Piper): zin voor zin maken en afspelen; de volgende zin wordt al gemaakt terwijl de vorige klinkt */
  speakNatural(text, btn, quiet, g) {
    const el = AudioFix.player();
    if (!PiperVoice.ready) { if (quiet) { Speech.on(false); return; } VoiceLoad.show(); }
    PiperVoice.load(p => VoiceLoad.set(p)).then(async () => {
      VoiceLoad.hide();
      if (g !== this.gen) return;
      const parts = this.chunks(text), ls = this.tempo();
      const make = k => k < parts.length ? PiperVoice.synth(parts[k], ls).then(pcm => PiperVoice.wavUrl(pcm)) : Promise.resolve(null);
      let i = 0, next = make(0);
      const step = async () => {
        const url = await next; if (g !== this.gen) { if (url) URL.revokeObjectURL(url); return; }
        if (!url) { Speech.on(false); return; }
        i++; next = make(i);
        el.onended = () => { URL.revokeObjectURL(url); step(); };
        el.onerror = () => Speech.on(false);
        el.src = url; el.volume = 1;
        const pr = el.play(); if (pr && pr.catch) pr.catch(() => { Speech.on(false); if (!quiet) toast('Tik nog een keer op de luidspreker om voor te lezen.'); });
      };
      step().catch(e => { console.warn(e); if (g === this.gen) this.speakRobot(text, 'nl-NL', .9, btn, quiet, g); });
    }).catch(() => { VoiceLoad.hide(); if (g === this.gen) { if (!quiet) toast('De natuurlijke stem kon niet geladen worden; ik gebruik de gewone Schooly-stem.', 3500); this.speakRobot(text, 'nl-NL', .9, btn, quiet, g); } });
  },
  speak(text, lang = 'nl-NL', rate = .9, btn = null, quiet = false) {
    const g = ++this.gen, el = AudioFix.player();
    try { el.pause(); } catch (e) { }
    Speech.on(true, btn); /* meteen laten zien dat er iets gebeurt */
    if (this.natural && !/^en/i.test(lang)) return this.speakNatural(text, btn, quiet, g);
    this.speakRobot(text, lang, rate, btn, quiet, g);
  },
  speakRobot(text, lang, rate, btn, quiet, g) {
    const el = AudioFix.player();
    if (!this.ready && !quiet) toast('De Schooly-stem wordt geladen…', 1800);
    this.load().then(() => {
      if (g !== this.gen) return;
      const parts = this.chunks(text); let i = 0, next = null;
      const make = k => k < parts.length ? this.wav(parts[k], lang, rate) : null;
      const play = url => {
        if (g !== this.gen) return;
        if (!url) { Speech.on(false); return; }
        el.onended = () => { URL.revokeObjectURL(url); i++; play(next); };
        el.onerror = () => { Speech.on(false); };
        el.src = url; el.volume = 1;
        const pr = el.play(); if (pr && pr.catch) pr.catch(() => { Speech.on(false); if (!quiet) toast('Tik nog een keer op de luidspreker om voor te lezen.'); });
        setTimeout(() => { if (g === this.gen) next = make(i + 1); }, 30); /* volgende zin alvast maken */
      };
      play(make(0));
    }).catch(() => { if (g === this.gen) { Speech.on(false); if (!quiet) toast('De Schooly-stem kon niet geladen worden.'); } });
  },
  stop() { this.gen++; if (AudioFix.el) { try { AudioFix.el.pause(); } catch (e) { } } }
};

/* Voortgangsbalkje terwijl de natuurlijke stem (eenmalig ±80 MB) wordt geladen */
const VoiceLoad = {
  el: null,
  show() {
    if (!this.el) { this.el = h(`<div class="vload" role="status"><b>Olli's stem wordt geladen…</b><span class="vl-bar"><i></i></span><small>Alleen de eerste keer. Even geduld!</small></div>`); document.body.appendChild(this.el); }
    this.el.classList.add('show'); this.set(PiperVoice.progress);
  },
  set(p) { if (this.el) this.el.querySelector('i').style.width = Math.round(p * 100) + '%'; },
  hide() { if (this.el) this.el.classList.remove('show'); }
};

/* Moment van de dag (voor Olli de uil) */
function dayPart(d = new Date()) {
  const hr = d.getHours(), mn = d.getMinutes();
  let r5 = Math.round(mn / 5) * 5, h = hr; if (r5 === 60) { r5 = 0; h++; }
  const words = timeWords(h % 24, r5);
  const parts = hr >= 6 && hr < 12 ? ['ochtend', 'Goedemorgen', '☀️', 'Het is ochtend', 'Een frisse start van de dag. Lekker leren met een wakker hoofd!']
    : hr >= 12 && hr < 18 ? ['middag', 'Goedemiddag', '🌤️', 'Het is middag', 'Fijn dat je er bent deze middag. Zin in een uitdaging?']
    : hr >= 18 && hr < 23 ? ['avond', 'Goedenavond', '🌙', 'Het is avond', 'Nog even oefenen voor het slapengaan? Niet te lang hoor!']
    : ['nacht', 'Hallo nachtuil', '🌜', 'Het is nacht', 'Oehoe! Eigenlijk is het nu tijd om te slapen. Zzz...'];
  return { key: parts[0], greet: parts[1], icon: parts[2], label: parts[3], line: parts[4], clock: pad2(hr) + ':' + pad2(mn), words: (r5 === mn % 60 && (h % 24) === hr ? 'precies ' : 'ongeveer ') + words };
}

/* ---------- Opslag ---------- */
const Store = {
  key: 'schooly_v1', data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)); } catch (e) { this.data = null; }
    if (!this.data) this.data = { profiles: [], current: null, settings: { sound: true } };
    if (!this.data.settings) this.data.settings = { sound: true };
    if (!this.data.settings.v2) { this.data.settings.v2 = true; this.data.settings.sound = true; this.data.settings.haptic = true; }
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { } },
  get profile() { return this.data.profiles.find(p => p.id === this.data.current) || null; },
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
function confetti(ms = 2500) {
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight; cv.style.display = 'block';
  const colors = ['#ff7675', '#fdcb6e', '#00b894', '#0984e3', '#a29bfe', '#fd79a8', '#e17055'];
  const parts = Array.from({ length: 160 }, () => ({
    x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5,
    vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, r: 4 + Math.random() * 6,
    a: Math.random() * 6, va: (Math.random() - .5) * .3, c: pick(colors)
  }));
  const end = performance.now() + ms;
  (function frame(t) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.a += p.va; p.vy += .05;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
    });
    if (t < end) requestAnimationFrame(frame); else { ctx.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; }
  })(performance.now());
}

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

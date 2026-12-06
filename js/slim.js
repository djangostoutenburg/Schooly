/* Slimzy – slimmer oefenen
   1. Elke dag andere vragen: per speler onthouden welke vragen al gesteld zijn (eerst alle nieuwe, pas na 45 dagen een oude terug)
   2. Slim herhalen: fouten komen terug na 1, 3 en 7 dagen
   3. Uitleg in stapjes bij sommen
   4. Toetstraining
   5. Ouderportaal: weekrapport, weekdoel en schermtijd
   6. Leeshoek met verhaaltjes
   7. Seizoensuitdaging en een wedstrijdje thuis */

const dayNo = (t = Date.now()) => Math.floor(t / 864e5);
const dateOf = n => new Date(n * 864e5).toISOString().slice(0, 10);
const weekStart = () => { const d = new Date(); const k = (d.getDay() + 6) % 7; return dayNo(d.getTime()) - k; };
const lastDays = n => Array.from({ length: n }, (_, i) => dateOf(dayNo() - i));
const emo = e => `<span class="q-ic emo" aria-hidden="true">${e}</span>`;

/* ================= 1. Elke dag andere vragen ================= */
const Fresh = {
  DAYS: 45, KEEP: 500,
  key(q) {
    const strip = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const s = strip(q.q) + '|' + strip(q.visual).slice(0, 120) + '|' + q.answer;
    let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  },
  map(p, tid) { p.seenQ = p.seenQ || {}; return p.seenQ[tid] || (p.seenQ[tid] = {}); },
  mark(p, tid, k) {
    const m = this.map(p, tid); delete m[k]; m[k] = dayNo();
    const ks = Object.keys(m); if (ks.length > this.KEEP) ks.slice(0, ks.length - this.KEEP).forEach(x => delete m[x]);
  },
  /* maak een paar kandidaten en kies er een die deze speler nog nooit (of 45 dagen niet) heeft gehad;
     lukt dat niet (kleine onderwerpen), dan de vraag die het langst geleden is */
  pick(p, tid, gen, avoid = new Set(), tries = 80) {
    const m = this.map(p, tid); let best = null, bestAge = -1, bestK = '';
    for (let t = 0; t < tries; t++) {
      const q = gen(), k = this.key(q);
      if (avoid.has(k)) { if (!best) { best = q; bestK = k; } continue; }
      const age = m[k] == null ? Infinity : dayNo() - m[k];
      if (age >= this.DAYS) { best = q; bestK = k; break; }
      if (age > bestAge) { best = q; bestK = k; bestAge = age; }
    }
    avoid.add(bestK); this.mark(p, tid, bestK);
    return best;
  }
};

/* ================= 3. Uitleg in stapjes ================= */
const Explain = {
  calc(a, op, b) { return op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : b ? a / b : NaN; },
  steps(a, op, b) {
    const r = this.calc(a, op, b);
    if (op === '+') {
      if (a < 10 && b < 10 && r > 10) { const n = 10 - a; return `Eerst naar 10: ${a} + ${n} = 10.<br>Dan de rest erbij: 10 + ${b - n} = ${r}.`; }
      if (b >= 10 && b % 10) { const t = b - b % 10; return `Eerst de tientallen: ${a} + ${t} = ${a + t}.<br>Dan de eenheden: ${a + t} + ${b % 10} = ${r}.`; }
      if (a >= 10 && b < 10 && (a % 10) + b >= 10) { const n = 10 - a % 10; return `Eerst naar het volgende tiental: ${a} + ${n} = ${a + n}.<br>Dan de rest erbij: ${a + n} + ${b - n} = ${r}.`; }
      if (b <= 5 && b > 0) return `Tel vanaf ${a} nog ${b} verder: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.`;
      return null;
    }
    if (op === '−') {
      if (b < 10 && a > 10 && a % 10 < b && a % 10) { const f = a % 10; return `Eerst terug naar het tiental: ${a} − ${f} = ${a - f}.<br>Dan de rest eraf: ${a - f} − ${b - f} = ${r}.`; }
      if (b >= 10 && b % 10) { const t = b - b % 10; return `Eerst de tientallen eraf: ${a} − ${t} = ${a - t}.<br>Dan de eenheden: ${a - t} − ${b % 10} = ${r}.`; }
      if (b <= 5 && b > 0) return `Tel vanaf ${a} ${b} terug: ${Array.from({ length: b }, (_, i) => a - i - 1).join(', ')}.`;
      return null;
    }
    if (op === '×') {
      let [x, y] = a >= 6 && a <= 9 ? [a, b] : b >= 6 && b <= 9 ? [b, a] : [a, b];
      if (x === 10 || y === 10) { const o = x === 10 ? y : x; return `Keer 10: zet een 0 achter ${o}. Dat is ${r}.`; }
      if (x >= 6 && x <= 9 && y <= 12) return `Splits ${x} in 5 en ${x - 5}:<br>5 × ${y} = ${5 * y} en ${x - 5} × ${y} = ${(x - 5) * y}.<br>Samen: ${5 * y} + ${(x - 5) * y} = ${r}.`;
      const s = Math.min(a, b), o = Math.max(a, b);
      if (s <= 5 && o <= 12) return `${s} keer ${o} is ${s} groepjes van ${o}: ${Array(s).fill(o).join(' + ')} = ${r}.`;
      if (o > 12 && o % 10 && s <= 12) { const t = o - o % 10; return `Splits ${o} in ${t} en ${o % 10}:<br>${t} × ${s} = ${t * s} en ${o % 10} × ${s} = ${(o % 10) * s}.<br>Samen: ${t * s} + ${(o % 10) * s} = ${r}.`; }
      return null;
    }
    if (op === ':' && Number.isInteger(r)) return `Denk aan de keersom: ${r} × ${b} = ${a}.<br>Dus ${a} : ${b} = ${r}.`;
    return null;
  },
  /* zet uitleg bij een rekenvraag zonder uitleg, alleen als de som klopt met het goede antwoord */
  add(q) {
    if (!q || q.explain || q.type === undefined) return q;
    const t = String(q.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const m = t.match(/(?:^|[^\d,])(\d{1,4})\s*([+−×:])\s*(\d{1,4})\s*(?:=|$|\?)/);
    if (!m) return q;
    const a = +m[1], op = m[2], b = +m[3], r = this.calc(a, op, b);
    if (String(r).replace('.', ',') !== String(q.answer)) return q;
    const s = this.steps(a, op, b);
    if (s) q.explain = `<b>Zo reken je het uit:</b><br>${s}`;
    return q;
  }
};

/* vragen kiezen: vers, met uitleg */
Quiz.prototype.makeQ = function () {
  if (this.o.questions) return Explain.add(this.o.questions[this.i]);
  this.fresh = this.fresh || new Set();
  const q = Fresh.pick(this.p, this.o.topicId || 'x', () => this.o.gen(this.i, this.lvl), this.fresh);
  return Explain.add(q);
};

/* toets: geen joker, wel een rustige klok */
const _next = Quiz.prototype.next;
Quiz.prototype.next = function () {
  _next.call(this);
  if (this.i >= this.count) return;
  if (this.o.noJoker) { const j = $('#joker', this.el); if (j) j.remove(); }
  if (this.o.clock) {
    const t = $('.qt-title', this.el); if (!t) return;
    t.insertAdjacentHTML('beforeend', `<em class="qclock" title="Tijd">${Slim.mmss(Date.now() - this.start)}</em>`);
    if (!this.clockIv) this.clockIv = setInterval(() => { const c = $('.qclock', this.el); if (c) c.textContent = Slim.mmss(Date.now() - this.start); }, 1000);
  }
};
const _destroy = Quiz.prototype.destroy;
Quiz.prototype.destroy = function () { if (this.clockIv) { clearInterval(this.clockIv); this.clockIv = null; } _destroy.call(this); };
const _finish = Quiz.prototype.finish;
Quiz.prototype.finish = function () {
  if (this.o.mode === 'toets') return Slim.toetsResult(this);
  if (this.o.mode === 'lezen') Slim.readDone(this);
  return _finish.call(this);
};

/* ================= 2. Slim herhalen ================= */
const STEPS = [0, 1, 3, 7]; /* na hoeveel dagen een fout terugkomt, per keer dat hij goed ging */
App.recordAnswer = function (tid, ok, q) {
  const p = Store.profile, d = today();
  if (p.streak.last !== d) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    p.streak.count = p.streak.last === y ? p.streak.count + 1 : 1; p.streak.last = d;
    if (p.streak.count > 1) toast(`${Ico.mini('vuur')} ${p.streak.count} dagen op rij! Ga zo door!`);
  }
  const day = this.day(); day.q++; if (ok) day.r++;
  if (tid) {
    const st = p.stats[tid] || (p.stats[tid] = { r: 0, w: 0, n: 0, t: 0 }); ok ? st.r++ : st.w++;
    const tp = day.tp || (day.tp = {}), x = tp[tid] || (tp[tid] = [0, 0]); x[ok ? 0 : 1]++;
  }
  Slim.fixMistakes(p);
  const { _topic, _review, _s, ...clean } = q, k = Fresh.key(clean);
  const i = p.mistakes.findIndex(m => m.k === k);
  if (q._review) {
    if (i >= 0) {
      const mk = p.mistakes[i];
      if (ok) { mk.box++; if (mk.box >= STEPS.length) p.mistakes.splice(i, 1); else mk.due = dayNo() + STEPS[mk.box]; }
      else { mk.box = 0; mk.due = dayNo() + 1; }
    }
  } else if (!ok && tid) {
    if (i >= 0) p.mistakes.splice(i, 1);
    p.mistakes.unshift({ tid, q: clean, k, box: 0, due: dayNo() });
    p.mistakes = p.mistakes.slice(0, 60);
  }
  Store.save();
};

App.vReview = function (m) {
  const p = Store.profile; Slim.fixMistakes(p);
  const due = p.mistakes.filter(x => x.due <= dayNo());
  if (!due.length) {
    const later = p.mistakes.slice().sort((a, b) => a.due - b.due);
    const when = n => { const d = n - dayNo(); return d <= 1 ? 'morgen' : d === 2 ? 'overmorgen' : `over ${d} dagen`; };
    m.innerHTML = `<div class="panel center pop-in narrow">${Art.owl('cheer', 120)}
      <h2>${p.mistakes.length ? 'Alles herhaald voor vandaag!' : 'Geen fouten om te oefenen!'}</h2>
      <p>${p.mistakes.length ? `Wat je lastig vond, komt vanzelf terug op het goede moment. Zo onthoud je het het best.<br><b>${later.length} ${later.length === 1 ? 'vraag komt' : 'vragen komen'} terug</b>, de eerste ${when(later[0].due)}.` : 'Fouten die je maakt komen hier terecht. Ze komen terug na 1, 3 en 7 dagen, tot je ze echt kent.'}</p>
      <a class="btn primary" href="#/home">Terug naar de kaart</a></div>`;
    return;
  }
  p.reviewed = true; Store.save();
  const qs = due.slice(0, 10).map(x => ({ ...x.q, _topic: x.tid, _review: true, options: x.q.options ? shuffle(x.q.options) : undefined }));
  const qz = new Quiz(m, { title: 'Herhalen', icon: Ico.herhaal, color: '#6c5ce7', questions: qs, mode: 'review', onQuit: () => this.go('#/home') });
  this.cleanup = () => qz.destroy();
};

/* dagopdracht: elke dag andere onderwerpen en vragen */
App.vDaily = function (m) {
  const p = Store.profile;
  if (p.daily === today()) return this.go('#/home');
  const seed = dayNo(), all = TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]);
  /* per dag een andere volgorde van onderwerpen; vakken wisselen elkaar af */
  const bySub = SUBJECTS.map(s => all.filter(t => t.s === s.id)).filter(x => x.length).map(x => shuffle(x));
  const ts = []; for (let i = 0; ts.length < 8 && i < 40; i++) { const l = bySub[(i + seed) % bySub.length]; if (l.length) ts.push(l[(Math.floor(i / bySub.length) + seed) % l.length]); }
  const used = new Set();
  const qs = ts.map(t => { const q = Fresh.pick(p, t.id, () => t.gen(p.group, Math.max(1, Math.min(3, p.levels[t.id] || 2))), used); q._topic = t.id; q.q = `<small class="tag">${t.name}</small><br>` + q.q; return q; });
  const qz = new Quiz(m, { title: 'Dagopdracht', icon: Ico.cadeau, color: '#e84393', questions: qs, mode: 'daily', again: false, onQuit: () => this.go('#/home') });
  this.cleanup = () => qz.destroy();
};

/* ================= Leesverhaaltjes (eigen teksten) ================= */
const STORIES = [
  { id: 'vos', niv: 1, avi: 'M3', g: [3, 4], titel: 'De vos en de kip', tekst: 'Er is een vos. De vos is rood. Hij ziet een kip. De kip zit op een hek. De vos roept: kom maar hier! Maar de kip is slim. Ze vliegt hoog in de boom. Daar kan de vos niet bij.',
    v: [['Welke kleur heeft de vos?', 'rood', ['bruin', 'grijs', 'zwart']], ['Waar zit de kip eerst?', 'op een hek', ['in de boom', 'in het hok', 'op het dak']], ['Wat doet de kip?', 'Ze vliegt in de boom.', ['Ze rent naar de vos.', 'Ze gaat slapen.', 'Ze eet een worm.']], ['Waarom is de kip slim?', 'Ze gaat waar de vos niet kan komen.', ['Ze kan tellen.', 'Ze praat met de vos.', 'Ze legt een ei.']]] },
  { id: 'regen', niv: 1, avi: 'E3', g: [3, 4], titel: 'Sam en de regen', tekst: 'Het regent. Sam kijkt uit het raam. Hij wil naar buiten. Mama geeft hem laarzen en een jas. Sam springt in alle plassen. Plons! Zijn broek is nat. Toch lacht hij. Regen is ook leuk.',
    v: [['Wat voor weer is het?', 'Het regent.', ['Het sneeuwt.', 'De zon schijnt.', 'Het waait hard.']], ['Wat krijgt Sam van mama?', 'laarzen en een jas', ['een paraplu', 'een muts', 'een bal']], ['Wat doet Sam buiten?', 'Hij springt in plassen.', ['Hij fietst.', 'Hij bouwt een hut.', 'Hij voetbalt.']], ['Hoe vindt Sam de regen?', 'leuk', ['eng', 'saai', 'koud']]] },
  { id: 'zaadje', niv: 2, avi: 'M4', g: [4, 5], titel: 'Het zaadje van Mila', tekst: 'Mila krijgt op school een klein zaadje. Ze stopt het thuis in een pot met aarde. Elke dag geeft ze het een beetje water. Na een week ziet ze een groen puntje. Het wordt steeds groter. Na een maand staat er een zonnebloem in de pot. Hij is bijna net zo groot als Mila zelf!',
    v: [['Waar krijgt Mila het zaadje?', 'op school', ['bij opa', 'in de winkel', 'in het bos']], ['Wat doet Mila elke dag?', 'Ze geeft het zaadje water.', ['Ze zingt een liedje.', 'Ze zet het in de koelkast.', 'Ze graaft het op.']], ['Wanneer ziet ze het eerste groen?', 'na een week', ['na een dag', 'na een jaar', 'na een uur']], ['Wat voor bloem groeit er?', 'een zonnebloem', ['een tulp', 'een roos', 'een madeliefje']]] },
  { id: 'kampvuur', niv: 2, avi: 'E4', g: [4, 5], titel: 'Op kamp', tekst: 'Groep vijf gaat op kamp naar het bos. De kinderen slapen in grote tenten. Overdag zoeken ze sporen van dieren. Daan vindt een veer van een uil. Lotte ziet de pootjes van een eekhoorn in het zand. Als het donker wordt, zitten ze rond een kampvuur. De juf vertelt een spannend verhaal. Niemand durft daarna alleen naar de wc!',
    v: [['Waar slapen de kinderen?', 'in tenten', ['in een hotel', 'thuis', 'in een boot']], ['Wat vindt Daan?', 'een veer van een uil', ['een eikel', 'een steen', 'een paddenstoel']], ['Wat ziet Lotte in het zand?', 'pootjes van een eekhoorn', ['een slang', 'een muntje', 'een schelp']], ['Waarom durft niemand alleen naar de wc?', 'Het verhaal was spannend.', ['De wc is kapot.', 'Het regent hard.', 'Ze zijn moe.']]] },
  { id: 'robot', niv: 3, avi: 'M5', g: [5, 6], titel: 'De robot van Yara', tekst: 'Yara bouwt al weken aan een robot van oude dozen en een klein motortje. Als ze op de knop drukt, rijdt hij een stukje vooruit. Maar bij de bank draait hij steeds de verkeerde kant op. Yara denkt na en ontdekt dat één wiel kleiner is dan het andere. Ze plakt er een ring van karton omheen. Nu rijdt de robot keurig rechtdoor, helemaal tot aan de keuken. Haar broertje noemt hem meteen Doos-tor.',
    v: [['Waar maakt Yara de robot van?', 'oude dozen en een motortje', ['lego', 'hout en spijkers', 'een oude fiets']], ['Wat gaat er eerst mis?', 'De robot draait de verkeerde kant op.', ['De robot valt om.', 'De motor gaat kapot.', 'De robot rijdt te snel.']], ['Wat is de oorzaak?', 'Eén wiel is kleiner.', ['De batterij is leeg.', 'De vloer is glad.', 'De knop is stuk.']], ['Hoe noemt haar broertje de robot?', 'Doos-tor', ['Robbie', 'Motor', 'Yaro']]] },
  { id: 'ijsvogel', niv: 3, avi: 'E5', g: [5, 7], titel: 'De ijsvogel', tekst: 'De ijsvogel is een kleine vogel met felblauwe veren en een oranje buik. Hij woont bij helder water, zoals beken en vijvers. Daar zit hij stil op een tak boven het water. Ziet hij een visje, dan duikt hij razendsnel naar beneden. Met de vis in zijn snavel vliegt hij terug naar zijn tak. Zijn nest maakt hij niet in een boom, maar in een gang die hij zelf in een steile oever graaft.',
    v: [['Welke kleuren heeft de ijsvogel?', 'blauw en oranje', ['groen en geel', 'zwart en wit', 'rood en bruin']], ['Wat eet de ijsvogel?', 'visjes', ['zaadjes', 'bessen', 'muizen']], ['Waar maakt hij zijn nest?', 'in een gang in een oever', ['hoog in een boom', 'in een vogelhuisje', 'op het dak']], ['Waarom woont hij bij helder water?', 'Daar kan hij de vissen zien.', ['Daar is het warm.', 'Daar zijn geen mensen.', 'Daar groeien bloemen.']]] },
  { id: 'vulkaan', niv: 4, avi: 'Plus', g: [6, 8], titel: 'Hoe een vulkaan werkt', tekst: 'Diep onder de grond is het zo heet dat gesteente smelt. Dat vloeibare gesteente heet magma. Omdat magma lichter is dan het vaste gesteente eromheen, stijgt het langzaam op. Soms vindt het een weg naar boven door een zwakke plek in de aardkorst. Komt het naar buiten, dan noemen we het lava. Bij een uitbarsting komen ook as en gassen vrij. Rond een vulkaan is de grond vaak heel vruchtbaar. Daarom wonen er, ondanks het gevaar, toch veel mensen in de buurt.',
    v: [['Hoe heet gesmolten gesteente onder de grond?', 'magma', ['lava', 'as', 'klei']], ['Waarom stijgt magma op?', 'Het is lichter dan het gesteente eromheen.', ['Het wordt naar boven gezogen.', 'Het is kouder dan de grond.', 'Regenwater duwt het omhoog.']], ['Wanneer heet het lava?', 'als het naar buiten komt', ['als het afkoelt', 'als het diep zit', 'als het regent']], ['Waarom wonen er mensen bij vulkanen?', 'De grond is er vruchtbaar.', ['Het is er altijd koel.', 'Er zijn geen uitbarstingen meer.', 'Er is veel water.']]] },
  { id: 'brief', niv: 4, avi: 'Plus', g: [7, 8], titel: 'Een brief uit 1944', tekst: 'Op zolder vond Jesse een oude brief van zijn overgrootvader. Die schreef in de winter van 1944 aan zijn zus. Er was bijna geen eten in de stad. Mensen liepen kilometers naar boerderijen om iets te ruilen, zoals een horloge voor een zak aardappelen. Toch schreef hij ook over hoop: de bevrijding was in het zuiden al begonnen. Jesse las de brief twee keer. Hij besloot hem mee te nemen naar school, voor zijn spreekbeurt over de Tweede Wereldoorlog.',
    v: [['Van wie is de brief?', 'van zijn overgrootvader', ['van zijn juf', 'van zijn opa’s buurman', 'van een soldaat']], ['Waarom liepen mensen naar boerderijen?', 'om eten te ruilen', ['om te werken', 'om te schuilen', 'om familie te bezoeken']], ['Wat ruilde iemand bijvoorbeeld?', 'een horloge voor aardappelen', ['geld voor brood', 'een fiets voor melk', 'een jas voor kaas']], ['Wat gaat Jesse met de brief doen?', 'Hij gebruikt hem voor zijn spreekbeurt.', ['Hij gooit hem weg.', 'Hij verkoopt hem.', 'Hij hangt hem aan de muur.']]] }
];
const NIV = ['', 'Niveau 1', 'Niveau 2', 'Niveau 3', 'Niveau 4'];

/* ================= Seizoenen ================= */
const SEASONS = [
  { id: 'sint', name: 'Sinterklaas', icon: 'sint', color: '#d63031', from: [11, 15], to: [12, 5], goal: 40, txt: 'Help de Pieten: beantwoord 40 vragen goed' },
  { id: 'kerst', name: 'Winterfeest', icon: 'kerst', color: '#00a86b', from: [12, 6], to: [12, 31], goal: 50, txt: 'Versier de boom: beantwoord 50 vragen goed' },
  { id: 'winter', name: 'IJspret', icon: 'schaats', color: '#4c9aff', from: [1, 1], to: [2, 28], goal: 60, txt: 'Schaats de toertocht: beantwoord 60 vragen goed' },
  { id: 'lente', name: 'Lentekriebels', icon: 'tulp', color: '#e84393', from: [3, 1], to: [5, 31], goal: 80, txt: 'Laat de bloemen groeien: beantwoord 80 vragen goed' },
  { id: 'zomer', name: 'Zomerspelen', icon: 'zomer', color: '#ffb020', from: [6, 1], to: [8, 31], goal: 80, txt: 'Win de zomerspelen: beantwoord 80 vragen goed' },
  { id: 'herfst', name: 'Herfstavontuur', icon: 'herfst', color: '#e17055', from: [9, 1], to: [11, 14], goal: 80, txt: 'Verzamel bladeren: beantwoord 80 vragen goed' }
];
SEASONS.forEach(s => BADGES.push([`ev_${s.id}`, Ico[s.icon], s.name, `Voltooi de seizoensuitdaging ${s.name}`, p => Object.keys(p.events || {}).some(k => k.startsWith(s.id + '-'))]));
BADGES.push(['toets', Ico.toets, 'Toetsklaar', 'Maak een toetstraining', p => (p.toetsen || []).length > 0]);
BADGES.push(['lezer', Ico.boek, 'Boekenwurm', 'Lees 3 verhaaltjes in de leeshoek', p => Object.keys(p.read || {}).length >= 3]);
BADGES.push(['doel', Ico.doel, 'Doelgericht', 'Haal een weekdoel', p => !!p.goalsDone]);

const Slim = {
  mmss(ms) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; },
  fixMistakes(p) {
    p.mistakes = (p.mistakes || []).map(x => x.k ? x : { ...x, k: Fresh.key(x.q), box: 0, due: dayNo() });
  },
  dueCount(p) { this.fixMistakes(p); return p.mistakes.filter(x => x.due <= dayNo()).length; },

  /* --- seizoen --- */
  season(d = new Date()) {
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    const s = SEASONS.find(x => md >= x.from[0] * 100 + x.from[1] && md <= x.to[0] * 100 + x.to[1]); if (!s) return null;
    const y = d.getFullYear(), start = dayNo(Date.UTC(y, s.from[0] - 1, s.from[1])), end = dayNo(Date.UTC(y, s.to[0] - 1, s.to[1]));
    return { ...s, key: `${s.id}-${y}`, start, end, left: end - dayNo() };
  },
  seasonProgress(p, s) { let r = 0; for (let n = s.start; n <= Math.min(s.end, dayNo()); n++) r += (p.days[dateOf(n)] || {}).r || 0; return r; },
  checkSeason(p) {
    const s = this.season(); if (!s) return;
    p.events = p.events || {};
    if (!p.events[s.key] && this.seasonProgress(p, s) >= s.goal) {
      p.events[s.key] = today(); p.coins += 100; Store.save();
      setTimeout(() => { toast(`${Ico.mini(s.icon)} ${s.name} gehaald! Je krijgt 100 munten.`); Sound.win(); confetti.win(); }, 600);
    }
  },

  /* --- weekdoel --- */
  goal(p) {
    const gl = p.goal; if (!gl || !TOPIC[gl.tid]) return null;
    if (gl.week !== weekStart()) { gl.week = weekStart(); gl.start = p.stats[gl.tid]?.n || 0; gl.done = false; Store.save(); }
    return { ...gl, t: TOPIC[gl.tid], have: Math.min(gl.target, (p.stats[gl.tid]?.n || 0) - gl.start) };
  },
  checkGoal(p) {
    const g = this.goal(p); if (!g || g.done || g.have < g.target) return;
    p.goal.done = true; p.goalsDone = (p.goalsDone || 0) + 1; p.coins += 50; Store.save();
    setTimeout(() => { toast(`${Ico.mini('doel')} Weekdoel gehaald: ${g.t.name}! +50 munten`); Sound.win(); }, 1200);
  },

  /* --- schermtijd --- */
  used(p) { const d = p.days[today()]; return d ? Math.floor((d.u || 0) / 60) : 0; },
  limit(p) { return p.limit ? p.limit + ((p.extra || {})[today()] || 0) : 0; },
  over(p) { const l = this.limit(p); return !!l && this.used(p) >= l; },
  tick() {
    const p = Store.profile, v = document.body.dataset.view;
    if (!p || document.visibilityState !== 'visible' || ['welkom', 'profiles', 'parents', 'pauze', 'laden', 'aanmelden', 'inloggen', 'wachtwoord', 'nieuw-wachtwoord'].includes(v)) return;
    const d = App.day(); d.u = (d.u || 0) + 15; Store.save(true);
    if (this.over(p) && !document.querySelector('.quiz')) App.go('#/pauze');
  },

  /* --- toets --- */
  toetsResult(qz) {
    qz.destroy();
    const p = qz.p, secs = Math.round((Date.now() - qz.start) / 1000), per = {};
    qz.o.questions.forEach((q, i) => { const s = q._s; per[s] = per[s] || [0, 0]; per[s][1]++; if (qz.marks[i]) per[s][0]++; });
    const pct = qz.right / qz.count, label = r => r >= .85 ? 'Heel goed' : r >= .65 ? 'Goed' : r >= .45 ? 'Voldoende' : 'Extra oefenen';
    p.toetsen = (p.toetsen || []).concat([{ d: today(), r: qz.right, n: qz.count, secs, per }]).slice(-20);
    p.totalTime = (p.totalTime || 0) + secs; App.day().t += secs;
    const coins = qz.right * 2 + 20, xp = qz.right * 10 + 40; App.addReward(coins, xp); Store.save();
    const subs = SUBJECTS.filter(s => per[s.id]), weak = subs.filter(s => per[s.id][0] / per[s.id][1] < .65);
    qz.el.innerHTML = `<div class="result panel pop-in toets-res">
      <div class="res-ribbon">${label(pct)}!</div>
      <div class="res-scene"><div class="res-owl">${Art.owl(pct >= .65 ? 'cheer' : 'happy', 110)}</div></div>
      <p class="score">${qz.right} van de ${qz.count} goed · ${this.mmss(secs * 1000)} minuten</p>
      <div class="toets-per">${subs.map(s => { const [r, n] = per[s.id]; return `<div class="hbar"><span>${s.name}</span><div class="track"><div style="width:${r / n * 100}%;background:${s.color}"></div></div><b>${r}/${n}</b><small>${label(r / n)}</small></div>`; }).join('')}</div>
      ${weak.length ? `<p class="muted">Tip: oefen nog wat met ${weak.map(s => `<a href="#/subject/${s.id}">${s.name.toLowerCase()}</a>`).join(' en ')}.</p>` : '<p class="muted">Knap! Je bent goed voorbereid.</p>'}
      <div class="rewards"><span class="pill big"><i>${Art.icons.munt}</i><b>+${coins}</b></span><span class="pill big xp"><b>+${xp} XP</b></span></div>
      <div class="row center"><a class="btn primary big" href="#/toets">Klaar</a></div></div>`;
    App.updateTop(); if (pct >= .65) { setTimeout(() => { confetti.win(); Sound.win(); }, 500); }
    App.checkBadges();
  },
  readDone(qz) {
    const id = qz.o.storyId, p = qz.p; p.read = p.read || {};
    const stars = qz.right === qz.count ? 3 : qz.right >= qz.count - 1 ? 2 : qz.right ? 1 : 0;
    p.read[id] = Math.max(p.read[id] || 0, stars);
  }
};

/* ================= schermen ================= */
App.vToets = function (m, a) {
  const p = Store.profile, g = p.group;
  if (a !== 'start') {
    const hist = (p.toetsen || []).slice(-5).reverse();
    m.innerHTML = `${head('Toetstraining', `Groep ${g} · oefenen zoals bij een toets op school`, `<span class="bh-emo">${Ico.toets}</span>`, '#00a3a3')}
      <div class="panel toets-intro">
        <h3>Zo werkt het</h3>
        <ul class="checks"><li>20 vragen door elkaar: rekenen, taal, spelling${g >= 5 ? ', Engels' : ''} en wereld</li><li>Geen joker en geen hulp, net als op school</li><li>Er loopt een klokje mee, maar neem gerust de tijd</li><li>Na afloop zie je per vak hoe het ging</li></ul>
        <a class="btn primary big block" href="#/toets/start">Start de toetstraining</a></div>
      ${hist.length ? `<div class="panel"><h3>Eerdere keren</h3>${hist.map(x => `<div class="hist-row"><span>${new Date(x.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</span><div class="track"><div style="width:${x.r / x.n * 100}%"></div></div><b>${x.r}/${x.n}</b></div>`).join('')}</div>` : ''}`;
    return;
  }
  const want = { rekenen: 8, taal: 4, spelling: 4, engels: 2, wereld: 2 }, qs = [], used = new Set();
  const avail = s => TOPICS.filter(t => t.s === s && g >= t.g[0] && g <= t.g[1]);
  let extra = 0; Object.keys(want).forEach(s => { if (!avail(s).length) { extra += want[s]; want[s] = 0; } });
  want.rekenen += Math.ceil(extra / 2); want.taal += Math.floor(extra / 2);
  Object.entries(want).forEach(([s, n]) => {
    const ts = shuffle(avail(s));
    for (let i = 0; i < n; i++) { const t = ts[i % ts.length]; const q = Fresh.pick(p, t.id, () => t.gen(g, 2), used); q._topic = t.id; q._s = s; q.q = `<small class="tag">${SUBJECTS.find(x => x.id === s).name}</small><br>` + q.q; qs.push(q); }
  });
  const qz = new Quiz(m, { title: 'Toetstraining', icon: Ico.toets, color: '#00a3a3', questions: shuffle(qs), mode: 'toets', noJoker: true, clock: true, again: false, onQuit: () => this.go('#/toets') });
  this.cleanup = () => qz.destroy();
};

App.vLezen = function (m, id) {
  const p = Store.profile; p.read = p.read || {};
  const st = STORIES.find(s => s.id === id);
  if (!st) {
    const mine = STORIES.filter(s => p.group >= s.g[0] - 1 && p.group <= s.g[1] + 1);
    const rest = STORIES.filter(s => !mine.includes(s));
    const card = s => `<a class="story-card" href="#/lezen/${s.id}"><span class="sc-niv">${NIV[s.niv]}</span><b>${s.titel}</b><small>${s.tekst.split(' ').length} woorden · past ongeveer bij AVI ${s.avi}</small><span class="sc-stars">${[1, 2, 3].map(k => `<i class="${k <= (p.read[s.id] || 0) ? 'on' : ''}">${Art.icons.ster}</i>`).join('')}</span></a>`;
    m.innerHTML = `${head('Leeshoek', 'Lees een verhaaltje en beantwoord de vragen', Art.icons.taal, '#4c9aff')}
      <div class="story-grid">${mine.map(card).join('')}</div>
      ${rest.length ? `<h3 class="sec-h">Meer verhaaltjes</h3><div class="story-grid">${rest.map(card).join('')}</div>` : ''}`;
    return;
  }
  const words = st.tekst.split(/(\s+)/).map(w => /\S/.test(w) ? `<span class="w">${esc(w)}</span>` : w).join('');
  m.innerHTML = `${head(st.titel, `${NIV[st.niv]} · tik op een woord om het te horen`, Art.icons.taal, '#4c9aff', '#/lezen')}
    <div class="panel story"><p class="story-txt" id="stxt">${words}</p>
      <div class="row center"><button class="btn" id="sread">${Art.icons.speaker.replaceAll('#fff', '#4c9aff')} Voorlezen</button><button class="btn primary big" id="sq">Naar de vragen</button></div></div>`;
  $$('#stxt .w', m).forEach(w => w.onclick = () => { $$('#stxt .w.on', m).forEach(x => x.classList.remove('on')); w.classList.add('on'); Speech.speak(w.textContent.replace(/[.,!?:;]/g, ''), 'nl-NL', .8, null); });
  $('#sread', m).onclick = e => { if (Speech.busy) Speech.stop(); else Speech.speak(st.tekst, 'nl-NL', .85, e.currentTarget); };
  this.say = btn => Speech.speak(st.tekst, 'nl-NL', .85, btn);
  $('#sq', m).onclick = () => {
    Speech.stop();
    const qs = shuffle(st.v).map(([q, a, w]) => ({ ...MC(q, a, w), _topic: 'lezen', visual: `<details class="reading-mini"><summary>Lees het verhaal nog eens</summary><div class="reading"><h4>${st.titel}</h4><p>${st.tekst}</p></div></details>` }));
    const qz = new Quiz(m, { title: st.titel, icon: Ico.boek, color: '#4c9aff', questions: qs, mode: 'lezen', storyId: st.id, onQuit: () => this.go('#/lezen') });
    this.cleanup = () => qz.destroy();
  };
};

App.vPauze = function (m) {
  const p = Store.profile;
  if (!Slim.over(p)) return this.go('#/home');
  m.innerHTML = `<div class="panel center pop-in narrow pauze">${Art.owl('think', 130)}
    <h2>Tijd voor een pauze!</h2>
    <p>Je hebt vandaag <b>${Slim.used(p)} minuten</b> geoefend. Dat is precies genoeg. Ga lekker buiten spelen, lezen of iets bouwen.</p>
    <p class="muted">Morgen kun je weer verder. Je munten en sterren blijven bewaard.</p>
    <a class="btn" href="#/parents">Ouder: meer tijd geven</a></div>`;
  this.say = 'Tijd voor een pauze! Je hebt vandaag genoeg geoefend. Morgen kun je weer verder.';
};

/* router: nieuwe schermen en de schermtijd */
const _route = App.route;
App.route = function () {
  const view = (location.hash.slice(2) || 'home').split('/')[0], p = Store.profile;
  if (p && Slim.over(p) && !['parents', 'pauze', 'profiles', 'welkom', 'aanmelden', 'inloggen', 'wachtwoord', 'nieuw-wachtwoord'].includes(view)) return this.go('#/pauze');
  if (p) { Slim.checkSeason(p); Slim.checkGoal(p); }
  return _route.call(this);
};
setInterval(() => { try { Slim.tick(); } catch (e) { } }, 15000);

/* ================= kaart: extra kaartjes ================= */
const _home = App.vHome;
App.vHome = function (m) {
  _home.call(this, m);
  const p = Store.profile, side = $('.home-side', m); if (!side) return;
  const due = Slim.dueCount(p), rev = $('a[href="#/review"]', side);
  if (rev) rev.outerHTML = `<a class="quest small" href="#/review">${emo(Ico.herhaal)}<span class="q-txt"><b>Herhalen</b><small>${due ? `${due} ${due === 1 ? 'vraag staat' : 'vragen staan'} klaar om te herhalen` : p.mistakes.length ? 'Alles herhaald voor vandaag!' : 'Nog niets om te herhalen. Knap!'}</small></span>${due ? `<span class="go">${due}</span>` : ''}</a>`;
  const s = Slim.season(), gl = Slim.goal(p), cards = [];
  if (s) { const r = Math.min(s.goal, Slim.seasonProgress(p, s)), done = p.events && p.events[s.key];
    cards.push(`<div class="quest small season" style="--c:${s.color}">${emo(Ico[s.icon])}<span class="q-txt"><b>${s.name}</b><small>${done ? 'Gehaald! Je prijs staat in de prijzenkast.' : `${s.txt}. Nog ${s.left + 1} ${s.left ? 'dagen' : 'dag'}.`}</small><span class="mini-bar"><span style="width:${r / s.goal * 100}%"></span></span></span><em class="cnt">${r}/${s.goal}</em></div>`); }
  if (gl) cards.push(`<a class="quest small" href="#/play/${gl.tid}">${emo(Ico.doel)}<span class="q-txt"><b>Weekdoel: ${gl.t.name}</b><small>${gl.done ? 'Gehaald! Super gedaan.' : `Oefen ${gl.target} rondes deze week · +50 munten`}</small><span class="mini-bar"><span style="width:${gl.have / gl.target * 100}%"></span></span></span><em class="cnt">${gl.have}/${gl.target}</em></a>`);
  cards.push(`<a class="quest small" href="#/lezen">${emo(Ico.boek)}<span class="q-txt"><b>Leeshoek</b><small>Verhaaltjes lezen en vragen beantwoorden</small></span></a>`);
  cards.push(`<a class="quest small" href="#/toets">${emo(Ico.toets)}<span class="q-txt"><b>Toetstraining</b><small>Oefen zoals bij een toets op school</small></span></a>`);
  const others = Store.data.profiles.filter(x => x.id !== p.id);
  if (others.length) {
    const wk = Array.from({ length: dayNo() - weekStart() + 1 }, (_, i) => dateOf(weekStart() + i));
    const score = x => wk.reduce((a, d) => a + ((x.days || {})[d]?.r || 0), 0);
    const rank = Store.data.profiles.map(x => [x, score(x)]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    cards.push(`<div class="panel thuis"><h4>Wedstrijdje thuis <small>goed deze week</small></h4>${rank.map(([x, sc], i) => `<div class="th-row ${x.id === p.id ? 'me' : ''}"><span class="th-pos">${i + 1}</span>${Art.kidHead(x.look, 30)}<b>${esc(x.name)}</b><em>${sc}</em></div>`).join('')}</div>`);
  }
  side.insertAdjacentHTML('beforeend', cards.join(''));
};

/* ================= ouderportaal: weekrapport, weekdoel, schermtijd ================= */
const TIPS_THUIS = {
  rekenen: 'Laat je kind thuis meerekenen: bij boodschappen het wisselgeld uitrekenen, of tijdens het koken hoeveel minuten er nog over zijn.',
  taal: 'Lees samen een kwartiertje voor het slapengaan en praat over wat er gebeurde. Vraag naar woorden die je kind niet kent.',
  spelling: 'Speel thuis een mini-dictee van vijf woorden, of laat je kind een boodschappenlijstje schrijven.',
  engels: 'Kijk samen een filmpje of serie in het Engels met Engelse ondertiteling en noem dingen in huis bij hun Engelse naam.',
  wereld: 'Zoek samen plaatsen op een kaart als jullie op reis gaan, of praat over het nieuws van de dag.'
};
const _parents = App.vParents;
App.vParents = function (m) {
  _parents.call(this, m);
  if (!this.parentOk) return;
  const p = Store.profile, kpi = $('.kpi-row', m); if (!kpi) return;
  const week = lastDays(7).map(d => p.days[d] || {});
  const q = week.reduce((a, d) => a + (d.q || 0), 0), r = week.reduce((a, d) => a + (d.r || 0), 0), mins = Math.round(week.reduce((a, d) => a + Math.max(d.u || 0, d.t || 0), 0) / 60);
  const tp = {}; week.forEach(d => Object.entries(d.tp || {}).forEach(([t, [a, b]]) => { tp[t] = tp[t] || [0, 0]; tp[t][0] += a; tp[t][1] += b; }));
  const rows = Object.entries(tp).filter(([t, [a, b]]) => TOPIC[t] && a + b >= 4).map(([t, [a, b]]) => ({ t: TOPIC[t], acc: a / (a + b), n: a + b }));
  const good = rows.filter(x => x.acc >= .8).sort((a, b) => b.n - a.n).slice(0, 3), hard = rows.filter(x => x.acc < .6).sort((a, b) => a.acc - b.acc).slice(0, 3);
  const tipSub = hard[0] ? hard[0].t.s : rows.sort((a, b) => a.acc - b.acc)[0]?.t.s, last = (p.toetsen || []).slice(-1)[0];
  const gl = Slim.goal(p), mineTopics = TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]);
  const lim = p.limit || 0;
  kpi.insertAdjacentHTML('afterend', `
    <div class="panel week-rep"><h3>Weekrapport</h3>
      ${q ? `<p class="wr-sum"><b>${q}</b> vragen · <b>${Math.round(r / q * 100)}%</b> goed · <b>${mins}</b> minuten in de afgelopen 7 dagen</p>
        <div class="wr-cols"><div><h4>Gaat goed</h4>${good.length ? `<ul>${good.map(x => `<li>${x.t.name} <small>${Math.round(x.acc * 100)}%</small></li>`).join('')}</ul>` : '<p class="muted">Nog te weinig geoefend om iets te zeggen.</p>'}</div>
        <div><h4>Nog lastig</h4>${hard.length ? `<ul>${hard.map(x => `<li>${x.t.name} <small>${Math.round(x.acc * 100)}%</small></li>`).join('')}</ul>` : '<p class="muted">Niets opvallends. Mooi zo!</p>'}</div></div>
        ${last ? `<p class="muted">Laatste toetstraining (${new Date(last.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}): ${last.r} van de ${last.n} goed.</p>` : ''}
        ${tipSub ? `<div class="wr-tip"><b>Tip voor thuis</b><p>${TIPS_THUIS[tipSub]}</p></div>` : ''}` : `<p class="muted">Deze week is er nog niet geoefend. Het rapport vult zich vanzelf.</p>`}</div>
    <div class="panel"><h3>Weekdoel</h3><p class="muted">Kies een onderwerp waar ${esc(p.name)} deze week 3 rondes op oefent. Het doel staat op de kaart; gehaald geeft 50 munten.</p>
      <select class="field" id="sgoal"><option value="">Geen weekdoel</option>${SUBJECTS.map(s => `<optgroup label="${s.name}">${mineTopics.filter(t => t.s === s.id).map(t => `<option value="${t.id}" ${gl && gl.tid === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}</optgroup>`).join('')}</select>
      ${gl ? `<p class="muted">Deze week: ${gl.have} van de ${gl.target} rondes${gl.done ? ' · gehaald!' : ''}.</p>` : ''}</div>
    <div class="panel"><h3>Schermtijd</h3><p class="muted">Hoe lang mag ${esc(p.name)} per dag Slimzy gebruiken? Daarna verschijnt een vriendelijk pauzescherm. Vandaag gebruikt: <b>${Slim.used(p)} min</b>.</p>
      <div class="chips" id="slimit">${[0, 15, 30, 45, 60].map(v => `<button data-v="${v}" class="chipbtn ${v === lim ? 'on' : ''}">${v ? v + ' min' : 'Geen grens'}</button>`).join('')}</div>
      ${lim ? `<button class="btn" id="sextra">Vandaag 15 minuten extra</button>` : ''}</div>`);
  $('#sgoal', m).onchange = e => { const v = e.target.value; p.goal = v ? { tid: v, target: 3, week: weekStart(), start: p.stats[v]?.n || 0, done: false } : null; Store.save(); toast(v ? 'Weekdoel ingesteld' : 'Weekdoel weggehaald'); this.route(); };
  $$('#slimit button', m).forEach(b => b.onclick = () => { p.limit = +b.dataset.v; Store.save(); toast(p.limit ? `Grens: ${p.limit} minuten per dag` : 'Geen schermtijdgrens'); this.route(); });
  const ex = $('#sextra', m); if (ex) ex.onclick = () => { p.extra = { [today()]: ((p.extra || {})[today()] || 0) + 15 }; Store.save(); toast('15 minuten extra voor vandaag'); this.route(); };
};

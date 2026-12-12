/* Slimzy – klasmodus: de juf of meester geeft les via een telefoon, tablet of het digibord,
   en de leerlingen doen mee op hun eigen apparaat door een QR-code te scannen.

   Centraal aan/uit:
   - SLIMZY_CONFIG.klas (js/config.js): false = de hele klasmodus staat uit voor deze Slimzy.
   - In het ouderportaal: "Klasmodus op dit apparaat" toont de knoppen om les te geven en mee te doen.
   Meedoen via een QR-code werkt altijd (zolang de klasmodus centraal aan staat).

   Verbinding: PeerJS (een gratis openbare dienst die apparaten aan elkaar koppelt; daarna praten de
   apparaten direct met elkaar). Het apparaat van de leerkracht is de "klas": alle leerlingen verbinden daarmee.
   Er gaat niets naar een database: namen en antwoorden staan alleen op het apparaat van de leerkracht.

   Routes:  #/klas            les voorbereiden (leerkracht)
            #/klas/les        de les zelf (leerkracht)
            #/klas/mee/12345  meedoen (leerling)
            #/klas/mee        code intypen (leerling) */
const Klas = (() => {
  const cfg = window.SLIMZY_CONFIG || {};
  const PREFIX = 'slimzy-klas-';
  const allowed = () => cfg.klas !== false && typeof Peer !== 'undefined';
  /* lesmodus: alleen wie in het ouderportaal 'Ik geef les' aanzet, kan lessen en huiswerk maken.
     Nog niets gekozen? Dan aan als er op dit apparaat al lessen of huiswerk zijn gemaakt. */
  const teaches = () => {
    const s = (typeof Store !== 'undefined' && Store.data && Store.data.settings) || {};
    if (typeof s.teacher === 'boolean') return s.teacher;
    return LS.get('slimzy-klas-huiswerk', []).length > 0 || LS.get('slimzy-klas-lessen', []).length > 0;
  };
  const peerOpts = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('slimzy-peer') || '{}'); } catch (e) { } return { debug: 0, ...o }; };
  const joinBase = () => (/claude/.test(location.hostname) && cfg.publicUrl ? cfg.publicUrl : location.href.split('#')[0]);
  const joinUrl = code => joinBase() + '#/klas/mee/' + code;
  const plain = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  /* gegevens van de juf (huiswerk, lessen, keuzes) gaan mee in het account als er iemand ingelogd is: dan staan ze op elk apparaat */
  const SYNC = ['slimzy-klas-huiswerk', 'slimzy-klas-lessen', 'slimzy-klas-keuze', 'slimzy-klas-jufid', 'slimzy-klas-sets'];
  const acct = k => SYNC.includes(k) && typeof Cloud !== 'undefined' && Cloud.user && Store.data;
  const LS = {
    get(k, d) {
      let local; try { local = JSON.parse(localStorage.getItem(k)); } catch (e) { local = null; }
      if (acct(k)) {
        const kl = Store.data.klas || (Store.data.klas = {});
        /* eerste keer met account: wat al op dit apparaat stond, meenemen */
        if (kl[k] === undefined && local != null) { kl[k] = local; Store.save(); }
        return kl[k] ?? d;
      }
      return local ?? d;
    },
    set(k, v) {
      if (acct(k)) { (Store.data.klas || (Store.data.klas = {}))[k] = v; Store.save(); return; }
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { }
    }
  };
  /* Firestore (via het account): huiswerkuitslagen komen altijd binnen, ook als Slimzy bij de juf dicht is */
  const FS = () => typeof Cloud !== 'undefined' && Cloud.on && window.SlimzyFirebase ? SlimzyFirebase : null;
  const fsReady = async () => { for (let k = 0; k < 40 && typeof Cloud !== 'undefined' && !Cloud.ready; k++) await new Promise(r => setTimeout(r, 250)); return FS() && Cloud.db ? SlimzyFirebase : null; };
  const qrSvg = text => { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); } catch (e) { return ''; } };
  const SHIRTS = ['#ff6b6b', '#4c9aff', '#2ecc71', '#ffb020', '#a259ff', '#ff8fc7', '#00b894', '#e17055'];
  const head = (look, size = 44) => Art.kidHead(look || Art.defaultLook(), size);
  const LEVEL = [[1, 'Makkelijk'], [2, 'Gemiddeld'], [3, 'Moeilijk']];
  /* ---------- eigen sommen van de juf (gemaakt in het docentenportaal) ---------- */
  const OPS = { '+': ['+', (a, b) => a + b], '-': ['−', (a, b) => a - b], 'x': ['×', (a, b) => a * b], ':': [':', (a, b) => a / b] };
  const numFmt = n => (Math.round(n * 1000) / 1000).toString().replace('.', ',');
  const isNum = v => /^-?\d+([.,]\d+)?$/.test(String(v).trim());
  /* één eigen opgave omzetten naar een vraag zoals de app die stelt */
  function customQ(it, rand = Math.random) {
    if (!it || typeof it !== 'object') return null;
    const ex = it.uitleg ? esc(String(it.uitleg).slice(0, 300)) : '';
    if (it.t === 'som') {
      const op = OPS[it.op] || OPS['+'], a = +it.a, b = +it.b, r = op[1](a, b);
      if (!isFinite(r)) return null;
      const parts = [numFmt(a), op[0], numFmt(b), '=', numFmt(r)], gap = it.gat === 'a' ? 0 : it.gat === 'b' ? 2 : 4, answer = parts[gap];
      parts[gap] = '<span class="kl-gap">?</span>';
      const q = parts.slice(0, 3).join(' ') + ' ' + parts[3] + ' ' + parts[4];
      return { type: 'input', q: `<span class="kl-som">${q}</span>`, answer, numeric: true, explain: ex, say: plain(q).replace('?', 'hoeveel').replace('−', 'min').replace('×', 'keer').replace(':', 'gedeeld door').replace('=', 'is') };
    }
    if (it.t === 'mc') {
      const opts = (it.opts || []).map(o => String(o).trim().slice(0, 80)).filter(Boolean).slice(0, 4);
      if (opts.length < 2) return null;
      const good = opts[Math.max(0, Math.min(opts.length - 1, +it.goed || 0))];
      const sh = opts.slice(); for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
      return { type: 'mc', q: esc(String(it.q || '').slice(0, 300)), options: it.vast ? opts : sh, answer: good, explain: ex };
    }
    const ans = (Array.isArray(it.a) ? it.a : String(it.a || '').split('|')).map(x => String(x).trim().slice(0, 80)).filter(Boolean);
    if (!ans.length) return null;
    return { type: 'input', q: esc(String(it.q || '').slice(0, 300)), answer: ans[0], accept: ans.slice(1), numeric: ans.every(isNum), explain: ex };
  }
  const seeded = seed => { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function customQs(items, { shuffle: mix = false, seed = 0 } = {}) {
    const rand = seed ? seeded(seed) : Math.random;
    let list = (items || []).map(it => customQ(it, rand)).filter(Boolean);
    if (mix) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  const fmtPct = (r, n) => n ? Math.round(r / n * 100) + '%' : '-';
  const T = (k, txt) => `<b class="kl-t" data-k="${k}">${txt}</b>`;
  /* leerdoelen per vak: zo staan de onderwerpen in de lesvoorbereiding gegroepeerd (menu met submenu's) */
  const GOALS = {
    rekenen: [
      ['getal', 'Getallen & getalbegrip', 'Tellen, ordenen en getallen begrijpen', ['tellen', 'splitsen', 'vergelijken', 'getallenrij', 'grotegetallen', 'afronden', 'romeins', 'negatief']],
      ['plusmin', 'Optellen & aftrekken', 'Hoofdrekenen en cijferen', ['plusmin20', 'tot100', 'tot1000']],
      ['keerdeel', 'Vermenigvuldigen & delen', 'Tafels, delen en grote keersommen', ['tafels', 'delen', 'keersommen', 'bewerkingen']],
      ['verhoud', 'Breuken, kommagetallen & procenten', 'Verhoudingen en delen van een geheel', ['breuken', 'komma', 'procenten']],
      ['meten', 'Meten, tijd & geld', 'Klok, geld, maten en oppervlakte', ['klok', 'geld', 'meten', 'oppervlakte']],
      ['toepas', 'Rekenen in de praktijk', 'Verhaaltjessommen', ['verhaal']]],
    taal: [
      ['letters', 'Letters & klanken', 'Beginnende geletterdheid', ['plaatjes', 'beginletter', 'missendeletter', 'rijmen', 'alfabet']],
      ['woorden', 'Woordenschat', 'Betekenis van woorden en uitdrukkingen', ['tegenstelling', 'synoniem', 'spreekwoorden']],
      ['gram', 'Grammatica', 'Woorden en zinnen ontleden', ['meervoud', 'verkleinwoord', 'dehet', 'woordsoort', 'zinsdelen']],
      ['lezen', 'Begrijpend lezen', 'Teksten lezen en begrijpen', ['lezen']]],
    spelling: [
      ['klank', 'Klanken & klankgroepen', 'Hoor je het verschil?', ['klanken', 'eiij', 'auou', 'chg']],
      ['regels', 'Spellingregels', 'Hoofdletters en werkwoorden', ['hoofdletters', 'dt']],
      ['schrijf', 'Woorden schrijven', 'Lastige woorden en dictee', ['moeilijk', 'dictee']]],
    engels: [
      ['woorden', 'Woordenschat', 'Woorden uit het dagelijks leven', ['en-kleuren', 'en-getallen', 'en-dieren', 'en-eten', 'en-familie', 'en-lichaam', 'en-school', 'en-kleding', 'en-dagen']],
      ['zinnen', 'Zinnen & grammatica', 'Werkwoorden en handige zinnetjes', ['en-werkwoorden', 'en-zinnetjes', 'en-grammatica']],
      ['luister', 'Luisteren', 'Engels verstaan', ['en-luisteren']]],
    wereld: [
      ['aard', 'Aardrijkskunde', 'Nederland, Europa en de wereld', ['provincies', 'europa', 'werelddelen', 'rivieren']],
      ['gesch', 'Geschiedenis & tijd', 'Tijdvakken, verleden en kalender', ['tijdvakken', 'w-geschiedenis', 'w-jaar']],
      ['natuur', 'Natuur & techniek', 'Dieren, planten en hoe dingen werken', ['w-natuur', 'w-dieren']],
      ['verkeer', 'Verkeer', 'Veilig op weg', ['w-verkeer']]]
  };
  /* vak -> leerdoelen -> onderwerpen (alleen wat er voor deze groep is) */
  const goalTree = ts => {
    const subs = SUBJECTS.filter(sb => ts.some(t => t.s === sb.id));
    return subs.map(sb => {
      const mine = ts.filter(t => t.s === sb.id), used = new Set();
      const goals = (GOALS[sb.id] || []).map(([k, name, desc, ids]) => {
        const list = ids.map(id => mine.find(t => t.id === id)).filter(Boolean); list.forEach(t => used.add(t.id));
        return { key: sb.id + ':' + k, name, desc, list };
      }).filter(gl => gl.list.length);
      const rest = mine.filter(t => !used.has(t.id));
      if (rest.length) goals.push({ key: sb.id + ':overig', name: 'Overig', desc: 'Andere onderwerpen', list: rest });
      return { sb, goals };
    });
  };
  const topicsFor = (g, subs) => TOPICS.filter(t => t.g[0] <= g && t.g[1] >= g && (!subs || !subs.length || subs.includes(t.s)));
  const genQ = (t, g, lvl, seen) => { let q; for (let k = 0; k < 12; k++) { q = t.gen(clamp(g, t.g[0], t.g[1]), lvl); if (!seen.has(q.q + (q.visual || ''))) break; } seen.add(q.q + (q.visual || '')); q._topic = t.id; return q; };
  /* wat een leerling van een vraag mag zien (zonder het antwoord) */
  const strip = q => ({ q: q.q, type: q.type, options: q.options, visual: q.visual || '', numeric: !!q.numeric, speak: q.speak || '', say: q.say || '', lang: q.lang || '', autoSpeak: !!q.autoSpeak, tid: q._topic });

  /* =====================================================================
     LEERKRACHT
     ===================================================================== */
  let H = null;
  const hostOnline = () => H ? [...H.students.values()].filter(s => s.online) : [];
  function send(s, msg) { if (s && s.conn && s.conn.open) try { s.conn.send(msg); } catch (e) { } }
  function broadcast(msg) { if (H) H.students.forEach(s => send(s, msg)); }
  let rr = 0;
  function redraw() { cancelAnimationFrame(rr); rr = requestAnimationFrame(() => { if (H && location.hash.startsWith('#/klas/les')) drawHost(); }); }

  function newCode() { return String(rnd(10000, 99999)); }
  function openRoom(lesson, done) {
    const code = newCode();
    const peer = new Peer(PREFIX + code, peerOpts());
    let opened = false;
    const fail = setTimeout(() => { if (!opened) { try { peer.destroy(); } catch (e) { } done(null, 'timeout'); } }, 15000);
    peer.on('open', () => {
      opened = true; clearTimeout(fail);
      H = { peer, code, lesson, students: new Map(), phase: 'lobby', qi: -1, qs: [], ans: {}, paused: false, started: Date.now(), self: null, hard: {}, log: [] };
      peer.on('connection', conn => {
        conn.on('data', d => onStudent(conn, d));
        conn.on('close', () => { const s = [...H.students.values()].find(x => x.conn === conn); if (s) { s.online = false; redraw(); } });
        conn.on('error', () => { });
      });
      peer.on('disconnected', () => { if (H && H.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) { } }, 1500); });
      done(H);
    });
    peer.on('error', e => {
      if (!opened) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } if (e.type === 'unavailable-id') return openRoom(lesson, done); done(null, e.type); }
    });
  }
  function closeRoom() {
    if (!H) return;
    broadcast({ t: 'bye' });
    const p = H.peer; setTimeout(() => { try { p.destroy(); } catch (e) { } }, 800);
    H = null;
  }
  addEventListener('beforeunload', e => { if (H && H.students.size) { e.preventDefault(); e.returnValue = ''; } });

  function snapshot(s) {
    /* zet een (nieuwe of teruggekomen) leerling in de juiste stand */
    send(s, { t: 'welcome', name: H.lesson.name, teacher: H.lesson.teacher, score: s.score });
    if (H.paused) send(s, { t: 'pause', on: true });
    if (H.phase === 'q') { const a = H.ans[H.qi] || {}; send(s, { t: 'q', qi: H.qi, n: H.qs.length, q: strip(H.qs[H.qi]), time: H.lesson.time, left: H.lesson.time ? Math.max(1, H.lesson.time - Math.floor((Date.now() - H.qStart) / 1000)) : 0, done: !!a[s.pid] }); }
    else if (H.phase === 'self' && H.self) send(s, { t: 'self', ...H.self, group: H.lesson.group, done: s.prog && s.prog.done ? s.prog : null });
    else if (H.phase === 'uitleg' && H.uitleg) send(s, { t: 'uitleg', ...H.uitleg });
    else if (H.phase === 'end') sendEnd(s);
    else send(s, { t: 'wait' });
  }
  function onStudent(conn, d) {
    if (!H || !d || typeof d !== 'object') return;
    if (d.t === 'hello') {
      const pid = String(d.pid || '').slice(0, 40); if (!pid) return;
      let s = H.students.get(pid);
      const name = String(d.name || 'Leerling').replace(/[<>]/g, '').slice(0, 20).trim() || 'Leerling';
      if (!s) { s = { pid, name, look: d.look || null, score: 0, right: 0, wrong: 0, answers: {}, prog: null, hand: false, joined: Date.now() }; H.students.set(pid, s); Sound.click(); }
      else s.name = name;
      if (s.conn && s.conn !== conn) try { s.conn.close(); } catch (e) { }
      s.conn = conn; s.online = true; s.look = d.look || s.look;
      snapshot(s); redraw(); return;
    }
    const s = [...H.students.values()].find(x => x.conn === conn); if (!s) return;
    if (d.t === 'ans' && H.phase === 'q' && d.qi === H.qi) {
      const a = H.ans[H.qi] || (H.ans[H.qi] = {}); if (a[s.pid]) return;
      const q = H.qs[H.qi], ms = Date.now() - H.qStart, ok = isCorrect(q, String(d.v));
      const lim = (H.lesson.time || 30) * 1000, pts = ok ? Math.round(500 + 500 * Math.max(0, 1 - ms / lim)) : 0;
      a[s.pid] = { v: String(d.v).slice(0, 60), ok, ms, pts };
      send(s, { t: 'got' });
      const on = hostOnline();
      if (on.length && on.every(x => a[x.pid])) setTimeout(() => { if (H && H.phase === 'q' && H.qi === d.qi) reveal(); }, 700);
      redraw(); return;
    }
    if (d.t === 'prog' && H.phase === 'self') {
      const pr = s.prog || (s.prog = { n: 0, r: 0, w: 0, row: 0, done: false, last: [] });
      pr.n++; if (d.ok) { pr.r++; pr.row = 0; } else { pr.w++; pr.row++; }
      pr.last = [...pr.last, !!d.ok].slice(-8);
      if (!d.ok) { const k = plain(d.q).slice(0, 80); const h = H.hard[k] || (H.hard[k] = { q: k, tid: d.tid, n: 0, who: new Set() }); h.n++; h.who.add(s.name); }
      redraw(); return;
    }
    if (d.t === 'done' && s.prog) { s.prog.done = true; redraw(); return; }
    if (d.t === 'hand') { s.hand = !!d.on; if (s.hand) { Sound.click(); toast(`${esc(s.name)} steekt een hand op`); } redraw(); return; }
  }

  /* ---------- de quiz ---------- */
  function makeQuiz() {
    const L = H.lesson, ts = L.topics.map(id => TOPIC[id]).filter(Boolean), seen = new Set();
    if (L.custom) H.qs = customQs(L.custom, { shuffle: !!L.mix });
    else H.qs = shuffle(Array.from({ length: L.count }, (_, i) => genQ(ts[i % ts.length], L.group, L.level, seen)));
    H.ans = {}; H.qi = -1;
    H.students.forEach(s => { s.score = 0; s.right = 0; s.wrong = 0; });
  }
  let tick = 0;
  function askQ(i) {
    H.qi = i; H.phase = 'q'; H.qStart = Date.now(); H.ans[i] = {};
    broadcast({ t: 'q', qi: i, n: H.qs.length, q: strip(H.qs[i]), time: H.lesson.time, left: H.lesson.time });
    clearInterval(tick);
    if (H.lesson.time) tick = setInterval(() => {
      if (!H || H.phase !== 'q') return clearInterval(tick);
      const left = H.lesson.time - Math.floor((Date.now() - H.qStart) / 1000), el = $('#kl-left');
      if (el) { el.textContent = Math.max(0, left); el.parentElement.classList.toggle('low', left <= 5); }
      if (left <= 0) { clearInterval(tick); reveal(); }
    }, 250);
    redraw();
  }
  function reveal() {
    if (!H || H.phase !== 'q') return;
    clearInterval(tick);
    const q = H.qs[H.qi], a = H.ans[H.qi] || {};
    H.students.forEach(s => {
      const x = a[s.pid];
      if (x) { s.score += x.pts; if (x.ok) s.right++; else s.wrong++; }
      else s.wrong++;
      s.answers[H.qi] = x || null;
    });
    const rank = ranking();
    H.students.forEach(s => { const x = a[s.pid]; send(s, { t: 'reveal', qi: H.qi, ok: !!(x && x.ok), none: !x, pts: x ? x.pts : 0, score: s.score, rank: rank.indexOf(s) + 1, of: rank.length, answer: plain(q.answer), explain: q.explain || '' }); });
    H.phase = 'reveal'; Sound.good(); redraw();
  }
  const ranking = () => [...H.students.values()].sort((x, y) => y.score - x.score || y.right - x.right);
  function sendEnd(s) {
    const rank = ranking();
    send(s, { t: 'end', score: s.score, right: s.right, wrong: s.wrong, rank: rank.indexOf(s) + 1, of: rank.length, prog: s.prog ? { r: s.prog.r, w: s.prog.w } : null });
  }
  function finish() {
    clearInterval(tick);
    H.phase = 'end'; H.students.forEach(sendEnd);
    const L = H.lesson, list = ranking().map(s => ({ name: s.name, score: s.score, right: s.right, wrong: s.wrong, pr: s.prog ? s.prog.r : 0, pw: s.prog ? s.prog.w : 0 }));
    const rep = { when: Date.now(), name: L.name, group: L.group, topics: L.topics, list, hard: Object.values(H.hard).sort((x, y) => y.n - x.n).slice(0, 8).map(h => ({ q: h.q, n: h.n, who: [...h.who] })) };
    const all = LS.get('slimzy-klas-lessen', []); all.unshift(rep); LS.set('slimzy-klas-lessen', all.slice(0, 20));
    confetti && confetti.win && confetti.win(); redraw();
  }

  /* ---------- schermen van de leerkracht ---------- */

  /* ---------- eigen kalender (niet die van de telefoon) ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromIso = v => { const [y, mo, d] = v.split('-').map(Number); return new Date(y, mo - 1, d); };
  const dueLabel = v => { const d = fromIso(v), t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.round((d - t) / 864e5);
    return `${d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}<small>${n === 0 ? 'vandaag' : n === 1 ? 'morgen' : `over ${n} dagen`}</small>`; };
  function pickDate(cur, min, onPick) {
    const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    let sel = cur, view = fromIso(cur); view.setDate(1);
    const minD = fromIso(min), maxD = new Date(minD); maxD.setDate(maxD.getDate() + 120);
    const box = document.createElement('div'); box.className = 'kl-modal kl-calm';
    const plus = n => { const d = new Date(minD); d.setDate(d.getDate() + n); return iso(d); };
    const quick = [['Morgen', plus(1)], ['Over 3 dagen', plus(3)], ['Over 1 week', plus(7)], ['Over 2 weken', plus(14)]];
    const draw = () => {
      const y = view.getFullYear(), mo = view.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
      const prevOk = new Date(y, mo, 0) >= minD, nextOk = new Date(y, mo + 1, 1) <= maxD;
      const cells = [];
      for (let k = 0; k < first; k++) cells.push('<span></span>');
      for (let d = 1; d <= days; d++) {
        const v = iso(new Date(y, mo, d)), dt = new Date(y, mo, d), off = dt < minD || dt > maxD, wk = (first + d - 1) % 7 >= 5;
        cells.push(`<button class="kl-cd ${v === sel ? 'on' : ''} ${v === min ? 'kl-cd-nu' : ''} ${wk ? 'wk' : ''}" data-v="${v}" ${off ? 'disabled' : ''}>${d}</button>`);
      }
      box.innerHTML = `<div class="kl-modal-in panel kl-cal pop-in"><div class="kl-cal-top"><span class="kl-cal-ic">${Ico.kalender}</span><h3>Inleveren voor</h3><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button></div>
        <div class="kl-cal-quick">${quick.map(([l, v]) => `<button class="chipbtn ${v === sel ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
        <div class="kl-cal-nav"><button class="round-btn" id="kcprev" aria-label="Vorige maand" ${prevOk ? '' : 'disabled'}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <b>${MAANDEN[mo]} ${y}</b>
          <button class="round-btn" id="kcnext" aria-label="Volgende maand" ${nextOk ? '' : 'disabled'}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
        <div class="kl-cal-wd">${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(w => `<span>${w}</span>`).join('')}</div>
        <div class="kl-cal-grid">${cells.join('')}</div>
        <p class="kl-cal-sel">${dueLabel(sel)}</p>
        <button class="btn play big block" id="kcok">Kies deze dag</button></div>`;
      $('.kl-x', box).onclick = () => box.remove();
      $('#kcprev', box).onclick = () => { view = new Date(y, mo - 1, 1); Sound.click(); draw(); };
      $('#kcnext', box).onclick = () => { view = new Date(y, mo + 1, 1); Sound.click(); draw(); };
      $$('.kl-cd, .kl-cal-quick button', box).forEach(b => b.onclick = () => { if (b.disabled) return; sel = b.dataset.v; const d = fromIso(sel); view = new Date(d.getFullYear(), d.getMonth(), 1); Sound.click(); draw(); });
      $('#kcok', box).onclick = () => { box.remove(); Sound.good(); onPick(sel); };
    };
    box.onclick = e => { if (e.target === box) box.remove(); };
    draw(); document.body.appendChild(box);
  }
  /* leerling op het juf-scherm: venster met meedoen of huiswerk */
  function stuModal() {
    const box = document.createElement('div'); box.className = 'kl-modal kl-stum';
    box.innerHTML = `<div class="kl-modal-in panel pop-in"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button>
      <span class="kl-stum-owl">${Art.owl('happy', 90)}</span><h2>Ben je leerling?</h2><p class="muted">Doe mee met de les van je juf of meester, of maak je huiswerk.</p>
      <div class="kl-stum-b"><a class="kl-stum-c play" href="#/klas/mee"><i>${Ico.bord}</i><b>Doe mee in de klas</b><small>Typ de code of scan de QR-code</small></a>
      <a class="kl-stum-c" href="#/klas/hw"><i>${Ico.huiswerk}</i><b>Huiswerk maken</b><small>Met de code van je juf of meester</small></a></div>${scanBtn('mee')}</div>`;
    document.body.appendChild(box);
    const close = () => box.remove();
    $('.kl-x', box).onclick = close; box.onclick = e => { if (e.target === box || e.target.closest('a')) close(); };
    $('[data-scan]', box).onclick = () => { Sound.click(); close(); scanModal('mee'); };
  }
  /* ---------- leerling: code scannen met de camera (of een foto) ---------- */
  /* leest een QR-code van het bord of het huiswerkbriefje; gebruikt BarcodeDetector waar dat kan, anders jsQR */
  function codeTarget(txt) {
    const t = String(txt || '').trim();
    const sm = t.match(/#\/(samen|speelhuis)\/(\d{5})/);
    if (sm) return '#/' + sm[1] + '/' + sm[2];
    const u = t.match(/#\/klas\/(mee|hw)\/([^\s?]+)/);
    if (u) return '#/klas/' + u[1] + '/' + u[2];
    const c = cleanCode(t);
    if (/^\d{5}$/.test(c)) return (kindNow === 'samen' ? '#/samen/' : kindNow === 'speelhuis' ? '#/speelhuis/' : '#/klas/mee/') + c;
    if (c && (isCustomCode(c) || hwDecode(c))) return '#/klas/hw/' + c;
    return null;
  }
  let qrDet = null;
  async function readQr(src, w, h) {
    try {
      if (qrDet === null) qrDet = ('BarcodeDetector' in window) && (await BarcodeDetector.getSupportedFormats()).includes('qr_code') ? new BarcodeDetector({ formats: ['qr_code'] }) : false;
      if (qrDet) { const r = await qrDet.detect(src); if (r[0]) return r[0].rawValue; }
    } catch (e) { qrDet = false; }
    if (typeof jsQR !== 'function') await new Promise(res => { const s = document.createElement('script'); s.src = 'js/vendor/jsqr.js'; s.onload = s.onerror = res; document.head.appendChild(s); });
    if (typeof jsQR !== 'function') return null;
    const cv = document.createElement('canvas'), sc = Math.min(1, 900 / Math.max(w, h));
    cv.width = Math.round(w * sc); cv.height = Math.round(h * sc);
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(src, 0, 0, cv.width, cv.height);
    const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'attemptBoth' });
    return r ? r.data : null;
  }
  let kindNow = '';
  function scanModal(kind) {
    kindNow = kind;
    const box = document.createElement('div'); box.className = 'kl-modal kl-scan';
    box.innerHTML = `<div class="kl-modal-in panel pop-in"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button>
      <h2>${Ico.mini('camera')}Scan de code</h2><p class="muted">Richt de camera op de QR-code van ${kind === 'hw' ? 'je huiswerk' : kind === 'samen' ? 'de speelkamer' : kind === 'speelhuis' ? 'het huis' : 'het bord'}.</p>
      <div class="kl-scan-v"><video playsinline muted autoplay></video><span class="kl-scan-f"><i></i><i></i><i></i><i></i></span><b class="kl-scan-msg" hidden></b></div>
      <label class="btn play block kl-scan-foto">${Ico.mini('camera')}Maak een foto van de code<input type="file" accept="image/*" capture="environment" hidden></label>
      <small class="kl-err" aria-live="polite"></small></div>`;
    document.body.appendChild(box);
    const vid = $('video', box), err = $('.kl-err', box), msg = $('.kl-scan-msg', box);
    let stream = null, alive = true, busy = false, tm = 0;
    const close = () => { alive = false; clearTimeout(tm); if (stream) stream.getTracks().forEach(t => t.stop()); box.remove(); };
    const found = txt => {
      const to = codeTarget(txt);
      if (!to) { err.textContent = 'Dit is geen code van Slimzy. Scan de QR-code van je juf of meester.'; Sound.bad(); return false; }
      Sound.good(); Haptic.go(30); close(); App.go(to); return true;
    };
    const noCam = t => { box.classList.add('nocam'); msg.hidden = false; msg.textContent = t; };
    const tick = async () => {
      if (!alive) return;
      if (!busy && vid.readyState >= 2 && vid.videoWidth) {
        busy = true;
        try { const t = await readQr(vid, vid.videoWidth, vid.videoHeight); if (t && alive && found(t)) return; } catch (e) { }
        busy = false;
      }
      tm = setTimeout(tick, 180);
    };
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }).then(s => {
        if (!alive) return s.getTracks().forEach(t => t.stop());
        stream = s; vid.srcObject = s; vid.play().catch(() => { }); tick();
      }, () => noCam('De camera mag hier niet aan. Maak hieronder een foto van de code.'));
    } else noCam('Live scannen lukt hier niet. Maak hieronder een foto van de code.');
    $('input', box).onchange = e => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      err.textContent = 'Even kijken...';
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = async () => {
        const t = await readQr(img, img.naturalWidth, img.naturalHeight).catch(() => null); URL.revokeObjectURL(url);
        if (!t) { err.textContent = 'Geen QR-code gevonden. Kom wat dichterbij en houd de telefoon recht.'; Sound.bad(); return; }
        found(t);
      };
      img.onerror = () => { URL.revokeObjectURL(url); err.textContent = 'Deze foto kan ik niet openen.'; };
      img.src = url;
    };
    $('.kl-x', box).onclick = close; box.onclick = e => { if (e.target === box) close(); };
    const off = () => { if (!document.body.contains(box)) return; if (!location.hash.startsWith('#/klas')) close(); };
    window.addEventListener('hashchange', off, { once: true });
  }
  const scanBtn = kind => `<button type="button" class="btn block kl-scanbtn" data-scan="${kind}">${Ico.mini('camera')}Scan de code met de camera</button>`;
  const bindScan = m => $$('[data-scan]', m).forEach(b => b.onclick = () => { Sound.click(); scanModal(b.dataset.scan); });

  /* zonder lesmodus: alleen meedoen als leerling */
  function joinOnlyView(m) {
    m.innerHTML = `<div class="kl kl-joinonly"><div class="panel kl-jo pop-in">
      <span class="kl-stum-owl">${Art.owl('happy', 110)}</span><h1>Doe mee in de klas</h1><p class="muted">Doe mee met de les van je juf of meester, of maak je huiswerk.</p>
      <div class="kl-stum-b"><a class="kl-stum-c play" href="#/klas/mee"><i>${Ico.bord}</i><b>Doe mee met de les</b><small>Typ de code of scan de QR-code</small></a>
      <a class="kl-stum-c" href="#/klas/hw"><i>${Ico.huiswerk}</i><b>Huiswerk maken</b><small>Met de code van je juf of meester</small></a></div>
      ${scanBtn('mee')}
      <p class="kl-jo-tip"><b>Ben je juf of meester?</b> Zet in het ouderportaal bij Instellingen <b>Ik geef les</b> aan. Dan kun je hier zelf lessen en huiswerk maken.</p>
      <a class="btn" href="#/parents">Naar het ouderportaal</a></div></div>`;
    bindScan(m);
  }
  function startView(m) {
    const st = LS.get('slimzy-klas-keuze', { group: 5, subs: ['rekenen'], topics: [], level: 2, count: 10, time: 30, teacher: '', name: '' });
    if (st.mode !== 'hw') st.mode = 'les';
    const dueDef = () => { const d = new Date(); d.setDate(d.getDate() + 7); return iso(d); };
    if (!st.due || st.due < iso(new Date())) st.due = dueDef();
    const subjOf = g => SUBJECTS.filter(sb => topicsFor(g, [sb.id]).length);
    const lessons = LS.get('slimzy-klas-lessen', []);
    const draw = () => {
      const ts = topicsFor(st.group, st.subs);
      st.topics = st.topics.filter(id => ts.some(t => t.id === id));
      /* eerste keer: de leerdoelen met gekozen onderwerpen staan open */
      if (!Array.isArray(st.open)) st.open = goalTree(ts).flatMap(x => x.goals).filter(gl => gl.list.some(t => st.topics.includes(t.id))).map(gl => gl.key);
      const HWM = st.mode === 'hw', tooMany = HWM && st.topics.length > HW_MAX;
      m.innerHTML = `<div class="kl kl-start ${HWM ? 'hwmode' : ''}">
        <button class="kl-stubtn" id="kstu" aria-label="Ben je leerling?"><i>${Ico.bord}</i><span>Leerling</span></button>
        <div class="kl-hero"><span class="kl-owl">${Art.owl('cheer', 96)}</span><div><h1>${HWM ? 'Huiswerk klaarzetten' : 'Lesgeven met Slimzy'}</h1>
          <p>${HWM ? 'Kies wat de leerlingen thuis oefenen. Je krijgt een code en een link. Iedereen krijgt dezelfde vragen, en de uitslagen komen vanzelf bij jou binnen.' : 'Kies wat je wilt oefenen en open de klas. De leerlingen scannen de QR-code met hun telefoon of tablet en doen meteen mee. Jij bepaalt het tempo.'}</p></div></div>
        <a class="panel kl-jufrow" href="#/docent"><span class="kl-joinrow-ic">${Ico.cijfers}</span><span class="kl-joinrow-t"><b>Docentenportaal</b><small>Maak je eigen sommen en vragen, en bekijk alle uitslagen</small></span><span class="btn">Openen</span></a>
        <div class="seg kl-mode" id="kmode"><button data-v="les" class="${HWM ? '' : 'on'}">${Ico.mini('bord')}Les in de klas</button><button data-v="hw" class="${HWM ? 'on' : ''}">${Ico.mini('huiswerk')}Huiswerk</button></div>
        <div class="panel kl-form">
          <div class="kl-row2"><label class="lbl">Jouw naam (zien de leerlingen)<input class="field" id="kteach" maxlength="30" placeholder="Bijvoorbeeld juf Anna" value="${esc(st.teacher)}"></label>
          <label class="lbl">${HWM ? 'Naam van het huiswerk' : 'Naam van de les'}<input class="field" id="kname" maxlength="40" placeholder="Bijvoorbeeld Tafels van 7" value="${esc(st.name)}"></label></div>
          <label class="lbl">Groep</label><div class="chips" id="kgroup">${[3, 4, 5, 6, 7, 8].map(g => `<button class="chipbtn ${st.group === g ? 'on' : ''}" data-g="${g}">Groep ${g}</button>`).join('')}</div>
          <label class="lbl">Vakken</label><div class="chips" id="ksubs">${subjOf(st.group).map(sb => `<button class="chipbtn kl-sub ${st.subs.includes(sb.id) ? 'on' : ''}" data-s="${sb.id}" style="--c:${sb.color}"><i>${Art.icons[sb.id]}</i>${sb.name}</button>`).join('')}</div>
          <label class="lbl">Onderwerpen <small class="muted">(kies er een of meer)</small></label>
          <div class="kl-goals" id="ktopics">${ts.length ? goalTree(ts).map(({ sb, goals }) => `<div class="kl-gsub" style="--c:${sb.color}"><h4 class="kl-gsub-h"><i>${Art.icons[sb.id] || ''}</i>${esc(sb.name)}</h4>
            ${goals.map(gl => { const n = gl.list.filter(t => st.topics.includes(t.id)).length, open = st.open.includes(gl.key);
              return `<details class="kl-goal ${n ? 'has' : ''}" data-key="${gl.key}" ${open ? 'open' : ''}><summary><span class="kl-goal-t"><b>${esc(gl.name)}</b><small>${esc(gl.desc)}</small></span><span class="kl-goal-n">${n ? `${n} van ${gl.list.length}` : gl.list.length}</span><svg class="kl-goal-c" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 9 L12 15 L18 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
                <div class="kl-goal-in">${gl.list.length > 1 ? `<button class="kl-all" data-key="${gl.key}">${n === gl.list.length ? 'Alles uit' : 'Kies alles'}</button>` : ''}<div class="kl-topics">${gl.list.map(t => `<button class="kl-tp ${st.topics.includes(t.id) ? 'on' : ''}" data-t="${t.id}"><i>${Art.topic[t.id] || ''}</i><span>${esc(t.name)}</span></button>`).join('')}</div></div></details>`; }).join('')}</div>`).join('') : '<p class="muted">Kies eerst een vak.</p>'}</div>
          <div class="kl-row3">
            <div><label class="lbl">Niveau</label><div class="seg" id="klevel">${LEVEL.map(([v, l]) => `<button data-v="${v}" class="${st.level === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
            <div><label class="lbl">${HWM ? 'Aantal vragen' : 'Aantal quizvragen'}</label><div class="seg" id="kcount">${[5, 10, 15, 20].map(v => `<button data-v="${v}" class="${st.count === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>
            ${HWM ? `<div><label class="lbl" for="kdue">Inleveren voor</label><button type="button" class="field kl-due" id="kdue"><i>${Ico.kalender}</i><span>${dueLabel(st.due)}</span></button></div>` : `<div><label class="lbl">Tijd per vraag</label><div class="seg" id="ktime">${[[0, 'Geen'], [20, '20 s'], [30, '30 s'], [60, '60 s']].map(([v, l]) => `<button data-v="${v}" class="${st.time === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`}
          </div>
          ${HWM ? `<button class="btn play big block" id="khw" ${st.topics.length && !tooMany ? '' : 'disabled'}>${Ico.huiswerk}Huiswerk klaarzetten</button>` : `<button class="btn play big block" id="kopen" ${st.topics.length ? '' : 'disabled'}>${Ico.bord}Klas openen</button>`}
          <small class="kl-err muted ${tooMany ? 'bad' : ''}" id="kerr" aria-live="polite">${tooMany ? `Kies voor huiswerk maximaal ${HW_MAX} onderwerpen.` : st.topics.length ? `${st.topics.length} onderwerp${st.topics.length > 1 ? 'en' : ''} gekozen` : 'Kies minstens één onderwerp.'}</small>
        </div>
        ${HWM ? hwPanel() : ''}
        ${HWM ? `<div class="panel kl-how"><h3>Zo werkt huiswerk</h3><ol>
          <li><b>Klaarzetten.</b> Kies de onderwerpen en de inleverdatum. Je krijgt een code, een link en een QR-code.</li>
          <li><b>Delen.</b> Zet de code in de agenda, op het bord, of stuur de link naar de ouders.</li>
          <li><b>Thuis maken.</b> Leerlingen openen de link of typen de code bij <b>Klas &gt; Huiswerk</b>. Een eigen account is niet nodig. Iedereen krijgt dezelfde vragen.</li>
          <li><b>Uitslagen.</b> Die komen vanzelf binnen op dit apparaat zodra Slimzy hier open is. Lukt dat niet, dan geeft de leerling een uitslagcode van 4 tekens die je zelf invoert.</li></ol>
          <p class="muted">Namen en uitslagen blijven op jouw apparaat.</p></div>` : `<div class="panel kl-how"><h3>Zo werkt het</h3><ol>
          <li><b>Klas openen.</b> Je krijgt een QR-code en een code van 5 cijfers. Zet die op het digibord of laat je scherm zien.</li>
          <li><b>Leerlingen doen mee.</b> Ze scannen de code met de camera of typen de code in bij Slimzy. Een eigen account is niet nodig.</li>
          <li><b>Lesgeven.</b> Kies <b>Uitleg</b> (Olli legt het onderwerp uit op elk scherm), <b>Quiz</b> (samen vraag voor vraag, met punten) of <b>Zelf oefenen</b> (ieder in eigen tempo, jij ziet live wie hulp nodig heeft).</li>
          <li><b>Afsluiten.</b> Je ziet per leerling hoe het ging en welke vragen lastig waren. Je kunt het overzicht kopiëren of afdrukken.</li></ol>
          <p class="muted">Houd dit scherm open tijdens de les: jouw apparaat is de klas. Namen en antwoorden blijven op jouw apparaat.</p></div>`}
        ${!HWM && lessons.length ? `<div class="panel kl-prev"><h3>Vorige lessen</h3><p class="muted kl-prev-tip">Tik om te bekijken, houd ingedrukt om te verwijderen</p>${lessons.slice(0, 6).map((r, k) => `<button class="kl-prev-r" data-k="${k}"><b>${esc(r.name || 'Les')}</b><span>Groep ${r.group} · ${r.list.length} leerling${r.list.length === 1 ? "" : "en"} · ${new Date(r.when).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}</span></button>`).join('')}</div>` : ''}
        ${Store.profile ? '' : `<div class="row center"><a class="btn" href="#/welkom">Terug</a></div>`}</div>`;
      const save = () => { st.teacher = $('#kteach', m).value.trim(); st.name = $('#kname', m).value.trim(); LS.set('slimzy-klas-keuze', st); };
      $$('#kgroup button', m).forEach(b => b.onclick = () => { save(); st.group = +b.dataset.g; Sound.click(); draw(); });
      $$('#ksubs button', m).forEach(b => b.onclick = () => { save(); const s = b.dataset.s; st.subs = st.subs.includes(s) ? st.subs.filter(x => x !== s) : [...st.subs, s]; Sound.click(); draw(); });
      const keepScroll = fn => { const y = Scroller.y; fn(); Scroller.to(y); };
      $$('#ktopics .kl-tp', m).forEach(b => b.onclick = () => { save(); const t = b.dataset.t; st.topics = st.topics.includes(t) ? st.topics.filter(x => x !== t) : [...st.topics, t]; Sound.click(); keepScroll(draw); });
      $$('#ktopics .kl-all', m).forEach(b => b.onclick = () => {
        save(); const gl = goalTree(ts).flatMap(x => x.goals).find(x => x.key === b.dataset.key); if (!gl) return;
        const ids = gl.list.map(t => t.id), all = ids.every(id => st.topics.includes(id));
        st.topics = all ? st.topics.filter(id => !ids.includes(id)) : [...new Set([...st.topics, ...ids])]; Sound.click(); keepScroll(draw);
      });
      /* welke submenu's open staan, onthouden */
      $$('#ktopics details', m).forEach(d => d.addEventListener('toggle', () => { const k = d.dataset.key; st.open = d.open ? [...new Set([...st.open, k])] : st.open.filter(x => x !== k); LS.set('slimzy-klas-keuze', st); }));
      $('#kstu', m).onclick = () => { Sound.click(); stuModal(); };
      $$('#kmode button', m).forEach(b => b.onclick = () => { save(); st.mode = b.dataset.v; LS.set('slimzy-klas-keuze', st); Sound.click(); draw(); });
      const due = $('#kdue', m); if (due) due.onclick = () => { save(); Sound.click(); pickDate(st.due, iso(new Date()), v => { st.due = v; LS.set('slimzy-klas-keuze', st); keepScroll(draw); }); };
      const khw = $('#khw', m); if (khw) khw.onclick = () => {
        save(); if (!st.topics.length || st.topics.length > HW_MAX) return;
        const [y, mo, d] = st.due.split('-').map(Number), hw = hwCreate(st, dayOf(new Date(y, mo - 1, d)));
        Sound.good(); hwListen(); hwRegister(hw.code).then(ok => ok && hwRedraw()); App.go('#/klas/huiswerk/' + hw.code);
      };
      [['#klevel', 'level'], ['#kcount', 'count'], ['#ktime', 'time']].forEach(([sel, k]) => $$(sel + ' button', m).forEach(b => b.onclick = () => { save(); st[k] = +b.dataset.v; Sound.click(); draw(); }));
      $$('.kl-prev-r', m).forEach(b => {
        /* tikken = overzicht bekijken; ingedrukt houden (of rechtsklik) = verwijderen */
        let t = null, long = false;
        const stop = () => { clearTimeout(t); t = null; b.classList.remove('pressing'); };
        b.addEventListener('pointerdown', e => { if (e.button > 0) return; long = false; b.classList.add('pressing'); t = setTimeout(() => { stop(); long = true; if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) { } askDelete(lessons[+b.dataset.k]); }, 600); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
        b.addEventListener('contextmenu', e => { e.preventDefault(); if (!long) { stop(); long = true; askDelete(lessons[+b.dataset.k]); } });
        b.onclick = () => { if (long) { long = false; return; } showReport(lessons[+b.dataset.k]); };
      });
      const askDelete = r => {
        const box = document.createElement('div'); box.className = 'kl-modal';
        box.innerHTML = `<div class="kl-modal-in panel kl-del"><h3>Les verwijderen?</h3><p><b>${esc(r.name || 'Les')}</b><br><span class="muted">Groep ${r.group} · ${r.list.length} leerling${r.list.length === 1 ? "" : "en"} · ${new Date(r.when).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}</span></p><p class="muted">Het overzicht van deze les is daarna weg.</p><div class="row center"><button class="btn" id="kdelno">Annuleren</button><button class="btn kl-delbtn" id="kdelyes">Verwijderen</button></div></div>`;
        document.body.appendChild(box);
        const close = () => box.remove();
        box.onclick = e => { if (e.target === box) close(); };
        $('#kdelno', box).onclick = () => { Sound.click(); close(); };
        $('#kdelyes', box).onclick = () => {
          LS.set('slimzy-klas-lessen', LS.get('slimzy-klas-lessen', []).filter(x => !(x.when === r.when && x.name === r.name)));
          close(); toast('Les verwijderd'); App.route();
        };
      };
      if ($('#kopen', m)) $('#kopen', m).onclick = () => {
        save(); const btn = $('#kopen', m); btn.disabled = true; $('#kerr', m).textContent = 'De klas wordt geopend...';
        const lesson = { teacher: st.teacher, name: st.name || st.topics.map(id => TOPIC[id].name).slice(0, 2).join(' en '), group: st.group, topics: st.topics.slice(), level: st.level, count: st.count, time: st.time };
        openRoom(lesson, (h, err) => {
          if (h) { Sound.good(); return App.go('#/klas/les'); }
          btn.disabled = false;
          $('#kerr', m).innerHTML = `<span class="bad">${err === 'browser-incompatible' ? 'Deze browser kan geen klas openen. Probeer Safari of Chrome.'
            : `Er is geen verbinding met de klasdienst. Controleer het internet${/claude/.test(location.hostname) && cfg.publicUrl ? `, of open Slimzy via <a href="${esc(cfg.publicUrl)}#/klas" target="_blank" rel="noopener">de website</a>` : ''} en probeer het opnieuw.`}</span>`;
        });
      };
    };
    draw();
  }
  function showReport(r) {
    const box = document.createElement('div'); box.className = 'kl-modal';
    box.innerHTML = `<div class="kl-modal-in panel"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button><h2>${esc(r.name || 'Les')}</h2><p class="muted">Groep ${r.group} · ${new Date(r.when).toLocaleString('nl-NL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>${reportTable(r.list)}${hardList(r.hard)}
      <div class="row center"><button class="btn" id="kcopy">Kopieer overzicht</button><button class="btn" id="kprint">Afdrukken</button></div></div>`;
    document.body.appendChild(box);
    $('.kl-x', box).onclick = () => box.remove(); box.onclick = e => { if (e.target === box) box.remove(); };
    $('#kcopy', box).onclick = () => copyReport(r.list); $('#kprint', box).onclick = () => { document.body.classList.add('kl-printing'); print(); setTimeout(() => document.body.classList.remove('kl-printing'), 500); };
  }
  const reportTable = list => `<div class="kl-table-w"><table class="kl-table"><thead><tr><th>#</th><th>Naam</th><th>Quizpunten</th><th>Quiz goed</th><th>Quiz fout</th><th>Zelf oefenen</th></tr></thead><tbody>
    ${list.map((s, k) => `<tr><td>${k + 1}</td><td>${esc(s.name)}</td><td>${s.score}</td><td>${s.right}</td><td>${s.wrong}</td><td>${s.pr + s.pw ? `${s.pr} van ${s.pr + s.pw} goed (${fmtPct(s.pr, s.pr + s.pw)})` : '-'}</td></tr>`).join('') || '<tr><td colspan="6">Geen leerlingen</td></tr>'}</tbody></table></div>`;
  const hardList = hard => hard && hard.length ? `<h3>Lastige vragen bij zelf oefenen</h3><ul class="kl-hard">${hard.map(h => `<li><b>${esc(h.q)}</b><span>${h.n} keer fout${h.who && h.who.length ? ' · ' + esc(h.who.slice(0, 5).join(', ')) : ''}</span></li>`).join('')}</ul>` : '';
  function copyReport(list) {
    const txt = ['Naam\tQuizpunten\tQuiz goed\tQuiz fout\tZelf oefenen goed\tZelf oefenen fout', ...list.map(s => [s.name, s.score, s.right, s.wrong, s.pr, s.pw].join('\t'))].join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Gekopieerd. Plak het in een spreadsheet of mail.'), () => toast('Kopiëren lukte niet op dit apparaat.'));
  }

  function hostView(m) {
    m.innerHTML = `<div class="kl kl-host"><div class="kl-top" id="kl-top"></div><div id="kl-body"></div></div>`;
    drawHost();
  }
  function drawHost() {
    const m = $('#main'); if (!H || !m || !$('#kl-body', m)) return;
    const L = H.lesson, on = hostOnline(), all = [...H.students.values()], hands = all.filter(s => s.hand);
    $('#kl-top', m).innerHTML = `<div class="kl-top-l"><b>${esc(L.name)}</b><small>Groep ${L.group}${L.teacher ? ' · ' + esc(L.teacher) : ''}</small></div>
      <button class="kl-code" id="kqr" aria-label="QR-code tonen"><small>Code</small><b>${H.code}</b></button>
      <span class="kl-count"><b>${on.length}</b><small>${on.length === 1 ? 'leerling' : 'leerlingen'}</small></span>
      ${hands.length ? `<span class="kl-hands"><i>${Ico.hand}</i>${hands.length}</span>` : ''}
      <div class="kl-top-r"><button class="btn small ${H.paused ? 'on' : ''}" id="kpause">${Ico.mini('pauze')}${H.paused ? 'Verder' : 'Pauze'}</button><button class="btn small" id="kmsg">${Ico.mini('bericht')}Bericht</button><button class="btn small danger" id="kstop">${H.phase === 'end' ? 'Sluiten' : 'Stoppen'}</button></div>`;
    $('#kqr', m).onclick = showQR;
    $('#kpause', m).onclick = () => { H.paused = !H.paused; broadcast({ t: 'pause', on: H.paused }); Sound.click(); redraw(); };
    $('#kmsg', m).onclick = sendMsg;
    $('#kstop', m).onclick = async () => {
      if (H.phase === 'end') { closeRoom(); return App.go('#/klas'); }
      if (!(await ask('Wil je de les afronden? Je ziet daarna het overzicht.', 'Afronden', 'Nog niet'))) return;
      finish();
    };
    const body = $('#kl-body', m);
    const B = (id, cls, html) => `<button class="btn ${cls}" id="${id}">${html}</button>`;
    const studentsGrid = (extra = () => '') => `<div class="kl-kids">${all.map(s => `<div class="kl-kid ${s.online ? '' : 'off'} ${s.hand ? 'hand' : ''}" data-pid="${esc(s.pid)}">${s.hand ? `<button class="kl-hand" data-pid="${esc(s.pid)}" aria-label="Hand omlaag">${Ico.hand}</button>` : ''}<span class="kl-kid-h">${head(s.look, 48)}</span><b>${esc(s.name)}</b>${extra(s)}</div>`).join('')}</div>`;
    const bindKids = () => { $$('.kl-hand', body).forEach(b => b.onclick = e => { e.stopPropagation(); const s = H.students.get(b.dataset.pid); if (s) { s.hand = false; send(s, { t: 'hand', on: false }); redraw(); } }); };

    if (H.phase === 'lobby' || H.phase === 'uitleg') {
      const ts = L.topics.map(id => TOPIC[id]).filter(Boolean);
      body.innerHTML = `<div class="kl-lobby">
        <div class="kl-join panel"><div class="kl-qr">${qrSvg(joinUrl(H.code))}</div>
          <div class="kl-join-t"><h2>Doe mee!</h2><p>Scan de QR-code met de camera,<br>of open Slimzy en tik op <b>Meedoen met de klas</b>.</p><div class="kl-bigcode">${H.code.split('').map(c => `<span>${c}</span>`).join('')}</div><small class="muted kl-url">${esc(joinUrl(H.code))}</small></div></div>
        <div class="panel kl-room"><h3>In de klas (${on.length})</h3>${all.length ? studentsGrid() : `<p class="muted kl-empty">Nog niemand. Zodra een leerling meedoet, verschijnt die hier.</p>`}</div>
        <div class="panel kl-actions"><h3>Wat gaan we doen?</h3>
          ${H.phase === 'uitleg' ? `<p class="kl-now">Olli legt nu <b>${esc((TOPIC[H.uitleg.tid] || {}).name || '')}</b> uit op alle schermen.</p>${B('kuitstop', '', 'Uitleg sluiten')}` : ''}
          <div class="kl-acts">
            ${ts.length ? `<div class="kl-act"><i>${Ico.lezen}</i><b>Uitleg</b><p>Olli legt een onderwerp uit op elk scherm, met een tip erbij.</p><div class="chips">${ts.map(t => `<button class="chipbtn kl-uit" data-t="${t.id}">${esc(t.name)}</button>`).join('')}</div></div>` : ''}
            <div class="kl-act"><i>${Ico.trofee}</i><b>Quiz</b><p>${L.count} vragen, samen vraag voor vraag${L.time ? `, ${L.time} seconden per vraag` : ''}. Snel en goed = meer punten.</p>${B('kquiz', 'play', 'Start de quiz')}</div>
            <div class="kl-act"><i>${Ico.raket}</i><b>Zelf oefenen</b><p>Iedereen oefent in eigen tempo. Jij ziet live wie het lastig vindt.</p>${L.custom ? `<p class="muted">${L.custom.length} eigen opgaven</p>` : ''}<div class="seg" id="kselfn" ${L.custom ? 'hidden' : ''}>${[10, 15, 20].map(v => `<button data-v="${v}" class="${v === 10 ? 'on' : ''}">${v} vragen</button>`).join('')}</div>${B('kself', 'primary', 'Start zelf oefenen')}</div>
          </div></div></div>`;
      bindKids();
      $$('.kl-uit', body).forEach(b => b.onclick = () => { const h = hulpFor(b.dataset.t) || [`We oefenen <b>${esc(TOPIC[b.dataset.t].name)}</b>.`, '']; H.uitleg = { tid: b.dataset.t, name: TOPIC[b.dataset.t].name, text: h[0], tip: h[1] || '' }; H.phase = 'uitleg'; broadcast({ t: 'uitleg', ...H.uitleg }); Sound.click(); redraw(); });
      const us = $('#kuitstop', body); if (us) us.onclick = () => { H.phase = 'lobby'; H.uitleg = null; broadcast({ t: 'wait' }); redraw(); };
      let selfN = 10; $$('#kselfn button', body).forEach(b => b.onclick = () => { selfN = +b.dataset.v; $$('#kselfn button', body).forEach(x => x.classList.toggle('on', x === b)); });
      $('#kquiz', body).onclick = () => { if (!on.length && !confirmEmpty()) return; makeQuiz(); askQ(0); };
      $('#kself', body).onclick = () => {
        if (!on.length && !confirmEmpty()) return;
        H.self = L.custom ? { topics: [], list: customQs(L.custom, { shuffle: !!L.mix }), count: L.custom.length, level: L.level, start: Date.now() } : { topics: L.topics, count: selfN, level: L.level, start: Date.now() }; H.hard = {};
        H.students.forEach(s => s.prog = { n: 0, r: 0, w: 0, row: 0, done: false, last: [] });
        H.phase = 'self'; broadcast({ t: 'self', ...H.self, group: L.group }); Sound.good(); redraw();
      };
      return;
    }
    if (H.phase === 'q' || H.phase === 'reveal') {
      const q = H.qs[H.qi], a = H.ans[H.qi] || {}, n = Object.keys(a).length, rv = H.phase === 'reveal';
      const left = L.time ? Math.max(0, L.time - Math.floor((Date.now() - H.qStart) / 1000)) : 0;
      let opts = '';
      if (q.type === 'mc') {
        const cnt = q.options.map(o => Object.values(a).filter(x => x.v === o).length), mx = Math.max(1, ...cnt);
        opts = `<div class="kl-opts">${q.options.map((o, k) => `<div class="kl-opt ${rv ? (o === q.answer ? 'ok' : 'dim') : ''}" style="--oc:${ANS_COL[k % 4]}"><span class="k">${'ABCD'[k]}</span><span class="ot">${renderOpt(o)}</span>${rv ? `<span class="kl-bar"><i style="width:${cnt[k] / mx * 100}%"></i></span><b class="kl-n">${cnt[k]}</b>` : ''}</div>`).join('')}</div>`;
      } else {
        const groups = {}; Object.values(a).forEach(x => { const k = x.v.trim().toLowerCase(); (groups[k] || (groups[k] = { v: x.v, ok: x.ok, n: 0 })).n++; });
        opts = rv ? `<div class="kl-given"><p>Het goede antwoord: <b class="ans">${renderOpt(plain(q.answer))}</b></p><div class="chips">${Object.values(groups).sort((x, y) => y.n - x.n).slice(0, 10).map(g => `<span class="kl-gv ${g.ok ? 'ok' : 'nok'}">${esc(g.v)} <small>(${g.n} ${g.n === 1 ? 'leerling' : 'leerlingen'})</small></span>`).join('')}</div></div>` : `<p class="muted center">De leerlingen typen het antwoord op hun eigen scherm.</p>`;
      }
      const goodN = Object.values(a).filter(x => x.ok).length;
      body.innerHTML = `<div class="kl-quiz">
        <div class="kl-qhead"><span class="kl-qnum">Vraag ${H.qi + 1} van ${H.qs.length}</span>${L.time && !rv ? `<span class="kl-timer"><b id="kl-left">${left}</b><small>sec</small></span>` : ''}<span class="kl-answered"><b>${n}</b> van ${on.length} geantwoord</span></div>
        <div class="panel kl-board"><div class="kl-q">${q.q}${q.speak || q.say ? `<button class="speak" id="kspk" aria-label="Voorlezen">${Art.icons.speaker}</button>` : ''}</div>${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}${opts}
          ${rv ? `<div class="kl-rvsum"><b>${goodN} van ${n || 0}</b> goed${q.explain ? `<p class="kl-expl">${q.explain}</p>` : ''}</div>` : ''}</div>
        <div class="row center kl-qbtns">${rv ? (H.qi + 1 < H.qs.length ? B('kshow', '', 'Tussenstand') + B('knext', 'play', 'Volgende vraag') : B('kpod', 'play', 'Bekijk de uitslag')) : B('krev', 'primary', 'Antwoord tonen')}</div>
        ${studentsGrid(s => `<span class="kl-st ${a[s.pid] ? (rv ? (a[s.pid].ok ? 'ok' : 'nok') : 'in') : ''}">${a[s.pid] ? (rv ? (a[s.pid].ok ? '+' + a[s.pid].pts : 'fout') : 'klaar') : rv ? '-' : '...'}</span>`)}</div>`;
      bindKids();
      const sp = $('#kspk', body); if (sp) sp.onclick = () => Speech.speak(q.say || q.speak || plain(q.q), q.lang || 'nl-NL', .9, sp);
      const rb = $('#krev', body); if (rb) rb.onclick = reveal;
      const nb = $('#knext', body); if (nb) nb.onclick = () => askQ(H.qi + 1);
      const sb = $('#kshow', body); if (sb) sb.onclick = () => { H.phase = 'rank'; redraw(); };
      const pb = $('#kpod', body); if (pb) pb.onclick = () => { H.phase = 'podium'; broadcast({ t: 'podium', top: ranking().slice(0, 3).map(s => ({ name: s.name, score: s.score })) }); Sound.good(); if (window.confetti && confetti.win) confetti.win(); redraw(); };
      return;
    }
    if (H.phase === 'rank' || H.phase === 'podium') {
      const rank = ranking(), mx = Math.max(1, ...rank.map(s => s.score)), pod = H.phase === 'podium';
      body.innerHTML = `<div class="kl-rank"><h2>${pod ? 'De uitslag' : 'Tussenstand'}</h2>
        ${pod ? `<div class="kl-podium">${[1, 0, 2].map(k => rank[k] ? `<div class="kl-pod p${k + 1}"><span>${head(rank[k].look, 64)}</span><b>${esc(rank[k].name)}</b><small>${rank[k].score} punten</small><div class="kl-step">${k + 1}</div></div>` : '').join('')}</div>` : ''}
        <ol class="kl-rlist">${rank.slice(pod ? 3 : 0, pod ? 30 : 8).map(s => `<li><span>${head(s.look, 34)}</span><b>${esc(s.name)}</b><span class="kl-rbar"><i style="width:${s.score / mx * 100}%"></i></span><em>${s.score}</em></li>`).join('')}</ol>
        <div class="row center">${pod ? B('kback', '', 'Terug naar de klas') + B('kend', 'play', 'Les afronden') : B('knext', 'play', 'Volgende vraag')}</div></div>`;
      const nb = $('#knext', body); if (nb) nb.onclick = () => askQ(H.qi + 1);
      const bb = $('#kback', body); if (bb) bb.onclick = () => { H.phase = 'lobby'; broadcast({ t: 'wait' }); redraw(); };
      const eb = $('#kend', body); if (eb) eb.onclick = finish;
      return;
    }
    if (H.phase === 'self') {
      const S0 = H.self, total = S0.count, done = all.filter(s => s.prog && s.prog.done).length;
      const help = all.filter(s => s.prog && (s.prog.row >= 2 || (s.prog.n >= 4 && s.prog.r / s.prog.n < .6)));
      const hard = Object.values(H.hard).sort((x, y) => y.n - x.n).slice(0, 5);
      body.innerHTML = `<div class="kl-self">
        <div class="kl-qhead"><span class="kl-qnum">Zelf oefenen · ${total} vragen</span><span class="kl-answered"><b>${done}</b> van ${on.length} klaar</span></div>
        ${help.length ? `<div class="panel kl-help"><b>Kan hulp gebruiken:</b> ${help.map(s => `<span class="kl-chip">${esc(s.name)}</span>`).join('')}</div>` : ''}
        ${studentsGrid(s => { const pr = s.prog || { n: 0, r: 0, w: 0, last: [] }; return `<span class="kl-prog"><i style="width:${Math.min(100, pr.n / total * 100)}%"></i></span><small class="kl-pct ${pr.n && pr.r / pr.n < .6 ? 'bad' : ''}">${pr.done ? 'Klaar · ' : ''}${pr.r}/${pr.n} goed</small><span class="kl-last">${pr.last.map(x => `<i class="${x ? 'ok' : 'nok'}"></i>`).join('')}</span>`; })}
        ${hard.length ? `<div class="panel kl-hardp"><h3>Vaak fout</h3><ul class="kl-hard">${hard.map(h => `<li><b>${esc(h.q)}</b><span>${h.n} keer fout · ${esc([...h.who].slice(0, 4).join(', '))}</span></li>`).join('')}</ul></div>` : ''}
        <div class="row center">${B('kselfstop', 'primary', 'Stop met oefenen')}</div></div>`;
      bindKids();
      $('#kselfstop', body).onclick = () => { H.phase = 'lobby'; broadcast({ t: 'selfstop' }); redraw(); };
      return;
    }
    if (H.phase === 'end') {
      const list = ranking().map(s => ({ name: s.name, score: s.score, right: s.right, wrong: s.wrong, pr: s.prog ? s.prog.r : 0, pw: s.prog ? s.prog.w : 0 }));
      const hard = Object.values(H.hard).sort((x, y) => y.n - x.n).slice(0, 8).map(h => ({ q: h.q, n: h.n, who: [...h.who] }));
      body.innerHTML = `<div class="kl-end panel"><span class="kl-owl">${Art.owl('cheer', 90)}</span><h2>Les afgerond</h2><p class="muted">${list.length} leerlingen deden mee. Dit overzicht staat ook bij <b>Vorige lessen</b>.</p>
        ${reportTable(list)}${hardList(hard)}
        <div class="row center"><button class="btn" id="kcopy">Kopieer overzicht</button><button class="btn" id="kprint">Afdrukken</button><button class="btn play" id="kclose">Klaar</button></div></div>`;
      $('#kcopy', body).onclick = () => copyReport(list);
      $('#kprint', body).onclick = () => { document.body.classList.add('kl-printing'); print(); setTimeout(() => document.body.classList.remove('kl-printing'), 500); };
      $('#kclose', body).onclick = () => { closeRoom(); App.go('#/klas'); };
    }
  }
  const confirmEmpty = () => { toast('Er doet nog niemand mee. Laat eerst de QR-code scannen.'); return false; };
  function showQR() {
    if (!H) return;
    const box = document.createElement('div'); box.className = 'kl-modal kl-qrbig';
    box.innerHTML = `<div class="kl-modal-in panel"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button><div class="kl-qr">${qrSvg(joinUrl(H.code))}</div><div class="kl-bigcode">${H.code.split('').map(c => `<span>${c}</span>`).join('')}</div><p class="muted">Scan met de camera of typ de code in bij Slimzy</p></div>`;
    document.body.appendChild(box); $('.kl-x', box).onclick = () => box.remove(); box.onclick = e => { if (e.target === box) box.remove(); };
  }
  function sendMsg() {
    const box = document.createElement('div'); box.className = 'kl-modal';
    const quick = ['Goed bezig allemaal!', 'Nog 2 minuten', 'Lees de vraag goed', 'Kijk even naar het bord', 'Rustig aan, niet gokken'];
    box.innerHTML = `<form class="kl-modal-in panel"><button type="button" class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button><h3>Bericht aan de klas</h3><div class="chips">${quick.map(q => `<button type="button" class="chipbtn kl-q1">${q}</button>`).join('')}</div><input class="field" id="kmsgt" maxlength="80" placeholder="Of typ zelf een bericht"><button class="btn play block">Versturen</button></form>`;
    document.body.appendChild(box);
    const f = $('form', box), inp = $('#kmsgt', box), go = txt => { if (!txt.trim()) return; broadcast({ t: 'msg', text: txt.trim().slice(0, 80) }); toast('Verstuurd'); box.remove(); };
    $('.kl-x', box).onclick = () => box.remove();
    $$('.kl-q1', box).forEach(b => b.onclick = () => go(b.textContent));
    f.onsubmit = e => { e.preventDefault(); go(inp.value); };
  }

  /* =====================================================================
     LEERLING
     ===================================================================== */
  let S = null;
  const myPid = () => { let id = ''; try { id = sessionStorage.getItem('slimzy-klas-pid'); if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('slimzy-klas-pid', id); } } catch (e) { id = 'p' + Math.random().toString(36).slice(2, 10); } return id; };
  function studentLeave() {
    if (!S) return;
    clearTimeout(S.retryT); clearInterval(S.tickT); S.gone = true;
    try { S.conn && S.conn.close(); } catch (e) { } try { S.peer && S.peer.destroy(); } catch (e) { }
    S = null;
  }
  function studentView(m, code) {
    const p = Store.profile;
    const saved = LS.get('slimzy-klas-ik', {});
    if (S && S.code === code && S.joined) { S.m = m; drawS(); App.cleanup = () => { }; return; }
    studentLeave();
    const look = p ? p.look : saved.look || { ...Art.defaultLook(), shirt: pick(SHIRTS) };
    m.innerHTML = `<div class="kl kl-joinf"><div class="panel kl-jbox pop-in"><span class="kl-owl">${Art.owl('happy', 96)}</span><h1>Meedoen met de klas</h1>
      <form id="kjf" autocomplete="off">
        <label class="lbl">Code van de klas<input class="field kl-codein" id="kjc" inputmode="numeric" maxlength="5" placeholder="5 cijfers" value="${esc(/^\d{5}$/.test(code || '') ? code : '')}"></label>${/^\d{5}$/.test(code || '') ? '' : scanBtn('mee')}
        <label class="lbl">Jouw naam<input class="field" id="kjn" maxlength="20" placeholder="Je voornaam" value="${esc(p ? p.name : saved.name || '')}"></label>
        <div class="kl-jlook"><span>${Art.kid(look, 110)}</span><small class="muted">${p ? 'Zo zien de anderen jou.' : 'Tik om een andere kleur te kiezen.'}</small></div>
        <button class="btn play big block" id="kjgo">Meedoen</button><small class="kl-err" id="kjerr" aria-live="polite"></small></form>
      <p class="kl-small kl-hwlink"><a href="#/klas/hw">${Ico.mini('huiswerk')}Heb je een huiswerkcode? Tik hier.</a></p>
      <p class="muted kl-small">Je doet mee als gast. Je naam en antwoorden gaan alleen naar het apparaat van je juf of meester.</p></div></div>`;
    bindScan(m);
    if (!p) $('.kl-jlook span', m).onclick = () => { look.shirt = SHIRTS[(SHIRTS.indexOf(look.shirt) + 1) % SHIRTS.length]; $('.kl-jlook span', m).innerHTML = Art.kid(look, 110); Sound.click(); };
    if ($('#kjc', m).value && !$('#kjn', m).value) setTimeout(() => $('#kjn', m).focus(), 300);
    $('#kjf', m).onsubmit = e => {
      e.preventDefault();
      const c = $('#kjc', m).value.trim(), n = $('#kjn', m).value.trim(), err = $('#kjerr', m);
      if (!/^\d{5}$/.test(c)) { err.textContent = 'De code heeft 5 cijfers.'; return; }
      if (!n) { err.textContent = 'Vul je naam in.'; return; }
      if (!p) LS.set('slimzy-klas-ik', { name: n, look });
      if (location.hash !== '#/klas/mee/' + c) history.replaceState(null, '', '#/klas/mee/' + c);
      S = { code: c, name: n, look, pid: myPid(), m, phase: 'connect', score: 0, earned: 0, tries: 0 };
      drawS(); connect();
    };
    if (code && (p ? p.name : saved.name) && /^\d{5}$/.test(code)) $('#kjf', m).requestSubmit ? $('#kjf', m).requestSubmit() : $('#kjgo', m).click();
    App.cleanup = () => { };
  }
  function connect() {
    if (!S || S.gone) return;
    const me = S;
    const fail = msg => { if (S !== me) return; S.phase = 'error'; S.err = msg; drawS(); };
    if (!S.peer || S.peer.destroyed) {
      S.peer = new Peer(undefined, peerOpts());
      S.peer.on('error', e => {
        if (S !== me) return;
        if (e.type === 'peer-unavailable') return S.joined ? retry() : fail('Deze klas is niet gevonden. Klopt de code? Vraag het aan je juf of meester.');
        if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) return S.joined ? retry() : fail('Er is geen verbinding. Controleer het internet en probeer het opnieuw.');
        if (e.type === 'browser-incompatible') return fail('Deze browser kan niet meedoen. Probeer Safari of Chrome.');
      });
      S.peer.on('open', () => link());
      S.openT = setTimeout(() => { if (S === me && S.phase === 'connect' && !S.joined) fail('Het verbinden duurt te lang. Controleer het internet en probeer het opnieuw.'); }, 15000);
    } else link();
  }
  function link() {
    if (!S || S.gone) return;
    const me = S, conn = S.peer.connect(PREFIX + S.code, { reliable: true, serialization: 'json' });
    S.conn = conn;
    conn.on('open', () => { if (S !== me) return; S.tries = 0; conn.send({ t: 'hello', pid: S.pid, name: S.name, look: S.look }); });
    conn.on('data', d => onTeacher(d));
    conn.on('close', () => { if (S === me && !S.gone && S.phase !== 'end') retry(); });
    conn.on('error', () => { });
  }
  function retry() {
    if (!S || S.gone) return;
    S.offline = true; drawStatus();
    clearTimeout(S.retryT);
    S.tries++;
    if (S.tries > 20) { S.phase = 'error'; S.err = 'De verbinding met de klas is verbroken.'; return drawS(); }
    S.retryT = setTimeout(() => { if (!S || S.gone) return; if (S.peer && S.peer.disconnected && !S.peer.destroyed) try { S.peer.reconnect(); } catch (e) { } link(); }, 2500);
  }
  function onTeacher(d) {
    if (!S || !d) return;
    clearTimeout(S.openT); S.offline = false;
    const p = Store.profile;
    switch (d.t) {
      case 'welcome': S.joined = true; S.lesson = d.name; S.teacher = d.teacher; if (typeof d.score === 'number') S.score = d.score; if (S.phase === 'connect' || S.phase === 'error') { S.phase = 'wait'; Sound.good(); } drawS(); break;
      case 'wait': S.phase = 'wait'; drawS(); break;
      case 'pause': S.paused = d.on; drawS(); break;
      case 'msg': toast(`<b>${esc(S.teacher || 'Juf of meester')}:</b> ${esc(d.text)}`, 5000); Sound.click(); Haptic.go(30); break;
      case 'uitleg': S.phase = 'uitleg'; S.uitleg = d; drawS(); break;
      case 'hand': S.hand = d.on; drawS(); break;
      case 'q': S.phase = d.done ? 'sent' : 'q'; S.q = d.q; S.qi = d.qi; S.qn = d.n; S.time = d.time; S.left = d.left; S.qStart = Date.now(); drawS(); break;
      case 'got': S.phase = 'sent'; drawS(); break;
      case 'reveal': S.phase = 'reveal'; S.rv = d; S.score = d.score; if (d.ok) { Sound.good(); Haptic.go(20); } else Sound.bad(); drawS(); break;
      case 'podium': S.phase = 'podium'; S.top = d.top; drawS(); break;
      case 'self': if (d.done) { S.phase = 'selfdone'; S.selfRes = d.done; } else startSelf(d); drawS(); break;
      case 'selfstop': if (S.phase === 'self' || S.phase === 'selfdone') { S.phase = 'wait'; drawS(); } break;
      case 'end': {
        S.phase = 'end'; S.res = d;
        if (p && !S.paid) { S.paid = true; const coins = Math.min(60, Math.round(d.right * 3 + (d.prog ? d.prog.r * 2 : 0))); if (coins > 0) { p.coins += coins; Store.save(); S.earned = coins; } }
        drawS(); break;
      }
      case 'bye': if (S.phase !== 'end') { S.phase = 'end'; S.res = S.res || null; } S.gone = true; drawS(); break;
    }
  }
  function startSelf(d) {
    if (Array.isArray(d.list) && d.list.length) { S.self = { list: d.list, i: 0, r: 0, w: 0 }; S.phase = 'self'; S.q = S.self.list[0]; S.selfAns = null; return; }
    const ts = d.topics.map(id => TOPIC[id]).filter(Boolean); if (!ts.length) return;
    const seen = new Set();
    S.self = { list: Array.from({ length: d.count }, (_, i) => genQ(ts[i % ts.length], d.group, d.level, seen)), i: 0, r: 0, w: 0 };
    S.self.list = shuffle(S.self.list);
    S.phase = 'self'; S.q = S.self.list[0]; S.selfAns = null;
  }
  function drawStatus() { const el = $('#kl-net'); if (el) el.classList.toggle('show', !!(S && S.offline)); }
  function qBlock(q) {
    const mc = q.type === 'mc';
    return `<div class="kl-sq"><div class="kl-q">${q.q}<button class="speak" id="kspk" aria-label="Voorlezen">${Art.icons.speaker}</button></div>${q.visual ? `<div class="qvisual">${q.visual}</div>` : ''}
      ${mc ? `<div class="answers mc ${q.options.length === 3 ? 'three' : ''} ${q.options.some(o => String(o).length > 22) ? 'long' : ''}">${q.options.map((o, k) => `<button class="opt" data-v="${esc(o)}" style="--oc:${ANS_COL[k % 4]}"><span class="k">${'ABCD'[k]}</span><span class="ot">${renderOpt(o)}</span></button>`).join('')}</div>`
        : `<form class="kl-inf" autocomplete="off"><input class="field" id="kin" ${q.numeric ? 'inputmode="decimal"' : 'autocapitalize="off" spellcheck="false"'} placeholder="Typ je antwoord" aria-label="Antwoord"><button class="btn primary">Klaar</button></form>`}</div>`;
  }
  function bindQ(el, q, onAns) {
    const sp = $('#kspk', el); if (sp) sp.onclick = () => Speech.speak(q.say || q.speak || plain(q.q) + (q.type === 'mc' ? '. Is het: ' + q.options.map((o, k) => 'ABCD'[k] + ', ' + plain(o)).join('. ') + '?' : ''), q.lang && q.autoSpeak ? q.lang : 'nl-NL', .9, sp);
    $$('.opt', el).forEach(b => b.onclick = () => { if (b.disabled) return; $$('.opt', el).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); }); b.classList.add('picked'); Sound.click(); onAns(b.dataset.v, b); });
    const f = $('.kl-inf', el); if (f) { const inp = $('#kin', f); f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; inp.disabled = true; $('button', f).disabled = true; Sound.click(); onAns(inp.value, inp); }; }
    if (q.autoSpeak && (q.speak || q.say) && sp) setTimeout(() => sp.click(), 400);
  }
  function drawS() {
    if (!S) return;
    const m = S.m && S.m.isConnected ? S.m : $('#main'); if (!m || !location.hash.startsWith('#/klas/mee')) return;
    S.m = m;
    const top = `<div class="kl-stop"><span class="kl-me">${head(S.look, 40)}<b>${esc(S.name)}</b></span><span class="kl-les">${esc(S.lesson || 'Klas ' + S.code)}</span><span class="kl-score"><i>${Ico.ster}</i>${S.score}</span>
      ${S.joined && S.phase !== 'end' ? `<button class="kl-handb ${S.hand ? 'on' : ''}" id="khand" aria-label="Hand opsteken">${Ico.hand}<span>Hulp</span></button>` : ''}</div><div class="kl-net" id="kl-net">Verbinding kwijt... opnieuw verbinden</div>`;
    let body = '';
    const owl = (k, t, sub = '') => `<div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl(k, 110)}</span><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
    switch (S.phase) {
      case 'connect': body = owl('think', 'Verbinden met de klas...', `Code ${S.code}`); break;
      case 'error': body = owl('sad', 'Dat lukt niet', esc(S.err || '')) + `<div class="row center"><button class="btn play" id="kretry">Opnieuw proberen</button><button class="btn" id="kother">Andere code</button></div>`; break;
      case 'wait': body = owl('happy', 'Je bent erbij!', `${S.teacher ? esc(S.teacher) + ' begint' : 'De les begint'} zo. Kijk naar het bord.`) + `<div class="kl-waitkid">${Art.kid(S.look, 140)}</div>`; break;
      case 'uitleg': body = `<div class="panel kl-uitleg pop-in"><span class="kl-owl">${Art.owl('think', 90)}</span><h2>${esc(S.uitleg.name)}</h2><p>${S.uitleg.text}</p>${S.uitleg.tip ? `<p class="kl-tip"><b>Tip:</b> ${S.uitleg.tip}</p>` : ''}<button class="btn" id="kread">${Ico.mini('luidspreker')}Voorlezen</button></div>`; break;
      case 'q': body = `<div class="kl-qhead"><span class="kl-qnum">Vraag ${S.qi + 1} van ${S.qn}</span>${S.time ? `<span class="kl-timer"><b id="kl-sleft">${S.left}</b><small>sec</small></span>` : ''}</div><div class="panel kl-board">${qBlock(S.q)}</div>`; break;
      case 'sent': body = owl('happy', 'Antwoord verstuurd!', 'Even wachten op de anderen...'); break;
      case 'reveal': { const r = S.rv; body = `<div class="kl-res ${r.ok ? 'ok' : 'nok'} pop-in"><span class="kl-owl">${Art.owl(r.ok ? 'cheer' : 'sad', 110)}</span><h2>${r.none ? 'Te laat!' : r.ok ? 'Goed!' : 'Helaas, fout'}</h2>${r.ok ? `<p class="kl-pts">+${r.pts} punten</p>` : `<p>Het goede antwoord is <b>${esc(r.answer)}</b></p>`}${r.explain ? `<p class="kl-expl">${r.explain}</p>` : ''}<p class="kl-place">Je staat op plek <b>${r.rank}</b> van ${r.of}</p></div>`; break; }
      case 'podium': body = `<div class="kl-res pop-in"><span class="kl-owl">${Art.owl('cheer', 100)}</span><h2>De uitslag</h2><ol class="kl-top3">${(S.top || []).map(t => `<li><b>${esc(t.name)}</b><span>${t.score} punten</span></li>`).join('')}</ol><p>Jij hebt <b>${S.score}</b> punten.</p></div>`; break;
      case 'self': {
        const X = S.self, q = S.q, a = S.selfAns;
        body = `<div class="kl-qhead"><span class="kl-qnum">Zelf oefenen · vraag ${X.i + 1} van ${X.list.length}</span><span class="kl-answered">${X.r} goed</span></div><div class="kl-selfbar"><i style="width:${X.i / X.list.length * 100}%"></i></div>
          <div class="panel kl-board">${qBlock(q)}${a ? `<div class="kl-fb ${a.ok ? 'ok' : 'nok'}"><b>${a.ok ? pick(PRAISE) : 'Net niet.'}</b>${a.ok ? '' : `<span>Het goede antwoord is <b>${renderOpt(plain(q.answer))}</b></span>`}${q.explain && !a.ok ? `<p>${q.explain}</p>` : ''}<button class="btn ${a.ok ? 'good' : 'primary'}" id="knextq">${X.i + 1 < X.list.length ? 'Volgende' : 'Klaar'}</button></div>` : ''}</div>`;
        break;
      }
      case 'selfdone': { const r = S.selfRes || S.self; body = owl('cheer', 'Klaar met oefenen!', `Je had er <b>${r.r}</b> goed${r.w ? ` en ${r.w} fout` : ''}. Wacht op ${S.teacher ? esc(S.teacher) : 'je juf of meester'}.`); break; }
      case 'end': {
        const r = S.res;
        body = owl('cheer', 'De les is afgelopen', r ? `Je haalde <b>${r.score}</b> punten${r.of > 1 ? ` en staat op plek <b>${r.rank}</b> van ${r.of}` : ''}.${r.prog ? ` Bij zelf oefenen had je er ${r.prog.r} goed.` : ''}` : 'Bedankt voor het meedoen!')
          + (S.earned ? `<p class="kl-coins"><i>${Art.icons.munt}</i>+${S.earned} munten voor ${esc(Store.profile ? Store.profile.name : '')}</p>` : '') + `<div class="row center"><button class="btn play" id="kdone">Klaar</button></div>`;
        break;
      }
    }
    m.innerHTML = `<div class="kl kl-stu">${top}${body}${S.paused && S.phase !== 'end' ? `<div class="kl-pause"><span>${Art.owl('happy', 120)}</span><h2>Kijk naar het bord</h2><p>${esc(S.teacher || 'De juf of meester')} vertelt iets.</p></div>` : ''}</div>`;
    drawStatus();
    const hb = $('#khand', m); if (hb) hb.onclick = () => { S.hand = !S.hand; try { S.conn.send({ t: 'hand', on: S.hand }); } catch (e) { } Sound.click(); drawS(); };
    const rt = $('#kretry', m); if (rt) rt.onclick = () => { S.phase = 'connect'; S.tries = 0; drawS(); if (S.peer && !S.peer.destroyed && S.peer.open) link(); else { try { S.peer && S.peer.destroy(); } catch (e) { } S.peer = null; connect(); } };
    const ot = $('#kother', m); if (ot) ot.onclick = () => { studentLeave(); history.replaceState(null, '', '#/klas/mee'); App.route(); };
    const rd = $('#kread', m); if (rd) rd.onclick = () => Speech.speak(plain(S.uitleg.text + ' ' + (S.uitleg.tip ? 'Tip: ' + S.uitleg.tip : '')), 'nl-NL', .9, rd);
    const dn = $('#kdone', m); if (dn) dn.onclick = () => { studentLeave(); App.go(Store.profile ? '#/home' : '#/welkom'); };
    if (S.phase === 'q') {
      bindQ(m, S.q, v => { try { S.conn.send({ t: 'ans', qi: S.qi, v }); } catch (e) { } });
      clearInterval(S.tickT);
      if (S.time) S.tickT = setInterval(() => { const el = $('#kl-sleft'); if (!el || !S || S.phase !== 'q') return clearInterval(S && S.tickT); const l = Math.max(0, S.left - Math.floor((Date.now() - S.qStart) / 1000)); el.textContent = l; el.parentElement.classList.toggle('low', l <= 5); }, 250);
    }
    if (S.phase === 'self') {
      const X = S.self, q = S.q;
      if (!S.selfAns) bindQ(m, q, (v, el) => {
        const ok = isCorrect(q, v); S.selfAns = { ok, v }; if (ok) { X.r++; Sound.good(); } else { X.w++; Sound.bad(); }
        try { S.conn.send({ t: 'prog', ok, q: plain(q.q), tid: q._topic }); } catch (e) { }
        if (q.type === 'mc') $$('.opt', m).forEach(b => { if (b.dataset.v === q.answer) b.classList.add('right'); else if (b === el && !ok) b.classList.add('wrong'); });
        setTimeout(() => drawS(), ok ? 500 : 700);
      });
      else { $$('.opt', m).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); else if (b.dataset.v === S.selfAns.v && !S.selfAns.ok) b.classList.add('wrong'); else b.classList.add('dim'); }); const inp = $('#kin', m); if (inp) { inp.value = S.selfAns.v; inp.disabled = true; inp.classList.add(S.selfAns.ok ? 'right' : 'wrong'); } }
      const nb = $('#knextq', m); if (nb) nb.onclick = () => {
        X.i++; S.selfAns = null;
        if (X.i >= X.list.length) { S.phase = 'selfdone'; S.selfRes = { r: X.r, w: X.w }; try { S.conn.send({ t: 'done' }); } catch (e) { } Sound.good(); }
        else S.q = X.list[X.i];
        drawS();
      };
    }
  }

  /* =====================================================================
     HUISWERK
     De juf of meester zet huiswerk klaar. Alles staat in de code zelf
     (groep, niveau, aantal, onderwerpen, inleverdatum en het adres van de
     juf), dus er is geen server nodig. Iedereen krijgt dezelfde vragen,
     omdat de vragen met een vaste toevalsreeks worden gemaakt.
     De uitslag gaat rechtstreeks naar het apparaat van de juf zodra die
     Slimzy open heeft; lukt dat niet, dan probeert de app het later opnieuw.
     ===================================================================== */
  const HW_KEY = 'slimzy-klas-huiswerk', HW_DONE = 'slimzy-hw-klaar', HW_OUT = 'slimzy-hw-uit', HW_MAX = 6, HW_COUNTS = [5, 10, 15, 20];
  /* vaste volgorde van onderwerpen voor de code: nieuwe onderwerpen komen er vanzelf achteraan */
  const HW_BASE = ['tellen', 'splitsen', 'plusmin20', 'vergelijken', 'getallenrij', 'tot100', 'tafels', 'delen', 'klok', 'geld', 'tot1000', 'keersommen', 'breuken', 'komma', 'procenten', 'meten', 'oppervlakte', 'verhaal', 'afronden', 'romeins', 'negatief', 'grotegetallen', 'bewerkingen', 'plaatjes', 'beginletter', 'missendeletter', 'rijmen', 'meervoud', 'verkleinwoord', 'dehet', 'tegenstelling', 'synoniem', 'alfabet', 'woordsoort', 'zinsdelen', 'spreekwoorden', 'lezen', 'klanken', 'eiij', 'auou', 'chg', 'hoofdletters', 'dt', 'moeilijk', 'dictee', 'en-kleuren', 'en-getallen', 'en-dieren', 'en-eten', 'en-familie', 'en-lichaam', 'en-school', 'en-kleding', 'en-werkwoorden', 'en-dagen', 'en-zinnetjes', 'en-luisteren', 'en-grammatica', 'provincies', 'europa', 'werelddelen', 'rivieren', 'tijdvakken', 'w-geschiedenis', 'w-natuur', 'w-dieren', 'w-verkeer', 'w-jaar'];
  const hwIds = () => [...HW_BASE, ...TOPICS.map(t => t.id).filter(id => !HW_BASE.includes(id))];
  const B32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const DAY0 = Date.UTC(2026, 0, 1), dayOf = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5);
  const dateOf = n => { const d = new Date(DAY0 + n * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const fmtDay = n => dateOf(n).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  const hash = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  const niceCode = c => c.match(/.{1,4}/g).join('-');
  const jufId = () => { let id = LS.get('slimzy-klas-jufid', 0); if (!id) { id = rnd(1, (1 << 20) - 1); LS.set('slimzy-klas-jufid', id); } return id; };
  const hwPid = () => { let id = LS.get('slimzy-hw-pid', ''); if (!id) { id = 'h' + Math.random().toString(36).slice(2, 10); LS.set('slimzy-hw-pid', id); } return id; };

  function hwEncode(o) {
    const ids = hwIds();
    let bits = '';
    const put = (v, n) => { bits += (v >>> 0).toString(2).padStart(n, '0').slice(-n); };
    put(o.group - 3, 3); put(o.level - 1, 2); put(HW_COUNTS.indexOf(o.count), 2); put(((o.due % 1024) + 1024) % 1024, 10); put(o.seed, 8); put(o.tid, 20);
    o.topics.forEach(id => put(ids.indexOf(id), 8));
    while (bits.length % 5) bits += '0';
    const vals = bits.match(/.{5}/g).map(b => parseInt(b, 2));
    const chk = vals.reduce((s, v, i) => s + v * (i % 7 + 1), 0) % 32;
    vals.splice(9, 0, chk);
    return vals.map(v => B32[v]).join('');
  }
  function hwDecode(raw) {
    const c = cleanCode(raw);
    if (c.length < 12 || [...c].some(ch => !B32.includes(ch))) return null;
    const vals = [...c].map(ch => B32.indexOf(ch)), chk = vals.splice(9, 1)[0];
    if (vals.reduce((s, v, i) => s + v * (i % 7 + 1), 0) % 32 !== chk) return null;
    const bits = vals.map(v => v.toString(2).padStart(5, '0')).join('');
    let at = 0; const get = n => { const v = parseInt(bits.slice(at, at + n), 2); at += n; return v; };
    const group = get(3) + 3, level = get(2) + 1, count = HW_COUNTS[get(2)], d10 = get(10), seed = get(8), tid = get(20);
    if (group > 8 || level > 3) return null;
    const ids = hwIds(), topics = [];
    while (bits.length - at >= 8) { const id = ids[get(8)]; if (id && TOPIC[id] && !topics.includes(id)) topics.push(id); }
    if (!topics.length) return null;
    /* inleverdatum: de dag met deze rest die het dichtst bij vandaag ligt */
    const now = dayOf(new Date()); let due = now - ((now - d10) % 1024 + 1024) % 1024; if (now - due > 512) due += 1024;
    return { code: c, group, level, count, due, seed, tid, topics };
  }
  /* dezelfde vragen voor iedereen: maak ze met een vaste toevalsreeks */
  function hwQuestions(hw) {
    if (hw.custom) return customQs(hw.custom, { shuffle: !!hw.mix, seed: hash(hw.code) });
    const r0 = Math.random; let a = hash(hw.code) || 1;
    Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    try {
      const ts = hw.topics.map(id => TOPIC[id]).filter(Boolean), seen = new Set();
      return shuffle(Array.from({ length: hw.count }, (_, i) => genQ(ts[i % ts.length], hw.group, hw.level, seen)));
    } finally { Math.random = r0; }
  }
  /* uitslagcode: als het versturen niet lukt, kan de leerling deze code aan de juf geven */
  const resCode = (code, name, r) => { const v = ((r & 31) << 15) | (hash(code + '|' + name.trim().toLowerCase() + '|' + r) & 32767); return Array.from({ length: 4 }, (_, k) => B32[(v >> (15 - k * 5)) & 31]).join(''); };
  const hwLink = (hw) => joinBase() + '#/klas/hw/' + hw.code + (hw.title ? '/' + encodeURIComponent(hw.title) : '/-') + (hw.teacher ? '/' + encodeURIComponent(hw.teacher) : '');
  const isCustomCode = c => /^Z[2-9A-HJ-NP-Z]{11}$/.test(cleanCode(c));
  function newCustomCode() { let c = 'Z'; for (let i = 0; i < 11; i++) c += B32[rnd(0, 31)]; return c; }
  /* eigen huiswerk ophalen (de opgaven staan in de database onder opgaven/<code>) */
  async function fetchCustom(code) {
    const F = await fsReady(); if (!F) throw new Error('offline');
    const sn = await F.getDoc(F.doc(Cloud.db, 'opgaven', code));
    if (!sn.exists()) return null;
    const d = sn.data();
    return { code, custom: Array.isArray(d.items) ? d.items : [], mix: !!d.mix, group: +d.group || 5, level: 2, count: (d.items || []).length, due: +d.due, tid: +d.tid || 0, topics: [], title: String(d.title || '').slice(0, 60), teacher: String(d.teacher || '').slice(0, 30), setName: String(d.setName || '').slice(0, 60) };
  }
  /* eigen huiswerk klaarzetten vanuit het docentenportaal */
  async function hwCreateCustom({ items, title, teacher, group, due, mix, setName }) {
    const F = await fsReady(); if (!F || !Cloud.user) throw new Error('Log in om eigen huiswerk te geven.');
    const code = newCustomCode();
    await F.setDoc(F.doc(Cloud.db, 'opgaven', code), { owner: Cloud.user.uid, title: title || '', teacher: teacher || '', group, due, mix: !!mix, setName: setName || '', tid: jufId(), items, made: F.serverTimestamp() });
    const hw = { code, custom: items, mix: !!mix, setName: setName || '', title: title || '', teacher: teacher || '', group, level: 2, count: items.length, topics: [], due, made: Date.now(), results: [] };
    hwSave([hw, ...hwList()].slice(0, 60));
    await hwRegister(code);
    return hw;
  }
  const hwTitle = hw => hw.title || hw.setName || hw.topics.map(id => TOPIC[id] ? TOPIC[id].name : '').filter(Boolean).slice(0, 2).join(' en ');
  const hwList = () => LS.get(HW_KEY, []);
  const hwSave = list => LS.set(HW_KEY, list);

  /* ---------- juf: uitslagen ontvangen zolang Slimzy open is ---------- */
  let HP = null, hpState = 'uit';
  function hwListen() {
    if (!allowed() || HP) return;
    const recent = hwList().filter(h => dayOf(new Date()) - h.due < 45);
    if (!recent.length) return;
    hpState = 'bezig';
    const peer = new Peer('slimzy-juf-' + jufId(), peerOpts()); HP = peer;
    peer.on('open', () => { hpState = 'aan'; hwRedraw(); });
    peer.on('connection', conn => {
      conn.on('data', d => { const ok = hwReceive(d); try { conn.send({ t: 'ok', ids: ok }); } catch (e) { } });
      conn.on('error', () => { });
    });
    peer.on('disconnected', () => { hpState = 'bezig'; hwRedraw(); if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) { } }, 3000); });
    peer.on('error', e => {
      if (['unavailable-id', 'browser-incompatible'].includes(e.type) || !peer.open) { hpState = e.type === 'unavailable-id' ? 'elders' : 'uit'; try { peer.destroy(); } catch (x) { } HP = null; hwRedraw(); if (e.type !== 'browser-incompatible') setTimeout(hwListen, 30000); }
    });
  }
  function hwReceive(d) {
    if (!d || d.t !== 'hw' || !Array.isArray(d.list)) return [];
    const list = hwList(), got = [];
    d.list.forEach(x => {
      if (!x || typeof x !== 'object') return;
      const hw = list.find(h => h.code === x.code); if (!hw) return got.push(x.id);
      hw.results = hw.results || [];
      if (!hw.results.some(r => r.id === x.id)) {
        hw.results.push({ id: String(x.id).slice(0, 40), pid: String(x.pid || '').slice(0, 20), name: String(x.name || 'Leerling').slice(0, 20), r: Math.max(0, Math.min(hw.count, +x.r || 0)), n: hw.count, when: +x.when || Date.now(), wrong: (Array.isArray(x.wrong) ? x.wrong : []).slice(0, 20).map(s => String(s).slice(0, 200)), how: 'app' });
        toast(`Huiswerk binnen: <b>${esc(String(x.name || 'Leerling'))}</b> had ${+x.r || 0} van de ${hw.count} goed`, 4000);
      }
      got.push(x.id);
    });
    hwSave(list); hwRedraw();
    return got;
  }
  /* juf: huiswerk aanmelden in de database (alleen met account), zodat leerlingen er hun uitslag bij kunnen zetten */
  async function hwRegister(code) {
    const F = await fsReady(); if (!F || !Cloud.user) return false;
    const uid = Cloud.user.uid, hw = hwList().find(h => h.code === code); if (!hw) return false;
    if (hw.fs === uid) return true;
    const ref = F.doc(Cloud.db, 'huiswerk', code); let ok = false;
    try { await F.setDoc(ref, { owner: uid, made: F.serverTimestamp() }); ok = true; }
    catch (e) { try { const sn = await F.getDoc(ref); ok = sn.exists() && sn.data().owner === uid; } catch (x) { } }
    if (ok) { const list = hwList(), h = list.find(x => x.code === code); if (h) { h.fs = uid; hwSave(list); } }
    return ok;
  }
  /* juf: nieuwe uitslagen ophalen uit de database */
  let hwPulling = false;
  async function hwPull(codes) {
    if (hwPulling) return; hwPulling = true;
    try {
      const F = await fsReady(); if (!F || !Cloud.user) return;
      const today0 = dayOf(new Date());
      for (const code of codes || hwList().filter(h => today0 - h.due < 45).map(h => h.code)) {
        if (!(await hwRegister(code))) continue;
        const hw = hwList().find(h => h.code === code); if (!hw) continue;
        const snap = await F.getDocs(F.collection(Cloud.db, 'huiswerk', code, 'uitslagen'));
        const have = new Set((hw.results || []).map(r => r.id)), fresh = [];
        snap.forEach(d => { if (!have.has(d.id)) fresh.push({ ...d.data(), id: d.id, code }); });
        if (fresh.length) hwReceive({ t: 'hw', list: fresh });
      }
    } catch (e) { } finally { hwPulling = false; }
  }
  async function hwForget(code) {
    const F = await fsReady(); if (!F || !Cloud.user) return;
    try {
      const snap = await F.getDocs(F.collection(Cloud.db, 'huiswerk', code, 'uitslagen'));
      await Promise.all(snap.docs.map(d => F.deleteDoc(d.ref)));
      await F.deleteDoc(F.doc(Cloud.db, 'huiswerk', code));
    } catch (e) { }
  }
  function hwRedraw() { if (/^#\/klas\/huiswerk\//.test(location.hash)) { const y = Scroller.y; App.route(); Scroller.to(y); } }

  /* ---------- leerling: uitslagen versturen (en later opnieuw proberen) ---------- */
  let SP = null;
  async function hwSendFs() {
    const F = await fsReady(); if (!F) return false;
    let any = false;
    for (const x of LS.get(HW_OUT, [])) {
      try {
        await F.setDoc(F.doc(Cloud.db, 'huiswerk', x.code, 'uitslagen', x.id), { pid: String(x.pid || '').slice(0, 20), name: String(x.name || 'Leerling').slice(0, 20), r: Math.round(+x.r || 0), n: Math.round(+x.n || 0), wrong: (x.wrong || []).slice(0, 20).map(q => String(q).slice(0, 80)), when: Math.round(+x.when || Date.now()) });
        LS.set(HW_OUT, LS.get(HW_OUT, []).filter(y => y.id !== x.id));
        const dn = LS.get(HW_DONE, {}); Object.values(dn).forEach(v => { if (v.id === x.id) v.sent = true; }); LS.set(HW_DONE, dn);
        any = true;
      } catch (e) { /* huiswerk staat niet in de database (juf zonder account): dan rechtstreeks naar de juf */ }
    }
    return any;
  }
  let fsBusy = false;
  function hwSend(done, viaPeer) {
    if (!viaPeer) {
      if (fsBusy || !LS.get(HW_OUT, []).length || !allowed()) return done && done(false);
      fsBusy = true;
      return hwSendFs().then(any => { fsBusy = false; if (!LS.get(HW_OUT, []).length) return done && done(any); hwSend(ok => done && done(ok || any), true); }, () => { fsBusy = false; done && done(false); });
    }
    const out = LS.get(HW_OUT, []);
    if (!out.length || !allowed()) return done && done(false);
    if (SP) return done && done(false);
    const tids = [...new Set(out.map(x => x.tid))];
    const peer = new Peer(undefined, peerOpts()); SP = peer;
    let left = tids.length, any = false, over = false;
    const finish = () => { if (over) return; over = true; clearTimeout(kill); setTimeout(() => { try { peer.destroy(); } catch (e) { } }, 300); SP = null; done && done(any); };
    const end = () => { if (--left <= 0) finish(); };
    const kill = setTimeout(finish, 15000);
    peer.on('error', e => { if (e.type !== 'peer-unavailable') finish(); });
    peer.on('open', () => tids.forEach(tid => {
      const conn = peer.connect('slimzy-juf-' + tid, { reliable: true, serialization: 'json' });
      let fin = false; const stop = () => { if (!fin) { fin = true; end(); } };
      setTimeout(stop, 10000);
      conn.on('open', () => conn.send({ t: 'hw', list: LS.get(HW_OUT, []).filter(x => x.tid === tid) }));
      conn.on('data', d => {
        if (d && d.t === 'ok' && Array.isArray(d.ids)) {
          LS.set(HW_OUT, LS.get(HW_OUT, []).filter(x => !d.ids.includes(x.id)));
          const dn = LS.get(HW_DONE, {}); Object.values(dn).forEach(v => { if (d.ids.includes(v.id)) v.sent = true; }); LS.set(HW_DONE, dn);
          any = true; try { conn.close(); } catch (e) { } stop();
        }
      });
      conn.on('error', stop);
    }));
  }

  /* ---------- juf: één huiswerk bekijken ---------- */
  function hwTeacherView(m, code) {
    const list = hwList(), hw = list.find(h => h.code === code);
    if (!hw) { m.innerHTML = `<div class="kl"><div class="panel kl-msgbox"><span class="kl-owl">${Art.owl('sad', 90)}</span><h2>Dit huiswerk is er niet meer</h2><a class="btn" href="#/klas">Terug</a></div></div>`; return; }
    hwListen();
    /* uitslagen uit de database: meteen en daarna elke 20 seconden zolang dit scherm open is */
    if (!hwTeacherView.last || Date.now() - hwTeacherView.last > 15000) { hwTeacherView.last = Date.now(); hwPull([code]); }
    const tick = setInterval(() => { hwTeacherView.last = Date.now(); hwPull([code]); }, 20000); App.cleanup = () => clearInterval(tick);
    const link = hwLink(hw), res = (hw.results || []).slice().sort((a, b) => b.r - a.r || a.name.localeCompare(b.name)), today0 = dayOf(new Date());
    const hard = {}; res.forEach(r => (r.wrong || []).forEach(q => { (hard[q] = hard[q] || { q, n: 0, who: [] }).n++; hard[q].who.push(r.name); }));
    const hardL = Object.values(hard).sort((a, b) => b.n - a.n).slice(0, 8);
    const avg = res.length ? Math.round(res.reduce((s, r) => s + r.r / r.n, 0) / res.length * 100) : 0;
    const late = r => dayOf(new Date(r.when)) > hw.due;
    const status = hw.fs && Cloud.user && hw.fs === Cloud.user.uid ? ['on', 'Uitslagen komen altijd binnen, ook als Slimzy dicht is'] : { aan: ['on', 'Klaar om uitslagen te ontvangen'], bezig: ['', 'Verbinden...'], elders: ['', 'Slimzy is ook op een ander tabblad open: daar komen de uitslagen binnen'], uit: ['off', 'Geen verbinding. Uitslagen komen binnen zodra er internet is.'] }[hpState] || ['', ''];
    m.innerHTML = `<div class="kl kl-hw">
      <div class="kl-hwtop"><a class="btn" href="#/klas">Terug</a><span class="kl-hwlive ${status[0]}"><i></i>${status[1]}</span></div>
      <div class="panel kl-hwcard"><div class="kl-hwinfo"><span class="kl-hwic">${Ico.huiswerk}</span><div><h1>${esc(hwTitle(hw))}</h1>
        <p class="muted">Groep ${hw.group} · ${hw.count} vragen · ${hw.custom ? 'eigen opgaven' : LEVEL.find(l => l[0] === hw.level)[1]} · inleveren voor <b>${fmtDay(hw.due)}</b>${hw.due < today0 ? ' <span class="kl-late">voorbij</span>' : ''}</p>
        <div class="kl-hwtp">${hw.custom ? `<span><i>${Ico.mini('huiswerk')}</i>Eigen opgaven${hw.setName ? ': ' + esc(hw.setName) : ''}</span>` : ''}${hw.topics.map(id => TOPIC[id] ? `<span><i>${Art.topic[id] || ''}</i>${esc(TOPIC[id].name)}</span>` : '').join('')}</div></div></div>
        <div class="kl-hwshare"><div class="kl-hwqr">${qrSvg(link)}</div><div class="kl-hwcode"><small>Huiswerkcode</small><b class="kl-hwbig">${niceCode(hw.code)}</b>
          <p class="muted">Leerlingen scannen de QR-code, openen de link, of typen de code bij <b>Klas &gt; Huiswerk maken</b>.</p>
          <div class="row"><button class="btn play" id="hwshare">Delen</button><button class="btn" id="hwmsg">Kopieer bericht</button></div></div></div></div>
      <div class="panel kl-hwres"><div class="kl-hwres-h"><h2>Uitslagen</h2>${res.length ? `<span class="pill">${res.length} ingeleverd · gemiddeld ${avg}%</span>` : ''}</div>
        ${res.length ? `<div class="kl-table-w"><table class="kl-table"><thead><tr><th>#</th><th>Naam</th><th>Goed</th><th>Score</th><th>Ingeleverd</th></tr></thead><tbody>${res.map((r, k) => `<tr><td>${k + 1}</td><td><b>${esc(r.name)}</b>${r.how === 'code' ? ' <small class="muted">(code)</small>' : ''}</td><td>${r.r} van ${r.n}</td><td><span class="kl-hwbar"><i style="width:${Math.round(r.r / r.n * 100)}%;--c:${r.r / r.n >= .7 ? '#2ecc71' : r.r / r.n >= .55 ? '#ffb020' : '#ff6b6b'}"></i></span>${Math.round(r.r / r.n * 100)}%</td><td>${new Date(r.when).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}${late(r) ? ' <span class="kl-late">te laat</span>' : ''}</td></tr>`).join('')}</tbody></table></div>`
          : `<div class="kl-hwempty"><span>${Art.owl('think', 80)}</span><p>Nog niemand heeft het huiswerk ingeleverd. De uitslagen komen hier vanzelf binnen als Slimzy op dit apparaat open is.</p></div>`}
        ${hardL.length ? `<h3>Lastige vragen</h3><ul class="kl-hard">${hardL.map(h => `<li><b>${esc(h.q)}</b><span>${h.n} keer fout · ${esc(h.who.slice(0, 5).join(', '))}</span></li>`).join('')}</ul>` : ''}
        <div class="row center">${res.length ? '<button class="btn" id="hwcopy">Kopieer uitslagen</button>' : ''}</div></div>
      <details class="panel kl-hwman"><summary><b>Uitslagcode invoeren</b><small class="muted">Kwam een uitslag niet vanzelf binnen? De leerling ziet een code van 4 tekens.</small></summary>
        <form id="hwmf" class="kl-row2" autocomplete="off"><label class="lbl">Naam<input class="field" id="hwmn" maxlength="20"></label><label class="lbl">Uitslagcode<input class="field" id="hwmc" maxlength="5" autocapitalize="characters"></label><button class="btn play">Toevoegen</button></form><small class="kl-err" id="hwmerr" aria-live="polite"></small></details>
      <div class="row center"><button class="btn kl-delbtn" id="hwdel">Huiswerk verwijderen</button></div></div>`;
    const msg = `Huiswerk${hw.teacher ? ' van ' + hw.teacher : ''}: ${hwTitle(hw)} (${hw.count} vragen). Inleveren voor ${fmtDay(hw.due)}.\nOpen deze link: ${link}\nOf typ de code ${niceCode(hw.code)} in Slimzy bij Klas > Huiswerk maken.`;
    const copy = (t, ok) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(ok), () => toast('Kopiëren lukte niet op dit apparaat.'));
    $('#hwmsg', m).onclick = () => copy(msg, 'Bericht gekopieerd. Plak het in de app of mail voor de ouders.');
    $('#hwshare', m).onclick = () => { if (navigator.share) navigator.share({ title: 'Huiswerk: ' + hwTitle(hw), text: msg }).catch(() => { }); else copy(msg, 'Bericht gekopieerd. Plak het in de app of mail voor de ouders.'); };
    const cp = $('#hwcopy', m); if (cp) cp.onclick = () => copy(['Naam\tGoed\tVan\tProcent\tIngeleverd', ...res.map(r => [r.name, r.r, r.n, Math.round(r.r / r.n * 100) + '%', new Date(r.when).toLocaleDateString('nl-NL')].join('\t'))].join('\n'), 'Gekopieerd. Plak het in een spreadsheet of mail.');
    $('#hwmf', m).onsubmit = e => {
      e.preventDefault();
      const n = $('#hwmn', m).value.trim(), c = cleanCode($('#hwmc', m).value), err = $('#hwmerr', m);
      if (!n) { err.textContent = 'Vul de naam in.'; return; }
      let r = -1; for (let k = 0; k <= hw.count; k++) if (resCode(hw.code, n, k) === c) r = k;
      if (r < 0) { err.textContent = 'Deze code past niet bij deze naam. Controleer de naam en de code.'; return; }
      const L = hwList(), x = L.find(h => h.code === hw.code); x.results = (x.results || []).filter(y => !(y.how === 'code' && y.name.toLowerCase() === n.toLowerCase()));
      x.results.push({ id: 'c' + Date.now(), pid: '', name: n, r, n: hw.count, when: Date.now(), wrong: [], how: 'code' }); hwSave(L);
      Sound.good(); toast(`${esc(n)}: ${r} van de ${hw.count} goed`); App.route();
    };
    $('#hwdel', m).onclick = () => {
      const box = document.createElement('div'); box.className = 'kl-modal';
      box.innerHTML = `<div class="kl-modal-in panel kl-del"><h3>Huiswerk verwijderen?</h3><p><b>${esc(hwTitle(hw))}</b></p><p class="muted">De uitslagen van dit huiswerk zijn daarna weg.</p><div class="row center"><button class="btn" id="kdelno">Annuleren</button><button class="btn kl-delbtn" id="kdelyes">Verwijderen</button></div></div>`;
      document.body.appendChild(box);
      box.onclick = e => { if (e.target === box) box.remove(); };
      $('#kdelno', box).onclick = () => box.remove();
      $('#kdelyes', box).onclick = () => { hwForget(hw.code); hwSave(hwList().filter(h => h.code !== hw.code)); box.remove(); toast('Huiswerk verwijderd'); App.go('#/klas'); };
    };
  }

  /* ---------- leerling: huiswerk maken ---------- */
  let HW = null;
  function hwStudentView(m, code, title, teacher) {
    const p = Store.profile, saved = LS.get('slimzy-klas-ik', {});
    if (HW && HW.hw.code === cleanCode(code) && HW.phase !== 'intro') { HW.m = m; return hwDraw(); }
    HW = null;
    if (code && isCustomCode(code)) {
      const c = cleanCode(code);
      m.innerHTML = `<div class="kl kl-stu"><div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl('think', 100)}</span><h2>Huiswerk ophalen...</h2></div></div>`;
      fetchCustom(c).then(hw => {
        if (!location.hash.startsWith('#/klas/hw/' + c)) return;
        if (!hw) { m.innerHTML = `<div class="kl kl-stu"><div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl('sad', 100)}</span><h2>Dit huiswerk bestaat niet (meer)</h2><p>Vraag je juf of meester om de goede code.</p><a class="btn" href="#/klas/hw">Andere code</a></div></div>`; return; }
        HW = { hw, m, phase: 'intro', name: p ? p.name : saved.name || '' }; hwDraw();
      }, () => { m.innerHTML = `<div class="kl kl-stu"><div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl('sad', 100)}</span><h2>Geen verbinding</h2><p>Voor dit huiswerk is internet nodig. Probeer het zo nog eens.</p><button class="btn play" onclick="App.route()">Opnieuw</button></div></div>`; });
      return;
    }
    const hw = code ? hwDecode(code) : null;
    if (!hw) {
      m.innerHTML = `<div class="kl kl-joinf"><div class="panel kl-jbox pop-in"><span class="kl-owl">${Ico.huiswerk}</span><h1>Huiswerk maken</h1>
        <form id="hwf" autocomplete="off"><label class="lbl">Huiswerkcode<input class="field kl-codein kl-hwin" id="hwc" maxlength="30" autocapitalize="characters" placeholder="Bijvoorbeeld K7QM-2XHA-P9RT" value="${esc(code || '')}"></label>${scanBtn('hw')}
        <button class="btn play big block">Verder</button><small class="kl-err" id="hwerr" aria-live="polite">${code ? 'Deze code klopt niet. Kijk nog eens goed.' : ''}</small></form>
        <p class="muted kl-small">De code krijg je van je juf of meester. Zit je in de klas? <a href="#/klas/mee">Doe dan mee met de klascode</a>.</p></div></div>`;
      bindScan(m);
      $('#hwf', m).onsubmit = e => { e.preventDefault(); const c = cleanCode($('#hwc', m).value); if (!hwDecode(c) && !isCustomCode(c)) { $('#hwerr', m).textContent = 'Deze code klopt niet. Kijk nog eens goed.'; Sound.bad(); return; } App.go('#/klas/hw/' + c); };
      return;
    }
    const t = title && title !== '-' ? decodeURIComponent(title).slice(0, 60) : '', te = teacher ? decodeURIComponent(teacher).slice(0, 30) : '';
    HW = { hw: { ...hw, title: t, teacher: te }, m, phase: 'intro', name: p ? p.name : saved.name || '' };
    hwDraw();
  }
  function hwDraw() {
    if (!HW) return;
    const m = HW.m && HW.m.isConnected ? HW.m : $('#main'); if (!m || !location.hash.startsWith('#/klas/hw')) return;
    HW.m = m;
    const hw = HW.hw, p = Store.profile, done = LS.get(HW_DONE, {})[hw.code], today0 = dayOf(new Date());
    const owl = (k, t, sub = '') => `<div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl(k, 110)}</span><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
    let body = '';
    if (HW.phase === 'intro') {
      body = `<div class="panel kl-jbox kl-hwintro pop-in"><span class="kl-owl">${Art.owl('happy', 96)}</span><h1>${esc(hwTitle(hw))}</h1>
        <p class="kl-hwsub">${hw.teacher ? `Van <b>${esc(hw.teacher)}</b> · ` : ''}${hw.count} vragen · inleveren voor <b>${fmtDay(hw.due)}</b>${hw.due < today0 ? ' <span class="kl-late">te laat</span>' : ''}</p>
        <div class="kl-hwtp">${hw.custom ? `<span><i>${Ico.mini('huiswerk')}</i>Opgaven van je juf of meester</span>` : hw.topics.map(id => `<span><i>${Art.topic[id] || ''}</i>${esc(TOPIC[id].name)}</span>`).join('')}</div>
        ${done ? `<div class="kl-hwdone"><b>Al ingeleverd: ${done.r} van de ${done.n} goed</b><small>${done.sent ? `${Ico.mini('ster')} Je juf of meester heeft je uitslag.` : `Nog niet verstuurd. Dat gebeurt vanzelf als er internet is. Uitslagcode: <b>${resCode(hw.code, done.name, done.r)}</b>`}</small></div>` : ''}
        <form id="hwgo" autocomplete="off"><label class="lbl">Jouw naam${done ? '' : ' (ziet je juf of meester)'}<input class="field" id="hwn" maxlength="20" placeholder="Je voor- en achternaam" value="${esc(done ? done.name : HW.name)}" ${done ? 'disabled' : ''}></label>
        <button class="btn play big block">${done ? 'Nog een keer oefenen' : 'Begin'}</button><small class="kl-err" id="hwerr" aria-live="polite"></small></form>
        ${done ? '<p class="muted kl-small">Nog een keer oefenen telt niet mee voor de uitslag.</p>' : ''}</div>`;
    } else if (HW.phase === 'q') {
      const X = HW, q = X.list[X.i], a = X.ans;
      body = `<div class="kl-qhead"><span class="kl-qnum">${esc(hwTitle(hw))} · vraag ${X.i + 1} van ${X.list.length}</span><span class="kl-answered">${X.r} goed</span></div><div class="kl-selfbar"><i style="width:${X.i / X.list.length * 100}%"></i></div>
        <div class="panel kl-board">${qBlock(q)}${a ? `<div class="kl-fb ${a.ok ? 'ok' : 'nok'}"><b>${a.ok ? pick(PRAISE) : 'Net niet.'}</b>${a.ok ? '' : `<span>Het goede antwoord is <b>${renderOpt(plain(q.answer))}</b></span>`}${q.explain && !a.ok ? `<p>${q.explain}</p>` : ''}<button class="btn ${a.ok ? 'good' : 'primary'}" id="knextq">${X.i + 1 < X.list.length ? 'Volgende' : 'Inleveren'}</button></div>` : ''}</div>`;
    } else if (HW.phase === 'end') {
      const X = HW, d = LS.get(HW_DONE, {})[hw.code], pct = X.r / X.list.length;
      body = owl(pct >= .55 ? 'cheer' : 'happy', X.extra ? 'Goed geoefend!' : 'Huiswerk ingeleverd!', `Je had er <b>${X.r} van de ${X.list.length}</b> goed.`)
        + (X.earned ? `<p class="kl-coins"><i>${Art.icons.munt}</i>+${X.earned} munten voor ${esc(p ? p.name : '')}</p>` : '')
        + (X.extra ? '' : `<div class="panel kl-hwsend ${d && d.sent ? 'ok' : ''}" id="hwsend">${d && d.sent ? `${Ico.mini('ster')}<b>Verstuurd!</b><span>Je juf of meester heeft je uitslag.</span>`
          : `<b>${X.sending ? 'Versturen...' : 'Nog niet verstuurd'}</b><span>${X.sending ? 'Even geduld.' : 'Dat gebeurt vanzelf zodra er internet is en je juf of meester Slimzy open heeft.'} Lukt het niet? Geef je juf of meester deze uitslagcode:</span><em class="kl-rescode">${resCode(hw.code, d ? d.name : HW.name, X.r)}</em>${X.sending ? '' : '<button class="btn" id="hwretry">Opnieuw versturen</button>'}`}</div>`)
        + `<div class="row center"><button class="btn play" id="hwok">Klaar</button></div>`;
    }
    m.innerHTML = `<div class="kl kl-stu kl-hwstu">${body}</div>`;
    if (HW.phase === 'intro') {
      $('#hwgo', m).onsubmit = e => {
        e.preventDefault();
        const n = done ? done.name : $('#hwn', m).value.trim();
        if (!n) { $('#hwerr', m).textContent = 'Vul je naam in.'; return; }
        if (!p && !done) LS.set('slimzy-klas-ik', { ...LS.get('slimzy-klas-ik', {}), name: n });
        HW.name = n; HW.extra = !!done; HW.list = hwQuestions(hw); HW.i = 0; HW.r = 0; HW.wrong = []; HW.ans = null; HW.phase = 'q'; Sound.click(); hwDraw(); Scroller.to(0);
      };
    }
    if (HW.phase === 'q') {
      const X = HW, q = X.list[X.i];
      if (!X.ans) bindQ(m, q, (v, el) => {
        const ok = isCorrect(q, v); X.ans = { ok, v }; if (ok) { X.r++; Sound.good(); } else { X.wrong.push(plain(q.q)); Sound.bad(); }
        if (p && q._topic) try { App.recordAnswer(q._topic, ok, q); } catch (e) { }
        if (q.type === 'mc') $$('.opt', m).forEach(b => { if (b.dataset.v === q.answer) b.classList.add('right'); else if (b === el && !ok) b.classList.add('wrong'); });
        setTimeout(() => hwDraw(), ok ? 500 : 700);
      });
      else { $$('.opt', m).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); else if (b.dataset.v === X.ans.v && !X.ans.ok) b.classList.add('wrong'); else b.classList.add('dim'); }); const inp = $('#kin', m); if (inp) { inp.value = X.ans.v; inp.disabled = true; inp.classList.add(X.ans.ok ? 'right' : 'wrong'); } }
      const nb = $('#knextq', m); if (nb) nb.onclick = () => { X.i++; X.ans = null; if (X.i >= X.list.length) hwFinish(); hwDraw(); Scroller.to(0); };
    }
    if (HW.phase === 'end') {
      const go = () => { HW.sending = true; hwDraw(); hwSend(() => { if (!HW) return; HW.sending = false; hwDraw(); }); };
      const rt = $('#hwretry', m); if (rt) rt.onclick = go;
      $('#hwok', m).onclick = () => { HW = null; App.go(Store.profile ? '#/home' : '#/welkom'); };
      if (HW.autoSend) { HW.autoSend = false; go(); }
    }
  }
  function hwFinish() {
    const X = HW, hw = X.hw, p = Store.profile;
    X.phase = 'end'; Sound.win && Sound.win();
    if (X.r / X.list.length >= .7) try { confetti.win(); } catch (e) { }
    if (X.extra) return;
    const id = hwPid() + '-' + hw.code;
    const dn = LS.get(HW_DONE, {}); dn[hw.code] = { id, name: X.name, r: X.r, n: X.list.length, when: Date.now(), sent: false }; LS.set(HW_DONE, dn);
    LS.set(HW_OUT, [...LS.get(HW_OUT, []).filter(x => x.id !== id), { id, tid: hw.tid, code: hw.code, pid: hwPid(), name: X.name, r: X.r, n: X.list.length, wrong: X.wrong.slice(0, 20), when: Date.now() }]);
    if (p) { X.earned = X.r * 3 + 10; App.addReward(X.earned, X.r * 10 + 20); Store.save(); }
    X.autoSend = true;
  }

  /* ---------- juf: huiswerk klaarzetten (vanuit het keuzescherm) ---------- */
  function hwCreate(st, due) {
    const list = hwList(); let code;
    for (let k = 0; k < 20; k++) { code = hwEncode({ group: st.group, level: st.level, count: HW_COUNTS.includes(st.count) ? st.count : 10, due, seed: rnd(0, 255), tid: jufId(), topics: st.topics.slice(0, HW_MAX) }); if (!list.some(h => h.code === code)) break; }
    const hw = { code, title: st.name || '', teacher: st.teacher || '', group: st.group, level: st.level, count: HW_COUNTS.includes(st.count) ? st.count : 10, topics: st.topics.slice(0, HW_MAX), due, made: Date.now(), results: [] };
    hwSave([hw, ...list].slice(0, 40));
    return hw;
  }
  const hwPanel = () => {
    const list = hwList(), today0 = dayOf(new Date());
    return list.length ? `<div class="panel kl-prev kl-hwlist"><h3>Klaargezet huiswerk</h3>${list.slice(0, 8).map(h => `<a class="kl-prev-r" href="#/klas/huiswerk/${h.code}"><b>${esc(hwTitle(h))}</b><span>Groep ${h.group} · ${(h.results || []).length} ingeleverd · ${h.due < today0 ? 'was voor' : 'voor'} ${dateOf(h.due).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}</span></a>`).join('')}</div>` : '';
  };
  /* bij het openen van de app: wachtende uitslagen versturen, en als juf luisteren naar nieuwe uitslagen */
  setTimeout(() => { try { hwSend(); hwListen(); hwPull(); } catch (e) { } }, 2500);
  addEventListener('online', () => { try { hwSend(); hwListen(); } catch (e) { } });

  /* ---------- aansluiten op de app ---------- */
  const _route = App.route;
  App.route = function () {
    const [view, a, b, c, d] = (location.hash.slice(2) || '').split('/');
    if (view !== 'klas') { if (S && !S.gone) studentLeave(); HW = null; return _route.apply(this, arguments); }
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    Speech.stop(); this.prevView = 'klas'; this.underCover = false; this.started = true; this.say = null;
    document.body.dataset.view = 'klas';
    $('#hudwrap').innerHTML = '';
    /* in de klasmodus nooit het menu onderin; de voorbereiding houdt wel de balk bovenin (met de Klas-knop om terug te gaan) */
    $('#navwrap').innerHTML = '';
    const withHud = Store.profile && a !== 'mee' && !(a === 'les' && H);
    if (withHud) { $('#hudwrap').innerHTML = this.hud(Store.profile); this.bindHud(); }
    try { this.scene('kaart'); } catch (e) { }
    const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = ''; Scroller.to(0);
    if (!allowed()) { m.innerHTML = `<div class="kl"><div class="panel kl-msgbox"><span class="kl-owl">${Art.owl('sad', 90)}</span><h2>De klasmodus staat uit</h2><p>Deze Slimzy is ingesteld zonder klasmodus.</p><a class="btn" href="#/welkom">Terug</a></div></div>`; return; }
    if (a === 'mee') return studentView.call(this, m, b);
    if (S && !S.gone) studentLeave();
    if (a === 'hw') return hwStudentView.call(this, m, b, c, d);
    HW = null;
    if (!teaches()) { if (H) closeRoom(); return joinOnlyView.call(this, m); }
    if (a === 'huiswerk') return hwTeacherView.call(this, m, b);
    if (a === 'les') return H ? hostView.call(this, m) : this.go('#/klas');
    return startView.call(this, m);
  };
  /* een QR-link (#/klas/mee/...) moet ook bij een nieuw bezoek blijven staan */
  const _init = App.init;
  App.init = function () {
    if (location.hash.startsWith('#/klas')) try { sessionStorage.setItem('slimzy_bezoek', '1'); } catch (e) { }
    return _init.apply(this, arguments);
  };

  return {
    allowed, teaches, joinUrl, get host() { return H; }, get student() { return S; },
    /* voor het docentenportaal (js/juf.js) */
    api: { genQ, scanModal, LS, qrSvg, pickDate, iso, fromIso, dueLabel, dayOf, fmtDay, hwList, hwSave, hwLink, hwTitle, hwPull, hwForget, niceCode, customQs, customQ, qBlock, bindQ, hwCreateCustom, openRoom, OPS, numFmt, LEVEL, fsReady }
  };
})();


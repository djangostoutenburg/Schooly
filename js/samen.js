/* Slimzy – Samen spelen: online racen met klasgenoten.
   Eén kind maakt een speelkamer en krijgt een code (en QR-code). Vriendjes doen mee op hun eigen apparaat.
   Iedereen krijgt dezelfde vragen en racet live over de baan: wie de meeste goed heeft (en het snelst klaar is) wint.
   De apparaten praten rechtstreeks met elkaar (PeerJS, net als de klasmodus). Er is geen chat: alleen namen en figuurtjes.
   Routes: #/samen          meedoen of een kamer maken
           #/samen/maak     een speelkamer maken
           #/samen/kamer    in de speelkamer (wachten, spelen, uitslag)
           #/samen/<code>   meedoen met deze code (uit de QR-code) */
const Samen = (() => {
  const PREFIX = 'slimzy-samen-', MAX = 8, COUNTS = [5, 10, 15];
  const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const peerOpts = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('slimzy-peer') || '{}'); } catch (e) { } return { debug: 0, ...o }; };
  const plain = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const K = () => Klas.api;
  const can = () => typeof Peer !== 'undefined' && typeof Klas !== 'undefined';
  const link = code => (/claude/.test(location.hostname) && (window.SLIMZY_CONFIG || {}).publicUrl ? window.SLIMZY_CONFIG.publicUrl : location.href.split('#')[0]) + '#/samen/' + code;
  const head = (look, s = 44) => Art.kidHead(look || Art.defaultLook(), s);
  const COINS = [25, 20, 15];

  let G = null; /* de speelkamer waar dit apparaat in zit */

  const me = () => { const p = Store.profile; return { pid: p.id, name: p.name, look: p.look }; };
  const list = () => [...G.players.values()];
  const ranked = () => list().sort((a, b) => b.r - a.r || (a.fin || 9e15) - (b.fin || 9e15) || a.joined - b.joined);
  const pub = () => list().map(x => ({ pid: x.pid, name: x.name, look: x.look, done: x.done, r: x.r, fin: x.fin || 0, online: x.online, host: !!x.host, joined: x.joined }));

  /* ---------- verbinding ---------- */
  function send(conn, msg) { if (conn && conn.open) try { conn.send(msg); } catch (e) { } }
  function broadcast(msg) { if (G && G.host) G.conns.forEach(c => send(c, msg)); }
  function share() { if (!G || !G.host) return; broadcast({ t: 'state', players: pub(), phase: G.phase, set: G.set }); soft(); }
  /* tijdens het spelen: alleen de baan vernieuwen, zodat een half getypt antwoord blijft staan */
  function soft() {
    const t = $('.sm-track'), m = G && G.m && G.m.isConnected ? G.m : null;
    if (G && G.phase === 'play' && t && m && m.dataset.step === G.step) { t.outerHTML = track(); return; }
    draw();
  }

  function host(set, done) {
    const code = String(rnd(10000, 99999));
    const peer = new Peer(PREFIX + code, peerOpts());
    let opened = false;
    const fail = setTimeout(() => { if (!opened) { try { peer.destroy(); } catch (e) { } done(false); } }, 15000);
    peer.on('open', () => {
      opened = true; clearTimeout(fail);
      const m0 = me();
      G = { host: true, peer, code, set, phase: 'lobby', conns: new Map(), players: new Map([[m0.pid, { ...m0, done: 0, r: 0, fin: 0, online: true, host: true, joined: Date.now() }]]) };
      peer.on('connection', conn => {
        conn.on('data', d => fromGuest(conn, d));
        conn.on('close', () => left(conn));
        conn.on('error', () => { });
      });
      peer.on('disconnected', () => { if (G && G.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) { } }, 1500); });
      done(true);
    });
    peer.on('error', e => { if (!opened) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } if (e.type === 'unavailable-id') return host(set, done); done(false); } });
  }
  function fromGuest(conn, d) {
    if (!G || !G.host || !d || typeof d !== 'object') return;
    if (d.t === 'hello') {
      const pid = String(d.pid || '').slice(0, 40); if (!pid) return;
      let x = G.players.get(pid);
      if (!x) {
        if (G.phase !== 'lobby') return send(conn, { t: 'nope', why: 'bezig' });
        if (G.players.size >= MAX) return send(conn, { t: 'nope', why: 'vol' });
        x = { pid, done: 0, r: 0, fin: 0, joined: Date.now() }; G.players.set(pid, x); Sound.click();
      }
      x.name = String(d.name || 'Speler').replace(/[<>]/g, '').slice(0, 16).trim() || 'Speler';
      x.look = d.look && typeof d.look === 'object' ? d.look : null;
      x.online = true;
      const old = G.conns.get(pid); if (old && old !== conn) try { old.close(); } catch (e) { }
      G.conns.set(pid, conn); conn._pid = pid;
      send(conn, { t: 'welcome', code: G.code, set: G.set, host: [...G.players.values()].find(p => p.host).name });
      if (G.phase !== 'lobby') send(conn, { t: 'start', qs: G.qs, again: true, done: x.done, r: x.r });
      if (G.phase === 'end') send(conn, { t: 'end', rank: G.rank });
      share(); return;
    }
    const x = conn._pid && G.players.get(conn._pid); if (!x) return;
    if (d.t === 'prog' && G.phase === 'play') {
      x.done = clamp(+d.done || 0, 0, G.qs.length); x.r = clamp(+d.r || 0, 0, x.done);
      if (x.done >= G.qs.length && !x.fin) x.fin = Date.now();
      share(); checkEnd();
    }
  }
  function left(conn) {
    if (!G || !G.host || !conn._pid) return;
    const x = G.players.get(conn._pid); if (!x || G.conns.get(conn._pid) !== conn) return;
    G.conns.delete(conn._pid);
    if (G.phase === 'lobby') G.players.delete(conn._pid); else x.online = false;
    share(); checkEnd();
  }
  function checkEnd() {
    if (!G || !G.host || G.phase !== 'play') return;
    if (list().filter(x => x.online).every(x => x.done >= G.qs.length)) finish();
  }
  function finish() {
    if (!G || !G.host || G.phase === 'end') return;
    G.phase = 'end'; G.rank = ranked().map(x => ({ pid: x.pid, name: x.name, look: x.look, r: x.r, done: x.done }));
    broadcast({ t: 'end', rank: G.rank }); reward(); share();
  }
  function startGame() {
    const s = G.set;
    const ts = TOPICS.filter(t => t.g[0] <= s.group && t.g[1] >= s.group && (s.sub === 'mix' || t.s === s.sub));
    const seen = new Set();
    G.qs = shuffle(Array.from({ length: s.count }, (_, i) => K().genQ(ts[i % ts.length], s.group, 2, seen)));
    G.phase = 'play'; G.players.forEach(x => { x.done = 0; x.r = 0; x.fin = 0; });
    broadcast({ t: 'start', qs: G.qs }); begin(G.qs); share();
  }

  function join(code, done) {
    const peer = new Peer(undefined, peerOpts());
    let ok = false;
    const fail = setTimeout(() => { if (!ok) { try { peer.destroy(); } catch (e) { } done('Geen verbinding. Klopt de code?'); } }, 15000);
    peer.on('open', () => {
      const conn = peer.connect(PREFIX + code, { reliable: true });
      conn.on('open', () => {
        ok = true; clearTimeout(fail);
        G = { host: false, peer, conn, code, set: null, phase: 'lobby', players: new Map() };
        send(conn, { t: 'hello', ...me() });
        done(null);
      });
      conn.on('data', d => fromHost(d));
      conn.on('close', () => { if (G && G.conn === conn && !G.gone) { G.gone = true; draw(); } });
    });
    peer.on('error', e => { if (!ok) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } done(e.type === 'peer-unavailable' ? 'Deze speelkamer bestaat niet (meer). Klopt de code?' : 'Geen verbinding. Probeer het nog eens.'); } });
  }
  function fromHost(d) {
    if (!G || G.host || !d || typeof d !== 'object') return;
    switch (d.t) {
      case 'welcome': G.set = d.set; G.hostName = d.host; draw(); break;
      case 'state': G.players = new Map((d.players || []).map(x => [x.pid, x])); G.phase = d.phase === 'end' ? G.phase : d.phase; G.set = d.set || G.set; soft(); break;
      case 'start': G.phase = 'play'; begin(d.qs, d.again ? d : null); break;
      case 'end': G.phase = 'end'; G.rank = d.rank; reward(); draw(); break;
      case 'nope': G.nope = d.why; G.gone = true; draw(); break;
      case 'bye': G.gone = true; draw(); break;
    }
  }
  function leave() {
    if (!G) return;
    const g = G; G = null;
    if (g.host) { g.conns.forEach(c => send(c, { t: 'bye' })); setTimeout(() => { try { g.peer.destroy(); } catch (e) { } }, 600); }
    else { try { g.conn.close(); } catch (e) { } try { g.peer.destroy(); } catch (e) { } }
    clearInterval(g.tick);
  }
  addEventListener('beforeunload', () => { if (G) leave(); });

  /* ---------- het spel zelf (op elk apparaat hetzelfde) ---------- */
  function begin(qs, resume) {
    G.qs = qs; G.i = resume ? resume.done || 0 : 0; G.r = resume ? resume.r || 0 : 0; G.ans = null; G.paid = false;
    G.count = resume ? 0 : 3; draw();
    clearInterval(G.tick);
    if (G.count) G.tick = setInterval(() => { if (!G) return; G.count--; if (G.count <= 0) { clearInterval(G.tick); Sound.good(); } else Sound.click(); draw(); }, 1000);
  }
  function progress() {
    if (G.host) { const x = G.players.get(me().pid); x.done = G.i; x.r = G.r; if (G.i >= G.qs.length && !x.fin) x.fin = Date.now(); share(); checkEnd(); }
    else send(G.conn, { t: 'prog', done: G.i, r: G.r });
  }
  function reward() {
    if (!G || G.paid || !G.rank || !Store.profile) return;
    G.paid = true;
    const pos = G.rank.findIndex(x => x.pid === me().pid);
    G.place = pos + 1; G.coins = COINS[pos] || 10;
    try { App.addReward(G.coins, 30 + G.r * 5); App.updateTop && App.updateTop(); } catch (e) { }
    if (pos === 0) { try { confetti.win(2000); } catch (e) { } Sound.win(); } else Sound.good();
  }

  /* ---------- schermen ---------- */
  const track = () => {
    const n = G.qs ? G.qs.length : (G.set ? G.set.count : 10);
    const ps = G.host ? pub() : list();
    return `<div class="sm-track">${ps.sort((a, b) => a.joined - b.joined).map(x => { const pct = Math.min(100, x.done / n * 100);
      return `<div class="sm-lane ${x.pid === me().pid ? 'me' : ''} ${x.online === false ? 'off' : ''}"><span class="sm-nm">${esc(x.name)}</span><div class="sm-road"><span class="sm-runner" style="--p:${pct}%">${head(x.look, 38)}</span><i class="sm-flag"></i></div><b class="sm-pts">${x.r}</b></div>`; }).join('')}</div>`;
  };
  const SUBS = () => [['mix', 'Alles door elkaar', '#6c4ef2'], ...SUBJECTS.map(s => [s.id, s.name, s.color])];
  const subName = id => (SUBS().find(s => s[0] === id) || SUBS()[0])[1];

  function vStart(m, code) {
    if (G) return App.go('#/samen/kamer');
    const c = /^\d{5}$/.test(code || '') ? code : '';
    m.innerHTML = `<div class="sm sm-start"><div class="panel sm-hero pop-in"><span class="sm-heroart">${head(Store.profile.look, 70)}${Art.owl('cheer', 84)}${head({ ...Art.defaultLook(), shirt: '#ff6b6b' }, 70)}</span>
        <h1>Samen spelen</h1><p class="muted">Race online tegen je klasgenoten! Iedereen krijgt dezelfde vragen. Wie de meeste goed heeft, wint.</p></div>
      <div class="sm-cards">
        <a class="panel sm-card make" href="#/samen/maak"><i>${Ico.mini('raket')}</i><b>Maak een speelkamer</b><small>Je krijgt een code voor je vrienden</small></a>
        <form class="panel sm-card join" id="smjf" autocomplete="off"><b>Doe mee met een code</b>
          <input class="field kl-codein" id="smc" inputmode="numeric" maxlength="5" placeholder="5 cijfers" value="${c}">
          <button class="btn play block">Meedoen</button>
          <button type="button" class="btn block kl-scanbtn" id="smscan">${Ico.mini('camera')}Scan de code</button>
          <small class="kl-err" id="smerr" aria-live="polite"></small></form>
      </div>
      <p class="sm-safe muted">${Ico.mini('slot')}Veilig samen spelen: er is geen chat. De anderen zien alleen je naam en je figuur.</p></div>`;
    $('#smscan', m).onclick = () => { Sound.click(); K().scanModal('samen'); };
    $('#smjf', m).onsubmit = e => {
      e.preventDefault();
      const v = $('#smc', m).value.trim(), err = $('#smerr', m);
      if (!/^\d{5}$/.test(v)) { err.textContent = 'De code heeft 5 cijfers.'; Sound.bad(); return; }
      err.textContent = 'Verbinden...'; $('#smjf button', m).disabled = true;
      join(v, why => { if (why) { err.textContent = why; $('#smjf button', m).disabled = false; Sound.bad(); return; } Sound.good(); App.go('#/samen/kamer'); });
    };
    if (c) $('#smjf', m).requestSubmit ? $('#smjf', m).requestSubmit() : $('#smjf button', m).click();
  }

  function vMaak(m) {
    if (G) return App.go('#/samen/kamer');
    const st = LS.get('slimzy-samen-keuze', {}); st.sub = st.sub || 'mix'; st.group = st.group || Store.profile.group; st.count = COUNTS.includes(st.count) ? st.count : 10;
    const drawM = () => {
      m.innerHTML = `<div class="sm"><div class="panel sm-form pop-in"><a class="round-btn sm-back" href="#/samen" aria-label="Terug">${Art.icons.terug}</a>
        <h1>Speelkamer maken</h1>
        <label class="lbl">Waar gaan jullie mee racen?</label>
        <div class="chips sm-subs">${SUBS().map(([id, t, col]) => `<button class="chipbtn ${st.sub === id ? 'on' : ''}" data-s="${id}" style="--c:${col}">${id === 'mix' ? '' : `<i>${Art.icons[id] || ''}</i>`}${t}</button>`).join('')}</div>
        <label class="lbl">Groep</label><div class="chips" id="smg">${[3, 4, 5, 6, 7, 8].map(g => `<button class="chipbtn ${st.group === g ? 'on' : ''}" data-g="${g}">Groep ${g}</button>`).join('')}</div>
        <label class="lbl">Hoeveel vragen?</label><div class="seg" id="smn">${COUNTS.map(n => `<button class="${st.count === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
        <button class="btn play big block" id="smopen">${Ico.mini('raket')}Kamer openen</button><small class="kl-err" id="smerr" aria-live="polite"></small></div></div>`;
      $$('.sm-subs button', m).forEach(b => b.onclick = () => { st.sub = b.dataset.s; Sound.click(); drawM(); });
      $$('#smg button', m).forEach(b => b.onclick = () => { st.group = +b.dataset.g; Sound.click(); drawM(); });
      $$('#smn button', m).forEach(b => b.onclick = () => { st.count = +b.dataset.n; Sound.click(); drawM(); });
      $('#smopen', m).onclick = () => {
        LS.set('slimzy-samen-keuze', st);
        const b = $('#smopen', m); b.disabled = true; $('#smerr', m).textContent = 'Kamer openen...';
        host({ sub: st.sub, group: st.group, count: st.count }, ok => { if (!ok) { b.disabled = false; $('#smerr', m).textContent = 'Dat lukt nu niet. Heb je internet?'; Sound.bad(); return; } Sound.good(); App.go('#/samen/kamer'); });
      };
    };
    drawM();
  }

  function vKamer(m) { G.m = m; draw(); }
  function draw() {
    if (!G) return;
    const m = G.m && G.m.isConnected ? G.m : $('#main'); if (!m || location.hash !== '#/samen/kamer') return;
    const N = G.qs ? G.qs.length : 0;
    G.step = m.dataset.step = [G.phase, G.count || 0, G.i, G.ans ? 1 : 0, G.gone ? 1 : 0].join('-');
    if (G.gone) {
      m.innerHTML = `<div class="sm"><div class="panel sm-msg pop-in">${Art.owl('sad', 100)}<h2>${G.nope === 'vol' ? 'De speelkamer is vol' : G.nope === 'bezig' ? 'Het spel is al begonnen' : 'De speelkamer is gesloten'}</h2><p class="muted">${G.nope ? 'Vraag of je de volgende keer mee mag doen.' : 'Degene die de kamer had gemaakt, is gestopt.'}</p><button class="btn play" id="smout">Terug</button></div></div>`;
      $('#smout', m).onclick = () => { leave(); App.go('#/samen'); }; return;
    }
    if (G.phase === 'lobby') {
      const ps = G.host ? pub() : list(), set = G.set;
      m.innerHTML = `<div class="sm sm-lobby"><div class="panel sm-wait pop-in">
        <div class="sm-lt"><h1>${G.host ? 'Jouw speelkamer' : 'Je doet mee!'}</h1>${set ? `<p class="muted">${esc(subName(set.sub))} · groep ${set.group} · ${set.count} vragen</p>` : ''}</div>
        ${G.host ? `<div class="sm-share"><div class="sm-qr">${K().qrSvg(link(G.code))}</div><div><small>De code</small><b class="sm-code">${G.code}</b><p class="muted">Laat je vrienden in Slimzy naar <b>Spellen &gt; Samen spelen</b> gaan en deze code typen, of de QR-code scannen.</p></div></div>` : `<p class="sm-hostwait">${Art.owl('happy', 60)}<span>Wachten tot ${esc(G.hostName || 'de maker van de kamer')} het spel start...</span></p>`}
        <h3>Spelers <span class="muted">${ps.length} van ${MAX}</span></h3>
        <div class="sm-players">${ps.map(x => `<span class="sm-pl pop-in ${x.pid === me().pid ? 'me' : ''}">${head(x.look, 54)}<b>${esc(x.name)}</b>${x.host ? '<small>maker</small>' : ''}</span>`).join('')}</div>
        ${G.host ? `<button class="btn play big block" id="smgo" ${ps.length < 2 ? 'disabled' : ''}>${ps.length < 2 ? 'Wachten op een tweede speler...' : 'Start de race!'}</button>` : ''}
        <button class="btn sm-leave" id="smleave">${G.host ? 'Kamer sluiten' : 'Weggaan'}</button></div></div>`;
      if ($('#smgo', m)) $('#smgo', m).onclick = () => { Sound.click(); startGame(); };
      $('#smleave', m).onclick = () => { leave(); App.go('#/samen'); };
      return;
    }
    if (G.phase === 'play' && G.count > 0) {
      m.innerHTML = `<div class="sm sm-play"><div class="sm-count pop-in"><b>${G.count}</b><span>Maak je klaar...</span></div>${track()}</div>`; return;
    }
    if (G.phase === 'play' && G.i < N) {
      const q = G.qs[G.i];
      m.innerHTML = `<div class="sm sm-play">${track()}<div class="sm-qhead"><span>Vraag ${G.i + 1} van ${N}</span><span class="sm-mine">${Ico.mini('ster')}${G.r} goed</span></div>
        <div class="panel kl-board sm-board">${K().qBlock(q)}${G.ans && !G.ans.ok ? `<div class="kl-fb nok"><b>Net niet.</b><span>Het goede antwoord is <b>${esc(plain(q.answer))}</b></span></div>` : ''}</div></div>`;
      if (!G.ans) K().bindQ(m, q, (v, el) => {
        if (!G || G.ans) return;
        const ok = isCorrect(q, v); G.ans = { ok, v };
        if (ok) { G.r++; Sound.good(); Haptic.go(20); } else Sound.bad();
        try { if (q._topic) App.recordAnswer(q._topic, ok, q); } catch (e) { }
        if (q.type === 'mc') $$('.opt', m).forEach(b => { if (b.dataset.v === q.answer) b.classList.add('right'); else if (b === el && !ok) b.classList.add('wrong'); });
        const inp = $('#kin', m); if (inp) inp.classList.add(ok ? 'right' : 'wrong');
        if (!ok) setTimeout(() => { if (G && G.ans) draw(); }, 350);
        setTimeout(() => { if (!G || !G.ans) return; G.i++; G.ans = null; progress(); draw(); Scroller.to(0); }, ok ? 650 : 2000);
      });
      else $$('.opt', m).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); else if (b.dataset.v === G.ans.v) b.classList.add('wrong'); else b.classList.add('dim'); });
      return;
    }
    if (G.phase === 'play') {
      m.innerHTML = `<div class="sm sm-play"><div class="panel sm-msg pop-in">${Art.owl('happy', 90)}<h2>Klaar! Je had er ${G.r} van de ${N} goed.</h2><p class="muted">Even wachten op de anderen...</p>
        ${G.host ? `<button class="btn" id="smend">Nu stoppen en uitslag tonen</button>` : ''}</div>${track()}</div>`;
      if ($('#smend', m)) $('#smend', m).onclick = () => finish();
      return;
    }
    if (G.phase === 'end') {
      const R = G.rank || [], top = R.slice(0, 3), order = [1, 0, 2].filter(i => top[i]);
      m.innerHTML = `<div class="sm sm-end"><div class="panel sm-res pop-in"><h1>${G.place === 1 ? 'Jij hebt gewonnen!' : 'De uitslag'}</h1>
        <div class="sm-podium">${order.map(i => `<div class="sm-pod p${i + 1}"><span class="sm-pk">${head(top[i].look, i === 0 ? 76 : 60)}</span><b>${esc(top[i].name)}</b><small>${top[i].r} goed</small><div class="sm-blk">${i + 1}</div></div>`).join('')}</div>
        ${R.length > 3 ? `<ol class="sm-rest" start="4">${R.slice(3).map(x => `<li><span>${head(x.look, 32)}</span><b>${esc(x.name)}</b><small>${x.r} goed</small></li>`).join('')}</ol>` : ''}
        ${G.coins ? `<p class="sm-won">Je werd <b>${G.place}e</b> en krijgt <span class="pill big"><i>${Art.icons.munt}</i><b>+${G.coins}</b></span></p>` : ''}
        <div class="row center">${G.host ? `<button class="btn play" id="smagain">Nog een race</button>` : '<p class="muted">De maker van de kamer kan een nieuwe race starten.</p>'}<button class="btn" id="smleave">Stoppen</button></div></div></div>`;
      if ($('#smagain', m)) $('#smagain', m).onclick = () => { G.paid = false; G.coins = 0; G.place = 0; G.qs = null; G.phase = 'lobby'; G.players.forEach(x => { x.done = 0; x.r = 0; x.fin = 0; }); [...G.players.values()].filter(x => !x.online).forEach(x => G.players.delete(x.pid)); share(); };
      $('#smleave', m).onclick = () => { leave(); App.go('#/samen'); };
    }
  }

  /* ---------- aansluiten op de app ---------- */
  const _route = App.route;
  App.route = function () {
    const [view, a] = (location.hash.slice(2) || '').split('/');
    if (view !== 'samen') { if (G) leave(); return _route.apply(this, arguments); }
    if (!Store.profile || (typeof Cloud !== 'undefined' && Cloud.on && (!Cloud.ready || !Cloud.user))) return _route.apply(this, arguments);
    if (typeof Slim !== 'undefined' && Slim.over(Store.profile)) { if (G) leave(); return this.go('#/pauze'); }
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    Speech.stop(); this.prevView = 'samen'; this.underCover = false; this.started = true; this.say = null;
    document.body.dataset.view = 'samen';
    $('#navwrap').innerHTML = '';
    $('#hudwrap').innerHTML = ''; if (a !== 'kamer') { $('#hudwrap').innerHTML = this.hud(Store.profile); this.bindHud(); }
    try { this.scene('spellen'); } catch (e) { }
    const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = ''; Scroller.to(0);
    if (!can()) { m.innerHTML = `<div class="sm"><div class="panel sm-msg">${Art.owl('sad', 90)}<h2>Samen spelen werkt hier niet</h2><a class="btn" href="#/games">Terug</a></div></div>`; return; }
    if (a === 'kamer') return G ? vKamer.call(this, m) : this.go('#/samen');
    if (a === 'maak') return vMaak.call(this, m);
    return vStart.call(this, m, a);
  };

  return { get room() { return G; }, leave };
})();

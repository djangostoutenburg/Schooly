/* Slimzy – Het Speelhuis: een gezellige online plek om te ontspannen met vrienden.
   - Je koopt speeltijd met munten die je verdient door te oefenen (zo blijft schermtijd beperkt en leer je eerst).
   - Je loopt met je eigen figuur door een huis met tuin, doet dingen (bank, tv, dansen, trampoline, schommel, ijsje)
     en praat met de anderen in de chat.
   - Schelden mag niet: wie scheldt, wordt eruit gezet en mag een dag (24 uur) niet meer in het Speelhuis.
     Telefoonnummers, e-mailadressen en links worden niet verstuurd.
   - Een huis heeft een code (en QR-code): alleen wie de code krijgt (klasgenoten, vrienden) kan binnenkomen.
   - Ouders kunnen het Speelhuis of de chat uitzetten in het ouderportaal.
   De apparaten praten rechtstreeks met elkaar (PeerJS), net als bij Samen spelen en de klas.
   Routes: #/speelhuis (tijd kopen, huis maken of naar een vriend)  ·  #/speelhuis/huis (in het huis)  ·  #/speelhuis/<code> */
const Speelhuis = (() => {
  const PREFIX = 'slimzy-huis-', MAX = 10, DAY = 864e5;
  const BUY = [[5, 20], [10, 35], [15, 50]]; /* [minuten, munten] */
  const peerOpts = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('slimzy-peer') || '{}'); } catch (e) { } return { debug: 0, ...o }; };
  const link = code => (/claude/.test(location.hostname) && (window.SLIMZY_CONFIG || {}).publicUrl ? window.SLIMZY_CONFIG.publicUrl : location.href.split('#')[0]) + '#/speelhuis/' + code;
  const S = () => Store.data.settings || {};
  const on = () => S().speelhuis !== false && typeof Peer !== 'undefined';
  const chatOn = () => S().speelhuisChat !== false;

  /* ---------- tijd en straf (per kind) ---------- */
  const H = p => (p.huis = p.huis || { left: 0, ban: 0 });
  const banned = p => H(p).ban > Date.now();
  const banLeft = p => { const ms = H(p).ban - Date.now(), h = Math.ceil(ms / 36e5); return h <= 1 ? 'minder dan een uur' : `${h} uur`; };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

  /* ---------- scheldfilter ---------- */
  /* lange woorden tellen ook midden in een woord (kankerweer), korte alleen als los woord */
  const BAD_IN = ['kanker', 'kenker', 'kanka', 'kankr', 'tering', 'tyfus', 'tiefus', 'tyfes', 'klootzak', 'kutwijf', 'kuthoer', 'neuk', 'godver', 'godsamme', 'verdomme', 'klere', 'pleuris', 'debiel', 'achterlijk', 'flikker', 'slet', 'teef', 'eikel', 'trut', 'sukkel', 'idioot', 'dombo', 'mafkees', 'oetlul', 'stommerd', 'rotzak', 'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'pussy', 'retard', 'stfu', 'kahba', 'sharmuta', 'dikzak', 'vetzak', 'lelijkerd', 'loser', 'kutje', 'lullo'];
  const BAD_WORD = ['kk', 'kkr', 'kut', 'lul', 'pik', 'hoer', 'hoeren', 'hoertje', 'wtf', 'mongool', 'mongol', 'mongooltje', 'kech', 'dick', 'hou je bek', 'houd je bek', 'kop dicht', 'rot op', 'rot toch op', 'oprotten', 'tyf op', 'tief op', 'flikker op', 'kanker op'];
  const norm = s => String(s || '').toLowerCase()
    .replace(/[0]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/8/g, 'b')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');
  const squash = s => s.replace(/(.)\1+/g, '$1');
  const BAD_SQ = BAD_IN.map(squash);
  function isBad(text) {
    const raw = norm(text).split(/[^a-z]+/).filter(Boolean);
    /* losse letters aan elkaar plakken: "k a n k e r" telt ook */
    const words = []; let run = '';
    raw.forEach(w => { if (w.length === 1) run += w; else { if (run) words.push(run); run = ''; words.push(w); } }); if (run) words.push(run);
    if (words.some(w => BAD_SQ.some(b => squash(w).includes(b)))) return true;
    const phrase = ' ' + words.join(' ') + ' ', phraseSq = ' ' + words.map(squash).join(' ') + ' ';
    if (BAD_WORD.some(w => phrase.includes(' ' + w + ' ') || phraseSq.includes(' ' + squash(w) + ' '))) return true;
    if (/ (je|jij|jou|jullie|ga) (dood|kapot)\b/.test(phrase) || / (jij|je|jullie) (bent|gaat|gaan) (dood|kapot)\b/.test(phrase) || / ik (maak|sla|schop) je/.test(phrase)) return true;
    return false;
  }
  /* persoonlijke gegevens niet delen */
  const isPrivate = t => /\d[\d\s-]{5,}\d/.test(t) || /@|https?:|www\.|\.(nl|com|be|net|org)\b|instagram|insta\b|snap(chat)?\b|tiktok|whatsapp|discord|adres|straat\b|woon ?ik/i.test(t);

  /* ---------- de wereld ---------- */
  const W = 1000, Hh = 600, Y0 = 300, Y1 = 585;
  const OBJ = [
    { id: 'bank', name: 'Op de bank zitten', at: [205, 352], act: 'zit' },
    { id: 'tv', name: 'Tv kijken', at: [405, 372], act: 'kijk' },
    { id: 'boek', name: 'Een boek lezen', at: [70, 390], act: 'lees' },
    { id: 'dans', name: 'Dansen', at: [415, 515], act: 'dans' },
    { id: 'tramp', name: 'Trampolinespringen', at: [655, 372], act: 'spring' },
    { id: 'schommel', name: 'Schommelen', at: [858, 372], act: 'schommel' },
    { id: 'ijs', name: 'Een ijsje halen', at: [760, 548], act: 'ijs' }
  ];
  const ACT = { zit: 'zit', kijk: 'kijk', lees: 'lees', dans: 'dans', spring: 'spring', schommel: 'schommel', ijs: 'ijs', zwaai: 'zwaai' };
  const EMO = ['zwaai', 'ster', 'check', 'cadeau', 'vuur', 'trofee'];

  function sceneSvg() {
    const O = 'stroke="#2d2550" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    const planks = Array.from({ length: 9 }, (_, i) => `<path d="M0 ${300 + i * 34} H520" stroke="#d39c5c" stroke-width="2"/>`).join('');
    const tiles = [0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => `<rect class="sh-tile" style="--d:${(r + c) * .15}s" x="${345 + c * 36}" y="${470 + r * 24}" width="34" height="22" rx="4" fill="${['#ff6b6b', '#4c9aff', '#ffd32a', '#a259ff'][(r + c) % 4]}"/>`)).join('');
    return `<svg viewBox="0 0 ${W} ${Hh}" class="sh-scene" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="shsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3ff"/><stop offset="1" stop-color="#c9f0ff"/></linearGradient></defs>
      <rect x="520" y="0" width="480" height="300" fill="url(#shsky)"/>
      <circle cx="930" cy="70" r="34" fill="#ffd32a" ${O}/><path d="M930 22 V12 M930 128 V118 M882 70 H872 M988 70 H978" ${O}/>
      <g fill="#fff" ${O}><path d="M600 80 q10 -26 34 -16 q14 -20 36 -4 q24 0 20 22 H604 q-14 0 -4 -2Z"/><path d="M740 120 q8 -20 28 -12 q12 -16 30 -2 q20 0 16 18 H744Z"/></g>
      <rect x="520" y="230" width="480" height="370" fill="#8fd46b"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${540 + i * 40} 300 V236 l12 -12 l12 12 V300" fill="#fff4dc" ${O}/>`).join('')}
      <path d="M520 262 H1000 M520 286 H1000" ${O}/>
      <rect x="0" y="0" width="520" height="300" fill="#ffe3c2"/>
      ${Array.from({ length: 13 }, (_, i) => `<path d="M${20 + i * 40} 0 V300" stroke="#ffd2a3" stroke-width="10"/>`).join('')}
      <rect x="0" y="292" width="520" height="308" fill="#e9b97a"/>${planks}
      <path d="M0 292 H520" ${O}/><path d="M520 0 V600" stroke="#2d2550" stroke-width="5"/>
      <rect x="230" y="40" width="150" height="110" rx="10" fill="#bfe9ff" ${O}/><path d="M305 40 V150 M230 95 H380" ${O}/><path d="M244 140 q20 -24 46 -6 q16 -18 30 0" fill="none" stroke="#8fd46b" stroke-width="6"/>
      <rect x="400" y="60" width="70" height="54" rx="6" fill="#fff" ${O}/><circle cx="420" cy="82" r="8" fill="#ffd32a"/><path d="M406 108 L426 90 L440 102 L452 88 L464 108Z" fill="#8fd46b"/>
      <g><rect x="20" y="150" width="90" height="160" rx="6" fill="#a8734a" ${O}/>${[0, 1, 2].map(r => `<path d="M24 ${195 + r * 40} H106" ${O}/>`).join('')}
        ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${30 + c * 18}" y="${160 + r * 40}" width="13" height="32" rx="2" fill="${['#ff6b6b', '#4c9aff', '#2ecc71', '#a259ff'][(r + c) % 4]}" ${O} stroke-width="2"/>`).join('')).join('')}</g>
      <ellipse cx="250" cy="440" rx="170" ry="60" fill="#ff9ec4" ${O}/><ellipse cx="250" cy="440" rx="120" ry="38" fill="none" stroke="#fff" stroke-width="6" opacity=".6"/>
      <g><rect x="120" y="268" width="180" height="58" rx="18" fill="#6c4ef2" ${O}/><rect x="110" y="300" width="200" height="40" rx="16" fill="#7d62ff" ${O}/><rect x="98" y="282" width="30" height="64" rx="12" fill="#6c4ef2" ${O}/><rect x="292" y="282" width="30" height="64" rx="12" fill="#6c4ef2" ${O}/><path d="M118 346 V360 M302 346 V360" ${O}/></g>
      <g><rect x="350" y="250" width="120" height="70" rx="8" fill="#a8734a" ${O}/><rect x="352" y="168" width="116" height="80" rx="10" fill="#2d2550" ${O}/><rect x="362" y="176" width="96" height="62" rx="6" class="sh-tvscreen" fill="#4c9aff"/><path d="M380 210 q30 -26 60 0" fill="none" stroke="#fff" stroke-width="5"/></g>
      <g><rect x="458" y="300" width="40" height="44" rx="8" fill="#ff6b6b" ${O}/><path d="M478 300 C 460 270 450 250 470 236 M478 300 C 490 268 504 252 492 234" fill="none" stroke="#2ecc71" stroke-width="7"/></g>
      ${tiles}<rect x="342" y="467" width="150" height="104" rx="8" fill="none" ${O}/>
      <g><path d="M930 300 V170" stroke="#8d5a2b" stroke-width="22"/><circle cx="930" cy="150" r="62" fill="#3cb45a" ${O}/><circle cx="895" cy="120" r="34" fill="#48c96a" ${O}/><circle cx="960" cy="115" r="30" fill="#48c96a" ${O}/><circle cx="910" cy="160" r="6" fill="#ff6b6b"/><circle cx="955" cy="170" r="6" fill="#ff6b6b"/></g>
      <g><ellipse cx="655" cy="356" rx="88" ry="26" fill="#2d2550"/><ellipse cx="655" cy="350" rx="84" ry="24" fill="#4c9aff" ${O}/><ellipse cx="655" cy="350" rx="62" ry="15" fill="#2d2550" opacity=".85"/><path d="M590 362 V392 M720 362 V392 M655 372 V398" ${O}/></g>
      <g><path d="M790 380 L812 236 H906 L926 380" fill="none" stroke="#ff6b6b" stroke-width="9"/><path d="M790 380 L812 236 H906 L926 380" fill="none" ${O} stroke-width="2"/><g class="sh-swing"><path d="M842 240 V340 M874 240 V340" ${O}/><rect x="834" y="336" width="48" height="10" rx="4" fill="#ffd32a" ${O}/></g></g>
      <g><rect x="700" y="470" width="120" height="70" rx="10" fill="#fff" ${O}/><path d="M700 470 q60 -40 120 0" fill="#ff9ec4" ${O}/><path d="M700 470 H820" ${O}/><circle cx="726" cy="548" r="14" fill="#fff" ${O}/><circle cx="796" cy="548" r="14" fill="#fff" ${O}/>
        <path d="M748 498 l12 30 l12 -30Z" fill="#f4c27a" ${O}/><circle cx="760" cy="492" r="12" fill="#ff9ec4" ${O}/></g>
      <g fill="#ff6b6b" ${O} stroke-width="2"><circle cx="560" cy="560" r="8"/><circle cx="600" cy="580" r="8" fill="#ffd32a"/><circle cx="980" cy="560" r="8" fill="#a259ff"/></g>
    </svg>`;
  }
  /* knoppen op de voorwerpen (doorzichtig, met een glimmend puntje) */
  const hotspots = () => OBJ.map(o => `<button class="sh-hot" data-o="${o.id}" style="left:${o.at[0] / W * 100}%;top:${(o.at[1] - 50) / Hh * 100}%" aria-label="${o.name}"><i></i></button>`).join('');

  /* ---------- verbinding ---------- */
  let G = null;
  const me = () => { const p = Store.profile; return { pid: p.id, name: p.name, look: p.look }; };
  function send(c, m) { if (c && c.open) try { c.send(m); } catch (e) { } }
  function bc(m) { if (G && G.host) G.conns.forEach(c => send(c, m)); }
  const pubP = x => ({ pid: x.pid, name: x.name, look: x.look, x: x.x, y: x.y, act: x.act || '' });

  function open(done) {
    const code = String(rnd(10000, 99999)), peer = new Peer(PREFIX + code, peerOpts());
    let ok = false;
    const fail = setTimeout(() => { if (!ok) { try { peer.destroy(); } catch (e) { } done(false); } }, 15000);
    peer.on('open', () => {
      ok = true; clearTimeout(fail);
      G = { host: true, peer, code, conns: new Map(), players: new Map(), chat: [], banned: new Set() };
      G.players.set(me().pid, { ...me(), x: 560, y: 440, act: '' });
      peer.on('connection', c => { c.on('data', d => fromGuest(c, d)); c.on('close', () => gone(c)); c.on('error', () => { }); });
      peer.on('disconnected', () => { if (G && G.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) { } }, 1500); });
      done(true);
    });
    peer.on('error', e => { if (!ok) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } if (e.type === 'unavailable-id') return open(done); done(false); } });
  }
  function fromGuest(c, d) {
    if (!G || !G.host || !d || typeof d !== 'object') return;
    if (d.t === 'hello') {
      const pid = String(d.pid || '').slice(0, 40); if (!pid) return;
      if (G.banned.has(pid) || d.ban) { send(c, { t: 'nope', why: 'ban' }); return; }
      if (!G.players.has(pid) && G.players.size >= MAX) { send(c, { t: 'nope', why: 'vol' }); return; }
      const x = G.players.get(pid) || { pid, x: rnd(560, 640), y: rnd(420, 470), act: '' };
      x.name = String(d.name || 'Speler').replace(/[<>]/g, '').slice(0, 16).trim() || 'Speler';
      if (isBad(x.name)) x.name = 'Speler';
      x.look = d.look && typeof d.look === 'object' ? d.look : null;
      G.players.set(pid, x);
      const old = G.conns.get(pid); if (old && old !== c) try { old.close(); } catch (e) { }
      G.conns.set(pid, c); c._pid = pid;
      send(c, { t: 'welcome', code: G.code, players: [...G.players.values()].map(pubP), chat: G.chat.slice(-12) });
      bc({ t: 'p', p: pubP(x) }); hostSee({ t: 'p', p: pubP(x) });
      sys(`${x.name} komt binnen`); return;
    }
    const pid = c._pid, x = pid && G.players.get(pid); if (!x) return;
    act(pid, d);
  }
  /* de host verwerkt een actie van iemand (ook van zichzelf) en stuurt hem naar iedereen */
  function act(pid, d) {
    const x = G.players.get(pid); if (!x) return;
    if (d.t === 'move') { x.x = clamp(+d.x || 0, 20, W - 20); x.y = clamp(+d.y || 0, Y0, Y1); x.act = ACT[d.act] || ''; const m = { t: 'p', p: pubP(x) }; bc(m); hostSee(m); }
    else if (d.t === 'emo' && EMO.includes(d.e)) { const m = { t: 'emo', pid, e: d.e }; bc(m); hostSee(m); }
    else if (d.t === 'say') {
      const text = String(d.text || '').replace(/[<>]/g, '').slice(0, 80).trim(); if (!text) return;
      const now = Date.now(); if (now - (x.lastSay || 0) < 1500) return; x.lastSay = now;
      if (isBad(text) || isBad(x.name)) { kick(pid); return; }
      if (isPrivate(text)) return;
      const m = { t: 'say', pid, name: x.name, text, at: now }; G.chat.push(m); G.chat = G.chat.slice(-30); bc(m); hostSee(m);
    }
  }
  function kick(pid) {
    if (!G || !G.host) return;
    const x = G.players.get(pid), c = G.conns.get(pid);
    G.banned.add(pid);
    if (pid === me().pid) return selfBan();
    send(c, { t: 'kick' }); setTimeout(() => { try { c.close(); } catch (e) { } }, 300);
    G.players.delete(pid); G.conns.delete(pid);
    const m = { t: 'gone', pid }; bc(m); hostSee(m);
    sys(`${x ? x.name : 'Iemand'} is eruit gezet omdat er werd gescholden`);
  }
  function gone(c) {
    if (!G || !G.host || !c._pid || G.conns.get(c._pid) !== c) return;
    const x = G.players.get(c._pid); G.conns.delete(c._pid); G.players.delete(c._pid);
    const m = { t: 'gone', pid: c._pid }; bc(m); hostSee(m);
    if (x) sys(`${x.name} is weggegaan`);
  }
  function sys(text) { const m = { t: 'say', pid: '', name: '', text, at: Date.now(), sys: true }; G.chat.push(m); G.chat = G.chat.slice(-30); bc(m); hostSee(m); }

  function join(code, done) {
    const peer = new Peer(undefined, peerOpts()); let ok = false;
    const fail = setTimeout(() => { if (!ok) { try { peer.destroy(); } catch (e) { } done('Geen verbinding. Klopt de code?'); } }, 15000);
    peer.on('open', () => {
      const c = peer.connect(PREFIX + code, { reliable: true });
      c.on('open', () => { ok = true; clearTimeout(fail); G = { host: false, peer, conn: c, code, players: new Map(), chat: [] }; send(c, { t: 'hello', ...me() }); });
      c.on('data', d => {
        if (!G) return;
        if (d && d.t === 'welcome' && !G.ready) { G.ready = true; G.players = new Map(d.players.map(x => [x.pid, x])); G.chat = d.chat || []; done(null); return; }
        if (d && d.t === 'nope') { const why = d.why === 'vol' ? 'Dit huis is vol.' : 'Je mag nu niet naar binnen.'; leave(true); done(why); return; }
        see(d);
      });
      c.on('close', () => { if (G && G.conn === c && !G.closed) { G.closed = true; bye('Het huis is gesloten', 'Degene die het huis had gemaakt, is weggegaan.'); } });
    });
    peer.on('error', e => { if (!ok) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } done(e.type === 'peer-unavailable' ? 'Dit huis bestaat niet (meer). Klopt de code?' : 'Geen verbinding. Probeer het nog eens.'); } });
  }
  /* ---------- wat er in beeld gebeurt ---------- */
  function hostSee(m) { see(m); }
  function see(d) {
    if (!G || !d) return;
    if (d.t === 'p') { G.players.set(d.p.pid, { ...(G.players.get(d.p.pid) || {}), ...d.p }); place(d.p); }
    else if (d.t === 'gone') { G.players.delete(d.pid); const el = G.el && G.el.querySelector(`.sh-av[data-pid="${CSS.escape(d.pid)}"]`); if (el) el.remove(); }
    else if (d.t === 'emo') bubble(d.pid, `<span class="sh-emo">${Ico[d.e] || ''}</span>`, 2200);
    else if (d.t === 'say') { if (!G.host) G.chat.push(d); G.chat = G.chat.slice(-30); if (d.pid) bubble(d.pid, esc(d.text), 4500); log(); if (d.pid && d.pid !== me().pid) Sound.click(); }
    else if (d.t === 'kick') selfBan();
  }
  function avatarHtml(p) {
    return `<div class="sh-av ${p.pid === me().pid ? 'me' : ''}" data-pid="${esc(p.pid)}"><div class="sh-fig">${Art.kid(p.look || Art.defaultLook(), 120)}</div><span class="sh-nm">${esc(p.name)}</span><div class="sh-bub" hidden></div><span class="sh-prop"></span></div>`;
  }
  const PROPS = { ijs: () => `<svg viewBox="0 0 40 60" width="34" height="50"><path d="M12 26 L20 56 L28 26Z" fill="#f4c27a" stroke="#2d2550" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="20" r="11" fill="#ff9ec4" stroke="#2d2550" stroke-width="2.5"/><circle cx="16" cy="16" r="3" fill="#fff" opacity=".7"/></svg>`, lees: () => Ico.boek || '' };
  function place(p) {
    if (!G || !G.el) return;
    const world = G.el.querySelector('.sh-world'); if (!world) return;
    let el = world.querySelector(`.sh-av[data-pid="${CSS.escape(p.pid)}"]`);
    if (!el) { world.insertAdjacentHTML('beforeend', avatarHtml(p)); el = world.lastElementChild; el.style.left = (p.x / W * 100) + '%'; el.style.top = (p.y / Hh * 100) + '%'; void el.offsetWidth; }
    const ox = parseFloat(el.style.left) || 0, nx = p.x / W * 100, ny = p.y / Hh * 100;
    const dist = Math.hypot((nx - ox) * 10, (ny - (parseFloat(el.style.top) || 0)) * 6);
    const ms = Math.min(2200, Math.max(250, dist * 6));
    el.style.transitionDuration = ms + 'ms';
    el.classList.toggle('flip', nx < ox - .5); if (nx > ox + .5) el.classList.remove('flip');
    el.classList.add('walk'); el.dataset.act = '';
    el.style.left = nx + '%'; el.style.top = ny + '%'; el.style.zIndex = Math.round(p.y);
    if (p.pid === me().pid) { const st = world.parentNode; if (st && st.scrollWidth > st.clientWidth + 4) st.scrollTo({ left: nx / 100 * world.offsetWidth - st.clientWidth / 2, behavior: G.seen ? 'smooth' : 'auto' }); G.seen = true; }
    clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('walk'); el.dataset.act = p.act || ''; const pr = el.querySelector('.sh-prop'); pr.innerHTML = PROPS[p.act] ? PROPS[p.act]() : ''; }, ms);
  }
  function bubble(pid, html, ms) {
    const el = G && G.el && G.el.querySelector(`.sh-av[data-pid="${CSS.escape(pid)}"] .sh-bub`); if (!el) return;
    el.innerHTML = html; el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, ms);
  }
  function log() {
    const L = G && G.el && G.el.querySelector('#shlog'); if (!L) return;
    L.innerHTML = G.chat.slice(-6).map(m => m.sys ? `<p class="sys">${esc(m.text)}</p>` : `<p><b>${esc(m.name)}:</b> ${esc(m.text)}</p>`).join('');
    L.scrollTop = L.scrollHeight;
  }
  function doAct(d) { if (!G) return; if (G.host) act(me().pid, d); else send(G.conn, d); }

  function selfBan() {
    const p = Store.profile; if (p) { H(p).ban = Date.now() + DAY; Store.save(); }
    bye('Je bent eruit gezet', 'Er werd gescholden in de chat. Daarom mag je 24 uur niet in het Speelhuis. Wees aardig tegen elkaar, dan is het voor iedereen leuk.', true);
  }
  function bye(title, text, ban) {
    const el = G && G.el; leave(true);
    const m = el && el.isConnected ? el : $('#main');
    if (!location.hash.startsWith('#/speelhuis')) return;
    m.innerHTML = `<div class="sh-page"><div class="panel sh-msg pop-in">${Art.owl(ban ? 'sad' : 'think', 100)}<h2>${title}</h2><p class="muted">${text}</p><a class="btn play" href="#/home">Terug naar de app</a></div></div>`;
    if (ban) Sound.bad();
  }
  function leave(quiet) {
    if (!G) return;
    const g = G; G = null; clearInterval(g.tick); saveTime(g);
    if (g.host) { g.conns.forEach(c => send(c, { t: 'bye' })); setTimeout(() => { try { g.peer.destroy(); } catch (e) { } }, 500); }
    else { try { g.conn.close(); } catch (e) { } try { g.peer.destroy(); } catch (e) { } }
    document.body.classList.remove('sh-in');
  }
  function saveTime(g) { const p = Store.profile; if (p && g && g.endAt) { H(p).left = Math.max(0, Math.round((g.endAt - Date.now()) / 1000)); Store.save(); } }
  addEventListener('beforeunload', () => { if (G) leave(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G) saveTime(G); });

  /* ---------- schermen ---------- */
  function vStart(m, code) {
    if (G) return App.go('#/speelhuis/huis');
    const p = Store.profile, h = H(p);
    if (!on()) { m.innerHTML = `<div class="sh-page"><div class="panel sh-msg">${Art.owl('think', 90)}<h2>Het Speelhuis staat uit</h2><p class="muted">Je ouders hebben het Speelhuis uitgezet in het ouderportaal.</p><a class="btn" href="#/home">Terug</a></div></div>`; return; }
    if (banned(p)) { m.innerHTML = `<div class="sh-page"><div class="panel sh-msg">${Art.owl('sad', 100)}<h2>Je mag nog even niet naar binnen</h2><p class="muted">Er werd gescholden in de chat. Over <b>${banLeft(p)}</b> mag je weer in het Speelhuis. Tot die tijd kun je gewoon oefenen en munten sparen.</p><a class="btn play" href="#/home">Naar de kaart</a></div></div>`; return; }
    const c = /^\d{5}$/.test(code || '') ? code : '';
    const left = h.left;
    m.innerHTML = `<div class="sh-page"><div class="panel sh-hero pop-in"><div class="sh-hero-art">${sceneSvg()}<span class="sh-hero-kid">${Art.kid(p.look, 90)}</span></div>
        <div class="sh-hero-t"><h1>Het Speelhuis</h1><p class="muted">Even ontspannen met je vrienden! Loop rond, spring op de trampoline, dans en kletst gezellig. Speeltijd koop je met de munten die je verdient door te oefenen.</p></div></div>
      <div class="panel sh-time"><div class="sh-tleft"><small>Jouw speeltijd</small><b id="shleft">${left > 0 ? fmt(left) : '0:00'}</b><span class="muted">minuten</span></div>
        <div class="sh-buy">${BUY.map(([min, cost]) => `<button class="sh-buyb ${p.coins < cost ? 'cant' : ''}" data-min="${min}" data-cost="${cost}"><b>${min} min</b><span><i>${Art.icons.munt}</i>${cost}</span></button>`).join('')}</div>
        <p class="sh-hint muted" id="shhint">${p.coins < BUY[0][1] ? `Je hebt ${p.coins} munten. Oefen nog even om munten te verdienen!` : `Je hebt ${p.coins} munten.`}</p></div>
      <div class="sh-go ${left > 0 ? '' : 'locked'}">
        <button class="panel sh-card make" id="shmake"><i>${Ico.huis}</i><b>Maak een huis</b><small>Je krijgt een code voor je vrienden</small></button>
        <form class="panel sh-card join" id="shjf" autocomplete="off"><b>Naar het huis van een vriend</b><input class="field kl-codein" id="shc" inputmode="numeric" maxlength="5" placeholder="5 cijfers" value="${c}"><button class="btn play block">Naar binnen</button><button type="button" class="btn block kl-scanbtn" id="shscan">${Ico.mini('camera')}Scan de code</button><small class="kl-err" id="sherr" aria-live="polite"></small></form>
      </div>
      <div class="panel sh-rules"><h3>${Ico.mini('slot')}Regels in het Speelhuis</h3><ul><li>Wees aardig. <b>Schelden mag niet</b>: dan word je eruit gezet en mag je <b>een dag</b> niet meer naar binnen.</li><li>Deel nooit je telefoonnummer, adres of andere gegevens.</li><li>Alleen wie de code van het huis heeft, kan binnenkomen. Geef de code alleen aan vrienden die je kent.</li></ul></div></div>`;
    $$('.sh-buyb', m).forEach(b => b.onclick = async () => {
      const min = +b.dataset.min, cost = +b.dataset.cost;
      if (p.coins < cost) { Sound.bad(); toast(`Je hebt ${cost} munten nodig. Oefen nog even, dan verdien je ze!`); return; }
      if (!await ask(`${min} minuten speeltijd kopen voor ${cost} munten?`, 'Kopen', 'Nee')) return;
      p.coins -= cost; H(p).left += min * 60; Store.save(); Sound.good(); try { App.updateTop(); } catch (e) { }
      App.route();
    });
    const need = () => { if (H(p).left > 0) return true; Sound.bad(); toast('Koop eerst speeltijd met je munten.'); return false; };
    $('#shmake', m).onclick = () => {
      if (!need()) return;
      const b = $('#shmake', m); b.disabled = true; $('#sherr', m).textContent = '';
      b.querySelector('small').textContent = 'Huis openen...';
      open(ok => { if (!ok) { b.disabled = false; b.querySelector('small').textContent = 'Dat lukt nu niet. Heb je internet?'; Sound.bad(); return; } Sound.good(); App.go('#/speelhuis/huis'); });
    };
    $('#shscan', m).onclick = () => { Sound.click(); Klas.api.scanModal('speelhuis'); };
    $('#shjf', m).onsubmit = e => {
      e.preventDefault(); if (!need()) return;
      const v = $('#shc', m).value.trim(), err = $('#sherr', m);
      if (!/^\d{5}$/.test(v)) { err.textContent = 'De code heeft 5 cijfers.'; Sound.bad(); return; }
      err.textContent = 'Naar binnen...';
      join(v, why => { if (why) { err.textContent = why; Sound.bad(); return; } Sound.good(); App.go('#/speelhuis/huis'); });
    };
    if (c && left > 0) $('#shjf button', m).click();
  }

  function vHuis(m) {
    const p = Store.profile;
    document.body.classList.add('sh-in');
    G.endAt = Date.now() + H(p).left * 1000;
    m.innerHTML = `<div class="sh-room">
      <div class="sh-top"><button class="round-btn" id="shout" aria-label="Weggaan">${Art.icons.terug}</button>
        <span class="sh-clock" id="shclock">${fmt(H(p).left)}</span>
        ${G.host ? `<button class="sh-codebtn" id="shcode"><small>Code</small><b>${G.code}</b></button>` : `<span class="sh-codebtn"><small>Huis</small><b>${G.code}</b></span>`}</div>
      <div class="sh-stage"><div class="sh-world">${sceneSvg()}${hotspots()}</div></div>
      <div class="sh-bottom">
        <div class="sh-log" id="shlog" aria-live="polite"></div>
        <div class="sh-emos">${EMO.map(e => `<button data-e="${e}" aria-label="${e}">${Ico[e] || ''}</button>`).join('')}</div>
        ${chatOn() ? `<form class="sh-chat" id="shchat" autocomplete="off"><input class="field" id="shmsg" maxlength="80" placeholder="Zeg iets aardigs..." enterkeyhint="send"><button class="btn play">Stuur</button></form>` : `<p class="muted sh-nochat">De chat staat uit. Je kunt wel zwaaien en plaatjes sturen.</p>`}
      </div></div>`;
    G.el = m;
    G.players.forEach(x => place(x));
    log();
    const world = $('.sh-world', m);
    /* tikken op de vloer: daarheen lopen */
    world.addEventListener('click', e => {
      if (e.target.closest('.sh-hot') || e.target.closest('.sh-av')) return;
      const r = world.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * Hh;
      doAct({ t: 'move', x: Math.round(x), y: Math.round(clamp(y, Y0, Y1)) });
    });
    $$('.sh-hot', m).forEach(b => b.onclick = () => { const o = OBJ.find(x => x.id === b.dataset.o); Sound.click(); doAct({ t: 'move', x: o.at[0] + rnd(-12, 12), y: o.at[1], act: o.act }); });
    $$('.sh-emos button', m).forEach(b => b.onclick = () => { Sound.click(); doAct({ t: 'emo', e: b.dataset.e }); });
    const f = $('#shchat', m);
    if (f) f.onsubmit = e => {
      e.preventDefault();
      const inp = $('#shmsg', m), t = inp.value.trim(); if (!t) return;
      if (isBad(t)) { inp.value = ''; if (G.host) return kick(me().pid); doAct({ t: 'say', text: t }); return selfBan(); }
      if (isPrivate(t)) { toast('Deel geen telefoonnummer, adres, e-mail of links. Dat is niet veilig.', 3500); Sound.bad(); return; }
      if (Date.now() - (G.lastSay || 0) < 1500) return; G.lastSay = Date.now();
      inp.value = ''; doAct({ t: 'say', text: t });
    };
    $('#shout', m).onclick = () => { leave(); App.go('#/speelhuis'); };
    if ($('#shcode', m)) $('#shcode', m).onclick = () => {
      const box = document.createElement('div'); box.className = 'kl-modal';
      box.innerHTML = `<div class="kl-modal-in panel pop-in sh-codemodal"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button><h2>Vrienden uitnodigen</h2><div class="sh-qr">${Klas.api.qrSvg(link(G.code))}</div><b class="sm-code">${G.code}</b><p class="muted">Laat je vrienden in Slimzy naar <b>Het Speelhuis</b> gaan en deze code typen of de QR-code scannen. Geef de code alleen aan vrienden die je kent.</p></div>`;
      document.body.appendChild(box); const close = () => box.remove(); $('.kl-x', box).onclick = close; box.onclick = e => { if (e.target === box) close(); };
    };
    /* de klok: als de tijd op is, ga je terug naar de app */
    clearInterval(G.tick);
    G.tick = setInterval(() => {
      if (!G) return;
      const s = Math.max(0, Math.round((G.endAt - Date.now()) / 1000)), c = $('#shclock', m);
      if (c) { c.textContent = fmt(s); c.classList.toggle('low', s <= 60); }
      if (s % 10 === 0) saveTime(G);
      if (s === 60) toast('Nog 1 minuut in het Speelhuis!');
      if (s <= 0) { H(Store.profile).left = 0; Store.save(); bye('Je speeltijd is op', 'Ga lekker oefenen om nieuwe munten te verdienen. Dan kun je straks weer naar het Speelhuis.'); }
    }, 1000);
  }

  /* ---------- aansluiten op de app ---------- */
  const _route = App.route;
  App.route = function () {
    const [view, a] = (location.hash.slice(2) || '').split('/');
    if (view !== 'speelhuis') { if (G) leave(); return _route.apply(this, arguments); }
    if (!Store.profile || (typeof Cloud !== 'undefined' && Cloud.on && (!Cloud.ready || !Cloud.user))) return _route.apply(this, arguments);
    if (typeof Slim !== 'undefined' && Slim.over(Store.profile)) { if (G) leave(); return this.go('#/pauze'); }
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    Speech.stop(); this.prevView = 'speelhuis'; this.underCover = false; this.started = true; this.say = null;
    document.body.dataset.view = 'speelhuis';
    $('#navwrap').innerHTML = ''; $('#hudwrap').innerHTML = '';
    if (a !== 'huis') { $('#hudwrap').innerHTML = this.hud(Store.profile); this.bindHud(); document.body.classList.remove('sh-in'); }
    try { this.scene('spellen'); } catch (e) { }
    const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = ''; Scroller.to(0);
    if (a === 'huis') return G ? vHuis.call(this, m) : this.go('#/speelhuis');
    return vStart.call(this, m, a);
  };

  return { isBad, isPrivate, get room() { return G; }, leave };
})();

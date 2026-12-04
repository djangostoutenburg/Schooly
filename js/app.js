/* Schooly – app, schermen en beloningssysteem */
const FREE_AVATARS = ['🦊', '🐼', '🐸', '🐱', '🐶', '🐰'];
const SHOP = {
  avatar: { name: 'Figuurtjes', items: [['🦁', 50], ['🐯', 50], ['🐨', 75], ['🐧', 75], ['🐵', 75], ['🐙', 100], ['🦉', 100], ['🦄', 150], ['🤖', 150], ['👽', 150], ['🐲', 200], ['🦖', 250], ['🧙', 300], ['🦸', 350]] },
  hat: { name: 'Hoedjes', items: [['🧢', 40], ['🎀', 40], ['🎩', 60], ['⛑️', 80], ['🎓', 120], ['🪖', 120], ['👑', 300]] },
  pet: { name: 'Huisdieren', items: [['🐥', 60], ['🐠', 70], ['🐹', 80], ['🐢', 90], ['🐕', 100], ['🦜', 120], ['🐈', 120], ['🦔', 150], ['🐉', 400]] },
  theme: { name: "Thema's", items: [['oceaan', 100, '🌊 Oceaan'], ['jungle', 120, '🌴 Jungle'], ['snoep', 120, '🍭 Snoepland'], ['ruimte', 150, '🚀 Ruimte'], ['nacht', 150, '🌙 Nacht'], ['herfst', 100, '🍂 Herfst']] }
};
const BADGES = [
  ['first', '🎯', 'Eerste stap', 'Maak je eerste oefening', p => sumStat(p, 'n') >= 1],
  ['ten', '📘', 'Lekker bezig', 'Maak 10 oefeningen', p => sumStat(p, 'n') >= 10],
  ['fifty', '📚', 'Doorzetter', 'Maak 50 oefeningen', p => sumStat(p, 'n') >= 50],
  ['r100', '✅', '100 goed', 'Beantwoord 100 vragen goed', p => sumStat(p, 'r') >= 100],
  ['r500', '💎', '500 goed', 'Beantwoord 500 vragen goed', p => sumStat(p, 'r') >= 500],
  ['r1000', '🏆', 'Kampioen', 'Beantwoord 1000 vragen goed', p => sumStat(p, 'r') >= 1000],
  ['star3', '⭐', 'Sterrenjager', 'Haal 3 sterren bij een onderwerp', p => Object.values(p.stars).some(s => s === 3)],
  ['star10', '🌟', 'Sterrenregen', 'Haal 3 sterren bij 10 onderwerpen', p => Object.values(p.stars).filter(s => s === 3).length >= 10],
  ['streak3', '🔥', 'Op dreef', '3 dagen achter elkaar geoefend', p => p.streak.count >= 3],
  ['streak7', '🚀', 'Weekheld', '7 dagen achter elkaar geoefend', p => p.streak.count >= 7],
  ['allsub', '🌈', 'Alleskunner', 'Oefen bij alle 5 vakken', p => SUBJECTS.every(s => TOPICS.some(t => t.s === s.id && p.stats[t.id]))],
  ['games3', '🎮', 'Speler', 'Speel 3 verschillende spellen', p => Object.keys(p.gamesPlayed || {}).length >= 3],
  ['gamesall', '🕹️', 'Spelletjesmeester', 'Speel alle spellen', p => Object.keys(p.gamesPlayed || {}).length >= GAMES.length],
  ['shop', '🛍️', 'Shopper', 'Koop iets in de winkel', p => p.owned.length > 1],
  ['level5', '🎖️', 'Level 5', 'Bereik level 5', p => levelInfo(p.xp).level >= 5],
  ['level10', '🥇', 'Level 10', 'Bereik level 10', p => levelInfo(p.xp).level >= 10],
  ['daily', '📅', 'Dagtaak', 'Voltooi een dagopdracht', p => !!p.daily],
  ['review', '🔁', 'Foutenjager', 'Oefen je fouten', p => !!p.reviewed],
  ['rich', '💰', 'Spaarpot', 'Heb 500 munten', p => p.coins >= 500]
];
const TIPS = ['Elke dag een beetje oefenen werkt beter dan heel lang in één keer!', 'Fouten maken mag, daar leer je juist van.', 'Wist je dat je met munten nieuwe figuurtjes kunt kopen?', 'Probeer vandaag eens een spel bij een vak dat je moeilijk vindt.', 'Lees de uitleg goed als je een fout maakt. 💡', 'Kun je 3 sterren halen bij al je onderwerpen?', 'Druk op 🔊 om een vraag te laten voorlezen.', 'Bij 3 goed op een rij wordt het niveau moeilijker!', 'Je dagopdracht geeft extra veel munten!'];

function sumStat(p, k) { return Object.values(p.stats).reduce((a, s) => a + (s[k] || 0), 0); }
function levelInfo(xp) { let level = 1, need = 100; while (xp >= need) { xp -= need; level++; need = 100 + (level - 1) * 50; } return { level, cur: xp, need }; }
function avatarHTML(p, size = '') { return `<span class="avatar ${size}"><span class="av">${p.equip.avatar}</span>${p.equip.hat ? `<span class="hat">${p.equip.hat}</span>` : ''}</span>`; }

const App = {
  view: null, cleanup: null,
  init() {
    Store.load();
    addEventListener('hashchange', () => this.route());
    document.addEventListener('pointerdown', () => Sound.init(), { once: true });
    this.route();
    try { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { }
  },
  go(h) { location.hash = h; },
  route(force) {
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    const p = Store.profile, [view, a, b] = (location.hash.slice(2) || 'home').split('/');
    if (!p && view !== 'profiles') return this.go('#/profiles');
    if (p) { document.body.className = 'theme-' + (p.equip.theme || 'zon'); this.touchStreak(); }
    else document.body.className = 'theme-zon';
    const app = $('#app');
    const fn = { profiles: this.vProfiles, home: this.vHome, subject: this.vSubject, play: this.vPlay, daily: this.vDaily, review: this.vReview, games: this.vGames, game: this.vGame, shop: this.vShop, badges: this.vBadges, parents: this.vParents }[view] || this.vHome;
    app.innerHTML = (p && view !== 'profiles' ? this.topbar(p) : '') + '<main id="main" class="container"></main>';
    if (p && view !== 'profiles') this.bindTop();
    scrollTo(0, 0);
    fn.call(this, $('#main'), a, b);
  },

  /* ---------- Topbar ---------- */
  topbar(p) {
    const L = levelInfo(p.xp);
    return `<header class="topbar">
      <a href="#/home" class="brand" title="Home">🦉 <span>Schooly</span></a>
      <a href="#/shop" class="me">${avatarHTML(p, 'sm')}<span class="me-info"><b>${esc(p.name)}</b><span class="xpbar" title="${L.cur}/${L.need} XP"><span style="width:${L.cur / L.need * 100}%"></span></span></span><span class="lvl-badge">Lv ${L.level}</span></a>
      <div class="stats-pill"><span title="Munten" id="tcoins">🪙 ${p.coins}</span><span title="Dagen op rij">🔥 ${p.streak.count}</span></div>
      <button class="icon-btn" id="snd" title="Geluid aan/uit">${Store.data.settings.sound ? '🔊' : '🔇'}</button>
    </header>`;
  },
  bindTop() { $('#snd').onclick = () => { Store.data.settings.sound = !Store.data.settings.sound; Store.save(); $('#snd').textContent = Store.data.settings.sound ? '🔊' : '🔇'; }; },
  updateTop() {
    const p = Store.profile; if (!p || !$('.topbar')) return;
    const L = levelInfo(p.xp);
    $('#tcoins').textContent = '🪙 ' + p.coins;
    $('.xpbar span').style.width = (L.cur / L.need * 100) + '%';
    $('.lvl-badge').textContent = 'Lv ' + L.level;
  },

  /* ---------- Data helpers ---------- */
  day() { const p = Store.profile, d = today(); return p.days[d] || (p.days[d] = { q: 0, r: 0, t: 0 }); },
  touchStreak() {
    const p = Store.profile, d = today();
    if (p.streak.last === d) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    if (p.streak.last !== y && p.streak.last !== d) { if (p.streak.last) p.streak.count = 0; }
  },
  recordAnswer(tid, ok, q) {
    const p = Store.profile, d = today();
    if (p.streak.last !== d) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      p.streak.count = p.streak.last === y ? p.streak.count + 1 : 1; p.streak.last = d;
      if (p.streak.count > 1) toast(`🔥 ${p.streak.count} dagen op rij! Ga zo door!`);
    }
    const day = this.day(); day.q++; if (ok) day.r++;
    if (tid) { const st = p.stats[tid] || (p.stats[tid] = { r: 0, w: 0, n: 0, t: 0 }); ok ? st.r++ : st.w++; }
    if (!ok && tid && !q._review) {
      const { _topic, ...clean } = q;
      p.mistakes.unshift({ tid, q: clean }); p.mistakes = p.mistakes.slice(0, 40);
    }
    if (ok && q._review) p.mistakes = p.mistakes.filter(m => m.q.q !== q.q || m.q.answer !== q.answer);
    Store.save();
  },
  addReward(coins, xp) {
    const p = Store.profile, before = levelInfo(p.xp).level;
    p.coins += coins; p.xp += xp;
    const after = levelInfo(p.xp).level;
    if (after > before) { setTimeout(() => { toast(`🎖️ Level omhoog! Je bent nu level ${after}! +20 🪙`); Sound.win(); }, 900); p.coins += 20; }
    Store.save();
  },
  checkBadges() {
    const p = Store.profile; let delay = 1500;
    BADGES.forEach(([id, ic, name, , test]) => {
      if (!p.badges.includes(id) && test(p)) { p.badges.push(id); setTimeout(() => { toast(`🏅 Nieuwe badge: ${ic} <b>${name}</b>`); Sound.coin(); }, delay); delay += 2800; }
    });
    Store.save();
  },

  /* ---------- Profielen ---------- */
  vProfiles(m) {
    const ps = Store.data.profiles;
    m.innerHTML = `
      <div class="hero-logo pop-in"><div class="logo-owl">🦉</div><h1>Schooly</h1><p>Spelend leren voor groep 3 t/m 8</p></div>
      <div class="card">
        <h2>Wie gaat er oefenen?</h2>
        <div class="profile-grid">
          ${ps.map(p => `<button class="profile-card" data-id="${p.id}">${avatarHTML(p, 'lg')}<b>${esc(p.name)}</b><small>Groep ${p.group} · Lv ${levelInfo(p.xp).level}</small></button>`).join('')}
          <button class="profile-card add" id="add"><span class="avatar lg"><span class="av">➕</span></span><b>Nieuw profiel</b><small>Voor elk kind één</small></button>
        </div>
      </div>
      <div id="newp"></div>`;
    $$('.profile-card[data-id]', m).forEach(b => b.onclick = () => { Store.data.current = b.dataset.id; Store.save(); this.go('#/home'); });
    $('#add', m).onclick = () => this.newProfileForm($('#newp', m));
    if (!ps.length) this.newProfileForm($('#newp', m));
  },
  newProfileForm(el) {
    let group = 5, av = FREE_AVATARS[0];
    el.innerHTML = `<div class="card pop-in">
      <h2>Nieuw profiel maken</h2>
      <label class="lbl">Hoe heet je?</label>
      <input id="pname" class="field" maxlength="16" placeholder="Je voornaam">
      <label class="lbl">In welke groep zit je?</label>
      <div class="seg" id="pgroup">${[3, 4, 5, 6, 7, 8].map(g => `<button data-g="${g}" class="${g === group ? 'on' : ''}">Groep ${g}<small>${g + 3}-${g + 4} jaar</small></button>`).join('')}</div>
      <label class="lbl">Kies je figuurtje</label>
      <div class="seg av-pick" id="pav">${FREE_AVATARS.map(a => `<button data-a="${a}" class="${a === av ? 'on' : ''}">${a}</button>`).join('')}</div>
      <button class="btn primary big" id="pmake">Start met leren! 🚀</button></div>`;
    $$('#pgroup button', el).forEach(b => b.onclick = () => { group = +b.dataset.g; $$('#pgroup button', el).forEach(x => x.classList.toggle('on', x === b)); });
    $$('#pav button', el).forEach(b => b.onclick = () => { av = b.dataset.a; $$('#pav button', el).forEach(x => x.classList.toggle('on', x === b)); });
    $('#pmake', el).onclick = () => {
      const name = $('#pname', el).value.trim();
      if (!name) { $('#pname', el).classList.add('shake'); setTimeout(() => $('#pname', el).classList.remove('shake'), 500); return; }
      Store.newProfile(name, group, av); this.go('#/home'); toast('Welkom bij Schooly! Je krijgt 25 🪙 cadeau!');
    };
    el.scrollIntoView({ behavior: 'smooth' });
  },

  /* ---------- Home ---------- */
  vHome(m) {
    const p = Store.profile, d = p.days[today()] || { q: 0, r: 0 }, goal = 30, hr = new Date().getHours();
    const greet = hr < 12 ? 'Goedemorgen' : hr < 18 ? 'Goedemiddag' : 'Goedenavond';
    const dailyDone = p.daily === today();
    const pct = Math.min(1, d.q / goal);
    m.innerHTML = `
      <section class="hero card">
        <div class="hero-left">
          <div class="hero-av">${avatarHTML(p, 'xl')}${p.equip.pet ? `<span class="pet">${p.equip.pet}</span>` : ''}</div>
          <div><h1>${greet}, ${esc(p.name)}! 👋</h1>
          <div class="bubble">🦉 ${pick(TIPS)}</div></div>
        </div>
        <div class="goal">
          <svg viewBox="0 0 120 120" class="ring"><circle cx="60" cy="60" r="50" class="bg"/><circle cx="60" cy="60" r="50" class="fg" style="stroke-dasharray:${314 * pct} 314"/></svg>
          <div class="goal-txt"><b>${d.q}/${goal}</b><small>dagdoel</small></div>
        </div>
      </section>
      <section class="daily card ${dailyDone ? 'done' : ''}" id="daily">
        <div class="daily-ic">${dailyDone ? '✅' : '🎁'}</div>
        <div><h3>Dagopdracht</h3><p>${dailyDone ? 'Klaar voor vandaag! Morgen staat er weer een nieuwe klaar.' : '8 vragen uit al je vakken. Bonus: <b>+30 🪙</b> en <b>+50 XP</b>!'}</p></div>
        ${dailyDone ? '' : '<button class="btn primary">Start ➜</button>'}
      </section>
      <h2 class="sec-title">📚 Vakken</h2>
      <div class="subject-grid">
        ${SUBJECTS.map(s => { const ts = topicsFor(s.id, p.group), st = ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0);
          return `<a class="subject-tile" href="#/subject/${s.id}" style="--c:${s.color}"><span class="s-ic">${s.icon}</span><b>${s.name}</b><small>${ts.length} onderwerpen</small><span class="s-stars">★ ${st}/${ts.length * 3}</span></a>`; }).join('')}
        <a class="subject-tile games" href="#/games" style="--c:#e84393"><span class="s-ic">🎮</span><b>Spellen</b><small>${GAMES.length} leerspellen</small><span class="s-stars">Speel & leer!</span></a>
      </div>
      <div class="quick-grid">
        <a class="quick" href="#/review"><span>🔁</span><b>Fouten oefenen</b><small>${p.mistakes.length} vragen</small></a>
        <a class="quick" href="#/shop"><span>🛍️</span><b>Winkel</b><small>${p.coins} munten</small></a>
        <a class="quick" href="#/badges"><span>🏅</span><b>Badges</b><small>${p.badges.length}/${BADGES.length}</small></a>
        <a class="quick" href="#/parents"><span>👪</span><b>Ouders</b><small>Voortgang</small></a>
        <a class="quick" href="#/profiles"><span>🔄</span><b>Wissel</b><small>profiel</small></a>
      </div>`;
    if (!dailyDone) $('#daily', m).onclick = () => this.go('#/daily');
  },

  /* ---------- Vak ---------- */
  vSubject(m, sid) {
    const p = Store.profile, s = SUBJECTS.find(x => x.id === sid); if (!s) return this.go('#/home');
    const showAll = SS.get('showAll') === '1';
    const ts = topicsFor(sid, p.group, showAll);
    m.innerHTML = `
      <div class="subject-head" style="--c:${s.color}"><a href="#/home" class="back">⬅</a><span class="s-ic">${s.icon}</span><div><h1>${s.name}</h1><p>${s.desc}</p></div></div>
      <label class="toggle"><input type="checkbox" id="all" ${showAll ? 'checked' : ''}> Toon ook onderwerpen van andere groepen</label>
      <div class="topic-grid">
        ${ts.map(t => { const st = p.stats[t.id], acc = st && st.r + st.w ? Math.round(st.r / (st.r + st.w) * 100) : null, stars = p.stars[t.id] || 0;
          const out = p.group < t.g[0] || p.group > t.g[1];
          return `<a class="topic-card ${out ? 'out' : ''}" href="#/play/${t.id}" style="--c:${s.color}">
            <span class="t-ic">${t.icon}</span><div class="t-body"><b>${t.name}</b>
            <small>Groep ${t.g[0]}${t.g[1] !== t.g[0] ? '–' + t.g[1] : ''}${acc !== null ? ` · ${acc}% goed` : ''}</small></div>
            <span class="t-stars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}">★</i>`).join('')}</span></a>`; }).join('')}
      </div>
      <div class="card subject-games"><h3>🎮 Spellen bij ${s.name}</h3><div class="row">${GAMES.filter(gm => gm.subjects.includes(sid)).map(gm => `<a class="btn" href="#/game/${gm.id}">${gm.icon} ${gm.name}</a>`).join('')}</div></div>`;
    $('#all', m).onchange = e => { SS.set('showAll', e.target.checked ? '1' : '0'); this.route(); };
  },
  vPlay(m, tid) {
    const t = TOPIC[tid], p = Store.profile; if (!t) return this.go('#/home');
    const s = SUBJECTS.find(x => x.id === t.s);
    const g = clamp(p.group, t.g[0], t.g[1]);
    const q = new Quiz(m, { title: `${t.icon} ${t.name}`, color: s.color, topicId: tid, count: p.group <= 3 ? 8 : 10, gen: (i, lvl) => t.gen(g, lvl), onQuit: () => this.go('#/subject/' + t.s) });
    this.cleanup = () => q.destroy();
  },
  vDaily(m) {
    const p = Store.profile;
    if (p.daily === today()) return this.go('#/home');
    const ts = shuffle(TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]));
    const qs = Array.from({ length: 8 }, (_, i) => { const t = ts[i % ts.length]; const q = t.gen(p.group, 2); q._topic = t.id; q.q = `<small class="tag">${t.icon} ${t.name}</small><br>` + q.q; return q; });
    const qz = new Quiz(m, { title: '🎁 Dagopdracht', questions: qs, mode: 'daily', again: false, onQuit: () => this.go('#/home') });
    this.cleanup = () => qz.destroy();
  },
  vReview(m) {
    const p = Store.profile;
    if (!p.mistakes.length) {
      m.innerHTML = `<div class="card center pop-in"><div class="mascot-big">🦉✨</div><h2>Geen fouten om te oefenen!</h2><p>Knap hoor. Fouten die je maakt bij het oefenen verschijnen hier, zodat je ze nog eens kunt proberen.</p><a class="btn primary" href="#/home">Naar home</a></div>`;
      return;
    }
    p.reviewed = true; Store.save();
    const qs = p.mistakes.slice(0, 10).map(x => ({ ...x.q, _topic: x.tid, _review: true, options: x.q.options ? shuffle(x.q.options) : undefined }));
    const qz = new Quiz(m, { title: '🔁 Fouten oefenen', questions: qs, mode: 'review', onQuit: () => this.go('#/home') });
    this.cleanup = () => qz.destroy();
  },

  /* ---------- Spellen ---------- */
  vGames(m) {
    const p = Store.profile;
    m.innerHTML = `<div class="subject-head" style="--c:#e84393"><a href="#/home" class="back">⬅</a><span class="s-ic">🎮</span><div><h1>Spellen</h1><p>Spelend leren: verdien munten met elk spel!</p></div></div>
      <div class="game-grid">${GAMES.map(g => `<a class="game-card" href="#/game/${g.id}" style="--c:${g.color}">
        <span class="g-ic">${g.icon}</span><b>${g.name}</b><small>${g.desc}</small>
        <span class="g-meta">${g.subjects.map(s => SUBJECTS.find(x => x.id === s).icon).join(' ')} ${p.gameBest[g.id] ? `· 🏆 ${p.gameBest[g.id]}` : ''}</span></a>`).join('')}</div>`;
  },
  vGame(m, gid) {
    const g = GAMES.find(x => x.id === gid); if (!g) return this.go('#/games');
    const p = Store.profile;
    m.innerHTML = `<div class="game-wrap" style="--c:${g.color}"><div class="game-head"><a href="#/games" class="back">⬅</a><h2>${g.icon} ${g.name}</h2><span class="best">🏆 ${p.gameBest[gid] || 0}</span></div><div id="stage" class="stage"></div></div>`;
    const stage = $('#stage', m);
    const end = (score, label = 'punten') => {
      const best = p.gameBest[gid] || 0, rec = score > best;
      if (rec) p.gameBest[gid] = score;
      p.gamesPlayed[gid] = (p.gamesPlayed[gid] || 0) + 1;
      const coins = Math.min(40, Math.max(1, Math.round(score * (g.coinRate || 1))));
      this.addReward(coins, Math.min(80, score * 3));
      Store.save(); this.updateTop(); this.checkBadges();
      if (score > 0) { confetti(1800); Sound.win(); } else Sound.lose();
      stage.insertAdjacentHTML('beforeend', `<div class="overlay"><div class="card center pop-in">
        <div class="mascot-big">${rec ? '🏆' : '🦉'}</div><h2>${rec ? 'Nieuw record!' : 'Goed gespeeld!'}</h2>
        <p class="score">${score} ${label}</p><div class="rewards"><div>🪙 +${coins}</div><div>🏆 Record: ${Math.max(best, score)}</div></div>
        <div class="row center"><button class="btn primary" id="gagain">🔁 Opnieuw</button><a class="btn" href="#/games">Andere spellen</a></div></div></div>`);
      $('#gagain', stage).onclick = () => this.route(true);
    };
    const stop = g.start(stage, { p, group: p.group, end });
    this.cleanup = () => { if (typeof stop === 'function') stop(); };
  },

  /* ---------- Winkel ---------- */
  vShop(m, tab = 'avatar') {
    const p = Store.profile, cat = SHOP[tab];
    const items = tab === 'avatar' ? FREE_AVATARS.map(a => [a, 0]).concat(cat.items) : tab === 'theme' ? [['zon', 0, '☀️ Zonnig']].concat(cat.items) : cat.items;
    m.innerHTML = `
      <div class="subject-head" style="--c:#00b894"><a href="#/home" class="back">⬅</a><span class="s-ic">🛍️</span><div><h1>Winkel</h1><p>Je hebt <b>🪙 ${p.coins}</b> munten. Verdien meer door te oefenen en te spelen!</p></div></div>
      <div class="shop-preview card">${avatarHTML(p, 'xl')}${p.equip.pet ? `<span class="pet">${p.equip.pet}</span>` : ''}<div><b>${esc(p.name)}</b><br><small>Zo zie jij eruit!</small></div></div>
      <div class="tabs">${Object.entries(SHOP).map(([k, c]) => `<a href="#/shop/${k}" class="${k === tab ? 'on' : ''}">${c.name}</a>`).join('')}</div>
      <div class="shop-grid">${items.map(([id, price, label]) => {
        const owned = price === 0 || p.owned.includes(id), on = p.equip[tab] === id || (tab === 'theme' && (p.equip.theme || 'zon') === id);
        return `<button class="shop-item ${on ? 'on' : ''} ${owned ? 'owned' : ''}" data-id="${id}" data-price="${price}">
          <span class="si-ic ${tab === 'theme' ? 'theme-swatch theme-' + id : ''}">${tab === 'theme' ? (label || '☀️').split(' ')[0] : id}</span>
          <small>${label ? label.split(' ').slice(1).join(' ') : ''}</small>
          <span class="si-price">${on ? '✔ Aan' : owned ? 'Gebruik' : `🪙 ${price}`}</span></button>`; }).join('')}</div>`;
    $$('.shop-item', m).forEach(b => b.onclick = async () => {
      const id = b.dataset.id, price = +b.dataset.price, owned = price === 0 || p.owned.includes(id);
      if (!owned) {
        if (p.coins < price) { toast(`Je hebt nog ${price - p.coins} munten tekort. Oefen nog even! 💪`); Sound.bad(); return; }
        if (!(await ask(`Wil je dit kopen voor <b>${price} 🪙</b>?`, 'Kopen!', 'Nee'))) return;
        p.coins -= price; p.owned.push(id); Sound.coin(); toast('🛍️ Gekocht!');
      }
      if (tab !== 'avatar' && tab !== 'theme' && p.equip[tab] === id) p.equip[tab] = null; else p.equip[tab] = id;
      Store.save(); this.checkBadges(); this.route();
    });
  },

  /* ---------- Badges ---------- */
  vBadges(m) {
    const p = Store.profile;
    m.innerHTML = `<div class="subject-head" style="--c:#fdcb6e"><a href="#/home" class="back">⬅</a><span class="s-ic">🏅</span><div><h1>Badges</h1><p>${p.badges.length} van de ${BADGES.length} verdiend</p></div></div>
      <div class="badge-grid">${BADGES.map(([id, ic, name, desc]) => `<div class="badge ${p.badges.includes(id) ? 'got' : ''}"><span>${ic}</span><b>${name}</b><small>${desc}</small></div>`).join('')}</div>`;
  },

  /* ---------- Ouders ---------- */
  vParents(m) {
    if (SS.get('parentOk') !== '1') {
      const a = rnd(6, 9), b = rnd(6, 9), c = rnd(11, 29);
      m.innerHTML = `<div class="card center pop-in narrow"><div class="mascot-big">👪</div><h2>Ouderportaal</h2><p>Alleen voor ouders/verzorgers. Los deze som op:</p>
        <div class="big-eq">${a} × ${b} + ${c} = ?</div><form id="pf"><input class="field" id="pa" inputmode="numeric"><button class="btn primary">Open</button></form><p><a href="#/home">⬅ Terug</a></p></div>`;
      $('#pf', m).onsubmit = e => { e.preventDefault(); if (+$('#pa', m).value === a * b + c) { SS.set('parentOk', '1'); this.route(); } else { $('#pa', m).classList.add('shake'); toast('Helaas, dat klopt niet.'); } };
      return;
    }
    const p = Store.profile, totR = sumStat(p, 'r'), totW = sumStat(p, 'w'), acc = totR + totW ? Math.round(totR / (totR + totW) * 100) : 0;
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10); return [d, p.days[d] || { q: 0, r: 0, t: 0 }]; });
    const maxQ = Math.max(10, ...days.map(([, d]) => d.q));
    const subj = SUBJECTS.map(s => { const ts = TOPICS.filter(t => t.s === s.id); const r = ts.reduce((a, t) => a + (p.stats[t.id]?.r || 0), 0), w = ts.reduce((a, t) => a + (p.stats[t.id]?.w || 0), 0); return { s, r, w, acc: r + w ? Math.round(r / (r + w) * 100) : null }; });
    const topicRows = TOPICS.filter(t => p.stats[t.id]).map(t => { const st = p.stats[t.id]; return { t, st, acc: st.r + st.w ? Math.round(st.r / (st.r + st.w) * 100) : 0 }; }).sort((a, b) => a.acc - b.acc);
    const weak = topicRows.filter(x => x.st.r + x.st.w >= 8 && x.acc < 65);
    const mins = Math.round((p.totalTime || 0) / 60);
    m.innerHTML = `
      <div class="subject-head" style="--c:#636e72"><a href="#/home" class="back">⬅</a><span class="s-ic">👪</span><div><h1>Ouderportaal</h1><p>Voortgang van ${esc(p.name)} (groep ${p.group})</p></div></div>
      <div class="kpi-row">
        <div class="kpi card"><b>${totR + totW}</b><small>vragen gemaakt</small></div>
        <div class="kpi card"><b>${acc}%</b><small>goed beantwoord</small></div>
        <div class="kpi card"><b>${mins} min</b><small>totale oefentijd</small></div>
        <div class="kpi card"><b>${p.streak.count}</b><small>dagen op rij</small></div>
      </div>
      <div class="card"><h3>Activiteit afgelopen 14 dagen</h3>
        <div class="bars">${days.map(([d, x]) => `<div class="bar-col" title="${d}: ${x.q} vragen, ${x.r} goed"><div class="bar" style="height:${x.q / maxQ * 100}%"><div class="bar-r" style="height:${x.q ? x.r / x.q * 100 : 0}%"></div></div><small>${d.slice(8)}</small></div>`).join('')}</div>
        <p class="legend"><span class="lg-r"></span> goed <span class="lg-w"></span> fout</p></div>
      <div class="card"><h3>Per vak</h3>${subj.map(x => `<div class="hbar"><span>${x.s.icon} ${x.s.name}</span><div class="track"><div style="width:${x.acc || 0}%;background:${x.s.color}"></div></div><b>${x.acc === null ? '–' : x.acc + '%'}</b><small>${x.r + x.w} vragen</small></div>`).join('')}</div>
      ${weak.length ? `<div class="card warnbox"><h3>💡 Aandachtspunten</h3><p>Bij deze onderwerpen gaat het nog wat moeizaam. Extra oefenen helpt!</p><ul>${weak.map(x => `<li>${x.t.icon} <b>${x.t.name}</b> – ${x.acc}% goed (${x.st.r + x.st.w} vragen)</li>`).join('')}</ul></div>` : ''}
      <div class="card"><h3>Alle onderwerpen</h3>${topicRows.length ? `<table class="tbl"><tr><th>Onderwerp</th><th>Vragen</th><th>Goed</th><th>Niveau</th><th>Sterren</th></tr>
        ${topicRows.map(x => `<tr><td>${x.t.icon} ${x.t.name}</td><td>${x.st.r + x.st.w}</td><td>${x.acc}%</td><td>${p.levels[x.t.id] || 1}/3</td><td>${'★'.repeat(p.stars[x.t.id] || 0)}</td></tr>`).join('')}</table>` : '<p>Nog niets geoefend.</p>'}</div>
      <div class="card"><h3>⚙️ Instellingen</h3>
        <label class="lbl">Naam</label><input class="field" id="sname" value="${esc(p.name)}" maxlength="16">
        <label class="lbl">Groep</label><div class="seg" id="sgroup">${[3, 4, 5, 6, 7, 8].map(g => `<button data-g="${g}" class="${g === p.group ? 'on' : ''}">Groep ${g}</button>`).join('')}</div>
        <div class="row"><button class="btn primary" id="ssave">Opslaan</button><button class="btn" id="sexport">⬇ Kopieer voortgang</button><button class="btn danger" id="sreset">Voortgang wissen</button><button class="btn danger" id="sdel">Profiel verwijderen</button></div>
        <p class="muted">Alle gegevens worden alleen op dit apparaat bewaard (localStorage). Er wordt niets verstuurd.</p></div>`;
    let g = p.group;
    $$('#sgroup button', m).forEach(b => b.onclick = () => { g = +b.dataset.g; $$('#sgroup button', m).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ssave', m).onclick = () => { p.name = $('#sname', m).value.trim() || p.name; p.group = g; Store.save(); toast('Opgeslagen ✔'); this.route(); };
    $('#sexport', m).onclick = async () => { const txt = JSON.stringify(p, null, 2); try { await navigator.clipboard.writeText(txt); toast('📋 Voortgang gekopieerd naar het klembord'); } catch (e) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = `schooly-${p.name}.json`; a.click(); } };
    $('#sreset', m).onclick = async () => { if (await ask('Weet je zeker dat je alle voortgang wilt wissen? Munten en spullen blijven bewaard.')) { Object.assign(p, { stars: {}, levels: {}, stats: {}, mistakes: [], days: {}, xp: 0, badges: [], streak: { last: null, count: 0 }, gameBest: {}, gamesPlayed: {}, totalTime: 0 }); Store.save(); this.route(); } };
    $('#sdel', m).onclick = async () => { if (await ask(`Profiel van ${p.name} definitief verwijderen?`)) { Store.data.profiles = Store.data.profiles.filter(x => x.id !== p.id); Store.data.current = null; Store.save(); this.go('#/profiles'); } };
  }
};

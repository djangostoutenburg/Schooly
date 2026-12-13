/* Slimzy – app, schermen en beloningssysteem */
const SHOP = {
  hat: { name: 'Hoedjes', items: [['pet', 40, 'Pet'], ['muts', 40, 'Muts'], ['strik', 40, 'Strik'], ['feest', 60, 'Feesthoed'], ['helm', 80, 'Bouwhelm'], ['koptelefoon', 120, 'Koptelefoon'], ['tovenaar', 200, 'Tovenaarshoed'], ['kroon', 300, 'Kroon']] },
  glasses: { name: 'Brillen', items: [['rond', 60, 'Ronde bril'], ['zon', 90, 'Zonnebril'], ['ster', 120, 'Sterrenbril']] },
  pattern: { name: 'Shirts', items: [['streep', 50, 'Strepen'], ['ster', 80, 'Ster'], ['voetbal', 80, 'Voetbalshirt'], ['regenboog', 150, 'Regenboog'], ['cape', 250, 'Superheld'], ['goud', 400, 'Goud']] },
  pet: { name: 'Huisdieren', items: [['kuiken', 60, 'Kuiken'], ['hamster', 80, 'Hamster'], ['schildpad', 90, 'Schildpad'], ['hond', 100, 'Hond'], ['kat', 120, 'Kat'], ['papegaai', 120, 'Papegaai'], ['egel', 150, 'Egel'], ['draak', 400, 'Draakje']] }
};
const BADGES = [
  ['first', Ico.doel, 'Eerste stap', 'Maak je eerste oefening', p => sumStat(p, 'n') >= 1],
  ['ten', Ico.boek, 'Lekker bezig', 'Maak 10 oefeningen', p => sumStat(p, 'n') >= 10],
  ['fifty', Ico.boeken, 'Doorzetter', 'Maak 50 oefeningen', p => sumStat(p, 'n') >= 50],
  ['r100', Ico.check, '100 goed', 'Beantwoord 100 vragen goed', p => sumStat(p, 'r') >= 100],
  ['r500', Ico.diamant, '500 goed', 'Beantwoord 500 vragen goed', p => sumStat(p, 'r') >= 500],
  ['r1000', Ico.trofee, 'Kampioen', 'Beantwoord 1000 vragen goed', p => sumStat(p, 'r') >= 1000],
  ['star3', Ico.ster, 'Sterrenjager', 'Haal 3 sterren bij een onderwerp', p => Object.values(p.stars).some(s => s === 3)],
  ['star10', Ico.sterren, 'Sterrenregen', 'Haal 3 sterren bij 10 onderwerpen', p => Object.values(p.stars).filter(s => s === 3).length >= 10],
  ['streak3', Ico.vuur, 'Op dreef', '3 dagen achter elkaar geoefend', p => p.streak.count >= 3],
  ['streak7', Ico.raket, 'Weekheld', '7 dagen achter elkaar geoefend', p => p.streak.count >= 7],
  ['allsub', Ico.regenboog, 'Wereldreiziger', 'Bezoek alle 5 eilanden', p => SUBJECTS.every(s => TOPICS.some(t => t.s === s.id && p.stats[t.id]))],
  ['games3', Ico.gamepad, 'Speler', 'Speel 3 verschillende spellen', p => Object.keys(p.gamesPlayed || {}).length >= 3],
  ['gamesall', Ico.joystick, 'Spelletjesmeester', 'Speel alle spellen', p => Object.keys(p.gamesPlayed || {}).length >= GAMES.length],
  ['shop', Ico.tas, 'Shopper', 'Koop iets voor je figuur', p => p.owned.some(x => String(x).includes(':'))],
  ['level5', Ico.medaille, 'Level 5', 'Bereik level 5', p => levelInfo(p.xp).level >= 5],
  ['level10', Ico.goud, 'Level 10', 'Bereik level 10', p => levelInfo(p.xp).level >= 10],
  ['daily', Ico.kalender, 'Dagtaak', 'Voltooi een dagopdracht', p => !!p.daily],
  ['review', Ico.herhaal, 'Foutenjager', 'Oefen je fouten', p => !!p.reviewed],
  ['rich', Ico.geldzak, 'Spaarpot', 'Heb 500 munten', p => p.coins >= 500]
];
const TIPS = ['Elke dag een beetje oefenen werkt het best!', 'Fouten maken mag, daar leer je juist van.', 'Met munten koop je nieuwe spullen voor je figuur.', 'Speel eens een spel op een eiland dat je moeilijk vindt.', 'Bij een fout krijg je uitleg. Lees die goed!', 'Kun jij overal 3 sterren halen?', 'Druk op de luidspreker om een vraag te laten voorlezen.', '3 goed op een rij? Dan wordt het iets moeilijker!', 'Je dagopdracht geeft extra veel munten!'];

function sumStat(p, k) { return Object.values(p.stats).reduce((a, s) => a + (s[k] || 0), 0); }
function levelInfo(xp) { let level = 1, need = 100; while (xp >= need) { xp -= need; level++; need = 100 + (level - 1) * 50; } return { level, cur: xp, need }; }
function totalStars(p) { return Object.values(p.stars).reduce((a, b) => a + b, 0); }
function head(title, sub, icon, color, back = '#/home') {
  return `<div class="band-head" style="--c:${color}"><a href="${back}" class="round-btn back" aria-label="Terug">${Art.icons.terug}</a>
    <span class="bh-ic">${icon}</span><div class="bh-txt"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
}

const App = {
  cleanup: null, sceneKey: null,
  init() {
    Store.load();
    Store.data.profiles.forEach(p => { if (!p.look) p.look = Art.defaultLook(); if (!p.equip) p.equip = {}; Store.fixPets(p); });
    Store.save();
    this.histStep();
    addEventListener('hashchange', () => { this.histStep(); this.route(); });
    const unlock = e => { Sound.init(); if (!(e.target.closest && e.target.closest('#snd, .speak, #owl, #svoice'))) Speech.unlock(); };
    document.addEventListener('pointerdown', unlock, true); document.addEventListener('touchend', unlock, true);
    document.addEventListener('click', e => { if (e.target.closest('.bottomnav a, .band-head .back, .tabs a')) Sound.click(); });
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.installEvt = e; if (document.body.dataset.view === 'home') this.route(); });
    addEventListener('appinstalled', () => { this.installEvt = null; document.body.classList.add('installed'); toast('Slimzy staat nu op je beginscherm'); });
    /* bovenbalk: verdwijnt zodra je naar beneden scrolt en komt pas terug als je weer helemaal boven bent */
    Scroller.on(() => { const w = $('#hudwrap'); if (!w) return; const y = Scroller.y; w.classList.toggle('scrolled', y > 8); w.classList.toggle('away', w.classList.contains('away') ? y > 24 : y > 70); const n = $('#navwrap'); if (n) { n.classList.toggle('away', w.classList.contains('away')); if (w.classList.contains('away')) n.classList.add('mini'); } });
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) document.body.classList.add('standalone');
    /* iPhone-app op het beginscherm: de pagina loopt door onder de tijd en batterij, maar iOS houdt dan onderaan een strook vrij.
       Meet hoe groot die strook is, zodat de onderbalk en de achtergrond echt tot de onderkant van het scherm lopen. */
    if (navigator.standalone) {
      document.documentElement.classList.add('ios-app');
      /* meten met een onzichtbaar vast blokje: iOS geeft hier soms een te grote schermhoogte op (innerHeight) */
      const probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;top:0;left:0;bottom:0;width:1px;pointer-events:none;visibility:hidden';
      document.body.appendChild(probe);
      const gap = () => {
        const portrait = matchMedia('(orientation: portrait)').matches, full = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
        const seen = probe.getBoundingClientRect().height || innerHeight;
        const g = Math.round(full - seen);
        document.documentElement.style.setProperty('--gap', (g > 0 && g < 90 ? g : 0) + 'px');
      };
      gap(); addEventListener('resize', gap); addEventListener('orientationchange', () => setTimeout(gap, 300)); addEventListener('pageshow', gap); setTimeout(gap, 800);
    }
    this.swipeBack();
    /* heeft dit apparaat geen (werkende) stem? laad de Slimzy-stem alvast op de achtergrond */
    /* staat de gekozen stem al op het apparaat? dan alvast klaarzetten, zodat hij meteen kan praten (zonder download) */
    setTimeout(() => { if (Speech.voice !== 'apparaat') Stem.isKept(Speech.voice).then(k => { if (k) Stem.load(Speech.voice).catch(() => { }); }); }, 2500);
    /* elk nieuw bezoek begint op de landingspagina en je logt opnieuw in (binnen hetzelfde bezoek blijf je waar je was) */
    let fresh = false;
    try { if (!sessionStorage.getItem('slimzy_bezoek')) { sessionStorage.setItem('slimzy_bezoek', '1'); Store.data.current = null; Store.save(); fresh = true;
      /* elk nieuw bezoek begint op de landingspagina (ook in de web-app op het beginscherm).
         Ben je nog ingelogd met je account? Dan gaat Slimzy hieronder meteen de app in. */
      if (!/^#\/(welkom\/\w+|beheer)$/.test(location.hash)) history.replaceState(null, '', '#/welkom'); } } catch (e) { history.replaceState(null, '', '#/welkom'); }
    /* beheer.html (de beheer-app): altijd meteen het beheer */
    if (/beheer\.html$/.test(location.pathname)) history.replaceState(null, '', '#/beheer');
    if (Cloud.on) {
      /* met accounts: de spelers komen uit het account; zonder inloggen is er niets */
      const cur = Store.data.current; Store.key = 'slimzy_gast'; Store.data = Store.empty();
      this.splash();
      Cloud.init().then(() => {
        if (fresh && Cloud.user && location.hash === '#/welkom') {
          /* ingelogd: meteen de app in. Eén kind zonder inlogcode? Dan direct naar de kaart, anders kiezen wie er speelt. */
          const ps = Store.data.profiles, only = ps.length === 1 && !ps[0].code ? ps[0] : null;
          if (only) Store.data.current = only.id;
          history.replaceState(null, '', only ? '#/home' : '#/profiles');
        } else if (Cloud.user && cur && Store.data.profiles.some(x => x.id === cur) && !/welkom/.test(location.hash)) Store.data.current = cur;
        this.route();
      });
    } else { this.route(); this.splash(); }
    try {
      if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('sw.js').catch(() => { });
        /* de service worker zet 'cross-origin isolation' aan (snellere stem): die werkt pas na één keer herladen */
        const had = !!navigator.serviceWorker.controller; let nieuw = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (had) nieuw = true;
          try { if (!self.crossOriginIsolated && !sessionStorage.getItem('slimzy-coi')) { sessionStorage.setItem('slimzy-coi', '1'); if (!Speech.busy) location.reload(); } } catch (e) { }
        });
        /* blijft de app op de achtergrond open staan (iPhone), dan bij terugkomen kijken of er een nieuwe versie is
           en die laden, behalve midden in een oefening of spel */
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return;
          if (nieuw && !document.querySelector('.quiz, .game-wrap, .gk2') && !/^#\/(play|game|toets|doorstroom)/.test(location.hash)) { nieuw = false; location.reload(); return; }
          navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { });
        });
      }
    } catch (e) { }
  },
  go(h) { location.hash = h; },
  /* elke stap in de geschiedenis krijgt een nummer; is het nummer lager dan net, dan ging je terug */
  histStep() {
    let st = null; try { st = history.state; } catch (e) { }
    if (st && typeof st.slimzyI === 'number') { this.wentBack = st.slimzyI < (this.histI || 0); this.histI = st.slimzyI; return; }
    this.wentBack = false; this.histI = (this.histI || 0) + 1;
    try { history.replaceState({ ...(st || {}), slimzyI: this.histI }, ''); } catch (e) { }
  },
  /* hoe de nieuwe pagina binnenkomt na terug gaan: vegen (al geschoven) of terugknop */
  backIn() {
    const sw = this.swiped; this.swiped = false;
    if (sw) return 'enter-swiped';
    if (this.wentBack) { this.wentBack = false; return matchMedia('(pointer: coarse)').matches ? 'enter-swiped' : 'enter-back'; }
    return '';
  },
  scene(key) { if (this.sceneKey !== key) { this.sceneKey = key; $('#scene').innerHTML = Art.scene(key); } },
  /* Opstartscherm */
  splash() {
    const sp = $('#splash'); if (!sp) return;
    $('.sp-owl', sp).innerHTML = Art.owl('happy', 150);
    sp.classList.add('go');
    setTimeout(() => { sp.classList.add('hide'); setTimeout(() => sp.parentNode && sp.parentNode.removeChild(sp), 600); }, 1300);
  },
  /* Vanaf de linkerrand vegen = terug (zoals in een app) */
  swipeBack() {
    let sx = null, sy = 0, dx = 0, back = null, raf = 0, lastX = 0, lastT = 0, vel = 0, locked = false;
    const main = () => $('#main');
    const paint = () => { raf = 0; const m = main(), d = Math.max(0, dx); m.style.transform = `translate3d(${d}px,0,0)`; m.style.opacity = String(1 - Math.min(.35, d / 1200)); m.style.boxShadow = d ? '-16px 0 32px rgba(0,0,0,.12)' : ''; };
    addEventListener('touchstart', e => {
      const t = e.touches[0]; back = $('.band-head .back') || $('[data-swipe-back]');
      if (t.clientX < 30 && back && e.touches.length === 1) { sx = t.clientX; sy = t.clientY; dx = 0; vel = 0; locked = false; lastX = t.clientX; lastT = e.timeStamp; } else sx = null;
    }, { passive: true });
    addEventListener('touchmove', e => {
      if (sx === null) return; const t = e.touches[0]; dx = t.clientX - sx;
      if (!locked) {
        if (Math.abs(t.clientY - sy) > Math.abs(dx) && Math.abs(t.clientY - sy) > 8) { sx = null; return; }
        if (dx < 8) return;
        locked = true; const m = main(); m.style.transition = 'none'; m.style.willChange = 'transform, opacity';
      }
      const dt = e.timeStamp - lastT; if (dt > 0) vel = vel * .4 + (t.clientX - lastX) / dt * .6; lastX = t.clientX; lastT = e.timeStamp;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    const end = () => {
      if (sx === null) return; sx = null; if (raf) { cancelAnimationFrame(raf); raf = 0; }
      const m = main(); if (!locked) return;
      const w = innerWidth, go = back && (dx > w * .35 || (vel > .45 && dx > 40));
      if (go) {
        const ms = Math.round(Math.max(120, Math.min(260, (w - dx) / Math.max(vel, 1.2))));
        m.style.transition = `transform ${ms}ms cubic-bezier(.2,.7,.3,1), opacity ${ms}ms ease-out`;
        m.style.transform = `translate3d(${w}px,0,0)`; m.style.opacity = '.6'; Sound.click();
        setTimeout(() => { m.style.transition = 'none'; m.style.willChange = ''; m.style.boxShadow = ''; this.swiped = true; this.go(back.getAttribute('href')); }, ms);
      } else {
        m.style.transition = 'transform .28s cubic-bezier(.2,.9,.3,1.15), opacity .28s, box-shadow .28s';
        m.style.transform = ''; m.style.opacity = ''; m.style.boxShadow = '';
        setTimeout(() => { if (sx === null) { m.style.transition = ''; m.style.willChange = ''; } }, 300);
      }
    };
    addEventListener('touchend', end); addEventListener('touchcancel', end);
  },
  /* Geluidstest in het ouderportaal: laat zien wat werkt en wat niet */
  soundTest(btn, box) {
    box.hidden = false; box.innerHTML = '';
    const row = (txt, ok) => { const li = document.createElement('li'); li.className = ok === true ? 'ok' : ok === false ? 'nok' : ''; li.innerHTML = txt; box.appendChild(li); return li; };
    // alles hieronder start direct in de tik
    Sound.init(); AudioFix.unlock();
    const st = Sound.ctx ? Sound.ctx.state : 'geen';
    const on = Store.data.settings.sound !== false;
    Sound.ctx && on ? (Sound.tone(523, .25, 'sine', .2), Sound.tone(784, .35, 'sine', .2, .25)) : 0;
    row(`<b>1. Piepjes</b> (spelgeluiden): ${on ? (Sound.ctx ? 'afgespeeld' : 'niet ondersteund') : 'staan UIT bij Geluidjes'} <small>(audio: ${st})</small>`, on && !!Sound.ctx);
    const r2 = row('<b>2. Geluidsbestand</b>: bezig...');
    setTimeout(() => AudioFix.beepFile().then(() => { r2.innerHTML = '<b>2. Geluidsbestand</b>: afgespeeld'; r2.className = 'ok'; }).catch(err => { r2.innerHTML = `<b>2. Geluidsbestand</b>: geblokkeerd (${esc(err && err.name || 'fout')})`; r2.className = 'nok'; }), 900);
    const r3 = row('<b>3. Voorleesstem</b>: wordt zo afgespeeld...');
    setTimeout(() => { Speech.speak('Hallo! Ik ben Olli de uil. Hoor je mij?', 'nl-NL', .9, btn);
      const t0 = Date.now(), iv = setInterval(() => { if (AudioFix.el && AudioFix.el.src.startsWith('blob:') && !AudioFix.el.paused) { r3.innerHTML = '<b>3. Voorleesstem</b>: spreekt nu'; r3.className = 'ok'; clearInterval(iv); } else if (Date.now() - t0 > 120000) { r3.innerHTML = '<b>3. Voorleesstem</b>: lukte niet'; r3.className = 'nok'; clearInterval(iv); } }, 300); }, 2000);
    row('<small>Hoor je 1 en 2 niet? Dan staat het geluid van het apparaat uit of zacht (iPhone/iPad: ook de stille modus).</small>');
    const ua = navigator.userAgent, where = /iPhone|iPod/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'onbekend';
    row(`<small>Apparaat: ${where} · ${/CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : 'andere browser'}${window.top !== window ? ' · binnen een app/venster' : ''}</small>`);
  },
  /* Richting van de schermovergang */
  direction(view) {
    const depth = { welkom: 0, aanmelden: 0, inloggen: 0, wachtwoord: 0, 'nieuw-wachtwoord': 0, profiles: 0, home: 1, games: 1, shop: 1, badges: 1, parents: 1, subject: 2, play: 3, daily: 3, review: 3, game: 3, toets: 2, lezen: 2, pauze: 2, doorstroom: 2, avontuur: 2, stad: 2, speelhuis: 2, samen: 2, klas: 2, kamer: 2 };
    const tabs = ['home', 'games', 'shop', 'badges', 'parents'];
    const prev = this.prevView; if (!prev) return 'fade';
    const d0 = depth[prev] ?? 1, d1 = depth[view] ?? 1;
    if (prev === view) return 'fade';
    /* van de landingspagina of het inloggen de app in (en weer terug) */
    if (d0 === 0 && d1 > 0) return 'app';
    if (d0 > 0 && d1 === 0) return 'exit';
    if (d0 === 0 && d1 === 0) return 'fade';
    if (d0 === 1 && d1 === 1) return tabs.indexOf(view) > tabs.indexOf(prev) ? 'fwd' : 'back';
    if (d1 > d0) return d1 === 3 ? 'up' : 'fwd';
    if (d1 < d0) return d0 === 3 ? 'down' : 'back';
    return 'fade';
  },
  /* kleur van de balk bovenin (tijd, batterij) gelijk aan de lucht van de pagina */
  topColor(sk) {
    const sc = Art.SCENES[sk] || Art.SCENES.kaart, tod = document.body.dataset.tod;
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
    let c = hex(sc[0]);
    if (tod === 'nacht') c = mix(c, [20, 22, 80], .4); else if (tod === 'avond') c = mix(c, [255, 120, 60], .16);
    const col = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
    document.documentElement.style.setProperty('--top', col);
    const bg = getComputedStyle(document.body).backgroundColor || col; document.documentElement.style.background = $('#navwrap .bottomnav') ? `linear-gradient(${bg} 50%, #fff 50%)` : bg;
    /* een vaste strook helemaal bovenaan: iOS neemt de kleur van de statusbalk over van wat bovenaan vast in beeld staat */
    let tb = document.getElementById('topbar');
    if (!tb) { tb = document.createElement('div'); tb.id = 'topbar'; tb.setAttribute('aria-hidden', 'true'); document.body.prepend(tb); }
    tb.style.background = bg;
    const tc = $('meta[name=theme-color]'); if (tc) tc.content = bg;
  },
  route() {
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    const p = Store.profile, [view, a, b] = (location.hash.slice(2) || 'home').split('/');
    /* niet ingelogd: eerst de landingspagina */
    const PUB = ['welkom', 'aanmelden', 'inloggen', 'wachtwoord', 'nieuw-wachtwoord', 'beheer'];
    if (Cloud.on && !Cloud.ready) return;
    if (Cloud.on && !Cloud.user && !PUB.includes(view)) return this.go(view === 'profiles' ? '#/inloggen' : '#/welkom');
    if (!p && view !== 'profiles' && !PUB.includes(view)) return this.go('#/welkom');
    if (p) this.touchStreak();
    const focus = (view === 'kleuter' && !!a) || ['play', 'daily', 'review', 'game', 'pauze'].includes(view) || (view === 'avontuur' && a === 'speel') || (view === 'toets' && a === 'start') || (view === 'doorstroom' && ['lezen', 'taal', 'rekenen'].includes(a));
    const fn = { beheer: this.vBeheer, welkom: this.vWelkom, aanmelden: this.vAanmelden, inloggen: this.vInloggen, wachtwoord: this.vWachtwoord, 'nieuw-wachtwoord': this.vNieuwWachtwoord, profiles: this.vProfiles, home: this.vHome, subject: this.vSubject, play: this.vPlay, daily: this.vDaily, review: this.vReview, games: this.vGames, game: this.vGame, shop: this.vShop, kamer: this.vRoom, badges: this.vBadges, parents: this.vParents, toets: this.vToets, lezen: this.vLezen, pauze: this.vPauze, doorstroom: this.vDoorstroom, avontuur: this.vAvontuur, stad: this.vStad, kleuter: (m, a, b) => this.vKleuter(m, a, b) }[view] || this.vHome;
    const dir = this.direction(view);
    this.prevView = view;
    if (view !== 'parents') this.parentOk = false;
    this.say = null; Speech.stop();
    document.body.dataset.tod = dayPart().key;
    const render = () => {
      document.body.dataset.view = view;
      const showHud = p && view !== 'profiles' && !PUB.includes(view), showNav = showHud && !focus && view !== 'parents';
      $('#hudwrap').innerHTML = showHud ? this.hud(p) : ''; $('#hudwrap').classList.remove('away'); $('#navwrap').classList.remove('away');
      if (showHud) this.bindHud();
      if (showNav) this.setNav(view); else $('#navwrap').innerHTML = '';
      const sk = view === 'subject' ? a : view === 'play' && TOPIC[a] ? TOPIC[a].s : view === 'games' || view === 'game' ? 'spellen' : view === 'parents' ? 'ouders' : 'kaart';
      this.scene(sk);
      this.topColor(sk);
      const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = '';
      Scroller.to(0);
      fn.call(this, m, a, b);
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* onder een laadscherm: direct opbouwen, zonder overgang (het laadscherm vervaagt daarna zelf) */
    if (this.underCover) { this.underCover = false; this.backIn(); render(); this.started = true; return; }
    /* terug gegaan (vegen of de terugknop van de telefoon): de nieuwe pagina komt rustig binnen, zonder tweede schuif */
    const bi = this.started && !calm ? this.backIn() : (this.backIn(), '');
    if (bi) { render(); const m = $('#main'); m.classList.remove('enter-fwd', 'enter-back', 'enter-up', 'enter-down', 'enter-fade', 'enter-app', 'enter-exit', 'enter-swiped'); void m.offsetWidth; m.classList.add(bi); this.started = true; return; }
    if (this.started && !calm && document.startViewTransition) {
      document.documentElement.dataset.dir = dir;
      try { const vt = document.startViewTransition(render); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(x => x && x.catch(() => { })); } catch (e) { render(); }
    } else {
      render();
      if (this.started && !calm) { const m = $('#main'); m.classList.remove('enter-fwd', 'enter-back', 'enter-up', 'enter-down', 'enter-fade', 'enter-app', 'enter-exit', 'enter-swiped'); void m.offsetWidth; m.classList.add('enter-' + dir); }
    }
    this.started = true;
  },
  setNav(view) {
    const items = [['home', 'Kaart', 'kaart', '#/home'], ['games', 'Spellen', 'spellen', '#/games'], ['shop', 'Mijn figuur', 'figuur', '#/shop'], ['badges', 'Prijzen', 'prijzen', '#/badges'], ['parents', 'Ouders', 'ouders', '#/parents']];
    const act = view === 'subject' ? 'home' : view === 'kamer' ? 'shop' : view, i = items.findIndex(x => x[0] === act), p = Store.profile;
    const cheap = Math.min(...Object.entries(SHOP).flatMap(([k, c]) => c.items.filter(([id]) => !p.owned.includes(k + ':' + id)).map(x => x[1])));
    if (act === 'badges') p.badgesSeen = p.badges.length;
    if (act === 'shop') p.shopSeen = p.coins;
    if (act === 'shop' && (location.hash === '#/shop' || location.hash.startsWith('#/shop/vandaag'))) p.shopDay = Winkel.localDay();
    const dots = { home: p.daily !== today(), shop: (p.coins >= cheap && p.coins > (p.shopSeen || 0)) || Winkel.unseen(p), badges: p.badges.length > (p.badgesSeen || 0) };
    let nav = $('#navwrap .bottomnav');
    if (!nav) {
      $('#navwrap').innerHTML = `<button class="nav-tog" id="navtog" aria-label="Menu in- of uitklappen"><i class="nt-open">${Ico.menu}</i><i class="nt-close">${Ico.inklap}</i><span>Menu</span></button><nav class="bottomnav" aria-label="Menu"><a class="nav-brand" href="#/home" aria-label="Slimzy">${Art.owl('happy', 44)}<b>Slimzy<small>spelend leren</small></b></a><div class="nav-scroll"><span class="nav-ind"></span>${items.map(([v, l, ic, h]) => `<a href="${h}" data-v="${v}"><i>${ic.startsWith('<') ? ic : Art.icons[ic]}<b class="dot"></b></i><span>${l}</span></a>`).join('')}</div>
        <button class="nav-more" aria-label="Meer knoppen"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></nav>`;
      nav = $('#navwrap .bottomnav');
      /* schuifbaar menu: rand en pijltje laten zien dat er meer knoppen zijn */
      const sc = $('.nav-scroll', nav), more = $('.nav-more', nav);
      const edges = () => { const over = sc.scrollWidth > sc.clientWidth + 2, end = sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4; nav.classList.toggle('scrolly', over); nav.classList.toggle('at-end', over && end); nav.classList.toggle('at-start', sc.scrollLeft <= 4); };
      sc.addEventListener('scroll', edges, { passive: true }); addEventListener('resize', edges);
      more.onclick = () => { Sound.click(); sc.scrollBy({ left: nav.classList.contains('at-end') ? -sc.scrollWidth : sc.clientWidth * .7, behavior: 'smooth' }); };
      this._navEdges = edges;
      requestAnimationFrame(() => { edges(); if (nav.classList.contains('scrolly')) { let seen = false; try { seen = sessionStorage.getItem('slimzy-nav-hint'); sessionStorage.setItem('slimzy-nav-hint', '1'); } catch (e) { } if (!seen) { setTimeout(() => sc.scrollTo({ left: 70, behavior: 'smooth' }), 900); setTimeout(() => sc.scrollTo({ left: 0, behavior: 'smooth' }), 1700); } } });
      /* liggende tablet: menuknop links bovenin, het menu klapt eronder uit als lijst */
      $('#navtog').onclick = () => { const w = $('#navwrap'); w.classList.toggle('mini'); Sound.click(); };
      if (!this._navDoc) { this._navDoc = true; document.addEventListener('pointerdown', e => { const w = $('#navwrap'); if (w && !w.contains(e.target)) w.classList.add('mini'); }); }
    }
    $('#navwrap').classList.add('mini');
    nav.style.setProperty('--i', Math.max(0, i));
    nav.classList.toggle('noind', i < 0);
    $$('a', nav).forEach(x => { const on = x.dataset.v === act; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); x.classList.toggle('has-dot', !!dots[x.dataset.v] && !on); });
    /* het lichte vlakje onder de actieve knop, en die knop in beeld schuiven */
    requestAnimationFrame(() => {
      const a = $('a.on', nav), ind = $('.nav-ind', nav), sc = $('.nav-scroll', nav); if (!sc) return;
      if (a && ind) { ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; }
      if (a && (a.offsetLeft < sc.scrollLeft || a.offsetLeft + a.offsetWidth > sc.scrollLeft + sc.clientWidth)) sc.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' });
      if (this._navEdges) this._navEdges();
    });
  },

  /* ---------- HUD & navigatie ---------- */
  hud(p) {
    const L = levelInfo(p.xp);
    return `<header class="hud-top">
      <a href="#/shop" class="me" aria-label="Mijn figuur">${Art.kidHead(p.look, 46)}
        <span class="me-info"><b>${esc(p.name)}</b><span class="xpbar" title="${L.cur}/${L.need} XP"><span style="width:${L.cur / L.need * 100}%"></span></span></span>
        <span class="lvl-badge" title="Level">${L.level}</span></a>
      <div class="pills">
        <span class="pill" title="Munten"><i>${Art.icons.munt}</i><b id="tcoins">${p.coins}</b></span>
        <span class="pill" title="Sterren"><i>${Art.icons.ster}</i><b>${totalStars(p)}</b></span>
        <span class="pill hide-s" title="Dagen op rij"><i>${Art.icons.vuur}</i><b>${p.streak.count}</b></span>
        <button class="round-btn" id="snd" aria-label="Voorlezen" title="Voorlezen">${Art.icons.geluid}</button>
        ${typeof Klas !== 'undefined' && Klas.allowed() ? `<a class="round-btn klas-btn ${location.hash.startsWith('#/klas') ? 'on' : ''}" href="${location.hash.startsWith('#/klas') ? '#/home' : '#/klas'}" aria-label="${location.hash.startsWith('#/klas') ? 'Klasmodus uitzetten' : Klas.teaches() ? 'Klas: lesgeven of meedoen' : 'Klas: meedoen met de les'}" title="${location.hash.startsWith('#/klas') ? 'Klasmodus uit' : 'Klas'}">${Ico.bord}</a>` : ''}
      </div></header>`;
  },
  nav(view) {
    const items = [['home', 'Kaart', 'kaart', '#/home'], ['games', 'Spellen', 'spellen', '#/games'], ['shop', 'Mijn figuur', 'figuur', '#/shop'], ['badges', 'Prijzen', 'prijzen', '#/badges'], ['parents', 'Ouders', 'ouders', '#/parents']];
    const act = view === 'subject' ? 'home' : view;
    return `<nav class="bottomnav">${items.map(([v, l, ic, h]) => `<a href="${h}" class="${act === v ? 'on' : ''}"><i>${Art.icons[ic]}</i><span>${l}</span></a>`).join('')}</nav>`;
  },
  bindHud() { $('#snd').onclick = e => this.readAloud(e.currentTarget); },
  /* Luidspreker bovenin: lees voor wat er op het scherm staat */
  readAloud(btn) {
    if (Speech.busy) { Speech.stop(); return; }
    if (typeof this.say === 'function') return this.say(btn);
    if (typeof this.say === 'string') return Speech.speak(this.say, 'nl-NL', .9, btn);
    const m = $('#main'), el = $('.dialog', document) || $('.overlay .panel', m) || $('.qtext', m) || $('.game-intro', m) || $('.band-head .bh-txt', m) || m;
    let t = el.innerText || el.textContent || '';
    const bq = $('.bq', m); if (bq && !$('.overlay', m)) t = bq.innerText;
    Speech.speak(t.replace(/\n+/g, '. '), 'nl-NL', .9, btn);
  },
  updateTop() {
    const p = Store.profile; if (!p || !$('.hud-top')) return;
    const L = levelInfo(p.xp), c = $('#tcoins');
    if (c && +c.textContent !== p.coins) { c.textContent = p.coins; c.parentNode.classList.remove('bump'); void c.offsetWidth; c.parentNode.classList.add('bump'); }
    $('.xpbar span').style.width = (L.cur / L.need * 100) + '%';
    $('.lvl-badge').textContent = L.level;
  },

  /* ---------- Data ---------- */
  day() { const p = Store.profile, d = today(); return p.days[d] || (p.days[d] = { q: 0, r: 0, t: 0 }); },
  touchStreak() {
    const p = Store.profile, d = today(), y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    if (p.streak.last && p.streak.last !== d && p.streak.last !== y) p.streak.count = 0;
  },
  recordAnswer(tid, ok, q) {
    const p = Store.profile, d = today();
    if (p.streak.last !== d) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      p.streak.count = p.streak.last === y ? p.streak.count + 1 : 1; p.streak.last = d;
      if (p.streak.count > 1) toast(`${Ico.mini('vuur')} ${p.streak.count} dagen op rij! Ga zo door!`);
    }
    const day = this.day(); day.q++; if (ok) day.r++;
    if (tid) { const st = p.stats[tid] || (p.stats[tid] = { r: 0, w: 0, n: 0, t: 0 }); ok ? st.r++ : st.w++; }
    if (!ok && tid && !q._review) { const { _topic, ...clean } = q; p.mistakes.unshift({ tid, q: clean }); p.mistakes = p.mistakes.slice(0, 40); }
    if (ok && q._review) p.mistakes = p.mistakes.filter(m => m.q.q !== q.q || m.q.answer !== q.answer);
    Store.save();
  },
  addReward(coins, xp) {
    const p = Store.profile, before = levelInfo(p.xp).level;
    p.coins += coins; p.xp += xp;
    const after = levelInfo(p.xp).level;
    if (after > before) { p.coins += 20; setTimeout(() => { toast(`${Ico.mini('medaille')} Level ${after}! Je krijgt 20 munten extra!`); Sound.win(); }, 900); }
    Store.save();
  },
  checkBadges() {
    const p = Store.profile; let delay = 1500;
    BADGES.forEach(([id, ic, name, , test]) => {
      if (!p.badges.includes(id) && test(p)) { p.badges.push(id); setTimeout(() => { toast(`${Ico.mini('rozet')} Nieuwe prijs: <b>${name}</b>`); Sound.coin(); }, delay); delay += 2800; }
    });
    Store.save();
  },

  /* ---------- Profielen & figuur maken ---------- */
  vProfiles(m) {
    const ps = Store.data.profiles;
    m.innerHTML = `
      <div class="logo-wrap pop-in">${Art.owl('cheer', 120)}<h1 class="logo">Slimzy</h1><p class="logo-sub">Spelend leren voor groep 1 t/m 8</p></div>
      <div class="panel">
        <h2>Wie gaat er spelen?</h2>
        <div class="profile-grid">
          ${ps.map(p => `<button class="profile-card" data-id="${p.id}"><span class="pc-av">${Art.kid(p.look, 92)}</span><b>${esc(p.name)}</b><small>${grpName(p.group)} · Level ${levelInfo(p.xp).level}</small></button>`).join('')}
          ${Store.kidsFull ? `<div class="profile-card add full" aria-disabled="true"><span class="plus">${Store.maxKids}</span><b>Maximaal ${Store.maxKids} kinderen</b><small>per account</small></div>` : `<button class="profile-card add" id="add"><span class="plus">+</span><b>Nieuwe speler</b><small>${(n => `Nog ${n} ${n === 1 ? 'plek' : 'plekken'} vrij (max. ${Store.maxKids})`)(Store.maxKids - Store.data.profiles.length)}</small></button>`}
        </div>
      </div><div id="newp"></div>`;
    $$('.profile-card[data-id]', m).forEach(b => b.onclick = () => { Store.data.current = b.dataset.id; Store.save(); this.go('#/home'); });
    if ($('#add', m)) $('#add', m).onclick = () => this.creator($('#newp', m));
    if (!ps.length) this.creator($('#newp', m));
  },
  creator(el) {
    if (Store.kidsFull) { el.innerHTML = `<div class="panel center pop-in"><h2>Maximaal ${Store.maxKids} kinderen</h2><p class="muted">Op één account kunnen maximaal ${Store.maxKids} kinderen oefenen. Wil je een ander kind toevoegen? Verwijder dan eerst een speler in het ouderportaal.</p></div>`; return; }
    const L = Art.defaultLook(); let group = 5;
    const sw = (key, list) => `<div class="swatches" data-k="${key}">${list.map(c => `<button class="sw ${L[key] === c ? 'on' : ''}" data-v="${c}" style="--sw:${c}" aria-label="kleur"></button>`).join('')}</div>`;
    el.innerHTML = `<div class="panel creator pop-in">
      <div class="cr-preview"><div id="crk">${Art.kid(L, 190)}</div></div>
      <div class="cr-form">
        <h2>Maak je eigen figuur</h2>
        <label class="lbl" for="pname">Hoe heet je?</label><input id="pname" class="field" maxlength="16" placeholder="Je voornaam" autocomplete="off">
        <label class="lbl">In welke groep zit je?</label>
        <div class="chips" id="pgroup">${[2, 3, 4, 5, 6, 7, 8].map(g => `<button data-g="${g}" class="chipbtn ${g === group ? 'on' : ''}">${grpName(g)}</button>`).join('')}</div>
        <label class="lbl" for="pcode">Geheime inlogcode <small class="muted">(4 cijfers, mag je overslaan)</small></label><input id="pcode" class="field" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="Bijvoorbeeld 1234" autocomplete="off">
        <label class="lbl">Huidskleur</label>${sw('skin', Art.SKIN)}
        <label class="lbl">Haar</label><div class="chips" id="phair">${Art.HAIR.map(([v, l]) => `<button data-v="${v}" class="chipbtn ${L.hair === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <label class="lbl">Haarkleur</label>${sw('hairColor', Art.HAIRC)}
        <label class="lbl">Shirt</label>${sw('shirt', Art.SHIRT)}
        <button class="btn primary big" id="pmake">Klaar, op avontuur!</button>
      </div></div>`;
    const redraw = () => { $('#crk', el).innerHTML = Art.kid(L, 190); };
    $$('.swatches', el).forEach(w => $$('.sw', w).forEach(b => b.onclick = () => { L[w.dataset.k] = b.dataset.v; $$('.sw', w).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); redraw(); }));
    $$('#phair button', el).forEach(b => b.onclick = () => { L.hair = b.dataset.v; $$('#phair button', el).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); redraw(); });
    $$('#pgroup button', el).forEach(b => b.onclick = () => { group = +b.dataset.g; $$('#pgroup button', el).forEach(x => x.classList.toggle('on', x === b)); });
    $('#pmake', el).onclick = () => {
      const name = $('#pname', el).value.trim();
      if (!name) { const f = $('#pname', el); f.classList.add('shake'); f.focus(); setTimeout(() => f.classList.remove('shake'), 500); return; }
      const code = $('#pcode', el).value.trim();
      if (code && !/^\d{4}$/.test(code)) { const f = $('#pcode', el); f.classList.add('shake'); f.focus(); setTimeout(() => f.classList.remove('shake'), 500); toast('Een inlogcode heeft precies 4 cijfers.'); return; }
      if (Store.kidsFull) { toast(`Er kunnen maximaal ${Store.maxKids} kinderen op één account.`); return; }
      const p = Store.newProfile(name, group, ''); p.look = { ...L }; p.owned = []; if (code) p.code = code; Store.save();
      this.go('#/home');
    };
    scrollToEl(el, 'start', 10);
  },

  /* ---------- Kaart (home) ---------- */
  vHome(m) {
    const p = Store.profile, d = p.days[today()] || { q: 0, r: 0 }, goal = 30, dp = dayPart(), tip = pick(TIPS);
    const greet = dp.greet;
    const dailyDone = p.daily === today();
    const stars = Object.fromEntries(SUBJECTS.map(s => { const ts = topicsFor(s.id, p.group); return [s.id, [ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0), ts.length * 3]]; }));
    m.innerHTML = `
      <div class="home">
        <aside class="home-side">
          <button class="owl-talk" id="owl" aria-label="Laat Olli praten">${Art.owl(dp.key === 'nacht' ? 'think' : 'happy', 96)}<div class="speech"><b>${greet} ${esc(p.name)}!</b>
            <span class="tod tod-${dp.key}"><em>${Ico[dp.icon] || ''}</em> ${dp.label} · <span id="clock">${dp.clock}</span></span>
            <span class="say">${dp.line}</span><span class="tip">${tip}</span><i class="say-ic">${Art.icons.speaker}</i></div></button>
          <button class="quest ${dailyDone ? 'done' : ''}" id="daily" ${dailyDone ? 'disabled' : ''}>
            <span class="q-ic">${dailyDone ? Art.icons.ster : Art.icons.cadeau}</span>
            <span class="q-txt"><b>${dailyDone ? 'Dagopdracht klaar!' : 'Dagopdracht'}</b><small>${dailyDone ? 'Morgen wacht er een nieuwe.' : '8 vragen · +30 munten · +50 XP'}</small></span>
            ${dailyDone ? '' : '<span class="go">Start</span>'}</button>
          ${(() => { const sp = Winkel.today().special, has = p.owned.includes(Winkel.key(sp)), nw = Winkel.unseen(p);
            return `<a class="quest nieuw" href="#/shop/vandaag" id="nieuw"><span class="q-ic">${Winkel.icon(sp, p.look)}</span><span class="q-txt"><b>Nieuw vandaag${nw ? '<em class="nw-badge">Nieuw</em>' : ''}</b><small>${esc(sp.label)} · ${has ? 'Heb je al!' : `<i class="q-coin">${Art.icons.munt}</i>${sp.price} munten`}</small></span><span class="go">Kijk</span></a>`; })()}
          ${typeof Speelhuis !== 'undefined' && Speelhuis.todayCard ? Speelhuis.todayCard(p) : ''}
          <div class="goal-card"><div class="goal-top"><b>Dagdoel</b><span>${Math.min(d.q, goal)}/${goal} vragen</span></div><div class="goalbar"><span style="width:${Math.min(100, d.q / goal * 100)}%"></span></div></div>
          ${this.installEvt ? `<button class="quest small install" id="inst"><span class="q-ic">${Art.icons.cadeau}</span><span class="q-txt"><b>Zet Slimzy op je beginscherm</b><small>Dan open je het als echte app</small></span></button>` : ''}
          <a class="quest small" href="#/review"><span class="q-ic">${Art.icons.ster}</span><span class="q-txt"><b>Fouten oefenen</b><small>${p.mistakes.length ? p.mistakes.length + ' vragen om nog eens te proberen' : 'Nog geen fouten. Knap!'}</small></span></a>
        </aside>
        <section class="map-wrap">${Art.map(stars, p.look)}</section>
      </div>
      <div class="island-btns">${SUBJECTS.map(s => `<a href="#/subject/${s.id}" class="isl-btn" style="--c:${s.color}"><i>${Art.icons[s.id]}</i><b>${s.name}</b><small>${Ico.mini('ster')} ${stars[s.id][0]}/${stars[s.id][1]}</small></a>`).join('')}
        <a href="#/games" class="isl-btn" style="--c:#e84393"><i>${Art.icons.spellen}</i><b>Spellen</b><small>${GAMES.length} spellen</small></a></div>`;
    if (!dailyDone) $('#daily', m).onclick = () => this.go('#/daily');
    const sayOwl = (btn, quiet) => { const n = dayPart(); Speech.speak(`${n.greet} ${p.name}! ${n.label}. Het is nu ${n.words}. ${n.line} ${tip}`, 'nl-NL', .9, btn, quiet); };
    this.say = sayOwl;
    $('#owl', m).onclick = () => { if (Speech.busy) Speech.stop(); else sayOwl($('#owl', m)); };
    const iv = setInterval(() => { const c = $('#clock', m); if (c) c.textContent = dayPart().clock; }, 15000);
    this.cleanup = () => clearInterval(iv);
    const inst = $('#inst', m); if (inst) inst.onclick = async () => { const e = this.installEvt; this.installEvt = null; e.prompt(); try { await e.userChoice; } catch (x) { } this.route(); };
    $$('.isl', m).forEach(g => { g.onclick = () => { Sound.click(); this.go(g.dataset.go); }; g.onkeydown = e => { if (e.key === 'Enter') this.go(g.dataset.go); }; });
  },

  /* ---------- Eiland: levelpad ---------- */
  vSubject(m, sid) {
    const p = Store.profile, s = SUBJECTS.find(x => x.id === sid); if (!s) return this.go('#/home');
    const showAll = SS.get('showAll') === '1';
    const ts = topicsFor(sid, p.group, showAll);
    const got = ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0);
    const open = this.openTopics(ts, p);
    const next = ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 1 && this.inGroup(t, p)) || ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 3 && this.inGroup(t, p)) || ts[0];
    /* compact slingerpad: rijen van links naar rechts, dan terug, passend op elk scherm */
    const W = Math.min(1100, Math.max(300, (m.clientWidth || innerWidth) - 32));
    const small = W < 520, cols = small ? 2 : Math.max(3, Math.min(6, Math.floor(W / 185))), pad = small ? 54 : 80;
    const cw = (W - pad * 2) / Math.max(1, cols - 1), rowGap = small ? 206 : 196, top = 128;
    const pts = ts.map((_, i) => { const r = Math.floor(i / cols), c = i % cols, cc = r % 2 ? cols - 1 - c : c; return [pad + cc * cw, top + r * rowGap + (!small && c % 2 ? 22 : 0), r]; });
    const H = (pts.length ? pts[pts.length - 1][1] : top) + 150;
    /* één stukje pad per stap van opdracht naar opdracht; daarlangs komen voetstappen */
    /* een kronkelpad vol bochten: we nemen een eenvoudige grondlijn en laten het pad daar als een slang omheen slingeren.
       Bij de opdrachten zelf loopt het pad recht in, zodat het netjes bij de knop aankomt. */
    const amp = small ? 17 : 22, wave = small ? 52 : 62;
    const wiggle = (c, flip) => {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = c, B = t => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]; };
      const raw = Array.from({ length: 121 }, (_, k) => B(k / 120)), len = [0];
      for (let k = 1; k < raw.length; k++) len.push(len[k - 1] + Math.hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1]));
      const L = len[len.length - 1], waves = Math.max(2, Math.round(L / wave)), P = [];
      for (let k = 0; k < raw.length; k += 3) {
        const a = raw[Math.max(0, k - 1)], b = raw[Math.min(raw.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, u = len[k] / L;
        const off = amp * Math.sin(u * waves * Math.PI) * Math.min(1, Math.sin(u * Math.PI) * 2.2) * flip;
        P.push([raw[k][0] - dy / n * off, raw[k][1] + dx / n * off]);
      }
      const f = v => v.toFixed(1); let d = `M ${f(P[0][0])} ${f(P[0][1])}`;
      for (let k = 0; k < P.length - 1; k++) {
        const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
        d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
      }
      return d;
    };
    const segs = pts.slice(1).map(([x, y, r], j) => {
      const [px, py, pr] = pts[j], flip = j % 2 ? -1 : 1;
      if (pr === r) { const d = (x - px) / 3; return wiggle([px, py, px + d, py, x - d, y, x, y], flip); }
      const side = x > W / 2 ? 1 : -1, b = (small ? 26 : Math.min(pad + 10, 90)) * side;
      return wiggle([px, py, px + b, py + 30, x + b, y - 30, x, y], flip);
    });
    const nextIdx = ts.indexOf(next);
    m.innerHTML = `${head(s.name + '-eiland', `${Ico.mini('ster')} ${got} van de ${ts.length * 3} sterren verzameld`, Art.icons[sid], s.color)}
      <div class="isl-tools"><label class="toggle"><input type="checkbox" id="all" ${showAll ? 'checked' : ''}> Laat ook oefeningen van andere groepen zien</label>
      <button class="btn small lock-help" id="locktalk"><i>${Art.owl('happy', 30)}</i> Hoe werken de slotjes?</button></div>
      <div class="levelpath ${small ? 'small' : ''}" style="height:${H}px;width:${W}px;--c:${s.color}">
        <svg class="lp-line" viewBox="0 0 ${W} ${H}">${segs.map(d => `<path class="lp-edge" d="${d}"/>`).join('')}${segs.map((d, j) => `<path class="lp-seg ${j < nextIdx ? 'done' : ''}" d="${d}"/>`).join('')}<g class="lp-steps"></g></svg>
        ${ts.map((t, i) => { const st = p.stars[t.id] || 0, [x, y] = pts[i], out = !this.inGroup(t, p), locked = !open.has(t.id);
          return `<a class="lvl-node ${st === 3 ? 'gold' : ''} ${out ? 'out' : ''} ${locked ? 'locked' : ''}" href="${locked ? '#/subject/' + sid : '#/play/' + t.id}" data-lock="${locked ? esc(open.prev[t.id] || '') : ''}" style="left:${x}px;top:${y}px">
            ${locked ? `<span class="ln-lock">${Ico.slot}</span>` : ''}
            ${t === next ? `<span class="here">${Art.kidHead(p.look, 52)}</span>` : ''}
            <span class="ln-btn"><span class="ln-ic">${Art.topic[t.id] || t.icon}</span></span>
            <span class="ln-stars">${[1, 2, 3].map(k => `<i class="${k <= st ? 'on' : ''}">${Art.icons.ster}</i>`).join('')}</span>
            <span class="ln-name">${t.name}</span></a>`; }).join('')}
      </div>
      <div class="panel island-games"><h3>Spellen op dit eiland</h3><div class="mini-games">${GAMES.filter(gm => gm.subjects.includes(sid)).map(gm => `<a class="mini-game" href="#/game/${gm.id}" style="--c:${gm.color}"><i>${Art.game[gm.id]}</i><b>${gm.name}</b></a>`).join('')}</div></div>`;
    $$('.lvl-node.locked', m).forEach(a => a.onclick = e => { e.preventDefault(); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake');
      const prevNode = $$('.lvl-node', m).find(x => x.querySelector('.ln-name')?.textContent === a.dataset.lock);
      this.coach([`Oei, <b>${a.querySelector('.ln-name').textContent}</b> zit nog op slot!`, `Haal eerst een voldoende bij <b>${a.dataset.lock}</b>. Dat is minstens 1 ster, dus 6 van de 10 goed. Dan gaat dit slotje open!`],
        { speakNow: true, done: 'Oké!', spot: i => i === 0 ? a : prevNode, scroll: false }); });
    const lt = $('#locktalk', m); if (lt) lt.onclick = () => this.lockTalk(m, sid, false);
    if ($('.lvl-node.locked', m) && !(p.lockTalk || {})[sid]) setTimeout(() => { if (document.body.dataset.view === 'subject' && location.hash === '#/subject/' + sid && !$('#coach')) this.lockTalk(m, sid, true); }, 700);
    $('#all', m).onchange = e => { SS.set('showAll', e.target.checked ? '1' : '0'); this.route(); };
    this.footsteps($('.lp-line', m));
    /* draai je het scherm, dan past het pad zich aan */
    let rw = W; const onRs = () => { const nw = Math.min(1100, Math.max(300, (m.clientWidth || innerWidth) - 32)); if (Math.abs(nw - rw) > 40 && document.body.dataset.view === 'subject') { rw = nw; this.route(); } };
    addEventListener('resize', onRs); const oldClean = this.cleanup; this.cleanup = () => { removeEventListener('resize', onRs); if (oldClean) oldClean(); };
    setTimeout(() => { const h = $('.here', m); if (h && h.getBoundingClientRect().top > innerHeight * .7) scrollToEl(h, 'center'); }, 300);
  },
  /* Olli de uil legt iets uit: hij praat (tekst verschijnt woord voor woord, snavel beweegt, en de stem leest voor).
     lines = lijst met zinnen; elke zin is een 'ballon'. opts.spot = element dat even oplicht. */
  coach(lines, opts = {}) {
    $('#coach')?.remove(); Speech.stop && Speech.stop();
    const el = h(`<div id="coach" class="coach" role="dialog" aria-live="polite">
      <div class="coach-card pop-in">
        <div class="coach-owl">${Art.owl('happy', 96)}</div>
        <div class="coach-bubble"><p class="coach-txt"></p>
          <div class="coach-row"><button class="btn small coach-say" aria-label="Voorlezen">${Ico.mini('luidspreker')}</button>
            <span class="coach-dots">${lines.length > 1 ? lines.map(() => '<i></i>').join('') : ''}</span>
            <button class="btn primary small coach-next"></button></div></div>
        <button class="coach-x" aria-label="Sluiten">×</button>
      </div></div>`);
    document.body.appendChild(el);
    let i = 0, timer = null, adv = null, voiced = false; /* Olli praat pas als je zelf op de luidspreker tikt */
    const txt = $('.coach-txt', el), nxt = $('.coach-next', el), say = $('.coach-say', el);
    const plain = x => x.replace(/<[^>]+>/g, '');
    const show = auto => {
      clearInterval(timer);
      const line = lines[i], words = line.split(' '); let k = 0;
      $$('.coach-dots i', el).forEach((d, j) => d.classList.toggle('on', j === i));
      nxt.textContent = i < lines.length - 1 ? 'Volgende' : (opts.done || 'Begrepen!');
      el.classList.add('typing'); txt.innerHTML = '';
      /* de tekst loopt mee met wat Olli zegt; praat hij niet (of nog niet), dan op de klok.
         Gemeten op tijd en niet per tik: zo raakt de tekst niet achter als het apparaat even druk is */
      const t0 = Date.now(), talks = voiced ? Speech.speak(plain(line), 'nl-NL', .9, say) : false;
      say.classList.toggle('hint', !voiced);
      const tick = () => {
        const f = Speech.spoken(), clock = Math.floor((Date.now() - t0) / 85);
        const want = f == null ? (talks && Speech.busy && Speech.voice !== 'apparaat' && Date.now() - t0 < 6000 ? Math.min(3, clock) : clock) : Math.ceil(f * words.length) + 2;
        if (want > k) { k = Math.min(words.length, want); txt.innerHTML = words.slice(0, k).join(' '); }
        if (k >= words.length) { clearInterval(timer); el.classList.remove('typing'); }
      };
      timer = setInterval(tick, 60); tick();
      if (voiced && lines[i + 1]) Speech.prefetch(plain(lines[i + 1])); /* volgende uitleg alvast maken terwijl je leest */
      /* vanzelf door naar de volgende uitleg: als Olli klaar is met praten (of, zonder stem, als je het rustig kon lezen) */
      clearInterval(adv);
      if (i < lines.length - 1 && opts.auto !== false) {
        let quiet = 0; const words2 = plain(line).split(' ').length;
        adv = setInterval(() => {
          if (!el.isConnected) return clearInterval(adv);
          const t = Date.now() - t0, speaking = talks && (Speech.busy || t < 600);
          if (speaking) { quiet = 0; return; }
          if (!quiet) quiet = Date.now();
          const minRead = talks ? words2 * 180 : Math.max(2600, words2 * 330 + 1200);
          if (k >= words.length && t > minRead && Date.now() - quiet > (talks ? 900 : 0)) { clearInterval(adv); i++; show(); }
        }, 150);
      }
      if (opts.spot) { const sp = typeof opts.spot === 'function' ? opts.spot(i) : opts.spot; $$('.spot').forEach(x => x.classList.remove('spot')); if (sp) { sp.classList.add('spot'); if (opts.scroll !== false) scrollToEl(sp, 'center'); } }
    };
    const onHash = () => close();
    const close = () => { removeEventListener('hashchange', onHash); clearInterval(timer); clearInterval(adv); Speech.stop && Speech.stop(); $$('.spot').forEach(x => x.classList.remove('spot')); el.classList.add('out'); setTimeout(() => el.remove(), 220); if (opts.onClose) opts.onClose(); };
    nxt.onclick = () => { if (i < lines.length - 1) { i++; show(false); } else close(); };
    say.onclick = () => { if (Speech.busy) { Speech.stop(); voiced = false; } else { voiced = true; show(); } };
    $('.coach-x', el).onclick = close;
    addEventListener('hashchange', onHash); /* ga je naar een ander scherm, dan gaat Olli ook weg */
    el.onclick = e => { if (e.target === el) close(); };
    show();
    return close;
  },
  /* uitleg over de slotjes op een eiland: de eerste keer vanzelf, daarna via de knop 'Hoe werken de slotjes?' */
  lockTalk(m, sid, auto) {
    const p = Store.profile, s = SUBJECTS.find(x => x.id === sid), first = $('.lvl-node:not(.locked):not(.out)', m), lock = $('.lvl-node.locked', m);
    const lines = [
      `Hoi ${esc(p.name)}! Welkom op het ${s.name}-eiland. Ik ben Olli, en ik leg je even uit hoe dit eiland werkt.`,
      `Zie je de opdrachten met een <b>slotje</b>? Die zijn nog dicht. Je speelt de opdrachten één voor één, en je volgt de voetstapjes.`,
      `Om een slotje open te maken haal je eerst een <b>voldoende</b> bij de opdracht ervoor. Een voldoende is minstens <b>1 ster</b>: dat is 6 van de 10 goed.`,
      `Lukt het niet meteen? Geen probleem! Probeer het gewoon nog een keer. Haal je een voldoende, dan gaat het volgende onderdeel open. Succes!`
    ];
    this.coach(lines, { speakNow: !auto, spot: i => i === 0 ? null : i === 1 || i === 2 ? (lock || first) : first, onClose: () => { p.lockTalk = p.lockTalk || {}; p.lockTalk[sid] = 1; Store.save(); } });
  },
  inGroup(t, p) { return p.group >= t.g[0] && p.group <= t.g[1]; },
  /* welke opdrachten op het eiland open zijn: de eerste altijd, daarna pas als je bij de vorige een voldoende (minstens 1 ster) hebt.
     Opdrachten waar je al sterren voor hebt blijven open. Oefeningen van andere groepen (extra) tellen niet mee in de volgorde. */
  openTopics(ts, p) {
    const open = new Set(), prev = {}; let last = null, ok = true;
    ts.forEach(t => {
      const st = p.stars[t.id] || 0;
      if (!this.inGroup(t, p)) { open.add(t.id); return; }
      if (ok || st > 0) open.add(t.id); else prev[t.id] = last ? last.name : '';
      ok = st >= 1; last = t;
    });
    open.prev = prev; return open;
  },
  /* voetstappen langs het pad: links en rechts om en om, in de looprichting gedraaid.
     Het stuk dat je al gelopen hebt is donkerder dan het stuk dat nog komt. */
  footsteps(svg) {
    if (!svg) return; const g = svg.querySelector('.lp-steps'), gap = 26, skip = 50;
    /* een blote voet (linkervoet, tenen naar boven); de rechtervoet is gespiegeld */
    const foot = '<path class="zool" d="M-1 -6.5 C4.5 -7.5 6.4 -3 5.3 2 C4.4 6.6 4.3 10.4 1 12.4 C-2.2 14 -5.4 11.4 -4.8 7.2 C-4.3 3.4 -6.4 -0.6 -5.4 -4 C-4.8 -6 -3.2 -6.4 -1 -6.5Z"/><circle cx="3.6" cy="-10.4" r="2.5"/><circle cx="0.2" cy="-11.6" r="1.9"/><circle cx="-2.7" cy="-10.8" r="1.6"/><circle cx="-4.8" cy="-9" r="1.35"/><circle cx="-6.2" cy="-6.8" r="1.1"/>';
    let side = 1, out = '';
    /* zelf rekenen in plaats van getTotalLength: dat werkt ook als de pagina nog niet zichtbaar is */
    svg.querySelectorAll('.lp-seg').forEach(seg => {
      /* het pad kan uit meerdere bochten bestaan: M x y, dan telkens C met 6 getallen */
      const nums = seg.getAttribute('d').match(/-?[\d.]+/g).map(Number), done = seg.classList.contains('done'), np = (nums.length - 2) / 6;
      const at = tt => { const k = Math.min(np - 1, Math.floor(tt * np)), t = tt * np - k, o = k * 6, [x0, y0, x1, y1, x2, y2, x3, y3] = nums.slice(o, o + 8), u = 1 - t;
        return [u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]; };
      const tab = [[0, 0]]; let L = 0, prev = at(0);
      for (let q = 1; q <= 160; q++) { const c = at(q / 160); L += Math.hypot(c[0] - prev[0], c[1] - prev[1]); tab.push([L, q / 160]); prev = c; }
      const tOf = l => { let q = 1; while (q < tab.length - 1 && tab[q][0] < l) q++; const [la, ta] = tab[q - 1], [lb, tb] = tab[q]; return ta + (tb - ta) * ((l - la) / ((lb - la) || 1)); };
      const n = Math.max(1, Math.floor((L - skip * 2) / gap)), st = (L - (n - 1) * gap) / 2;
      for (let k = 0; k < n; k++) {
        const t = tOf(st + k * gap), [ax, ay] = at(t), [bx, by] = at(Math.min(1, t + .01)), ang = Math.atan2(by - ay, bx - ax), a = { x: ax, y: ay };
        const ox = -Math.sin(ang) * 6.5 * side, oy = Math.cos(ang) * 6.5 * side, deg = ang * 180 / Math.PI + 90;
        out += `<g class="fs ${done ? 'done' : ''}" transform="translate(${(a.x + ox).toFixed(1)} ${(a.y + oy).toFixed(1)}) rotate(${deg.toFixed(1)})${side > 0 ? ' scale(-1 1)' : ''}">${foot}</g>`;
        side = -side;
      }
    });
    g.innerHTML = out;  
  },
  vPlay(m, tid) {
    const t = TOPIC[tid], p = Store.profile; if (!t) return this.go('#/home');
    const s = SUBJECTS.find(x => x.id === t.s), g = clamp(p.group, t.g[0], t.g[1]);
    /* mag je hier al spelen? En welke opdracht gaat hierna open? */
    const ts = topicsFor(t.s, p.group, true);
    const own = ts.filter(x => this.inGroup(x, p)), nx = own[own.indexOf(t) + 1];
    const q = new Quiz(m, { unlocks: this.inGroup(t, p) && nx ? nx.name : '', wasOpen: (p.stars[t.id] || 0) >= 1, title: t.name, icon: Art.topic[t.id] || t.icon, color: s.color, topicId: tid, count: p.group <= 3 ? 8 : 10, gen: (i, lvl) => t.gen(g, lvl), onQuit: () => this.go('#/subject/' + t.s) });
    this.cleanup = () => q.destroy();
  },
  vDaily(m) {
    const p = Store.profile;
    if (p.daily === today()) return this.go('#/home');
    const ts = shuffle(TOPICS.filter(t => p.group >= t.g[0] && p.group <= t.g[1]));
    const qs = Array.from({ length: 8 }, (_, i) => { const t = ts[i % ts.length], q = t.gen(p.group, 2); q._topic = t.id; q.q = `<small class="tag">${t.name}</small><br>` + q.q; return q; });
    const qz = new Quiz(m, { title: 'Dagopdracht', icon: Ico.cadeau, color: '#e84393', questions: qs, mode: 'daily', again: false, onQuit: () => this.go('#/home') });
    this.cleanup = () => qz.destroy();
  },
  vReview(m) {
    const p = Store.profile;
    if (!p.mistakes.length) {
      m.innerHTML = `<div class="panel center pop-in narrow">${Art.owl('cheer', 120)}<h2>Geen fouten om te oefenen!</h2><p>Fouten die je maakt komen hier terecht, zodat je ze nog een keer kunt proberen.</p><a class="btn primary" href="#/home">Terug naar de kaart</a></div>`;
      return;
    }
    p.reviewed = true; Store.save();
    const qs = p.mistakes.slice(0, 10).map(x => ({ ...x.q, _topic: x.tid, _review: true, options: x.q.options ? shuffle(x.q.options) : undefined }));
    const qz = new Quiz(m, { title: 'Fouten oefenen', icon: Ico.herhaal, color: '#6c5ce7', questions: qs, mode: 'review', onQuit: () => this.go('#/home') });
    this.cleanup = () => qz.destroy();
  },

  /* ---------- Spellen ---------- */
  vGames(m) {
    const p = Store.profile;
    m.innerHTML = `${head('Spellenpark', 'Speel, leer en verdien munten!', Art.icons.spellen, '#e84393')}
      ${typeof Samen !== 'undefined' ? `<a class="panel sm-gamecard" href="#/samen"><span class="sm-gc-art">${Art.kidHead(p.look, 54)}${Art.owl('cheer', 64)}${Art.kidHead({ ...Art.defaultLook(), shirt: '#ff6b6b' }, 54)}</span><span class="sm-gc-t"><b>Samen spelen</b><small>Race online tegen je klasgenoten</small></span><span class="btn play">Spelen</span></a>` : ''}
      ${typeof Speelhuis !== 'undefined' ? `<a class="panel sm-gamecard sh-gamecard" href="#/speelhuis"><span class="sm-gc-art sh-gc-art">${Art.kid(p.look, 52)}${Ico.huis}</span><span class="sm-gc-t"><b>Het Speelhuis</b><small>Even ontspannen en kletsen met vrienden</small></span><span class="sh-gc-cost"><i>${Art.icons.munt}</i>${p.huis && p.huis.left > 0 ? `${Math.ceil(p.huis.left / 60)} min` : 'vanaf 20'}</span></a>` : ''}
      <div class="game-grid">${GAMES.map(g => `<a class="game-card" href="#/game/${g.id}" style="--c:${g.color}">
        <span class="gc-top"><i>${Art.game[g.id]}</i></span>
        <span class="gc-body"><b>${g.name}</b><small>${g.desc}</small>
        <span class="gc-meta">${g.subjects.map(s => `<i title="${SUBJECTS.find(x => x.id === s).name}">${Art.icons[s]}</i>`).join('')}${p.gameBest[g.id] ? `<em>Record ${p.gameBest[g.id]}</em>` : ''}</span></span></a>`).join('')}</div>`;
  },
  vGame(m, gid) {
    const g = GAMES.find(x => x.id === gid); if (!g) return this.go('#/games');
    const p = Store.profile;
    m.innerHTML = `<div class="game-wrap" style="--c:${g.color}"><div class="game-head"><a href="#/games" class="round-btn back" aria-label="Terug">${Art.icons.terug}</a><i class="gh-ic">${Art.game[g.id]}</i><h2>${g.name}</h2><span class="best">Record ${p.gameBest[gid] || 0}</span></div><div id="stage" class="stage"></div></div>`;
    const stage = $('#stage', m);
    const end = (score, label = 'punten') => {
      const best = p.gameBest[gid] || 0, rec = score > best;
      if (rec) p.gameBest[gid] = score;
      p.gamesPlayed[gid] = (p.gamesPlayed[gid] || 0) + 1;
      const coins = Math.min(40, Math.max(1, Math.round(score * (g.coinRate || 1))));
      this.addReward(coins, Math.min(80, score * 3));
      Store.save(); this.updateTop(); this.checkBadges();
      if (score > 0) { confetti.win(1800); Sound.win(); } else Sound.lose();
      stage.insertAdjacentHTML('beforeend', `<div class="overlay"><div class="panel center pop-in">
        ${Art.owl(rec ? 'cheer' : score > 0 ? 'happy' : 'sad', 110)}<h2>${rec ? 'Nieuw record!' : score > 0 ? 'Goed gespeeld!' : 'Volgende keer beter!'}</h2>
        <p class="score">${score} ${label}</p><div class="rewards"><span class="pill big"><i>${Art.icons.munt}</i><b>+${coins}</b></span><span class="pill big"><i>${Art.icons.prijzen}</i><b>${Math.max(best, score)}</b></span></div>
        <div class="row center"><button class="btn primary" id="gagain">Nog een keer</button><a class="btn" href="#/games">Andere spellen</a></div></div></div>`);
      $('#gagain', stage).onclick = () => this.route();
    };
    const stop = g.start(stage, { p, group: p.group, end });
    this.cleanup = () => { if (typeof stop === 'function') stop(); };
  },

  /* ---------- Mijn figuur: uiterlijk aanpassen in een venster, met het figuur in beeld ---------- */
  lookSheet() {
    const p = Store.profile, L = p.look;
    const sw = (key, list) => `<div class="swatches" data-k="${key}">${list.map(c => `<button class="sw ${L[key] === c ? 'on' : ''}" data-v="${c}" style="--sw:${c}" aria-label="kleur"></button>`).join('')}</div>`;
    const box = document.createElement('div'); box.className = 'kl-modal look-modal';
    box.innerHTML = `<div class="kl-modal-in panel look-in pop-in">
      <div class="look-top"><span class="look-prev" id="lkprev">${Art.kid(L, 150)}</span><div><h2>Uiterlijk aanpassen</h2><p class="muted">Gratis. Kies wat je mooi vindt.</p></div><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button></div>
      <div class="look-body"><label class="lbl">Huidskleur</label>${sw('skin', Art.SKIN)}
        <label class="lbl">Haar</label><div class="chips" id="lkhair">${Art.HAIR.map(([v, l]) => `<button data-v="${v}" class="chipbtn ${L.hair === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <label class="lbl">Haarkleur</label>${sw('hairColor', Art.HAIRC)}<label class="lbl">Shirtkleur</label>${sw('shirt', Art.SHIRT)}</div>
      <button class="btn play block" id="lkok">Klaar</button></div>`;
    document.body.appendChild(box); document.body.classList.add('look-open');
    const redraw = () => { $('#lkprev', box).innerHTML = Art.kid(L, 150); Store.save(); };
    $$('.swatches', box).forEach(w => $$('.sw', w).forEach(b => b.onclick = () => { L[w.dataset.k] = b.dataset.v; $$('.sw', w).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); redraw(); }));
    $$('#lkhair button', box).forEach(b => b.onclick = () => { L.hair = b.dataset.v; $$('#lkhair button', box).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); redraw(); });
    const close = () => { box.remove(); document.body.classList.remove('look-open'); if (location.hash.startsWith('#/shop')) this.route(); };
    $('.kl-x', box).onclick = close; $('#lkok', box).onclick = () => { Sound.click(); close(); };
    box.onclick = e => { if (e.target === box) close(); };
  },

  /* ---------- Mijn figuur / winkel ---------- */
  vShop(m, tab = 'vandaag') {
    let openLook = false;
    if (tab === 'basis') { tab = 'vandaag'; openLook = true; try { history.replaceState(null, '', '#/shop'); } catch (e) { } }
    if (tab !== 'dans' && tab !== 'vandaag' && !SHOP[tab]) tab = 'vandaag';
    const p = Store.profile, L = p.look;
    const fresh = Winkel.remember(p);
    if ((tab === 'vandaag' && p.shopDay !== Winkel.localDay()) || fresh) { if (tab === 'vandaag') p.shopDay = Winkel.localDay(); Store.save(); }
    const tabs = [['vandaag', 'Vandaag'], ...Object.entries(SHOP).map(([k, c]) => [k, c.name]), ['dans', 'Dansjes']];
    let grid = '';
    const card = (it, big) => { const owned = p.owned.includes(Winkel.key(it)), on = it.cat === 'pet' ? p.equip.pet === it.id : L[it.cat] === it.id;
      return `<button class="shop-item ${big ? 'today-big' : ''} ${on ? 'on' : ''} ${owned ? 'owned' : ''} ${!owned && p.coins < it.price ? 'poor' : ''}" data-cat="${it.cat}" data-id="${it.id}" data-price="${it.price}">
        ${big ? '<em class="nw-badge">Nieuw vandaag</em>' : ''}<span class="si-prev">${Winkel.preview(it, L, big ? 130 : 84)}</span><span class="si-txt"><b>${esc(it.label)}</b><small class="muted">${Winkel.CATN[it.cat]}</small></span>
        <span class="si-price">${on ? 'Aan' : owned ? 'Gebruiken' : `<i>${Art.icons.munt}</i>${it.price}`}</span></button>`; };
    if (tab === 'vandaag') {
      const t = Winkel.today();
      grid = `<div class="today"><div class="today-top"><b>Elke dag nieuwe spullen!</b><span class="today-clock">Nieuwe spullen over <span id="tleft">${Winkel.left()}</span></span></div>
        ${card(t.special, true)}<h3 class="today-h">Ook vandaag in de winkel</h3><div class="shop-grid">${t.offers.map(it => card(it)).join('')}</div>
        ${(sn => sn ? `<div class="seiz" style="--sc:${sn.color}"><div class="seiz-h"><i>${Ico[sn.icon]}</i><div><b>${sn.name}-spullen</b><small>Alleen te koop tot en met ${sn.to[1]} ${['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'][sn.to[0] - 1]}. Nog ${sn.days === 1 ? 'vandaag' : sn.days + ' dagen'}!</small></div></div>
          <div class="shop-grid">${sn.items.map(it => card(it)).join('')}</div></div>` : '')(Winkel.seasonNow())}
        <p class="muted">Alles wat hier ligt blijft daarna bewaard in de andere tabbladen. Morgen en de dagen erna kun je het daar nog steeds vinden en kopen.</p></div>`;
    } else if (tab === 'dans') {
      grid = `<div class="shop-grid">${Figuur.DANCES.map(([id, price, label]) => {
        const key = 'dans:' + id, owned = price === 0 || p.owned.includes(key), on = (p.equip.dance || 'zwaai') === id;
        return `<button class="shop-item dance-item ${on ? 'on' : ''} ${owned ? 'owned' : ''} ${!owned && p.coins < price ? 'poor' : ''}" data-id="${id}" data-price="${price}">
          <span class="si-prev"><span class="dance-prev dance-loop-${id}">${Art.kid(L, 70)}</span></span><b>${label}</b>
          <span class="si-price">${on ? 'Aan' : owned ? 'Gebruiken' : `<i>${Art.icons.munt}</i>${price}`}</span></button>`; }).join('')}</div>`;
    } else {
      grid = `<div class="shop-grid">${[...SHOP[tab].items, ...Winkel.inCat(tab, p)].map(([id, price, label]) => {
        const key = tab + ':' + id, owned = p.owned.includes(key), on = tab === 'pet' ? p.equip.pet === id : L[tab] === id;
        const prev = tab === 'pet' ? `<span class="pet-prev">${Art.pet(id)}</span>` : Art.kid({ ...L, [tab]: id }, 84);
        return `<button class="shop-item ${on ? 'on' : ''} ${owned ? 'owned' : ''} ${!owned && p.coins < price ? 'poor' : ''}" data-id="${id}" data-price="${price}">
          <span class="si-prev">${prev}</span><b>${label}</b>
          <span class="si-price">${on ? 'Aan' : owned ? 'Gebruiken' : `<i>${Art.icons.munt}</i>${price}`}</span></button>`; }).join('')}</div>`;
    }
    m.innerHTML = `${head('Mijn figuur', `Je hebt ${p.coins} munten. Verdien meer door te oefenen en te spelen!`, Art.icons.figuur, '#a259ff')}
      <div class="shop">
        <div class="panel dressing"><button class="stage-podium" id="me" aria-label="Laat je figuur dansen">${Art.kid(L, 200)}${p.equip.pet ? `<span class="pet">${Art.pet(p.equip.pet)}</span>` : ''}</button><b class="me-name">${esc(p.name)}</b><small class="muted">Tik op je figuur om te dansen!</small>
          <button class="fig-look" id="figlook"><i>${Art.kidHead(L, 44)}</i><span><b>Uiterlijk aanpassen</b><small>Huid, haar en shirt, gratis</small></span></button>
          <div class="fig-acts"><a class="fig-act" href="#/kamer"><i>${Art.icons.kamer}</i><b>Mijn kamer</b><small>Richt je kamer in</small></a><a class="fig-act" href="#/game/renner"><i>${Art.game.renner}</i><b>Rennen &amp; rekenen</b><small>Speel met je figuur</small></a></div></div>
        <div class="shop-main"><div class="tabs">${tabs.map(([k, l]) => `<a href="#/shop/${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</div>${grid}</div>
      </div>`;
    $('#me', m).onclick = () => Figuur.dance($('#me .kid', m), p.equip.dance || 'zwaai');
    $('#figlook', m).onclick = () => { Sound.click(); this.lookSheet(); };
    if (openLook) setTimeout(() => this.lookSheet(), 50);
    if (tab === 'dans') {
      $$('.shop-item', m).forEach(b => b.onclick = async () => {
        const id = b.dataset.id, price = +b.dataset.price, key = 'dans:' + id;
        if (price > 0 && !p.owned.includes(key)) {
          if (p.coins < price) { toast(`Je hebt nog ${price - p.coins} munten tekort. Oefen nog even!`); Sound.bad(); return; }
          if (!(await ask(`Wil je dit dansje kopen voor <b>${price} munten</b>?`, 'Kopen!', 'Nee'))) return;
          p.coins -= price; p.owned.push(key); confetti.buy(b);
        }
        p.equip.dance = id; Store.save(); this.route();
        setTimeout(() => Figuur.dance($('#me .kid'), id), 350);
      });
      return;
    }
    if (tab === 'vandaag') {
      const tl = $('#tleft', m), iv = setInterval(() => { if (!document.body.contains(tl)) return clearInterval(iv); tl.textContent = Winkel.left(); }, 30000);
    }
    $$('.shop-item', m).forEach(b => b.onclick = async () => {
      const cat = b.dataset.cat || tab, id = b.dataset.id, price = +b.dataset.price, key = cat + ':' + id;
      if (!p.owned.includes(key)) {
        if (p.coins < price) { toast(`Je hebt nog ${price - p.coins} munten tekort. Oefen nog even!`); Sound.bad(); return; }
        if (!(await ask(`Wil je dit kopen voor <b>${price} munten</b>?`, 'Kopen!', 'Nee'))) return;
        p.coins -= price; p.owned.push(key); confetti.buy(b);
      }
      if (cat === 'pet') p.equip.pet = p.equip.pet === id ? null : id;
      else L[cat] = L[cat] === id ? null : id;
      Store.save(); this.checkBadges(); this.route();
    });
  },

  /* ---------- Prijzen ---------- */
  vBadges(m) {
    const p = Store.profile, cols = ['#ffd32a', '#7fdbff', '#ff9ccf', '#b8f28c'];
    m.innerHTML = `${head('Prijzenkast', `${p.badges.length} van de ${BADGES.length} prijzen gewonnen`, Art.icons.prijzen, '#f0a92a')}
      <div class="badge-grid">${BADGES.map(([id, ic, name, desc], i) => `<div class="badge ${p.badges.includes(id) ? 'got' : ''}">${Art.medal(p.badges.includes(id), ic, cols[i % 4])}<b>${name}</b><small>${desc}</small></div>`).join('')}</div>`;
  },

  /* ---------- Ouders ---------- */
  vParents(m) {
    if (!this.parentOk) {
      const pin = String(Store.data.settings.pin || '0000');
      let cur = '', busy = false;
      m.innerHTML = `<div class="panel center pop-in narrow pin-box">
        <button class="btn pin-back" id="pinback" aria-label="Terug naar de app"><i>${Art.icons.terug}</i>Terug</button>
        <div class="pin-lock">${Art.icons.slot}</div><h2>Ouderportaal</h2><p class="muted">Alleen voor ouders en verzorgers.<br>Voer de pincode in.</p>
        <div class="pin-dots" id="pd" aria-live="polite">${'<i></i>'.repeat(4)}</div>
        <div class="pin-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<span aria-hidden="true"></span><button data-k="0">0</button><button data-k="del" class="pk-del" aria-label="Wissen">⌫</button></div></div>`;
      const dots = () => $$('#pd i', m).forEach((d, k) => d.classList.toggle('on', k < cur.length));
      const press = k => {
        if (busy) return;
        if (k === 'x') return this.go('#/home');
        if (k === 'del') { cur = cur.slice(0, -1); dots(); return; }
        if (cur.length >= 4) return;
        cur += k; Sound.click(); dots();
        if (cur.length === 4) {
          busy = true; const pd = $('#pd', m);
          if (cur === pin) { pd.classList.add('ok'); Sound.good(); setTimeout(() => { this.parentOk = true; this.route(); }, 350); }
          else { pd.classList.add('bad'); Sound.bad(); setTimeout(() => { cur = ''; busy = false; pd.classList.remove('bad'); dots(); }, 650); }
        }
      };
      $$('.pin-pad button', m).forEach(b => b.onclick = () => press(b.dataset.k));
      $('#pinback', m).onclick = () => { Sound.click(); history.length > 1 ? history.back() : this.go('#/home'); };
      const kh = e => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Escape') press('x'); };
      document.addEventListener('keydown', kh);
      this.cleanup = () => document.removeEventListener('keydown', kh);
      this.say = 'Dit is het ouderportaal. Vraag je papa, mama of verzorger om de pincode in te voeren.';
      return;
    }
    const p = Store.profile, totR = sumStat(p, 'r'), totW = sumStat(p, 'w'), acc = totR + totW ? Math.round(totR / (totR + totW) * 100) : 0;
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10); return [d, p.days[d] || { q: 0, r: 0, t: 0 }]; });
    const maxQ = Math.max(10, ...days.map(([, d]) => d.q));
    const subj = SUBJECTS.map(s => { const ts = TOPICS.filter(t => t.s === s.id); const r = ts.reduce((a, t) => a + (p.stats[t.id]?.r || 0), 0), w = ts.reduce((a, t) => a + (p.stats[t.id]?.w || 0), 0); return { s, r, w, acc: r + w ? Math.round(r / (r + w) * 100) : null }; });
    const rows = TOPICS.filter(t => p.stats[t.id]).map(t => { const st = p.stats[t.id]; return { t, st, acc: st.r + st.w ? Math.round(st.r / (st.r + st.w) * 100) : 0 }; }).sort((a, b) => a.acc - b.acc);
    const weak = rows.filter(x => x.st.r + x.st.w >= 8 && x.acc < 65);
    m.innerHTML = `${head('Ouderportaal', `${esc(p.name)} · ${grpName(p.group).replace(" ", "&nbsp;").toLowerCase()}`, Art.icons.ouders, '#607d8b')}
      <div class="kpi-row">
        <div class="kpi panel"><b>${totR + totW}</b><small>vragen gemaakt</small></div>
        <div class="kpi panel"><b>${acc}%</b><small>goed beantwoord</small></div>
        <div class="kpi panel"><b>${Math.round((p.totalTime || 0) / 60)} min</b><small>totale oefentijd</small></div>
        <div class="kpi panel"><b>${p.streak.count}</b><small>dagen op rij</small></div>
      </div>
      <div class="panel"><h3>Activiteit afgelopen 14 dagen</h3>
        <div class="bars">${days.map(([d, x]) => `<div class="bar-col" title="${d}: ${x.q} vragen, ${x.r} goed"><div class="bar" style="height:${x.q / maxQ * 100}%"><div class="bar-r" style="height:${x.q ? x.r / x.q * 100 : 0}%"></div></div><small>${d.slice(8)}</small></div>`).join('')}</div>
        <p class="legend"><span class="lg-r"></span> goed <span class="lg-w"></span> fout</p></div>
      <div class="panel"><h3>Per vak</h3>${subj.map(x => `<div class="hbar"><span>${x.s.name}</span><div class="track"><div style="width:${x.acc || 0}%;background:${x.s.color}"></div></div><b>${x.acc === null ? '–' : x.acc + '%'}</b><small>${x.r + x.w} vragen</small></div>`).join('')}</div>
      ${weak.length ? `<div class="panel warnbox"><h3>Aandachtspunten</h3><p>Bij deze onderwerpen gaat het nog wat moeizaam. Extra oefenen helpt.</p><ul>${weak.map(x => `<li><b>${x.t.name}</b>: ${x.acc}% goed (${x.st.r + x.st.w} vragen)</li>`).join('')}</ul></div>` : ''}
      <div class="panel"><h3>Alle onderwerpen</h3>${rows.length ? `<div class="scroll"><table class="tbl"><tr><th>Onderwerp</th><th>Vragen</th><th>Goed</th><th>Niveau</th><th>Sterren</th></tr>
        ${rows.map(x => `<tr><td>${x.t.name}</td><td>${x.st.r + x.st.w}</td><td>${x.acc}%</td><td>${p.levels[x.t.id] || 1}/3</td><td>${Ico.mini('ster').repeat(p.stars[x.t.id] || 0)}</td></tr>`).join('')}</table></div>` : '<p>Nog niets geoefend.</p>'}</div>
      <div class="panel"><h3>Instellingen</h3>
        <label class="lbl" for="sname">Naam</label><input class="field" id="sname" value="${esc(p.name)}" maxlength="16">
        <label class="lbl">Groep</label><div class="chips" id="sgroup">${[2, 3, 4, 5, 6, 7, 8].map(g => `<button data-g="${g}" class="chipbtn ${g === p.group ? 'on' : ''}">${grpName(g)}</button>`).join('')}</div>
        <button class="btn primary block" id="ssave">Naam en groep opslaan</button>
        <label class="lbl">Geluid en voorlezen</label>
        <div class="row" style="margin-top:0"><label class="toggle"><input type="checkbox" id="ssound" ${Store.data.settings.sound !== false ? 'checked' : ''}> Geluidjes en trillen aan</label><button class="btn" id="svoice">${Art.icons.speaker.replaceAll('#fff', '#6c4ef2')} Geluidstest</button></div>
        <ol class="sndtest" id="sndtest" hidden></ol>
        <label class="lbl">Voorleesstem</label>
        <div class="chips" id="sbvoice">${Speech.VOICES.map(([v, l]) => `<button data-v="${v}" class="chipbtn ${Speech.voice === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <p class="muted">Tik op een stem om hem te horen. Olli praat met gevoel: blij als het goed gaat, rustig en troostend als het even niet lukt. Man, Vrouw en Kind gebruiken één natuurlijke stem (Supertonic) die alleen de eerste keer wordt gedownload (±130 MB, liefst via wifi) en daarna op dit apparaat bewaard blijft. Olli's stem wordt door de computer gemaakt.
          ${DeviceVoice.best() ? `<br><b>Apparaat (natuurlijk)</b> gebruikt de mooiste stem van dit apparaat: ${esc(DeviceVoice.best().name)}.` : ''}
          <br>Tip voor iPhone en iPad: download gratis een natuurlijke Nederlandse stem via Instellingen &gt; Toegankelijkheid &gt; Gesproken materiaal &gt; Stemmen &gt; Nederlands (kies een stem met 'Verbeterd' of 'Premium'). Daarna verschijnt hier de keuze <b>Apparaat (natuurlijk)</b>. Er wordt niets verstuurd.</p>
        <label class="lbl">Tempo</label>
        <div class="chips" id="stempo">${Speech.TEMPO.map(([v, l]) => `<button data-v="${v}" class="chipbtn ${(Store.data.settings.voiceTempo || 'normaal') === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        ${typeof Speelhuis !== 'undefined' ? `<div class="set-sec"><h4>${Ico.mini('huis')} Het Speelhuis</h4>
          <p class="muted">Een online plek om te ontspannen met vrienden. Speeltijd kost munten die je kind verdient met oefenen (5 minuten voor 20 munten). Er is een scheldfilter: wie scheldt, mag 24 uur niet naar binnen. Telefoonnummers, adressen en links worden tegengehouden. Alleen wie de code van een huis heeft, kan binnenkomen.</p>
          <label class="toggle"><input type="checkbox" id="shon" ${Store.data.settings.speelhuis !== false ? 'checked' : ''}> Speelhuis aan</label>
          <label class="toggle"><input type="checkbox" id="shchaton" ${Store.data.settings.speelhuisChat !== false ? 'checked' : ''}> Chatten in het Speelhuis</label>
          <label class="toggle"><input type="checkbox" id="shruilon" ${Store.data.settings.speelhuisRuil !== false ? 'checked' : ''}> Cadeautjes geven en ruilen met vrienden <span class="muted">(hooguit 3 cadeautjes, 5 ruilen en 50 munten per dag)</span></label>
          ${p.huis && p.huis.ban > Date.now() ? `<p class="muted"><b>${esc(p.name)}</b> mag tot ${new Date(p.huis.ban).toLocaleString('nl-NL', { weekday: 'long', hour: '2-digit', minute: '2-digit' })} niet in het Speelhuis, omdat er werd gescholden.</p>` : ''}</div>` : ''}
        ${typeof Klas !== 'undefined' && Klas.allowed() ? `<div class="set-sec"><h4>${Ico.mini('bord')} Klas</h4>
          <label class="toggle"><input type="checkbox" id="steach" ${Klas.teaches() ? 'checked' : ''}> Ik geef les (juf of meester)</label>
          <p class="muted">Aan: je kunt in Klas een les geven, huiswerk klaarzetten en het docentenportaal gebruiken. Uit: in Klas kun je alleen meedoen als leerling, met de code van je juf of meester.</p></div>` : ''}
        <div class="set-sec"><h4>${Art.icons.slot} Pincode ouderportaal</h4>
          <div class="pin-row"><input class="field" id="spin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="4 nieuwe cijfers"><button class="btn" id="spinsave">Wijzigen</button></div></div>
        <div class="set-sec"><h4>${Art.icons.slot} Inlogcode van ${esc(p.name)}</h4><p class="muted">${p.code ? 'Er is een inlogcode ingesteld.' : 'Nog geen inlogcode: inloggen gaat met één tik.'}</p>
          <div class="pin-row"><input class="field" id="scode" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="4 cijfers"><button class="btn" id="scodesave">Opslaan</button>${p.code ? '<button class="btn" id="scodedel">Weghalen</button>' : ''}</div></div>
        <div class="set-sec"><h4>Speler en voortgang</h4>
          <div class="btn-grid"><button class="btn" id="sexport">Kopieer voortgang</button>${Cloud.user ? '<button class="btn" id="sswitch">Ander kind</button>' : ''}<button class="btn" id="slogout">Uitloggen</button></div></div>
        ${Cloud.user && typeof Reviews !== 'undefined' ? `<div class="set-sec"><h4>${Ico.mini('ster')} Review</h4><p class="muted">Wat vind je van Slimzy? Je review helpt andere ouders kiezen.</p><button class="btn" id="sreview">Schrijf een review</button></div>` : ''}
        ${Cloud.user ? `<div class="set-sec"><h4>Account</h4><p class="muted">Ingelogd als <b>${esc(Cloud.user.email || '')}</b></p>
          <p class="acct-trial">${Cloud.beheer() ? 'Beheeraccount: je hoeft niet te betalen.' : Cloud.lifetime() ? 'Je hebt een lifetime-abonnement: je hoeft nooit meer te betalen.' : Cloud.paid() ? (Store.data.settings.opgezegd ? 'Je abonnement is opgezegd en loopt nog tot het einde van de betaalde maand.' : `Je abonnement is actief (${typeof Abo !== 'undefined' ? Abo.label() : 'per maand'}).`) : `Proefperiode: nog <b>${Cloud.daysLeft()} ${Cloud.daysLeft() === 1 ? 'dag' : 'dagen'}</b> (tot en met ${new Date(new Date(Cloud.status.trial_ends_at) - 1).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}). Daarna kost Slimzy €${Cloud.priceEx} per maand excl. btw (€${Cloud.price} incl. btw)${Cloud.jaar ? `, of €${Cloud.jaar.ex} per jaar excl. btw` : ''}.`}</p>${typeof Abo !== 'undefined' ? Abo.html() : ''}${typeof Cadeau !== 'undefined' ? Cadeau.portal() : ''}</div>` : ''}
        ${typeof Legal !== 'undefined' ? Legal.portal() : ''}
        <div class="set-sec danger-zone"><h4>Opnieuw beginnen</h4><p class="muted">Let op: dit kun je niet ongedaan maken.</p>
          <div class="btn-grid"><button class="btn danger" id="sreset">Voortgang wissen</button><button class="btn danger" id="sdel">Profiel verwijderen</button></div></div>
        <button class="btn primary block" id="slock">${Art.icons.slot} Klaar, vergrendelen</button>
        <p class="muted center">${Cloud.user ? 'De voortgang wordt veilig in je account bewaard.' : 'Alle gegevens blijven alleen op dit apparaat. Er wordt niets verstuurd.'} <a href="#/welkom/privacy">Privacyverklaring</a></p></div>`;
    let g = p.group;
    if ($('#shon', m)) $('#shon', m).onchange = e => { Store.data.settings.speelhuis = e.target.checked; Store.save(); Sound.click(); };
    if ($('#shchaton', m)) $('#shchaton', m).onchange = e => { Store.data.settings.speelhuisChat = e.target.checked; Store.save(); Sound.click(); };
    if ($('#shruilon', m)) $('#shruilon', m).onchange = e => { Store.data.settings.speelhuisRuil = e.target.checked; Store.save(); Sound.click(); };
    if ($('#steach', m)) $('#steach', m).onchange = e => { Store.data.settings.teacher = e.target.checked; Store.save(); Sound.click(); toast(e.target.checked ? 'Lesmodus staat aan. Je vindt hem bij Klas.' : 'Lesmodus staat uit. In Klas kun je nu alleen meedoen.'); };
    $('#ssound', m).onchange = e => { Store.data.settings.sound = e.target.checked; Store.data.settings.haptic = e.target.checked; Store.save(); if (e.target.checked) Sound.good(); };
    $('#svoice', m).onclick = e => this.soundTest(e.currentTarget, $('#sndtest', m));
    const sample = ['Hoi! Ik ben Olli de uil. Zullen we samen gaan rekenen?', 'Goed zo! Dat is helemaal goed. Op naar de volgende!', 'Wat is zeven keer acht? Denk goed na!'];
    const pickChip = (id, key) => $$(id + ' button', m).forEach(b => b.onclick = () => {
      Store.data.settings[key] = b.dataset.v;
      Store.save(); $$(id + ' button', m).forEach(x => x.classList.toggle('on', x === b));
      Speech.speak(pick(sample), 'nl-NL', .9, b);
    });
    pickChip('#sbvoice', 'voiceName'); pickChip('#stempo', 'voiceTempo');
    if (typeof Abo !== 'undefined') Abo.bind(m);
    if (typeof Cadeau !== 'undefined') Cadeau.bind(m, this);
    $('#scodesave', m).onclick = () => { const v = $('#scode', m).value.trim(); if (!/^\d{4}$/.test(v)) { $('#scode', m).classList.add('shake'); toast('Kies een inlogcode van precies 4 cijfers.'); return; } p.code = v; Store.save(); toast('Inlogcode opgeslagen'); this.route(); };
    if ($('#scodedel', m)) $('#scodedel', m).onclick = () => { delete p.code; Store.save(); toast('Inlogcode weggehaald'); this.route(); };
    $('#slogout', m).onclick = () => this.logout();
    if ($('#sswitch', m)) $('#sswitch', m).onclick = () => { Store.data.current = null; Store.save(true); this.go('#/profiles'); };
    $('#spinsave', m).onclick = () => { const v = $('#spin', m).value.trim(); if (!/^\d{4}$/.test(v)) { $('#spin', m).classList.add('shake'); toast('Kies een pincode van precies 4 cijfers.'); return; } Store.data.settings.pin = v; Store.save(); $('#spin', m).value = ''; toast('Nieuwe pincode opgeslagen'); };
    $('#slock', m).onclick = () => { this.parentOk = false; this.go('#/home'); };
    $$('#sgroup button', m).forEach(b => b.onclick = () => { g = +b.dataset.g; $$('#sgroup button', m).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ssave', m).onclick = () => { p.name = $('#sname', m).value.trim() || p.name; p.group = g; Store.save(); toast('Opgeslagen'); this.route(); };
    if (typeof Legal !== 'undefined') Legal.bindPortal(m, this);
    if ($('#sreview', m)) $('#sreview', m).onclick = () => { Sound.click(); Reviews.write(); };
    $('#sexport', m).onclick = async () => { const txt = JSON.stringify(p, null, 2); try { await navigator.clipboard.writeText(txt); toast('Voortgang gekopieerd naar het klembord'); } catch (e) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = `slimzy-${p.name}.json`; a.click(); } };
    $('#sreset', m).onclick = async () => { if (await ask('Alle voortgang wissen? Munten en spullen blijven bewaard.', 'Wissen', 'Annuleren')) { Object.assign(p, { stars: {}, levels: {}, stats: {}, mistakes: [], days: {}, xp: 0, badges: [], streak: { last: null, count: 0 }, gameBest: {}, gamesPlayed: {}, totalTime: 0 }); Store.save(); this.route(); } };
    $('#sdel', m).onclick = async () => { if (await ask(`Profiel van ${esc(p.name)} definitief verwijderen?`, 'Verwijderen', 'Annuleren')) { Store.data.profiles = Store.data.profiles.filter(x => x.id !== p.id); Store.data.current = null; Store.save(); this.go(Cloud.user ? '#/profiles' : '#/welkom'); } };
  }
};

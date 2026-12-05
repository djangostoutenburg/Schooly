/* Schooly – landingspagina (#/welkom) en inloggen (#/profiles).
   Accounts staan op dit apparaat; een speler kan een geheime inlogcode van 4 cijfers hebben. */
(() => {
  /* rustige lijn-iconen voor de landingspagina */
  const LI = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}${extra}</svg>`;
  const IC = {
    game: LI('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="13.5" r="1"/>'),
    level: LI('<path d="M4 20V14M10 20V9M16 20V4M2 20h20"/>'),
    voice: LI('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    picture: LI('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    chart: LI('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'),
    shield: LI('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    offline: LI('<path d="M12 18h.01M8.5 14.5a5 5 0 0 1 7 0M5 11a10 10 0 0 1 14 0M2 7.5a15 15 0 0 1 20 0"/>'),
    star: LI('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),
    check: LI('<path d="m5 12 5 5L20 7"/>'),
    plus: LI('<path d="M12 5v14M5 12h14"/>')
  };
  const BENEFITS = [
    [IC.game, 'Oefenen voelt als spelen', 'Korte opdrachten en echte spellen. Kinderen willen zelf nog een rondje.'],
    [IC.level, 'Precies op niveau', 'De opdrachten passen bij de groep van je kind, van groep 3 tot en met 8.'],
    [IC.voice, 'Alles wordt voorgelezen', 'Een natuurlijke stem leest vragen voor. Ideaal als lezen nog lastig is.'],
    [IC.picture, 'Plaatjes voor beginners', 'In groep 3 en 4 rekenen kinderen met plaatjes in plaats van met tekst.'],
    [IC.chart, 'Inzicht voor ouders', 'Zie per vak en onderwerp hoe het gaat, in een eigen ouderportaal.'],
    [IC.shield, 'Veilig en zonder reclame', 'Geen advertenties, geen aankopen met echt geld. Gegevens blijven op je apparaat.']
  ];
  const FAQ = [
    ['Wat kost Schooly?', 'Niets. Je maakt gratis een account aan en kunt meteen beginnen. Er zijn geen abonnementen en geen aankopen met echt geld.'],
    ['Voor welke groepen is het?', 'Voor groep 3 tot en met groep 8. Bij het aanmaken van een account kies je de groep; de opdrachten passen zich daaraan aan.'],
    ['Welke vakken zitten erin?', 'Rekenen, taal, spelling, Engels en wereldoriëntatie, met in totaal meer dan zestig onderwerpen.'],
    ['Kan ik meerdere kinderen toevoegen?', 'Ja. Elk kind maakt een eigen account met een eigen figuur, eventueel met een geheime inlogcode.'],
    ['Waar worden de gegevens bewaard?', 'Alleen op het apparaat waarop je Schooly gebruikt. Er gaat niets naar een server.'],
    ['Werkt het zonder internet?', 'Ja. Als je Schooly één keer hebt geopend, werkt het daarna ook offline.']
  ];

  App.vWelkom = function (m) {
    const L = { skin: Art.SKIN[1], hair: 'staart', hairColor: Art.HAIRC[3], shirt: Art.SHIRT[1], hat: null, glasses: null, pattern: null };
    const NEW = '#/profiles/nieuw', LOGIN = '#/profiles';
    /* voorbeeldscherm van de app in een telefoon */
    const phone = `<div class="ln-phone"><div class="ln-screen">${World.scene('sky')}
        <div class="ghud">${World.hearts('x', 3)}${World.pill(World.IC.star, '', 12)}</div><div class="gsign">6 × 7 = ?</div>
        <span class="ln-bal a">${World.balloon('#ff5a5f', 36)}</span><span class="ln-bal b">${World.balloon('#4cc9ff', 42)}</span><span class="ln-bal c">${World.balloon('#ffd32a', 48)}</span>
        <span class="ln-owl">${Art.owl('cheer', 58)}</span></div></div>`;
    m.innerHTML = `<div class="ln">
      <header class="ln-top"><a class="ln-brand" href="#/welkom">${Art.owl('happy', 34)}<b>Schooly</b></a>
        <nav class="ln-nav"><button data-to="ln-voordelen">Voordelen</button><button data-to="ln-hoe">Zo werkt het</button><button data-to="ln-ouders">Voor ouders</button><button data-to="ln-faq">Vragen</button></nav>
        <a class="ln-link" href="${LOGIN}">Inloggen</a><a class="lnb sm" href="${NEW}">Account aanmaken</a></header>

      <section class="ln-hero">
        <div class="ln-hero-txt">
          <span class="ln-eyebrow">Voor groep 3 t/m 8</span>
          <h1>Oefenen voor school dat je kind <span>zelf wil doen</span></h1>
          <p>Schooly maakt rekenen, taal, spelling, Engels en wereldoriëntatie leuk met korte opdrachten en echte spellen. Op het niveau van je kind, met voorlezen en een ouderportaal.</p>
          <div class="ln-cta"><a class="lnb" href="${NEW}">Maak gratis een account</a><a class="lnb ghost" href="${LOGIN}">Inloggen</a></div>
          <ul class="ln-trust"><li>${IC.check}Gratis</li><li>${IC.check}Zonder reclame</li><li>${IC.check}Werkt offline</li></ul>
        </div>
        <div class="ln-hero-vis" aria-hidden="true">${phone}
          <div class="ln-float f1"><i>${IC.star}</i><div><b>Goed zo!</b><small>+1 ster voor rekenen</small></div></div>
          <div class="ln-float f2"><small>Tafels van 6 en 7</small><div class="ln-bar"><i style="width:80%"></i></div><b>80% goed</b></div>
        </div>
      </section>

      <div class="ln-facts"><div><b>${SUBJECTS.length}</b><span>vakken</span></div><div><b>${TOPICS.length}+</b><span>onderwerpen</span></div><div><b>${GAMES.length}</b><span>leerspellen</span></div><div><b>3–8</b><span>groepen</span></div></div>

      <section class="ln-sec" id="ln-voordelen"><div class="ln-head"><span class="ln-eyebrow">Waarom Schooly</span><h2>Alles om met plezier te oefenen</h2><p>Een paar minuten per dag is genoeg. Schooly zorgt dat je kind er zin in heeft.</p></div>
        <div class="ln-ben">${BENEFITS.map(([ic, t, d]) => `<div class="ln-bc"><i>${ic}</i><b>${t}</b><p>${d}</p></div>`).join('')}</div></section>

      <section class="ln-sec ln-row"><div class="ln-row-txt"><span class="ln-eyebrow">Leerspellen</span><h2>Leren met echte spellen</h2><p>Race met de tafels, knal ballonnen met het goede antwoord of laad woorden in de zinnentrein. Elk goed antwoord levert munten op voor een eigen figuur en kamer.</p>
          <ul class="ln-list"><li>${IC.check}${GAMES.length} spellen voor rekenen, taal en Engels</li><li>${IC.check}Eigen figuur om aan te kleden</li><li>${IC.check}Sterren, munten en prijzen</li></ul></div>
        <div class="ln-mock ln-games">${GAMES.slice(0, 6).map(g => `<div style="--c:${g.color}"><i>${Art.game[g.id]}</i><b>${g.name}</b></div>`).join('')}</div></section>

      <section class="ln-sec ln-row rev"><div class="ln-row-txt"><span class="ln-eyebrow">Op niveau</span><h2>Precies wat je kind nodig heeft</h2><p>Jonge kinderen rekenen met plaatjes en krijgen elke vraag voorgelezen. Oudere kinderen krijgen meer tekst en uitdaging. Wat nog lastig is, komt vanzelf terug.</p>
          <div class="ln-subj">${SUBJECTS.map(s => `<span><i>${Art.icons[s.id]}</i>${s.name}</span>`).join('')}</div></div>
        <div class="ln-mock ln-q"><div class="ln-q-top"><small>Rekenen · groep 3</small><span class="ln-spk">${IC.voice}</span></div><b>Hoeveel appels zijn het?</b>
          <div class="ln-q-objs">${objRow(7, 'appel')}</div><div class="ln-q-opts"><span>6</span><span class="ok">7</span><span>8</span></div></div></section>

      <section class="ln-sec ln-row" id="ln-ouders"><div class="ln-row-txt"><span class="ln-eyebrow">Voor ouders</span><h2>Je ziet precies hoe het gaat</h2><p>In het ouderportaal, beveiligd met een pincode, zie je de voortgang per vak en stel je alles in: de groep, de voorleesstem en een inlogcode per kind.</p>
          <ul class="ln-list"><li>${IC.check}Voortgang per vak en onderwerp</li><li>${IC.check}Voorleesstem: man, vrouw of kind</li><li>${IC.check}Meerdere kinderen op één apparaat</li></ul></div>
        <div class="ln-mock ln-dash"><div class="ln-dash-h"><span>${Art.kidHead(L, 40)}</span><div><b>Voortgang</b><small>Voorbeeld</small></div></div>
          ${[['Rekenen', 82, '#ff7a59'], ['Taal', 68, '#4c9aff'], ['Spelling', 74, '#a259ff'], ['Engels', 55, '#00b894'], ['Wereld', 61, '#f0a92a']].map(([n, v, c]) => `<div class="ln-dr"><span>${n}</span><div class="ln-bar"><i style="width:${v}%;background:${c}"></i></div><b>${v}%</b></div>`).join('')}</div></section>

      <section class="ln-sec" id="ln-hoe"><div class="ln-head"><span class="ln-eyebrow">Zo werkt het</span><h2>In een minuut begonnen</h2></div>
        <div class="ln-steps"><div><em>1</em><b>Maak een account</b><p>Kies een naam, de groep en hoe het figuur eruitziet. Gratis en zonder e-mailadres.</p></div>
          <div><em>2</em><b>Kies een vak</b><p>Volg de leerkaart of doe de opdracht van de dag. Een paar minuten is genoeg.</p></div>
          <div><em>3</em><b>Oefen en groei</b><p>Verdien sterren en munten. Jij volgt de voortgang in het ouderportaal.</p></div></div>
        <div class="ln-center"><a class="lnb" href="${NEW}">Maak gratis een account</a></div></section>

      <section class="ln-sec" id="ln-faq"><div class="ln-head"><span class="ln-eyebrow">Vragen</span><h2>Veelgestelde vragen</h2></div>
        <div class="ln-faq">${FAQ.map(([q, a], k) => `<details ${k ? '' : 'open'}><summary>${q}<i>${IC.plus}</i></summary><p>${a}</p></details>`).join('')}</div></section>

      <section class="ln-final"><div><h2>Begin vandaag nog met Schooly</h2><p>Gratis, zonder reclame en klaar in een minuut.</p></div>
        <div class="ln-cta"><a class="lnb light" href="${NEW}">Maak gratis een account</a><a class="lnb ghost light" href="${LOGIN}">Inloggen</a></div></section>
      <footer class="ln-foot"><span class="ln-brand">${Art.owl('happy', 26)}<b>Schooly</b></span><small>Spelend leren voor groep 3 t/m 8 · Gegevens blijven op dit apparaat</small></footer>
      <div class="ln-sticky" id="lnbar"><a class="lnb" href="${NEW}">Maak gratis een account</a></div></div>`;
    $$('.ln-nav button', m).forEach(b => b.onclick = () => { const t = document.getElementById(b.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    /* op de telefoon: knop onderin zodra de grote knoppen uit beeld zijn */
    const bar = $('#lnbar', m), cta = $('.ln-hero .ln-cta', m), fin = $('.ln-final', m);
    const onScroll = () => { const r = cta.getBoundingClientRect(), f = fin.getBoundingClientRect(); bar.classList.toggle('show', r.bottom < 0 && f.top > innerHeight - 40); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    this.cleanup = () => removeEventListener('scroll', onScroll);
  };

  /* ---------- inloggen ---------- */
  App.vProfiles = function (m, a) {
    const ps = Store.data.profiles;
    m.innerHTML = `<div class="login">
      <a class="btn pin-back lp-backlink" href="#/welkom"><i>${Art.icons.terug}</i>Terug</a>
      <div class="logo-wrap pop-in">${Art.owl('cheer', 110)}<h1 class="logo">Schooly</h1><p class="logo-sub">Inloggen</p></div>
      ${ps.length ? `<div class="panel"><h2>Tik op jouw figuur</h2>
        <div class="profile-grid">
          ${ps.map(p => `<button class="profile-card" data-id="${p.id}"><span class="pc-av">${Art.kid(p.look, 92)}</span><b>${esc(p.name)}</b><small>Groep ${p.group} · Level ${levelInfo(p.xp).level}</small>${p.code ? `<span class="pc-lock" title="Met inlogcode">${Art.icons.slot}</span>` : ''}</button>`).join('')}
          <button class="profile-card add" id="add"><span class="plus">+</span><b>Nieuw account</b><small>Maak je eigen figuur</small></button>
        </div></div>` : ''}
      <div id="newp"></div></div>`;
    const enter = p => { Store.data.current = p.id; Store.save(); Sound.good(); this.go('#/home'); };
    $$('.profile-card[data-id]', m).forEach(b => b.onclick = () => {
      const p = ps.find(x => x.id === b.dataset.id); if (!p) return;
      if (!p.code) return enter(p);
      codePad(p, () => enter(p));
    });
    const add = $('#add', m); if (add) add.onclick = () => this.creator($('#newp', m));
    if (!ps.length || a === 'nieuw') this.creator($('#newp', m));
  };

  /* geheime code invoeren (zelfde knoppen als het ouderportaal) */
  function codePad(p, ok) {
    const ov = h(`<div class="code-ov"><div class="panel center pop-in narrow pin-box">
      <button class="btn pin-back" id="cback"><i>${Art.icons.terug}</i>Terug</button>
      <div class="code-av">${Art.kid(p.look, 84)}</div><h2>Hoi ${esc(p.name)}!</h2><p class="muted">Typ je geheime code.</p>
      <div class="pin-dots" id="cd">${'<i></i>'.repeat(4)}</div>
      <div class="pin-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<span aria-hidden="true"></span><button data-k="0">0</button><button data-k="del" class="pk-del" aria-label="Wissen">⌫</button></div>
      <p class="muted small">Code vergeten? Een ouder kan hem in het ouderportaal veranderen.</p></div></div>`);
    document.body.appendChild(ov);
    let cur = '', busy = false;
    const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
    const dots = () => $$('#cd i', ov).forEach((d, k) => d.classList.toggle('on', k < cur.length));
    const press = k => {
      if (busy) return;
      if (k === 'del') { cur = cur.slice(0, -1); dots(); return; }
      if (cur.length >= 4) return; cur += k; Sound.click(); dots();
      if (cur.length === 4) {
        busy = true; const d = $('#cd', ov);
        if (cur === String(p.code)) { d.classList.add('ok'); setTimeout(() => { close(); ok(); }, 300); }
        else { d.classList.add('bad'); Sound.bad(); setTimeout(() => { cur = ''; busy = false; d.classList.remove('bad'); dots(); }, 650); }
      }
    };
    const key = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    $$('.pin-pad button', ov).forEach(b => b.onclick = () => press(b.dataset.k));
    $('#cback', ov).onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };
  }

  App.logout = function () { Store.data.current = null; Store.save(); this.go('#/welkom'); };
})();

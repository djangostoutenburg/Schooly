/* Schooly – landingspagina (#/welkom) en inloggen (#/profiles).
   Accounts staan op dit apparaat; een speler kan een geheime inlogcode van 4 cijfers hebben. */
(() => {
  const O = '#2d2550';
  const LOOKS = [
    { skin: Art.SKIN[0], hair: 'staart', hairColor: Art.HAIRC[3], shirt: Art.SHIRT[5], hat: null, glasses: null, pattern: null },
    { skin: Art.SKIN[3], hair: 'krul', hairColor: Art.HAIRC[0], shirt: Art.SHIRT[2], hat: 'pet', glasses: null, pattern: null },
    { skin: Art.SKIN[1], hair: 'kort', hairColor: Art.HAIRC[4], shirt: Art.SHIRT[3], hat: null, glasses: 'rond', pattern: null },
    { skin: Art.SKIN[4], hair: 'knot', hairColor: Art.HAIRC[5], shirt: Art.SHIRT[4], hat: 'kroon', glasses: null, pattern: null }
  ];
  const check = `<svg viewBox="0 0 32 32" class="lp-ck" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#2ecc71" stroke="${O}" stroke-width="2.4"/><path d="M10 16 L14.5 20.5 L22 11" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const BENEFITS = [
    [() => Art.icons.spellen, '#e84393', 'Leren met echte spellen', 'Racen, ballonnen knallen, vangen: oefenen voelt als spelen.'],
    [() => Art.icons.kaart, '#2ecc71', 'Precies op niveau', 'Opdrachten per groep, van groep 3 tot en met groep 8.'],
    [() => Art.icons.geluid, '#4c9aff', 'Alles wordt voorgelezen', 'Een natuurlijke stem leest voor. Fijn als lezen nog lastig is.'],
    [() => Art.icons.taal, '#ffb020', 'Plaatjes voor de jongsten', 'Groep 3 en 4 tellen en rekenen met plaatjes in plaats van tekst.'],
    [() => Art.icons.munt, '#f0b400', 'Belonen werkt', 'Munten, sterren en prijzen houden kinderen gemotiveerd.'],
    [() => Art.icons.figuur, '#a259ff', 'Eigen figuur en kamer', 'Kleed je figuur aan, leer het dansen en richt je kamer in.'],
    [() => Art.icons.vuur, '#ff7a29', 'Elke dag even oefenen', 'Een opdracht van de dag en een reeks om vol te houden.'],
    [() => Art.icons.ouders, '#00b894', 'Inzicht voor ouders', 'Zie per vak hoe het gaat, achter een eigen pincode.'],
    [() => Art.icons.slot, '#636e72', 'Veilig en privé', 'Geen reclame, geen aankopen met echt geld, gegevens blijven op het apparaat.'],
    [() => Art.icons.cadeau, '#ff6b6b', 'Gratis en offline', 'Gewoon gratis, en werkt ook zonder internet.']
  ];

  App.vWelkom = function (m) {
    const p = Store.profile, ps = Store.data.profiles;
    const games = GAMES.slice(0, 8);
    m.innerHTML = `<div class="lp">
      <header class="lp-top"><span class="lp-brand">${Art.owl('happy', 40)}<b>Schooly</b></span>
        <nav class="lp-nav"><button data-to="lp-waarom">Waarom</button><button data-to="lp-vakken">Vakken</button><button data-to="lp-spellen">Spellen</button><button data-to="lp-ouders">Ouders</button></nav>
        <a class="btn primary lp-login" href="#/profiles">${p ? 'Naar de app' : 'Inloggen'}</a></header>

      <section class="gw lp-hero">${World.scene('park')}
        <div class="lp-hero-in">
          <div class="lp-hero-txt">
            <span class="lp-tag">Groep 3 t/m 8</span>
            <h1>Leren voelt hier als <em>spelen</em></h1>
            <p>Oefen rekenen, taal, spelling, Engels en wereldoriëntatie met korte opdrachten, leuke spellen en jouw eigen figuur. Olli de uil helpt je op weg en leest alles voor.</p>
            <div class="lp-cta">${p ? `<a class="btn play big" href="#/home">Verder als ${esc(p.name)}</a>` : `<a class="btn play big" href="#/profiles/nieuw">Gratis beginnen</a>`}
              <a class="btn lp-ghost" href="#/profiles">${ps.length ? 'Inloggen' : 'Ik heb al een account'}</a></div>
            <div class="lp-chips"><span>${check} Gratis</span><span>${check} Geen reclame</span><span>${check} Met voorlezen</span></div>
          </div>
          <div class="lp-hero-art" aria-hidden="true">
            <span class="lp-b b1">${World.balloon('#ff5a5f', '7')}</span><span class="lp-b b2">${World.balloon('#4cc9ff', 'A')}</span><span class="lp-b b3">${World.balloon('#ffd32a', '+')}</span>
            <span class="lp-owl">${Art.owl('cheer', 150)}</span><span class="lp-kid">${Art.kid(p ? p.look : LOOKS[0], 130)}</span>
          </div>
        </div>
      </section>

      <section class="lp-sec" id="lp-waarom"><h2>Waarom kinderen en ouders Schooly fijn vinden</h2><p class="lp-lead">Alles wat je nodig hebt om elke dag een paar minuten met plezier te oefenen.</p>
        <div class="lp-ben">${BENEFITS.map(([ic, c, t, d]) => `<div class="lp-bc" style="--c:${c}"><i>${ic()}</i><b>${t}</b><small>${d}</small></div>`).join('')}</div></section>

      <div class="lp-stats"><div><b>${SUBJECTS.length}</b><span>vakken</span></div><div><b>${TOPICS.length}</b><span>onderwerpen</span></div><div><b>${GAMES.length}</b><span>spellen</span></div><div><b>6</b><span>groepen</span></div></div>

      <section class="lp-sec" id="lp-vakken"><h2>Alles voor de basisschool</h2><p class="lp-lead">Per groep precies de goede opdrachten. Voor groep 3 en 4 met plaatjes en voorlezen, voor oudere kinderen met meer tekst en uitdaging.</p>
        <span class="lp-swipe">Veeg voor meer ›</span><div class="lp-subj">${SUBJECTS.map(s => `<div class="lp-card" style="--c:${s.color}"><i>${Art.icons[s.id]}</i><b>${s.name}</b><small>${s.desc}</small></div>`).join('')}</div></section>

      <section class="lp-sec lp-games" id="lp-spellen"><h2>Echte spellen, echt leren</h2><p class="lp-lead">Race met de tafels, knal ballonnen, vang fruit of laad de zinnentrein. Met elk goed antwoord verdien je munten.</p>
        <span class="lp-swipe">Veeg voor meer ›</span><div class="lp-grow">${games.map(g => `<div class="lp-game" style="--c:${g.color}"><i>${Art.game[g.id]}</i><b>${g.name}</b><small>${g.desc}</small></div>`).join('')}</div></section>

      <section class="lp-sec lp-split"><div class="lp-figs" aria-hidden="true">${LOOKS.map((L, k) => `<span style="--k:${k}">${Art.kid(L, 96)}</span>`).join('')}</div>
        <div><h2>Maak je eigen figuur</h2><p class="lp-lead">Kies je haar, kleren en een huisdier. Spaar munten voor hoedjes, brillen, dansjes en spullen voor je eigen kamer.</p>
        <ul class="lp-list"><li>${check} Eigen figuur dat meedoet in de spellen</li><li>${check} Een kamer om in te richten</li><li>${check} Prijzen en medailles om te verdienen</li></ul></div></section>

      <section class="lp-sec"><h2>Zo werkt het</h2><div class="lp-steps">
        <div><em>1</em><b>Maak een account</b><small>Kies je naam, je groep en hoe je figuur eruitziet.</small></div>
        <div><em>2</em><b>Kies een vak</b><small>Volg de kaart met eilanden of doe de opdracht van de dag.</small></div>
        <div><em>3</em><b>Speel en verdien</b><small>Sterren voor goede antwoorden, munten voor je figuur.</small></div></div></section>

      <section class="lp-sec lp-split lp-parents" id="lp-ouders"><div><h2>Voor ouders</h2><p class="lp-lead">In het ouderportaal (met pincode) zie je hoe het gaat en stel je alles in.</p>
        <ul class="lp-list"><li>${check} Voortgang per vak en per onderwerp</li><li>${check} Natuurlijke voorleesstem: man, vrouw of kind</li><li>${check} Geen reclame en geen aankopen met echt geld</li><li>${check} Alle gegevens blijven op dit apparaat</li><li>${check} Werkt ook zonder internet als je hem eenmaal hebt geopend</li></ul></div>
        <div class="lp-owlbox" aria-hidden="true">${Art.owl('think', 150)}</div></section>

      <section class="gw lp-final">${World.scene('sky')}<div class="lp-final-in"><h2>Klaar om te beginnen?</h2>
        <div class="lp-cta">${p ? `<a class="btn play big" href="#/home">Verder spelen</a>` : `<a class="btn play big" href="#/profiles/nieuw">Account maken</a><a class="btn lp-ghost" href="#/profiles">Inloggen</a>`}</div></div></section>
      <footer class="lp-foot">Schooly · spelend leren voor groep 3 t/m 8</footer>
      <div class="lp-sticky" id="lpbar">${p ? `<a class="btn play" href="#/home">Verder als ${esc(p.name)}</a>` : `<a class="btn play" href="#/profiles/nieuw">Gratis beginnen</a><a class="btn lp-ghost" href="#/profiles">Inloggen</a>`}</div></div>`;
    /* op de telefoon: knoppenbalk onderin zodra de grote knoppen uit beeld zijn */
    const bar = $('#lpbar', m), cta = $('.lp-hero .lp-cta', m);
    const fin = $('.lp-final', m);
    const onScroll = () => { const r = cta.getBoundingClientRect(), f = fin.getBoundingClientRect(); bar.classList.toggle('show', r.bottom < 0 && f.top > innerHeight - 40); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    this.cleanup = () => removeEventListener('scroll', onScroll);
    $$('.lp-nav button', m).forEach(b => b.onclick = () => { const t = document.getElementById(b.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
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

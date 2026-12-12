/* Slimzy – landingspagina (#/welkom) en inloggen (#/profiles).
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
  const JR = window.SLIMZY_CONFIG.prijsJaar || { ex: '49,90', incl: '60,38', maandEx: '4,15', gratis: 2, korting: 17 };
  const FAQ = [
    ['Wat kost Slimzy?', `Slimzy kost €${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'} per maand exclusief btw (€${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} inclusief btw). Kies je voor een jaarabonnement, dan betaal je €${JR.ex} per jaar exclusief btw (€${JR.incl} inclusief btw): ${JR.gratis} maanden gratis.`+' De eerste 7 dagen zijn gratis en je hoeft daarvoor geen betaalgegevens in te vullen. Na 7 dagen stopt de proefperiode vanzelf; je zit nergens aan vast.'],
    ['Wat gebeurt er na de proefperiode?', 'Na 7 dagen kun je met je account niet meer inloggen. Er wordt niets afgeschreven, want je hebt geen betaalgegevens gegeven.'],
    ['Voor welke groepen is het?', 'Voor groep 1 tot en met groep 8. Kleuters (groep 1-2) krijgen een eigen kleuterstand met puzzels en spelletjes, waarbij alles wordt voorgelezen. Bij het aanmaken van een account kies je de groep; de opdrachten passen zich daaraan aan.'],
    ['Welke vakken zitten erin?', 'Rekenen, taal, spelling, Engels en wereldoriëntatie, met in totaal meer dan zestig onderwerpen.'],
    ['Kan ik meerdere kinderen toevoegen?', 'Ja, tot 3 kinderen. Met één account voor de ouder maak je voor elk kind een eigen figuur, eventueel met een geheime inlogcode. Dat valt allemaal onder hetzelfde abonnement.'],
    ['Waar worden de gegevens bewaard?', 'In je eigen account, beveiligd opgeslagen in de EU. Alleen jij kunt erbij, en je kunt op elk apparaat inloggen en verder gaan waar je was.'],
    ['Kan ik Slimzy als app gebruiken?', 'Ja. Slimzy is een web-app: je zet hem zonder app store op je beginscherm. Op een iPhone of iPad doe je dat in Safari via het deel-icoon en <b>Zet op beginscherm</b>. Op Android tik je in Chrome op het menu en kies je <b>App installeren</b>. Daarna opent Slimzy als gewone app.'],
    ['Kan ik Slimzy cadeau geven?', 'Ja, met een cadeaubon voor 3, 6 of 12 maanden. Je kiest een ontwerp (verjaardag, Sinterklaas, kerst of zomaar) en schrijft er een berichtje bij. Na betaling krijg je de bon met een code per e-mail. De ontvanger maakt een account en vult de code in bij het ouderportaal. Na de periode stopt Slimzy vanzelf; er wordt niets automatisch verlengd. <a href="#/welkom/cadeaubon">Cadeaubon bestellen</a>'],
    ['Werkt het zonder internet?', 'Ja. Als je eenmaal bent ingelogd, kun je ook zonder internet oefenen. Je voortgang wordt opgeslagen zodra er weer verbinding is.']
  ];
  /* gekleurde badges voor de voordelenlijst */
  const BADGES = [
    ['#ff5a5f', IC.shield, 'Vrij van reclame', 'Geen advertenties, geen chat en geen aankopen in de app. Alleen vrolijke spellen waar je kind van leert.'],
    ['#4c9aff', IC.voice, 'Alles wordt voorgelezen', 'Een natuurlijke stem leest elke vraag voor. Ideaal voor kinderen die nog niet zo goed kunnen lezen.'],
    ['#22b573', IC.chart, 'Volg de voortgang', 'Benieuwd wat je kind leert? In het ouderportaal zie je per vak en onderwerp hoe het gaat.'],
    ['#f0a92a', IC.offline, 'Overal verder spelen', 'Je voortgang staat in je account. Log in op een tablet, telefoon of computer en ga verder waar je was.']
  ];
  const look = (skin, hair, hc, shirt, extra = {}) => ({ skin: Art.SKIN[skin], hair, hairColor: Art.HAIRC[hc], shirt: Art.SHIRT[shirt], hat: null, glasses: null, pattern: null, ...extra });
  const KIDS = [look(1, 'staart', 3, 5), look(3, 'krul', 0, 1), look(0, 'kort', 2, 2)];
  const GROUPS = [
    ['Groep 3 en 4', 'Rekenen met plaatjes, letters en klanken. Elke vraag wordt voorgelezen.'],
    ['Groep 5 en 6', 'Tafels, spelling en lezen op eigen tempo en niveau.'],
    ['Groep 7 en 8', 'Breuken, procenten en Engels. Klaar voor de middelbare school.']
  ];
  const ARROW = LI('<path d="M5 12h14M13 6l6 6-6 6"/>');
  const DL = LI('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>');
  const USER = LI('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>');
  /* golvende overgang tussen twee kleuren */
  const wave = (cls, d) => `<svg class="ln-wave ${cls}" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;

  /* plaatjes voor de groepspagina's */
  const qCard = (sub, q, body, opts, ok, speak, rot = -1.5) => `<div class="ln-ill ln-q" style="transform:rotate(${rot}deg)"><div class="ln-q-top"><small>${sub}</small>${speak ? `<span class="ln-spk">${IC.voice}</span>` : ''}</div><b>${q}</b>${body ? `<div class="ln-q-objs">${body}</div>` : ''}<div class="ln-q-opts" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map((o, k) => `<span class="${k === ok ? 'ok' : ''}">${o}</span>`).join('')}</div></div>`;
  const stairs = () => `<div class="ln-ill ln-stairs"><div class="ln-st">${['#ff5a5f', '#ff9f43', '#ffd32a', '#22b573', '#4c9aff', '#a259ff'].map((c, k) => `<span style="--h:${34 + k * 22}px;--c:${c}"><b>${k + 1}</b></span>`).join('')}</div><span class="ln-st-owl">${Art.owl('cheer', 96)}</span></div>`;
  const figure = (k, extra, pet) => `<div class="ln-ill gp-fig"><span class="gp-fig-k">${Art.kid({ ...KIDS[k], ...extra }, 150)}</span>${pet ? `<span class="gp-fig-p">${Art.pet(pet)}</span>` : ''}<span class="gp-coin"><i>${Art.icons.munt}</i><b>120</b></span><span class="gp-buy">Gekocht!</span></div>`;
  const explain = (sub, q, opts, ok, why) => `<div class="ln-ill gp-expl">${qCard(sub, q, '', opts, ok, false, 0)}<div class="gp-why"><span>${Art.owl('think', 64)}</span><p>${why}</p></div></div>`;
  const story = () => `<div class="ln-ill ln-q" style="transform:rotate(1.5deg)"><div class="ln-q-top"><small>Leeshoek</small><span class="ln-spk">${IC.voice}</span></div><b>De verloren sleutel</b><p class="gp-story">Sam zoekt overal naar de sleutel van de schuur. Onder de mat? Niet daar. In de jaszak van opa? Ook niet. Dan blaft Bobbie bij de bloempot...</p><small class="gp-sq">Waar ligt de sleutel, denk je?</small><div class="ln-q-opts" style="grid-template-columns:1fr 1fr"><span class="ok">bij de bloempot</span><span>onder de mat</span></div></div>`;
  const goals = (names) => `<div class="ln-ill ln-dash gp-goals"><div class="ln-dash-h"><span>${Ico.doel}</span><div><b>Jouw dagdoelen</b><small>+30 munten als alles af is</small></div></div>${names.map((n, k) => `<div class="gp-goal ${k ? '' : 'done'}"><b>${n}</b><span>${k ? 'Start' : Ico.mini('check')}</span></div>`).join('')}</div>`;
  const dash = (title, rows) => `<div class="ln-ill ln-dash"><div class="ln-dash-h"><span>${Art.kidHead(KIDS[2], 40)}</span><div><b>${title}</b><small>Voorbeeld</small></div></div>${rows.map(([n, v, c, lab]) => `<div class="ln-dr"><span>${n}</span><div class="ln-bar"><i style="width:${v}%;background:${c}"></i></div><b>${lab || v + '%'}</b></div>`).join('')}</div>`;
  const advice = () => `<div class="ln-ill ln-dash gp-adv"><div class="ln-dash-h"><span>${Art.icons.ouders}</span><div><b>Advies</b><small>Hier heeft Sam het nog moeilijk mee</small></div></div>
    ${[['Breuken', 48, 'Heel lastig', 'hard'], ['Procenten', 61, 'Lastig', 'mid'], ['Verhoudingen', 70, 'Kan nog beter', 'soft']].map(([n, v, l, c]) => `<div class="gp-adv-r"><div><b>${n}</b><span class="adv-tag ${c}">${l}</span></div><div class="ln-bar"><i style="width:${v}%;background:linear-gradient(90deg,#ff6b6b,#ffb020)"></i></div></div>`).join('')}
    <div class="gp-switch"><i></i>Oefenplan aan</div></div>`;
  /* voorbeeld van het weekrapport uit het ouderportaal (verzonnen kind, geen echte gegevens) */
  const weekRapport = () => {
    const eind = new Date(); eind.setDate(eind.getDate() - 1); const begin = new Date(eind); begin.setDate(begin.getDate() - 6);
    const f = (d, m) => d.toLocaleDateString('nl-NL', m ? { day: 'numeric', month: 'long' } : { day: 'numeric' });
    const reeks = begin.getMonth() === eind.getMonth() ? `${f(begin)} t/m ${f(eind, 1)}` : `${f(begin, 1)} t/m ${f(eind, 1)}`;
    const dagen = Array.from({ length: 7 }, (_, i) => { const d = new Date(begin); d.setDate(d.getDate() + i); return d.toLocaleDateString('nl-NL', { weekday: 'short' }).slice(0, 2); });
    const v = [14, 22, 0, 25, 17, 28, 20], mx = 30;
    const rij = (t, n, c) => `<p><span>${t}</span><span class="wk-bar"><i style="width:${n}%;background:${c}"></i></span><b>${n}%</b></p>`;
    return `<div class="ln-ill wk" aria-hidden="true">
      <div class="wk-h"><span class="wk-av">${Art.kidHead(KIDS[0], 44)}</span><div><b>Weekrapport van Sam</b><small>Groep 5 · ${reeks}</small></div><em>Voorbeeld</em></div>
      <div class="wk-kpi"><div><b>126</b><small>vragen</small></div><div><b>84%</b><small>goed</small></div><div><b>72</b><small>minuten</small></div><div><b>6</b><small>dagen geoefend</small></div></div>
      <div class="wk-bars">${v.map((x, i) => `<span><i style="height:${Math.max(4, x / mx * 100)}%" class="${x ? '' : 'leeg'}"></i><small>${dagen[i]}</small></span>`).join('')}</div>
      <div class="wk-cols"><div class="wk-ok"><h5>${Ico.mini('check')}Gaat goed</h5>${rij('Tafel van 7', 92, '#22b573')}${rij('Klokkijken', 88, '#22b573')}${rij('Werkwoorden', 85, '#22b573')}</div>
        <div class="wk-hard"><h5>${Ico.mini('doel')}Nog lastig</h5>${rij('Breuken', 54, '#ff9f43')}${rij('Lange deelsommen', 58, '#ff9f43')}</div></div>
      <div class="wk-tip"><b>Tip voor thuis</b>Laat Sam bij het eten uitrekenen hoeveel stukken een halve of een kwart pizza is.</div>
      <div class="wk-plan"><span class="wk-sw"><i></i></span>Oefenplan aan: breuken komen elke dag even terug</div>
    </div>`;
  };
  const ILL = {
    3: () => [
      [qCard('Rekenen · groep 3', 'Hoeveel appels zijn het?', objRow(5, 'appel'), ['4', '5', '6'], 1, true), 'Olli leest alles voor', 'Tikt je kind op de luidspreker, dan leest Olli de vraag voor. Zo kan je kind ook oefenen als het lezen nog niet zo snel gaat. De knoppen zijn groot en duidelijk, en bij bijna elke vraag hoort een plaatje.'],
      [qCard('Taal · groep 3', 'Met welke letter begint dit woord?', `<span class="gp-pic1">${Pic('vis')}</span>`, ['m', 'v', 'k'], 1, true, 1.5), 'Letters en klanken', 'Je kind leert letters en klanken herkennen met plaatjes van dingen die het kent: een vis, een boom, een maan. Later volgen hele woorden en korte zinnen.'],
      [stairs(), 'Elke dag een stapje verder', 'Slimzy begint makkelijk en wordt pas moeilijker als het goed gaat. Wat nog lastig is, komt een paar dagen later vanzelf terug. Zo blijft het leuk en leert je kind het echt.'],
      [figure(0, { hat: 'kroon' }, 'kuiken'), 'Munten voor een eigen figuurtje', 'Met elk goed antwoord verdient je kind munten. Daarmee koopt het een kroon, een huisdier of een dansje voor een eigen figuurtje. Elke dag liggen er nieuwe spullen in de winkel.']],
    5: () => [
      [qCard('Rekenen · groep 5', '7 × 8 = ?', '', ['54', '56', '64'], 1, false), 'De tafels, tot ze er vanzelf uitkomen', 'Korte rondes met de tafels, en spellen als Tafelrace en Ballonnen knallen. Wat je kind al kent, komt minder vaak terug; de lastige tafels juist vaker.'],
      [explain('Spelling · groep 6', 'Welk woord is goed geschreven?', ['hont', 'hond'], 1, 'Je hoort een t, maar het is <b>hond</b>. Maak het woord langer: hon<b>d</b>en. Dan hoor je de d.'), 'Spelling met uitleg', 'Gaat er iets mis, dan legt Olli kort uit hoe het zit. Daarna probeert je kind het nog een keer. Zo leert het de regel, en niet alleen het antwoord.'],
      [story(), 'Begrijpend lezen in de Leeshoek', 'Korte, grappige verhaaltjes met vragen erover. Je kind leest zelf, of laat Olli voorlezen. Zo oefent het lezen én begrijpen wat er staat.'],
      [goals(['Tafels van 7 en 8', 'Hoofdletters']), 'Dagdoelen op maat', 'Zet in het ouderportaal het oefenplan aan. Je kind krijgt dan elke dag een paar doelen met precies de onderwerpen die nog lastig zijn, en munten als alles af is.']],
    7: () => [
      [qCard('Rekenen · groep 7', 'Hoeveel is 25% van 80?', '', ['20', '25', '40'], 0, false), 'Breuken, procenten en verhoudingen', 'Stap voor stap van makkelijk naar moeilijk, met uitleg bij elke fout. Precies de stof waar veel kinderen in groep 7 en 8 tegenaan lopen.'],
      [qCard('Engels · groep 8', 'Wat betekent "library"?', `<span class="gp-pic1">${Pic('boek')}</span>`, ['winkel', 'bibliotheek', 'school'], 1, true, 1.5), 'Engels voor de brugklas', 'Woorden, zinnen en luisteroefeningen in het Engels, met een stem die alles uitspreekt. Een fijne voorsprong voor de middelbare school.'],
      [dash('Oefentoets', [['Lezen', 82, '#4c9aff', '2F'], ['Taal', 70, '#a259ff', '1F'], ['Rekenen', 88, '#ff7a59', '2F']]), 'Oefenen voor de doorstroomtoets', 'Oefentoetsen voor lezen, taal en rekenen, zoals op school. Na afloop zie je per onderdeel een niveau, zodat je weet waar nog winst te halen is.'],
      [advice(), 'Advies voor jou als ouder', 'In het ouderportaal zie je waar je kind het nog moeilijk mee heeft. Met één tik zet je een oefenplan aan: dan oefent je kind elke dag precies die onderwerpen.']]
  };

  /* ---------- pagina per groep (#/welkom/groep3, groep5, groep7): filmpje bovenaan en uitleg eronder ---------- */
  const GP = {
    3: { name: 'Groep 3 en 4', g: [3, 4], color: '#ff9f43', kid: 0,
      intro: 'In groep 3 en 4 leert je kind lezen, schrijven en rekenen. Slimzy oefent dat spelenderwijs: met plaatjes, grote knoppen en Olli, die alles voorleest als je kind op de luidspreker tikt.',
      steps: [['#4c9aff', IC.voice, 'Olli leest voor', 'Tik op de luidspreker en Olli leest de vraag voor. Zo kan je kind ook oefenen als het lezen nog niet zo snel gaat.'],
        ['#ff5a5f', IC.picture, 'Plaatjes bij alles', 'Tellen met appels, letters bij een vis of een boom. Jonge kinderen leren het best met iets om naar te kijken.'],
        ['#22b573', IC.level, 'Op eigen tempo', 'Gaat het goed, dan wordt het iets moeilijker. Wat nog lastig is, komt een paar dagen later vanzelf terug.'],
        ['#f0a92a', IC.star, 'Munten en sterren', 'Elk goed antwoord levert sterren en munten op. Daarmee koopt je kind spullen voor een eigen figuurtje en kamer.']] },
    5: { name: 'Groep 5 en 6', g: [5, 6], color: '#22b573', kid: 1,
      intro: 'In groep 5 en 6 draait veel om de tafels, spelling en begrijpend lezen. Slimzy oefent precies dat, met korte rondes en spellen waarin je de tafels bijna vanzelf leert.',
      steps: [['#ff5a5f', IC.game, 'Tafels in spellen', 'Race met de tafels of knal ballonnen met het goede antwoord. Zo oefent je kind de tafels tot ze er vanzelf uitkomen.'],
        ['#a259ff', IC.check, 'Spelling met uitleg', 'Gaat er iets mis, dan legt Olli kort uit waarom. Daarna probeert je kind het nog een keer.'],
        ['#4c9aff', IC.picture, 'Leeshoek', 'Korte verhaaltjes met vragen erover, om begrijpend lezen te oefenen.'],
        ['#22b573', IC.level, 'Dagdoelen', 'Zet in het ouderportaal het oefenplan aan, dan krijgt je kind elke dag doelen met wat nog lastig is.']] },
    7: { name: 'Groep 7 en 8', g: [7, 8], color: '#6c4ef2', kid: 2,
      intro: 'In groep 7 en 8 gaat het om breuken, procenten, Engels en de doorstroomtoets. Slimzy helpt je kind zich voor te bereiden op de middelbare school, zonder stress.',
      steps: [['#ff5a5f', IC.level, 'Breuken en procenten', 'Stap voor stap van makkelijk naar moeilijk, met uitleg bij elke fout.'],
        ['#00b894', IC.voice, 'Engels', 'Woorden en zinnen in het Engels, met een stem die ze uitspreekt.'],
        ['#6c4ef2', IC.chart, 'Doorstroomtoets oefenen', 'Oefentoetsen voor lezen, taal en rekenen, met per onderdeel een niveau-indicatie.'],
        ['#f0a92a', IC.shield, 'Advies voor ouders', 'In het ouderportaal zie je waar je kind het nog moeilijk mee heeft, en zet je met één tik een oefenplan aan.']] }
  };
  function groupPage(m, g, NEW, LOGIN) {
    const G = GP[g], [lo, hi] = G.g;
    const subj = SUBJECTS.map(sb => ({ sb, ts: TOPICS.filter(t => t.s === sb.id && t.g[0] <= hi && t.g[1] >= lo) })).filter(x => x.ts.length);
    const others = [3, 5, 7].filter(x => x !== g);
    m.innerHTML = `<div class="ln ln-gp" style="--gc:${G.color}">
      <header class="ln-top"><div class="ln-in">
        <a class="ln-brand" href="#/welkom">${Art.owl('happy', 40)}<b>Slimzy<small>spelend leren</small></b></a>
        <a class="ln-login" href="${LOGIN}" aria-label="Inloggen"><i>${USER}</i><span>Inloggen</span></a>
        <a class="ln-yel" href="${NEW}">Account aanmaken</a></div></header>

      <section class="ln-hero gp-hero"><div class="ln-in">
        <a class="gp-back" href="#/welkom"><i>${ARROW}</i>Alle groepen</a>
        <div class="gp-head"><span class="gp-kid">${Art.kid(KIDS[G.kid], 86)}</span><div><h1>Slimzy voor ${G.name.toLowerCase()}</h1><p>${G.intro}</p></div></div>
        <div class="gp-film"><div class="gp-film-h"><b>Kijk mee: zo oefen je met Slimzy</b><button class="gp-snd" id="gpsnd" aria-pressed="false"><i>${IC.voice}</i><span>Geluid aan</span></button></div><div id="gpfilm"></div></div>
        <div class="gp-cta"><a class="ln-yel big" href="${NEW}" data-start>Gratis proberen met ${G.name.toLowerCase()}</a><small>7 dagen gratis · daarna €${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'} per maand excl. btw (€${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} incl. btw) · geen betaalgegevens nodig</small></div>
      </div>${wave('w1', 'M0 40 C 240 90 480 90 720 55 C 960 20 1200 0 1440 30 V90 H0Z')}</section>

      <section class="ln-blk"><div class="ln-in">
        <h2>Wat leert je kind in ${G.name.toLowerCase()}?</h2>
        <p>Dit zijn de onderwerpen die in Slimzy klaarstaan. Ze sluiten aan bij wat er op school in ${G.name.toLowerCase()} aan bod komt.</p>
        <div class="gp-subj">${subj.map(({ sb, ts }) => `<div class="gp-sc" style="--c:${sb.color}"><div class="gp-sc-h"><i>${Art.icons[sb.id]}</i><b>${sb.name}</b><small>${ts.length} onderwerpen</small></div>
          <div class="gp-tps">${ts.slice(0, 7).map(t => `<span>${t.name}</span>`).join('')}${ts.length > 7 ? `<span class="more">en nog ${ts.length - 7}</span>` : ''}</div></div>`).join('')}</div>
      </div></section>

      ${ILL[g]().map(([ill, t, d], k) => `<section class="ln-blk gp-ib ${k % 2 ? 'alt' : ''}"><div class="ln-in"><div class="gp-ill">${ill}</div><div class="gp-txt"><h2>${t}</h2><p>${d}</p></div></div></section>`).join('')}

      <section class="ln-blk"><div class="ln-in">
        <h2>${GAMES.length} leerspellen</h2>
        <p>Naast de oefenvragen zijn er spellen waarin je kind rekent, spelt en leest zonder dat het voelt als huiswerk.</p>
        <div class="gp-games">${GAMES.map(x => `<span style="--c:${x.color}"><i>${Art.game[x.id]}</i><b>${x.name}</b></span>`).join('')}</div>
      </div></section>

      <section class="ln-blk"><div class="ln-in">
        <h2>Jij kijkt mee als ouder</h2>
        <ul class="ln-badges gp-steps">${[['#22b573', IC.chart, 'Weekrapport', 'Wat gaat goed, wat is nog lastig, en hoeveel minuten er is geoefend.'],
          ['#ff5a5f', IC.star, 'Advies en dagdoelen', 'Slimzy laat zien waar je kind moeite mee heeft. Zet het oefenplan aan en je kind oefent elke dag precies die onderwerpen.'],
          ['#4c9aff', IC.shield, 'Veilig en zonder reclame', 'Het ouderportaal zit achter een pincode. Je stelt er ook een schermtijdgrens in.']].map(([c, ic, t, d]) => `<li><i style="--c:${c}">${ic}</i><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ul>
      </div></section>

      <section class="ln-blk gp-band"><div class="ln-in">
        <span class="gp-band-owl">${Art.owl('cheer', 110)}</span>
        <h2>Klaar om te beginnen?</h2>
        <p>Probeer Slimzy 7 dagen gratis met ${G.name.toLowerCase()}.</p>
        <a class="ln-yel big" href="${NEW}" data-start>Gratis proberen</a>
        <div class="gp-others">Andere groepen: ${others.map(x => `<a href="#/welkom/groep${x}">${GP[x].name}</a>`).join('')}</div>
      </div></section>
      <footer class="ln-foot"><div class="ln-in"><div class="ln-brand">${Art.owl('happy', 34)}<b>Slimzy<small>spelend leren</small></b></div>
        <nav><a href="#/welkom">Home</a><a href="${LOGIN}">Inloggen</a></nav>
        ${typeof Legal !== 'undefined' ? Legal.foot() : ''}
        <small>Voor groep 1 t/m 8 · €${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'} per maand excl. btw (€${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} incl. btw), de eerste 7 dagen gratis · Zonder reclame</small></div></footer></div>`;
    if (!Cloud.on) $$('.ln-yel', m).forEach(a => a.onclick = e => { e.preventDefault(); this.quickStart(g); });
    const opts = { loop: true, sound: false }, film = Intro.play($('#gpfilm', m), g, opts), sb = $('#gpsnd', m);
    sb.onclick = () => { opts.sound = !opts.sound; sb.setAttribute('aria-pressed', opts.sound); sb.classList.toggle('on', opts.sound); $('span', sb).textContent = opts.sound ? 'Geluid uit' : 'Geluid aan'; };
    const top = $('.ln-top', m), onScroll = () => top.classList.toggle('sc', Scroller.y > 8), off = Scroller.on(onScroll); onScroll();
    this.cleanup = () => { film.stop(); off(); };
  }

  /* de landingspagina in tabbladen: Home, Spellen, Voor ouders en Prijs */
  const TABS_L = [['home', 'Home', 'huis'], ['spellen', 'Spellen', 'gamepad'], ['ouders', 'Voor ouders', 'vrienden'], ['prijs', 'Prijs', 'geldzak']];
  const tabUrl = k => k === 'home' ? '#/welkom' : '#/welkom/' + k;
  const TKOP = {
    home: ['Slimzy', 'Probeer het meteen en bekijk het filmpje'],
    spellen: ['Leren met spellen', 'Echte leerspellen, oefenen met de stof van school, een eigen kleuterstand en het Speelhuis om samen te spelen.', 'Spellen, kleuterstand en het Speelhuis'],
    ouders: ['Voor ouders', 'Jij kijkt mee: elke week een rapport, een oefenplan dat zich aanpast en Slimzy als app op je telefoon of tablet.', 'Weekrapport, oefenplan en de app'],
    prijs: ['Prijs', '7 dagen gratis proberen. Daarna kies je zelf: per maand of per jaar. Of geef Slimzy cadeau.', 'Per maand, per jaar of als cadeaubon']
  };
  const TDEEL = {
    home: ['.ln-hero:not(.ln-thero)', '#lndemo', '#lnfilm', '#lngroei', '.ln-next'],
    spellen: ['.ln-thero', '#lnspellen', '#lnschool', '#lnplezier', '#lnkleuter', '#lnspeelhuis', '.ln-next'],
    ouders: ['.ln-thero', '#lnrapport', '#lnapp', '.ln-klas', '#lnrev', '.ln-next'],
    prijs: ['.ln-thero', '.ln-price', '.ln-terms', '#lncadeau', '.ln-faqs', '.ln-next']
  };
  App.vWelkom = function (m, sub) {
    const NEW = Cloud.on ? '#/aanmelden' : '#/profiles/nieuw', LOGIN = Cloud.on ? '#/inloggen' : '#/profiles';
    sub = String(sub || '').split(/[?#]/)[0];
    const tab = TABS_L.some(t => t[0] === sub) ? sub : 'home';
    if (sub === 'cadeaubon' && typeof Cadeau !== 'undefined') return Cadeau.page(this, m, arguments[2], NEW, LOGIN);
    if (/^groep[357]$/.test(sub || '')) return groupPage.call(this, m, +sub.slice(5), NEW, LOGIN);
    if (typeof Legal !== 'undefined' && Legal.has(sub)) return Legal.page(this, m, sub, NEW, LOGIN);
    const phone = `<div class="ln-phone"><div class="ln-screen">${World.scene('sky')}
        <div class="ghud">${World.hearts('x', 3)}${World.pill(World.IC.star, '', 12)}</div><div class="gsign">6 × 7 = ?</div>
        <span class="ln-bal a">${World.balloon('#ff5a5f', 36)}</span><span class="ln-bal b">${World.balloon('#4cc9ff', 42)}</span><span class="ln-bal c">${World.balloon('#ffd32a', 48)}</span>
        <span class="ln-owl">${Art.owl('cheer', 58)}</span></div></div>`;
    const steps = [3, 4, 5, 6, 7, 8].map((g, k) => `<span style="--h:${34 + k * 22}px;--c:${['#ff5a5f', '#ff9f43', '#ffd32a', '#22b573', '#4c9aff', '#a259ff'][k]}"><b>${g}</b></span>`).join('');
    m.innerHTML = `<div class="ln">
      <header class="ln-top"><div class="ln-in">
        <a class="ln-brand" href="#/welkom">${Art.owl('happy', 40)}<b>Slimzy<small>spelend leren</small></b></a>
        <button class="ln-dl" id="lndl" aria-label="App downloaden"><i>${DL}</i><span>App downloaden</span></button>
        <a class="ln-login" href="${LOGIN}" aria-label="Inloggen"><i>${USER}</i><span>Inloggen</span></a>
        <a class="ln-yel" href="${NEW}">Account aanmaken</a></div>
        <nav class="ln-tabs" aria-label="Onderdelen van de website"><div class="ln-in">${TABS_L.map(([k, t, ic]) => `<a href="${tabUrl(k)}" class="${k === tab ? 'on' : ''}"${k === tab ? ' aria-current="page"' : ''}><i>${Ico.mini(ic)}</i><span>${t}</span></a>`).join('')}</div></nav></header>
      ${tab === 'home' ? '' : `<section class="ln-hero ln-thero"><div class="ln-in"><h1>${TKOP[tab][0]}</h1><p>${TKOP[tab][1]}</p></div>${wave('w1', 'M0 40 C 240 90 480 90 720 55 C 960 20 1200 0 1440 30 V90 H0Z')}</section>`}

      <section class="ln-hero"><div class="ln-in">
        <h1>Ontdek hoe leuk oefenen kan zijn</h1>
        <p>Slimzy heeft ${GAMES.length} leerspellen en honderden oefenvragen voor rekenen, taal, spelling, Engels en wereldoriëntatie. In het ouderportaal volg je eenvoudig de voortgang.</p>
        <div class="ln-hnote"><span>${IC.star}</span>7 dagen gratis proberen · daarna €${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'} per maand excl. btw (€${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} incl. btw) · geen betaalgegevens nodig</div>
        <figure class="ln-photo"><picture><source type="image/webp" srcset="img/kind-tablet-480.webp 480w, img/kind-tablet-720.webp 720w, img/kind-tablet.webp 1200w" sizes="(min-width: 1000px) 880px, 92vw"><img src="img/kind-tablet.jpg" srcset="img/kind-tablet-720.jpg 720w, img/kind-tablet.jpg 1200w" sizes="(min-width: 1000px) 880px, 92vw" width="1200" height="900" alt="Een meisje op de bank speelt Slimzy op een tablet en tikt op het eiland Spellen" decoding="async" fetchpriority="high"></picture></figure>
        <div class="ln-groups">${GROUPS.map(([t, d], k) => `<a class="ln-gc" href="#/welkom/groep${[3, 5, 7][k]}" data-groep="${[3, 5, 7][k]}"><span class="ln-gfig">${Art.kid(KIDS[k], 92)}</span><div><b>${t} <i>${ARROW}</i></b><p>${d}</p><span class="ln-play"><i></i>Filmpje en uitleg</span></div></a>`).join('')}</div>
      </div>${wave('w1', 'M0 40 C 240 90 480 90 720 55 C 960 20 1200 0 1440 30 V90 H0Z')}</section>

      ${typeof Demo !== 'undefined' ? Demo.section() : ''}

      <section class="ln-blk ln-film" id="lnfilm"><div class="ln-in">
        <div class="ln-ftxt"><h2>Bekijk Slimzy in 30 seconden</h2>
          <p>Geen strijd meer om het oefenen: met Slimzy wil je kind zelf. Kijk hoe het werkt.</p>
          <ul>${['Leren met spellen, voor groep 1 tot en met 8', 'Olli leest alles voor', 'Jij ziet de voortgang in het ouderportaal'].map(x => `<li>${IC.check}${x}</li>`).join('')}</ul></div>
        <div class="ln-fphone"><video class="ln-vid" src="img/slimzy-film.mp4" poster="img/slimzy-film.jpg" playsinline preload="none" width="540" height="960" aria-label="Filmpje over Slimzy"></video>
          <button class="ln-fplay" type="button" aria-label="Filmpje afspelen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5 L19 12 L8 19Z" fill="currentColor"/></svg></button></div>
      </div></section>


      <section class="ln-blk ln-duo" id="lngroei"><div class="ln-in">
        <div class="ln-ill ln-stairs" aria-hidden="true"><div class="ln-st">${steps}</div><span class="ln-st-owl">${Art.owl('cheer', 96)}</span></div>
        <h2>Slimzy groeit met je kind mee</h2>
        <p>Van groep 1 tot en met groep 8. Kleuters krijgen een eigen kleuterstand met puzzels en spelletjes. De opdrachten passen bij de groep van je kind, en wat nog lastig is komt vanzelf terug. Extra oefenen of juist iets moeilijkers? Het kan allebei.</p>
        <ul class="ln-badges">${BADGES.map(([c, ic, t, d]) => `<li><i style="--c:${c}">${ic}</i><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ul>
      </div></section>

      <section class="ln-blk ln-duo flip ln-kl" id="lnkleuter"><div class="ln-in">
        <div class="ln-ill ln-klfilm"><div class="ln-klphone"><video class="ln-loop" src="img/kleuter-film.mp4" data-poster="img/kleuter-film.jpg" muted loop playsinline preload="none" width="390" height="700" aria-label="Filmpje van de kleuterspelletjes: puzzel, memory en kleurplaat"></video></div>
          <span class="ln-kltag">Groep 1-2</span></div>
        <h2>Ook voor kleuters</h2>
        <p>Voor groep 1 en 2 heeft Slimzy een eigen kleuterstand. Olli leest alles voor, dus lezen hoeft nog niet. Er is geen tijdsdruk en een fout geeft alleen een zacht "probeer nog eens". Elke dag is er een nieuw spelletje van de dag, een kleurplaat en een woord van de dag. En hoe vaker je kind speelt, hoe moeilijker het wordt.</p>
        <div class="ln-klgames">${(typeof Kleuter !== 'undefined' ? Kleuter.SPELLEN : []).map(g => `<span style="--c:${g.c}"><i>${g.ic()}</i>${g.naam}</span>`).join('')}</div>
      </div></section>

      <section class="ln-blk ln-duo flip" id="lnspellen"><div class="ln-in">
        <div class="ln-ill ln-gamesill" aria-hidden="true">${phone}<div class="ln-tiles">${GAMES.slice(0, 4).map(g => `<span style="--c:${g.color}">${Art.game[g.id]}</span>`).join('')}</div></div>
        <h2>Leren met echte spellen</h2>
        <p>Race met de tafels, knal ballonnen met het goede antwoord of laad woorden in de zinnentrein. Elk goed antwoord levert sterren en munten op voor een eigen figuur en kamer.</p>
      </div></section>

      <section class="ln-blk ln-duo" id="lnschool"><div class="ln-in">
        <div class="ln-ill ln-q" aria-hidden="true"><div class="ln-q-top"><small>Rekenen · groep 3</small><span class="ln-spk">${IC.voice}</span></div><b>Hoeveel appels zijn het?</b>
          <div class="ln-q-objs">${objRow(7, 'appel')}</div><div class="ln-q-opts"><span>6</span><span class="ok">7</span><span>8</span></div></div>
        <h2>Oefenen met de stof van school</h2>
        <p>Rekenen, taal, spelling, Engels en wereldoriëntatie, met meer dan ${Math.floor(TOPICS.length / 10) * 10} onderwerpen. Jonge kinderen rekenen met plaatjes, oudere kinderen krijgen meer tekst en uitdaging.</p>
        <div class="ln-subj">${SUBJECTS.map(s => `<span><i>${Art.icons[s.id]}</i>${s.name}</span>`).join('')}</div>
      </div></section>

      <section class="ln-blk ln-duo flip" id="lnplezier"><div class="ln-in">
        <div class="ln-ill ln-joy" aria-hidden="true"><span class="ln-joy-c">${Art.chest()}</span><span class="ln-joy-o">${Art.owl('wow', 120)}</span><span class="ln-joy-s s1">${Art.obj.ster}</span><span class="ln-joy-s s2">${Art.obj.ster}</span><span class="ln-joy-s s3">${Art.obj.ster}</span></div>
        <h2>Geen druk, wel plezier</h2>
        <p>Bij Slimzy mag je fouten maken. Je krijgt een hint, probeert het opnieuw en leert ervan. Sterren, munten en prijzen houden het leuk, zodat je kind zelf nog een rondje wil.</p>
      </div></section>

      <section class="ln-blk ln-duo ln-wk" id="lnrapport"><div class="ln-in">
        ${weekRapport()}
        <h2>Elke week een rapport</h2>
        <p>In het ouderportaal zie je in één oogopslag hoe het gaat: hoeveel je kind heeft geoefend, wat goed gaat en wat nog lastig is. Zo weet je precies waar je kind staat, zonder elke dag mee te kijken.</p>
        <ul class="wk-list">${[['check', 'Wat goed gaat en wat nog lastig is, per onderwerp'], ['doel', 'Oefenplan: lastige onderwerpen komen elke dag vanzelf even terug'], ['lezen', 'Een tip om thuis samen te oefenen'], ['klok', 'Schermtijd en een weekdoel stel je zelf in'], ['slot', 'Beveiligd met een pincode, voor tot 3 kinderen']].map(([ic, t]) => `<li><i>${Ico.mini(ic)}</i>${t}</li>`).join('')}</ul>
      </div></section>

      <section class="ln-blk ln-duo ln-sh" id="lnspeelhuis"><div class="ln-in">
        <figure class="ln-ill kl-lphoto ln-shphoto"><img src="img/speelhuis-tablet.jpg" srcset="img/speelhuis-tablet-640.jpg 640w, img/speelhuis-tablet.jpg 1100w" sizes="(min-width: 1000px) 540px, 92vw" width="1100" height="825" alt="Vier kinderen zitten samen op de grond en spelen in het Speelhuis van Slimzy op hun tablet" loading="lazy" decoding="async">
          <div class="kl-lbadge ln-shbadge" aria-hidden="true"><span class="ln-shmunt">${Art.icons.munt}</span><div><b>5 minuten spelen</b><small>voor 20 munten</small></div></div></figure>
        <h2>Eerst leren, dan samen ontspannen</h2>
        <p>Met de munten die je kind verdient door te oefenen, koopt het speeltijd in het Speelhuis. Daar speelt het samen met klasgenootjes, vriendjes en vriendinnetjes in gezellige speelkamers: dansen in de disco, van de glijbaan, op de trampoline of gewoon samen kletsen. En in een eigen huis richt je kind de kamers in met meubels.</p>
        <ul class="ln-shl">
          <li><i>${Ico.klok}</i><span><b>Speeltijd kopen met munten</b>5, 10 of 15 minuten. Zo blijft schermtijd beperkt en komt leren eerst.</span></li>
          <li><i>${Ico.vrienden}</i><span><b>Samen met vrienden</b>Voeg vriendjes uit de klas toe met hun code en speel samen in elkaars huis.</span></li>
          <li><i>${Pic('stoel')}</i><span><b>Je eigen kamer inrichten</b>Koop meubels en nieuwe kamers, en maak je huis helemaal zoals jij het wilt.</span></li>
          <li><i>${Ico.slot}</i><span><b>Veilig</b>Schelden mag niet, en telefoonnummers en links worden niet verstuurd. Als ouder zet je het Speelhuis of de chat zelf aan of uit.</span></li>
        </ul>
      </div></section>

      ${typeof Klas !== 'undefined' && Klas.allowed() ? `<section class="ln-blk ln-duo flip ln-klas"><div class="ln-in">
        <figure class="ln-ill kl-lphoto"><img src="img/klas-tablet.jpg" srcset="img/klas-tablet-640.jpg 640w, img/klas-tablet.jpg 1100w" sizes="(min-width: 1000px) 540px, 92vw" width="1100" height="825" alt="Een jongen in de klas tikt op het goede antwoord in Slimzy op een tablet" loading="lazy" decoding="async">
          <div class="kl-lbadge" aria-hidden="true"><span class="kl-lqr">${(() => { try { const q = qrcode(0, 'L'); q.addData(Klas.joinUrl('00000')); q.make(); return q.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); } catch (e) { return ''; } })()}</span><div><b>Doe mee!</b><small>Scan de code</small></div></div></figure>
        <h2>Ook voor in de klas</h2>
        <p>Juf of meester? Geef les met Slimzy via je telefoon, tablet of het digibord. De leerlingen scannen een QR-code en doen meteen mee op hun eigen apparaat, zonder account. Laat Olli een onderwerp uitleggen, speel samen een quiz met punten, of laat iedereen in eigen tempo oefenen terwijl jij live ziet wie hulp nodig heeft.</p>
        <div class="kl-lbtns"><a class="ln-yel" href="#/klas">Les starten</a><a class="kl-lalt" href="#/klas/mee">Meedoen met een code</a></div>
      </div></section>` : ''}

      ${typeof Cadeau !== 'undefined' ? Cadeau.section() : ''}

      ${appSection()}

      <section class="ln-blk ln-price"><div class="ln-in"><div class="ln-ptxt">
        <h2>Eén abonnement voor het hele gezin</h2>
        <p>Probeer alles 7 dagen gratis. Bevalt het, dan kies je zelf: per maand of per jaar. Met een jaarabonnement krijg je ${JR.gratis} maanden gratis.</p></div>
        <div class="ln-pcard"><div class="ln-ptag">7 dagen gratis</div>
          <div class="ln-pkies" role="tablist" aria-label="Kies maand of jaar"><button role="tab" data-p="maand" aria-selected="false">Per maand</button><button role="tab" data-p="jaar" class="on" aria-selected="true">Per jaar <em>${JR.gratis} mnd gratis</em></button></div>
          <div class="ln-pplan" data-p="maand" hidden><div class="ln-pamt"><b>€${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'}</b><span>per maand</span></div><div class="ln-pbtw">excl. btw · €${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} incl. btw · maandelijks opzegbaar</div></div>
          <div class="ln-pplan" data-p="jaar"><div class="ln-pamt"><b>€${JR.ex}</b><span>per jaar</span></div><div class="ln-pbtw">excl. btw · €${JR.incl} incl. btw · dat is €${JR.maandEx} per maand</div><div class="ln-psave">Je bespaart ${JR.korting}% ten opzichte van per maand</div></div>
          <ul>${['Alle vakken en alle ' + GAMES.length + ' leerspellen', 'Tot 3 kinderen op één account', 'Voortgang veilig opgeslagen in je account', 'Ouderportaal met voortgang per vak', 'Geen reclame en geen aankopen in de app', 'Geen betaalgegevens nodig om te proberen'].map(x => `<li>${IC.check}${x}</li>`).join('')}</ul>
          <small>Na de proefperiode stopt je account vanzelf. Je zit nergens aan vast.</small></div>
      </div></section>

      ${typeof Reviews !== 'undefined' ? Reviews.section() : ''}

      <section class="ln-blk ln-faqs"><div class="ln-in"><h2>Veelgestelde vragen</h2>
        <div class="ln-faq">${FAQ.map(([q, a]) => `<details><summary>${q}<i>${IC.plus}</i></summary><p>${a}</p></details>`).join('')}</div></div></section>

      <section class="ln-blk ln-terms"><div class="ln-in"><h2>Nergens aan vast</h2>
        <p>Eerlijk en duidelijk: zo werken de proefperiode, de bedenktijd en het opzeggen.</p>
        <div class="lg-cards">
          <div class="lg-card"><i>${Ico.kalender}</i><b>7 dagen gratis</b><p>Zonder betaalgegevens. Na de proefperiode stopt je account vanzelf en wordt er niets afgeschreven.</p></div>
          <div class="lg-card"><i>${Ico.check}</i><b>14 dagen bedenktijd</b><p>Na het afsluiten van een abonnement krijg je binnen 14 dagen je volledige betaling terug. Je hoeft geen reden te geven.</p></div>
          <div class="lg-card"><i>${Ico.klok}</i><b>Maandelijks opzegbaar</b><p>Opzeggen kan altijd, zonder opzegtermijn. Je houdt toegang tot het einde van de betaalde maand.</p></div></div>
      </div></section>

      <section class="ln-blk ln-next"><div class="ln-in"><h2>${tab === 'home' ? 'Ontdek Slimzy' : 'Verder kijken'}</h2>
        <div class="ln-nx">${TABS_L.filter(t => t[0] !== tab).map(([k, t, ic]) => `<a href="${tabUrl(k)}" class="ln-nxk"><i>${Ico[ic]}</i><b>${k === 'home' ? 'Home' : t}</b><small>${TKOP[k][2]}</small><span>${ARROW}</span></a>`).join('')}</div>
        <div class="ln-nxcta"><a class="ln-yel big" href="${NEW}">7 dagen gratis proberen</a><small>Geen betaalgegevens nodig · je zit nergens aan vast</small></div></div></section>

      <div class="ln-deco" aria-hidden="true">${wave('w2', 'M0 50 C 300 0 520 10 760 45 C 1000 80 1220 80 1440 40 V90 H0Z')}
        <span class="d1">${Art.obj.appel}</span><span class="d2">${Art.owl('happy', 110)}</span><span class="d3">${Art.obj.bal}</span><span class="d4">${Art.obj.bloem}</span></div>
      <footer class="ln-foot"><div class="ln-in">
        <div class="ln-brand">${Art.owl('happy', 34)}<b>Slimzy<small>spelend leren</small></b></div>
        <div class="ln-fcols">
          <nav aria-label="Ontdek"><h4>Ontdek</h4>${TABS_L.map(([k, t]) => `<a href="${tabUrl(k)}">${t}</a>`).join('')}</nav>
          <nav aria-label="Account"><h4>Account</h4><a href="${NEW}">Gratis proberen</a><a href="${LOGIN}">Inloggen</a><a href="#/welkom/cadeaubon">Cadeaubon</a><a href="#/welkom/prijs#faq">Veelgestelde vragen</a></nav>
        </div>
        ${typeof Legal !== 'undefined' ? Legal.foot() : ''}
        <small>Voor groep 1 t/m 8 · €${(window.SLIMZY_CONFIG.prijs || {}).ex || '4,99'} per maand excl. btw (€${(window.SLIMZY_CONFIG.prijs || {}).incl || '6,04'} incl. btw), de eerste 7 dagen gratis · Zonder reclame</small></div></footer></div>`;
    {
      const ln = $('.ln', m), deco = $('.ln-deco', m), keep = TDEEL[tab].map(q => $(q, m)).filter(Boolean);
      $$(':scope > section', ln).forEach(x => { if (!keep.includes(x)) x.remove(); });
      keep.forEach(x => ln.insertBefore(x, deco));
      if (this._lnTab !== tab) { this._lnTab = tab; Scroller.to(0); }
      if (/#faq$/.test(location.hash)) setTimeout(() => { const f = $('.ln-faqs', m); if (f) scrollToEl(f, 'start', 140); }, 200);
    }
    /* zolang er nog geen accounts gekoppeld zijn: "Account aanmaken" brengt je meteen de app in */
    if (!Cloud.on) $$('.ln-yel', m).forEach(a => a.onclick = e => { e.preventDefault(); this.quickStart(5); });
    $('#lndl', m).onclick = () => this.installApp();
    const appdl = $('#lnappdl', m); if (appdl) appdl.onclick = () => this.installApp();
    /* prijskaart: wisselen tussen per maand en per jaar */
    $$('.ln-pkies button', m).forEach(b => b.onclick = () => { $$('.ln-pkies button', m).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); $$('.ln-pplan', m).forEach(x => x.hidden = x.dataset.p !== b.dataset.p); });
    if (typeof Reviews !== 'undefined') Reviews.mount(m);
    /* vaste knop onderaan (telefoon): verschijnt zodra de knoppen bovenaan uit beeld zijn, en verdwijnt bij de prijs onderaan */
    /* bovenaan een bolletje linksonder; zodra je scrolt ontpopt het tot een balk met de knop */
    m.insertAdjacentHTML('beforeend', `<div class="ln-stick" id="lnstick"><a class="ln-sti" href="${NEW}" aria-label="7 dagen gratis proberen"><i>${Art.icons.cadeau}</i><em>7</em></a><div class="ln-stt"><b>7 dagen gratis proberen</b><small>Geen betaalgegevens nodig</small></div><a class="ln-yel" href="${NEW}" tabindex="-1">Probeer gratis</a></div>`);
    const stick = $('#lnstick', m), price = $('.ln-price', m);
    if (!Cloud.on) $$('.ln-yel, .ln-sti', stick).forEach(a => a.onclick = e => { e.preventDefault(); this.quickStart(5); });
    /* filmpjes: het grote filmpje start pas als je op afspelen tikt; het kleuterfilmpje speelt alleen als het in beeld is */
    const vid = $('.ln-vid', m), fplay = $('.ln-fplay', m);
    if (vid && fplay) {
      /* eerst alleen de gele knop; na het starten de gewone knoppen van de telefoon, en aan het eind weer de gele knop */
      fplay.onclick = () => { fplay.hidden = true; vid.controls = true; vid.currentTime = vid.ended ? 0 : vid.currentTime; vid.play().catch(() => { fplay.hidden = false; }); };
      vid.addEventListener('play', () => { fplay.hidden = true; vid.controls = true; });
      vid.addEventListener('ended', () => { fplay.hidden = false; vid.controls = false; });
    }
    const loop = $('.ln-loop', m), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let io = null;
    if (loop) {
      if (calm) loop.controls = true;
      if ('IntersectionObserver' in window) { const po = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { loop.poster = loop.dataset.poster; po.disconnect(); } }, { rootMargin: '600px 0px' }); po.observe(loop); } else loop.poster = loop.dataset.poster;
      if (!calm && 'IntersectionObserver' in window) { io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { loop.preload = 'auto'; loop.play().catch(() => { }); } else loop.pause(); }), { threshold: .35 }); io.observe(loop); }
    }
    /* koptekst krijgt een schaduw zodra je scrolt */
    const top = $('.ln-top', m), onScroll = () => {
      top.classList.toggle('sc', Scroller.y > 8);
      const pr = price ? price.getBoundingClientRect() : null, bijPrijs = pr && pr.top < innerHeight && pr.bottom > 0;
      const open = Scroller.y > 140 && !bijPrijs; stick.classList.toggle('on', open); stick.classList.toggle('weg', !!bijPrijs); $('.ln-yel', stick).tabIndex = open ? 0 : -1;
    };
    const offScroll = Scroller.on(onScroll); onScroll();
    const offDemo = typeof Demo !== 'undefined' ? Demo.mount(m, NEW, this) : () => { };
    this.cleanup = () => { offScroll(); offDemo(); Speech.stop(); if (io) io.disconnect(); if (vid) vid.pause(); };
  };

  /* ---------- inloggen ---------- */
  App.vProfiles = function (m, a) {
    const ps = Store.data.profiles;
    m.innerHTML = `<div class="login">
      ${Cloud.user ? `<button class="btn pin-back lp-backlink" id="acctout"><i>${Art.icons.terug}</i>Uitloggen</button>` : `<a class="btn pin-back lp-backlink" href="#/welkom"><i>${Art.icons.terug}</i>Terug</a>`}
      <div class="logo-wrap pop-in">${Art.owl('cheer', 110)}<h1 class="logo">Slimzy</h1><p class="logo-sub">${Cloud.user ? 'Wie gaat er oefenen?' : 'Inloggen'}</p></div>
      ${Cloud.user && !Cloud.paid() ? `<div class="trial-pill">${Art.icons.ster || ''}<span>Gratis proefperiode: nog <b>${Cloud.daysLeft()} ${Cloud.daysLeft() === 1 ? 'dag' : 'dagen'}</b></span></div>` : ''}
      ${ps.length ? `<div class="panel"><h2>Tik op jouw figuur</h2>
        <div class="profile-grid">
          ${ps.map(p => `<button class="profile-card" data-id="${p.id}"><span class="pc-av">${Art.kid(p.look, 92)}</span><b>${esc(p.name)}</b><small>${grpName(p.group)} · Level ${levelInfo(p.xp).level}</small>${p.code ? `<span class="pc-lock" title="Met inlogcode">${Art.icons.slot}</span>` : ''}</button>`).join('')}
          ${Store.kidsFull ? `<div class="profile-card add full" aria-disabled="true"><span class="plus">${Store.maxKids}</span><b>Maximaal ${Store.maxKids} kinderen</b><small>per account</small></div>` : `<button class="profile-card add" id="add"><span class="plus">+</span><b>${Cloud.user ? 'Kind toevoegen' : 'Nieuw account'}</b><small>${(n => `Nog ${n} ${n === 1 ? 'plek' : 'plekken'} vrij (max. ${Store.maxKids})`)(Store.maxKids - Store.data.profiles.length)}</small></button>`}
        </div></div>` : ''}
      <div id="newp"></div></div>`;
    const enter = p => { Store.data.current = p.id; Store.save(); Sound.good(); this.go('#/home'); };
    $$('.profile-card[data-id]', m).forEach(b => b.onclick = () => {
      const p = ps.find(x => x.id === b.dataset.id); if (!p) return;
      if (!p.code) return enter(p);
      codePad(p, () => enter(p));
    });
    const add = $('#add', m); if (add) add.onclick = () => this.creator($('#newp', m));
    if ($('#acctout', m)) $('#acctout', m).onclick = () => Cloud.signOut();
    /* nieuw account en er staan nog spelers van vóór de accounts op dit apparaat: meenemen? */
    if (Cloud.user && Cloud.offerImport) {
      const old = Cloud.offerImport; Cloud.offerImport = null;
      ask(`Er staan al ${old.profiles.length === 1 ? 'een speler' : old.profiles.length + ' spelers'} op dit apparaat (${old.profiles.map(x => esc(x.name)).join(', ')}). Wil je ${old.profiles.length === 1 ? 'die' : 'ze'} met alle voortgang in je account zetten?${old.profiles.length > Store.maxKids ? ` Er passen maximaal ${Store.maxKids} kinderen op één account, dus alleen de eerste ${Store.maxKids} gaan mee.` : ''}`, 'Ja, meenemen', 'Nee').then(ok => {
        if (!ok) return;
        Store.data.profiles = old.profiles.slice(0, Store.maxKids); if (old.settings) Store.data.settings = { ...old.settings, ...Store.data.settings };
        Store.data.current = null; Store.save(); this.route();
      });
      return;
    }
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

  /* meteen spelen: verder met de laatste speler, of maak er snel een aan (naam en figuur pas je later aan).
     Het laadscherm is een gewone pagina in de app (geen laag erbovenop). */
  App.quickStart = async function (group) {
    if (this.loading) return;
    const ps = Store.data.profiles, last = ps[ps.length - 1];
    if (last && last.code) return this.go('#/profiles');
    this.loading = true;
    const fresh = !last, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const steps = fresh ? ['Account aanmaken', 'Figuur klaarzetten', 'Spellen inladen', 'Klaar!'] : ['Inloggen', 'Voortgang ophalen', 'Klaar!'];
    /* wisselen gaat net als tussen pagina's in de app: de browser maakt een momentopname en laat die overvloeien.
       Daarna blijft er niets meer over om op te ruimen (geen laag of vervaging die aan het einde stopt) */
    const swap = fn => new Promise(done => {
      if (calm || !document.startViewTransition) { fn(); return done(); }
      document.documentElement.dataset.dir = 'fade';
      try { const vt = document.startViewTransition(fn); vt.finished.then(done, done); vt.ready.catch(() => { }); } catch (e) { fn(); done(); }
    });
    const m = $('#main');
    await swap(() => {
      if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
      document.body.dataset.view = 'laden';
      m.innerHTML = `<div class="ld-ov ld-page" role="status" aria-live="polite"><div class="ld-in">
        <div class="ld-owl">${Art.owl('cheer', 120)}</div><div class="ld-shadow"></div>
        <b class="ld-logo">Slimzy</b><p class="ld-step">${steps[0]}…</p>
        <div class="ld-bar"><span></span></div>
        <div class="ld-dots"><i></i><i></i><i></i></div></div></div>`;
      Scroller.to(0);
    });
    if (fresh) { const p = Store.newProfile('Speler', group, ''); p.look = Art.defaultLook(); p.owned = []; Store.save(); }
    Store.data.current = (fresh ? ps[ps.length - 1] : last).id; Store.save();

    const per = fresh ? 520 : 480, txt = $('.ld-step', m);
    for (let i = 1; i < steps.length; i++) {
      await wait(per);
      txt.classList.remove('ld-sw'); void txt.offsetWidth; txt.classList.add('ld-sw');
      txt.textContent = steps[i] === 'Klaar!' ? steps[i] : steps[i] + '…';
    }
    await wait(per);
    /* gewoon de app in, met dezelfde overgang als elke andere pagina */
    this.loading = false; Sound.good(); this.go('#/home');
  };

  /* blok "Slimzy als app": downloadknop en uitleg voor iPhone/iPad en Android (web-app, geen app store) */
  function appSection() {
    const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
    const los = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const SHARE = sv('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>');
    const PLUS = sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>');
    const DOTS = sv('<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>');
    const OK = sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
    const PHONE = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="10" y="3" width="20" height="34" rx="5" fill="#fff" stroke="#2d2550" stroke-width="3"/><rect x="14" y="9" width="12" height="20" rx="2" fill="#4cc9ff"/><circle cx="20" cy="33" r="1.6" fill="#2d2550"/><path d="M15 11 h4" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>';
    const TAB = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="6" fill="#fff" stroke="#2d2550" stroke-width="3"/><rect x="10" y="10" width="20" height="17" rx="2" fill="#22b573"/><circle cx="20" cy="31" r="1.6" fill="#2d2550"/><path d="M12 12 h5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>';
    const card = (key, ic, t, sub, st, mine) => `<div class="ln-os${mine ? ' mine' : ''}">${mine ? '<span class="ln-os-tag">Jouw toestel</span>' : ''}
      <div class="ln-os-h"><span class="ln-os-ic">${ic}</span><div><b>${t}</b><small>${sub}</small></div></div>
      <ol>${st.map(([i, x]) => `<li><span class="ln-os-n"></span><span class="ln-os-t">${x}</span><i>${i}</i></li>`).join('')}</ol></div>`;
    const cards = [
      card('ios', PHONE, 'iPhone en iPad', 'In Safari', [[SHARE, 'Open deze website in <b>Safari</b> en tik onderin op het <b>deel-icoon</b>'], [PLUS, 'Scrol omlaag en kies <b>Zet op beginscherm</b>'], [OK, 'Tik rechtsboven op <b>Voeg toe</b>. Slimzy staat nu tussen je apps']], ios),
      card('android', TAB, 'Android', 'In Chrome', [[DOTS, 'Open deze website in <b>Chrome</b> en tik rechtsboven op het <b>menu</b> (drie puntjes)'], [PLUS, 'Kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>'], [OK, 'Tik op <b>Installeren</b>. Slimzy staat nu tussen je apps']], android)];
    if (android && !ios) cards.reverse();
    const home = `<div class="ln-home" aria-hidden="true"><div class="ln-home-scr">${['#ff9f43', '#4c9aff', '#a259ff', '#22b573', '#ff5a5f', '#ffd32a', '#00b894', '#f0a92a', '#4cc9ff', '#ff7a59', '#a259ff', '#22b573', '#ffd32a', '#4c9aff', '#ff5a5f', '#00b894'].map((c, k) => k === 5 ? `<span class="ln-home-me"><i>${Art.owl('happy', 40)}</i><small>Slimzy</small></span>` : `<span style="--c:${c}"><i></i></span>`).join('')}</div></div>`;
    return `<section class="ln-blk ln-app" id="lnapp"><div class="ln-in">
      <div class="ln-app-top">${home}<div class="ln-app-txt">
        <h2>Slimzy als app op je telefoon of tablet</h2>
        <p>Zet Slimzy met een paar tikken op je beginscherm. Je hoeft niets te downloaden uit een app store: de app opent op het hele scherm, start snel en werkt ook zonder internet.</p>
        ${los ? `<p class="ln-app-ok"><i>${OK}</i>Je gebruikt Slimzy al als app.</p>` : `<button class="ln-yel big ln-appbtn" id="lnappdl"><i>${DL}</i>App downloaden</button><small class="ln-app-sm">Gratis · voor iPhone, iPad en Android</small>`}
      </div></div>
      <div class="ln-oss">${cards.join('')}</div>
    </div></section>`;
  }

  /* knop "App downloaden": installeren als web-app (of uitleg per toestel) */
  App.installApp = async function () {
    if (this.installEvt) { const e = this.installEvt; this.installEvt = null; e.prompt(); try { await e.userChoice; } catch (x) { } return; }
    const NM = /beheer\.html$/.test(location.pathname) ? 'Slimzy (Beheer)' : 'Slimzy';
    const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /android/i.test(ua), framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
    const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    const steps = framed ? [`Open ${NM} op de eigen website. In dit voorbeeld kan de browser de app niet installeren.`, `Daar tik je op <b>App downloaden</b> en staat ${NM} met één tik op je beginscherm.`]
      : ios ? [`Tik onderin Safari op het deel-icoon <span class="ins-ic">${SHARE}</span>`, `Scrol en kies <b>Zet op beginscherm</b>`, `Tik rechtsboven op <b>Voeg toe</b>`]
      : android ? [`Tik rechtsboven op het menu <b>⋮</b>`, `Kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>`, `Tik op <b>Installeren</b>`]
      : [`Klik in de adresbalk op het installatie-icoon <span class="ins-ic">⊕</span>, of open het menu van je browser`, `Kies <b>${NM} installeren</b>`, `${NM} opent voortaan als eigen app`];
    const ov = h(`<div class="ins-ov"><div class="ins-sheet pop-in" role="dialog" aria-label="App downloaden">
      <button class="ins-x" aria-label="Sluiten">×</button>
      <div class="ins-head"><span class="ins-app">${NM === 'Slimzy' ? Art.owl('happy', 54) : '<img src="icons/beheer-192.png" alt="" class="ins-bh">'}</span><div><b>${NM} als app</b><small>${NM === 'Slimzy' ? 'Gratis · werkt ook offline · geen app store nodig' : 'Alleen voor beheerders · geen app store nodig'}</small></div></div>
      <ol>${steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
      <button class="auth-btn ins-ok">Begrepen</button></div></div>`);
    document.body.appendChild(ov);
    const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 250); };
    $('.ins-x', ov).onclick = close; $('.ins-ok', ov).onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
  };

  App.logout = function () { if (Cloud.user) return Cloud.signOut(); Store.data.current = null; Store.save(); this.go('#/welkom'); };
})();

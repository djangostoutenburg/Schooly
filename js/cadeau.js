/* Slimzy – cadeaubon: bestellen op de website (#/welkom/cadeaubon), de bon bekijken en printen (#/welkom/cadeaubon/<code>)
   en verzilveren in het ouderportaal.
   Er is nog geen betaaldienst gekoppeld: een bestelling komt in Firestore (cadeaubestellingen) en de beheerder stuurt een betaalverzoek.
   Na betaling maakt de beheerder in beheer een bon met code (bonnen/<code>). Bij verzilveren wordt het account verlengd
   met het aantal maanden van de bon. Er wordt daarna niets automatisch verlengd of afgeschreven. */
const Cadeau = (() => {
  const CFG = window.SLIMZY_CONFIG || {}, F = window.SlimzyFirebase;
  const P = CFG.prijs || { ex: '4,99', incl: '6,04' }, JR = CFG.prijsJaar, PCT = (CFG.bedrijf || {}).btwPct || 21;
  const num = s => parseFloat(String(s).replace(',', '.')) || 0, f2 = x => x.toFixed(2).replace('.', ',');
  const DAY = 864e5, KEY = 'slimzy_bon';
  /* 3 en 6 maanden voor de maandprijs, 12 maanden voor de jaarprijs */
  const BONNEN = [3, 6, 12].map(n => {
    const ex = n === 12 && JR ? num(JR.ex) : Math.round(num(P.ex) * n * 100) / 100;
    return { n, ex: f2(ex), incl: f2(Math.round(ex * (1 + PCT / 100) * 100) / 100), tag: n === 12 && JR ? `${JR.gratis} maanden gratis` : n === 6 ? 'Populair' : '' };
  });
  const bon = n => BONNEN.find(b => b.n === +n) || BONNEN[2];
  const THEMA = {
    verjaardag: { t: 'Verjaardag', kop: 'Hoera, een cadeau!', a: '#ff5a5f', b: '#ff9f43', ic: () => Ico.cadeau },
    sint: { t: 'Sinterklaas', kop: 'Een cadeau van de Sint!', a: '#d63a3a', b: '#8e2a6b', ic: () => Ico.sint },
    kerst: { t: 'Kerst', kop: 'Fijne feestdagen!', a: '#1e9e63', b: '#0f6b4a', ic: () => Ico.kerst },
    zomaar: { t: 'Zomaar', kop: 'Zomaar, voor jou!', a: '#6c4cf5', b: '#4c9aff', ic: () => Ico.regenboog }
  };
  const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function nieuweCode() {
    const r = new Uint32Array(8); crypto.getRandomValues(r);
    const s = [...r].map(x => ALFA[x % ALFA.length]).join('');
    return `SLIM-${s.slice(0, 4)}-${s.slice(4)}`;
  }
  /* wat iemand intypt: kleine letters, spaties, zonder streepjes of zonder SLIM ervoor */
  function norm(raw) {
    let s = String(raw || ''); try { s = decodeURIComponent(s); } catch (e) { }
    s = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.startsWith('SLIM')) s = s.slice(4);
    return s.length === 8 ? `SLIM-${s.slice(0, 4)}-${s.slice(4)}` : '';
  }
  const link = code => (CFG.publicUrl || location.href.split('#')[0]) + '#/welkom/cadeaubon/' + code;

  /* ---------- de bon zelf ---------- */
  const CONF = [[3, 34, 0], [96, 46, 1], [62, 5, 2], [30, 3, 3], [97, 80, 0], [2, 64, 1], [80, 3, 3], [46, 4, 0]];
  function kaart(d, opt = {}) {
    const T = THEMA[d.thema] || THEMA.verjaardag, B = bon(d.maanden);
    return `<div class="cb-bon${opt.groot ? ' groot' : ''}" style="--a:${T.a};--b:${T.b}">
      <span class="cb-conf" aria-hidden="true">${CONF.map(([x, y, k]) => `<i class="k${k}" style="left:${x}%;top:${y}%"></i>`).join('')}</span>
      <div class="cb-top"><span class="cb-brand">${Art.owl('happy', 30)}<b>Slimzy<small>cadeaubon</small></b></span><i class="cb-ti" aria-hidden="true">${T.ic()}</i></div>
      <div class="cb-mid"><span class="cb-owl" aria-hidden="true">${Art.owl('cheer', opt.groot ? 108 : 84)}</span>
        <div class="cb-dur"><small>${esc(T.kop)}</small><b>${B.n} maanden</b><span>spelend leren met Slimzy</span></div></div>
      <div class="cb-msg"><p class="cb-voor">Voor <b>${esc(d.voor || 'jou')}</b></p>${d.tekst ? `<p class="cb-tekst">${esc(d.tekst)}</p>` : ''}<p class="cb-van">Van <b>${esc(d.van || '...')}</b></p></div>
      <div class="cb-code"><small>Jouw code</small><b>${d.code ? esc(d.code) : 'SLIM-····-····'}</b></div>
      <small class="cb-how">Verzilveren: maak een account op Slimzy en vul de code in bij het ouderportaal. Er wordt daarna niets automatisch verlengd.</small></div>`;
  }

  /* ---------- blok op de landingspagina ---------- */
  function section() {
    return `<section class="ln-blk ln-duo flip ln-cb" id="lncadeau"><div class="ln-in">
        <div class="ln-ill cb-lill" aria-hidden="true">${kaart({ thema: 'verjaardag', maanden: 12, voor: 'Sam', van: 'Opa en oma', tekst: 'Veel plezier met oefenen!' })}</div>
        <h2>Geef Slimzy cadeau</h2>
        <p>Op zoek naar een cadeau dat leuk én leerzaam is? Geef een cadeaubon voor 3, 6 of 12 maanden Slimzy. Handig voor een verjaardag, Sinterklaas of kerst, of gewoon zomaar. Je kiest een vrolijk ontwerp en schrijft er een persoonlijk berichtje bij. Je krijgt de bon met code per e-mail, om te printen of door te sturen.</p>
        <div class="cb-lprijs">${BONNEN.map(b => `<a href="#/welkom/cadeaubon?m=${b.n}" class="cb-lp">${b.tag ? `<em>${b.tag}</em>` : ''}<b>${b.n} maanden</b><span>€${b.incl}</span><small>incl. btw</small></a>`).join('')}</div>
        <ul class="cb-lpunt"><li><i>${Ico.mini('check')}</i>Geen abonnement: na de periode stopt het vanzelf</li><li><i>${Ico.mini('check')}</i>De code blijft geldig tot hij gebruikt wordt</li></ul>
        <a class="ln-yel" href="#/welkom/cadeaubon">Cadeaubon bestellen</a>
      </div></section>`;
  }

  /* ---------- de pagina: bestellen of een bon bekijken ---------- */
  function shell(m, NEW, LOGIN, inner) {
    m.innerHTML = `<div class="ln ln-gp cb-page">
      <header class="ln-top cb-noprint"><div class="ln-in">
        <a class="ln-brand" href="#/welkom">${Art.owl('happy', 40)}<b>Slimzy<small>spelend leren</small></b></a>
        <a class="ln-yel" href="${Cloud.user ? '#/parents' : LOGIN}">${Cloud.user ? 'Ouderportaal' : 'Inloggen'}</a></div></header>
      ${inner}
      <footer class="ln-foot cb-noprint"><div class="ln-in"><div class="ln-brand">${Art.owl('happy', 34)}<b>Slimzy<small>spelend leren</small></b></div>
        <nav><a href="#/welkom">Home</a><a href="${LOGIN}">Inloggen</a><a href="${NEW}">Account aanmaken</a></nav>
        ${typeof Legal !== 'undefined' ? Legal.foot() : ''}</div></footer></div>`;
  }
  function page(app, m, code, NEW, LOGIN) {
    Scroller.to(0);
    const offTop = () => { const top = $('.ln-top', m); if (!top) return () => { }; const on = () => top.classList.toggle('sc', Scroller.y > 8); on(); return Scroller.on(on); };
    if (code) { bekijk(app, m, code, NEW, LOGIN); app.cleanup = offTop(); return; }
    const q = new URLSearchParams((location.hash.split('?')[1]) || '');
    const d = { maanden: [3, 6, 12].includes(+q.get('m')) ? +q.get('m') : 12, thema: THEMA[q.get('t')] ? q.get('t') : (new Date().getMonth() === 11 ? 'kerst' : new Date().getMonth() === 10 ? 'sint' : 'verjaardag'), voor: '', van: '', tekst: '', email: '' };
    shell(m, NEW, LOGIN, `<section class="lg-hero cb-hero"><div class="ln-in">
        <a class="gp-back lg-back" href="#/welkom">Terug naar Slimzy</a>
        <h1>Geef Slimzy cadeau</h1><p>Kies hoe lang, kies een ontwerp en schrijf er iets leuks bij. Je ziet de bon meteen.</p></div></section>
      <div class="ln-in cb-wrap">
        <form class="cb-form" id="cbf" novalidate>
          <h3><span>1</span>Hoe lang?</h3>
          <div class="cb-dk" role="radiogroup" aria-label="Looptijd">${BONNEN.map(b => `<button type="button" role="radio" data-m="${b.n}" aria-checked="${b.n === d.maanden}" class="${b.n === d.maanden ? 'on' : ''}">${b.tag ? `<em>${b.tag}</em>` : ''}<b>${b.n} maanden</b><span>€${b.incl}</span><small>incl. btw · €${b.ex} excl.</small></button>`).join('')}</div>
          <h3><span>2</span>Kies een ontwerp</h3>
          <div class="cb-tk" role="radiogroup" aria-label="Ontwerp">${Object.entries(THEMA).map(([k, T]) => `<button type="button" role="radio" data-t="${k}" aria-checked="${k === d.thema}" class="${k === d.thema ? 'on' : ''}" style="--a:${T.a};--b:${T.b}"><i>${T.ic()}</i>${T.t}</button>`).join('')}</div>
          <h3><span>3</span>Voor wie is het?</h3>
          <label class="cb-l">Naam van het kind (of de kinderen)<input class="field" id="cbvoor" maxlength="30" placeholder="Bijvoorbeeld Sam" autocomplete="off"></label>
          <label class="cb-l">Van<input class="field" id="cbvan" maxlength="30" placeholder="Bijvoorbeeld opa en oma" autocomplete="name"></label>
          <label class="cb-l">Berichtje <small>(mag leeg blijven)</small><textarea class="field" id="cbtekst" maxlength="140" rows="3" placeholder="Veel plezier met oefenen!"></textarea><small class="cb-teller" id="cbtel">0 / 140</small></label>
          <h3><span>4</span>Waar sturen we de bon naartoe?</h3>
          <label class="cb-l">Jouw e-mailadres<input class="field" id="cbmail" type="email" maxlength="100" placeholder="naam@voorbeeld.nl" autocomplete="email" inputmode="email"></label>
          <p class="cb-info">${Ico.mini('bericht')}<span>Na het bestellen krijg je binnen 1 werkdag een betaalverzoek per e-mail. Zodra je betaald hebt, sturen we je de cadeaubon met de code. Die kun je printen of doorsturen.</span></p>
          <p class="kl-err" id="cberr" role="alert"></p>
          <button class="ln-yel big cb-go" id="cbgo">Bestellen voor €<span id="cbbedrag">${bon(d.maanden).incl}</span></button>
          <small class="cb-klein">Prijs inclusief ${PCT}% btw. Heb je nog niet betaald, dan kun je de bestelling gewoon laten verlopen. Na betaling heb je 14 dagen bedenktijd zolang de code niet gebruikt is.</small>
        </form>
        <aside class="cb-prev"><small class="cb-pl">Zo ziet de bon eruit</small><div id="cbprev">${kaart(d)}</div></aside>
      </div>`);
    const prev = () => { $('#cbprev', m).innerHTML = kaart(d); $('#cbbedrag', m).textContent = bon(d.maanden).incl; };
    const kies = (sel, key, attr) => $$(sel + ' button', m).forEach(b => b.onclick = () => {
      d[key] = key === 'maanden' ? +b.dataset[attr] : b.dataset[attr]; Sound.click();
      $$(sel + ' button', m).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); prev();
    });
    kies('.cb-dk', 'maanden', 'm'); kies('.cb-tk', 'thema', 't');
    [['#cbvoor', 'voor'], ['#cbvan', 'van'], ['#cbtekst', 'tekst'], ['#cbmail', 'email']].forEach(([s, k]) => $(s, m).oninput = e => {
      d[k] = e.target.value; if (k === 'tekst') $('#cbtel', m).textContent = `${d.tekst.length} / 140`; if (k !== 'email') prev();
    });
    $('#cbf', m).onsubmit = async e => {
      e.preventDefault();
      const err = $('#cberr', m), go = $('#cbgo', m), x = { ...d, voor: d.voor.trim(), van: d.van.trim(), tekst: d.tekst.trim(), email: d.email.trim().toLowerCase() };
      const fout = !x.voor ? ['#cbvoor', 'Vul de naam in van wie de bon krijgt.'] : !x.van ? ['#cbvan', 'Vul in van wie de bon komt.']
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.email) ? ['#cbmail', 'Vul een geldig e-mailadres in, dan kunnen we de bon sturen.'] : null;
      if (fout) { err.textContent = fout[1]; $(fout[0], m).focus(); return; }
      if (!Cloud.on || !Cloud.db) { err.textContent = 'Bestellen lukt nu niet: er is geen verbinding met de server. Probeer het later nog eens.'; return; }
      err.textContent = ''; go.disabled = true; go.classList.add('busy');
      try {
        await F.setDoc(F.doc(F.collection(Cloud.db, 'cadeaubestellingen')), { maanden: x.maanden, thema: x.thema, voor: x.voor, van: x.van, tekst: x.tekst, email: x.email, status: 'nieuw', when: F.serverTimestamp() });
        bedankt(m, x); Sound.good && Sound.good();
      } catch (ex) {
        go.disabled = false; go.classList.remove('busy');
        err.textContent = /permission/.test(ex && ex.code || '') ? 'Bestellen lukt nog niet: de server is nog niet ingesteld voor cadeaubonnen. Probeer het later nog eens.' : 'Bestellen lukte niet. Controleer je internet en probeer het nog eens.';
      }
    };
    app.cleanup = offTop();
  }
  function bedankt(m, x) {
    const B = bon(x.maanden);
    $('.cb-wrap', m).innerHTML = `<div class="cb-ok panel pop-in">${Art.owl('cheer', 110)}
      <h2>Bedankt voor je bestelling!</h2>
      <p>Je hebt een cadeaubon van <b>${B.n} maanden</b> besteld voor <b>${esc(x.voor)}</b> (€${B.incl} incl. btw).</p>
      <ol class="cb-stap"><li><b>Betaalverzoek</b>Binnen 1 werkdag krijg je een betaalverzoek op <b>${esc(x.email)}</b>.</li>
        <li><b>Cadeaubon</b>Na betaling sturen we je de bon met de code. Je kunt hem printen of doorsturen.</li>
        <li><b>Verzilveren</b>De ontvanger maakt een account en vult de code in bij het ouderportaal.</li></ol>
      <div class="cb-okbon">${kaart(x)}</div>
      <a class="ln-yel" href="#/welkom">Terug naar Slimzy</a></div>`;
    Scroller.to(0);
  }
  async function bekijk(app, m, raw, NEW, LOGIN) {
    const code = norm(raw);
    shell(m, NEW, LOGIN, `<div class="ln-in cb-zie"><div class="cb-laad">${Art.owl('think', 90)}<p>Cadeaubon ophalen...</p></div></div>`);
    let b = null, fout = '';
    if (!code) fout = 'Deze code klopt niet.';
    else if (!Cloud.on || !Cloud.db) fout = 'Er is geen verbinding met de server.';
    else { try { const s = await F.getDoc(F.doc(Cloud.db, 'bonnen', code)); if (s.exists()) b = s.data(); else fout = 'Deze cadeaubon bestaat niet.'; } catch (e) { fout = 'De cadeaubon kon niet worden opgehaald. Controleer je internet.'; } }
    const box = $('.cb-zie', m); if (!box) return;
    if (!b) { box.innerHTML = `<div class="cb-ok panel">${Art.owl('sad', 90)}<h2>Oei</h2><p>${fout}</p><a class="ln-yel" href="#/welkom">Naar Slimzy</a></div>`; return; }
    const d = { ...b, code };
    box.innerHTML = `<div class="cb-zbon">${kaart(d, { groot: true })}</div>
      <div class="cb-zknop cb-noprint">${b.verzilverd ? `<p class="cb-al">${Ico.mini('check')}Deze cadeaubon is al verzilverd.</p>` : `<button class="ln-yel big" id="cbverz">Nu verzilveren</button>`}
        <button class="btn" id="cbprint">${Ico.mini('toets')} Printen</button>${navigator.share ? `<button class="btn" id="cbdeel">${Ico.mini('bericht')} Doorsturen</button>` : ''}</div>
      ${b.verzilverd ? '' : `<ol class="cb-stap cb-noprint"><li><b>Account maken</b>Maak een account op Slimzy. De eerste 7 dagen zijn sowieso gratis.</li><li><b>Code invullen</b>Open het ouderportaal en vul bij Instellingen de code in. Met de knop hierboven gaat dat vanzelf.</li><li><b>Spelen</b>Slimzy loopt dan ${bon(b.maanden).n} maanden langer. Daarna stopt het vanzelf.</li></ol>`}`;
    const pr = $('#cbprint', m); if (pr) pr.onclick = () => { document.body.classList.add('cb-printen'); setTimeout(() => { print(); setTimeout(() => document.body.classList.remove('cb-printen'), 500); }, 50); };
    const de = $('#cbdeel', m); if (de) de.onclick = () => navigator.share({ title: 'Slimzy cadeaubon', text: `Een cadeaubon voor ${bon(b.maanden).n} maanden Slimzy, voor ${b.voor}!`, url: link(code) }).catch(() => { });
    const vz = $('#cbverz', m); if (vz) vz.onclick = () => {
      try { localStorage.setItem(KEY, code); } catch (e) { }
      const k = Cloud.user && Store.profile;
      app.go(!Cloud.user ? NEW : k ? '#/parents' : '#/profiles');
      toast(!Cloud.user ? 'Maak eerst een account. Daarna vul je de code in het ouderportaal in.' : k ? 'Open het ouderportaal: bij Instellingen staat de code al klaar.' : 'Kies een kind en open het ouderportaal: bij Instellingen staat de code al klaar.', 4500);
    };
  }

  /* ---------- verzilveren in het ouderportaal ---------- */
  function portal() {
    if (!Cloud.user || !Cloud.on || Cloud.beheer() || Cloud.lifetime()) return '';
    let wacht = ''; try { wacht = localStorage.getItem(KEY) || ''; } catch (e) { }
    return `<div class="cb-port${wacht ? ' wacht' : ''}" id="cbport"><div class="cb-ph"><i>${Ico.cadeau}</i><div><b>Cadeaubon verzilveren</b><small>Heb je een cadeaubon gekregen? Vul de code in.</small></div></div>
      <div class="pin-row"><input class="field" id="cbcode" maxlength="16" placeholder="SLIM-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(wacht)}"><button class="btn primary" id="cbin">Verzilveren</button></div>
      <p class="muted" id="cbmsg" role="status"></p></div>`;
  }
  async function verzilver(raw) {
    const code = norm(raw);
    if (!code) throw new Error('Deze code klopt niet. Een code ziet eruit als SLIM-ABCD-1234.');
    const uid = Cloud.user.uid, ref = F.doc(Cloud.db, 'bonnen', code);
    let s; try { s = await F.getDoc(ref); } catch (e) { throw new Error('Geen verbinding. Probeer het zo nog eens.'); }
    if (!s.exists()) throw new Error('Deze code bestaat niet. Kijk nog even goed naar de letters en cijfers.');
    const b = s.data();
    if (b.verzilverd && b.door !== uid) throw new Error('Deze cadeaubon is al gebruikt.');
    if (!b.verzilverd) await F.setDoc(ref, { verzilverd: true, door: uid, email: Cloud.user.email || '', wanneer: F.serverTimestamp() }, { merge: true });
    const aref = F.doc(Cloud.db, 'accounts', uid), a = (await F.getDoc(aref)).data() || {}, bons = Array.isArray(a.bons) ? a.bons : [];
    if (bons.includes(code)) throw new Error('Deze cadeaubon heb je al verzilverd.');
    /* de maanden komen na de proefperiode of na wat al betaald is */
    const ms = v => v && v.toMillis ? v.toMillis() : 0, van = Math.max(Date.now(), ms(a.paidUntil), ms(a.trialEndsAt)), d = new Date(van);
    d.setMonth(d.getMonth() + (+b.maanden || 0));
    /* nooit meer dan 31 dagen per maand (zo staat het ook in de regels van Firestore), met wat speling voor de klok */
    const tot = Math.min(d.getTime(), van + (+b.maanden || 0) * 31 * DAY - 6 * 36e5);
    try { await F.setDoc(aref, { paidUntil: F.Timestamp.fromMillis(tot), bons: [...bons, code] }, { merge: true }); }
    catch (e) { const x = new Error('De cadeaubon is aan je account gekoppeld. We zetten de extra maanden zo snel mogelijk voor je klaar.'); x.half = true; throw x; }
    try { localStorage.removeItem(KEY); } catch (e) { }
    await Cloud.fetchStatus().catch(() => { });
    return { maanden: +b.maanden, tot };
  }
  function bind(m, app) {
    const btn = $('#cbin', m); if (!btn) return;
    const inp = $('#cbcode', m), msg = $('#cbmsg', m);
    inp.oninput = () => { inp.value = inp.value.toUpperCase(); msg.textContent = ''; msg.className = 'muted'; };
    btn.onclick = async () => {
      btn.disabled = true; msg.className = 'muted'; msg.textContent = 'Even kijken...';
      try {
        const r = await verzilver(inp.value);
        msg.className = 'cb-goed'; msg.textContent = `Gelukt! Slimzy loopt nu tot en met ${new Date(r.tot).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
        Sound.good && Sound.good(); toast(`Cadeaubon verzilverd: ${r.maanden} maanden Slimzy`, 3500);
        setTimeout(() => app.route(), 2600);
      } catch (e) { btn.disabled = false; msg.className = e.half ? 'cb-goed' : 'kl-err'; msg.textContent = e.message || 'Dat lukte niet.'; if (e.half) try { localStorage.removeItem(KEY); } catch (x) { } }
    };
    /* staat er een code klaar (via "Nu verzilveren" op de bon)? Open dan meteen Instellingen > Account */
    try { if (localStorage.getItem(KEY)) setTimeout(() => {
      const el = $('#cbport', m); if (!el) return;
      const tab = $('[data-pt="instellingen"]', m), pane = el.closest('.pt-pane'); if (tab && pane && pane.hidden) tab.click();
      const d = el.closest('details'); if (d) d.open = true;
      if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 300); } catch (e) { }
  }

  return { BONNEN, THEMA, bon, kaart, section, page, portal, bind, nieuweCode, norm, link };
})();

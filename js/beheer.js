/* Slimzy – beheerpagina (#/beheer): accounts, meldingen, opzeggingen en reviews op één plek.
   Alleen voor beheeraccounts: hun gebruikers-ID staat in SLIMZY_CONFIG.beheer en in firestore.rules (isAdmin).
   De beveiliging zit in firestore.rules; deze pagina toont alleen wat Firestore een beheerder laat lezen. */
const Beheer = (() => {
  const F = window.SlimzyFirebase, CFG = window.SLIMZY_CONFIG || {};
  const isAdmin = () => !!(typeof Cloud !== 'undefined' && Cloud.user && (CFG.beheer || []).includes(Cloud.user.uid));
  const DAY = 864e5;
  const ms = v => v && v.toDate ? v.toDate().getTime() : v ? new Date(v).getTime() : 0;
  const dt = (v, time) => { const t = ms(v); return t ? new Date(t).toLocaleString('nl-NL', time ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; };
  const ROLE = { ouder: 'Ouder', 'opa-oma': 'Opa of oma', leerkracht: 'Leerkracht', anders: 'Anders' };
  const TABS = [['overzicht', 'Overzicht', 'kompas'], ['accounts', 'Accounts', 'vrienden'], ['meldingen', 'Meldingen', 'hand'], ['opzeggingen', 'Opzeggingen', 'kalender'], ['reviews', 'Reviews', 'ster']];
  let D = null, tab = 'overzicht', q = '';
  const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>';
  const onBeheerPage = () => /beheer\.html$/.test(location.pathname);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  /* de beheer-app installeren: kan alleen vanaf beheer.html (die heeft het manifest van de beheer-app) */
  function installBeheer() {
    if (!onBeheerPage()) { location.href = 'beheer.html#/beheer'; return; }
    App.installApp();
  }

  async function all(name) {
    const snap = await F.getDocs(F.collection(Cloud.db, name));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  async function load() {
    const [accounts, data, meldingen, opzeggingen, reviews, verwijderd] = await Promise.all(['accounts', 'app_data', 'meldingen', 'opzeggingen', 'reviews', 'verwijderd'].map(n => all(n).catch(e => { console.warn(n, e); return null; })));
    if (!accounts && !meldingen && !reviews) { const e = new Error('geen toegang'); e.code = 'permission-denied'; throw e; }
    const byId = new Map((data || []).map(d => [d.id, d]));
    const now = Date.now();
    const acc = (accounts || []).map(a => {
      const d = byId.get(a.id) || {}, paid = ms(a.paidUntil), trial = ms(a.trialEndsAt);
      return { ...a, lifetimeSince: ms(a.lifetimeSince), email: d.email || '', kids: Array.isArray(d.kinderen) ? d.kinderen : [], seen: ms(d.updatedAt), paid, trial, made: ms(a.createdAt),
        state: (CFG.beheer || []).includes(a.id) ? 'beheer' : a.lifetime && paid > now ? 'lifetime' : paid > now ? 'betaald' : trial > now ? 'proef' : 'verlopen' };
    }).sort((x, y) => y.made - x.made);
    const byTime = (x, y) => ms(y.when) - ms(x.when);
    const NAMES = ['accounts', 'voortgang en e-mailadressen', 'meldingen', 'opzeggingen', 'reviews', 'verwijderde accounts'];
    const failed = [accounts, data, meldingen, opzeggingen, reviews, verwijderd].map((x, k) => x ? '' : NAMES[k]).filter(Boolean);
    D = { failed, acc, weg: (verwijderd || []).sort(byTime), meldingen: (meldingen || []).sort(byTime), opzeggingen: (opzeggingen || []).sort(byTime), reviews: (reviews || []).sort(byTime), partial: [accounts, data, meldingen, opzeggingen, reviews].some(x => !x) };
  }

  /* ---------- de onderdelen ---------- */
  const stat = (n, t, c, go) => `<button class="bh-stat" style="--c:${c}" ${go ? `data-go="${go}"` : ''}><b>${n}</b><small>${t}</small></button>`;
  function overzicht() {
    let now = Date.now(), A = D.acc, cnt = s => A.filter(a => a.state === s).length;
    A = A.filter(a => a.state !== 'beheer');
    const nieuw = A.filter(a => a.made > now - 7 * DAY).length, kids = A.reduce((s, a) => s + a.kids.length, 0);
    const openM = D.meldingen.filter(m => !m.handled).length, openO = D.opzeggingen.filter(o => !o.verwerkt).length, openR = D.reviews.filter(r => !r.approved).length;
    const loopt = A.filter(a => a.state === 'proef' && a.trial - now < 3 * DAY);
    return `<div class="bh-stats">
        ${stat(A.length, 'accounts', '#6c4ef2', 'accounts')}${stat(cnt('proef'), 'in proefperiode', '#4c9aff', 'accounts')}${stat(cnt('betaald'), 'betalend', '#22b573', 'accounts')}${cnt('lifetime') ? stat(cnt('lifetime'), 'lifetime', '#f0a92a', 'accounts') : ''}${stat(cnt('verlopen'), 'verlopen', '#9a94b5', 'accounts')}
        ${stat(nieuw, 'nieuw deze week', '#ff9f43', 'accounts')}${stat(kids, 'kinderen', '#a259ff', 'accounts')}</div>
      <h3>Te doen</h3>
      <div class="bh-todo">
        <button data-go="meldingen" class="${openM ? 'hot' : ''}"><i>${Ico.mini('hand')}</i><b>${openM}</b> open ${openM === 1 ? 'melding' : 'meldingen'}</button>
        <button data-go="opzeggingen" class="${openO ? 'hot' : ''}"><i>${Ico.mini('kalender')}</i><b>${openO}</b> ${openO === 1 ? 'opzegging' : 'opzeggingen'} te verwerken</button>
        <button data-go="reviews" class="${openR ? 'hot' : ''}"><i>${Ico.mini('ster')}</i><b>${openR}</b> ${openR === 1 ? 'review' : 'reviews'} te keuren</button></div>
      ${loopt.length ? `<h3>Proefperiode stopt binnen 3 dagen</h3><div class="bh-list">${loopt.map(accRow).join('')}</div>` : ''}
      <p class="bh-note">Bedrag per maand bij ${cnt('betaald')} betalende ${cnt('betaald') === 1 ? 'account' : 'accounts'}: <b>€${(cnt('betaald') * parseFloat(String(CFG.price || '4,99').replace(',', '.'))).toFixed(2).replace('.', ',')}</b></p>`;
  }
  const badge = s => `<span class="bh-badge ${s}">${{ betaald: 'Betalend', proef: 'Proef', verlopen: 'Verlopen', beheer: 'Beheer, gratis', lifetime: 'Lifetime' }[s]}</span>`;
  function accRow(a) {
    if (a.state === 'beheer') return `<div class="bh-card" data-acc="${esc(a.id)}"><div class="bh-row"><b class="bh-mail">${esc(a.email || (Cloud.user && Cloud.user.uid === a.id ? Cloud.user.email : '') || 'Beheeraccount')}</b>${badge('beheer')}</div><div class="bh-meta"><span>Beheeraccount: hoeft nooit te betalen en telt niet mee in het overzicht.</span></div></div>`;
    return `<div class="bh-card" data-acc="${esc(a.id)}"><div class="bh-row"><b class="bh-mail">${esc(a.email || '(nog geen gegevens)')}</b>${badge(a.state)}</div>
      <div class="bh-meta"><span>Aangemaakt ${dt(a.made)}</span><span>${a.state === 'lifetime' ? `Lifetime sinds ${dt(a.lifetimeSince)}` : a.state === 'betaald' ? `Betaald tot ${dt(a.paid)}` : `Proef tot ${dt(a.trial)}`}</span><span>${a.kids.length} ${a.kids.length === 1 ? 'kind' : 'kinderen'}${a.kids.length ? ': ' + a.kids.map(k => `${esc(k.naam || '?')} (gr ${k.groep || '?'})`).join(', ') : ''}</span>${a.seen ? `<span>Laatst actief ${dt(a.seen, 1)}</span>` : ''}</div>
      <div class="bh-acts">${a.state === 'lifetime' ? '<button data-a="lifeuit" class="warn">Lifetime intrekken</button>' : `<button data-a="proef">Proef +14 dagen</button>${a.state === 'proef' ? '<button data-a="proefstop" class="warn">Proef stoppen</button>' : ''}<button data-a="maand">Betaald +1 maand</button><button data-a="life" class="gold">Lifetime</button>${a.paid > Date.now() ? '<button data-a="stop" class="warn">Betaling stoppen</button>' : ''}`}<button data-a="wis" class="warn">Verwijderen</button></div></div>`;
  }
  function accounts() {
    const s = q.toLowerCase(), list = D.acc.filter(a => !s || a.email.toLowerCase().includes(s) || a.id.toLowerCase().includes(s) || a.kids.some(k => String(k.naam || '').toLowerCase().includes(s)));
    return `<input class="field bh-search" id="bhq" placeholder="Zoek op e-mail of naam van een kind" value="${esc(q)}">
      <p class="bh-count">${list.length} van ${D.acc.length} accounts</p>
      <div class="bh-list">${list.map(accRow).join('') || '<p class="bh-empty">Niets gevonden.</p>'}</div>
      ${D.weg.length ? `<h3>Verwijderde accounts (${D.weg.length})</h3>
        ${D.weg.some(w => w.auth !== 'gewist') ? '<p class="bh-note">Bij "Login nog in Firebase" staat het e-mailadres nog in Firebase Authentication. Diegene kan niet meer inloggen, maar wil je het helemaal weg hebben, wis het dan daar, of installeer de serverfunctie (zie functions/LEESMIJ.md); dan gaat dat vanzelf.</p>' : ''}
        <div class="bh-list">${D.weg.map(w => `<div class="bh-card done" data-weg="${esc(w.id)}"><div class="bh-row"><b class="bh-mail">${esc(w.email || w.id)}</b><span class="bh-badge ${w.auth === 'gewist' ? 'verlopen' : 'open'}">${w.auth === 'gewist' ? 'Helemaal gewist' : w.auth === 'fout' ? 'Login wissen mislukt' : 'Login nog in Firebase'}</span></div>
          <div class="bh-meta"><span>Verwijderd ${dt(w.when, 1)}</span>${w.door ? `<span>Door ${esc(w.door)}</span>` : ''}${w.blok ? '<span>E-mailadres geblokkeerd</span>' : ''}${w.authFout ? `<span>${esc(w.authFout)}</span>` : ''}</div>
          <div class="bh-acts"><button data-a="terug">${w.blok ? 'Blokkade opheffen' : 'Uit de lijst halen'}</button></div></div>`).join('')}</div>` : ''}`;
  }
  function meldingen() {
    if (!D.meldingen.length) return '<p class="bh-empty">Nog geen meldingen. Mooi zo!</p>';
    return `<div class="bh-list">${D.meldingen.map(m => `<div class="bh-card ${m.handled ? 'done' : ''}" data-mel="${esc(m.id)}">
      <div class="bh-row"><b>${esc(m.reden || 'Melding')}</b>${m.handled ? '<span class="bh-badge betaald">Afgehandeld</span>' : '<span class="bh-badge open">Open</span>'}</div>
      <div class="bh-meta"><span>${dt(m.when, 1)}</span><span>Gemeld: <b>${esc(m.over || '?')}</b></span><span>Door: ${esc(m.door || '?')}</span><span>${esc(m.waar || '')} ${esc(m.huis || '')}</span></div>
      ${Array.isArray(m.chat) && m.chat.length ? `<div class="bh-chat">${m.chat.map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}
      <div class="bh-acts"><button data-a="${m.handled ? 'heropen' : 'klaar'}">${m.handled ? 'Weer open zetten' : 'Afgehandeld'}</button><button data-a="weg" class="warn">Verwijderen</button></div></div>`).join('')}</div>`;
  }
  function opzeggingen() {
    if (!D.opzeggingen.length) return '<p class="bh-empty">Nog geen opzeggingen.</p>';
    return `<p class="bh-note">Stuur na een opzegging een bevestiging per e-mail en stop de betaling bij je betaaldienst. Zet hem daarna op "Verwerkt".</p>
      <div class="bh-list">${D.opzeggingen.map(o => `<div class="bh-card ${o.verwerkt ? 'done' : ''}" data-opz="${esc(o.id)}">
      <div class="bh-row"><b class="bh-mail">${esc(o.email || o.id)}</b>${o.verwerkt ? '<span class="bh-badge betaald">Verwerkt</span>' : '<span class="bh-badge open">Te verwerken</span>'}</div>
      <div class="bh-meta"><span>Opgezegd ${dt(o.when, 1)}</span>${o.tot ? `<span>Loopt tot ${dt(o.tot)}</span>` : ''}${o.reden ? `<span>Reden: ${esc(o.reden)}</span>` : ''}</div>
      <div class="bh-acts">${o.email ? `<a class="bh-btn" href="mailto:${encodeURIComponent(o.email)}?subject=${encodeURIComponent('Bevestiging opzegging Slimzy')}&body=${encodeURIComponent(`Hallo,\n\nWe hebben je opzegging van Slimzy ontvangen op ${dt(o.when)}.${o.tot ? ` Je kunt Slimzy nog gebruiken tot ${dt(o.tot)}.` : ''} Daarna wordt er niets meer afgeschreven.\n\nBedankt dat je Slimzy hebt gebruikt!\n\nGroetjes,\nSlimzy`)}">Bevestiging mailen</a>` : ''}
        <button data-a="${o.verwerkt ? 'heropen' : 'klaar'}">${o.verwerkt ? 'Weer open zetten' : 'Verwerkt'}</button></div></div>`).join('')}</div>`;
  }
  function reviews() {
    if (!D.reviews.length) return '<p class="bh-empty">Nog geen reviews.</p>';
    const open = D.reviews.filter(r => !r.approved), ok = D.reviews.filter(r => r.approved);
    const card = r => `<div class="bh-card ${r.approved ? 'done' : ''}" data-rev="${esc(r.id)}">
      <div class="bh-row"><b>${esc(r.name || '?')} <small>${ROLE[r.role] || ''}</small></b><span class="bh-stars">${typeof Reviews !== 'undefined' ? Reviews.stars(r.stars || 0, 18) : (r.stars || 0) + '/5'}</span></div>
      <p class="bh-text">${esc(r.text || '')}</p><div class="bh-meta"><span>${dt(r.when, 1)}</span></div>
      <div class="bh-acts">${r.approved ? '<button data-a="uit">Van de website halen</button>' : '<button data-a="ok" class="good">Goedkeuren</button>'}<button data-a="weg" class="warn">Verwijderen</button></div></div>`;
    return `${open.length ? `<h3>Te keuren (${open.length})</h3><div class="bh-list">${open.map(card).join('')}</div>` : ''}
      ${ok.length ? `<h3>Op de website (${ok.length})</h3><div class="bh-list">${ok.map(card).join('')}</div>` : ''}
      <p class="bh-note">Keur ook minder positieve reviews goed, zolang ze netjes zijn. Dat staat zo op de website.</p>`;
  }
  const PARTS = { overzicht, accounts, meldingen, opzeggingen, reviews };

  /* ---------- acties ---------- */
  async function save(col, id, data) { await F.setDoc(F.doc(Cloud.db, col, id), data, { merge: true }); }
  async function act(card, a) {
    const ts = F.Timestamp.fromMillis;
    if (card.dataset.acc) {
      const x = D.acc.find(z => z.id === card.dataset.acc), now = Date.now();
      if (a === 'proef') await save('accounts', x.id, { trialEndsAt: ts(Math.max(now, x.trial) + 14 * DAY) });
      if (a === 'life') { if (!await ask(`${esc(x.email || 'Dit account')} een lifetime-abonnement geven? Diegene hoeft dan nooit meer te betalen.`, 'Lifetime geven', 'Annuleren')) return false; await save('accounts', x.id, { lifetime: true, lifetimeSince: ts(now), paidUntil: ts(Date.parse('2099-12-31T00:00:00Z')) }); }
      if (a === 'lifeuit') { if (!await ask(`Lifetime van ${esc(x.email || 'dit account')} intrekken? Diegene heeft dan meteen geen toegang meer (tenzij de proefperiode nog loopt).`, 'Intrekken', 'Annuleren')) return false; await save('accounts', x.id, { lifetime: false, paidUntil: ts(now) }); }
      if (a === 'proefstop') { if (!await ask(`Proefperiode van ${esc(x.email || 'dit account')} nu stoppen? Diegene kan dan niet meer inloggen, maar de gegevens blijven bewaard.`, 'Stoppen', 'Annuleren')) return false; await save('accounts', x.id, { trialEndsAt: ts(now) }); }
      if (a === 'wis') { const blok = await confirmWipe(x); if (blok === null) return false; await wipe(x, blok); }
      if (a === 'maand') { const d = new Date(Math.max(now, x.paid)); d.setMonth(d.getMonth() + 1); await save('accounts', x.id, { paidUntil: ts(d.getTime()) }); }
      if (a === 'stop') { if (!await ask(`Betaling van ${esc(x.email)} nu stoppen? Het account heeft dan meteen geen toegang meer (tenzij de proefperiode nog loopt).`, 'Stoppen', 'Annuleren')) return false; await save('accounts', x.id, { paidUntil: ts(now) }); }
    }
    if (card.dataset.mel) {
      if (a === 'weg') { if (!await ask('Deze melding verwijderen?', 'Verwijderen', 'Annuleren')) return false; await F.deleteDoc(F.doc(Cloud.db, 'meldingen', card.dataset.mel)); }
      else await save('meldingen', card.dataset.mel, { handled: a === 'klaar' });
    }
    if (card.dataset.weg) {
      const w = D.weg.find(z => z.id === card.dataset.weg);
      if (!await ask(w.blok ? `Blokkade van ${esc(w.email || w.id)} opheffen? Met dit e-mailadres kan dan weer een nieuw account met proefperiode worden gemaakt.` : 'Uit de lijst met verwijderde accounts halen?', 'Ja', 'Annuleren')) return false;
      if (w.email) { try { await F.deleteDoc(F.doc(Cloud.db, 'blokkade', String(w.email).toLowerCase())); } catch (e) { } }
      await F.deleteDoc(F.doc(Cloud.db, 'verwijderd', w.id));
    }
    if (card.dataset.opz) await save('opzeggingen', card.dataset.opz, { verwerkt: a === 'klaar' });
    if (card.dataset.rev) {
      if (a === 'weg') { if (!await ask('Deze review verwijderen?', 'Verwijderen', 'Annuleren')) return false; await F.deleteDoc(F.doc(Cloud.db, 'reviews', card.dataset.rev)); }
      else await save('reviews', card.dataset.rev, { approved: a === 'ok' });
    }
    return true;
  }

  /* ---------- een account helemaal verwijderen ---------- */
  function confirmWipe(x) {
    return new Promise(res => {
      const ov = h(`<div class="code-ov lg-ov"><div class="panel center pop-in narrow lg-sheet">${Art.owl('sad', 80)}<h2>Account verwijderen?</h2>
        <p class="muted"><b>${esc(x.email || x.id)}</b>${x.kids.length ? ` met ${x.kids.length === 1 ? '1 kind' : x.kids.length + ' kinderen'}` : ''}. Alle gegevens worden gewist: voortgang, review en opzegging. Inloggen kan daarna niet meer. Dit kun je niet ongedaan maken.</p>
        <label class="toggle bh-blok"><input type="checkbox" id="bhblok" checked> E-mailadres blokkeren (geen nieuwe proefperiode)</label>
        <div class="btn-grid"><button class="btn" data-n>Annuleren</button><button class="btn danger" data-y>Verwijderen</button></div></div></div>`);
      document.body.appendChild(ov);
      const done = v => { ov.remove(); res(v); };
      $('[data-n]', ov).onclick = () => done(null);
      $('[data-y]', ov).onclick = () => done($('#bhblok', ov).checked);
      ov.onclick = e => { if (e.target === ov) done(null); };
    });
  }
  async function wipe(x, blok) {
    const del = c => F.deleteDoc(F.doc(Cloud.db, c, x.id)).catch(e => { if (!/not-found/.test(e && e.code || '')) throw e; });
    /* eerst de markering, zodat de app diegene meteen buitensluit; de serverfunctie wist daarna de login */
    await F.setDoc(F.doc(Cloud.db, 'verwijderd', x.id), { email: x.email || '', door: Cloud.user.email || '', blok: !!(blok && x.email), auth: 'wachten', when: F.serverTimestamp() });
    if (blok && x.email) await F.setDoc(F.doc(Cloud.db, 'blokkade', x.email.toLowerCase()), { uid: x.id, when: F.serverTimestamp() });
    for (const c of ['app_data', 'reviews', 'opzeggingen', 'accounts']) await del(c);
  }

  /* ---------- de pagina ---------- */
  function shell(m, inner) {
    m.innerHTML = `<div class="bh"><header class="bh-top"><div class="bh-in">
        <span class="bh-brand">${Art.owl('happy', 38)}<b>Slimzy<small>Beheer</small></b></span>
        <span class="bh-sp"></span>${standalone() ? '' : `<button class="bh-dl" id="bhdl" aria-label="App downloaden"><i>${DL}</i><span>App downloaden</span></button>`}
        ${Cloud.user ? `<span class="bh-who">${esc(Cloud.user.email || '')}</span><button class="bh-out" id="bhout">Uitloggen</button>` : ''}</div></header>
      <div class="bh-in bh-body">${inner}</div></div>`;
    const dl = $('#bhdl', m); if (dl) dl.onclick = () => installBeheer();
    const o = $('#bhout', m); if (o) o.onclick = async () => { await Cloud.signOut(true); D = null; App.route(); };
  }
  function login(m, msg) {
    shell(m, `<div class="bh-login panel">${Art.owl('think', 90)}<h1>Beheer</h1><p class="muted">Log in met het beheeraccount.</p>
      <form id="bhf"><input class="field" id="bhe" type="email" autocomplete="username" placeholder="E-mailadres" required>
      <input class="field" id="bhp" type="password" autocomplete="current-password" placeholder="Wachtwoord" required>
      <p class="kl-err" id="bherr">${msg || ''}</p><button class="btn primary block">Inloggen</button></form>
      <a class="bh-back" href="${onBeheerPage() ? 'index.html#/welkom' : '#/welkom'}">Naar de website</a></div>`);
    $('#bhf', m).onsubmit = async e => {
      e.preventDefault(); const err = $('#bherr', m); err.textContent = 'Inloggen...';
      try {
        if (Cloud.user) await Cloud.signOut(true);
        const r = await F.signInWithEmailAndPassword(Cloud.auth, $('#bhe', m).value.trim(), $('#bhp', m).value);
        Cloud.user = r.user; App.route();
      } catch (x) {
        const c = (x && x.code) || (x && x.message) || 'onbekend';
        err.textContent = /invalid|wrong|not-found/.test(c) ? 'E-mailadres of wachtwoord klopt niet. Let op hoofdletters en het uitroepteken.'
          : /too-many/.test(c) ? 'Te vaak geprobeerd. Wacht een paar minuten.'
          : /network/.test(c) ? 'Geen verbinding met Firebase. Controleer je internet.'
          : `Inloggen lukte niet (${c}).`;
      }
    };
  }
  async function view(m) {
    document.body.classList.add('bh-on');
    App.cleanup = () => document.body.classList.remove('bh-on');
    if (!Cloud.on || !Cloud.db) return shell(m, '<div class="bh-login panel"><h1>Beheer</h1><p class="muted">Firebase is niet ingesteld of niet bereikbaar.</p></div>');
    if (!Cloud.user) return login(m);
    if (!isAdmin()) return login(m, `Het account ${esc(Cloud.user.email || '')} is geen beheeraccount.`);
    if (!D) {
      shell(m, '<p class="bh-empty">Gegevens laden...</p>');
      try { await load(); } catch (e) { return shell(m, `<div class="bh-login panel">${Art.owl('think', 80)}<h1>Ingelogd, maar nog geen toegang</h1><p class="muted">Je bent ingelogd als beheerder. Firebase laat de gegevens pas zien als de nieuwe beveiligingsregels zijn gepubliceerd.</p>
              <ol class="bh-steps"><li>Open de Firebase-console en kies het project <b>slimzy-6313e</b>.</li><li>Ga naar <b>Firestore Database</b> en dan het tabblad <b>Regels</b>.</li><li>Vervang alles door de inhoud van het bestand <b>firestore.rules</b> en klik op <b>Publiceren</b>.</li><li>Wacht een minuut en klik hieronder op Opnieuw proberen.</li></ol>
              <p class="bh-note">Foutcode: ${esc((e && e.code) || (e && e.message) || '-')}</p><button class="btn primary" id="bhre">Opnieuw proberen</button></div>`), $('#bhre', m).onclick = () => App.route(); }
    }
    const n = { meldingen: D.meldingen.filter(x => !x.handled).length, opzeggingen: D.opzeggingen.filter(x => !x.verwerkt).length, reviews: D.reviews.filter(x => !x.approved).length };
    shell(m, `<nav class="bh-tabs">${TABS.map(([k, t, ic]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}"><i>${Ico.mini(ic)}</i>${t}${n[k] ? `<em>${n[k]}</em>` : ''}</button>`).join('')}
        <button class="bh-reload" id="bhre" aria-label="Vernieuwen">${Ico.mini('herhaal')}</button></nav>
      ${D.failed.length ? `<p class="bh-warn">Kon niet laden: ${D.failed.join(', ')}. Net nieuwe regels gepubliceerd? Wacht een minuut en tik op Vernieuwen. Blijft dit staan, publiceer dan de nieuwste regels uit firestore.rules. <button class="bh-btn" id="bhre2">Vernieuwen</button></p>` : ''}
      <section class="bh-part">${PARTS[tab]()}</section>`);
    $$('.bh-tabs [data-t]', m).forEach(b => b.onclick = () => { tab = b.dataset.t; Sound.click(); view(m); });
    $$('[data-go]', m).forEach(b => b.onclick = () => { tab = b.dataset.go; Sound.click(); view(m); });
    $('#bhre', m).onclick = () => { D = null; view(m); };
    const r2 = $('#bhre2', m); if (r2) r2.onclick = () => { D = null; view(m); };
    const s = $('#bhq', m); if (s) s.oninput = () => { q = s.value; const p = s.selectionStart; view(m).then(() => { const n2 = $('#bhq', m); if (n2) { n2.focus(); n2.setSelectionRange(p, p); } }); };
    $$('.bh-card [data-a]', m).forEach(b => b.onclick = async () => {
      const card = b.closest('.bh-card'); b.disabled = true;
      try { if (await act(card, b.dataset.a)) { toast('Opgeslagen'); D = null; await view(m); } else b.disabled = false; }
      catch (e) { b.disabled = false; toast('Dat lukte niet: ' + ((e && e.code) || 'onbekende fout'), 3500); }
    });
  }
  return { view, isAdmin };
})();
App.vBeheer = function (m) { return Beheer.view(m); };

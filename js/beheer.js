/* Slimzy – beheerpagina (#/beheer): accounts, meldingen, opzeggingen en reviews op één plek.
   Alleen voor beheeraccounts: hun gebruikers-ID staat in SLIMZY_CONFIG.beheer en in firestore.rules (isAdmin).
   De beveiliging zit in firestore.rules; deze pagina toont alleen wat Firestore een beheerder laat lezen. */
const Beheer = (() => {
  const F = window.SlimzyFirebase, CFG = window.SLIMZY_CONFIG || {};
  /* eigenaar: gebruikers-ID in SLIMZY_CONFIG.beheer. Extra beheerders: een document admins/<uid> (alleen de eigenaar kan die maken). */
  const isOwner = () => !!(typeof Cloud !== 'undefined' && Cloud.user && (CFG.beheer || []).includes(Cloud.user.uid));
  let extraAdmin = { uid: null, ok: false, data: null };
  const isAdmin = () => isOwner() || !!(Cloud.user && extraAdmin.uid === Cloud.user.uid && extraAdmin.ok);
  async function checkAdmin(fresh) {
    if (!Cloud.user || isOwner() || (!fresh && extraAdmin.uid === Cloud.user.uid)) return;
    let ok = false, data = null;
    try { const d = await F.getDoc(F.doc(Cloud.db, 'admins', Cloud.user.uid)); ok = d.exists(); data = ok ? d.data() : null; } catch (e) { }
    extraAdmin = { uid: Cloud.user.uid, ok, data };
  }
  /* rechten: wat een beheerder mag. De eigenaar mag alles. Dezelfde rechten staan in firestore.rules (may), dus ook zonder deze pagina geldt het. */
  const RECHTEN = [
    ['geld', 'Geld zien', 'Omzet, betalingen en facturen bekijken', 'geldzak'],
    ['proef', 'Proefperiodes', 'Proefperiodes verlengen, inkorten en stoppen', 'klok'],
    ['betaling', 'Betalingen', 'Betaalde maanden toevoegen, betalingen stoppen en facturen maken', 'kalender'],
    ['lifetime', 'Lifetime', 'Lifetime-abonnementen geven en intrekken', 'diamant'],
    ['cadeau', 'Cadeaubonnen', 'Bonnen maken, bestellingen afhandelen en maanden toevoegen', 'cadeau'],
    ['meldingen', 'Meldingen', 'Meldingen uit het Speelhuis afhandelen en verwijderen', 'hand'],
    ['opzeggingen', 'Opzeggingen', 'Opzeggingen verwerken', 'bericht'],
    ['reviews', 'Reviews', 'Reviews goedkeuren, verbergen en verwijderen', 'ster'],
    ['verwijderen', 'Accounts verwijderen', 'Accounts helemaal wissen en blokkades opheffen', 'slot']];
  const ALLE = RECHTEN.map(r => r[0]);
  const ROLLEN = [
    ['kijken', 'Alleen kijken', 'Ziet alles, maar kan niets aanpassen. Handig voor een boekhouder of meelezer.', ['geld'], '#3d7be0'],
    ['support', 'Support', 'Helpt ouders: proefperiodes, meldingen, opzeggingen en reviews. Ziet geen omzet en facturen.', ['proef', 'meldingen', 'opzeggingen', 'reviews'], '#1e9e63'],
    ['financieel', 'Financieel', 'Regelt het geld: betalingen, facturen en cadeaubonnen.', ['geld', 'betaling', 'cadeau'], '#c97200'],
    ['alles', 'Alles', 'Mag alles, behalve beheerders toevoegen of hun rol wijzigen.', ['alles'], '#6c4cf5'],
    ['eigen', 'Zelf kiezen', 'Kies hieronder precies wat deze beheerder mag.', null, '#d1467a']];
  const rolOf = k => ROLLEN.find(r => r[0] === k) || ROLLEN[3];
  /* rechten van een admins-document: zonder veld rechten (oude beheerders) mag iemand alles */
  const rechtenVan = x => { const r = x && Array.isArray(x.rechten) ? x.rechten : ['alles']; return r.includes('alles') ? ALLE.slice() : r.filter(k => ALLE.includes(k)); };
  const mijnRechten = () => isOwner() ? ALLE.slice() : rechtenVan(extraAdmin.data);
  const can = r => r === 'eigenaar' ? isOwner() : isOwner() || mijnRechten().includes(r);
  const zietGeld = () => can('geld') || can('betaling');
  const mijnRol = () => isOwner() ? ['eigenaar', 'Eigenaar'] : (r => [r[0], r[1]])(rolOf((extraAdmin.data || {}).rol || 'alles'));
  /* welk recht hoort bij een knop op een kaart */
  function need(card, a) {
    if (card.dataset.acc) return { proef: 'proef', proefstop: 'proef', maand: 'betaling', stop: 'betaling', life: 'lifetime', lifeuit: 'lifetime', wis: 'verwijderen' }[a] || 'eigenaar';
    if (card.dataset.adm) return 'eigenaar';
    if (card.dataset.mel) return 'meldingen';
    if (card.dataset.weg) return 'verwijderen';
    if (card.dataset.cb || card.dataset.bon) return 'cadeau';
    if (card.dataset.opz) return 'opzeggingen';
    if (card.dataset.rev) return 'reviews';
    return 'eigenaar';
  }
  const isBeheer = id => (CFG.beheer || []).includes(id) || !!(D && D.admins && D.admins.some(x => x.id === id));
  /* logboek: wie deed wat en wanneer. Elke regel is vast: niemand kan hem achteraf wijzigen of wissen. */
  async function log(actie, doel) {
    try {
      const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      await F.setDoc(F.doc(Cloud.db, 'logboek', id), { uid: Cloud.user.uid, email: String(Cloud.user.email || '').slice(0, 200), actie: String(actie).slice(0, 200), doel: String(doel || '').slice(0, 200), when: F.serverTimestamp() });
    } catch (e) { console.warn('logboek', e); }
  }
  const DAY = 864e5, TD = () => (window.SLIMZY_CONFIG || {}).trialDays || 7;
  /* proefaccounts die langer lopen dan de proefperiode (nog van de oude 14 dagen, of met de hand verlengd) */
  const teLang = () => D.acc.filter(a => a.state === 'proef' && a.made && a.trial > a.made + TD() * DAY + 36e5);
  const ms = v => v && v.toDate ? v.toDate().getTime() : v ? new Date(v).getTime() : 0;
  const dt = (v, time) => { const t = ms(v); return t ? new Date(t).toLocaleString('nl-NL', time ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; };
  const ROLE = { ouder: 'Ouder', 'opa-oma': 'Opa of oma', leerkracht: 'Leerkracht', anders: 'Anders' };
  const GELD_TABS = ['betalingen', 'facturen', 'mollie'];
  const TABS = [['overzicht', 'Overzicht', 'kompas'], ['accounts', 'Accounts', 'vrienden'], ['betalingen', 'Betalingen', 'geldzak'], ['facturen', 'Facturen', 'toets'], ['cadeau', 'Cadeaubonnen', 'cadeau'], ['mollie', 'Mollie (demo)', 'slot'], ['meldingen', 'Meldingen', 'hand'], ['opzeggingen', 'Opzeggingen', 'kalender'], ['reviews', 'Reviews', 'ster'], ['push', 'Pushberichten', 'bericht'], ['team', 'Beheerders', 'schild'], ['logboek', 'Logboek', 'logboek']];
  let D = null, tab = (new URLSearchParams(location.search).get('tab') || 'overzicht'), q = '', filt = 'alle', mon = 0, soort = 'alle';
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
    const [accounts, data, meldingen, opzeggingen, reviews, verwijderd, facturen, cadeau, bonnen, admins, logboek] = await Promise.all(['accounts', 'app_data', 'meldingen', 'opzeggingen', 'reviews', 'verwijderd', 'facturen', 'cadeaubestellingen', 'bonnen', 'admins', 'logboek'].map(n => n === 'facturen' && !zietGeld() ? Promise.resolve([]) : all(n).catch(e => { console.warn(n, e); return null; })));
    if (!accounts && !meldingen && !reviews) { const e = new Error('geen toegang'); e.code = 'permission-denied'; throw e; }
    const byId = new Map((data || []).map(d => [d.id, d]));
    const now = Date.now();
    const acc = (accounts || []).map(a => {
      const d = byId.get(a.id) || {}, paid = ms(a.paidUntil), trial = ms(a.trialEndsAt);
      return { ...a, lifetimeSince: ms(a.lifetimeSince), email: d.email || '', kids: Array.isArray(d.kinderen) ? d.kinderen : [], seen: ms(d.updatedAt), paid, trial, made: ms(a.createdAt),
        state: (CFG.beheer || []).includes(a.id) || (admins || []).some(x => x.id === a.id) ? 'beheer' : a.lifetime && paid > now ? 'lifetime' : paid > now ? 'betaald' : trial > now ? 'proef' : 'verlopen' };
    }).sort((x, y) => y.made - x.made);
    const byTime = (x, y) => ms(y.when) - ms(x.when);
    const NAMES = ['accounts', 'voortgang en e-mailadressen', 'meldingen', 'opzeggingen', 'reviews', 'verwijderde accounts', 'facturen', 'cadeaubestellingen', 'cadeaubonnen'];
    const failed = [accounts, data, meldingen, opzeggingen, reviews, verwijderd, facturen, cadeau, bonnen].map((x, k) => x ? '' : NAMES[k]).filter(Boolean);
    D = { failed, acc, admins: admins || [], adminsOk: !!admins, logboek: (logboek || []).sort((x, y) => ms(y.when) - ms(x.when)), logOk: !!logboek, cadeau: (cadeau || []).sort(byTime), bonnen: (bonnen || []).sort((x, y) => ms(y.made) - ms(x.made)), facturen: (facturen || []).sort((x, y) => ms(y.datum) - ms(x.datum)), weg: (verwijderd || []).sort(byTime), meldingen: (meldingen || []).sort(byTime), opzeggingen: (opzeggingen || []).sort(byTime), reviews: (reviews || []).sort(byTime), partial: [accounts, data, meldingen, opzeggingen, reviews].some(x => !x) };
  }

  /* ---------- de onderdelen ---------- */
  /* kleuren per status (gecontroleerd op kleurenblindheid) */
  const SC = { betaald: '#1e9e63', proef: '#3d7be0', lifetime: '#c97200', verlopen: '#a8509a', beheer: '#6c4cf5' };
  const SN = { betaald: 'Betalend', proef: 'Proef', verlopen: 'Verlopen', beheer: 'Beheer, gratis', lifetime: 'Lifetime' };
  const euro = n => '€' + n.toFixed(2).replace('.', ',');
  /* prijs per maand die de klant betaalt. Staat prijsInclBtw op false, dan is CFG.price zonder btw en komt de btw erbovenop. */
  const prijsEx = () => parseFloat(String(CFG.price || '4,99').replace(',', '.')) || 0;
  const prijs = () => CFG.prijsInclBtw === false ? Math.round(prijsEx() * (1 + btwPct() / 100) * 100) / 100 : prijsEx();
  const tile = (ic, n, t, sub, c, go) => `<button class="bh-tile" style="--c:${c}" ${go ? `data-go="${go}"` : ''}><i class="bh-tic">${Ico.mini(ic)}</i><span><b>${n}</b><small>${t}</small>${sub ? `<em>${sub}</em>` : ''}</span></button>`;
  function groet() { const u = new Date().getHours(); return u < 6 ? 'Goedenacht' : u < 12 ? 'Goedemorgen' : u < 18 ? 'Goedemiddag' : 'Goedenavond'; }
  /* nieuwe accounts per dag, laatste 14 dagen: één reeks, dus geen legenda */
  function chart(A) {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 14 }, (_, k) => { const d = new Date(start); d.setDate(d.getDate() - 13 + k); return { t: d.getTime(), n: 0 }; });
    A.forEach(a => { const i = days.findIndex((d, k) => a.made >= d.t && (k === 13 || a.made < days[k + 1].t)); if (i >= 0) days[i].n++; });
    const max = Math.max(1, ...days.map(d => d.n)), top = Math.max(...days.map(d => d.n)), total = days.reduce((s, d) => s + d.n, 0);
    const lab = t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
    const maxI = days.findIndex(d => d.n === top && top > 0);
    return `<div class="bh-panel bh-chart"><div class="bh-ph"><div><h3>Nieuwe accounts</h3><small>Laatste 14 dagen</small></div><b class="bh-big">${total}</b></div>
      <div class="bh-plot"><span class="bh-grid" style="bottom:100%"><em>${max}</em></span><span class="bh-grid" style="bottom:50%"><em>${max > 1 ? Math.round(max / 2) : ''}</em></span>
      ${days.map((d, k) => `<div class="bh-col" tabindex="0"><span class="bh-tip"><b>${d.n}</b> ${d.n === 1 ? 'nieuw account' : 'nieuwe accounts'}<br>${new Date(d.t).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <span class="bh-bar${d.n ? '' : ' zero'}" style="height:${d.n ? Math.max(4, d.n / max * 100) : 0}%">${(k === maxI || k === 13) && d.n ? `<em>${d.n}</em>` : ''}</span></div>`).join('')}</div>
      <div class="bh-axis"><span>${lab(days[0].t)}</span><span>${lab(days[7].t)}</span><span>Vandaag</span></div></div>`;
  }
  /* verdeling over de statussen: gestapelde balk met legenda */
  function verdeling(A) {
    const parts = ['betaald', 'proef', 'lifetime', 'verlopen'].map(s => [s, A.filter(a => a.state === s).length]).filter(p => p[1]);
    const tot = A.length || 1;
    return `<div class="bh-panel bh-mix"><div class="bh-ph"><div><h3>Abonnementen</h3><small>${A.length} ${A.length === 1 ? 'account' : 'accounts'}</small></div></div>
      <div class="bh-seg">${parts.map(([s, n]) => `<span title="${SN[s]}: ${n}" style="flex:${n};background:${SC[s]}"></span>`).join('') || '<span class="leeg"></span>'}</div>
      <ul class="bh-legend">${parts.map(([s, n]) => `<li><i style="background:${SC[s]}"></i><span>${SN[s]}</span><b>${n}</b><small>${Math.round(n / tot * 100)}%</small></li>`).join('') || '<li><span>Nog geen accounts</span></li>'}</ul></div>`;
  }
  function overzicht() {
    let now = Date.now(), A = D.acc.filter(a => a.state !== 'beheer'), cnt = s => A.filter(a => a.state === s).length;
    const nieuw = A.filter(a => a.made > now - 7 * DAY).length, kids = A.reduce((s, a) => s + a.kids.length, 0);
    const openM = D.meldingen.filter(m => !m.handled).length, openO = D.opzeggingen.filter(o => !o.verwerkt).length, openR = D.reviews.filter(r => !r.approved).length;
    const loopt = A.filter(a => a.state === 'proef' && a.trial - now < 3 * DAY);
    const open = openM + openO + openR, mnd = cnt('betaald') * prijs();
    const todo = (go, ic, n, een, veel, c) => `<button data-go="${go}" class="bh-todo-i ${n ? 'hot' : ''}" style="--c:${c}"><i class="bh-tic">${Ico.mini(ic)}</i><span><b>${n}</b> ${n === 1 ? een : veel}</span><i class="bh-arrow">${Ico.mini('check')}</i></button>`;
    return `<div class="bh-hero"><div class="bh-hero-t"><small>${new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
        <h2>${groet()}!</h2><p>${open ? `Er ${open === 1 ? 'staat' : 'staan'} <b>${open}</b> ${open === 1 ? 'ding' : 'dingen'} voor je klaar.` : 'Alles is bijgewerkt. Lekker bezig!'}</p></div>
        ${zietGeld() ? `<div class="bh-hero-n"><small>Per maand</small><b>${euro(mnd)}</b><span>${cnt('betaald')} betalend${cnt('lifetime') ? `, ${cnt('lifetime')} lifetime` : ''}</span></div>` : `<div class="bh-hero-n"><small>Jouw rol</small><b class="bh-rolb">${esc(mijnRol()[1])}</b><span>${mijnRechten().length} van ${ALLE.length} rechten</span></div>`}${Art.owl(open ? 'think' : 'happy', 96)}</div>
      <div class="bh-tiles">
        ${tile('vrienden', A.length, 'accounts', nieuw ? `+${nieuw} deze week` : 'geen nieuwe deze week', '#6c4cf5', 'accounts')}
        ${tile('geldzak', cnt('betaald') + cnt('lifetime'), 'betalend', cnt('lifetime') ? `waarvan ${cnt('lifetime')} lifetime` : '', SC.betaald, 'accounts')}
        ${tile('klok', cnt('proef'), 'in proefperiode', loopt.length ? `${loopt.length} ${loopt.length === 1 ? 'stopt' : 'stoppen'} binnenkort` : '', SC.proef, 'accounts')}
        ${tile('ster', kids, kids === 1 ? 'kind' : 'kinderen', A.length ? `${(kids / A.length).toFixed(1).replace('.', ',')} per account` : '', '#d1467a', 'accounts')}</div>
      <div class="bh-duo">${chart(A)}${verdeling(A)}</div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Te doen</h3><small>${open ? `${open} open` : 'Niets open'}</small></div></div>
      <div class="bh-todo">${todo('meldingen', 'hand', openM, 'open melding', 'open meldingen', '#e0457b')}${todo('opzeggingen', 'kalender', openO, 'opzegging te verwerken', 'opzeggingen te verwerken', '#c97200')}${todo('reviews', 'ster', openR, 'review te keuren', 'reviews te keuren', '#3d7be0')}</div></div>
      ${loopt.length ? `<div class="bh-panel"><div class="bh-ph"><div><h3>Proefperiode stopt binnen 3 dagen</h3><small>Een goed moment om even te mailen</small></div></div><div class="bh-list">${loopt.map(accRow).join('')}</div></div>` : ''}`;
  }
  const badge = s => `<span class="bh-badge ${s}">${SN[s]}</span>`;
  const initial = a => { const s = (a.email || '?').replace(/[^a-z0-9]/gi, ''); return esc((s[0] || '?').toUpperCase()); };
  const left = t => { const d = Math.ceil((t - Date.now()) / DAY); return d <= 0 ? 'vandaag' : d === 1 ? 'nog 1 dag' : `nog ${d} dagen`; };
  const SVG = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const LOEP = SVG('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>');
  const BAK = SVG('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>');
  const STOP = SVG('<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>');
  const isMe = a => Cloud.user && a.email && a.email.toLowerCase() === String(Cloud.user.email || '').toLowerCase();
  /* hoe lang loopt het nog: balkje (proefperiode, betaald per maand) */
  function looptijd(a) {
    const now = Date.now();
    if (a.state === 'lifetime') return `<div class="bh-life"><i class="bh-tic">${Ico.mini('diamant')}</i><span><b>Lifetime</b><small>sinds ${dt(a.lifetimeSince)}, hoeft nooit meer te betalen</small></span></div>`;
    if (a.state === 'verlopen') return `<div class="bh-time off"><div class="bh-tl"><span>Verlopen</span><b>${dt(Math.max(a.paid, a.trial))}</b></div><div class="bh-track"><span style="width:0"></span></div></div>`;
    const end = a.state === 'betaald' ? a.paid : a.trial, span = a.state === 'betaald' ? 31 * DAY : TD() * DAY;
    const pct = Math.max(4, Math.min(100, (end - now) / span * 100)), d = Math.max(0, Math.ceil((end - now) / DAY));
    return `<div class="bh-time${d <= 3 ? ' bijna' : ''}"><div class="bh-tl"><span>${a.state === 'betaald' ? 'Betaald tot' : 'Proef tot'} ${dt(end)}</span><b>${d === 1 ? 'nog 1 dag' : d > 400 ? 'nog jaren' : `nog ${d} dagen`}</b></div><div class="bh-track"><span style="width:${pct}%"></span></div></div>`;
  }
  function accRow(a) {
    const av = `<span class="bh-av" style="--c:${SC[a.state]}">${a.state === 'beheer' ? Ico.mini('slot') : initial(a)}</span>`;
    if (a.state === 'beheer') return `<div class="bh-card bh-acc bh-me" data-acc="${esc(a.id)}"><div class="bh-row">${av}<div class="bh-who2"><small>${Cloud.user && Cloud.user.uid === a.id ? 'Jouw beheeraccount' : (CFG.beheer || []).includes(a.id) ? 'Eigenaar' : 'Beheerder'}</small><b class="bh-mail">${esc(a.email || (Cloud.user && Cloud.user.uid === a.id ? Cloud.user.email : '') || 'Beheeraccount')}</b></div>${badge('beheer')}</div><p class="bh-me-t">Gratis voor altijd. Telt niet mee in het overzicht.</p></div>`;
    const qa = (k, ic, t, sub, cls) => `<button data-a="${k}" class="${cls || ''}"><i>${ic}</i><span>${t}<small>${sub}</small></span></button>`;
    const dz = (k, ic, t) => `<button data-a="${k}"><i>${ic}</i>${t}</button>`;
    return `<div class="bh-card bh-acc" data-acc="${esc(a.id)}" style="--c:${SC[a.state]}">
      <div class="bh-row">${av}<div class="bh-who2"><b class="bh-mail">${esc(a.email || 'Nog geen gegevens')}</b><small>${a.kids.length ? `${a.kids.length} ${a.kids.length === 1 ? 'kind' : 'kinderen'}` : 'Nog geen kinderen'} · sinds ${dt(a.made)}</small></div>${badge(a.state)}</div>
      ${isMe(a) ? '<p class="bh-hint">Dit is een tweede account met het e-mailadres van beheer, waarschijnlijk van het oude beheeraccount. Je kunt het verwijderen (zet de blokkade dan uit).</p>' : ''}
      ${looptijd(a)}
      ${a.kids.length || a.seen ? `<div class="bh-foot">${a.kids.length ? `<div class="bh-kids">${a.kids.map(k => `<span>${esc(k.naam || '?')}<em>gr ${esc(String(k.groep || '?'))}</em></span>`).join('')}</div>` : '<span></span>'}${a.seen ? `<span class="bh-seen"><i></i>Actief ${dt(a.seen, 1)}</span>` : ''}</div>` : ''}
      ${a.state === 'lifetime' ? '' : `<div class="bh-qa">${qa('proef', Ico.mini('klok'), `Proef +${TD()} d`, '')}${qa('maand', Ico.mini('kalender'), 'Betaald +1 mnd', '')}${qa('life', Ico.mini('diamant'), 'Lifetime', '', 'gold')}</div>`}
      <div class="bh-dz">${a.state === 'lifetime' ? dz('lifeuit', STOP, 'Lifetime intrekken') : ''}${a.state === 'proef' ? dz('proefstop', STOP, 'Proef stoppen') : ''}${a.state !== 'lifetime' && a.paid > Date.now() ? dz('stop', STOP, 'Betaling stoppen') : ''}${dz('wis', BAK, 'Verwijderen')}</div></div>`;
  }
  function accounts() {
    const s = q.toLowerCase(), list = D.acc.filter(a => (filt === 'alle' || a.state === filt) && (!s || a.email.toLowerCase().includes(s) || a.id.toLowerCase().includes(s) || a.kids.some(k => String(k.naam || '').toLowerCase().includes(s))));
    const chips = [['alle', 'Alle', D.acc.length], ...['proef', 'betaald', 'lifetime', 'verlopen'].map(k => [k, SN[k], D.acc.filter(a => a.state === k).length])];
    return `<div class="bh-tools"><label class="bh-sbox">${LOEP}<input class="bh-search" id="bhq" placeholder="Zoek op e-mail of naam van een kind" value="${esc(q)}"></label>
      <div class="bh-chips">${chips.map(([k, t, n]) => `<button data-f="${k}" class="${filt === k ? 'on' : ''}" style="--c:${SC[k] || '#6c4cf5'}">${k === 'alle' ? '' : '<i></i>'}${t}<em>${n}</em></button>`).join('')}</div></div>
      ${teLang().length ? `<div class="bh-panel bh-te"><div class="bh-ph"><div><h3>${teLang().length} ${teLang().length === 1 ? 'proefaccount loopt' : 'proefaccounts lopen'} langer dan ${TD()} dagen</h3><small>Nog van de oude proefperiode van 14 dagen, of met de hand verlengd</small></div><button class="bh-btn" id="bhte">Zet op ${TD()} dagen</button></div></div>` : ''}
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
  /* cadeaubonnen: bestellingen van de website. Eerst een betaalverzoek sturen, na betaling de bon met code maken en mailen. */
  const TH = { verjaardag: 'Verjaardag', sint: 'Sinterklaas', kerst: 'Kerst', zomaar: 'Zomaar' };
  function cadeau() {
    if (typeof Cadeau === 'undefined') return '';
    const bons = new Map(D.bonnen.map(b => [b.id, b])), accBy = new Map(D.acc.map(a => [a.id, a])), BB = CFG.bedrijf || {};
    const toegepast = b => { const a = b && b.door && accBy.get(b.door); return !!(a && Array.isArray(a.bons) && a.bons.includes(b.id)); };
    const mail = (to, onderwerp, tekst) => `mailto:${encodeURIComponent(to || '')}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(tekst)}`;
    const verz = b => b && b.verzilverd ? `<span>Verzilverd ${dt(b.wanneer, 1)}${b.email ? ` door <b>${esc(b.email)}</b>` : ''}</span>${toegepast(b) ? '' : '<span class="bh-red">Maanden nog niet bij het account</span>'}` : '';
    const card = o => {
      const P = Cadeau.bon(o.maanden), b = o.code ? bons.get(o.code) : null, st = o.status === 'nieuw' ? ['open', 'Wacht op betaling'] : b && b.verzilverd ? ['betaald', 'Verzilverd'] : ['verlopen', 'Bon verstuurd'];
      const betaal = `Hallo ${o.van || ''},\n\nBedankt voor je bestelling van een Slimzy-cadeaubon van ${P.n} maanden voor ${o.voor || ''}.\n\nHet bedrag is €${P.incl} (inclusief btw).\n${BB.iban ? `Je kunt dit overmaken naar ${BB.iban}${BB.naam ? ` t.n.v. ${BB.naam}` : ''}, onder vermelding van "Cadeaubon ${o.id.slice(0, 6)}".` : 'Betalen kan via deze link: [betaallink]'}\n\nZodra we je betaling hebben ontvangen, sturen we je de cadeaubon met de code.\n\nGroetjes,\nSlimzy`;
      const bonMail = o.code ? `Hallo ${o.van || ''},\n\nBedankt voor je betaling! Hier is de cadeaubon voor ${o.voor || ''}:\n${Cadeau.link(o.code)}\n\nDe code is: ${o.code}\n\nVia de link kun je de bon bekijken, printen of doorsturen. De ontvanger maakt een account op Slimzy en vult de code in bij het ouderportaal (Instellingen). Slimzy loopt dan ${P.n} maanden langer en stopt daarna vanzelf.\n\nVeel plezier!\nSlimzy` : '';
      return `<div class="bh-card ${st[0] === 'betaald' && toegepast(b) ? 'done' : ''}" data-cb="${esc(o.id)}"${o.code ? ` data-bon="${esc(o.code)}"` : ''}>
        <div class="bh-row"><b class="bh-mail">${esc(o.email || '?')}</b><span class="bh-badge ${st[0]}">${st[1]}</span></div>
        <div class="bh-meta"><span>${dt(o.when, 1)}</span><span><b>${P.n} maanden</b> · €${P.incl}</span><span>Voor ${esc(o.voor || '?')}</span><span>Van ${esc(o.van || '?')}</span><span>${TH[o.thema] || ''}</span>${o.code ? `<span>Code <b>${esc(o.code)}</b></span>` : ''}${verz(b)}</div>
        ${o.tekst ? `<p class="bh-text">${esc(o.tekst)}</p>` : ''}
        <div class="bh-acts">${o.status === 'nieuw' ? `<a class="bh-btn" href="${mail(o.email, 'Betaalverzoek Slimzy-cadeaubon', betaal)}">Betaalverzoek mailen</a><button data-a="betaald" class="good">Betaald: bon maken</button><button data-a="weg" class="warn">Verwijderen</button>`
          : `<a class="bh-btn" href="${mail(o.email, 'Je Slimzy-cadeaubon', bonMail)}">Bon mailen</a><a class="bh-btn" href="${Cadeau.link(o.code)}" target="_blank" rel="noopener">Bon bekijken</a>${b && b.verzilverd && !toegepast(b) ? '<button data-a="toepassen" class="good">Maanden toevoegen</button>' : ''}`}</div></div>`;
    };
    const los = D.bonnen.filter(b => !b.bestelling);
    const losCard = b => `<div class="bh-card ${b.verzilverd && toegepast(b) ? 'done' : ''}" data-bon="${esc(b.id)}"><div class="bh-row"><b>${esc(b.id)}</b><span class="bh-badge ${b.verzilverd ? 'betaald' : 'open'}">${b.verzilverd ? 'Verzilverd' : 'Nog niet gebruikt'}</span></div>
      <div class="bh-meta"><span>${dt(b.made, 1)}</span><span><b>${Cadeau.bon(b.maanden).n} maanden</b></span><span>Voor ${esc(b.voor || '?')}</span>${verz(b)}</div>
      <div class="bh-acts"><a class="bh-btn" href="${Cadeau.link(b.id)}" target="_blank" rel="noopener">Bon bekijken</a>${b.verzilverd && !toegepast(b) ? '<button data-a="toepassen" class="good">Maanden toevoegen</button>' : ''}</div></div>`;
    const nieuw = D.cadeau.filter(o => o.status === 'nieuw'), rest = D.cadeau.filter(o => o.status !== 'nieuw');
    return `<p class="bh-note">Zo werkt het: een klant bestelt op de website. Stuur een betaalverzoek (bijvoorbeeld een Tikkie of je rekeningnummer). Is er betaald, tik dan op "Betaald: bon maken" en mail de bon. De ontvanger vult de code in het ouderportaal in; dan loopt het account vanzelf zoveel maanden langer.</p>
      <div class="bh-panel bh-cbnew"><div class="bh-ph"><div><h3>Zelf een bon maken</h3><small>Bijvoorbeeld om weg te geven of voor een winactie</small></div></div>
        <div class="bh-cbf"><select class="field" id="cbm">${Cadeau.BONNEN.map(b => `<option value="${b.n}"${b.n === 12 ? ' selected' : ''}>${b.n} maanden</option>`).join('')}</select><select class="field" id="cbt">${Object.entries(TH).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
        <input class="field" id="cbv" maxlength="30" placeholder="Voor (naam)"><button class="bh-btn" id="cbmaak">Bon maken</button></div></div>
      ${nieuw.length ? `<h3>Wacht op betaling (${nieuw.length})</h3><div class="bh-list">${nieuw.map(card).join('')}</div>` : ''}
      ${rest.length ? `<h3>Betaald (${rest.length})</h3><div class="bh-list">${rest.map(card).join('')}</div>` : ''}
      ${los.length ? `<h3>Zelf gemaakte bonnen (${los.length})</h3><div class="bh-list">${los.map(losCard).join('')}</div>` : ''}
      ${D.cadeau.length || los.length ? '' : '<p class="bh-empty">Nog geen cadeaubonnen besteld.</p>'}`;
  }
  async function maakBon(d) {
    for (let i = 0; i < 5; i++) {
      const code = Cadeau.nieuweCode(), ref = F.doc(Cloud.db, 'bonnen', code);
      if ((await F.getDoc(ref)).exists()) continue;
      await F.setDoc(ref, { maanden: +d.maanden, thema: d.thema || 'zomaar', voor: d.voor || '', van: d.van || 'Slimzy', tekst: d.tekst || '', bestelling: d.bestelling || '', verzilverd: false, made: F.serverTimestamp() });
      return code;
    }
    throw new Error('geen vrije code');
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
  /* ---------- betalingen die eraan komen ---------- */
  /* Er is (nog) geen betaaldienst gekoppeld: dit is een verwachting op basis van "betaald tot" (verlenging, elke maand)
     en het einde van de proefperiode (mogelijke eerste betaling). Opgezegde accounts betalen niet meer. */
  const PIJL = d => SVG(`<path d="${d}"/>`);
  const maandStart = k => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() + k); return d.getTime(); };
  const maandNaam = k => new Date(maandStart(k)).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });
  function plan(start, end) {
    const pr = prijs(), opz = new Set(D.opzeggingen.map(o => o.id)), out = [], stopt = [];
    const reeks = (a, from, kind) => { const d = new Date(from); let i = 0; while (d.getTime() < end) { if (d.getTime() >= start) out.push({ t: d.getTime(), a, kind, n: pr, first: i === 0 }); d.setMonth(d.getMonth() + 1); i++; } };
    D.acc.forEach(a => {
      if (a.state === 'beheer' || a.state === 'lifetime' || a.state === 'verlopen') return;
      if (opz.has(a.id)) { const t = a.state === 'betaald' ? a.paid : a.trial; if (t >= start && t < end) stopt.push({ t, a }); return; }
      if (a.state === 'betaald') reeks(a, a.paid, 'zeker');
      if (a.state === 'proef') reeks(a, a.trial, 'misschien');
    });
    out.sort((x, y) => x.t - y.t); stopt.sort((x, y) => x.t - y.t);
    return { out, stopt, pr };
  }
  function betalingen() {
    const now = Date.now(), A = D.acc.filter(a => a.state !== 'beheer'), opz = new Set(D.opzeggingen.map(o => o.id));
    const { out, stopt, pr } = plan(maandStart(mon), maandStart(mon + 1));
    const som = l => l.reduce((s, x) => s + x.n, 0), zeker = out.filter(x => x.kind === 'zeker'), misschien = out.filter(x => x.kind === 'misschien');
    const nBet = A.filter(a => a.state === 'betaald' && !opz.has(a.id)).length, nLife = A.filter(a => a.state === 'lifetime').length;
    const list = out.filter(x => soort === 'alle' || x.kind === soort), naam = maandNaam(mon);
    const rij = x => { const d = new Date(x.t), dd = Math.ceil((x.t - now) / DAY);
      return `<div class="bh-pay ${x.kind}" style="--c:${SC[x.a.state]}"><span class="bh-date"><b>${d.getDate()}</b><small>${d.toLocaleDateString('nl-NL', { month: 'short' }).replace('.', '')}</small></span>
        <div class="bh-who2"><b class="bh-mail">${esc(x.a.email || 'Nog geen gegevens')}</b><small>${x.kind === 'zeker' ? 'Verlenging abonnement' : x.first ? 'Eerste betaling als de proef doorgaat' : 'Maandbetaling na de proef'} · ${dd <= 0 ? 'vandaag' : dd === 1 ? 'morgen' : `over ${dd} dagen`}</small></div>
        <span class="bh-amt"><b>${euro(x.n)}</b><small>${x.kind === 'zeker' ? 'verwacht' : 'misschien'}</small></span></div>`; };
    const chip = (k, t, v, cur) => `<button data-${k}="${v}" class="${cur == v ? 'on' : ''}">${t}</button>`;
    return `<div class="bh-mpick"><button data-mon="${mon - 1}" ${mon <= 0 ? 'disabled' : ''} aria-label="Vorige maand">${PIJL('M15 5l-7 7 7 7')}</button>
        <label><small>Kies een maand</small><select id="bhmon">${Array.from({ length: 24 }, (_, k) => `<option value="${k}" ${k === mon ? 'selected' : ''}>${maandNaam(k)}</option>`).join('')}</select></label>
        <button data-mon="${mon + 1}" ${mon >= 23 ? 'disabled' : ''} aria-label="Volgende maand">${PIJL('M9 5l7 7-7 7')}</button></div>
      <div class="bh-tiles">
        ${tile('geldzak', euro(som(zeker)), `verwacht in ${naam.split(' ')[0]}`, `${zeker.length} ${zeker.length === 1 ? 'betaling' : 'betalingen'}`, SC.betaald)}
        ${tile('klok', euro(som(misschien)), 'mogelijk uit proef', `${misschien.length} ${misschien.length === 1 ? 'betaling' : 'betalingen'}`, SC.proef)}
        ${tile('kalender', euro(nBet * pr), 'per maand nu', `${nBet} betalend`, '#6c4cf5')}
        ${tile('trofee', euro(nBet * pr * 12), 'per jaar', 'als niemand opzegt', '#d1467a')}</div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Betalingen in ${naam}</h3><small>${list.length ? `${list.length} ${list.length === 1 ? 'betaling' : 'betalingen'}, samen ${euro(som(list))}` : 'Geen betalingen'}</small></div></div>
        <div class="bh-paybar"><div class="bh-seg2">${chip('soort', 'Alles', 'alle', soort)}${chip('soort', 'Verwacht', 'zeker', soort)}${chip('soort', 'Uit proef', 'misschien', soort)}</div></div>
        ${list.length ? list.map(rij).join('') : `<p class="bh-empty bh-empty-s">In ${naam} ${soort === 'alle' ? 'komen geen betalingen binnen' : 'zijn er geen betalingen van deze soort'}.</p>`}</div>
      ${stopt.length ? `<div class="bh-panel"><div class="bh-ph"><div><h3>Stopt in ${naam} (opgezegd)</h3><small>Hier komt geen betaling meer van</small></div></div>${stopt.map(x => `<div class="bh-pay stopt"><span class="bh-date"><b>${new Date(x.t).getDate()}</b><small>${new Date(x.t).toLocaleDateString('nl-NL', { month: 'short' }).replace('.', '')}</small></span><div class="bh-who2"><b class="bh-mail">${esc(x.a.email || 'Nog geen gegevens')}</b><small>Loopt af op ${dt(x.t)}</small></div><span class="bh-amt"><b>${euro(0)}</b><small>opgezegd</small></span></div>`).join('')}</div>` : ''}
      <p class="bh-note">${nLife ? `${nLife} lifetime-${nLife === 1 ? 'account betaalt' : 'accounts betalen'} niet meer en ${nLife === 1 ? 'staat' : 'staan'} hier dus niet tussen. ` : ''}Er is nog geen betaaldienst gekoppeld. Dit is een verwachting op basis van "betaald tot" en het einde van de proefperiode, met ${euro(pr)} per maand.</p>`;
  }
  /* ---------- facturen ---------- */
  /* Een factuur per betaalde maand, met btw. Facturen blijven bewaard (ook als een account wordt verwijderd): dat moet 7 jaar voor de belasting. */
  const B = () => CFG.bedrijf || {};
  const btwPct = () => { const v = parseFloat(String(B().btwPct ?? 21).replace(',', '.')); return isNaN(v) ? 21 : v; };
  const r2 = n => Math.round(n * 100) / 100;
  const bedragen = (incl, pct, ex0) => { const ex = ex0 != null ? r2(ex0) : r2(incl / (1 + pct / 100)); return { incl: r2(incl), ex, btw: r2(incl - ex) }; };
  function volgNr() {
    const y = new Date().getFullYear(), pre = `SLZ-${y}-`;
    const nrs = (D.facturen || []).map(f => String(f.nummer || f.id)).filter(n => n.startsWith(pre)).map(n => parseInt(n.slice(pre.length), 10) || 0);
    return pre + String(Math.max(0, ...nrs) + 1).padStart(4, '0');
  }
  async function maakFactuur(x, van, tot) {
    const nummer = volgNr(), f = { nummer, uid: x.id, email: x.email || '', datum: F.Timestamp.fromMillis(Date.now()), van: F.Timestamp.fromMillis(van), tot: F.Timestamp.fromMillis(tot - DAY),
      omschrijving: 'Slimzy abonnement, 1 maand', bedrag: prijs(), ex: CFG.prijsInclBtw === false ? prijsEx() : null, btwPct: btwPct(), status: 'betaald' };
    await F.setDoc(F.doc(Cloud.db, 'facturen', nummer), f);
    D.facturen.unshift({ id: nummer, ...f });
    return f;
  }
  const dlang = v => { const t = ms(v); return t ? new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'; };
  const gegevensOpen = () => ['naam', 'adres', 'kvk', 'btw', 'email', 'iban'].filter(k => !B()[k]);
  function factuurHTML(f, demo) {
    const b = B(), v = k => b[k] ? esc(b[k]) : '<span class="fa-leeg">[invullen]</span>', pct = f.btwPct ?? btwPct(), g = bedragen(f.bedrag, pct, f.ex);
    const e = n => '€ ' + n.toFixed(2).replace('.', ',');
    return `<article class="fa-doc">${demo ? '<span class="fa-demo">Voorbeeld</span>' : ''}
      <header class="fa-kop"><div class="fa-logo">${Art.owl('happy', 54)}<div><b>Slimzy</b><small>Leren met spelletjes</small></div></div>
        <div class="fa-van"><b>${v('naam')}</b><span>${v('adres')}</span><span>${v('email')}</span></div></header>
      <h1>Factuur</h1>
      <div class="fa-info"><div><small>Factuur aan</small><b>${esc(f.klant || f.email || 'Klant')}</b>${f.klant && f.email ? `<span>${esc(f.email)}</span>` : ''}</div>
        <dl><dt>Factuurnummer</dt><dd>${esc(f.nummer)}</dd><dt>Factuurdatum</dt><dd>${dlang(f.datum)}</dd><dt>Periode</dt><dd>${dlang(f.van)} t/m ${dlang(f.tot)}</dd></dl></div>
      <table class="fa-tab"><thead><tr><th>Omschrijving</th><th>Aantal</th><th>Prijs excl. btw</th><th>Btw</th><th>Totaal</th></tr></thead>
        <tbody><tr><td>${esc(f.omschrijving || 'Slimzy abonnement, 1 maand')}<small>${dlang(f.van)} t/m ${dlang(f.tot)}</small></td><td>1</td><td>${e(g.ex)}</td><td>${String(pct).replace('.', ',')}%</td><td>${e(g.ex)}</td></tr></tbody></table>
      <div class="fa-som"><div><span>Subtotaal excl. btw</span><b>${e(g.ex)}</b></div><div><span>Btw ${String(pct).replace('.', ',')}%</span><b>${e(g.btw)}</b></div><div class="fa-tot"><span>Totaal</span><b>${e(g.incl)}</b></div></div>
      <p class="fa-paid">${f.status === 'betaald' ? `Dit bedrag is betaald${b.betaal ? ` via ${esc(b.betaal)}` : ''}. Je hoeft niets meer te doen.` : `Graag binnen 14 dagen betalen op ${v('iban')} onder vermelding van ${esc(f.nummer)}.`}</p>
      <footer class="fa-voet"><span>KvK ${v('kvk')}</span><span>Btw-nr. ${v('btw')}</span><span>IBAN ${v('iban')}</span></footer></article>`;
  }
  function toonFactuur(f, demo) {
    const ov = h(`<div class="fa-ov"><div class="fa-bar"><b>${esc(f.nummer)}</b><span class="bh-sp"></span><button class="fa-pdf">${DL}<span>Opslaan als PDF</span></button><button class="fa-x">Sluiten</button></div>${factuurHTML(f, demo)}</div>`);
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.body.classList.remove('fa-printing'); };
    $('.fa-x', ov).onclick = close;
    $('.fa-pdf', ov).onclick = () => { document.body.classList.add('fa-printing'); const t = document.title; document.title = `Factuur ${f.nummer}`; window.print(); setTimeout(() => { document.title = t; document.body.classList.remove('fa-printing'); }, 800); };
  }
  function demoFactuur() {
    const van = Date.now(), d = new Date(van); d.setMonth(d.getMonth() + 1);
    return { nummer: `SLZ-${new Date().getFullYear()}-0001`, klant: 'Familie de Vries', email: 'familie.devries@voorbeeld.nl', datum: van, van, tot: d.getTime() - DAY, omschrijving: 'Slimzy abonnement, 1 maand', bedrag: prijs(), ex: CFG.prijsInclBtw === false ? prijsEx() : null, btwPct: btwPct(), status: 'betaald' };
  }
  function facturen() {
    const y = new Date().getFullYear(), dit = D.facturen.filter(f => new Date(ms(f.datum)).getFullYear() === y);
    const tot = dit.reduce((s, f) => s + (f.bedrag || 0), 0), btw = dit.reduce((s, f) => s + bedragen(f.bedrag || 0, f.btwPct ?? btwPct(), f.ex).btw, 0), open = gegevensOpen();
    const NM = { naam: 'bedrijfsnaam', adres: 'adres', kvk: 'KvK-nummer', btw: 'btw-nummer', email: 'e-mailadres', iban: 'IBAN' };
    return `<div class="bh-panel fa-intro"><div><h3>Zo werken facturen</h3><p>Klik je bij een account op <b>Betaald +1 mnd</b>, dan maakt Slimzy meteen een factuur met btw en een eigen nummer. Je kunt elke factuur openen en als PDF bewaren of mailen.</p></div>
        <button class="bh-btn fa-demob" id="fademo">Demo-factuur bekijken</button></div>
      ${open.length ? `<p class="bh-warn">Nog niet ingevuld op de factuur: ${open.map(k => NM[k]).join(', ')}. Stuur ze naar mij, dan zet ik ze erin. Tot die tijd staat er [invullen].</p>` : ''}
      <div class="bh-tiles">
        ${tile('toets', dit.length, `${dit.length === 1 ? 'factuur' : 'facturen'} in ${y}`, '', '#6c4cf5')}
        ${tile('geldzak', euro(tot), `omzet ${y}`, 'inclusief btw', SC.betaald)}
        ${tile('kalender', euro(btw), `btw ${y}`, 'af te dragen', '#d1467a')}
        ${tile('trofee', euro(tot - btw), `omzet excl. btw`, '', SC.lifetime)}</div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Alle facturen</h3><small>${D.facturen.length ? `${D.facturen.length} ${D.facturen.length === 1 ? 'factuur' : 'facturen'}` : 'Nog geen facturen'}</small></div></div>
        ${D.facturen.length ? `<div class="fa-list">${D.facturen.map(f => `<button class="fa-row" data-fa="${esc(f.id)}"><span class="fa-nr">${esc(f.nummer || f.id)}</span><span class="fa-wie"><b>${esc(f.email || 'Onbekend')}</b><small>${dt(f.datum)} · ${esc(f.omschrijving || '')}</small></span><b class="fa-bed">${euro(f.bedrag || 0)}</b><span class="fa-open">Bekijken</span></button>`).join('')}</div>`
          : '<p class="bh-empty bh-empty-s">Nog geen facturen. Ze komen hier vanzelf zodra je een betaling op Betaald +1 mnd zet.</p>'}</div>
      <p class="bh-note">Facturen blijven bewaard, ook als je een account verwijdert. Dat moet: de Belastingdienst wil ze 7 jaar kunnen zien. Btw-tarief: ${String(btwPct()).replace('.', ',')}%.</p>`;
  }
  /* ---------- pushberichten ---------- */
  /* Aanzetten per apparaat: de browser maakt een push-abonnement, dat komt in Firestore (push/<id>).
     De serverfunctie (functions/index.js) stuurt een bericht bij een nieuwe betaling, account, melding, opzegging of review.
     Op de iPhone werkt het alleen in de geïnstalleerde beheer-app (beginscherm), vanaf iOS 16.4. */
  const PS = [['betaling', 'Betalingen', 'Een betaling of factuur'], ['account', 'Nieuwe accounts', 'Iemand maakt een account aan'], ['melding', 'Meldingen', 'Een kind meldt iets in het Speelhuis'], ['opzegging', 'Opzeggingen', 'Iemand zegt het abonnement op'], ['review', 'Reviews', 'Er staat een review klaar om te keuren']];
  const PK = 'slimzy-push';
  const pPref = () => { try { return Object.assign({ betaling: true, account: true, melding: true, opzegging: true, review: true }, JSON.parse(localStorage.getItem(PK) || '{}').soorten || {}); } catch (e) { return {}; } };
  const pState = () => { try { return JSON.parse(localStorage.getItem(PK) || '{}'); } catch (e) { return {}; } };
  const pSave = x => { try { localStorage.setItem(PK, JSON.stringify(Object.assign(pState(), x))); } catch (e) { } };
  const kanPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const b64 = s2 => { const p2 = '='.repeat((4 - s2.length % 4) % 4), raw = atob((s2 + p2).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  async function swReg() { const r = await navigator.serviceWorker.getRegistration(); return r || navigator.serviceWorker.register('sw.js'); }
  /* de serverfunctie aanroepen (Firebase "callable") */
  async function roep(naam, data) {
    const pid = (CFG.firebase || {}).projectId, tok = await Cloud.user.getIdToken();
    const r = await fetch(`https://europe-west1-${pid}.cloudfunctions.net/${naam}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ data: data || {} }) });
    if (!r.ok) throw new Error('server ' + r.status);
    return (await r.json()).result;
  }
  /* een bericht op dit apparaat laten zien (voor de test en de demo) */
  async function lokaal(soort, title, body) {
    if (!kanPush() || Notification.permission !== 'granted') return false;
    if (soort && pPref()[soort] === false) return false;
    const reg = await swReg();
    /* de titel zegt wat er gebeurd is; de iPhone zet zelf "from Slimzy (Beheer)" eronder */
    await reg.showNotification(title, { body, icon: 'icons/beheer-192.png', badge: 'icons/beheer-192.png', tag: 'slimzy-' + (soort || 'test') + '-' + Date.now(), data: { tab: { betaling: 'betalingen', account: 'accounts', melding: 'meldingen', opzegging: 'opzeggingen', review: 'reviews' }[soort] || 'overzicht' } });
    return true;
  }
  async function pushAan(m) {
    const err = t => { pSave({ fout: t }); view(m); };
    if (!kanPush()) return err('Dit apparaat of deze browser kan geen pushberichten ontvangen.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return err('Je hebt geen toestemming gegeven. Zet meldingen aan bij de instellingen van je telefoon voor Slimzy Beheer.');
    pSave({ fout: '', toestemming: true });
    let key;
    try { key = (await roep('pushSleutel')).key; } catch (e) { pSave({ server: false }); toast('Toestemming gegeven. Berichten van de server komen zodra de serverfunctie is geïnstalleerd.', 4500); return view(m); }
    try {
      const reg = await swReg(); await navigator.serviceWorker.ready;
      /* een oude inschrijving met een andere sleutel (bijv. van een eerdere poging) eerst opruimen */
      const want = b64(key), same = sub => { try { const k = new Uint8Array(sub.options.applicationServerKey || []); return k.length === want.length && k.every((x, i) => x === want[i]); } catch (e) { return false; } };
      let sub = await reg.pushManager.getSubscription();
      if (sub && !same(sub)) { await sub.unsubscribe(); sub = null; }
      if (!sub) {
        try { sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want }); }
        catch (e) { const old = await reg.pushManager.getSubscription(); if (!old) throw e; await old.unsubscribe(); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want }); }
      }
      const j = sub.toJSON(), id = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(j.endpoint)))).slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
      await F.setDoc(F.doc(Cloud.db, 'push', id), { sub: j, uid: Cloud.user.uid, apparaat: isIOS() ? 'iPhone of iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer', soorten: pPref(), when: F.serverTimestamp() });
      pSave({ id, server: true, aan: true, fout: '' }); toast('Pushberichten staan aan op dit apparaat'); view(m);
    } catch (e) { console.warn(e); err('Aanzetten lukte niet: ' + ((e && e.message) || e)); }
  }
  async function pushUit(m) {
    try { const reg = await swReg(), sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { }
    const st = pState(); if (st.id) { try { await F.deleteDoc(F.doc(Cloud.db, 'push', st.id)); } catch (e) { } }
    pSave({ aan: false, id: '', server: null, fout: '' }); toast('Pushberichten staan uit op dit apparaat'); view(m);
  }
  function pushTab() {
    const st = pState(), pref = pPref(), perm = kanPush() ? Notification.permission : 'nee', ios = isIOS(), los = ios && !standalone();
    const status = !kanPush() ? (los ? ['open', 'Installeer eerst de app'] : ['verlopen', 'Niet mogelijk op dit apparaat']) : perm === 'denied' ? ['open', 'Geblokkeerd'] : st.aan ? ['betaald', 'Aan op dit apparaat'] : perm === 'granted' ? ['proef', 'Toestemming gegeven'] : ['verlopen', 'Uit'];
    return `<div class="bh-panel"><div class="bh-ph"><div><h3>Pushberichten op dit apparaat</h3><small>${ios ? 'iPhone of iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer'}</small></div><span class="bh-badge ${status[0]}">${status[1]}</span></div>
        ${los ? `<div class="ps-ios"><b>Op de iPhone eerst de beheer-app installeren</b><ol><li>Open deze pagina in Safari.</li><li>Tik op de deelknop en kies <b>Zet op beginscherm</b>.</li><li>Open <b>Slimzy Beheer</b> vanaf je beginscherm en kom terug naar deze tab.</li></ol>${onBeheerPage() ? '' : '<button class="bh-btn" id="psinst">Naar de beheer-app</button>'}</div>` : ''}
        ${st.fout ? `<p class="bh-warn">${esc(st.fout)}</p>` : ''}
        ${perm === 'denied' ? '<p class="bh-warn">Meldingen zijn geblokkeerd. Zet ze aan bij de instellingen van je telefoon (Meldingen, Slimzy Beheer) en kom dan terug.</p>' : ''}
        <div class="ps-knop">${kanPush() && perm !== 'denied' ? (st.aan ? '<button class="bh-btn" id="psuit">Uitzetten</button>' : '<button class="bh-btn fa-demob" id="psaan">Pushberichten aanzetten</button>') : ''}
          ${kanPush() && perm === 'granted' ? '<button class="bh-btn" id="pstest">Testbericht</button>' : ''}${st.aan ? '<button class="bh-btn" id="psserver">Test via de server</button>' : ''}</div>
        ${perm === 'granted' && !st.aan ? `<p class="bh-note">${st.server === false ? 'Toestemming staat aan, maar de serverfunctie was de vorige keer nog niet bereikbaar. Heb je hem net geïnstalleerd? Tik dan nog een keer op Pushberichten aanzetten.' : 'Tik op Pushberichten aanzetten om ook berichten van de server te krijgen.'}</p>` : ''}</div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Waarvan wil je een bericht?</h3><small>Geldt voor dit apparaat</small></div></div>
        <div class="ps-list">${PS.map(([k, t, u]) => `<label class="ps-row"><span><b>${t}</b><small>${u}</small></span><input type="checkbox" class="ps-sw" data-ps="${k}" ${pref[k] !== false ? 'checked' : ''}></label>`).join('')}</div></div>
      <div class="bh-panel mo-stat"><div class="bh-ph"><div><h3>Berichten van de server</h3><small>Nodig voor berichten als de app dicht is</small></div><span class="bh-badge ${st.server ? 'betaald' : 'proef'}">${st.server ? 'Werkt' : 'Nog te installeren'}</span></div>
        <p class="bh-note" style="margin-top:0">De serverfunctie stuurt het bericht zodra er iets binnenkomt, ook als de app dicht is. Die staat klaar in de map functions en installeer je samen met de rest (zie functions/LEESMIJ.md). Firebase moet daarvoor op het Blaze-abonnement.</p></div>`;
  }
  function bindPush(m) {
    const on = (id, f) => { const b = $(id, m); if (b) b.onclick = f; };
    on('#psaan', () => pushAan(m)); on('#psuit', () => pushUit(m)); on('#psinst', () => installBeheer());
    on('#pstest', async () => { if (await lokaal('', 'Testbericht', 'Zo ziet een pushbericht eruit. Tik erop om het beheer te openen.')) toast('Testbericht verstuurd'); else toast('Geen toestemming voor meldingen', 3000); });
    on('#psserver', async () => { try { await roep('pushSleutel', { test: true }); toast('De server stuurt een testbericht'); } catch (e) { pSave({ server: false }); toast('De serverfunctie is nog niet geïnstalleerd', 3500); view(m); } });
    $$('[data-ps]', m).forEach(c => c.onchange = async () => {
      const pref = pPref(); pref[c.dataset.ps] = c.checked; pSave({ soorten: pref });
      const st = pState(); if (st.id) { try { await F.setDoc(F.doc(Cloud.db, 'push', st.id), { soorten: pref }, { merge: true }); } catch (e) { } }
    });
  }
  /* ---------- Mollie (demo) ---------- */
  /* Een proefversie van de Mollie-koppeling. Alles blijft op dit apparaat (localStorage): er gaat geen geld over
     en er verandert niets aan echte accounts. Zodra de serverfunctie draait, komen hier de echte betalingen. */
  const MK = 'slimzy-mollie-demo';
  const md = () => { try { const x = JSON.parse(localStorage.getItem(MK)); return x && x.pay ? x : { pay: [], subs: [], n: 0 }; } catch (e) { return { pay: [], subs: [], n: 0 }; } };
  const mdSave = x => { try { localStorage.setItem(MK, JSON.stringify(x)); } catch (e) { } };
  const rid = p => p + '_' + Math.random().toString(36).slice(2, 12);
  const MST = { paid: 'Betaald', failed: 'Mislukt', canceled: 'Geannuleerd', expired: 'Verlopen', refunded: 'Terugbetaald' };
  const MCL = { paid: 'betaald', failed: 'open', canceled: 'verlopen', expired: 'verlopen', refunded: 'lifetime' };
  const METH = { ideal: 'iDEAL', creditcard: 'Creditcard', bancontact: 'Bancontact', directdebit: 'SEPA-incasso' };
  const plusMaand = t => { const d = new Date(t); d.setMonth(d.getMonth() + 1); return d.getTime(); };
  /* een venster met keuzes; geeft de gekozen waarde terug (of null) */
  function kies(inner, knoppen, cls) {
    return new Promise(res => {
      const ov = h(`<div class="mo-ov"><div class="mo-card ${cls || ''}">${inner}<div class="mo-keuze">${knoppen.map(([v, t, c]) => `<button data-v="${esc(v)}" class="${c || ''}">${t}</button>`).join('')}</div><button class="mo-annul">Annuleren</button></div></div>`);
      document.body.appendChild(ov);
      const klaar = v => { ov.remove(); res(v); };
      $$('[data-v]', ov).forEach(b => b.onclick = () => klaar(b.dataset.v === '' ? null : b.dataset.v));
      $('.mo-annul', ov).onclick = () => klaar(null);
      ov.onclick = e => { if (e.target === ov) klaar(null); };
    });
  }
  function mdBetaling(x, sub, seq, method, status) {
    const now = Date.now(), p = { id: rid('tr'), acc: sub.acc, email: sub.email, amount: prijs(), method, seq, status, when: now, sub: sub.id };
    if (status === 'paid') { x.n++; p.inv = `DEMO-${String(x.n).padStart(4, '0')}`; p.van = Math.max(now, sub.paidTo || 0); p.tot = plusMaand(p.van); sub.paidTo = p.tot; sub.next = p.tot; }
    x.pay.unshift(p);
    return p;
  }
  async function demoBetaling(m) {
    const A = D.acc.filter(a => a.state !== 'beheer');
    const acc = await kies(`<h3>Nieuwe demo-betaling</h3><p class="mo-p">Kies voor wie. Zo begint een ouder straks een abonnement met de knop <b>Abonneren</b>.</p>`,
      (A.length ? A.slice(0, 8).map(a => [a.id, `<span class="mo-av">${initial(a)}</span><span>${esc(a.email || 'Nog geen gegevens')}<small>${SN[a.state]}</small></span>`, 'mo-acc']) : [['demo', '<span class="mo-av">D</span><span>familie.devries@voorbeeld.nl<small>Voorbeeld</small></span>', 'mo-acc']]));
    if (!acc) return;
    const a = D.acc.find(z => z.id === acc) || { id: 'demo', email: 'familie.devries@voorbeeld.nl' };
    const bedrag = euro(prijs());
    const method = await kies(`<span class="mo-tag">Demo van de betaalpagina</span><div class="mo-co"><small>Betalen aan</small><b>Slimzy</b><span class="mo-bedrag">${bedrag}</span><small>Slimzy abonnement, eerste maand</small></div>`,
      [['ideal', 'iDEAL', 'mo-m'], ['creditcard', 'Creditcard', 'mo-m'], ['bancontact', 'Bancontact', 'mo-m']], 'mo-checkout');
    if (!method) return;
    const status = await kies(`<span class="mo-tag">Testmodus</span><h3>Wat gebeurt er met de betaling?</h3><p class="mo-p">In de testmodus van Mollie kies je zelf de uitkomst. Zo kun je alles uitproberen.</p>`,
      [['paid', 'Betaald', 'mo-ok'], ['failed', 'Mislukt', 'mo-nee'], ['canceled', 'Geannuleerd door de ouder', ''], ['expired', 'Verlopen (niet afgemaakt)', '']]);
    if (!status) return;
    const x = md(); let sub = x.subs.find(z => z.acc === a.id && z.status === 'active');
    const nieuw = !sub; if (!sub) sub = { id: rid('sub'), acc: a.id, email: a.email || '', status: 'pending', since: Date.now() };
    const p = mdBetaling(x, sub, 'first', method, status);
    if (status === 'paid') { sub.status = 'active'; sub.mandaat = METH[method]; if (nieuw) x.subs.unshift(sub); }
    mdSave(x);
    if (status === 'paid') lokaal('betaling', `Betaling ontvangen: ${euro(p.amount)}`, `${a.email || 'Een ouder'} heeft betaald met ${METH[method]} (demo).`).catch(() => { });
    await kies(status === 'paid'
      ? `<span class="mo-tag">Dit ziet de ouder</span><div class="mo-klaar ok">${Art.owl('happy', 80)}<h3>Betaling gelukt!</h3><p>Bedankt! Je abonnement loopt nu tot ${dt(p.tot)}. Daarna wordt het elke maand automatisch afgeschreven.</p></div>`
      : `<span class="mo-tag">Dit ziet de ouder</span><div class="mo-klaar">${Art.owl('sad', 80)}<h3>Betaling ${status === 'failed' ? 'mislukt' : status === 'canceled' ? 'geannuleerd' : 'verlopen'}</h3><p>Er is niets afgeschreven. Je kunt het opnieuw proberen.</p></div>`,
      [['ok', 'Klaar', 'mo-ok']], 'mo-end');
    view(m);
  }
  function mollie() {
    const x = md(), now = Date.now(), paid = x.pay.filter(p => p.status === 'paid'), act = x.subs.filter(z => z.status === 'active');
    const som = paid.reduce((t, p) => t + p.amount, 0), mis = x.pay.filter(p => p.status === 'failed').length, terug = x.pay.filter(p => p.status === 'refunded');
    const steps = [['Mollie-account aanmaken', 'Met KvK, bankrekening en een goedgekeurde website'], ['Firebase op het Blaze-abonnement', 'Nodig voor de serverfunctie'], ['Geheime sleutel instellen', 'Eerst de testsleutel, later de live-sleutel'], ['Serverfunctie installeren', 'Eén keer vanaf een computer, ongeveer 10 minuten']];
    return `<div class="bh-panel mo-stat"><div class="bh-ph"><div><h3>Koppeling met Mollie</h3><small>Nog niet gekoppeld. Probeer hieronder alvast hoe het werkt.</small></div><span class="bh-badge proef">Demo-modus</span></div>
        <ol class="mo-steps">${steps.map(([t, u], k) => `<li><i>${k + 1}</i><span><b>${t}</b><small>${u}</small></span><em>Nog te doen</em></li>`).join('')}</ol></div>
      <div class="bh-tiles">
        ${tile('geldzak', euro(som), 'ontvangen (demo)', `${paid.length} ${paid.length === 1 ? 'betaling' : 'betalingen'}`, SC.betaald)}
        ${tile('kalender', act.length, act.length === 1 ? 'actief abonnement' : 'actieve abonnementen', act.length ? `${euro(act.length * prijs())} per maand` : '', '#6c4cf5')}
        ${tile('klok', mis, mis === 1 ? 'mislukte betaling' : 'mislukte betalingen', '', '#d1467a')}
        ${tile('herhaal', euro(terug.reduce((t, p) => t + p.amount, 0)), 'terugbetaald', `${terug.length}x`, SC.lifetime)}</div>
      <div class="bh-panel mo-act"><div><h3>Uitproberen</h3><p>Doe een betaling zoals een ouder dat straks doet: kies een betaalmethode en de uitkomst. Lukt de betaling, dan start er een maandelijkse incasso.</p></div>
        <div class="mo-knop"><button class="bh-btn fa-demob" id="monew">Nieuwe demo-betaling</button>${x.pay.length || x.subs.length ? '<button class="bh-btn" id="mowis">Demo leegmaken</button>' : ''}</div></div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Abonnementen</h3><small>${act.length ? `${act.length} actief` : 'Nog geen'}</small></div></div>
        ${x.subs.length ? x.subs.map(z => `<div class="mo-row" data-sub="${esc(z.id)}"><span class="fa-nr">${esc(z.id.slice(0, 12))}</span><span class="fa-wie"><b>${esc(z.email || 'Onbekend')}</b><small>${z.status === 'active' ? `Volgende incasso ${dt(z.next)} · via ${esc(z.mandaat || 'incasso')}` : `Gestopt ${dt(z.stopped)}`}</small></span>
          <span class="bh-badge ${z.status === 'active' ? 'betaald' : 'verlopen'}">${z.status === 'active' ? 'Actief' : 'Gestopt'}</span>
          ${z.status === 'active' ? '<span class="mo-acts"><button data-mo="incasso">Incasso nu</button><button data-mo="stop" class="warn">Stoppen</button></span>' : ''}</div>`).join('')
          : '<p class="bh-empty bh-empty-s">Nog geen abonnementen. Doe een demo-betaling die lukt.</p>'}</div>
      <div class="bh-panel"><div class="bh-ph"><div><h3>Betalingen</h3><small>${x.pay.length ? `${x.pay.length} in totaal` : 'Nog geen'}</small></div></div>
        ${x.pay.length ? x.pay.map(pp => `<div class="mo-row" data-pay="${esc(pp.id)}"><span class="fa-nr">${esc(pp.id.slice(0, 12))}</span><span class="fa-wie"><b>${esc(pp.email || 'Onbekend')}</b><small>${dt(pp.when, 1)} · ${METH[pp.method] || pp.method} · ${pp.seq === 'first' ? 'eerste betaling' : 'maandelijkse incasso'}</small></span>
          <span class="mo-bd"><b>${euro(pp.amount)}</b><span class="bh-badge ${MCL[pp.status]}">${MST[pp.status]}</span></span>
          ${pp.status === 'paid' ? '<span class="mo-acts"><button data-mo="factuur">Factuur</button><button data-mo="refund" class="warn">Terugbetalen</button></span>' : pp.status === 'refunded' ? '<span class="mo-acts"><button data-mo="factuur">Factuur</button></span>' : ''}</div>`).join('')
          : '<p class="bh-empty bh-empty-s">Nog geen betalingen.</p>'}</div>
      <p class="bh-note">Dit is een demo: er gaat geen geld over en echte accounts veranderen niet. De gegevens staan alleen op dit apparaat. Straks doet de serverfunctie dit vanzelf: bij een gelukte betaling schuift "Betaald tot" op, komt er een factuur en loopt de incasso elke maand door.</p>`;
  }
  function bindMollie(m) {
    const nw = $('#monew', m); if (nw) nw.onclick = () => demoBetaling(m);
    const wis = $('#mowis', m); if (wis) wis.onclick = async () => { if (await ask('Alle demo-betalingen en abonnementen wissen?', 'Wissen', 'Annuleren')) { localStorage.removeItem(MK); view(m); } };
    $$('[data-mo]', m).forEach(b => b.onclick = async () => {
      const x = md(), rij = b.closest('.mo-row'), a = b.dataset.mo;
      if (rij.dataset.sub) {
        const z = x.subs.find(q => q.id === rij.dataset.sub); if (!z) return;
        if (a === 'stop') { if (!await ask(`Abonnement van ${esc(z.email)} stoppen? Er wordt daarna niets meer afgeschreven.`, 'Stoppen', 'Annuleren')) return; z.status = 'canceled'; z.stopped = Date.now(); }
        if (a === 'incasso') {
          const st = await kies(`<span class="mo-tag">Testmodus</span><h3>Maandelijkse incasso</h3><p class="mo-p">${euro(prijs())} van ${esc(z.email)}. Wat gebeurt er?</p>`, [['paid', 'Gelukt', 'mo-ok'], ['failed', 'Mislukt (te weinig saldo)', 'mo-nee']]);
          if (!st) return; mdBetaling(x, z, 'recurring', 'directdebit', st); lokaal('betaling', st === 'paid' ? `Incasso gelukt: ${euro(prijs())}` : 'Incasso mislukt', `${z.email} (demo)`).catch(() => { }); toast(st === 'paid' ? 'Incasso gelukt' : 'Incasso mislukt: de ouder krijgt een mail om opnieuw te betalen', 3500);
        }
      } else {
        const pp = x.pay.find(q => q.id === rij.dataset.pay); if (!pp) return;
        if (a === 'factuur') return toonFactuur({ nummer: pp.inv, email: pp.email, datum: pp.when, van: pp.van, tot: pp.tot - DAY, omschrijving: 'Slimzy abonnement, 1 maand', bedrag: pp.amount, ex: CFG.prijsInclBtw === false ? prijsEx() : null, btwPct: btwPct(), status: 'betaald' }, true);
        if (a === 'refund') { if (!await ask(`${euro(pp.amount)} terugbetalen aan ${esc(pp.email)}?`, 'Terugbetalen', 'Annuleren')) return; pp.status = 'refunded'; pp.refundedAt = Date.now(); toast('Terugbetaald'); }
      }
      mdSave(x); view(m);
    });
  }
  /* ---------- beheerders ---------- */
  const mailOf = id => { const a = D.acc.find(z => z.id === id); return (a && a.email) || (Cloud.user && Cloud.user.uid === id ? Cloud.user.email : '') || ''; };
  function team() {
    const own = (CFG.beheer || []).map(id => ({ id, email: mailOf(id), owner: true }));
    const extra = D.admins.map(x => ({ ...x, email: x.email || mailOf(x.id) })).sort((x, y) => ms(x.when) - ms(y.when));
    const chips = R => R.length === ALLE.length ? '<span class="bh-rchip all">Alle rechten</span>' : R.length ? R.map(k => `<span class="bh-rchip">${esc(RECHTEN.find(r => r[0] === k)[1])}</span>`).join('') : '<span class="bh-rchip none">Geen rechten: alleen kijken zonder omzet</span>';
    const row = x => {
      const rol = x.owner ? null : rolOf(x.rol || 'alles'), R = x.owner ? ALLE : rechtenVan(x);
      return `<div class="bh-card bh-adm" data-adm="${esc(x.id)}"><div class="bh-row"><span class="bh-av" style="--c:${x.owner ? '#c97200' : rol[4]}">${Ico.mini(x.owner ? 'slot' : 'schild')}</span>
        <div class="bh-who2"><b class="bh-mail">${esc(x.email || x.id)}</b><small>${x.owner ? 'Kan alles en beheert de beheerders' : `Sinds ${dt(x.when)}${x.door ? ` · toegevoegd door ${esc(x.door)}` : ''}${x.gewijzigd ? ` · rol gewijzigd ${dt(x.gewijzigd)}` : ''}`}</small></div>
        ${Cloud.user && Cloud.user.uid === x.id ? '<span class="bh-badge beheer">Jij</span>' : ''}<span class="bh-rol" style="--c:${x.owner ? '#c97200' : rol[4]}">${x.owner ? 'Eigenaar' : esc(rol[1])}</span></div>
        <div class="bh-rchips">${chips(R)}</div>
        ${!x.owner && isOwner() ? `<div class="bh-acts"><button data-a="admrol">Rol wijzigen</button><button data-a="admweg" class="warn">Beheerrechten intrekken</button></div>` : ''}</div>`;
    };
    const ik = !isOwner() && extraAdmin.data ? `<div class="bh-panel bh-ikrol"><div class="bh-ph"><div><h3>Jouw rol: ${esc(mijnRol()[1])}</h3><small>${esc(rolOf(extraAdmin.data.rol || 'alles')[2])}</small></div></div>
        <ul class="bh-rlist">${RECHTEN.map(([k, t, u, ic]) => `<li class="${can(k) ? 'ja' : 'nee'}"><i>${Ico.mini(can(k) ? 'vink' : 'slot')}</i><span><b>${t}</b><small>${u}</small></span></li>`).join('')}</ul></div>` : '';
    return `${!D.adminsOk ? '<p class="bh-warn">De lijst met beheerders kon niet worden geladen. Publiceer de nieuwste regels uit firestore.rules.</p>' : ''}${ik}
      ${isOwner() ? `<div class="bh-panel bh-addadm"><div class="bh-ph"><div><h3>Beheerder toevoegen</h3><small>Diegene maakt eerst zelf een gewoon account in Slimzy. Daarna geef je dat account hier beheerrechten en kies je een rol.</small></div></div>
        <form id="admf" class="bh-admf"><input class="field" id="adme" type="email" autocomplete="off" placeholder="E-mailadres van het account" required>
        ${rolKiezer('support', null)}
        <button class="btn primary" id="admok">Beheerrechten geven</button></form>
        <p class="bh-note">Alleen jij als eigenaar kunt beheerders toevoegen, hun rol wijzigen of ze verwijderen. Alles wat een beheerder doet, komt in het logboek.</p></div>`
      : '<p class="bh-note">Alleen de eigenaar kan beheerders toevoegen, hun rol wijzigen of ze verwijderen.</p>'}
      <h3>Eigenaar</h3><div class="bh-list">${own.map(row).join('')}</div>
      <h3>Beheerders (${extra.length})</h3><div class="bh-list">${extra.map(row).join('') || '<p class="bh-empty">Nog geen extra beheerders.</p>'}</div>
      <h3>Wat mag elke rol?</h3>${matrix()}`;
  }
  /* overzicht: rechten tegen rollen */
  function matrix() {
    const R = ROLLEN.filter(r => r[3]);
    return `<div class="bh-panel bh-mx"><table><thead><tr><th>Recht</th>${R.map(r => `<th><span class="bh-rol" style="--c:${r[4]}">${r[1]}</span></th>`).join('')}</tr></thead>
      <tbody>${RECHTEN.map(([k, t, u]) => `<tr><td><b>${t}</b><small>${u}</small></td>${R.map(r => { const ja = r[3].includes('alles') || r[3].includes(k); return `<td class="${ja ? 'ja' : 'nee'}" aria-label="${ja ? 'ja' : 'nee'}">${ja ? Ico.mini('vink') : '<i class="bh-mxn"></i>'}</td>`; }).join('')}</tr>`).join('')}
      <tr><td><b>Beheerders</b><small>Beheerders toevoegen, rol wijzigen en verwijderen</small></td>${R.map(() => '<td class="nee" aria-label="nee"><i class="bh-mxn"></i></td>').join('')}</tr></tbody></table>
      <p class="bh-note">Iedere beheerder kan alles bekijken (behalve omzet en facturen zonder het recht Geld zien), het logboek lezen en pushberichten aanzetten. De eigenaar mag altijd alles.</p></div>`;
  }
  /* rol kiezen: rollen als kaarten, en bij Zelf kiezen de losse rechten */
  function rolKiezer(rol, rechten) {
    const R = rechten || (rolOf(rol)[3] || []), all = R.includes('alles');
    return `<div class="bh-rk" data-rk><div class="bh-rkk" role="radiogroup" aria-label="Rol">${ROLLEN.map(([k, t, u, , c]) => `<label class="bh-rko ${k === rol ? 'on' : ''}" style="--c:${c}"><input type="radio" name="rkrol" value="${k}" ${k === rol ? 'checked' : ''}><b>${t}</b><small>${u}</small></label>`).join('')}</div>
      <div class="bh-rkr">${RECHTEN.map(([k, t, u, ic]) => `<label class="bh-rkc"><input type="checkbox" value="${k}" ${all || R.includes(k) ? 'checked' : ''}><i>${Ico.mini(ic)}</i><span><b>${t}</b><small>${u}</small></span></label>`).join('')}</div></div>`;
  }
  /* de kiezer laten werken: een rol vult de vinkjes, een vinkje zetten maakt er Zelf kiezen van */
  function bindRk(root) {
    $$('[data-rk]', root).forEach(rk => {
      const radios = $$('input[name="rkrol"]', rk), boxes = $$('.bh-rkr input', rk);
      const mark = () => radios.forEach(r => r.closest('label').classList.toggle('on', r.checked));
      radios.forEach(r => r.onchange = () => {
        const def = rolOf(r.value)[3];
        if (def) boxes.forEach(b => b.checked = def.includes('alles') || def.includes(b.value));
        mark();
      });
      boxes.forEach(b => b.onchange = () => {
        if (b.value === 'betaling' && b.checked) { const g = boxes.find(x => x.value === 'geld'); if (g) g.checked = true; }
        if (b.value === 'geld' && !b.checked) { const p = boxes.find(x => x.value === 'betaling'); if (p) p.checked = false; }
        const R = boxes.filter(x => x.checked).map(x => x.value);
        const hit = ROLLEN.find(([, , , d]) => d && (d.includes('alles') ? R.length === ALLE.length : d.length === R.length && d.every(k => R.includes(k))));
        radios.forEach(x => x.checked = x.value === (hit ? hit[0] : 'eigen'));
        mark();
      });
    });
  }
  /* gekozen rol en rechten uit een kiezer lezen */
  function readRk(root) {
    const rk = $('[data-rk]', root), rol = ($('input[name="rkrol"]:checked', rk) || {}).value || 'eigen';
    const R = $$('.bh-rkr input', rk).filter(x => x.checked).map(x => x.value);
    if (R.includes('betaling') && !R.includes('geld')) R.push('geld');
    return rol === 'alles' || R.length === ALLE.length ? { rol: 'alles', rechten: ['alles'] } : { rol, rechten: R };
  }
  const rolTekst = (rol, rechten) => rol === 'eigen' ? `Zelf gekozen (${rechten.length ? rechten.map(k => RECHTEN.find(r => r[0] === k)[1]).join(', ') : 'geen rechten'})` : rolOf(rol)[1];
  function rolDialog(x) {
    return new Promise(res => {
      const ov = h(`<div class="code-ov lg-ov"><div class="panel pop-in lg-sheet bh-rdlg"><h2>Rol van ${esc(x.email || x.id)}</h2><p class="muted">Kies een rol, of zet zelf de vinkjes. De nieuwe rol geldt meteen.</p>
        ${rolKiezer(x.rol || 'alles', Array.isArray(x.rechten) ? x.rechten : ['alles'])}
        <div class="btn-grid"><button class="btn" data-n>Annuleren</button><button class="btn primary" data-y>Opslaan</button></div></div></div>`);
      document.body.appendChild(ov); bindRk(ov);
      const done = v => { ov.remove(); res(v); };
      $('[data-n]', ov).onclick = () => done(null);
      $('[data-y]', ov).onclick = () => done(readRk(ov));
      ov.onclick = e => { if (e.target === ov) done(null); };
    });
  }
  async function addAdmin(email, keuze) {
    const e = email.trim().toLowerCase();
    if (!e) return false;
    const L = D.acc.filter(a => a.email && a.email.toLowerCase() === e);
    if (!L.length) { toast('Geen account met dit e-mailadres gevonden. Laat diegene eerst een account maken in Slimzy en een keer inloggen.', 5000); return false; }
    const x = L[0];
    if (isBeheer(x.id)) { toast('Dit account is al beheerder.', 3000); return false; }
    if (!await ask(`${esc(x.email)} beheerder maken met de rol <b>${esc(rolTekst(keuze.rol, keuze.rechten))}</b>? Diegene kan dan in het beheer en gebruikt Slimzy gratis.`, 'Beheerder maken', 'Annuleren')) return false;
    await F.setDoc(F.doc(Cloud.db, 'admins', x.id), { email: x.email, door: String(Cloud.user.email || ''), rol: keuze.rol, rechten: keuze.rechten, when: F.serverTimestamp() });
    await log(`Beheerrechten gegeven: ${rolTekst(keuze.rol, keuze.rechten)}`, x.email);
    return true;
  }

  /* ---------- logboek ---------- */
  let logWie = 'alle', logQ = '';
  function logboek() {
    const L = D.logboek, wie = [...new Set(L.map(x => x.email || x.uid))];
    const s = logQ.toLowerCase(), list = L.filter(x => (logWie === 'alle' || (x.email || x.uid) === logWie) && (!s || `${x.actie} ${x.doel} ${x.email}`.toLowerCase().includes(s)));
    const dag = t => { const d = new Date(t), n = new Date(); const k = x => x.toDateString(); const g = new Date(n); g.setDate(n.getDate() - 1);
      return k(d) === k(n) ? 'Vandaag' : k(d) === k(g) ? 'Gisteren' : d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' }); };
    let last = '', out = '';
    for (const x of list.slice(0, 300)) {
      const t = ms(x.when) || Date.now(), d = dag(t);
      if (d !== last) { out += `<h4 class="bh-lgday">${d}</h4>`; last = d; }
      out += `<div class="bh-lg"><span class="bh-lgt">${new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</span><span class="bh-av" style="--c:${isBeheer(x.uid) && (CFG.beheer || []).includes(x.uid) ? '#c97200' : '#6c4cf5'}">${esc(((x.email || '?')[0] || '?').toUpperCase())}</span>
        <div><b>${esc(x.actie || '')}</b>${x.doel ? `<span class="bh-lgd">${esc(x.doel)}</span>` : ''}<small>${esc(x.email || x.uid)}</small></div></div>`;
    }
    return `${!D.logOk ? '<p class="bh-warn">Het logboek kon niet worden geladen. Publiceer de nieuwste regels uit firestore.rules.</p>' : ''}
      <div class="bh-tools"><label class="bh-sbox">${LOEP}<input class="bh-search" id="lgq" placeholder="Zoek in het logboek" value="${esc(logQ)}"></label>
      ${wie.length > 1 ? `<div class="bh-chips"><button data-lw="alle" class="${logWie === 'alle' ? 'on' : ''}">Iedereen<em>${L.length}</em></button>${wie.map(w => `<button data-lw="${esc(w)}" class="${logWie === w ? 'on' : ''}">${esc(w)}<em>${L.filter(x => (x.email || x.uid) === w).length}</em></button>`).join('')}</div>` : ''}</div>
      <p class="bh-note">Hier staat wie wat heeft gedaan in het beheer. Regels in het logboek kunnen niet worden gewijzigd of gewist.</p>
      <div class="bh-panel bh-lglist">${out || '<p class="bh-empty">Nog niets gebeurd.</p>'}</div>${list.length > 300 ? `<p class="bh-count">De nieuwste 300 van ${list.length} regels</p>` : ''}`;
  }
  /* wat er in het logboek komt bij een knop op een kaart */
  function describe(card, a) {
    const acc = card.dataset.acc && D.acc.find(z => z.id === card.dataset.acc), who = acc ? acc.email || acc.id : '';
    if (acc) return [{ proef: `Proefperiode verlengd met ${TD()} dagen`, life: 'Lifetime gegeven', lifeuit: 'Lifetime ingetrokken', proefstop: 'Proefperiode gestopt', wis: 'Account verwijderd', maand: 'Betaling van 1 maand geregistreerd', stop: 'Betaling gestopt' }[a], who];
    if (card.dataset.mel) { const x = D.meldingen.find(z => z.id === card.dataset.mel) || {}; return [a === 'weg' ? 'Melding verwijderd' : a === 'klaar' ? 'Melding afgehandeld' : 'Melding weer open gezet', 'over ' + (x.over || '?') + (x.reden ? ' (' + x.reden + ')' : '')]; }
    if (card.dataset.weg) { const w = D.weg.find(z => z.id === card.dataset.weg) || {}; return [w.blok ? 'Blokkade opgeheven' : 'Uit verwijderde accounts gehaald', w.email || w.id]; }
    if (card.dataset.cb && a !== 'toepassen') { const o = D.cadeau.find(z => z.id === card.dataset.cb) || {}; return [a === 'weg' ? 'Cadeaubestelling verwijderd' : a === 'betaald' ? `Cadeaubestelling betaald, bon van ${o.maanden} maanden gemaakt` : '', o.email]; }
    if (card.dataset.bon && a === 'toepassen') { const b = D.bonnen.find(z => z.id === card.dataset.bon) || {}; return [`Bon ${b.id} toegepast (${b.maanden} maanden)`, b.email || b.door]; }
    if (card.dataset.opz) { const o = D.opzeggingen.find(z => z.id === card.dataset.opz) || {}; return [a === 'klaar' ? 'Opzegging verwerkt' : 'Opzegging weer open gezet', o.email || card.dataset.opz]; }
    if (card.dataset.rev) { const r = D.reviews.find(z => z.id === card.dataset.rev) || {}; return [a === 'weg' ? 'Review verwijderd' : a === 'ok' ? 'Review goedgekeurd' : 'Review verborgen', r.naam || card.dataset.rev]; }
    if (card.dataset.adm) { const x = D.admins.find(z => z.id === card.dataset.adm) || {}; return ['Beheerrechten ingetrokken', x.email || card.dataset.adm]; }
    return ['', ''];
  }

  const PARTS = { team, logboek, push: pushTab, overzicht, accounts, betalingen, facturen, cadeau, mollie, meldingen, opzeggingen, reviews };

  /* ---------- acties ---------- */
  async function save(col, id, data) { await F.setDoc(F.doc(Cloud.db, col, id), data, { merge: true }); }
  async function act(card, a) {
    const ts = F.Timestamp.fromMillis;
    if (!can(need(card, a))) { toast('Dat mag jouw rol niet. Vraag de eigenaar om meer rechten.', 3500); return false; }
    if (card.dataset.adm && a === 'admrol') {
      const x = D.admins.find(z => z.id === card.dataset.adm); if (!x) return false;
      const k = await rolDialog(x); if (!k) return false;
      await F.setDoc(F.doc(Cloud.db, 'admins', x.id), { rol: k.rol, rechten: k.rechten, gewijzigd: F.serverTimestamp() }, { merge: true });
      card._log = [`Rol gewijzigd naar ${rolTekst(k.rol, k.rechten)}`, x.email || x.id];
      return true;
    }
    if (card.dataset.acc) {
      const x = D.acc.find(z => z.id === card.dataset.acc), now = Date.now();
      if (a === 'proef') await save('accounts', x.id, { trialEndsAt: ts(Math.max(now, x.trial) + TD() * DAY) });
      if (a === 'life') { if (!await ask(`${esc(x.email || 'Dit account')} een lifetime-abonnement geven? Diegene hoeft dan nooit meer te betalen.`, 'Lifetime geven', 'Annuleren')) return false; await save('accounts', x.id, { lifetime: true, lifetimeSince: ts(now), paidUntil: ts(Date.parse('2099-12-31T00:00:00Z')) }); }
      if (a === 'lifeuit') { if (!await ask(`Lifetime van ${esc(x.email || 'dit account')} intrekken? Diegene heeft dan meteen geen toegang meer (tenzij de proefperiode nog loopt).`, 'Intrekken', 'Annuleren')) return false; await save('accounts', x.id, { lifetime: false, paidUntil: ts(now) }); }
      if (a === 'proefstop') { if (!await ask(`Proefperiode van ${esc(x.email || 'dit account')} nu stoppen? Diegene kan dan niet meer inloggen, maar de gegevens blijven bewaard.`, 'Stoppen', 'Annuleren')) return false; await save('accounts', x.id, { trialEndsAt: ts(now) }); }
      if (a === 'wis') { const blok = await confirmWipe(x); if (blok === null) return false; await wipe(x, blok); }
      if (a === 'maand') { const van = Math.max(now, x.paid), d = new Date(van); d.setMonth(d.getMonth() + 1); await save('accounts', x.id, { paidUntil: ts(d.getTime()) });
        try { const f = await maakFactuur(x, van, d.getTime()); setTimeout(() => toast(`Factuur ${f.nummer} gemaakt`), 1200); } catch (e) { console.warn(e); setTimeout(() => toast('Betaling opgeslagen, maar de factuur kon niet worden gemaakt. Publiceer de nieuwste regels.', 4500), 1200); } }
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
    if (card.dataset.cb && a !== 'toepassen') {
      const o = D.cadeau.find(z => z.id === card.dataset.cb), P = Cadeau.bon(o.maanden);
      if (a === 'weg') { if (!await ask('Deze bestelling verwijderen?', 'Verwijderen', 'Annuleren')) return false; await F.deleteDoc(F.doc(Cloud.db, 'cadeaubestellingen', o.id)); }
      if (a === 'betaald') {
        if (!await ask(`Is de betaling van €${P.incl} van ${esc(o.email)} binnen? Dan maak je nu de cadeaubon met code.`, 'Bon maken', 'Annuleren')) return false;
        const code = await maakBon({ ...o, bestelling: o.id });
        await save('cadeaubestellingen', o.id, { status: 'betaald', code, betaald: F.serverTimestamp() });
        setTimeout(() => toast(`Bon ${code} gemaakt. Tik op "Bon mailen".`, 4000), 1200);
      }
    }
    if (card.dataset.bon && a === 'toepassen') {
      const b = D.bonnen.find(z => z.id === card.dataset.bon), x = b && D.acc.find(z => z.id === b.door);
      if (!x) { toast('Het account van deze bon bestaat niet meer.', 3500); return false; }
      const van = Math.max(Date.now(), x.paid, x.trial), d = new Date(van); d.setMonth(d.getMonth() + (+b.maanden || 0));
      await save('accounts', x.id, { paidUntil: ts(d.getTime()), bons: [...(Array.isArray(x.bons) ? x.bons : []), b.id] });
    }
    if (card.dataset.adm && a === 'admweg') {
      const x = D.admins.find(z => z.id === card.dataset.adm);
      if (!x || !await ask(`Beheerrechten van ${esc(x.email || x.id)} intrekken? Diegene kan dan niet meer in het beheer. Het gewone account blijft bestaan.`, 'Intrekken', 'Annuleren')) return false;
      await F.deleteDoc(F.doc(Cloud.db, 'admins', x.id));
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
        <label class="toggle bh-blok"><input type="checkbox" id="bhblok" ${isMe(x) ? '' : 'checked'}> E-mailadres blokkeren (geen nieuwe proefperiode)</label>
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
  const TITLE = { overzicht: 'Overzicht', accounts: 'Accounts', betalingen: 'Betalingen', facturen: 'Facturen', cadeau: 'Cadeaubonnen', mollie: 'Mollie (demo)', meldingen: 'Meldingen', opzeggingen: 'Opzeggingen', reviews: 'Reviews', push: 'Pushberichten', team: 'Beheerders', logboek: 'Logboek' };
  const SUB = { overzicht: 'Hoe gaat het met Slimzy?', accounts: 'Alle gezinnen en hun abonnement', betalingen: 'Welke betalingen eraan komen', facturen: 'Facturen maken, bekijken en als PDF bewaren', cadeau: 'Bestellingen afhandelen en bonnen maken', mollie: 'Zo werkt betalen straks, om uit te proberen', meldingen: 'Gemeld in het Speelhuis', opzeggingen: 'Verwerk opzeggingen en stuur een bevestiging', reviews: 'Keur reviews voor de website', push: 'Een melding op je telefoon als er iets gebeurt', team: 'Wie mag in het beheer', logboek: 'Wie deed wat en wanneer' };
  function shell(m, inner, nav) {
    const user = Cloud.user ? `<div class="bh-user"><span class="bh-av" style="--c:#ffd32a">${esc(((Cloud.user.email || '?')[0] || '?').toUpperCase())}</span><span class="bh-who">${esc(Cloud.user.email || '')}${isAdmin() ? `<small class="bh-myrol">${esc(mijnRol()[1])}</small>` : ''}</span><button class="bh-out" id="bhout">Uitloggen</button></div>` : '';
    const dl = standalone() ? '' : `<button class="bh-dl" id="bhdl" aria-label="App downloaden"><i>${DL}</i><span>App downloaden</span></button>`;
    const brand = `<span class="bh-brand">${Art.owl('happy', 40)}<b>Slimzy<small>Beheer</small></b></span>`;
    const tot = nav ? (nav.match(/<em>(\d+)<\/em>/g) || []).reduce((t, x) => t + parseInt(x.slice(4)), 0) : 0;
    m.innerHTML = nav ? `<div class="bh bh-app"><aside class="bh-side">${brand}${nav}<span class="bh-sp"></span>${dl}${user}</aside>
        <main class="bh-main"><header class="bh-head"><button class="bh-menu" id="bhmenu" aria-label="Menu" aria-expanded="false">${SVG('<path d="M4 7h16M4 12h16M4 17h16"/>')}${tot ? `<em>${tot}</em>` : ''}</button><div><h1>${TITLE[tab]}</h1><small>${SUB[tab]}</small></div><span class="bh-sp"></span>
          <button class="bh-reload" id="bhre" aria-label="Vernieuwen">${Ico.mini('herhaal')}<span>Vernieuwen</span></button>${standalone() ? '' : `<button class="bh-dl bh-mdl" aria-label="App downloaden"><i>${DL}</i></button>`}${Cloud.user ? '<button class="bh-out bh-mout" aria-label="Uitloggen">Uit</button>' : ''}</header>
        <div class="bh-body">${inner}</div></main></div>`
      : `<div class="bh bh-solo"><header class="bh-top"><div class="bh-in">${brand}<span class="bh-sp"></span>${dl}${user}</div></header><div class="bh-in bh-body">${inner}</div></div>`;
    $$('#bhdl, .bh-mdl', m).forEach(b => b.onclick = () => installBeheer());
    $$('#bhout, .bh-mout', m).forEach(o => o.onclick = async () => { await Cloud.signOut(true); D = null; App.route(); });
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
    await checkAdmin();
    if (!isAdmin()) return login(m, `Het account ${esc(Cloud.user.email || '')} is geen beheeraccount.`);
    if (!D) {
      await checkAdmin(true);
      if (!isAdmin()) return login(m, `Het account ${esc(Cloud.user.email || '')} is geen beheeraccount meer.`);
      shell(m, `<div class="bh-loading">${Art.owl('think', 80)}<p>Gegevens laden...</p></div>`);
      try { await load(); const lk = 'slimzy_bhlog_' + Cloud.user.uid; if (!sessionStorage.getItem(lk)) { sessionStorage.setItem(lk, '1'); log('Ingelogd in het beheer', ''); } } catch (e) { return shell(m, `<div class="bh-login panel">${Art.owl('think', 80)}<h1>Ingelogd, maar nog geen toegang</h1><p class="muted">Je bent ingelogd als beheerder. Firebase laat de gegevens pas zien als de nieuwe beveiligingsregels zijn gepubliceerd.</p>
              <ol class="bh-steps"><li>Open de Firebase-console en kies het project <b>slimzy-6313e</b>.</li><li>Ga naar <b>Firestore Database</b> en dan het tabblad <b>Regels</b>.</li><li>Vervang alles door de inhoud van het bestand <b>firestore.rules</b> en klik op <b>Publiceren</b>.</li><li>Wacht een minuut en klik hieronder op Opnieuw proberen.</li></ol>
              <p class="bh-note">Foutcode: ${esc((e && e.code) || (e && e.message) || '-')}</p><button class="btn primary" id="bhre">Opnieuw proberen</button></div>`), $('#bhre', m).onclick = () => App.route(); }
    }
    if (GELD_TABS.includes(tab) && !zietGeld()) tab = 'overzicht';
    const n = { meldingen: D.meldingen.filter(x => !x.handled).length, opzeggingen: D.opzeggingen.filter(x => !x.verwerkt).length, reviews: D.reviews.filter(x => !x.approved).length, cadeau: D.cadeau.filter(x => x.status === 'nieuw').length };
    shell(m, `${D.failed.length ? `<p class="bh-warn">Kon niet laden: ${D.failed.join(', ')}. Net nieuwe regels gepubliceerd? Wacht een minuut en tik op Vernieuwen. Blijft dit staan, publiceer dan de nieuwste regels uit firestore.rules. <button class="bh-btn" id="bhre2">Vernieuwen</button></p>` : ''}
      <section class="bh-part bh-p-${tab}">${PARTS[tab]()}</section>`, `<nav class="bh-tabs">${TABS.filter(t => zietGeld() || !GELD_TABS.includes(t[0])).map(([k, t, ic]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}"><i>${Ico.mini(ic)}</i><span>${t}</span>${n[k] ? `<em>${n[k]}</em>` : ''}</button>`).join('')}</nav>`);
    bindMollie(m); bindPush(m); bindRk(m);
    /* knoppen waar deze rol geen recht op heeft: weghalen */
    $$('.bh-card [data-a]', m).forEach(b => { if (!can(need(b.closest('.bh-card'), b.dataset.a))) b.remove(); });
    $$('.bh-qa, .bh-dz, .bh-acts', m).forEach(x => { if (!x.querySelector('button, a')) x.remove(); });
    if (!can('cadeau')) $$('.bh-cbnew', m).forEach(x => x.remove());
    if (!can('proef')) $$('.bh-te', m).forEach(x => x.remove());
    const cbm = $('#cbmaak', m); if (cbm) cbm.onclick = async () => {
      cbm.disabled = true;
      try { const code = await maakBon({ maanden: $('#cbm', m).value, thema: $('#cbt', m).value, voor: $('#cbv', m).value.trim() }); await log(`Cadeaubon ${code} gemaakt (${$('#cbm', m).value} maanden)`, $('#cbv', m).value.trim()); toast(`Bon ${code} gemaakt`, 3500); D = null; await view(m); }
      catch (e) { cbm.disabled = false; toast('Dat lukte niet: ' + ((e && e.code) || 'publiceer de nieuwste regels uit firestore.rules'), 4000); }
    };
    const fd = $('#fademo', m); if (fd) fd.onclick = () => toonFactuur(demoFactuur(), true);
    $$('[data-fa]', m).forEach(b => b.onclick = () => { const f = D.facturen.find(z => z.id === b.dataset.fa); if (f) toonFactuur(f); });
    $$('[data-f]', m).forEach(b => b.onclick = () => { filt = b.dataset.f; Sound.click(); view(m); });
    $$('[data-mon]', m).forEach(b => b.onclick = () => { mon = +b.dataset.mon; Sound.click(); view(m); });
    const mk = $('#bhmon', m); if (mk) mk.onchange = () => { mon = +mk.value; view(m); };
    const mb = $('#bhmenu', m); if (mb) mb.onclick = e => { e.stopPropagation(); const ap = $('.bh-app', m), o = ap.classList.toggle('open'); mb.setAttribute('aria-expanded', o); };
    const ap = $('.bh-app', m); if (ap) ap.onclick = e => { if (ap.classList.contains('open') && !e.target.closest('.bh-side, #bhmenu')) ap.classList.remove('open'); };
    $$('[data-soort]', m).forEach(b => b.onclick = () => { soort = b.dataset.soort; Sound.click(); view(m); });
    $$('.bh-tabs [data-t]', m).forEach(b => b.onclick = () => { tab = b.dataset.t; Sound.click(); view(m); scrollTo(0, 0); });
    $$('[data-go]', m).forEach(b => b.onclick = () => { tab = b.dataset.go; Sound.click(); view(m); });
    $('#bhre', m).onclick = () => { D = null; view(m); };
    const te = $('#bhte', m); if (te) te.onclick = async () => {
      const L = teLang();
      if (!await ask(`De proefperiode van ${L.length} ${L.length === 1 ? 'account' : 'accounts'} inkorten naar ${TD()} dagen vanaf het aanmaken? Wie al langer dan ${TD()} dagen een account heeft, kan daarna meteen niet meer inloggen.`, 'Inkorten', 'Annuleren')) return;
      te.disabled = true;
      try { for (const a of L) await save('accounts', a.id, { trialEndsAt: F.Timestamp.fromMillis(a.made + TD() * DAY) }); await log(`Proefperiode ingekort naar ${TD()} dagen`, `${L.length} ${L.length === 1 ? 'account' : 'accounts'}`); toast('Proefperiodes ingekort'); D = null; await view(m); }
      catch (e) { te.disabled = false; toast('Dat lukte niet: ' + ((e && e.code) || 'onbekende fout'), 3500); }
    };
    const r2 = $('#bhre2', m); if (r2) r2.onclick = () => { D = null; view(m); };
    const af = $('#admf', m); if (af) af.onsubmit = async e => {
      e.preventDefault(); const ok = $('#admok', m); ok.disabled = true;
      try { if (await addAdmin($('#adme', m).value, readRk(af))) { toast('Beheerrechten gegeven'); D = null; await view(m); } else ok.disabled = false; }
      catch (x) { ok.disabled = false; toast('Dat lukte niet: ' + ((x && x.code) || 'publiceer de nieuwste regels uit firestore.rules'), 4000); }
    };
    $$('[data-lw]', m).forEach(b => b.onclick = () => { logWie = b.dataset.lw; Sound.click(); view(m); });
    const lq = $('#lgq', m); if (lq) lq.oninput = () => { logQ = lq.value; const p = lq.selectionStart; view(m).then(() => { const n2 = $('#lgq', m); if (n2) { n2.focus(); n2.setSelectionRange(p, p); } }); };
    const s = $('#bhq', m); if (s) s.oninput = () => { q = s.value; const p = s.selectionStart; view(m).then(() => { const n2 = $('#bhq', m); if (n2) { n2.focus(); n2.setSelectionRange(p, p); } }); };
    $$('.bh-card [data-a]', m).forEach(b => b.onclick = async () => {
      const card = b.closest('.bh-card'); b.disabled = true;
      const [wat, wie] = describe(card, b.dataset.a);
      try { if (await act(card, b.dataset.a)) { const [w2, d2] = card._log || [wat, wie]; if (w2) await log(w2, d2); toast('Opgeslagen'); D = null; await view(m); } else b.disabled = false; }
      catch (e) { b.disabled = false; toast('Dat lukte niet: ' + ((e && e.code) || 'onbekende fout'), 3500); }
    });
  }
  return { view, isAdmin, log };
})();
App.vBeheer = function (m) { return Beheer.view(m); };

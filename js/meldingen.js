/* Slimzy – pushberichten voor spelers en ouders.
   Slimzy vraagt eerst netjes of we een seintje mogen sturen. De keuze staat in het account
   (Store.data.settings.push, dat met de cloud meegaat), zodat:
   - we nooit iemand een bericht sturen die nee heeft gezegd;
   - we niet steeds opnieuw vragen, ook niet op een ander apparaat.
   settings.push = { keuze: 'ja' | 'nee', op: tijdstip, apparaten: [{ id, sub, op, soort }] }
   De serverfunctie (functions/herinnering.js) stuurt elke dag om 17.00 uur een herinnering
   aan apparaten in een account met keuze 'ja', als er die dag nog niet geoefend is. */
const Meldingen = (() => {
  const MAX = 6, LS = 'slimzy-push-apparaat', LS_VRAAG = 'slimzy-push-gevraagd';
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  /* kan dit apparaat pushberichten krijgen? Op de iPhone alleen als Slimzy op het beginscherm staat */
  const kan = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (!isIOS() || standalone());
  const user = () => typeof Cloud !== 'undefined' && Cloud.user;
  const st = () => { const s = Store.data.settings; return s.push || (s.push = {}); };
  const keuze = () => (Store.data.settings.push || {}).keuze || '';
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  const soort = () => isIOS() ? 'iPhone of iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer';

  async function roep(naam, data) {
    const pid = ((window.SLIMZY_CONFIG || {}).firebase || {}).projectId, tok = await Cloud.user.getIdToken();
    const r = await fetch(`https://europe-west1-${pid}.cloudfunctions.net/${naam}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ data: data || {} }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(((j.error || {}).message) || 'server ' + r.status); e.status = r.status; throw e; }
    return j.result || {};
  }
  async function reg() { const r = await navigator.serviceWorker.getRegistration(); return r || navigator.serviceWorker.register('sw.js'); }
  async function idVan(endpoint) {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
    return Array.from(new Uint8Array(d)).slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
  }

  /* dit apparaat inschrijven (na toestemming van de telefoon) en in het account zetten */
  async function inschrijven() {
    const { key } = await roep('pushSleutelApp');
    const r = await reg(); await navigator.serviceWorker.ready;
    const want = b64(key), zelfde = sub => { try { const k = new Uint8Array(sub.options.applicationServerKey || []); return k.length === want.length && k.every((x, i) => x === want[i]); } catch (e) { return false; } };
    let sub = await r.pushManager.getSubscription();
    if (sub && !zelfde(sub)) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
    const j = sub.toJSON(), id = await idVan(j.endpoint), p = st();
    p.apparaten = (p.apparaten || []).filter(a => a.id !== id);
    p.apparaten.unshift({ id, sub: j, op: Date.now(), soort: soort() });
    p.apparaten = p.apparaten.slice(0, MAX);
    ls.set(LS, id); Store.save();
    return id;
  }
  /* de vraag beantwoorden. ja: toestemming van de telefoon vragen (moet direct na een tik) en inschrijven */
  async function zeg(ja) {
    const p = st();
    if (!ja) { p.keuze = 'nee'; p.op = Date.now(); Store.save(); return 'nee'; }
    let perm = Notification.permission;
    if (perm !== 'granted') perm = await Notification.requestPermission();
    p.keuze = 'ja'; p.op = Date.now(); Store.save();
    if (perm !== 'granted') return 'geweigerd';
    try { await inschrijven(); return 'aan'; }
    catch (e) { console.warn(e); return e && (e.status === 404 || /Failed to fetch|NetworkError|Load failed/.test(e.message)) ? 'server' : 'fout'; }
  }
  /* alles uitzetten: keuze nee, dit apparaat uitschrijven, alle apparaten uit het account */
  async function uit() {
    const p = st(); p.keuze = 'nee'; p.op = Date.now(); p.apparaten = []; Store.save();
    try { const r = await navigator.serviceWorker.getRegistration(), s = r && await r.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { }
  }
  /* staat dit apparaat in het account? */
  const hier = () => { const id = ls.get(LS); return !!id && (st().apparaten || []).some(a => a.id === id); };

  /* bij het opstarten: klopt de inschrijving van dit apparaat nog? */
  async function controleer() {
    if (!user() || !kan() || keuze() !== 'ja') return;
    try {
      const r = await navigator.serviceWorker.getRegistration(), s = r && await r.pushManager.getSubscription(), id = ls.get(LS), p = st();
      if (!s && id && (p.apparaten || []).some(a => a.id === id)) { p.apparaten = p.apparaten.filter(a => a.id !== id); Store.save(); }
      /* al toestemming op dit apparaat, maar nog niet ingeschreven (bijv. na opnieuw inloggen): stil inschrijven */
      else if (Notification.permission === 'granted' && (!s || !hier())) await inschrijven();
    } catch (e) { }
  }

  const SOFT = 'Mogen we je een seintje sturen als het tijd is om te oefenen?';
  function vraag(opnieuw) {
    return new Promise(res => {
      const naam = (Store.profile && Store.profile.name) || '';
      const d = h(`<div class="dialog-bg"><div class="panel dialog sheet push-vraag">
        <div class="mascot-big">${Art.owl('happy', 90)}</div>
        <h3>${opnieuw ? 'Ook seintjes op dit apparaat?' : `Hoi${naam ? ' ' + esc(naam) : ''}! ${SOFT}`}</h3>
        <p class="muted">${opnieuw ? 'In je account staat dat Slimzy seintjes mag sturen. Wil je ze ook op dit apparaat krijgen?' : 'Eén keer per dag, alleen als je die dag nog niet hebt geoefend. Vraag even aan papa of mama of het mag.'}</p>
        <div class="push-voorbeeld">${Ico.mini('bel')}<span><b>Slimzy</b><br>Olli wacht op je! Oefen je vandaag nog even?</span></div>
        <div class="row center"><button class="btn" data-r="0">Liever niet</button><button class="btn primary" data-r="1">${Ico.mini('bel')} Ja, graag</button></div>
        <p class="muted klein">Je ouders kunnen dit altijd veranderen in het ouderportaal.</p></div></div>`);
      document.body.appendChild(d);
      const sluit = r => { d.classList.add('out'); setTimeout(() => d.parentNode && d.parentNode.removeChild(d), 220); res(r); };
      d.querySelectorAll('button').forEach(b => b.onclick = () => { Sound.click(); sluit(b.dataset.r === '1'); });
    });
  }
  /* op het beginscherm: één keer per account vragen (en één keer per nieuw apparaat als het antwoord ja was) */
  let bezig = false;
  async function misschienVragen() {
    if (bezig || !user() || !kan() || location.hash.replace(/^#\/?/, '').split('/')[0] !== 'home') return;
    if (!Store.profile || document.querySelector('.dialog-bg, .film-modal')) return;
    const k = keuze();
    if (k === 'nee') return;
    if (k === 'ja' && (hier() || Notification.permission === 'denied' || ls.get(LS_VRAAG))) return;
    /* pas vragen als er al eens geoefend is: niet meteen bij de allereerste keer */
    const days = Store.profile.days || {};
    if (!Object.keys(days).some(d => (days[d].q || 0) > 0)) return;
    bezig = true;
    try {
      ls.set(LS_VRAAG, '1');
      const ja = await vraag(k === 'ja');
      if (!ja && k === 'ja') return;
      const r = await zeg(ja);
      toast(r === 'aan' ? `${Ico.mini('bel')} Top! Je krijgt een seintje als het tijd is om te oefenen.`
        : r === 'nee' ? 'Prima, we sturen geen seintjes.'
        : r === 'geweigerd' ? 'De telefoon geeft nog geen toestemming. Je ouders kunnen dit aanzetten bij de instellingen van de telefoon.'
        : r === 'server' ? 'Je keuze is bewaard. De seintjes starten zodra de server klaar is.'
        : 'Je keuze is bewaard. Aanzetten op dit apparaat lukte nog niet.', 4500);
    } finally { bezig = false; }
  }

  /* ---------- het ouderportaal: Afspraken > Pushberichten ---------- */
  function paneel(pane) {
    const el = h(`<div class="panel wm-panel push-panel"><h3>Pushberichten</h3><div class="pp-in"></div></div>`), box = $('.pp-in', el);
    const teken = () => {
      const k = keuze(), aantal = (st().apparaten || []).length;
      if (!user()) { box.innerHTML = `<p class="muted">Pushberichten werken met een Slimzy-account. Log in om ze aan te zetten.</p>`; return; }
      const uitleg = `<p class="muted">Een seintje op de telefoon of tablet om 17.00 uur, alleen op dagen dat er nog niet is geoefend. Slimzy vraagt dit eerst aan je kind; het antwoord staat in je account, zodat we nooit iemand een bericht sturen die nee heeft gezegd.</p>`;
      const status = k === 'ja' ? `Aan${aantal ? ` op ${aantal} apparaat${aantal > 1 ? 'en' : ''}` : ''}` : k === 'nee' ? 'Uit (er is nee gezegd)' : 'Nog niet gevraagd';
      const ios = isIOS() && !standalone();
      box.innerHTML = `${uitleg}
        <label class="toggle"><input type="checkbox" id="ppaan" ${k === 'ja' ? 'checked' : ''}> <span>Slimzy mag pushberichten sturen <span class="muted">(${status})</span></span></label>
        ${k === 'ja' && kan() && !hier() ? `<div class="row"><button class="btn" id="pphier">${Ico.mini('bel')} Ook op dit apparaat aanzetten</button></div>` : ''}
        ${k === 'ja' && hier() ? `<div class="row"><button class="btn" id="pptest">${Ico.mini('bel')} Stuur een proefbericht</button></div>` : ''}
        ${ios ? `<p class="muted">Op de iPhone en iPad komen pushberichten alleen als Slimzy op het beginscherm staat (Deel-knop, Zet op beginscherm). Open Slimzy daarna vanaf het beginscherm.</p>` : !kan() ? `<p class="muted">Deze browser kan geen pushberichten ontvangen. De keuze geldt wel voor je andere apparaten.</p>` : ''}`;
      $('#ppaan', box).onchange = async e => {
        Sound.click();
        if (!e.target.checked) { await uit(); toast('Pushberichten staan uit'); return teken(); }
        if (!kan()) { st().keuze = 'ja'; st().op = Date.now(); Store.save(); toast('Aan. Open Slimzy op de telefoon of tablet om het daar ook aan te zetten.', 4500); return teken(); }
        const r = await zeg(true);
        toast(r === 'aan' ? 'Pushberichten staan aan' : r === 'geweigerd' ? 'De telefoon geeft geen toestemming. Zet meldingen voor Slimzy aan bij de instellingen.' : r === 'server' ? 'Bewaard. De berichten starten zodra de serverfunctie online staat.' : 'Bewaard, maar aanzetten op dit apparaat lukte niet.', 5000);
        teken();
      };
      const hb = $('#pphier', box);
      if (hb) hb.onclick = async () => { const r = await zeg(true); toast(r === 'aan' ? 'Aan op dit apparaat' : r === 'geweigerd' ? 'De telefoon geeft geen toestemming.' : 'Aanzetten lukte nog niet.', 4000); teken(); };
      const tb = $('#pptest', box);
      if (tb) tb.onclick = async () => {
        if (tb.disabled) return; tb.disabled = true;
        try { if (Cloud.pending) await Cloud.flush(); const r = await roep('pushTestApp', { id: ls.get(LS) }); toast(r.verstuurd ? 'Proefbericht verstuurd' : 'Er is geen apparaat gevonden om naar te sturen', 4000); }
        catch (e) { toast(e.status === 404 ? 'De pushfunctie staat nog niet op de server (firebase deploy --only functions)' : 'Proefbericht lukt niet: ' + e.message, 6000); }
        setTimeout(() => { tb.disabled = false; }, 3000);
      };
    };
    teken();
    pane.appendChild(el);
  }

  return { kan, keuze, zeg, uit, controleer, misschienVragen, paneel, vraag };
})();

(function () {
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments);
    setTimeout(() => Meldingen.misschienVragen(), 1600);
    return r;
  };
  const _par = App.vParents;
  App.vParents = function (m) {
    _par.call(this, m);
    if (!this.parentOk) return;
    const pane = m.querySelector('[data-pane="regels"]'); if (pane) Meldingen.paneel(pane);
  };
  setTimeout(() => Meldingen.controleer(), 4000);
})();

/* Slimzy – e-mailaccounts, opslag op de server en de proefperiode van 7 dagen (via Firebase).
   Zonder ingevulde js/config.js werkt alles zoals eerst: alleen op dit apparaat. */
const Cloud = (() => {
  const cfg = window.SLIMZY_CONFIG || {}, fbc = cfg.firebase || {};
  const F = window.SlimzyFirebase;
  const on = !!(F && fbc.apiKey && fbc.projectId);
  const day = 864e5;
  const C = {
    on, auth: null, db: null, user: null, status: null, ready: !on, pending: false, timer: null, notice: '', offline: false,
    trialDays: cfg.trialDays || 7, jaar: cfg.prijsJaar || null, price: (cfg.prijs || {}).incl || cfg.price || '4,99', priceEx: (cfg.prijs || {}).ex || cfg.price || '4,99',

    async init() {
      if (!on) return;
      try {
        const app = F.initializeApp(fbc);
        this.auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
        try { F.useDeviceLanguage(this.auth); } catch (e) { }
        this.db = F.getFirestore(app);
        /* wachten tot Firebase weet of er nog iemand ingelogd is op dit apparaat */
        const u = await new Promise(res => { const stop = F.onAuthStateChanged(this.auth, x => { stop(); res(x); }, () => res(null)); });
        F.onAuthStateChanged(this.auth, x => { if (!x) this.user = null; });
        if (u) { this.user = u; await this.afterLogin(true).catch(() => { }); }
      } catch (e) { /* geen verbinding: begin uitgelogd */ }
      this.ready = true;
      addEventListener('online', () => this.pending && this.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
    },

    /* na inloggen: proefperiode controleren en de gegevens van het account ophalen */
    async afterLogin(quiet) {
      const st = await this.fetchStatus();
      /* beheeraccounts houden altijd toegang (zie SLIMZY_CONFIG.beheer en firestore.rules) */
      if (!st.access && (cfg.beheer || []).includes(this.user.uid)) st.access = true;
      if (!st.access) { const why = st.removed ? 'verwijderd' : 'verlopen'; await this.signOut(true); this.notice = why; if (!quiet) throw new Error(why); return false; }
      await this.load();
      return true;
    },
    /* proefperiode: 7 dagen vanaf het aanmaken van het account. Staat er in Firestore een einddatum of betaald-tot, dan telt die. */
    async fetchStatus() {
      const made = new Date(this.user.metadata && this.user.metadata.creationTime || Date.now()).getTime();
      const st = { trial_ends_at: new Date(made + this.trialDays * day).toISOString(), paid_until: null, now: new Date().toISOString() };
      /* beheeraccount (SLIMZY_CONFIG.beheer): hoeft nooit te betalen */
      if ((cfg.beheer || []).includes(this.user.uid)) { st.beheer = true; st.access = true; st.paid_until = '2099-12-31T00:00:00.000Z'; this.status = st; return st; }
      /* extra beheerder (admins/<uid>, toegevoegd door de eigenaar in het beheer): ook gratis */
      try { if ((await F.getDoc(F.doc(this.db, 'admins', this.user.uid))).exists()) { st.beheer = true; st.access = true; st.paid_until = '2099-12-31T00:00:00.000Z'; this.status = st; return st; } } catch (e) { }
      /* door de beheerder verwijderd (of e-mailadres geblokkeerd)? dan geen toegang en ook geen nieuwe proefperiode */
      try {
        const em = String(this.user.email || '').toLowerCase();
        const [a, b] = await Promise.all([F.getDoc(F.doc(this.db, 'verwijderd', this.user.uid)), em ? F.getDoc(F.doc(this.db, 'blokkade', em)) : null]);
        if (a.exists() || (b && b.exists())) { st.removed = true; st.access = false; this.status = st; return st; }
      } catch (e) { }
      try {
        const ref = F.doc(this.db, 'accounts', this.user.uid), snap = await F.getDoc(ref);
        if (snap.exists()) {
          const d = snap.data();
          if (d.trialEndsAt && d.trialEndsAt.toDate) st.trial_ends_at = d.trialEndsAt.toDate().toISOString();
          if (d.paidUntil && d.paidUntil.toDate) st.paid_until = d.paidUntil.toDate().toISOString();
          if (d.lifetime) st.lifetime = true;
        } else {
          await F.setDoc(ref, { trialEndsAt: F.Timestamp.fromMillis(made + this.trialDays * day), createdAt: F.serverTimestamp() });
        }
        this.offline = false;
      } catch (e) { this.offline = true; }
      st.access = new Date(st.trial_ends_at) > new Date() || !!(st.paid_until && new Date(st.paid_until) > new Date());
      this.status = st; return st;
    },
    daysLeft() {
      if (!this.status) return null;
      return Math.max(0, Math.ceil((new Date(this.status.trial_ends_at).getTime() - Date.now()) / day));
    },
    beheer() { return !!(this.status && this.status.beheer); },
    lifetime() { return !!(this.status && this.status.lifetime && this.paid()); },
    paid() { return !!(this.status && this.status.paid_until && new Date(this.status.paid_until) > new Date()); },

    async signUp(email, password) {
      const r = await F.createUserWithEmailAndPassword(this.auth, email, password);
      this.user = r.user;
      /* bevestigingsmail: handig voor als je later je wachtwoord vergeet (inloggen kan meteen) */
      F.sendEmailVerification(r.user).catch(() => { });
      await this.afterLogin(); return { confirm: false };
    },
    async signIn(email, password) {
      const r = await F.signInWithEmailAndPassword(this.auth, email, password);
      this.user = r.user; await this.afterLogin();
    },
    async resetPassword(email) {
      try { await F.sendPasswordResetEmail(this.auth, email); }
      catch (e) { if (!/user-not-found/.test(e && e.code || '')) throw e; }
    },
    async newPassword() { throw new Error('Gebruik de link in de mail om een nieuw wachtwoord te kiezen.'); },
    async signOut(silent) {
      await this.flush();
      try { await F.signOut(this.auth); } catch (e) { }
      this.user = null; this.status = null; clearTimeout(this.timer); this.pending = false;
      Store.data = Store.empty(); Store.key = 'slimzy_v1';
      if (!silent) App.go('#/welkom');
    },

    /* ---------- account verwijderen (recht op vergetelheid): eerst opnieuw het wachtwoord, dan alles weg ---------- */
    async deleteAccount(password) {
      const u = this.user; if (!u) throw new Error('Niet ingelogd');
      await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, password));
      clearTimeout(this.timer); this.pending = false;
      /* app_data eerst: de regels kijken daarvoor nog naar accounts/<uid> */
      for (const c of ['app_data', 'reviews', 'opzeggingen', 'accounts']) { try { await F.deleteDoc(F.doc(this.db, c, u.uid)); } catch (e) { } }
      await F.deleteUser(u);
      try { localStorage.removeItem('slimzy_u_' + u.uid); } catch (e) { }
      this.user = null; this.status = null;
      Store.data = Store.empty(); Store.key = 'slimzy_v1';
    },
    /* abonnement opzeggen: komt in opzeggingen/<uid>, zodat de beheerder het ziet en de betaling stopt */
    async cancelSub(reden) {
      if (!this.user) throw new Error('Niet ingelogd');
      const tot = this.status && this.status.paid_until ? new Date(this.status.paid_until).toISOString() : '';
      await F.setDoc(F.doc(this.db, 'opzeggingen', this.user.uid), { email: this.user.email || '', reden: String(reden || '').slice(0, 300), tot, when: F.serverTimestamp() });
      return tot;
    },
    /* een speler melden (Speelhuis): alleen aanmaken, lezen kan alleen de beheerder in de Firebase-console */
    async report(d) {
      if (!this.user) throw new Error('Niet ingelogd');
      await F.setDoc(F.doc(F.collection(this.db, 'meldingen')), { ...d, uid: this.user.uid, when: F.serverTimestamp() });
    },

    /* ---------- opslag: één document per account in Firestore (app_data/<uid>) ---------- */
    async load() {
      Store.key = 'slimzy_u_' + this.user.uid;
      let local = null; try { local = JSON.parse(localStorage.getItem(Store.key)); } catch (e) { }
      let remote = null;
      try {
        const snap = await F.getDoc(F.doc(this.db, 'app_data', this.user.uid));
        if (snap.exists()) { const d = JSON.parse(snap.data().data || 'null'); if (d && Array.isArray(d.profiles)) remote = d; }
        this.offline = false;
      } catch (e) { this.offline = true; }
      /* niet opgeslagen wijzigingen van dit apparaat gaan voor */
      const useLocal = local && (this.offline || local._dirty) && (!remote || (local._saved || 0) >= (remote._saved || 0));
      Store.data = Store.normalize(useLocal ? local : remote || local || Store.empty());
      Store.data.current = null;
      Store.save(true);
      /* nieuw account en er staan al spelers op dit apparaat (van zonder account)? aanbieden om ze mee te nemen */
      let old = null; try { old = JSON.parse(localStorage.getItem('slimzy_v1')); } catch (e) { }
      if (!Store.data.profiles.length && old && old.profiles && old.profiles.length) this.offerImport = old;
      if ((useLocal && local._dirty) || (!remote && Store.data.profiles.length && !this.offline)) this.queue(0);
      else if (this.offline && Store.data.profiles.length) this.pending = true; /* database nog niet bereikbaar: later alsnog opslaan */
    },
    queue(ms = 1200) {
      if (!this.user) return;
      this.pending = true; clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), ms);
    },
    async flush() {
      if (!this.user || !this.pending) return;
      clearTimeout(this.timer); this.pending = false;
      const data = { ...Store.data, current: null, _dirty: undefined, _saved: Date.now() };
      try {
        /* data: alles (voor de app); email en kinderen: een leesbaar overzicht in de Firebase-console */
        const kinderen = (data.profiles || []).map(k => ({ naam: k.name || '', groep: k.group || 0, level: typeof levelInfo === 'function' ? levelInfo(k.xp || 0).level : 0, xp: k.xp || 0, munten: k.coins || 0, dagenReeks: (k.streak && k.streak.count) || 0, laatstGeoefend: (k.streak && k.streak.last) || null }));
        await F.setDoc(F.doc(this.db, 'app_data', this.user.uid), { data: JSON.stringify(data), email: this.user.email || '', kinderen, updatedAt: F.serverTimestamp() });
        Store.data._dirty = false; Store.data._saved = data._saved; Store.save(true); this.offline = false;
      } catch (e) {
        this.pending = true;
        /* geen toegang meer (proefperiode voorbij)? dan uitloggen */
        if (e && e.code === 'permission-denied') {
          const st = await this.fetchStatus().catch(() => null);
          if (st && !st.access) { this.pending = false; this.notice = st.removed ? 'verwijderd' : 'verlopen'; await this.signOut(true); App.go('#/inloggen'); }
        }
      }
    }
  };
  return C;
})();

(() => {
  const MSG = [
    [/invalid-credential|wrong-password|user-not-found|invalid login credentials/i, 'Het e-mailadres of het wachtwoord klopt niet.'],
    [/email-already-in-use|already registered/i, 'Er is al een account met dit e-mailadres. Log in of kies "Wachtwoord vergeten".'],
    [/weak-password|password.*(at least|characters|short)/i, 'Kies een wachtwoord van minstens 8 tekens.'],
    [/invalid-email|invalid email/i, 'Dit e-mailadres klopt niet.'],
    [/too-many-requests|rate limit/i, 'Te veel pogingen. Wacht een paar minuten en probeer het opnieuw.'],
    [/user-disabled/i, 'Dit account is uitgezet. Neem contact met ons op.'],
    [/operation-not-allowed|configuration-not-found|admin-restricted/i, 'Inloggen met e-mail staat nog niet aan. Zet in Firebase bij Authentication de methode E-mail/wachtwoord aan.'],
    [/unauthorized-domain|requests-from-referer/i, 'Deze website mag nog niet inloggen. Voeg het adres toe in Firebase bij Authentication, Instellingen, Geautoriseerde domeinen.'],
    [/verlopen/, 'Je proefperiode van 7 dagen is voorbij. Met dit account kun je niet meer inloggen.'],
    [/verwijderd/, 'Dit account is verwijderd. Denk je dat dit niet klopt? Neem dan contact met ons op.'],
    [/network-request-failed|fetch|network|load failed/i, 'Geen verbinding. Controleer je internet en probeer het opnieuw.'],
    [/link in de mail/, 'Gebruik de link in de mail om een nieuw wachtwoord te kiezen.']
  ];
  const nice = e => { const m = (e && ((e.code || '') + ' ' + (e.message || e.error_description || ''))) || String(e); return (MSG.find(([r]) => r.test(m)) || [0, 'Er ging iets mis. Probeer het opnieuw.'])[1]; };
  const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  /* gezamenlijke opmaak van de schermen voor aanmelden en inloggen */
  function shell(m, { title, sub, body, foot = '' }) {
    m.innerHTML = `<div class="auth">
      <a class="auth-back" href="#/welkom"><i>${Art.icons.terug}</i>Terug</a>
      <div class="auth-card pop-in"><a class="auth-brand" href="#/welkom">${Art.owl('happy', 54)}<b>Slimzy</b></a>
        <h1>${title}</h1>${sub ? `<p class="auth-sub">${sub}</p>` : ''}${body}</div>${foot}</div>`;
  }
  const field = (id, label, type, extra = '') => `<label class="auth-f" for="${id}"><span>${label}</span><div class="auth-in"><input id="${id}" type="${type}" ${extra}>${type === 'password' ? `<button type="button" class="auth-eye" data-for="${id}" aria-label="Wachtwoord laten zien">${EYE}</button>` : ''}</div></label>`;
  function wire(m, submit) {
    $$('.auth-eye', m).forEach(b => b.onclick = () => { const i = $('#' + b.dataset.for, m); i.type = i.type === 'password' ? 'text' : 'password'; b.classList.toggle('on', i.type === 'text'); });
    const f = $('form', m), btn = $('button[type=submit]', m), err = $('.auth-err', m);
    f.onsubmit = async e => {
      e.preventDefault(); err.textContent = ''; err.hidden = true;
      btn.disabled = true; btn.classList.add('busy');
      try { await submit(); } catch (x) { err.textContent = nice(x); err.hidden = false; }
      if (btn.isConnected) { btn.disabled = false; btn.classList.remove('busy'); }
    };
  }
  const fail = msg => { throw new Error(msg); };

  App.vAanmelden = function (m) {
    if (!Cloud.on) return this.go('#/profiles/nieuw');
    if (Cloud.user) return this.go('#/profiles');
    shell(m, {
      title: 'Maak je account aan', sub: `Probeer Slimzy ${Cloud.trialDays} dagen gratis. Je hoeft geen betaalgegevens in te vullen.`,
      body: `<ul class="auth-perks"><li>${Cloud.trialDays} dagen alles gratis</li><li>Daarna €${Cloud.priceEx} per maand excl. btw (€${Cloud.price} incl. btw)${Cloud.jaar ? `, of €${Cloud.jaar.ex} per jaar excl. btw: ${Cloud.jaar.gratis} maanden gratis` : ''}</li><li>Voortgang veilig in je account</li></ul>
        <form novalidate>${field('aemail', 'E-mailadres', 'email', 'autocomplete="email" inputmode="email" placeholder="naam@voorbeeld.nl" required')}
        ${field('apw', 'Wachtwoord', 'password', 'autocomplete="new-password" minlength="8" placeholder="Minstens 8 tekens" required')}
        <p class="auth-err" role="alert" hidden></p>
        <button class="auth-btn" type="submit">Start gratis proefperiode</button></form>
        <p class="auth-small">Het account is voor de ouder. Daarna maak je een figuur voor elk kind.</p>`,
      foot: `<p class="auth-alt">Heb je al een account? <a href="#/inloggen">Inloggen</a></p>`
    });
    wire(m, async () => {
      const email = $('#aemail', m).value.trim(), pw = $('#apw', m).value;
      if (!emailOk(email)) fail('invalid email');
      if (pw.length < 8) fail('password at least 8 characters');
      const r = await Cloud.signUp(email, pw);
      if (r.confirm) {
        $('.auth-card', m).innerHTML = `<div class="auth-done">${Art.owl('cheer', 96)}<h1>Check je e-mail</h1>
          <p class="auth-sub">We hebben een mail gestuurd naar <b>${esc(email)}</b>. Klik op de link in die mail om je account te bevestigen. Daarna kun je inloggen.</p>
          <a class="auth-btn" href="#/inloggen">Naar inloggen</a></div>`;
        return;
      }
      Sound.good(); this.go('#/profiles/nieuw');
    });
  };

  App.vInloggen = function (m) {
    if (!Cloud.on) return this.go('#/profiles');
    if (Cloud.user) return this.go('#/profiles');
    const expired = Cloud.notice === 'verlopen', removed = Cloud.notice === 'verwijderd'; Cloud.notice = '';
    shell(m, {
      title: 'Inloggen', sub: 'Log in met het e-mailadres van je account.',
      body: `${removed ? `<div class="auth-note"><b>Dit account is verwijderd</b>Met dit account kun je niet meer inloggen. Denk je dat dit niet klopt? Neem dan contact met ons op.</div>` : ''}${expired ? `<div class="auth-note"><b>Je proefperiode is voorbij</b>De ${Cloud.trialDays} gratis dagen zijn om, dus met dit account kun je niet meer inloggen. Abonneren voor €${Cloud.priceEx} per maand excl. btw (€${Cloud.price} incl. btw)${Cloud.jaar ? ` of €${Cloud.jaar.ex} per jaar excl. btw (${Cloud.jaar.gratis} maanden gratis)` : ''} komt binnenkort.</div>` : ''}
        <form novalidate>${field('lemail', 'E-mailadres', 'email', 'autocomplete="email" inputmode="email" placeholder="naam@voorbeeld.nl" required')}
        ${field('lpw', 'Wachtwoord', 'password', 'autocomplete="current-password" required')}
        <a class="auth-forgot" href="#/wachtwoord">Wachtwoord vergeten?</a>
        <p class="auth-err" role="alert" hidden></p>
        <button class="auth-btn" type="submit">Inloggen</button></form>`,
      foot: `<p class="auth-alt">Nog geen account? <a href="#/aanmelden">Probeer ${Cloud.trialDays} dagen gratis</a></p>`
    });
    wire(m, async () => {
      const email = $('#lemail', m).value.trim(), pw = $('#lpw', m).value;
      if (!emailOk(email)) fail('invalid email');
      if (!pw) fail('Invalid login credentials');
      await Cloud.signIn(email, pw);
      Sound.good(); this.go('#/profiles');
    });
  };

  App.vWachtwoord = function (m) {
    if (!Cloud.on) return this.go('#/profiles');
    shell(m, {
      title: 'Wachtwoord vergeten', sub: 'Vul je e-mailadres in. Je krijgt een mail met een link om een nieuw wachtwoord te kiezen.',
      body: `<form novalidate>${field('wemail', 'E-mailadres', 'email', 'autocomplete="email" inputmode="email" required')}
        <p class="auth-err" role="alert" hidden></p><button class="auth-btn" type="submit">Stuur de link</button></form>`,
      foot: `<p class="auth-alt"><a href="#/inloggen">Terug naar inloggen</a></p>`
    });
    wire(m, async () => {
      const email = $('#wemail', m).value.trim(); if (!emailOk(email)) fail('invalid email');
      await Cloud.resetPassword(email);
      $('.auth-card', m).innerHTML = `<div class="auth-done">${Art.owl('happy', 90)}<h1>Kijk in je mail</h1><p class="auth-sub">Als er een account is met <b>${esc(email)}</b>, staat er nu een link in je mailbox.</p><a class="auth-btn" href="#/inloggen">Naar inloggen</a></div>`;
    });
  };

  App.vNieuwWachtwoord = function (m) {
    if (!Cloud.user) return this.go('#/inloggen');
    shell(m, {
      title: 'Kies een nieuw wachtwoord', sub: 'Daarna ben je meteen ingelogd.',
      body: `<form novalidate>${field('npw', 'Nieuw wachtwoord', 'password', 'autocomplete="new-password" minlength="8" placeholder="Minstens 8 tekens" required')}
        <p class="auth-err" role="alert" hidden></p><button class="auth-btn" type="submit">Opslaan</button></form>`
    });
    wire(m, async () => {
      const pw = $('#npw', m).value; if (pw.length < 8) fail('password at least 8 characters');
      await Cloud.newPassword(pw); toast('Je nieuwe wachtwoord is opgeslagen'); this.go('#/profiles');
    });
  };
})();

/* abonnement kiezen: per maand of per jaar (in het ouderportaal, bij Instellingen > Account).
   De keuze wordt bewaard bij de instellingen van het account; de betaaldienst gebruikt hem straks bij het afsluiten. */
const Abo = {
  plan() { return (Store.data.settings || {}).plan === 'maand' ? 'maand' : 'jaar'; },
  label(p = this.plan()) { const j = Cloud.jaar; return p === 'jaar' && j ? `per jaar: €${j.ex} excl. btw (€${j.incl} incl. btw)` : `per maand: €${Cloud.priceEx} excl. btw (€${Cloud.price} incl. btw)`; },
  html() {
    const j = Cloud.jaar; if (!j || !Cloud.user || Cloud.beheer() || Cloud.lifetime()) return '';
    const cur = this.plan(), paid = Cloud.paid();
    const kaart = (id, titel, bedrag, per, onder, tag) => `<button class="abo-k ${cur === id ? 'on' : ''}" data-plan="${id}" aria-pressed="${cur === id}">${tag ? `<em>${tag}</em>` : ''}<b>${titel}</b><span class="abo-b">€${bedrag}<small>${per}</small></span><small>${onder}</small></button>`;
    return `<div class="abo"><p class="abo-t">${paid ? 'Je abonnement' : 'Kies je abonnement voor na de proefperiode'}</p>
      <div class="abo-l">${kaart('maand', 'Per maand', Cloud.priceEx, '/maand', `excl. btw · €${Cloud.price} incl. btw<br>Elke maand opzegbaar`)}${kaart('jaar', 'Per jaar', j.ex, '/jaar', `excl. btw · €${j.incl} incl. btw<br>Dat is €${j.maandEx} per maand`, `${j.gratis} maanden gratis`)}</div>
      <p class="muted abo-n">${paid ? 'Een andere keuze gaat in bij de volgende betaling.' : 'Je betaalt pas als je een abonnement afsluit. Je keuze kun je altijd nog veranderen.'}</p></div>`;
  },
  bind(m) {
    $$('.abo-k', m).forEach(b => b.onclick = () => {
      Store.data.settings.plan = b.dataset.plan; Store.save(); Sound.click();
      $$('.abo-k', m).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      toast(`Gekozen: ${Abo.label(b.dataset.plan)}`);
    });
  }
};

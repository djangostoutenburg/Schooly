/* Schooly – e-mailaccounts, opslag op de server en de proefperiode van 14 dagen (via Supabase).
   Zonder ingevulde js/config.js werkt alles zoals eerst: alleen op dit apparaat. */
const Cloud = (() => {
  const cfg = window.SCHOOLY_CONFIG || {};
  const on = !!(cfg.supabaseUrl && cfg.supabaseKey && window.supabase && window.supabase.createClient);
  const C = {
    on, sb: null, user: null, status: null, ready: !on, pending: false, timer: null, notice: '',
    trialDays: cfg.trialDays || 14, price: cfg.price || '4,99',

    async init() {
      if (!on) return;
      this.sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      this.sb.auth.onAuthStateChange((ev, s) => {
        if (ev === 'PASSWORD_RECOVERY') { this.user = s && s.user; this.recovery = true; setTimeout(() => App.go('#/nieuw-wachtwoord'), 0); }
        if (ev === 'SIGNED_OUT') this.user = null;
      });
      try {
        const { data } = await this.sb.auth.getSession();
        const s = data && data.session;
        /* een link uit de mail (bevestigen of wachtwoord herstellen) laat ?code= in de adresbalk achter */
        if (location.search.includes('code=')) history.replaceState(null, '', location.pathname + location.hash);
        if (s) { this.user = s.user; if (!this.recovery) await this.afterLogin(true); }
      } catch (e) { /* geen verbinding: begin uitgelogd */ }
      this.ready = true;
      addEventListener('online', () => this.pending && this.flush());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
    },

    /* na inloggen: proefperiode controleren en de gegevens van het account ophalen */
    async afterLogin(quiet) {
      const st = await this.fetchStatus();
      if (!st || !st.access) { await this.signOut(true); this.notice = 'verlopen'; if (!quiet) throw new Error('verlopen'); return false; }
      await this.load();
      return true;
    },
    async fetchStatus() {
      const { data, error } = await this.sb.rpc('account_status');
      if (error) throw error;
      this.status = data || null; return this.status;
    },
    daysLeft() {
      if (!this.status) return null;
      const end = new Date(this.status.trial_ends_at).getTime(), now = this.status.now ? new Date(this.status.now).getTime() : Date.now();
      return Math.max(0, Math.ceil((end - now) / 864e5));
    },
    paid() { return !!(this.status && this.status.paid_until && new Date(this.status.paid_until) > new Date()); },

    async signUp(email, password) {
      const { data, error } = await this.sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      /* bestaat het e-mailadres al, dan geeft Supabase een gebruiker zonder identiteiten terug */
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error('User already registered');
      if (!data.session) return { confirm: true };
      this.user = data.user; await this.afterLogin(); return { confirm: false };
    },
    async signIn(email, password) {
      const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      this.user = data.user; await this.afterLogin();
    },
    async resetPassword(email) {
      const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (error) throw error;
    },
    async newPassword(password) {
      const { error } = await this.sb.auth.updateUser({ password });
      if (error) throw error;
      this.recovery = false; await this.afterLogin();
    },
    async signOut(silent) {
      await this.flush();
      try { await this.sb.auth.signOut({ scope: 'local' }); } catch (e) { }
      this.user = null; this.status = null; clearTimeout(this.timer); this.pending = false;
      Store.data = Store.empty(); Store.key = 'schooly_v1';
      if (!silent) App.go('#/welkom');
    },

    /* ---------- opslag ---------- */
    async load() {
      Store.key = 'schooly_u_' + this.user.id;
      let local = null; try { local = JSON.parse(localStorage.getItem(Store.key)); } catch (e) { }
      const { data, error } = await this.sb.from('app_data').select('data, updated_at').eq('user_id', this.user.id).maybeSingle();
      if (error) throw error;
      const remote = data && data.data && Array.isArray(data.data.profiles) ? data.data : null;
      /* niet opgeslagen wijzigingen van dit apparaat gaan voor */
      const useLocal = local && local._dirty && (!remote || (local._saved || 0) >= (remote._saved || 0));
      Store.data = Store.normalize(useLocal ? local : remote || local || Store.empty());
      Store.data.current = null;
      Store.save(true);
      /* nieuw account en er staan al spelers op dit apparaat (van zonder account)? aanbieden om ze mee te nemen */
      let old = null; try { old = JSON.parse(localStorage.getItem('schooly_v1')); } catch (e) { }
      if (!Store.data.profiles.length && old && old.profiles && old.profiles.length) this.offerImport = old;
      if (useLocal) this.queue(0);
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
        const { error } = await this.sb.from('app_data').upsert({ user_id: this.user.id, data });
        if (error) throw error;
        Store.data._dirty = false; Store.data._saved = data._saved; Store.save(true);
      } catch (e) {
        this.pending = true;
        /* geen toegang meer (proefperiode voorbij)? dan uitloggen */
        if (e && (e.code === '42501' || /row-level security/i.test(e.message || ''))) {
          const st = await this.fetchStatus().catch(() => null);
          if (st && !st.access) { this.pending = false; this.notice = 'verlopen'; await this.signOut(true); App.go('#/inloggen'); }
        }
      }
    }
  };
  return C;
})();

(() => {
  const MSG = [
    [/invalid login credentials/i, 'Het e-mailadres of het wachtwoord klopt niet.'],
    [/email not confirmed/i, 'Bevestig eerst je e-mailadres met de link in de mail die we je stuurden.'],
    [/already registered|already been registered|user already exists/i, 'Er is al een account met dit e-mailadres. Log in of kies "Wachtwoord vergeten".'],
    [/password.*(at least|characters|short)|weak password/i, 'Kies een wachtwoord van minstens 8 tekens.'],
    [/invalid.*email|email.*invalid|unable to validate email/i, 'Dit e-mailadres klopt niet.'],
    [/rate limit|too many/i, 'Te veel pogingen. Wacht een paar minuten en probeer het opnieuw.'],
    [/verlopen/, 'Je proefperiode van 14 dagen is voorbij. Met dit account kun je niet meer inloggen.'],
    [/fetch|network|load failed/i, 'Geen verbinding. Controleer je internet en probeer het opnieuw.']
  ];
  const nice = e => { const m = (e && (e.message || e.error_description)) || String(e); return (MSG.find(([r]) => r.test(m)) || [0, 'Er ging iets mis. Probeer het opnieuw.'])[1]; };
  const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  /* gezamenlijke opmaak van de schermen voor aanmelden en inloggen */
  function shell(m, { title, sub, body, foot = '' }) {
    m.innerHTML = `<div class="auth">
      <a class="auth-back" href="#/welkom"><i>${Art.icons.terug}</i>Terug</a>
      <div class="auth-card pop-in"><a class="auth-brand" href="#/welkom">${Art.owl('happy', 54)}<b>Schooly</b></a>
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
      title: 'Maak je account aan', sub: `Probeer Schooly ${Cloud.trialDays} dagen gratis. Je hoeft geen betaalgegevens in te vullen.`,
      body: `<ul class="auth-perks"><li>${Cloud.trialDays} dagen alles gratis</li><li>Daarna €${Cloud.price} per maand</li><li>Voortgang veilig in je account</li></ul>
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
    const expired = Cloud.notice === 'verlopen'; Cloud.notice = '';
    shell(m, {
      title: 'Inloggen', sub: 'Log in met het e-mailadres van je account.',
      body: `${expired ? `<div class="auth-note"><b>Je proefperiode is voorbij</b>De ${Cloud.trialDays} gratis dagen zijn om, dus met dit account kun je niet meer inloggen. Abonneren voor €${Cloud.price} per maand komt binnenkort.</div>` : ''}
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

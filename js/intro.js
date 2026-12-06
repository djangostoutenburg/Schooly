/* Slimzy – introductiefilmpjes: een korte animatie in een tabletje die per groep laat zien hoe oefenen gaat.
   Olli stelt zich voor, een handje tikt het goede antwoord aan, er komen munten en sterren, en je figuurtje danst.
   Alles is getekend en geanimeerd in de pagina zelf (geen videobestand): scherp op elk scherm en klein om te laden. */
const Intro = (() => {
  const look = (skin, hair, hc, shirt, extra = {}) => ({ skin: Art.SKIN[skin], hair, hairColor: Art.HAIRC[hc], shirt: Art.SHIRT[shirt], hat: null, glasses: null, pattern: null, ...extra });
  const FILMS = {
    3: { name: 'Groep 3 en 4', color: '#ff9f43', kid: look(1, 'staart', 3, 5), prize: { hat: 'kroon' }, scenes: [
      { k: 'hallo', cap: 'Hoi! Ik ben Olli. Ik help je bij het oefenen, en ik lees alles voor als je op de luidspreker tikt.' },
      { k: 'vraag', sub: 'Rekenen · groep 3', q: 'Hoeveel appels zie je?', pics: ['appel', 'appel', 'appel', 'appel'], opts: ['3', '4', '5'], good: 1, cap: 'Rekenen met plaatjes: tellen, erbij en eraf. Je tikt gewoon het goede antwoord aan.' },
      { k: 'vraag', sub: 'Taal · groep 4', q: 'Met welke letter begint dit woord?', pics: ['vis'], opts: ['m', 'v', 'k'], good: 1, cap: 'Letters en klanken oefenen, met een vrolijk plaatje bij elk woord.' },
      { k: 'munten', cap: 'Goed gedaan? Dan verdien je sterren en munten.' },
      { k: 'figuur', cap: 'Met je munten koop je leuke spullen voor je eigen figuurtje.' },
      { k: 'eind', cap: 'Elke dag een beetje oefenen, op je eigen niveau.' }] },
    5: { name: 'Groep 5 en 6', color: '#22b573', kid: look(3, 'krul', 0, 1), prize: { glasses: 'zon' }, scenes: [
      { k: 'hallo', cap: 'Hoi! Ik ben Olli. Samen oefenen we de tafels, spelling en lezen, op jouw tempo.' },
      { k: 'vraag', sub: 'Rekenen · groep 5', q: '6 × 7 = ?', opts: ['36', '42', '48'], good: 1, big: true, cap: 'Tafels oefenen tot je ze uit je hoofd kent. Gaat het goed, dan wordt het iets moeilijker.' },
      { k: 'vraag', sub: 'Spelling · groep 6', q: 'Welk woord is goed geschreven?', pics: ['hond'], opts: ['hont', 'hond'], good: 1, cap: 'Spelling met duidelijke uitleg als het een keer misgaat.' },
      { k: 'munten', cap: 'Bij elk goed antwoord verdien je sterren en munten.' },
      { k: 'figuur', cap: 'Koop er een bril, een hoed of een huisdier mee voor je figuurtje.' },
      { k: 'eind', cap: 'Wat nog lastig is, komt vanzelf nog een keer terug.' }] },
    7: { name: 'Groep 7 en 8', color: '#6c4ef2', kid: look(0, 'kort', 2, 2), prize: { hat: 'koptelefoon' }, scenes: [
      { k: 'hallo', cap: 'Hoi! Ik ben Olli. Ik help je met breuken, procenten, Engels en de doorstroomtoets.' },
      { k: 'vraag', sub: 'Rekenen · groep 7', q: 'Hoeveel is ¾ van 20?', opts: ['12', '15', '16'], good: 1, big: true, cap: 'Breuken en procenten, stap voor stap uitgelegd.' },
      { k: 'vraag', sub: 'Engels · groep 8', q: 'Wat betekent "library"?', pics: ['boek'], opts: ['winkel', 'bibliotheek', 'school'], good: 1, cap: 'Engelse woorden en zinnen, klaar voor de middelbare school.' },
      { k: 'toets', cap: 'Oefen voor de doorstroomtoets en zie per onderdeel hoe je ervoor staat.' },
      { k: 'munten', cap: 'En natuurlijk verdien je sterren en munten.' },
      { k: 'eind', cap: 'Spelend leren, met een plan dat bij jou past.' }] }
  };
  const coin = () => Art.icons.munt;
  const sceneHTML = (f, s, i) => {
    if (s.k === 'hallo') return `<div class="fs fs-hallo" data-i="${i}"><div class="f-burst"></div><span class="f-owl">${Art.owl('happy', 150)}</span><div class="f-bubble">Hoi! Ik ben <b>Olli</b></div><span class="f-wing"></span></div>`;
    if (s.k === 'vraag') return `<div class="fs fs-vraag" data-i="${i}"><div class="f-top"><span class="f-bar"><i></i></span><span class="f-coins"><i>${coin()}</i><b>25</b></span></div>
      <div class="f-card"><small>${s.sub}</small><b class="${s.big ? 'big' : ''}">${s.q}</b>${s.pics ? `<div class="f-pics">${s.pics.map((p, k) => `<span style="--d:${k * .12}s">${Pic(p)}</span>`).join('')}</div>` : ''}</div>
      <div class="f-opts">${s.opts.map((o, k) => `<span class="f-opt" data-k="${k}">${o}</span>`).join('')}</div>
      <span class="f-owl small">${Art.owl('think', 70)}</span><span class="f-star">${Ico.ster}</span></div>`;
    if (s.k === 'munten') return `<div class="fs fs-munten" data-i="${i}"><div class="f-burst"></div><span class="f-owl">${Art.owl('cheer', 130)}</span>
      <div class="f-total"><i>${coin()}</i><b>25</b></div>${Array.from({ length: 8 }, (_, k) => `<span class="f-fly" style="--a:${k * 45}deg;--d:${k * .08}s">${coin()}</span>`).join('')}
      <div class="f-stars">${[0, 1, 2].map(k => `<span style="--d:${.3 + k * .25}s">${Ico.ster}</span>`).join('')}</div></div>`;
    if (s.k === 'figuur') return `<div class="fs fs-figuur" data-i="${i}"><div class="f-burst soft"></div><div class="f-stage"><span class="f-kid">${Art.kid(f.kid, 150)}</span><span class="f-kid prize">${Art.kid({ ...f.kid, ...f.prize }, 150)}</span></div>
      <div class="f-shopcard"><span>${Art.kidHead({ ...f.kid, ...f.prize }, 54)}</span><b>Gekocht!</b></div></div>`;
    if (s.k === 'toets') return `<div class="fs fs-toets" data-i="${i}"><div class="f-card wide"><small>Doorstroomtoets oefenen</small><div class="f-chart">${[['Lezen', 82], ['Taal', 74], ['Rekenen', 88]].map(([n, v], k) => `<div><span style="--h:${v}%;--d:${.2 + k * .2}s"><em>${v}%</em></span><small>${n}</small></div>`).join('')}</div></div><span class="f-owl small">${Art.owl('wow', 80)}</span></div>`;
    return `<div class="fs fs-eind" data-i="${i}"><div class="f-burst"></div><span class="f-owl">${Art.owl('cheer', 130)}</span><b class="f-logo">Slimzy</b><small class="f-tag">Spelend leren · ${f.name}</small></div>`;
  };
  const LEN = { hallo: 3400, vraag: 4600, munten: 3200, figuur: 3600, toets: 3600, eind: 3200 };

  /* speelt een film af in een element; geeft een object terug om te stoppen */
  function play(host, g, opts = {}) {
    const f = FILMS[g] || FILMS[3];
    host.innerHTML = `<div class="film" style="--fc:${f.color}"><div class="film-screen">${f.scenes.map((s, i) => sceneHTML(f, s, i)).join('')}<span class="f-hand">${Ico.hand}</span></div></div>
      <div class="film-dots">${f.scenes.map(() => '<i><b></b></i>').join('')}</div><p class="film-cap" aria-live="polite"></p>`;
    const scr = $('.film-screen', host), hand = $('.f-hand', host), cap = $('.film-cap', host), dots = $$('.film-dots i', host);
    let i = -1, timers = [], dead = false, coins = 25;
    const later = (ms, fn) => timers.push(setTimeout(() => { if (!dead) fn(); }, ms));
    const snd = k => { if (opts.sound !== false) try { Sound[k] && Sound[k](); } catch (e) { } };
    const handTo = (el, tap) => {
      const a = scr.getBoundingClientRect(), r = el.getBoundingClientRect();
      hand.style.transform = `translate(${r.left - a.left + r.width * .5}px, ${r.top - a.top + r.height * .8}px)`;
      hand.classList.add('show'); if (tap) later(650, () => { hand.classList.add('tap'); later(220, () => hand.classList.remove('tap')); });
    };
    const count = (el, to) => { const from = coins; coins = to; const t0 = performance.now(); const step = () => { if (dead) return; const k = Math.min(1, (performance.now() - t0) / 700); el.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); }; step(); };
    const next = () => {
      i++; if (i >= f.scenes.length) { if (opts.loop) { i = -1; coins = 25; hand.classList.remove('show'); return next(); } opts.onEnd && opts.onEnd(); return; }
      const s = f.scenes[i], el = $(`.fs[data-i="${i}"]`, scr);
      $$('.fs', scr).forEach(x => x.classList.toggle('on', x === el));
      dots.forEach((d, k) => { d.classList.toggle('done', k < i); d.classList.toggle('now', k === i); d.style.setProperty('--t', LEN[f.scenes[k].k] + 'ms'); });
      cap.textContent = s.cap; hand.classList.remove('show');
      el.classList.remove('go', 'ok'); void el.offsetWidth; el.classList.add('go');
      $$('.f-coins b, .f-total b', el).forEach(b => b.textContent = coins);
      if (s.k === 'vraag') {
        const opt = $$('.f-opt', el)[s.good], bar = $('.f-bar i', el);
        bar.style.width = (25 + i * 15) + '%';
        later(1500, () => handTo(opt, true));
        later(2400, () => { opt.classList.add('good'); el.classList.add('ok'); snd('good'); bar.style.width = (40 + i * 15) + '%'; later(350, () => { count($('.f-coins b', el), coins + 10); snd('coin'); }); });
        later(3300, () => hand.classList.remove('show'));
      }
      if (s.k === 'munten') { later(500, () => { count($('.f-total b', el), coins + 30); snd('coin'); }); later(1300, () => snd('win')); }
      if (s.k === 'figuur') {
        const kids = $$('.f-kid', el);
        later(1300, () => { el.classList.add('ok'); snd('buy'); });
        later(1900, () => { try { Figuur.dance($('.kid', kids[1]) || kids[1].firstElementChild, 'spring'); } catch (e) { } });
      }
      later(LEN[s.k], next);
    };
    next();
    return { stop() { dead = true; timers.forEach(clearTimeout); }, again() { this.stop(); return play(host, g, opts); } };
  }

  /* groot filmscherm over de landingspagina heen, met knoppen om te beginnen */
  function open(g, onStart) {
    const f = FILMS[g] || FILMS[3];
    const box = document.createElement('div');
    box.className = 'film-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Introductiefilmpje ${f.name}`);
    box.innerHTML = `<div class="fm-in"><button class="fm-x" aria-label="Sluiten">${Art.icons.terug || ''}<span>Terug</span></button>
      <h2>Zo werkt Slimzy in ${f.name.toLowerCase()}</h2><div class="fm-film"></div>
      <div class="fm-btns"><button class="fm-again">Nog een keer</button><button class="fm-go">Begin met ${f.name.toLowerCase()}</button></div></div>`;
    document.body.appendChild(box); requestAnimationFrame(() => box.classList.add('on'));
    let film = play($('.fm-film', box), g, { onEnd: () => box.classList.add('ended') });
    const close = () => { film.stop(); box.classList.remove('on'); document.removeEventListener('keydown', esc); setTimeout(() => box.remove(), 300); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    $('.fm-x', box).onclick = close;
    box.onclick = e => { if (e.target === box) close(); };
    $('.fm-again', box).onclick = () => { box.classList.remove('ended'); film = film.again(); };
    $('.fm-go', box).onclick = () => { close(); onStart && onStart(); };
    return close;
  }
  return { FILMS, play, open };
})();

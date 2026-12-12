/* Slimzy – "Probeer het zelf" op de landingspagina: 5 vragen voor de gekozen groep, zonder account.
   Olli leest voor, een goed antwoord levert munten op, en aan het eind de score met een knop om gratis te proberen. */
const Demo = (() => {
  const RONDE = 5;
  const GROEPEN = [['12', 'Groep 1-2'], ['34', 'Groep 3-4'], ['56', 'Groep 5-6'], ['78', 'Groep 7-8']];
  const MEER = { appel: 'appels', ster: 'sterren', bal: 'ballen', vis: 'vissen', bloem: 'bloemen', koek: 'koeken' };
  const KLEUR = { rood: '#ff5a5f', blauw: '#4c9aff', geel: '#ffd32a', groen: '#22b573', paars: '#a259ff', oranje: '#ff9f43' };
  const sv = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`, L = 'stroke="#2d2550" stroke-width="4" stroke-linejoin="round"';
  const VORM = {
    cirkel: c => sv(`<circle cx="32" cy="32" r="22" fill="${c}" ${L}/><circle cx="24" cy="23" r="5" fill="#fff" opacity=".6"/>`),
    vierkant: c => sv(`<rect x="11" y="11" width="42" height="42" rx="6" fill="${c}" ${L}/><circle cx="21" cy="21" r="4" fill="#fff" opacity=".6"/>`),
    driehoek: c => sv(`<path d="M32 9 L56 53 H8Z" fill="${c}" ${L}/><circle cx="28" cy="30" r="4" fill="#fff" opacity=".6"/>`),
    ster: c => sv(`<path d="M32 7 l7.5 15.5 17 2.4 -12.3 12 3 16.9 L32 45.8 16.8 53.8l3-16.9 -12.3-12 17-2.4z" fill="${c}" ${L}/><circle cx="27" cy="25" r="3.5" fill="#fff" opacity=".6"/>`)
  };
  const bol = c => sv(`<circle cx="32" cy="32" r="22" fill="${c}" ${L}/><circle cx="24" cy="23" r="5" fill="#fff" opacity=".6"/>`);
  const getallen = (ok, n = 3, spread = 2, min = 0) => { const s = new Set([ok]); let t = 0; while (s.size < n && t++ < 50) { const v = ok + rnd(-spread, spread); if (v >= min && v !== ok) s.add(v); } return shuffle([...s]); };
  const num = (vak, q, say, ok, body = '', spread = 2, hint = '') => { const o = getallen(ok, 3, spread); return { vak, q, say: say || q, body, opts: o.map(String), ok: o.indexOf(ok), hint }; };
  const keuze = (vak, q, say, goed, fout, body = '', hint = '') => { const o = shuffle([goed, ...fout]); return { vak, q, say: say || q, body, opts: o, ok: o.indexOf(goed), hint }; };

  const GEN = {
    '12': [
      () => { const k = pick(Object.keys(MEER)), n = rnd(2, 5); return num('Tellen', `Hoeveel ${MEER[k]} zie je?`, '', n, objRow(n, k), 1, 'Tik met je vinger op elk plaatje en tel mee.'); },
      () => { const ks = shuffle(Object.keys(KLEUR)).slice(0, 3), k = ks[0], o = shuffle(ks); return { vak: 'Kleuren', q: `Welke bal is ${k}?`, say: `Tik op de ${k}e bal.`, body: '', opts: o.map(x => bol(KLEUR[x])), ok: o.indexOf(k), hint: `Zoek de kleur ${k}.`, plaat: true }; },
      () => { const vs = shuffle(Object.keys(VORM)).slice(0, 3), v = vs[0], o = shuffle(vs), c = shuffle(Object.values(KLEUR)); return { vak: 'Vormen', q: `Welke is een ${v}?`, say: `Welke vorm is een ${v}?`, body: '', opts: o.map((x, i) => VORM[x](c[i])), ok: o.indexOf(v), hint: v === 'cirkel' ? 'Een cirkel is helemaal rond.' : v === 'driehoek' ? 'Een driehoek heeft drie punten.' : v === 'vierkant' ? 'Een vierkant heeft vier gelijke kanten.' : 'Een ster heeft punten rondom.', plaat: true }; },
      () => { const k = pick(Object.keys(MEER)), ns = shuffle([1, 2, 3, 4, 5]).slice(0, 3), mx = Math.max(...ns); return { vak: 'Meer of minder', q: `Waar zijn de meeste ${MEER[k]}?`, say: '', body: '', opts: ns.map(n => objRow(n, k)), ok: ns.indexOf(mx), hint: 'Tel bij elk groepje hoeveel het er zijn.', plaat: true, rij: true }; }
    ],
    '34': [
      () => { const a = rnd(2, 12), b = rnd(1, 20 - a); return num('Rekenen', `${a} + ${b} = ?`, `Hoeveel is ${a} plus ${b}?`, a + b, '', 2, 'Begin bij het grootste getal en tel verder.'); },
      () => { const a = rnd(8, 20), b = rnd(1, a - 2); return num('Rekenen', `${a} − ${b} = ?`, `Hoeveel is ${a} min ${b}?`, a - b, '', 2, 'Tel terug vanaf het eerste getal.'); },
      () => { const k = pick(Object.keys(MEER)), n = rnd(6, 10); return num('Tellen', `Hoeveel ${MEER[k]} zie je?`, '', n, objRow(n, k), 1, 'Tel eerst een groepje van vijf, en dan verder.'); },
      () => { const n = rnd(9, 48); return num('Getallen', `Welk getal komt na ${n}?`, '', n + 1, '', 2, `Tel verder: ${n}, en dan?`); },
      () => { const [g, f] = pick([['maan', ['maam', 'mann']], ['vis', ['viz', 'fis']], ['boom', ['bohm', 'booom']], ['roos', ['rooz', 'roosz']], ['kip', ['kipp', 'kib']], ['bed', ['bedt', 'bedd']], ['huis', ['hius', 'hujs']]]); return keuze('Spelling', 'Welk woord is goed geschreven?', '', g, f, '', 'Zeg het woord langzaam en luister naar elke klank.'); }
    ],
    '56': [
      () => { const a = rnd(3, 9), b = rnd(3, 10); return num('Tafels', `${a} × ${b} = ?`, `Hoeveel is ${a} keer ${b}?`, a * b, '', 4, `Denk aan de tafel van ${b}: ${b}, ${2 * b}, ${3 * b}...`); },
      () => { const b = rnd(3, 9), u = rnd(3, 10); return num('Delen', `${b * u} : ${b} = ?`, `Hoeveel is ${b * u} gedeeld door ${b}?`, u, '', 2, `Hoe vaak past ${b} in ${b * u}? Denk aan de tafel van ${b}.`); },
      () => { const [g, f] = pick([['fiets', ['feits', 'fiest']], ['trein', ['trijn', 'tryn']], ['hond', ['hont', 'hondt']], ['paard', ['paart', 'paardt']], ['lachen', ['laggen', 'lachgen']], ['zwemmen', ['zwemen', 'swemmen']], ['ijsje', ['ijsjen', 'eisje']], ['koekje', ['koekjee', 'koecje']]]); return keuze('Spelling', 'Welk woord is goed geschreven?', '', g, f, '', 'Maak het woord langer of denk aan de regel, bijvoorbeeld hond en honden.'); },
      () => { const a = rnd(120, 480), b = rnd(110, 499 - (a % 100)); return num('Rekenen', `${a} + ${b} = ?`, `Hoeveel is ${a} plus ${b}?`, a + b, '', 20, 'Tel eerst de honderdtallen, dan de tientallen, dan de eenheden.'); }
    ],
    '78': [
      () => { const d = pick([2, 4, 5, 10]), x = d * rnd(3, 12); return num('Breuken', `Hoeveel is 1/${d} van ${x}?`, `Hoeveel is ${{ 2: 'de helft', 4: 'een kwart', 5: 'een vijfde', 10: 'een tiende' }[d]} van ${x}?`, x / d, '', 3, `Deel ${x} door ${d}.`); },
      () => { const p = pick([10, 25, 50]), x = (100 / p) * rnd(2, 12) * (p === 10 ? 1 : 2); return num('Procenten', `Hoeveel is ${p}% van ${x}?`, `Hoeveel is ${p} procent van ${x}?`, x * p / 100, '', 4, p === 10 ? 'Tien procent is een tiende deel: deel door 10.' : p === 25 ? 'Vijfentwintig procent is een kwart: deel door 4.' : 'Vijftig procent is de helft.'); },
      () => { const [nl, en, f] = pick([['hond', 'dog', ['cat', 'duck']], ['huis', 'house', ['horse', 'mouse']], ['boek', 'book', ['look', 'cook']], ['appel', 'apple', ['orange', 'pear']], ['school', 'school', ['scale', 'shoe']], ['vogel', 'bird', ['bear', 'fish']], ['zon', 'sun', ['moon', 'son']]]); const q = keuze('Engels', `Wat is '${nl}' in het Engels?`, `Wat is ${nl} in het Engels?`, en, f, '', 'Denk aan een liedje of spelletje in het Engels.'); q.en = true; return q; },
      () => { const a = rnd(23, 89), b = rnd(11, 19); return num('Rekenen', `${a} × ${b} = ?`, `Hoeveel is ${a} keer ${b}?`, a * b, '', 30, `Reken eerst ${a} × 10, en tel daar ${a} × ${b - 10} bij op.`); }
    ]
  };
  function ronde(g) {
    const gs = GEN[g], out = [];
    for (let i = 0; i < RONDE; i++) out.push(gs[i % gs.length]());
    return shuffle(out);
  }

  function section() {
    return `<section class="ln-blk ln-demo" id="lndemo"><div class="ln-in">
      <div class="dm-txt"><h2>Probeer het meteen</h2><p>Kies een groep en beantwoord ${RONDE} vragen. Zonder account, gewoon hier op de pagina. Tik op de luidspreker en Olli leest de vragen voor.</p></div>
      <div class="dm-box">
        <div class="dm-gr" role="tablist" aria-label="Kies een groep">${GROEPEN.map(([k, t]) => `<button role="tab" data-g="${k}" aria-selected="${k === '34'}" class="${k === '34' ? 'on' : ''}">${t}</button>`).join('')}</div>
        <div class="dm-card" id="dmcard" aria-live="polite"></div></div>
    </div></section>`;
  }
  function mount(m, NEW, app) {
    const card = $('#dmcard', m); if (!card) return () => { };
    let g = '34', vr = [], i = 0, goed = 0, munt = 0, pogingen = 0, praat = false, timer = 0;
    const lees = (btn) => { const q = vr[i]; if (!q) return; Speech.speak(q.say, q.en ? 'nl-NL' : 'nl-NL', .9, btn); };
    const start = () => { vr = ronde(g); i = 0; goed = 0; munt = 0; vraag(); };
    function vraag() {
      const q = vr[i]; pogingen = 0;
      const dots = vr.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'nu' : ''}"></i>`).join('');
      card.innerHTML = `<div class="dm-top"><span class="dm-dots" aria-label="Vraag ${i + 1} van ${RONDE}">${dots}</span><span class="dm-munt"><i>${Art.icons.munt}</i><b id="dmm">${munt}</b></span></div>
        <div class="dm-q"><span class="dm-owl" id="dmowl">${Art.owl('happy', 70)}</span><div class="dm-qt"><small>${q.vak}</small><b>${q.q}</b></div>
          <button class="dm-spk" id="dmspk" aria-label="Voorlezen">${Art.icons.speaker}</button></div>
        ${q.body ? `<div class="dm-body">${q.body}</div>` : ''}
        <div class="dm-opts${q.plaat ? ' plaat' : ''}${q.rij ? ' rij' : ''}">${q.opts.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div>
        <p class="dm-hint" id="dmhint"></p>`;
      $('#dmspk', card).onclick = e => { praat = true; lees(e.currentTarget); };
      $$('.dm-opts button', card).forEach(b => b.onclick = () => antwoord(b));
      if (praat && (g === '12' || g === '34')) setTimeout(() => lees($('#dmspk', card)), 250);
    }
    function antwoord(b) {
      const q = vr[i], k = +b.dataset.k, owl = $('#dmowl', card);
      if (k === q.ok) {
        b.classList.add('goed'); $$('.dm-opts button', card).forEach(x => x.disabled = true);
        const erbij = pogingen ? 5 : 10; if (!pogingen) goed++; munt += erbij;
        owl.innerHTML = Art.owl('cheer', 70); Sound.good(); setTimeout(() => Sound.coin(), 180);
        const mm = $('#dmm', card); mm.textContent = munt; mm.parentNode.classList.remove('pop'); void mm.offsetWidth; mm.parentNode.classList.add('pop');
        b.insertAdjacentHTML('beforeend', `<span class="dm-plus">+${erbij}</span>`);
        $('#dmhint', card).textContent = pick(['Goed zo!', 'Super!', 'Helemaal goed!', 'Knap gedaan!', 'Top!']);
        $('#dmhint', card).className = 'dm-hint ja';
        timer = setTimeout(() => { i++; if (i < vr.length) vraag(); else eind(); }, 1100);
      } else {
        pogingen++; b.classList.add('fout'); b.disabled = true; Sound.bad();
        owl.innerHTML = Art.owl('think', 70); b.classList.add('shake');
        const h = $('#dmhint', card); h.className = 'dm-hint';
        h.textContent = pogingen > 1 ? 'Bijna! Het goede antwoord licht nu op.' : 'Probeer het nog eens. ' + (q.hint || '');
        if (pogingen > 1) $$('.dm-opts button', card)[q.ok].classList.add('tip');
      }
    }
    function eind() {
      const sterren = goed >= RONDE ? 3 : goed >= RONDE - 1 ? 2 : goed >= 2 ? 1 : 0;
      card.innerHTML = `<div class="dm-eind pop-in"><span class="dm-eowl">${Art.owl(goed >= 3 ? 'cheer' : 'happy', 96)}</span>
        <div class="dm-st">${[0, 1, 2].map(s => `<i class="${s < sterren ? 'on' : ''}">${Art.icons.ster}</i>`).join('')}</div>
        <h3>${goed} van de ${RONDE} in één keer goed!</h3>
        <p class="dm-verd"><i>${Art.icons.munt}</i>Je verdiende <b>${munt} munten</b></p>
        <p>In Slimzy koop je met munten kleren voor je figuur, meubels voor je kamer en speeltijd in het Speelhuis. Er zijn nog honderden vragen en ${typeof GAMES !== 'undefined' ? GAMES.length : 13} spellen.</p>
        <div class="dm-ek"><a class="ln-yel big" href="${NEW}" id="dmnew">7 dagen gratis proberen</a><button class="btn" id="dmweer">${Ico.mini('herhaal')} Nog een keer</button></div></div>`;
      if (goed >= 3) Sound.good();
      $('#dmweer', card).onclick = () => { Sound.click(); start(); };
      if (!Cloud.on) $('#dmnew', card).onclick = e => { e.preventDefault(); app.quickStart(g === '12' ? 2 : +g[0]); };
    }
    $$('.dm-gr button', m).forEach(b => b.onclick = () => {
      g = b.dataset.g; Sound.click(); clearTimeout(timer); Speech.stop();
      $$('.dm-gr button', m).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      start();
    });
    start();
    return () => { clearTimeout(timer); };
  }
  return { section, mount, ronde, GEN };
})();

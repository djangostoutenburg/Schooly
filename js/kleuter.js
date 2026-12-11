/* Slimzy – kleuterstand (groep 1-2, ongeveer 4 tot 6 jaar).
   Alles wordt voorgelezen, er is geen tijdsdruk en een fout geeft alleen een zacht "probeer nog eens".
   Vijf spellen: puzzel, vormen en kleuren, tellen, wat hoort erbij en wat komt erna. */
const Kleuter = (() => {
  const O = '#2d2550';
  const isK = p => !!p && p.group <= 2;
  const rnd = n => Math.floor(Math.random() * n);
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = a => a[rnd(a.length)];
  const say = (t, btn) => { try { Speech.speak(t, 'nl-NL', .85, btn || null); } catch (e) { } };

  /* ---------- vormen in de Slimzy-stijl ---------- */
  const KLEUR = { rood: ['#ff5a5f', 'rode'], blauw: ['#4c9aff', 'blauwe'], geel: ['#ffd32a', 'gele'], groen: ['#2ecc71', 'groene'], paars: ['#a259ff', 'paarse'], oranje: ['#ff9f43', 'oranje'] };
  const VORM = { rondje: ['rondje', 'het'], vierkant: ['vierkant', 'het'], driehoek: ['driehoek', 'de'], ster: ['ster', 'de'], hart: ['hart', 'het'] };
  const starD = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  const VD = {
    rondje: f => `<circle cx="32" cy="32" r="24" fill="${f}"/><path d="M17 26 Q20 16 29 13 Q22 20 21 29Z" fill="#fff" opacity=".55" stroke="none"/>`,
    vierkant: f => `<rect x="10" y="10" width="44" height="44" rx="8" fill="${f}"/><path d="M16 26 Q16 16 26 16 Q20 20 20 28Z" fill="#fff" opacity=".55" stroke="none"/>`,
    driehoek: f => `<path d="M32 7 L58 54 H6Z" fill="${f}"/><path d="M28 20 L20 36 Q22 28 28 20Z" fill="#fff" opacity=".6" stroke="#fff" stroke-width="3"/>`,
    ster: f => `<path d="${starD(32, 34, 27)}" fill="${f}"/><path d="M26 24 L29 18 L30 26Z" fill="#fff" opacity=".6" stroke="none"/>`,
    hart: f => `<path d="M32 56 C 12 42 4 32 6 22 C 8 12 22 8 32 20 C 42 8 56 12 58 22 C 60 32 52 42 32 56Z" fill="${f}"/><path d="M13 22 Q14 15 22 14 Q16 18 16 25Z" fill="#fff" opacity=".55" stroke="none"/>`
  };
  const vorm = (v, k, cls = '') => `<svg viewBox="0 0 64 64" class="kv ${cls}" aria-hidden="true"><g stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${VD[v](KLEUR[k][0])}</g></svg>`;

  /* ---------- de spellen ---------- */
  const SPELLEN = [
    { id: 'puzzel', naam: 'Puzzel', sub: 'Leg de stukjes op hun plek', c: '#ff8c2b', ic: () => Pic('leeuw'), rondes: 3 },
    { id: 'vormen', naam: 'Vormen en kleuren', sub: 'Tik op de goede vorm', c: '#4c9aff', ic: () => vorm('ster', 'geel'), rondes: 6 },
    { id: 'tellen', naam: 'Tellen', sub: 'Hoeveel zie je er?', c: '#22b573', ic: () => Pic('appel'), rondes: 6 },
    { id: 'hoort', naam: 'Wat hoort erbij?', sub: 'Zoek wat bij elkaar past', c: '#e84393', ic: () => Pic('sleutel'), rondes: 6 },
    { id: 'patroon', naam: 'Wat komt erna?', sub: 'Maak het rijtje af', c: '#a259ff', ic: () => vorm('rondje', 'rood') + vorm('rondje', 'blauw', 'kv-2'), rondes: 5 }
  ];

  /* ---------- beginscherm voor kleuters ---------- */
  function home(m) {
    const p = Store.profile, dp = dayPart(), st = p.kleuter || {};
    m.innerHTML = `<div class="kh">
      <button class="kh-owl" id="khowl" aria-label="Laat Olli praten">${Art.owl('cheer', 110)}<span class="kh-speech"><b>${dp.greet} ${esc(p.name)}!</b><span>Kies een spelletje.</span><i>${Art.icons.speaker}</i></span></button>
      <div class="kh-grid">${SPELLEN.map((s, i) => `<a class="kh-tile" href="#/kleuter/${s.id}" style="--c:${s.c};--i:${i}"><span class="kh-ic">${s.ic()}</span><b>${s.naam}</b><small>${s.sub}</small>${st[s.id] ? `<em>${Ico.mini('ster')} ${st[s.id].n}x gespeeld</em>` : ''}</a>`).join('')}</div>
      <div class="kh-more"><a class="quest small" href="#/shop"><span class="q-ic">${Art.icons.figuur}</span><span class="q-txt"><b>Mijn figuur</b><small>Koop leuke spullen met je munten</small></span></a>
      <a class="quest small" href="#/badges"><span class="q-ic">${Art.icons.prijzen}</span><span class="q-txt"><b>Mijn prijzen</b><small>${p.badges.length} verdiend</small></span></a></div>
    </div>`;
    const btn = $('#khowl', m), talk = () => say(`${dp.greet} ${p.name}! Welk spelletje wil je doen? Je kunt kiezen uit: ${SPELLEN.map(s => s.naam).join(', ')}.`, btn);
    btn.onclick = () => { if (Speech.busy) Speech.stop(); else talk(); };
    App.say = talk;
    $$('.kh-tile', m).forEach(a => a.addEventListener('click', () => { Sound.click(); try { Speech.unlock(); } catch (e) { } }));
  }

  /* ---------- één spel: rondes, voorlezen, belonen ---------- */
  function view(m, id) {
    const s = SPELLEN.find(x => x.id === id);
    if (!s) return App.go('#/home');
    const p = Store.profile; let ronde = 0, goedEerst = 0, dicht = false;
    m.innerHTML = `<div class="kg" style="--c:${s.c}">
      <div class="kg-top"><a class="round-btn" href="#/home" aria-label="Terug">${Art.icons.terug}</a>
        <div class="kg-dots">${Array.from({ length: s.rondes }, (_, i) => `<i data-d="${i}"></i>`).join('')}</div>
        <button class="round-btn" id="kgsay" aria-label="Nog een keer voorlezen">${Art.icons.speaker}</button></div>
      <h1 class="kg-q" id="kgq"></h1><div class="kg-stage" id="kgs"></div></div>`;
    const stage = $('#kgs', m), q = $('#kgq', m), sayBtn = $('#kgsay', m);
    let vraag = '';
    const vraagZeg = t => { vraag = t; q.textContent = t; say(t, sayBtn); };
    sayBtn.onclick = () => say(vraag, sayBtn);
    App.cleanup = () => { dicht = true; };
    /* een rondje: fout → zacht opnieuw proberen, goed → volgende */
    let fout = false;
    const ctx = {
      stage, vraag: vraagZeg,
      fout(el) { fout = true; try { Sound.tone(330, .12, 'sine', .07); } catch (e) { } if (el) { el.classList.remove('kg-nee'); void el.offsetWidth; el.classList.add('kg-nee'); } say(one(['Probeer nog eens.', 'Bijna! Kijk nog eens goed.', 'Nog een keer proberen.'])); },
      goed(el, extra) {
        if (!fout) goedEerst++;
        Sound.good(); if (el) el.classList.add('kg-ja');
        const d = $(`.kg-dots i[data-d="${ronde}"]`, m); if (d) d.classList.add('on');
        say((extra ? extra + ' ' : '') + one(['Goed zo!', 'Super!', 'Knap gedaan!', 'Ja, dat klopt!', 'Hoera!']));
        setTimeout(() => { if (!dicht) volgende(); }, extra ? 2300 : 1300);
      }
    };
    const volgende = () => {
      ronde++; fout = false;
      if (ronde >= s.rondes) return klaar();
      stage.innerHTML = ''; SPEL[s.id](ctx, ronde, s.rondes);
    };
    const klaar = () => {
      const munten = 6 + goedEerst * 2;
      const k = p.kleuter || (p.kleuter = {}); const r = k[s.id] || (k[s.id] = { n: 0, goed: 0, rondes: 0 });
      r.n++; r.goed += goedEerst; r.rondes += s.rondes; r.last = today();
      const day = App.day(); day.q += s.rondes; day.r += goedEerst;
      p.gamesPlayed = p.gamesPlayed || {}; p.gamesPlayed['k-' + s.id] = (p.gamesPlayed['k-' + s.id] || 0) + 1;
      p.daily = today();
      App.addReward(munten, 15);
      try { App.checkBadges(); } catch (e) { }
      Sound.win();
      const sterren = goedEerst >= s.rondes - 1 ? 3 : goedEerst >= s.rondes / 2 ? 2 : 1;
      q.textContent = '';
      stage.innerHTML = `<div class="kg-klaar pop-in">${Art.owl('cheer', 130)}<h2>Goed gedaan, ${esc(p.name)}!</h2>
        <div class="kg-sterren">${[0, 1, 2].map(i => `<span class="${i < sterren ? 'on' : ''}" style="--i:${i}">${vorm('ster', i < sterren ? 'geel' : 'paars')}</span>`).join('')}</div>
        <p class="kg-munt"><i>${Art.icons.munt}</i> +${munten} munten</p>
        <div class="kg-knop"><button class="btn primary big" id="kgweer">Nog een keer</button><a class="btn big" href="#/home">Ander spelletje</a></div></div>`;
      say(`Goed gedaan ${p.name}! Je krijgt ${munten} munten.`);
      $('#kgweer', m).onclick = () => App.route();
    };
    ronde = -1; volgende();
  }

  /* ---------- 1. puzzel ---------- */
  const PUZ = [['leeuw', '#ffe7b8'], ['olifant', '#dff1ff'], ['koe', '#e5f9dc'], ['kikker', '#fff3c4'], ['uil', '#efe6ff'], ['vos', '#e2f6ff'], ['beer', '#ffe9f0'], ['trein', '#eaf7e2'], ['boot', '#d9f0ff'], ['huis', '#fff0d6'], ['vlinder', '#fff7d1'], ['schildpad', '#e6f6ff'], ['taart', '#f2ecff'], ['varken', '#e9fbe7']];
  const puzUrl = (w, bg) => 'url("data:image/svg+xml,' + encodeURIComponent(Pic(w).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<g ', `<rect width="64" height="64" fill="${bg}"/><g `)) + '")';
  function puzzel(c, r) {
    const n = r < 2 ? 2 : 3, [w, bg] = one(PUZ), url = puzUrl(w, bg), naam = w;
    c.vraag(n === 2 ? 'Maak de puzzel. Sleep de stukjes naar de goede plek.' : 'Nu een grotere puzzel. Sleep de stukjes op hun plek.');
    const pos = i => `${(i % n) / (n - 1) * 100}% ${Math.floor(i / n) / (n - 1) * 100}%`;
    c.stage.innerHTML = `<div class="kp" style="--n:${n}"><div class="kp-bord" style="--img:${url.replace(/"/g, '&quot;')}">${Array.from({ length: n * n }, (_, i) => `<div class="kp-plek" data-i="${i}"></div>`).join('')}</div>
      <div class="kp-bak">${shuf([...Array(n * n).keys()]).map(i => `<button class="kp-stuk" data-i="${i}" style="background-image:${url.replace(/"/g, '&quot;')};background-position:${pos(i)}" aria-label="Puzzelstukje"></button>`).join('')}</div></div>`;
    let gekozen = null, over = n * n;
    const plaats = (stuk, plek) => {
      if (stuk.dataset.i !== plek.dataset.i) { c.fout(stuk); return false; }
      plek.style.backgroundImage = stuk.style.backgroundImage; plek.style.backgroundPosition = stuk.style.backgroundPosition; plek.classList.add('vol');
      stuk.classList.add('weg'); stuk.disabled = true; gekozen = null; Sound.pop();
      if (--over === 0) { $('.kp', c.stage).classList.add('af'); c.goed(null, `Kijk, het is een ${naam}!`); }
      return true;
    };
    $$('.kp-plek', c.stage).forEach(pl => pl.onclick = () => { if (gekozen && !pl.classList.contains('vol')) { plaats(gekozen, pl); $$('.kp-stuk', c.stage).forEach(x => x.classList.remove('kies')); } });
    $$('.kp-stuk', c.stage).forEach(st => {
      st.onpointerdown = e => {
        if (st.disabled) return; e.preventDefault();
        const x0 = e.clientX, y0 = e.clientY; let moved = false;
        st.setPointerCapture(e.pointerId);
        st.onpointermove = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) > 8) { moved = true; st.classList.add('sleep'); } if (moved) st.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`; };
        st.onpointerup = st.onpointercancel = ev => {
          st.onpointermove = st.onpointerup = st.onpointercancel = null; st.classList.remove('sleep');
          if (!moved) { const was = gekozen === st; $$('.kp-stuk', c.stage).forEach(x => x.classList.remove('kies')); gekozen = was ? null : st; if (!was) { st.classList.add('kies'); Sound.click(); } st.style.transform = ''; return; }
          st.style.visibility = 'hidden'; const onder = document.elementFromPoint(ev.clientX, ev.clientY); st.style.visibility = '';
          const plek = onder && onder.closest && onder.closest('.kp-plek');
          st.style.transform = '';
          if (plek && !plek.classList.contains('vol')) plaats(st, plek);
        };
      };
    });
  }

  /* ---------- 2. vormen en kleuren ---------- */
  function vormen(c, r) {
    const vs = Object.keys(VORM), ks = Object.keys(KLEUR);
    const soort = r < 2 ? 'vorm' : r < 4 ? 'kleur' : 'beide';
    let doel, opties = [], tekst;
    if (soort === 'vorm') {
      const kies = shuf(vs).slice(0, 4); doel = [kies[0], one(ks)];
      opties = kies.map(v => [v, one(ks)]); opties[0] = doel;
      tekst = `Tik op ${VORM[doel[0]][1]} ${VORM[doel[0]][0]}.`;
    } else if (soort === 'kleur') {
      const kies = shuf(ks).slice(0, 4), v = one(vs); doel = [v, kies[0]];
      opties = kies.map(k => [one(vs), k]); opties[0] = doel;
      tekst = `Tik op de kleur ${doel[1]}.`;
    } else {
      doel = [one(vs), one(ks)]; const set = new Set([doel.join()]); opties = [doel];
      const bijna = [[doel[0], one(ks.filter(k => k !== doel[1]))], [one(vs.filter(v => v !== doel[0])), doel[1]]];
      bijna.forEach(o => { if (!set.has(o.join())) { set.add(o.join()); opties.push(o); } });
      while (opties.length < 4) { const o = [one(vs), one(ks)]; if (!set.has(o.join())) { set.add(o.join()); opties.push(o); } }
      tekst = `Tik op ${VORM[doel[0]][1]} ${KLEUR[doel[1]][1]} ${VORM[doel[0]][0]}.`;
    }
    c.vraag(tekst);
    c.stage.innerHTML = `<div class="kk">${shuf(opties).map(([v, k]) => `<button class="kk-k" data-ok="${(soort === 'vorm' ? v === doel[0] : soort === 'kleur' ? k === doel[1] : v === doel[0] && k === doel[1]) ? 1 : 0}" aria-label="${KLEUR[k][1]} ${VORM[v][0]}">${vorm(v, k)}</button>`).join('')}</div>`;
    $$('.kk-k', c.stage).forEach(b => b.onclick = () => { if (b.dataset.ok === '1') { $$('.kk-k', c.stage).forEach(x => x.disabled = true); c.goed(b); } else c.fout(b); });
  }

  /* ---------- 3. tellen ---------- */
  const TEL = [['appel', 'appels'], ['eend', 'eendjes'], ['vis', 'visjes'], ['ster', 'sterren'], ['ballon', 'ballonnen'], ['bal', 'ballen'], ['aardbei', 'aardbeien'], ['bij', 'bijtjes'], ['lieveheersbeestje', 'lieveheersbeestjes'], ['vlinder', 'vlinders'], ['kikker', 'kikkers'], ['peer', 'peren']];
  function tellen(c, r) {
    const max = r < 2 ? 5 : r < 4 ? 7 : 10, n = 1 + rnd(max), [w, mv] = one(TEL);
    c.vraag(`Hoeveel ${mv} zie je? Tel maar mee.`);
    const set = new Set([n]); while (set.size < 3) { const x = n + one([-2, -1, 1, 2]); if (x >= 1 && x <= 10) set.add(x); }
    c.stage.innerHTML = `<div class="kt"><div class="kt-veld">${Array.from({ length: n }, (_, i) => `<button class="kt-ding" style="--i:${i}" aria-label="${w}">${Pic(w)}</button>`).join('')}</div>
      <div class="kt-knop">${shuf([...set]).map(x => `<button class="kt-n" data-n="${x}"><b>${x}</b><span>${Array.from({ length: x }, () => '<i></i>').join('')}</span></button>`).join('')}</div></div>`;
    /* tikken op een plaatje telt hardop mee */
    let teller = 0; const WOORD = ['een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
    $$('.kt-ding', c.stage).forEach(d => d.onclick = () => { if (d.classList.contains('geteld')) return; d.classList.add('geteld'); d.dataset.t = ++teller; Sound.pop(); say(WOORD[teller - 1]); });
    $$('.kt-n', c.stage).forEach(b => b.onclick = () => { if (+b.dataset.n === n) { $$('.kt-n', c.stage).forEach(x => x.disabled = true); c.goed(b, `Het zijn er ${WOORD[n - 1]}.`); } else c.fout(b); });
  }

  /* ---------- 4. wat hoort erbij ---------- */
  const HOORT = [
    ['muis', 'de muis', 'kaas', 'De muis eet graag kaas.'], ['konijn', 'het konijn', 'wortel', 'Het konijn eet een wortel.'], ['koe', 'de koe', 'melk', 'De koe geeft melk.'],
    ['bij', 'de bij', 'roos', 'De bij vliegt naar de bloem.'], ['maan', 'de maan', 'ster', 'De maan en de sterren zie je in de nacht.'], ['taart', 'de taart', 'cadeau', 'Een taart en een cadeau: het is feest!'],
    ['hond', 'de hond', 'bal', 'De hond speelt met de bal.'], ['sleutel', 'de sleutel', 'huis', 'Met de sleutel maak je het huis open.'], ['vogel', 'de vogel', 'boom', 'De vogel woont in de boom.'],
    ['regenboog', 'de regenboog', 'zon', 'Een regenboog zie je als de zon schijnt na de regen.'], ['bed', 'het bed', 'maan', 'Als de maan schijnt, ga je naar bed.'], ['vis', 'de vis', 'boot', 'De vis en de boot zijn allebei in het water.']
  ];
  function hoort(c) {
    const [a, de, b, uitleg] = one(HOORT), mis = { maan: ['zon', 'bed'], regenboog: ['ster', 'maan'], bed: ['ster'], taart: ['ballon'] };
    const anders = shuf(HOORT.map(x => x[2]).filter(x => x !== b && x !== a && !(mis[a] || []).includes(x))).slice(0, 2);
    c.vraag(`Wat hoort bij ${de}?`);
    c.stage.innerHTML = `<div class="kh2"><div class="kh2-a pop-in">${Pic(a)}</div><div class="kh2-plus">+</div><div class="kh2-k">${shuf([b, ...anders]).map(x => `<button class="kh2-o" data-ok="${x === b ? 1 : 0}" aria-label="${x}">${Pic(x)}</button>`).join('')}</div></div>`;
    $$('.kh2-o', c.stage).forEach(o => o.onclick = () => { if (o.dataset.ok === '1') { $$('.kh2-o', c.stage).forEach(x => x.disabled = true); c.goed(o, uitleg); } else c.fout(o); });
  }

  /* ---------- 5. wat komt erna ---------- */
  function patroon(c, r) {
    const PAT = r < 2 ? ['ab'] : r < 4 ? ['ab', 'aab', 'abb'] : ['abc', 'aab', 'abb', 'abc'];
    const p = one(PAT), soort = rnd(2) ? 'kleur' : 'plaatje';
    const kies = soort === 'kleur' ? shuf(Object.keys(KLEUR)).slice(0, 4).map(k => vorm('rondje', k)) : shuf(['appel', 'banaan', 'peer', 'aardbei', 'ster', 'maan', 'vis', 'eend', 'bal', 'ballon']).slice(0, 4).map(w => Pic(w));
    const idx = { a: 0, b: 1, c: 2 }, rij = [];
    for (let i = 0; rij.length < (p.length === 2 ? 5 : p.length === 3 ? 7 : 7); i++) rij.push(idx[p[i % p.length]]);
    const volg = idx[p[rij.length % p.length]];
    const opties = shuf([...new Set([volg, ...shuf([0, 1, 2, 3].filter(x => x !== volg)).slice(0, 2)])]);
    c.vraag('Wat komt er nu? Maak het rijtje af.');
    c.stage.innerHTML = `<div class="kr"><div class="kr-rij">${rij.map((x, i) => `<span class="kr-d" style="--i:${i}">${kies[x]}</span>`).join('')}<span class="kr-d kr-vraag" id="krv">?</span></div>
      <div class="kr-k">${opties.map(x => `<button class="kr-o" data-ok="${x === volg ? 1 : 0}" data-x="${x}">${kies[x]}</button>`).join('')}</div></div>`;
    $$('.kr-o', c.stage).forEach(o => o.onclick = () => { if (o.dataset.ok === '1') { const v = $('#krv', c.stage); v.innerHTML = kies[volg]; v.classList.add('vol'); $$('.kr-o', c.stage).forEach(x => x.disabled = true); c.goed(o); } else c.fout(o); });
  }

  const SPEL = { puzzel, vormen, tellen, hoort, patroon };

  /* ---------- samenvatting voor het ouderportaal ---------- */
  function ouders(p) {
    const st = p.kleuter || {}, gespeeld = SPELLEN.filter(s => st[s.id]);
    return `<section class="panel k-ouder"><h2>Kleuterspelletjes</h2>
      ${gespeeld.length ? `<div class="k-ouder-l">${SPELLEN.map(s => { const r = st[s.id]; const pct = r && r.rondes ? Math.round(r.goed / r.rondes * 100) : 0; return `<div class="k-ouder-r" style="--c:${s.c}"><span class="kh-ic">${s.ic()}</span><b>${s.naam}</b><small>${r ? `${r.n}x gespeeld · ${pct}% in één keer goed` : 'Nog niet gespeeld'}</small><span class="k-bar"><i style="width:${pct}%"></i></span></div>`; }).join('')}</div>` : '<p class="muted">Nog geen spelletjes gespeeld. Bij de kleuterstand wordt alles voorgelezen en is er geen tijdsdruk.</p>'}
    </section>`;
  }

  return { isK, home, view, ouders, SPELLEN };
})();

/* kleuters krijgen hun eigen beginscherm (zonder de onderdelen voor groep 3 t/m 8) */
(() => {
  const _home = App.vHome;
  App.vHome = function (m) { return Kleuter.isK(Store.profile) ? Kleuter.home(m) : _home.call(this, m); };
  App.vKleuter = function (m, id) { return Kleuter.view(m, id); };
  const _nav = App.setNav;
  App.setNav = function (view) {
    _nav.call(this, view);
    const k = Kleuter.isK(Store.profile), a = $('#navwrap a[data-v="games"]'); if (a) a.style.display = k ? 'none' : '';
    const h = $('#navwrap a[data-v="home"] span'); if (h) h.textContent = k ? 'Spelletjes' : 'Kaart';
  };
  /* in het ouderportaal: overzicht van de kleuterspelletjes */
  const _par = App.vParents;
  App.vParents = function (m) {
    const r = _par.apply(this, arguments), p = Store.profile;
    if (p && Kleuter.isK(p)) {
      const pane = $('.pt-pane[data-pane="overzicht"]', m);
      if (pane && !$('.k-ouder', pane)) pane.insertAdjacentHTML('afterbegin', Kleuter.ouders(p));
    }
    return r;
  };
})();

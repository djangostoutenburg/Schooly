/* Slimzy – kleuterstand (groep 1-2, ongeveer 4 tot 6 jaar).
   Alles wordt voorgelezen, er is geen tijdsdruk en een fout geeft alleen een zacht "probeer nog eens".
   Veertien spelletjes, elke dag een spelletje, kleurplaat en woord van de dag, en een dagopdracht.
   Plaatjes komen niet snel terug (kleuterSeen) en het spel wordt moeilijker naarmate het kind het vaker speelt. */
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
    { id: 'puzzel', naam: 'Puzzel', sub: 'Leg de stukjes op hun plek', c: '#ff8c2b', ic: () => Pic('leeuw'), rondes: 3, groep: 'kijk' },
    { id: 'memory', naam: 'Memory', sub: 'Zoek twee dezelfde', c: '#00a3a3', ic: () => Pic('eend'), rondes: 1, munt: 14, groep: 'kijk' },
    { id: 'schaduw', naam: 'Schaduw zoeken', sub: 'Van wie is de schaduw?', c: '#5a4fcf', ic: () => `<span class="ks-ic">${Pic('kat')}</span>`, rondes: 6, groep: 'kijk' },
    { id: 'vormen', naam: 'Vormen en kleuren', sub: 'Tik op de goede vorm', c: '#4c9aff', ic: () => vorm('ster', 'geel'), rondes: 6, groep: 'kijk' },
    { id: 'kleurplaat', naam: 'Kleurplaat', sub: 'Kleur een mooie tekening', c: '#ff5a8a', ic: () => vorm('hart', 'rood'), rondes: 1, munt: 12, groep: 'maak' },
    { id: 'tellen', naam: 'Tellen', sub: 'Hoeveel zie je er?', c: '#22b573', ic: () => Pic('appel'), rondes: 6, groep: 'tel' },
    { id: 'cijfers', naam: 'Cijfers', sub: 'Tik op het goede cijfer', c: '#ff9f43', ic: () => `<b class="kcf-ic">3</b>`, rondes: 6, groep: 'tel' },
    { id: 'meer', naam: 'Waar zijn er meer?', sub: 'Meer of minder', c: '#0abde3', ic: () => Pic('aardbei'), rondes: 6, groep: 'tel' },
    { id: 'grootklein', naam: 'Groot en klein', sub: 'Welke is het grootst?', c: '#8e5cd9', ic: () => `<span class="kgk-ic">${Pic('olifant')}${Pic('muis')}</span>`, rondes: 6, groep: 'tel' },
    { id: 'patroon', naam: 'Wat komt erna?', sub: 'Maak het rijtje af', c: '#a259ff', ic: () => vorm('rondje', 'rood') + vorm('rondje', 'blauw', 'kv-2'), rondes: 5, groep: 'tel' },
    { id: 'hoort', naam: 'Wat hoort erbij?', sub: 'Zoek wat bij elkaar past', c: '#e84393', ic: () => Pic('sleutel'), rondes: 6, groep: 'denk' },
    { id: 'nietbij', naam: 'Wat hoort er niet bij?', sub: 'Eén is anders', c: '#d35400', ic: () => Pic('banaan'), rondes: 6, groep: 'denk' },
    { id: 'sorteren', naam: 'Opruimen', sub: 'Leg alles in de goede mand', c: '#27ae60', ic: () => Pic('druif'), rondes: 6, groep: 'denk' },
    { id: 'letters', naam: 'Letters', sub: 'Met welke letter begint het?', c: '#e056fd', ic: () => `<b class="kcf-ic kl-ic">b</b>`, rondes: 6, groep: 'taal' }
  ];
  const GROEPEN = [['kijk', 'Kijken en puzzelen'], ['tel', 'Tellen en rekenen'], ['denk', 'Nadenken'], ['taal', 'Letters'], ['maak', 'Zelf maken']];
  const HET = ['huis', 'konijn', 'paard', 'varken', 'schaap', 'bed', 'boek', 'ei', 'ijsje'];
  const lw = w => (HET.includes(w) ? 'het ' : 'de ') + w;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- elke dag iets nieuws ---------- */
  const dagNr = () => Math.floor(new Date(today() + 'T12:00:00').getTime() / 864e5);
  const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const dagKeuze = (key, list) => list[(dagNr() + hash(key)) % list.length];
  const WOORDEN = ['appel', 'hond', 'kat', 'vis', 'zon', 'maan', 'boom', 'huis', 'auto', 'trein', 'boot', 'eend', 'koe', 'kikker', 'leeuw', 'olifant', 'uil', 'vlinder', 'banaan', 'aardbei', 'taart', 'ballon', 'ster', 'regenboog', 'fiets', 'konijn', 'schildpad', 'bij', 'slak', 'vos', 'beer', 'paard', 'tulp', 'kroon', 'sleutel', 'peer', 'druif', 'wortel', 'melk', 'kaas'];
  const dagSpel = () => SPELLEN[(dagNr() * 5 + 3) % SPELLEN.length];
  const dagWoord = () => dagKeuze('woord', WOORDEN);
  const DAGDOEL = 3, DAGBONUS = 25;
  const dag = p => { const d = p.kleuterDag; return d && d.d === today() ? d : (p.kleuterDag = { d: today(), spellen: [], beloond: false }); };
  /* nooit twee keer kort na elkaar hetzelfde plaatje: wat het kind al zag, komt pas later terug */
  function vers(p, key, list, n) {
    const seen = (p.kleuterSeen || (p.kleuterSeen = {}))[key] || [], keep = Math.max(0, Math.floor(list.length * .6) - n);
    const nieuw = shuf(list.filter(x => !seen.includes(x))), uit = (nieuw.length >= n ? nieuw : [...nieuw, ...shuf(list.filter(x => !nieuw.includes(x)))]).slice(0, n);
    p.kleuterSeen[key] = [...uit, ...seen.filter(x => !uit.includes(x))].slice(0, keep);
    return uit;
  }
  const niveau = (p, id) => { const r = (p.kleuter || {})[id]; return !r ? 1 : Math.min(3, 1 + Math.floor((r.n || 0) / 3)); };

  /* ---------- beginscherm voor kleuters ---------- */
  function home(m) {
    const p = Store.profile, dp = dayPart(), st = p.kleuter || {}, d = dag(p), ds = dagSpel(), dw = dagWoord(), kpn = dagKeuze('kp', Object.keys(KP));
    const tegel = (s, i) => `<a class="kh-tile ${s.id === ds.id ? 'vandaag' : ''}" href="#/kleuter/${s.id}" style="--c:${s.c};--i:${i}">${s.id === ds.id ? '<i class="kh-tag">2x munten</i>' : !st[s.id] ? '<i class="kh-tag nieuw">Nieuw</i>' : ''}<span class="kh-ic">${s.ic()}</span><b>${s.naam}</b><small>${s.sub}</small>${st[s.id] ? `<em>${Ico.mini('ster')} ${st[s.id].n}x gespeeld</em>` : ''}</a>`;
    m.innerHTML = `<div class="kh">
      <button class="kh-owl" id="khowl" aria-label="Laat Olli praten">${Art.owl('cheer', 110)}<span class="kh-speech"><b>${dp.greet} ${esc(p.name)}!</b><span>Kies een spelletje.</span><i>${Art.icons.speaker}</i></span></button>
      <section class="kh-dag"><h2>Vandaag</h2><div class="kh-dag-l">
        <a class="kd-kaart" href="#/kleuter/${ds.id}" style="--c:${ds.c}"><span class="kh-ic">${ds.ic()}</span><span><small>Spelletje van de dag</small><b>${ds.naam}</b><em>Dubbele munten</em></span></a>
        <a class="kd-kaart" href="#/kleuter/kleurplaat/dag" style="--c:#ff5a8a"><span class="kh-ic kd-kp"><svg viewBox="0 0 200 200"><g stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${kpTeken(KP[kpn][1])}</g></svg></span><span><small>Kleurplaat van de dag</small><b>${cap(KP[kpn][0].replace(/^(de|het) /, ''))}</b><em>Elke dag een andere</em></span></a>
        <button class="kd-kaart" id="kdwoord" style="--c:#4c9aff"><span class="kh-ic">${Pic(dw)}</span><span><small>Woord van de dag</small><b>${dw}</b><em>Tik om te luisteren</em></span></button>
        <div class="kd-kaart kd-doel ${d.beloond ? 'af' : ''}" style="--c:#ffb020"><span class="kh-ic">${Art.icons.cadeau}</span><span><small>Dagopdracht</small><b>${d.beloond ? 'Gelukt!' : `Speel ${DAGDOEL} spelletjes`}</b><span class="kd-dots">${Array.from({ length: DAGDOEL }, (_, i) => `<i class="${i < d.spellen.length ? 'on' : ''}"></i>`).join('')}</span><em>${d.beloond ? `+${DAGBONUS} munten verdiend` : `+${DAGBONUS} munten`}</em></span></div>
      </div></section>
      ${GROEPEN.map(([g, t]) => `<section class="kh-sec"><h2>${t}</h2><div class="kh-grid">${SPELLEN.filter(s => s.groep === g).map(tegel).join('')}</div></section>`).join('')}
    </div>`;
    const btn = $('#khowl', m), talk = () => say(`${dp.greet} ${p.name}! Het spelletje van vandaag is ${ds.naam}. Daarmee verdien je dubbele munten. ${d.beloond ? 'Je dagopdracht is al gelukt. Knap!' : `Speel vandaag ${DAGDOEL} verschillende spelletjes, dan krijg je een cadeautje.`}`, btn);
    btn.onclick = () => { if (Speech.busy) Speech.stop(); else talk(); };
    App.say = talk;
    $('#kdwoord', m).onclick = e => { Sound.click(); say(`Het woord van vandaag is: ${dw}. ${cap(lw(dw))}. ${dw} begint met de letter ${dw[0]}.`, e.currentTarget); };
    $$('.kh-tile, .kd-kaart', m).forEach(a => a.addEventListener('click', () => { Sound.click(); try { Speech.unlock(); } catch (e) { } }));
  }

  /* ---------- één spel: rondes, voorlezen, belonen ---------- */
  function view(m, id, extra) {
    const s = SPELLEN.find(x => x.id === id);
    if (!s) return App.go('#/home');
    const p = Store.profile; let ronde = 0, goedEerst = 0, dicht = false, missers = 0;
    m.innerHTML = `<div class="kg" style="--c:${s.c}">
      <div class="kg-top"><a class="round-btn" href="#/home" aria-label="Terug">${Art.icons.terug}</a>
        <div class="kg-dots">${s.rondes > 1 ? Array.from({ length: s.rondes }, (_, i) => `<i data-d="${i}"></i>`).join('') : `<b class="kg-naam">${s.naam}</b>`}</div>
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
      stage, vraag: vraagZeg, lvl: niveau(p, s.id), mem: {}, dag: extra === 'dag',
      vers: (key, list, n) => vers(p, key, list, n),
      misser() { missers++; try { Sound.tone(330, .12, 'sine', .07); } catch (e) { } },
      fout(el) { fout = true; try { Sound.tone(330, .12, 'sine', .07); } catch (e) { } if (el) { el.classList.remove('kg-nee'); void el.offsetWidth; el.classList.add('kg-nee'); } say(one(['Probeer nog eens.', 'Bijna! Kijk nog eens goed.', 'Nog een keer proberen.'])); },
      goed(el, extra) {
        if (!fout) goedEerst++;
        Sound.good(); if (el) el.classList.add('kg-ja');
        const d = $(`.kg-dots i[data-d="${ronde}"]`, m); if (d) d.classList.add('on');
        say((extra ? extra + ' ' : '') + one(['Goed zo!', 'Super!', 'Knap gedaan!', 'Ja, dat klopt!', 'Hoera!']));
        setTimeout(() => { if (!dicht) volgende(); }, extra ? 2600 : 1300);
      }
    };
    const volgende = () => {
      ronde++; fout = false;
      if (ronde >= s.rondes) return klaar();
      stage.innerHTML = ''; SPEL[s.id](ctx, ronde, s.rondes);
    };
    const klaar = () => {
      const dubbel = dagSpel().id === s.id, d = dag(p), basis = s.munt || 6 + goedEerst * 2, munten = dubbel ? basis * 2 : basis;
      const k = p.kleuter || (p.kleuter = {}); const r = k[s.id] || (k[s.id] = { n: 0, goed: 0, rondes: 0 });
      r.n++; r.goed += goedEerst; r.rondes += s.rondes; r.last = today();
      const day = App.day(); day.q += s.rondes; day.r += goedEerst; day.t = (day.t || 0) + 1;
      p.gamesPlayed = p.gamesPlayed || {}; p.gamesPlayed['k-' + s.id] = (p.gamesPlayed['k-' + s.id] || 0) + 1;
      p.daily = today();
      if (!d.spellen.includes(s.id)) d.spellen.push(s.id);
      const bonus = !d.beloond && d.spellen.length >= DAGDOEL; if (bonus) d.beloond = true;
      App.addReward(munten + (bonus ? DAGBONUS : 0), 15);
      try { App.checkBadges(); } catch (e) { }
      Sound.win();
      const sterren = s.rondes === 1 ? (missers <= 2 ? 3 : missers <= 6 ? 2 : 1) : goedEerst >= s.rondes - 1 ? 3 : goedEerst >= s.rondes / 2 ? 2 : 1;
      q.textContent = '';
      stage.innerHTML = `<div class="kg-klaar pop-in">${Art.owl('cheer', 130)}<h2>Goed gedaan, ${esc(p.name)}!</h2>
        <div class="kg-sterren">${[0, 1, 2].map(i => `<span class="${i < sterren ? 'on' : ''}" style="--i:${i}">${vorm('ster', i < sterren ? 'geel' : 'paars')}</span>`).join('')}</div>
        <p class="kg-munt"><i>${Art.icons.munt}</i> +${munten} munten${dubbel ? ' <small>(dubbel: spelletje van de dag)</small>' : ''}</p>
        ${bonus ? `<p class="kg-bonus pop-in"><i>${Art.icons.cadeau}</i> Dagopdracht gelukt! +${DAGBONUS} munten</p>` : !d.beloond ? `<p class="kg-dagdoel">Dagopdracht: ${d.spellen.length} van ${DAGDOEL} spelletjes</p>` : ''}
        <div class="kg-knop"><button class="btn primary big" id="kgweer">Nog een keer</button><a class="btn big" href="#/home">Ander spelletje</a></div></div>`;
      say(`Goed gedaan ${p.name}! Je krijgt ${munten} munten.${bonus ? ` En je dagopdracht is gelukt! Daarvoor krijg je nog ${DAGBONUS} munten extra.` : ''}`);
      $('#kgweer', m).onclick = () => App.route();
    };
    ronde = -1; volgende();
  }

  /* ---------- 1. puzzel ---------- */
  const PUZ = [['leeuw', '#ffe7b8'], ['olifant', '#dff1ff'], ['koe', '#e5f9dc'], ['kikker', '#fff3c4'], ['uil', '#efe6ff'], ['vos', '#e2f6ff'], ['beer', '#ffe9f0'], ['trein', '#eaf7e2'], ['boot', '#d9f0ff'], ['huis', '#fff0d6'], ['vlinder', '#fff7d1'], ['schildpad', '#e6f6ff'], ['taart', '#f2ecff'], ['varken', '#e9fbe7']];
  const puzUrl = (w, bg) => 'url("data:image/svg+xml,' + encodeURIComponent(Pic(w).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<g ', `<rect width="64" height="64" fill="${bg}"/><g `)) + '")';
  function puzzel(c, r) {
    const n = c.lvl === 1 ? (r < 2 ? 2 : 3) : c.lvl === 2 ? (r < 1 ? 2 : 3) : (r < 2 ? 3 : 4), [w] = c.vers('puzzel', PUZ.map(x => x[0]), 1), bg = PUZ.find(x => x[0] === w)[1], url = puzUrl(w, bg), naam = w;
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
    const max = [[4, 5, 6], [6, 8, 10], [8, 10, 10]][c.lvl - 1][Math.min(2, r >> 1)], n = 1 + rnd(max), [w] = c.vers('tellen', TEL.map(x => x[0]), 1), mv = TEL.find(x => x[0] === w)[1];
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
    const [ha] = c.vers('hoort', HOORT.map(x => x[0]), 1), [a, de, b, uitleg] = HOORT.find(x => x[0] === ha), mis = { maan: ['zon', 'bed'], regenboog: ['ster', 'maan'], bed: ['ster'], taart: ['ballon'] };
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

  /* ---------- 6. memory ---------- */
  const MEMO = ['hond', 'kat', 'koe', 'eend', 'vis', 'kikker', 'leeuw', 'olifant', 'appel', 'banaan', 'aardbei', 'peer', 'zon', 'maan', 'ster', 'auto', 'trein', 'boot', 'bal', 'ballon', 'vlinder', 'bij', 'uil', 'konijn', 'taart', 'huis'];
  function memory(c) {
    const paren = [3, 4, 6][c.lvl - 1], ws = c.vers('memory', MEMO, paren);
    c.vraag('Zoek de twee dezelfde plaatjes. Draai twee kaartjes om.');
    c.stage.innerHTML = `<div class="km" style="--k:${paren * 2 > 8 ? 4 : paren * 2 > 6 ? 4 : 3}">${shuf([...ws, ...ws]).map((w, i) => `<button class="km-k" data-w="${w}" style="--i:${i}" aria-label="Kaartje"><span class="km-voor">${Pic(w)}</span><span class="km-achter">${vorm('ster', 'geel')}</span></button>`).join('')}</div>`;
    let open = [], over = paren, bezig = false;
    $$('.km-k', c.stage).forEach(k => k.onclick = () => {
      if (bezig || k.classList.contains('om') || k.classList.contains('vast')) return;
      k.classList.add('om'); Sound.click(); open.push(k);
      if (open.length < 2) return;
      bezig = true; const [a, b] = open; open = [];
      if (a.dataset.w === b.dataset.w) {
        setTimeout(() => { a.classList.add('vast'); b.classList.add('vast'); Sound.pop(); bezig = false; if (--over === 0) c.goed(null, 'Je hebt alle paren gevonden!'); else say(one(['Goed zo!', 'Een paar!', 'Ja!'])); }, 400);
      } else {
        c.misser();
        setTimeout(() => { a.classList.remove('om'); b.classList.remove('om'); bezig = false; }, 1000);
      }
    });
  }

  /* ---------- 7. schaduw zoeken ---------- */
  const SCHADUW = ['hond', 'kat', 'koe', 'eend', 'vis', 'kikker', 'leeuw', 'olifant', 'konijn', 'vogel', 'uil', 'schildpad', 'slak', 'vlinder', 'paard', 'varken', 'beer', 'vos', 'muis', 'sleutel', 'fiets', 'auto', 'trein', 'vliegtuig', 'boot', 'huis', 'boom', 'peer', 'banaan', 'ballon', 'stoel', 'kroon', 'bel', 'tulp'];
  function schaduw(c) {
    const [w] = c.vers('schaduw', SCHADUW, 1), anders = shuf(SCHADUW.filter(x => x !== w)).slice(0, c.lvl > 1 ? 3 : 2);
    c.vraag('Van wie is deze schaduw?');
    c.stage.innerHTML = `<div class="kh2"><div class="kh2-a ks-sch pop-in">${Pic(w)}</div><div class="kh2-k">${shuf([w, ...anders]).map(x => `<button class="kh2-o" data-ok="${x === w ? 1 : 0}" aria-label="${x}">${Pic(x)}</button>`).join('')}</div></div>`;
    $$('.kh2-o', c.stage).forEach(o => o.onclick = () => { if (o.dataset.ok === '1') { $$('.kh2-o', c.stage).forEach(x => x.disabled = true); $('.ks-sch', c.stage).classList.add('kleur'); c.goed(o, `Ja, het is ${lw(w)}!`); } else c.fout(o); });
  }

  /* ---------- 8. letters: met welke letter begint het? ---------- */
  const LETTER = { a: ['appel'], b: ['boom', 'bal', 'banaan', 'boot', 'beer', 'bed', 'boek', 'ballon', 'bij', 'brood'], d: ['druif'], e: ['eend'], f: ['fiets'], h: ['hond', 'huis'], k: ['kat', 'koe', 'kikker', 'kaas', 'kroon', 'konijn'], l: ['leeuw'], m: ['maan', 'muis', 'melk'], o: ['olifant'], p: ['peer', 'paard'], r: ['roos', 'regenboog'], s: ['sok', 'ster', 'slang', 'slak', 'spin', 'stoel', 'sleutel'], t: ['taart', 'trein', 'tulp'], v: ['vis', 'vos', 'vogel', 'varken', 'vlinder'], w: ['wortel'], z: ['zon'] };
  const MAKKELIJK = ['m', 's', 'v', 'b', 'k', 'r', 'p', 'z'];
  function letters(c) {
    const pool = c.lvl === 1 ? MAKKELIJK : Object.keys(LETTER), [l] = c.vers('letters', pool, 1);
    const w = one(LETTER[l]), anders = shuf(Object.keys(LETTER).filter(x => x !== l)).slice(0, 2).map(x => one(LETTER[x]));
    c.vraag(`Welk plaatje begint met de letter ${l}?`);
    c.stage.innerHTML = `<div class="kh2"><div class="kl-letter pop-in">${l}</div><div class="kh2-k">${shuf([w, ...anders]).map(x => `<button class="kh2-o kl-o" data-ok="${x === w ? 1 : 0}" data-w="${x}" aria-label="${x}">${Pic(x)}<b>${x}</b></button>`).join('')}</div></div>`;
    $$('.kh2-o', c.stage).forEach(o => o.onclick = () => {
      if (o.dataset.ok === '1') { $$('.kh2-o', c.stage).forEach(x => x.disabled = true); $$('.kl-o', c.stage).forEach(x => x.classList.add('toon')); c.goed(o, `${o.dataset.w} begint met de ${l}.`); }
      else { c.fout(o); o.classList.add('toon'); }
    });
  }

  /* ---------- 9. kleurplaat ----------
     data-r = vlak om in te kleuren, data-o = donker (ogen), data-w = wit glimlichtje,
     data-d = lijntje zonder vulling, data-f = vaste kleur (niet in te kleuren) */
  const boog = (cx, cy, ro, ri) => `M${cx - ro} ${cy} A${ro} ${ro} 0 0 1 ${cx + ro} ${cy} L${cx + ri} ${cy} A${ri} ${ri} 0 0 0 ${cx - ri} ${cy}Z`;
  const oog = (x, y, r = 4) => `<circle data-o cx="${x}" cy="${y}" r="${r}"/><circle data-w cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .38}"/>`;
  const wang = (x, y) => `<ellipse data-f cx="${x}" cy="${y}" rx="5" ry="3" fill="#ff9ec4" stroke="none" opacity=".8"/>`;
  const KP = {
    vis: ['de vis', `<rect data-r x="4" y="4" width="192" height="192" rx="18"/>
      <path data-r d="M4 162 Q30 152 56 160 T106 158 T156 162 T196 156 V178 Q196 196 178 196 H22 Q4 196 4 178Z"/>
      <path data-r d="M22 162 C12 142 30 128 20 108 C12 92 26 82 22 66 C36 80 32 94 36 108 C44 126 30 142 36 162Z"/>
      <path data-r d="M176 160 C168 144 184 134 176 116 C188 126 188 140 190 160Z"/>
      <path data-r d="M152 96 C162 80 174 68 188 62 C182 80 182 112 188 130 C174 124 162 112 152 96Z"/>
      <path data-r d="M84 58 C92 36 116 30 134 40 C126 46 122 52 120 58 C108 54 96 54 84 58Z"/>
      <path data-r d="M48 96 C52 66 82 52 108 54 C134 56 152 74 156 96 C152 118 134 136 108 138 C82 140 52 126 48 96Z"/>
      <path data-r d="M96 55 C88 78 88 116 96 137 C102 138 108 138 114 137 C106 114 106 78 114 55 C108 54 102 54 96 55Z"/>
      <path data-r d="M130 61 C122 80 122 112 130 131 C136 127 141 122 145 116 C141 104 141 88 145 76 C141 70 136 65 130 61Z"/>
      <path data-r d="M100 104 C106 118 120 122 128 114 C122 108 112 104 100 104Z"/>
      <circle data-r cx="72" cy="86" r="12"/>${oog(74, 88, 5.5)}
      <path data-d d="M52 106 Q58 112 65 107"/>${wang(74, 106)}
      <circle data-r cx="40" cy="50" r="7"/><circle data-r cx="52" cy="30" r="5"/><circle data-r cx="36" cy="20" r="4"/>
      <path data-r d="${starD(128, 176, 13)}"/>
      <path data-r d="M154 186 C154 168 182 168 182 186Z"/><path data-d d="M160 184 L164 174 M168 184 V171 M176 184 L172 174"/>`],
    huis: ['het huis', `<rect data-r x="4" y="4" width="192" height="192" rx="18"/>
      <path data-r d="M4 134 Q60 106 120 130 T196 120 V196 H4Z"/>
      <path data-r d="M4 158 Q100 142 196 158 V178 Q196 196 178 196 H22 Q4 196 4 178Z"/>
      <path data-d d="M150 16 V10 M150 60 V66 M128 38 H122 M172 38 H178 M134 22 L130 18 M166 22 L170 18 M134 54 L130 58 M166 54 L170 58"/>
      <circle data-r cx="150" cy="38" r="15"/>${oog(144, 35, 2.6)}${oog(156, 35, 2.6)}<path data-d d="M144 43 Q150 48 156 43"/>
      <path data-r d="M24 52 C16 52 14 40 24 38 C24 26 40 24 45 33 C50 24 66 27 65 38 C74 38 74 52 64 52Z"/>
      <rect data-r x="108" y="52" width="14" height="30" rx="2"/>
      <rect data-r x="52" y="96" width="92" height="64" rx="3"/>
      <path data-r d="M42 100 L98 54 L154 100Z"/>
      <circle data-r cx="98" cy="82" r="8"/><path data-d d="M90 82 H106 M98 74 V90"/>
      <path data-r d="M86 160 V130 Q86 118 98 118 Q110 118 110 130 V160Z"/><circle data-o cx="105" cy="142" r="2.4"/>
      <rect data-r x="60" y="110" width="20" height="20" rx="3"/><path data-d d="M70 110 V130 M60 120 H80"/>
      <rect data-r x="116" y="110" width="20" height="20" rx="3"/><path data-d d="M126 110 V130 M116 120 H136"/>
      <path data-r d="M88 160 H108 L118 196 H78Z"/>
      <path data-r d="M163 162 V130 H175 V162Z"/>
      <path data-r d="M152 122 C144 106 156 92 168 96 C176 84 194 92 190 108 C196 120 184 130 172 126 C162 132 148 130 152 122Z"/>
      <circle data-r cx="162" cy="110" r="4.5"/><circle data-r cx="180" cy="116" r="4.5"/><circle data-r cx="174" cy="102" r="4.5"/>
      <path data-d d="M26 188 V176 M44 190 V178"/><circle data-r cx="26" cy="172" r="7"/><circle data-r cx="44" cy="174" r="7"/>`],
    bloem: ['de bloem', `<path data-d d="M8 172 H192"/>
      <path data-r d="M96 96 C94 116 98 132 96 150 H104 C106 132 102 116 104 96Z"/>
      <path data-r d="M98 132 C80 112 58 116 56 128 C70 138 86 140 98 134Z"/><path data-d d="M60 127 Q80 128 96 133"/>
      <path data-r d="M102 118 C120 98 142 102 144 114 C130 124 114 126 102 120Z"/><path data-d d="M140 113 Q120 114 104 119"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse data-r cx="100" cy="40" rx="14" ry="22" transform="rotate(${a} 100 68)"/>`).join('')}
      <circle data-r cx="100" cy="68" r="20"/>${oog(93, 65, 3.2)}${oog(107, 65, 3.2)}<path data-d d="M93 74 Q100 80 107 74"/>${wang(88, 73)}${wang(112, 73)}
      <rect data-r x="62" y="148" width="76" height="14" rx="5"/>
      <path data-r d="M68 162 H132 L124 194 H76Z"/>
      <path data-r d="M90 170 C90 164 98 164 100 170 C102 164 110 164 110 170 C110 178 100 184 100 184 C100 184 90 178 90 170Z"/>
      <ellipse data-r cx="150" cy="126" rx="10" ry="8"/><path data-d d="M150 118 V134"/><circle data-o cx="146" cy="124" r="2"/><circle data-o cx="154" cy="129" r="2"/><circle data-r cx="160" cy="123" r="4"/>
      <circle data-r cx="34" cy="40" r="8"/><circle data-r cx="166" cy="30" r="6"/><path data-r d="${starD(28, 92, 9)}"/><path data-r d="${starD(174, 76, 9)}"/>`],
    auto: ['de auto', `<rect data-r x="4" y="4" width="192" height="192" rx="18"/>
      <circle data-r cx="40" cy="40" r="18"/>${oog(34, 37, 2.6)}${oog(46, 37, 2.6)}<path data-d d="M34 45 Q40 50 46 45"/>
      <path data-r d="M120 44 C112 44 110 32 120 30 C120 18 136 16 141 25 C146 16 162 19 161 30 C170 30 170 44 160 44Z"/>
      <path data-r d="M4 158 H196 V178 Q196 196 178 196 H22 Q4 196 4 178Z"/>
      <rect data-r x="26" y="174" width="26" height="7" rx="3"/><rect data-r x="86" y="174" width="26" height="7" rx="3"/><rect data-r x="146" y="174" width="26" height="7" rx="3"/>
      <path data-r d="M22 146 V122 Q22 110 36 108 L60 104 L80 76 Q84 70 92 70 H128 Q136 70 140 76 L160 104 L172 106 Q184 108 184 122 V146 Q184 150 180 150 H26 Q22 150 22 146Z"/>
      <path data-r d="M88 78 H106 V104 H68Z"/><path data-r d="M112 78 H128 L146 104 H112Z"/>
      <path data-d d="M109 104 V146 M92 122 H102"/>
      <rect data-r x="172" y="114" width="12" height="10" rx="3"/><rect data-r x="22" y="116" width="10" height="9" rx="3"/>
      <circle data-r cx="58" cy="150" r="18"/><circle data-r cx="58" cy="150" r="7"/>
      <circle data-r cx="148" cy="150" r="18"/><circle data-r cx="148" cy="150" r="7"/>`],
    vlinder: ['de vlinder', `<path data-d d="M95 62 Q86 44 78 38 M105 62 Q114 44 122 38"/><circle data-r cx="78" cy="38" r="5"/><circle data-r cx="122" cy="38" r="5"/>
      <path data-r d="M98 90 C80 40 30 24 20 54 C14 78 50 98 98 102Z"/><path data-r d="M102 90 C120 40 170 24 180 54 C186 78 150 98 102 102Z"/>
      <path data-r d="M98 106 C70 106 42 122 50 148 C58 168 88 152 98 118Z"/><path data-r d="M102 106 C130 106 158 122 150 148 C142 168 112 152 102 118Z"/>
      <circle data-r cx="54" cy="58" r="13"/><circle data-r cx="146" cy="58" r="13"/><circle data-r cx="80" cy="80" r="7"/><circle data-r cx="120" cy="80" r="7"/>
      <circle data-r cx="72" cy="134" r="10"/><circle data-r cx="128" cy="134" r="10"/>
      <ellipse data-r cx="100" cy="114" rx="9" ry="34"/><path data-d d="M92 104 H108 M92 116 H108 M93 128 H107"/>
      <circle data-r cx="100" cy="72" r="14"/>${oog(95, 70, 2.6)}${oog(105, 70, 2.6)}<path data-d d="M95 77 Q100 81 105 77"/>
      <path data-d d="M30 196 V178 M170 196 V178"/><circle data-r cx="30" cy="174" r="8"/><circle data-r cx="170" cy="174" r="8"/>
      <path data-r d="M30 188 C22 180 14 184 16 190Z"/><path data-r d="M170 188 C178 180 186 184 184 190Z"/>`],
    ijsje: ['het ijsje', `<path data-r d="M66 108 L100 192 L134 108Z"/>
      <path data-d d="M83 108 L74.5 129 M100 108 L83 150 M117 108 L91.5 171 M83 108 L108.5 171 M100 108 L117 150 M117 108 L125.5 129"/>
      <path data-r d="M62 112 C54 102 60 84 76 84 C78 70 98 64 108 74 C120 66 142 76 136 90 C148 94 146 112 136 112 C132 120 124 114 122 120 C116 126 108 118 104 122 C96 128 90 118 84 122 C76 126 70 116 62 112Z"/>
      <circle data-r cx="100" cy="58" r="24"/>${oog(92, 56, 3.2)}${oog(108, 56, 3.2)}<path data-d d="M93 65 Q100 71 107 65"/>${wang(86, 64)}${wang(114, 64)}
      <circle data-r cx="108" cy="30" r="8"/><path data-d d="M108 22 Q112 10 124 8"/>
      <rect data-f x="72" y="94" width="8" height="3.5" rx="1.7" fill="#ff5a5f" stroke="none" transform="rotate(-30 76 96)"/><rect data-f x="96" y="100" width="8" height="3.5" rx="1.7" fill="#4c9aff" stroke="none" transform="rotate(20 100 102)"/><rect data-f x="118" y="92" width="8" height="3.5" rx="1.7" fill="#2ecc71" stroke="none" transform="rotate(-10 122 94)"/>
      <path data-r d="${starD(32, 44, 12)}"/><path data-r d="${starD(168, 60, 12)}"/><path data-r d="${starD(160, 160, 9)}"/><path data-r d="${starD(40, 150, 9)}"/>
      <path data-r d="M150 112 C150 106 158 106 160 112 C162 106 170 106 170 112 C170 120 160 126 160 126 C160 126 150 120 150 112Z"/>`],
    raket: ['de raket', `<rect data-r x="4" y="4" width="192" height="192" rx="18"/>
      <circle data-r cx="160" cy="44" r="20"/><path data-r d="M132 52 C140 40 180 30 190 36 C186 44 150 58 132 52Z"/>
      <path data-r d="M24 196 C24 172 46 156 70 160 C60 168 58 184 64 196Z"/>
      <path data-r d="${starD(34, 34, 9)}"/><path data-r d="${starD(60, 92, 7)}"/><path data-r d="${starD(162, 120, 8)}"/><path data-r d="${starD(150, 170, 6)}"/>
      <path data-r d="M88 156 Q100 196 112 156Z"/><path data-r d="M93 156 Q100 180 107 156Z"/>
      <path data-r d="M74 116 L52 150 Q50 156 56 156 L76 146Z"/><path data-r d="M126 116 L148 150 Q150 156 144 156 L124 146Z"/>
      <path data-r d="M100 18 C124 40 132 90 126 150 H74 C68 90 76 40 100 18Z"/>
      <path data-r d="M100 18 C110 26 117 36 121 48 H79 C83 36 90 26 100 18Z"/>
      <circle data-r cx="100" cy="82" r="17"/><circle data-r cx="100" cy="82" r="10"/>${oog(96, 80, 2.4)}${oog(104, 80, 2.4)}<path data-d d="M96 86 Q100 89 104 86"/>
      <rect data-r x="86" y="146" width="28" height="10" rx="3"/>
      <path data-d d="M80 124 H120"/>`],
    taart: ['de taart', `<ellipse data-r cx="100" cy="184" rx="86" ry="10"/>
      <rect data-r x="26" y="122" width="148" height="58" rx="8"/>
      <path data-r d="M26 130 Q26 122 34 122 H166 Q174 122 174 130 V136 Q166 146 158 136 Q150 150 140 136 Q130 146 120 136 Q110 150 100 136 Q90 146 80 136 Q70 150 60 136 Q50 146 42 136 Q34 146 26 136Z"/>
      <rect data-r x="50" y="80" width="100" height="44" rx="8"/>
      <path data-r d="M50 88 Q50 80 58 80 H142 Q150 80 150 88 V92 Q142 102 134 92 Q126 104 116 92 Q108 102 100 92 Q92 104 84 92 Q76 102 66 92 Q58 102 50 92Z"/>
      <path data-r d="M90 156 C90 148 100 148 100 156 C100 148 110 148 110 156 C110 166 100 172 100 172 C100 172 90 166 90 156Z"/>
      <circle data-r cx="50" cy="158" r="6"/><circle data-r cx="150" cy="158" r="6"/><circle data-r cx="70" cy="110" r="5"/><circle data-r cx="130" cy="110" r="5"/>
      <rect data-r x="66" y="50" width="10" height="30" rx="3"/><rect data-r x="95" y="44" width="10" height="36" rx="3"/><rect data-r x="124" y="50" width="10" height="30" rx="3"/>
      <path data-r d="M71 26 Q80 38 71 46 Q62 38 71 26Z"/><path data-r d="M100 20 Q109 32 100 40 Q91 32 100 20Z"/><path data-r d="M129 26 Q138 38 129 46 Q120 38 129 26Z"/>
      <path data-r d="${starD(26, 40, 10)}"/><path data-r d="${starD(174, 36, 10)}"/>`],
    regenboog: ['de regenboog', `<rect data-r x="4" y="4" width="192" height="192" rx="18"/>
      <path data-r d="M4 160 Q100 144 196 160 V178 Q196 196 178 196 H22 Q4 196 4 178Z"/>
      <path data-r d="${boog(100, 150, 82, 70)}"/><path data-r d="${boog(100, 150, 70, 58)}"/><path data-r d="${boog(100, 150, 58, 46)}"/><path data-r d="${boog(100, 150, 46, 34)}"/><path data-r d="${boog(100, 150, 34, 22)}"/>
      <path data-r d="M8 158 C0 158 0 142 12 140 C12 128 30 124 36 134 C44 126 60 132 56 144 C66 146 64 160 54 160Z"/>
      <path data-r d="M146 160 C138 160 136 146 148 142 C148 130 166 126 172 136 C180 128 196 134 192 146 C200 150 198 162 188 160Z"/>
      ${oog(22, 148, 2.4)}${oog(34, 148, 2.4)}<path data-d d="M23 154 Q28 158 33 154"/>${oog(162, 150, 2.4)}${oog(174, 150, 2.4)}<path data-d d="M163 156 Q168 160 173 156"/>
      <circle data-r cx="42" cy="40" r="14"/><path data-d d="M42 18 V12 M42 62 V68 M20 40 H14 M64 40 H70 M26 24 L22 20 M58 24 L62 20 M26 56 L22 60 M58 56 L62 60"/>
      <path data-r d="M150 36 C144 36 142 28 150 26 C150 18 162 16 166 22 C170 16 182 18 180 28 C188 28 188 36 180 36Z"/>`],
    kat: ['de kat', `<path data-r d="M148 170 C178 166 186 130 168 112 C162 106 154 110 158 116 C170 130 166 156 146 160Z"/>
      <path data-r d="M56 178 C48 140 60 110 100 110 C140 110 152 140 144 178Z"/>
      <path data-r d="M80 178 C80 150 90 136 100 136 C110 136 120 150 120 178Z"/>
      <path data-r d="M66 178 C60 170 70 162 80 168 C84 172 84 178 80 178Z"/><path data-r d="M134 178 C140 170 130 162 120 168 C116 172 116 178 120 178Z"/>
      <path data-r d="M58 54 L50 16 L84 38Z"/><path data-r d="M142 54 L150 16 L116 38Z"/>
      <path data-r d="M62 48 L58 26 L76 40Z"/><path data-r d="M138 48 L142 26 L124 40Z"/>
      <circle data-r cx="100" cy="76" r="44"/>
      <ellipse data-r cx="82" cy="72" rx="10" ry="12"/><ellipse data-r cx="118" cy="72" rx="10" ry="12"/>${oog(83, 74, 5)}${oog(119, 74, 5)}
      <path data-r d="M94 88 H106 L100 95Z"/><path data-d d="M100 95 Q94 104 88 100 M100 95 Q106 104 112 100"/>
      <path data-d d="M40 84 L70 88 M40 98 L70 94 M160 84 L130 88 M160 98 L130 94"/>${wang(76, 94)}${wang(124, 94)}
      <path data-r d="M74 116 Q100 130 126 116 L124 124 Q100 138 76 124Z"/><circle data-r cx="100" cy="134" r="7"/>
      <path data-d d="M8 186 H192"/>`]
  };
  const kpTeken = svg => svg.replace(/data-r /g, 'class="kc-r" ').replace(/data-o /g, 'fill="#2d2550" class="kc-x" ').replace(/data-w /g, 'fill="#fff" stroke="none" class="kc-x" ').replace(/data-d /g, 'fill="none" stroke-width="3" class="kc-x" ').replace(/data-f /g, 'class="kc-x" ');
  const KLEUREN = ['#ff5a5f', '#ff9f43', '#ffd32a', '#2ecc71', '#4c9aff', '#a259ff', '#ff9ec4', '#8d5a3b', '#9be3ff', '#bdf28a', '#2d2550', '#ffffff'];
  function kleurplaat(c) {
    const naam = c.dag ? dagKeuze('kp', Object.keys(KP)) : c.vers('kleurplaat', Object.keys(KP), 1)[0], [lw2, svg] = KP[naam];
    c.vraag(`Kleur ${lw2} in. Kies een kleur en tik op een vlak.`);
    c.stage.innerHTML = `<div class="kc"><svg viewBox="0 0 200 200" class="kc-svg"><g stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${kpTeken(svg)}</g></svg>
      <div class="kc-pal">${KLEUREN.map((k, i) => `<button class="kc-k ${i === 0 ? 'on' : ''}" data-k="${k}" style="--k:${k}" aria-label="Kleur"></button>`).join('')}</div>
      <button class="btn primary big kc-klaar" id="kcklaar" disabled>Klaar!</button></div>`;
    let kleur = KLEUREN[0];
    const vlakken = $$('.kc-r', c.stage), nodig = Math.ceil(vlakken.length * .6), knop = $('#kcklaar', c.stage);
    $$('.kc-k', c.stage).forEach(b => b.onclick = () => { kleur = b.dataset.k; $$('.kc-k', c.stage).forEach(x => x.classList.toggle('on', x === b)); Sound.click(); });
    vlakken.forEach(v => v.addEventListener('click', () => { v.setAttribute('fill', kleur); v.dataset.k = 1; Sound.pop(); knop.disabled = vlakken.filter(x => x.dataset.k).length < nodig; }));
    knop.onclick = () => { knop.disabled = true; $('.kc-svg', c.stage).classList.add('af'); c.goed(null, 'Wat een mooie kleurplaat!'); };
  }

  /* ---------- 10. wat hoort er niet bij ---------- */
  const GROEP = {
    dieren: [['hond', 'kat', 'koe', 'eend', 'vis', 'kikker', 'leeuw', 'olifant', 'schaap', 'varken', 'paard', 'beer', 'vos', 'konijn', 'muis', 'uil'], 'De andere zijn allemaal dieren.', 'dieren'],
    fruit: [['appel', 'banaan', 'peer', 'aardbei', 'druif', 'citroen'], 'De andere zijn allemaal fruit.', 'fruit'],
    rijden: [['auto', 'fiets', 'trein', 'boot'], 'Met de andere kun je rijden of varen.', 'voertuigen'],
    lucht: [['zon', 'maan', 'ster', 'regenboog'], 'De andere zie je in de lucht.', 'de lucht'],
    huis: [['stoel', 'bed', 'boek', 'sleutel'], 'De andere vind je in huis.', 'het huis']
  };
  function nietbij(c) {
    const gs = Object.keys(GROEP), [g] = c.vers('nietbij', gs, 1), ander = one(gs.filter(x => x !== g));
    const drie = shuf(GROEP[g][0]).slice(0, c.lvl === 3 ? 4 : 3), vreemd = one(GROEP[ander][0]);
    c.vraag('Welke hoort er niet bij?');
    c.stage.innerHTML = `<div class="kk kn">${shuf([...drie, vreemd]).map(x => `<button class="kk-k" data-ok="${x === vreemd ? 1 : 0}" aria-label="${x}">${Pic(x)}</button>`).join('')}</div>`;
    $$('.kk-k', c.stage).forEach(b => b.onclick = () => { if (b.dataset.ok === '1') { $$('.kk-k', c.stage).forEach(x => x.disabled = true); c.goed(b, `${cap(lw(vreemd))} hoort er niet bij. ${GROEP[g][1]}`); } else c.fout(b); });
  }

  /* ---------- 11. cijfers ---------- */
  const TELWOORD = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
  function cijfers(c, r) {
    const max = [5, 9, 10][c.lvl - 1], n = c.lvl === 3 ? rnd(11) : 1 + rnd(max);
    const set = new Set([n]); while (set.size < 4) set.add(c.lvl === 3 ? rnd(11) : 1 + rnd(max));
    const metStip = r % 2 === 1;
    c.vraag(metStip ? `Tik op het cijfer ${n}. Tel de stippen maar mee.` : `Tik op het cijfer ${n}.`);
    c.stage.innerHTML = `<div class="kk kcf">${shuf([...set]).map(x => `<button class="kk-k kcf-k" data-n="${x}" aria-label="${x}"><b>${x}</b>${metStip ? `<span>${Array.from({ length: x }, () => '<i></i>').join('')}</span>` : ''}</button>`).join('')}</div>`;
    $$('.kcf-k', c.stage).forEach(b => b.onclick = () => { if (+b.dataset.n === n) { $$('.kcf-k', c.stage).forEach(x => x.disabled = true); c.goed(b, `Dat is ${TELWOORD[n]}.`); } else { c.fout(b); say(`Dat is ${TELWOORD[+b.dataset.n]}.`); } });
  }

  /* ---------- 12. groot en klein ---------- */
  const GK = ['olifant', 'muis', 'beer', 'appel', 'ballon', 'ster', 'vis', 'huis', 'boom', 'auto', 'taart', 'eend', 'kikker', 'bal'];
  function grootklein(c, r) {
    const [w] = c.vers('grootklein', GK, 1), n = c.lvl === 1 ? 3 : 4, groot = r % 2 === 0;
    const maten = c.lvl === 1 ? [40, 70, 100] : c.lvl === 2 ? [38, 58, 78, 100] : [56, 68, 82, 100];
    c.vraag(groot ? `Tik op de grootste.` : `Tik op de kleinste.`);
    const doel = groot ? Math.max(...maten.slice(0, n)) : Math.min(...maten.slice(0, n));
    c.stage.innerHTML = `<div class="kgk">${shuf(maten.slice(0, n)).map(x => `<button class="kgk-o" data-ok="${x === doel ? 1 : 0}" aria-label="${x === doel ? 'deze' : 'niet deze'}"><span style="width:${x}%;height:${x}%">${Pic(w)}</span></button>`).join('')}</div>`;
    $$('.kgk-o', c.stage).forEach(b => b.onclick = () => { if (b.dataset.ok === '1') { $$('.kgk-o', c.stage).forEach(x => x.disabled = true); c.goed(b, groot ? 'Dat is de grootste.' : 'Dat is de kleinste.'); } else c.fout(b); });
  }

  /* ---------- 13. sorteren in twee manden ---------- */
  function sorteren(c, r, rondes) {
    if (!c.mem.sort) { const gs = shuf(['dieren', 'fruit', 'rijden', 'lucht']).slice(0, 2); c.mem.sort = gs; c.mem.rij = shuf([...shuf(GROEP[gs[0]][0]).slice(0, Math.ceil(rondes / 2)), ...shuf(GROEP[gs[1]][0]).slice(0, Math.floor(rondes / 2))]); }
    const gs = c.mem.sort, w = c.mem.rij[r], juist = GROEP[gs[0]][0].includes(w) ? 0 : 1;
    c.vraag(`Waar hoort ${lw(w)}? Bij ${GROEP[gs[0]][2]} of bij ${GROEP[gs[1]][2]}?`);
    c.stage.innerHTML = `<div class="ksr"><div class="ksr-ding pop-in">${Pic(w)}</div><div class="ksr-m">${gs.map((g, i) => `<button class="ksr-mand" data-i="${i}"><span class="ksr-ic">${Pic(GROEP[g][0][0])}${Pic(GROEP[g][0][1])}</span><b>${cap(GROEP[g][2])}</b></button>`).join('')}</div></div>`;
    $$('.ksr-mand', c.stage).forEach(b => b.onclick = () => { if (+b.dataset.i === juist) { $$('.ksr-mand', c.stage).forEach(x => x.disabled = true); $('.ksr-ding', c.stage).classList.add('in'); c.goed(b); } else c.fout(b); });
  }

  /* ---------- 14. waar zijn er meer ---------- */
  function meer(c, r) {
    const [w, mv] = one(TEL), verschil = c.lvl === 1 ? 2 + rnd(3) : 1 + rnd(2), a = 1 + rnd(c.lvl === 3 ? 8 : 6), b = Math.min(10, a + verschil), meest = c.lvl === 1 || r % 2 === 0;
    const links = rnd(2) === 0, L = links ? a : b, R = links ? b : a, goed = meest ? (L > R ? 0 : 1) : (L < R ? 0 : 1);
    c.vraag(meest ? `Waar zijn de meeste ${mv}?` : `Waar zijn de minste ${mv}?`);
    c.stage.innerHTML = `<div class="kme">${[L, R].map((n, i) => `<button class="kme-v" data-i="${i}">${Array.from({ length: n }, (_, k) => `<span style="--i:${k}">${Pic(w)}</span>`).join('')}</button>`).join('')}</div>`;
    $$('.kme-v', c.stage).forEach(v => v.onclick = () => { if (+v.dataset.i === goed) { $$('.kme-v', c.stage).forEach(x => x.disabled = true); c.goed(v, `Hier zijn er ${TELWOORD[meest ? Math.max(L, R) : Math.min(L, R)]}.`); } else c.fout(v); });
  }

  const SPEL = { puzzel, vormen, tellen, hoort, patroon, memory, schaduw, letters, kleurplaat, nietbij, cijfers, grootklein, sorteren, meer };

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
  App.vKleuter = function (m, id, extra) { return Kleuter.view(m, id, extra); };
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

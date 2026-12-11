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
        <a class="kd-kaart" href="#/kleuter/kleurplaat/dag" style="--c:#ff5a8a"><span class="kh-ic kd-kp"><svg viewBox="0 0 200 200"><g stroke="${O}" stroke-width="6" stroke-linejoin="round" fill="#fff">${KP[kpn][1].replace(/data-r /g, '')}</g></svg></span><span><small>Kleurplaat van de dag</small><b>${cap(KP[kpn][0].replace(/^(de|het) /, ''))}</b><em>Elke dag een andere</em></span></a>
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

  /* ---------- 9. kleurplaat ---------- */
  const KP = {
    huis: ['het huis', `<rect data-r x="0" y="150" width="200" height="50"/><rect data-r x="45" y="90" width="90" height="65"/><path data-r d="M35 92 L90 45 L145 92Z"/><rect data-r x="78" y="115" width="24" height="40" rx="3"/><rect data-r x="54" y="102" width="18" height="18" rx="2"/><rect data-r x="108" y="102" width="18" height="18" rx="2"/><circle data-r cx="168" cy="36" r="20"/><rect data-r x="158" y="112" width="10" height="40"/><circle data-r cx="163" cy="100" r="22"/><path data-r d="M10 40 Q22 26 36 36 Q48 28 56 42 Q40 50 10 40Z"/>`],
    bloem: ['de bloem', `<path data-r d="M60 160 H140 L130 196 H70Z"/><path data-r d="M97 160 V100 H103 V160Z"/><path data-r d="M100 140 Q70 120 66 136 Q80 150 100 146Z"/><path data-r d="M100 128 Q130 108 134 124 Q120 138 100 134Z"/><circle data-r cx="100" cy="40" r="20"/><circle data-r cx="128" cy="58" r="20"/><circle data-r cx="122" cy="88" r="20"/><circle data-r cx="78" cy="88" r="20"/><circle data-r cx="72" cy="58" r="20"/><circle data-r cx="100" cy="66" r="18"/>`],
    vis: ['de vis', `<rect data-r x="0" y="170" width="200" height="30"/><path data-r d="M140 95 L190 60 L185 130Z"/><ellipse data-r cx="90" cy="95" rx="60" ry="42"/><path data-r d="M70 58 Q95 30 115 58Z"/><path data-r d="M80 125 Q95 150 108 128Z"/><circle data-r cx="58" cy="85" r="10"/><path data-r d="M95 70 Q110 95 95 120 Q85 95 95 70Z"/><circle data-r cx="30" cy="40" r="9"/><circle data-r cx="45" cy="18" r="6"/><path data-r d="M20 170 Q30 140 25 120 Q40 140 35 170Z"/>`],
    auto: ['de auto', `<rect data-r x="0" y="160" width="200" height="40"/><path data-r d="M20 140 V115 Q20 105 32 104 L58 100 L78 70 H130 L152 100 L176 106 Q184 110 184 120 V140Z"/><path data-r d="M84 78 H104 V100 H66Z"/><path data-r d="M112 78 H126 L142 100 H112Z"/><circle data-r cx="58" cy="148" r="18"/><circle data-r cx="148" cy="148" r="18"/><circle data-r cx="58" cy="148" r="7"/><circle data-r cx="148" cy="148" r="7"/><rect data-r x="168" y="114" width="14" height="10" rx="3"/><circle data-r cx="40" cy="36" r="18"/>`],
    vlinder: ['de vlinder', `<path data-r d="M96 90 Q50 20 20 50 Q10 90 96 100Z"/><path data-r d="M104 90 Q150 20 180 50 Q190 90 104 100Z"/><path data-r d="M96 106 Q40 110 40 150 Q60 175 96 120Z"/><path data-r d="M104 106 Q160 110 160 150 Q140 175 104 120Z"/><ellipse data-r cx="100" cy="105" rx="8" ry="45"/><circle data-r cx="100" cy="56" r="11"/><circle data-r cx="52" cy="62" r="10"/><circle data-r cx="148" cy="62" r="10"/><circle data-r cx="68" cy="140" r="8"/><circle data-r cx="132" cy="140" r="8"/>`],
    ijsje: ['het ijsje', `<path data-r d="M68 100 L100 196 L132 100Z"/><circle data-r cx="100" cy="88" r="32"/><circle data-r cx="76" cy="62" r="26"/><circle data-r cx="124" cy="62" r="26"/><circle data-r cx="100" cy="36" r="24"/><circle data-r cx="104" cy="10" r="8"/><path data-r d="M150 150 L170 130 L190 150 L170 170Z"/><path data-r d="M10 40 L20 30 L30 40 L20 50Z"/>`],
    raket: ['de raket', `<circle data-r cx="40" cy="40" r="6"/><circle data-r cx="160" cy="30" r="5"/><circle data-r cx="170" cy="150" r="6"/><path data-r d="M100 12 Q135 50 130 140 H70 Q65 50 100 12Z"/><circle data-r cx="100" cy="70" r="16"/><path data-r d="M70 110 L42 150 L70 140Z"/><path data-r d="M130 110 L158 150 L130 140Z"/><path data-r d="M78 140 H122 L112 165 H88Z"/><path data-r d="M88 165 Q100 200 112 165Z"/>`],
    taart: ['de taart', `<rect data-r x="30" y="120" width="140" height="55" rx="6"/><rect data-r x="50" y="80" width="100" height="42" rx="6"/><path data-r d="M30 132 Q47 146 64 132 Q81 146 98 132 Q115 146 132 132 Q150 146 170 132 V122 H30Z"/><rect data-r x="72" y="50" width="10" height="30" rx="3"/><rect data-r x="118" y="50" width="10" height="30" rx="3"/><path data-r d="M77 28 Q86 40 77 48 Q68 40 77 28Z"/><path data-r d="M123 28 Q132 40 123 48 Q114 40 123 28Z"/><rect data-r x="16" y="175" width="168" height="12" rx="6"/>`]
  };
  const KLEUREN = ['#ff5a5f', '#ff9f43', '#ffd32a', '#2ecc71', '#4c9aff', '#a259ff', '#ff9ec4', '#8d5a3b', '#2d2550', '#ffffff'];
  function kleurplaat(c) {
    const naam = c.dag ? dagKeuze('kp', Object.keys(KP)) : c.vers('kleurplaat', Object.keys(KP), 1)[0], [lw2, svg] = KP[naam];
    c.vraag(`Kleur ${lw2} in. Kies een kleur en tik op een vlak.`);
    c.stage.innerHTML = `<div class="kc"><svg viewBox="0 0 200 200" class="kc-svg"><g stroke="${O}" stroke-width="3.5" stroke-linejoin="round" fill="#fff">${svg.replace(/data-r /g, 'class="kc-r" ')}</g></svg>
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

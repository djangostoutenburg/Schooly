/* Slimzy – de dagwinkel: elke dag andere spullen om met munten te kopen, en elke dag één "Nieuw vandaag".
   Alles wat ooit in de dagwinkel lag, blijft daarna in de gewone tabbladen staan (ook kopen kan dan nog),
   en het wordt bij je profiel bewaard, zodat het er ook morgen en de dagen erna nog is.
   De keuze hangt alleen af van de datum: iedereen ziet op dezelfde dag dezelfde spullen. */
const Winkel = (() => {
  /* ---------- kleuren voor varianten: [licht, donker, bijvoeglijk naamwoord] ---------- */
  const K = {
    rood: ['#ff6b6b', '#c0392b', 'Rode'], oranje: ['#ffb020', '#e08a00', 'Oranje'], geel: ['#ffe066', '#e1b100', 'Gele'],
    groen: ['#2ecc71', '#1e9e57', 'Groene'], mint: ['#5ee6c4', '#1fb894', 'Mintgroene'], blauw: ['#4c9aff', '#2f7be0', 'Blauwe'],
    paars: ['#a259ff', '#7b3fe0', 'Paarse'], roze: ['#ff8fc7', '#d63384', 'Roze'], zwart: ['#4a4a68', '#2b2b40', 'Zwarte']
  };
  const heart = (x, y, s, f, st) => `<path d="M${x} ${y + 6 * s} C ${x - 11 * s} ${y - 2 * s} ${x - 6 * s} ${y - 11 * s} ${x} ${y - 4 * s} C ${x + 6 * s} ${y - 11 * s} ${x + 11 * s} ${y - 2 * s} ${x} ${y + 6 * s}Z" fill="${f}"${st ? ` stroke="${st}" stroke-width="2"` : ''}/>`;
  const star5 = (cx, cy, r, f, st) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${f}"${st ? ` stroke="${st}" stroke-width="1.5" stroke-linejoin="round"` : ''}/>`; };
  const flower = (x, y, r, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${r * .8}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .7}" fill="#ffd32a"/>`;
  const clip = (id, body) => `<g clip-path="url(#${id})">${body}</g>`;

  /* ---------- hoedjes (figuur: hoofd rond 60,64 met straal 32) ---------- */
  const HAT = {
    pet: c => `<path d="M26 54 C 26 24 94 24 94 54Z" fill="${c[0]}"/><path d="M58 50 L110 54 C 108 61 70 61 58 58Z" fill="${c[1]}"/><circle cx="60" cy="28" r="4" fill="${c[1]}"/>`,
    muts: c => `<path d="M26 56 C 24 20 96 20 94 56Z" fill="${c[0]}"/><rect x="24" y="48" width="72" height="12" rx="6" fill="${c[1]}"/><circle cx="60" cy="20" r="9" fill="#fff"/>`,
    strik: c => `<g transform="translate(84 36) rotate(20)"><path d="M0 0 L-16 -10 L-16 10Z M0 0 L16 -10 L16 10Z" fill="${c[0]}"/><circle r="5" fill="${c[1]}"/></g>`,
    feest: c => `<path d="M44 34 L60 -4 L76 34Z" fill="${c[0]}"/><path d="M50 22 L70 22 M47 30 L73 30 M54 12 L66 12" stroke="#fff" stroke-width="4" opacity=".8"/><circle cx="60" cy="-6" r="6" fill="${c[1]}"/>`,
    koptelefoon: c => `<path d="M24 64 C 22 18 98 18 96 64" stroke="#2d3436" stroke-width="7" fill="none"/><rect x="14" y="56" width="16" height="24" rx="7" fill="${c[0]}"/><rect x="90" y="56" width="16" height="24" rx="7" fill="${c[0]}"/><rect x="17" y="60" width="4" height="12" rx="2" fill="#fff" opacity=".5"/>`,
    tovenaar: c => `<path d="M22 46 L64 -12 L98 46Z" fill="${c[0]}"/><ellipse cx="60" cy="46" rx="44" ry="9" fill="${c[1]}"/><path d="M58 14 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z M74 30 l1.5 3.5 3.5 .5 -2.5 2 1 3.5 -3 -2 -3 2 1 -3.5 -2.5 -2 3.5 -.5z" fill="#ffe066"/>`,
    kat: c => `<path d="M30 52 C 32 30 88 30 90 52" stroke="${c[1]}" stroke-width="5" fill="none"/><path d="M30 42 L27 12 L52 30Z" fill="${c[0]}"/><path d="M34 37 L32 21 L46 30Z" fill="#ffb3c7"/><path d="M90 42 L93 12 L68 30Z" fill="${c[0]}"/><path d="M86 37 L88 21 L74 30Z" fill="#ffb3c7"/>`,
    antenne: c => `<path d="M30 52 C 32 30 88 30 90 52" stroke="#2d3436" stroke-width="5" fill="none"/><path d="M44 34 C 40 22 46 16 40 6 M76 34 C 80 22 74 16 80 6" stroke="#2d3436" stroke-width="3" fill="none"/><circle cx="40" cy="4" r="7" fill="${c[0]}"/><circle cx="80" cy="4" r="7" fill="${c[0]}"/><circle cx="38" cy="2" r="2.2" fill="#fff"/><circle cx="78" cy="2" r="2.2" fill="#fff"/>`,
    zomer: c => `<ellipse cx="60" cy="44" rx="50" ry="10" fill="#e8c26e"/><path d="M34 44 C 32 16 88 16 86 44Z" fill="#f4d58d"/><path d="M34 38 C 50 42 70 42 86 38 L86 44 C 70 48 50 48 34 44Z" fill="${c[0]}"/><path d="M40 30 C 50 24 66 22 78 28" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>`,
    ridder: c => `<path d="M60 20 C 66 4 86 0 96 6 C 84 8 74 14 70 24Z" fill="${c[0]}"/><path d="M26 58 C 24 22 96 22 94 58Z" fill="#cfd8e3"/><rect x="24" y="50" width="72" height="9" rx="4" fill="#9aa5b8"/><rect x="57" y="24" width="6" height="28" rx="3" fill="#9aa5b8"/><path d="M36 34 C 40 28 46 26 52 26" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`
  };
  const HAT1 = {
    cowboy: () => `<ellipse cx="60" cy="44" rx="52" ry="10" fill="#8a5a32"/><path d="M36 44 C 34 14 46 10 60 18 C 74 10 86 14 84 44Z" fill="#b07a4a"/><rect x="36" y="34" width="48" height="6" fill="#c0392b"/><path d="M44 22 C 50 18 56 20 60 22" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/>`,
    viking: () => `<path d="M28 42 C 12 38 8 22 14 8 C 18 24 26 30 36 32Z" fill="#fff4d6" stroke="#d9c79a" stroke-width="1.5"/><path d="M92 42 C 108 38 112 22 106 8 C 102 24 94 30 84 32Z" fill="#fff4d6" stroke="#d9c79a" stroke-width="1.5"/><path d="M26 54 C 26 20 94 20 94 54Z" fill="#9aa5b8"/><rect x="24" y="48" width="72" height="9" rx="4" fill="#7b8699"/>${[36, 48, 60, 72, 84].map(x => `<circle cx="${x}" cy="52.5" r="2" fill="#dfe6f0"/>`).join('')}<path d="M38 34 C 44 28 50 26 56 26" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>`,
    piraat: () => `<path d="M16 46 C 28 30 44 14 60 14 C 76 14 92 30 104 46 C 86 38 34 38 16 46Z" fill="#2b2b40"/><path d="M16 46 C 34 38 86 38 104 46" stroke="#ffd32a" stroke-width="2.5" fill="none"/><circle cx="60" cy="27" r="6" fill="#fff"/><circle cx="57.5" cy="26" r="1.6" fill="#2b2b40"/><circle cx="62.5" cy="26" r="1.6" fill="#2b2b40"/><path d="M52 34 L68 40 M68 34 L52 40" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    bloemen: () => `<path d="M28 50 C 34 30 86 30 92 50" stroke="#2ecc71" stroke-width="4" fill="none"/>${[[30, 46, '#ff8fc7'], [42, 36, '#fff'], [60, 32, '#ff6b6b'], [78, 36, '#a259ff'], [90, 46, '#ff8fc7']].map(([x, y, c]) => flower(x, y, 4.5, c)).join('')}`,
    chef: () => `<g stroke="#dfe3ee" stroke-width="1.5"><circle cx="42" cy="22" r="13" fill="#fff"/><circle cx="78" cy="22" r="13" fill="#fff"/><circle cx="60" cy="13" r="15" fill="#fff"/><rect x="34" y="28" width="52" height="22" rx="4" fill="#fff"/></g><path d="M40 40 H80" stroke="#e6e9f2" stroke-width="2"/>`,
    eenhoorn: () => `<path d="M30 50 C 32 30 88 30 90 50" stroke="#ff8fc7" stroke-width="5" fill="none"/><path d="M52 36 L60 -8 L68 36Z" fill="#ffe066"/><path d="M54 26 L66 22 M55 16 L65 13 M57 6 L63 4" stroke="#e1a100" stroke-width="2.2"/>${flower(42, 38, 3.5, '#a259ff')}${flower(78, 38, 3.5, '#5ee6c4')}`,
    konijn: () => `<path d="M30 52 C 32 30 88 30 90 52" stroke="#ff8fc7" stroke-width="5" fill="none"/><ellipse cx="44" cy="10" rx="8" ry="24" fill="#f4f1f8" transform="rotate(-14 44 10)"/><ellipse cx="44" cy="12" rx="3.6" ry="16" fill="#ffb3c7" transform="rotate(-14 44 12)"/><ellipse cx="76" cy="10" rx="8" ry="24" fill="#f4f1f8" transform="rotate(14 76 10)"/><ellipse cx="76" cy="12" rx="3.6" ry="16" fill="#ffb3c7" transform="rotate(14 76 12)"/>`,
    kroonzilver: () => `<path d="M32 42 L34 14 L47 28 L60 8 L73 28 L86 14 L88 42Z" fill="#dfe6f0" stroke="#9aa5b8" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="32" r="5" fill="#4c9aff"/><circle cx="44" cy="35" r="3.5" fill="#ff8fc7"/><circle cx="76" cy="35" r="3.5" fill="#a259ff"/>`
  };

  /* ---------- brillen (ogen op 47,66 en 73,66) ---------- */
  const GLS = {
    rond: c => `<g fill="rgba(255,255,255,.25)" stroke="${c[1]}" stroke-width="3"><circle cx="47" cy="66" r="9"/><circle cx="73" cy="66" r="9"/></g><path d="M56 66 h8" stroke="${c[1]}" stroke-width="3"/>`,
    zon: c => `<rect x="36" y="59" width="21" height="14" rx="6" fill="${c[1]}"/><rect x="63" y="59" width="21" height="14" rx="6" fill="${c[1]}"/><path d="M57 64 h6" stroke="${c[1]}" stroke-width="3"/><path d="M40 62 l6 0 M67 62 l6 0" stroke="#fff" stroke-width="2" opacity=".6"/>`,
    hart: c => `${heart(47, 66, 1.05, c[0], c[1])}${heart(73, 66, 1.05, c[0], c[1])}<path d="M57 64 h6" stroke="${c[1]}" stroke-width="2.5"/>`,
    ster: c => `${star5(47, 66, 10, c[0], c[1])}${star5(73, 66, 10, c[0], c[1])}`
  };
  const GLS1 = {
    duik: () => `<rect x="33" y="55" width="54" height="22" rx="10" fill="rgba(140,220,255,.45)" stroke="#ff922b" stroke-width="4"/><path d="M40 60 l8 0" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M93 76 L100 40 L107 37" stroke="#ffd32a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    ski: () => `<rect x="24" y="61" width="72" height="5" fill="#2d3436"/><rect x="33" y="55" width="54" height="22" rx="11" fill="#ffb020" stroke="#2d3436" stroke-width="3"/><path d="M38 62 C 46 58 56 58 62 60" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>`,
    nerd: () => `<g fill="rgba(255,255,255,.2)" stroke="#2d3436" stroke-width="4"><rect x="36" y="58" width="21" height="16" rx="3"/><rect x="63" y="58" width="21" height="16" rx="3"/></g><path d="M57 64 h6" stroke="#2d3436" stroke-width="4"/>`
  };

  /* ---------- shirts (over je eigen shirtkleur, binnen de vorm van het shirt) ---------- */
  const SHIRT = 'M24 142 C 24 112 38 100 60 100 C 82 100 96 112 96 142Z';
  const PAT = {
    streep: c => (L, id) => clip(id, [106, 116, 126, 136].map(y => `<rect x="0" y="${y}" width="120" height="5" fill="${c[0]}"/>`).join('')),
    hartjes: c => (L, id) => clip(id, [[38, 114], [60, 110], [82, 114], [48, 130], [72, 130]].map(([x, y]) => heart(x, y, .55, c[0])).join(''))
  };
  const PAT1 = {
    stippen: () => (L, id) => clip(id, [106, 116, 126, 136].flatMap((y, r) => [24, 36, 48, 60, 72, 84, 96].map(x => `<circle cx="${x + (r % 2) * 6}" cy="${y}" r="2.8" fill="#fff" opacity=".75"/>`)).join('')),
    ruit: () => (L, id) => clip(id, [32, 52, 72, 92].map(x => `<rect x="${x - 4}" y="96" width="8" height="50" fill="rgba(0,0,0,.13)"/>`).join('') + [110, 128].map(y => `<rect x="0" y="${y - 4}" width="120" height="8" fill="rgba(0,0,0,.13)"/>`).join('') + [42, 62, 82].map(x => `<rect x="${x - 1}" y="96" width="2" height="50" fill="rgba(255,255,255,.5)"/>`).join('')),
    blokjes: () => (L, id) => clip(id, [100, 110, 120, 130, 140].flatMap((y, r) => [20, 30, 40, 50, 60, 70, 80, 90].filter((x, k) => (k + r) % 2 === 0).map(x => `<rect x="${x}" y="${y}" width="10" height="10" fill="rgba(255,255,255,.4)"/>`)).join('')),
    bliksem: () => () => `<path d="M64 104 L50 124 H59 L54 140 L71 116 H62 L67 104Z" fill="#ffe066" stroke="#e1a100" stroke-width="1.5" stroke-linejoin="round"/>`,
    zon: () => () => `<g transform="translate(60 122)">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="-1.5" y="-15" width="3" height="6" rx="1.5" fill="#ffb020" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd32a"/><circle cx="-2.5" cy="-1" r="1" fill="#2d3436"/><circle cx="2.5" cy="-1" r="1" fill="#2d3436"/><path d="M-3 2.5 Q0 5 3 2.5" stroke="#2d3436" stroke-width="1.2" fill="none"/></g>`,
    raket: () => () => `<g transform="translate(60 122)"><path d="M0 -16 C 7 -10 7 4 5 8 H-5 C -7 4 -7 -10 0 -16Z" fill="#fff"/><circle cy="-4" r="3" fill="#4c9aff"/><path d="M-5 2 L-10 9 L-5 8Z M5 2 L10 9 L5 8Z" fill="#ff6b6b"/><path d="M-3 9 L0 16 L3 9Z" fill="#ffb020"/></g>`,
    bloem: () => () => flower(60, 120, 6, '#ff8fc7'),
    nacht: () => (L, id) => `<path d="${SHIRT}" fill="#2b2f6b"/>` + clip(id, [[36, 112], [80, 110], [50, 132], [76, 128], [64, 116]].map(([x, y], k) => star5(x, y, k === 4 ? 5 : 3, '#ffe066')).join('') + `<circle cx="88" cy="128" r="6" fill="#fff4c2"/><circle cx="91" cy="126" r="5" fill="#2b2f6b"/>`),
    zilver: () => (L, id) => `<path d="${SHIRT}" fill="#cfd8e3"/>` + clip(id, `<path d="M30 108 L50 140 M70 102 L92 136" stroke="#fff" stroke-width="5" opacity=".6"/>`) + star5(78, 114, 4, '#fff')
  };

  /* ---------- huisdieren (zelfde stijl als js/figuur.js: dikke donkere lijn, gezichtje, glimlichtje) ---------- */
  const O = '#2d2550';
  const V = body => `<svg viewBox="0 0 64 64" class="ri" aria-hidden="true"><g stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const N = 'stroke="none"';
  const eye = (x, y, r = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${O}" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .5}" r="${r * .4}" fill="#fff" stroke="none"/>`;
  const cheeks = (x1, x2, y, r = 3) => `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b9c" opacity=".6" stroke="none"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b9c" opacity=".6" stroke="none"/>`;
  const smile = (x, y, w = 3) => `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke-width="2"/>`;
  const hl = d => `<path d="${d}" fill="#fff" opacity=".55" stroke="none"/>`;
  const PETS = {
    konijn: V(`<ellipse cx="24" cy="12" rx="5" ry="12" fill="#f4f1f8" transform="rotate(-10 24 12)"/><ellipse cx="40" cy="12" rx="5" ry="12" fill="#f4f1f8" transform="rotate(10 40 12)"/><ellipse cx="24" cy="13" rx="2" ry="7" fill="#ffb3c7" ${N} transform="rotate(-10 24 13)"/><ellipse cx="40" cy="13" rx="2" ry="7" fill="#ffb3c7" ${N} transform="rotate(10 40 13)"/>
      <ellipse cx="32" cy="48" rx="15" ry="12" fill="#f4f1f8"/><circle cx="32" cy="30" r="13" fill="#f4f1f8"/>${hl('M24 22 C 27 19 31 18 34 19 C 30 21 27 23 25 26Z')}${eye(27, 29)}${eye(37, 29)}<path d="M30 33 L34 33 L32 35.5Z" fill="#ff7b9c" stroke-width="1.4"/>${cheeks(22, 42, 34)}${smile(32, 36, 2.5)}<ellipse cx="25" cy="59" rx="5" ry="3" fill="#f4f1f8"/><ellipse cx="39" cy="59" rx="5" ry="3" fill="#f4f1f8"/>`),
    pinguin: V(`<ellipse cx="32" cy="38" rx="17" ry="21" fill="#3d3d5c"/><path d="M15 36 C 8 42 10 50 14 52 C 15 46 17 42 18 38Z" fill="#3d3d5c"/><path d="M49 36 C 56 42 54 50 50 52 C 49 46 47 42 46 38Z" fill="#3d3d5c"/><ellipse cx="32" cy="44" rx="11" ry="14" fill="#fff"/><ellipse cx="32" cy="27" rx="11" ry="8.5" fill="#fff"/>${hl('M20 26 C 21 20 25 17 29 17 C 25 20 23 23 22 28Z')}${eye(28, 26)}${eye(36, 26)}<path d="M29 30 L35 30 L32 34Z" fill="#ffb020" stroke-width="1.6"/>${cheeks(23, 41, 31, 2.4)}<ellipse cx="26" cy="59" rx="5" ry="2.6" fill="#ffb020"/><ellipse cx="38" cy="59" rx="5" ry="2.6" fill="#ffb020"/>`),
    vos: V(`<path d="M42 54 C 60 52 62 30 52 24 C 54 36 48 44 40 46Z" fill="#ff922b"/><path d="M53 26 C 58 30 58 36 56 40 C 54 34 52 30 50 28Z" fill="#fff" stroke-width="1.6"/>
      <ellipse cx="29" cy="47" rx="14" ry="11" fill="#ff922b"/><ellipse cx="29" cy="50" rx="7" ry="7" fill="#fff" stroke-width="1.6"/><path d="M15 22 L17 6 L27 16Z" fill="#ff922b"/><path d="M43 22 L41 6 L31 16Z" fill="#ff922b"/><path d="M18 18 L18.5 10 L23 15Z M40 18 L39.5 10 L35 15Z" fill="#2d2550" stroke="none"/>
      <ellipse cx="29" cy="27" rx="15" ry="12" fill="#ff922b"/><path d="M16 30 C 20 40 38 40 42 30 C 36 34 22 34 16 30Z" fill="#fff" stroke-width="1.8"/>${hl('M19 22 C 22 18 27 17 31 18 C 26 20 23 22 21 25Z')}${eye(23, 26)}${eye(35, 26)}<circle cx="29" cy="32" r="2.2" fill="${O}"/>${cheeks(18, 40, 31, 2.6)}<ellipse cx="22" cy="58" rx="4" ry="2.6" fill="#2d2550"/><ellipse cx="36" cy="58" rx="4" ry="2.6" fill="#2d2550"/>`),
    panda: V(`<ellipse cx="32" cy="47" rx="16" ry="13" fill="#fff"/><path d="M17 44 C 12 50 14 56 19 56 C 21 52 21 48 20 44Z M47 44 C 52 50 50 56 45 56 C 43 52 43 48 44 44Z" fill="#2b2b40"/><circle cx="19" cy="15" r="6" fill="#2b2b40"/><circle cx="45" cy="15" r="6" fill="#2b2b40"/><circle cx="32" cy="28" r="15" fill="#fff"/>
      <ellipse cx="25.5" cy="27" rx="5" ry="6" fill="#2b2b40" stroke="none" transform="rotate(-20 25.5 27)"/><ellipse cx="38.5" cy="27" rx="5" ry="6" fill="#2b2b40" stroke="none" transform="rotate(20 38.5 27)"/><circle cx="26" cy="27" r="2" fill="#fff" stroke="none"/><circle cx="38" cy="27" r="2" fill="#fff" stroke="none"/>${hl('M21 18 C 24 15 29 14 32 15 C 28 17 25 19 23 21Z')}<ellipse cx="32" cy="33" rx="2.6" ry="1.8" fill="${O}"/>${smile(32, 35.5, 2.5)}${cheeks(20, 44, 34, 2.4)}<ellipse cx="24" cy="59" rx="5" ry="3" fill="#2b2b40"/><ellipse cx="40" cy="59" rx="5" ry="3" fill="#2b2b40"/>`),
    kikker: V(`<ellipse cx="32" cy="42" rx="20" ry="16" fill="#51cf66"/><ellipse cx="32" cy="47" rx="12" ry="9" fill="#b2f2bb" stroke-width="1.8"/><circle cx="21" cy="24" r="8" fill="#51cf66"/><circle cx="43" cy="24" r="8" fill="#51cf66"/><circle cx="21" cy="24" r="5" fill="#fff" stroke-width="1.6"/><circle cx="43" cy="24" r="5" fill="#fff" stroke-width="1.6"/>${eye(21, 24, 2.4)}${eye(43, 24, 2.4)}
      ${hl('M16 34 C 20 30 26 29 30 30 C 25 32 21 34 19 37Z')}<path d="M22 37 Q32 45 42 37" fill="none" stroke-width="2.2"/>${cheeks(16, 48, 38, 3)}<path d="M14 56 C 18 52 24 54 24 58 M50 56 C 46 52 40 54 40 58" fill="none" stroke-width="2.2"/>`),
    uiltje: V(`<path d="M16 22 L18 10 L26 18Z M48 22 L46 10 L38 18Z" fill="#7b5cff"/><ellipse cx="32" cy="38" rx="18" ry="21" fill="#8f6bff"/><ellipse cx="32" cy="45" rx="11" ry="12" fill="#d9ccff" stroke-width="1.8"/><path d="M27 42 q2 2 4 0 M33 46 q2 2 4 0 M27 50 q2 2 4 0" fill="none" stroke="#a48bff" stroke-width="1.6"/>
      <circle cx="24.5" cy="28" r="7.5" fill="#fff" stroke="#ffb020" stroke-width="2.6"/><circle cx="39.5" cy="28" r="7.5" fill="#fff" stroke="#ffb020" stroke-width="2.6"/>${eye(24.5, 28, 2.8)}${eye(39.5, 28, 2.8)}<path d="M29.5 33 L34.5 33 L32 38Z" fill="#ffb020" stroke-width="1.6"/>${hl('M18 24 C 19 18 23 15 28 15 C 23 18 21 21 20 26Z')}<ellipse cx="26" cy="59" rx="4" ry="2.4" fill="#ffb020"/><ellipse cx="38" cy="59" rx="4" ry="2.4" fill="#ffb020"/>`)
  };
  const PET_NAMES = { konijn: 'Konijntje', pinguin: 'Pinguïn', vos: 'Vosje', panda: 'Panda', kikker: 'Kikker', uiltje: 'Uiltje' };
  const PET_PRICE = { konijn: 130, pinguin: 160, vos: 180, panda: 200, kikker: 120, uiltje: 220 };

  /* ---------- de catalogus van de dagwinkel ---------- */
  const ITEMS = [];
  const add = (cat, id, price, label, draw, nieuw) => { ITEMS.push({ cat, id, price, label, nieuw: !!nieuw }); if (draw) Art.extra[cat][id] = draw; };
  /* echt nieuwe spullen: die komen als "Nieuw vandaag" */
  const H1 = { cowboy: [120, 'Cowboyhoed'], viking: [180, 'Vikinghelm'], piraat: [160, 'Piratenhoed'], bloemen: [110, 'Bloemenkrans'], chef: [100, 'Koksmuts'], eenhoorn: [220, 'Eenhoornhoorn'], konijn: [120, 'Konijnenoren'], kroonzilver: [260, 'Zilveren kroon'] };
  for (const [id, [pr, lb]] of Object.entries(H1)) add('hat', id, pr, lb, () => HAT1[id](), true);
  add('hat', 'kat-zwart', 110, 'Kattenoren', () => HAT.kat(K.zwart), true);
  add('hat', 'antenne-groen', 120, 'Alien-voelsprieten', () => HAT.antenne(K.groen), true);
  add('hat', 'zomer-blauw', 110, 'Zomerhoed', () => HAT.zomer(K.blauw), true);
  add('hat', 'ridder-rood', 200, 'Ridderhelm', () => HAT.ridder(K.rood), true);
  const G1 = { duik: [120, 'Duikbril'], ski: [130, 'Skibril'], nerd: [90, 'Slimme bril'] };
  for (const [id, [pr, lb]] of Object.entries(G1)) add('glasses', id, pr, lb, () => GLS1[id](), true);
  add('glasses', 'hart-rood', 110, 'Hartjesbril', () => GLS.hart(K.rood), true);
  const P1 = { stippen: [90, 'Stippen'], ruit: [100, 'Ruitjes'], blokjes: [100, 'Blokjes'], bliksem: [120, 'Bliksem'], zon: [110, 'Zonnetje'], raket: [130, 'Raket'], bloem: [100, 'Bloem'], nacht: [200, 'Sterrennacht'], zilver: [300, 'Zilver'] };
  for (const [id, [pr, lb]] of Object.entries(P1)) add('pattern', id, pr, lb, PAT1[id](), true);
  add('pattern', 'hartjes-roze', 110, 'Hartjes', PAT.hartjes(K.roze), true);
  for (const id of Object.keys(PETS)) { Art.pets[id] = PETS[id]; add('pet', id, PET_PRICE[id], PET_NAMES[id], null, true); }
  /* kleurvarianten: liggen af en toe in de winkel */
  const VAR = [['hat', 'pet', 'pet', 60, ['groen', 'blauw', 'paars', 'zwart', 'oranje', 'roze']], ['hat', 'muts', 'muts', 60, ['rood', 'groen', 'paars', 'roze', 'oranje']],
    ['hat', 'strik', 'strik', 50, ['blauw', 'paars', 'geel', 'mint']], ['hat', 'feest', 'feesthoed', 80, ['blauw', 'groen', 'paars']],
    ['hat', 'koptelefoon', 'koptelefoon', 140, ['roze', 'groen', 'oranje']], ['hat', 'tovenaar', 'tovenaarshoed', 220, ['groen', 'rood']],
    ['hat', 'kat', 'kattenoren', 110, ['oranje', 'roze']], ['hat', 'antenne', 'voelsprieten', 120, ['roze', 'paars']], ['hat', 'zomer', 'zomerhoed', 110, ['roze', 'mint']], ['hat', 'ridder', 'ridderhelm', 200, ['blauw']],
    ['glasses', 'rond', 'ronde bril', 70, ['rood', 'blauw', 'paars', 'groen']], ['glasses', 'zon', 'zonnebril', 100, ['roze', 'blauw', 'paars']],
    ['glasses', 'hart', 'hartjesbril', 110, ['roze', 'paars']], ['glasses', 'ster', 'sterrenbril', 130, ['geel', 'blauw']],
    ['pattern', 'streep', 'strepen', 60, ['geel', 'roze', 'mint']], ['pattern', 'hartjes', 'hartjes', 110, ['rood', 'paars']]];
  const NOUN = { hat: HAT, glasses: GLS, pattern: PAT };
  for (const [cat, base, noun, pr, cols] of VAR) for (const c of cols) {
    const id = base + '-' + c; if (ITEMS.some(x => x.cat === cat && x.id === id)) continue;
    const f = NOUN[cat][base](K[c]);
    add(cat, id, pr, `${K[c][2]} ${noun}`, cat === 'pattern' ? f : () => f, false);
  }

  /* ---------- welke spullen liggen er vandaag? ---------- */
  const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (arr, seed) => { const a = arr.slice(), R = rng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NEW = shuffle(ITEMS.filter(x => x.nieuw), 7);   /* elke dag de volgende: pas na een hele ronde komt er een terug */
  const START = dayNum(new Date(2026, 11, 6));   /* de eerste dag van de dagwinkel */
  const dayOf = n => {
    const special = NEW[n % NEW.length];
    /* 4 andere spullen, elke dag anders gehusseld, uit verschillende soorten */
    const rest = shuffle(ITEMS.filter(x => x !== special), n * 31 + 5), offers = [], cats = {};
    for (const it of rest) { if (offers.length >= 4) break; if ((cats[it.cat] || 0) >= 2) continue; cats[it.cat] = (cats[it.cat] || 0) + 1; offers.push(it); }
    return { special, offers };
  };
  const today = () => ({ day: localDay(), ...dayOf(dayNum()) });
  /* alles wat sinds de eerste dag in de winkel heeft gelegen (tot en met vandaag) */
  const released = () => { const seen = new Set(), end = dayNum(); for (let n = Math.min(START, end); n <= end; n++) { const d = dayOf(n); seen.add(key(d.special)); d.offers.forEach(it => seen.add(key(it))); } return seen; };
  /* bewaar het bij het profiel: zo blijft het er, ook als de winkel later verandert */
  const remember = p => { const list = p.shopItems || (p.shopItems = []); let added = false; for (const k of released()) if (!list.includes(k)) { list.push(k); added = true; } return added; };
  const inCat = (cat, p) => { const have = new Set([...(p.shopItems || []), ...released(), ...p.owned]); return ITEMS.filter(x => x.cat === cat && have.has(key(x))).map(x => [x.id, x.price, x.label]); };
  const key = it => it.cat + ':' + it.id;
  const find = (cat, id) => ITEMS.find(x => x.cat === cat && x.id === id);
  /* spullen uit de dagwinkel die je al hebt: die staan ook gewoon in hun eigen tabblad */
  const unseen = p => p.shopDay !== localDay();
  const left = () => { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.floor((m - n) / 1000)); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60); return h ? `${h} uur en ${mi} min` : `${mi} min`; };
  const preview = (it, L, size = 84) => it.cat === 'pet' ? `<span class="pet-prev">${Art.pet(it.id)}</span>` : Art.kid({ ...L, [it.cat]: it.id }, size);
  const icon = (it, L) => it.cat === 'pet' ? Art.pet(it.id) : it.cat === 'pattern' ? Art.kid({ ...L, pattern: it.id }, 40) : Art.kidHead({ ...L, [it.cat]: it.id }, 40);
  const CATN = { hat: 'Hoedje', glasses: 'Bril', pattern: 'Shirt', pet: 'Huisdier' };
  return { ITEMS, today, key, find, inCat, remember, released, unseen, left, preview, icon, localDay, CATN };
})();

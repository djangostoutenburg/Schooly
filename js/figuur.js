/* Slimzy – meer doen met je figuur: je eigen kamer inrichten, dansjes, getekende huisdieren
   en het spel "Rennen & rekenen" waarin je eigen figuur meedoet. */
(() => {
  const O = '#2d2550';
  const V = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" class="ri" aria-hidden="true"><g stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const P = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const C = (cx, cy, r, f, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${x}/>`;
  const R = (x, y, w, h, rx, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const E = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
  const N = 'stroke="none"';
  const hl = d => `<path d="${d}" fill="#fff" opacity=".55" stroke="none"/>`;
  const eye = (x, y, r = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${O}" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .5}" r="${r * .4}" fill="#fff" stroke="none"/>`;
  const cheeks = (x1, x2, y, r = 3) => `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b9c" opacity=".6" stroke="none"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#ff7b9c" opacity=".6" stroke="none"/>`;
  const smile = (x, y, w = 3) => `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke-width="2"/>`;
  const star = (cx, cy, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return P(d + 'Z', f); };

  /* ---------- getekende huisdieren (de id's blijven de oude, zodat gekochte dieren blijven werken) ---------- */
  const pet = (body) => V(64, 64, body);
  Art.pets = {
    kuiken: pet(`${E(32, 40, 18, 17, '#ffd84d')}${C(32, 22, 13, '#ffd84d')}${P('M30 6 C 30 2 34 2 34 6 M34 8 C 37 4 40 6 38 9', 'none', 'stroke-width="2"')}${eye(27, 21)}${eye(37, 21)}${P('M29 27 L32 31 L35 27Z', '#ff9f43', 'stroke-width="1.8"')}${cheeks(23, 41, 26, 2.4)}
      ${P('M16 40 C 10 36 10 46 18 46', '#ffc61a')}${P('M26 56 l-2 6 M38 56 l2 6', 'none', 'stroke="#ff9f43" stroke-width="3"')}${hl('M22 36 a6 6 0 0 1 4 -4 l1 1.6 a4 4 0 0 0 -3 3z')}`),
    hamster: pet(`${C(18, 20, 7, '#e8a55c')}${C(46, 20, 7, '#e8a55c')}${C(18, 20, 3.5, '#ffb3c6', N)}${C(46, 20, 3.5, '#ffb3c6', N)}${E(32, 38, 24, 21, '#e8a55c')}${P('M14 44 C 18 56 46 56 50 44 C 44 50 20 50 14 44Z', '#fff2df', 'stroke-width="2"')}
      ${eye(24, 34)}${eye(40, 34)}${C(32, 40, 2.2, '#ff7b9c', 'stroke-width="1.4"')}${smile(32, 43, 2.5)}${cheeks(18, 46, 42)}`),
    schildpad: pet(`${E(30, 52, 22, 6, '#3cae5b')}${C(52, 38, 9, '#7bd389')}${eye(54, 36, 2)}${smile(54, 41, 2)}${P('M8 50 C 8 30 22 22 32 22 C 44 22 52 32 52 46 C 52 50 50 52 46 52 H12 C 9 52 8 51 8 50Z', '#2e8b57')}
      ${P('M18 34 L26 28 L36 28 L44 36 L38 46 L22 46Z', '#46b06d', 'stroke-width="2"')}${P('M14 58 v4 M44 58 v4', 'none', 'stroke-width="3"')}${hl('M16 32 a10 10 0 0 1 6 -6 l1 1.6 a8 8 0 0 0 -5 5z')}`),
    hond: pet(`${P('M14 14 C 6 18 6 34 14 36 C 18 30 18 20 14 14Z', '#8a5a2b')}${P('M50 14 C 58 18 58 34 50 36 C 46 30 46 20 50 14Z', '#8a5a2b')}${E(32, 32, 19, 18, '#e0a868')}${E(32, 42, 11, 8, '#fff2df', 'stroke-width="2"')}
      ${eye(25, 28)}${eye(39, 28)}${E(32, 37, 4, 3, O, N)}${P('M28 44 Q32 48 36 44', 'none', 'stroke-width="2"')}${P('M31 46 Q32 54 36 50 Q36 46 33 46Z', '#ff7b9c', 'stroke-width="1.6"')}${C(42, 22, 4, '#8a5a2b', N)}`),
    kat: pet(`${P('M14 26 L12 6 L26 16Z', '#ffa94d')}${P('M50 26 L52 6 L38 16Z', '#ffa94d')}${P('M16 22 L15 12 L22 18Z', '#ffb3c6', N)}${P('M48 22 L49 12 L42 18Z', '#ffb3c6', N)}${E(32, 34, 21, 18, '#ffa94d')}
      ${P('M24 18 l2 6 M32 16 v7 M40 18 l-2 6', 'none', 'stroke="#e67e22" stroke-width="2.4"')}${eye(25, 32)}${eye(39, 32)}${P('M30 38 L34 38 L32 40.5Z', '#ff7b9c', 'stroke-width="1.4"')}${P('M28 43 Q32 46 32 41 Q32 46 36 43', 'none', 'stroke-width="1.8"')}
      ${P('M12 38 L2 36 M12 42 L2 44 M52 38 L62 36 M52 42 L62 44', 'none', 'stroke-width="1.4"')}`),
    papegaai: pet(`${P('M38 50 L44 62 L36 58 L32 62 L30 52Z', '#4c9aff')}${E(32, 38, 15, 18, '#2ecc71')}${C(32, 20, 13, '#ff5a5f')}${P('M20 34 C 14 40 16 50 24 50 C 22 44 22 40 20 34Z', '#ffcc33', 'stroke-width="2"')}
      ${eye(27, 18)}${eye(37, 18)}${P('M30 24 C 30 22 36 22 36 25 C 36 30 32 31 31 28Z', '#ffcc33', 'stroke-width="1.8"')}${P('M28 6 C 30 2 34 2 34 8', '#ff5a5f', 'stroke-width="2"')}${E(40, 42, 5, 7, '#27ae60', 'stroke-width="1.6"')}`),
    egel: pet(`${P('M8 44 L4 34 L12 32 L8 22 L18 24 L18 12 L28 18 L32 6 L38 18 L48 12 L48 24 L56 26 L52 36 L60 42 L52 50 H12Z', '#8a6a4a')}${E(40, 42, 16, 12, '#f4d3a1')}${eye(38, 39, 2.2)}${eye(48, 39, 2.2)}${C(56, 44, 2.8, O, N)}${smile(44, 46, 2.4)}${cheeks(34, 50, 44, 2.4)}
      ${P('M22 54 v6 M40 54 v6', 'none', 'stroke-width="3"')}`),
    draak: pet(`${P('M14 30 L2 18 L18 22 Z M50 30 L62 18 L46 22Z', '#a259ff')}${P('M44 48 C 56 50 60 40 58 34', 'none', 'stroke="#2ecc71" stroke-width="6"')}${P('M56 32 L62 30 L60 36Z', '#ffcc33', 'stroke-width="1.6"')}${E(32, 44, 16, 15, '#2ecc71')}${E(32, 48, 9, 9, '#b8f2c8', 'stroke-width="2"')}
      ${C(32, 24, 14, '#2ecc71')}${P('M24 12 L22 4 L28 10 M40 12 L42 4 L36 10', '#ffcc33', 'stroke-width="2"')}${eye(27, 22)}${eye(37, 22)}${E(32, 30, 6, 3.6, '#b8f2c8', 'stroke-width="1.6"')}${C(30, 30, .9, O, N)}${C(34, 30, .9, O, N)}${cheeks(22, 42, 28, 2.4)}`)
  };
  Art.pet = id => Art.pets[id] || '';

  /* ---------- kamerspullen ---------- */
  const WALL = {
    blauw: ['#cfe6ff', ''], roze: ['#ffd9e8', ''], mint: ['#c8f5e3', ''], geel: ['#fff1b8', ''],
    strepen: ['#e8e0ff', 'repeating-linear-gradient(90deg, rgba(255,255,255,.55) 0 18px, transparent 18px 36px)'],
    stippen: ['#ffe2cc', 'radial-gradient(circle, rgba(255,255,255,.75) 3.5px, transparent 4px) 0 0/26px 26px'],
    sterren: ['#d9d2ff', 'radial-gradient(circle, #fff3a6 2.5px, transparent 3px) 0 0/34px 34px, radial-gradient(circle, #fff 1.8px, transparent 2.2px) 17px 17px/34px 34px'],
    ruimte: ['#2b2a5a', 'radial-gradient(circle, #fff 1.6px, transparent 2px) 0 0/30px 30px, radial-gradient(circle, #ffe066 2px, transparent 2.6px) 15px 12px/46px 46px']
  };
  const wallBg = c => { const w = WALL[c] || WALL.blauw; return (w[1] ? w[1] + ', ' : '') + w[0]; };
  const sw = c => `<span class="wall-sw" style="background:${wallBg(c)}"></span>`;
  const ROOM = {
    behang: { name: 'Behang', items: [['blauw', 0, 'Lichtblauw'], ['roze', 30, 'Roze'], ['mint', 30, 'Mint'], ['geel', 30, 'Zonnegeel'], ['strepen', 60, 'Strepen'], ['stippen', 60, 'Stippen'], ['sterren', 90, 'Sterren'], ['ruimte', 160, 'Ruimte']] },
    bed: { name: 'Bed', items: [['simpel', 60, 'Bed'], ['stapel', 150, 'Stapelbed'], ['auto', 220, 'Raceautobed'], ['kasteel', 220, 'Kasteelbed']] },
    kast: { name: 'Kast', items: [['boeken', 70, 'Boekenkast'], ['kist', 60, 'Speelgoedkist'], ['aquarium', 160, 'Aquarium']] },
    poster: { name: 'Poster', items: [['voetbal', 30, 'Voetbal'], ['dino', 40, 'Dino'], ['regenboog', 40, 'Regenboog'], ['planeten', 60, 'Planeten']] },
    lamp: { name: 'Lamp', items: [['hang', 40, 'Hanglamp'], ['slinger', 60, 'Lichtjes'], ['disco', 130, 'Discobal']] },
    kleed: { name: 'Kleed', items: [['rond', 40, 'Rond kleed'], ['regenboog', 70, 'Regenboogkleed'], ['veld', 90, 'Voetbalveld']] },
    plant: { name: 'Plant', items: [['plant', 30, 'Plant'], ['cactus', 30, 'Cactus'], ['zonnebloem', 45, 'Zonnebloem']] },
    speelgoed: { name: 'Speelgoed', items: [['beer', 50, 'Teddybeer'], ['robot', 90, 'Robot'], ['gitaar', 110, 'Gitaar'], ['raket', 140, 'Raket']] }
  };
  const BED = {
    simpel: V(120, 70, `${R(4, 14, 10, 54, 3, '#b5651d')}${R(106, 30, 10, 38, 3, '#b5651d')}${R(10, 36, 100, 18, 5, '#fff')}${R(10, 40, 100, 18, 5, '#4c9aff')}${R(16, 26, 26, 14, 7, '#fff')}${P('M50 40 H110', 'none', 'stroke-width="2" opacity=".3"')}`),
    stapel: V(120, 110, `${R(4, 4, 8, 104, 3, '#b5651d')}${R(108, 4, 8, 104, 3, '#b5651d')}${R(10, 34, 100, 10, 4, '#ff5a5f')}${R(16, 24, 22, 11, 5, '#fff')}${R(10, 82, 100, 14, 4, '#2ecc71')}${R(16, 70, 22, 12, 5, '#fff')}${R(8, 42, 104, 6, 2, '#d08a4a')}${R(8, 94, 104, 6, 2, '#d08a4a')}
      ${P('M92 48 V82 M104 48 V82 M92 58 H104 M92 70 H104', 'none', 'stroke-width="2.4"')}`),
    auto: V(130, 74, `${P('M6 52 V34 C 6 26 12 22 20 22 L38 22 L50 8 H86 L98 22 H112 C 120 22 124 28 124 36 V52Z', '#ff5a5f')}${P('M54 12 L46 22 H74 V12Z M80 12 V22 H94 L88 12Z', '#bfe6ff', 'stroke-width="2"')}${R(18, 30, 70, 14, 6, '#fff')}${R(22, 26, 20, 10, 5, '#fff')}
      ${C(32, 58, 11, '#3b3355')}${C(100, 58, 11, '#3b3355')}${C(32, 58, 4, '#c9c4d9', N)}${C(100, 58, 4, '#c9c4d9', N)}${C(110, 36, 4, '#ffcc33', 'stroke-width="1.6"')}${hl('M10 32 h10 v3 h-10z')}`),
    kasteel: V(124, 100, `${P('M4 98 V30 H12 V22 H20 V30 H28 V22 H36 V30 H44 V98Z', '#c9b8ff')}${P('M80 98 V30 H88 V22 H96 V30 H104 V22 H112 V30 H120 V98Z', '#c9b8ff')}${P('M24 14 L32 2 L40 14Z M100 14 L108 2 L116 14Z', '#ff7b9c', 'stroke-width="2"')}${P('M32 2 V14 M108 2 V14', 'none')}
      ${R(40, 58, 44, 22, 6, '#fff')}${R(40, 64, 44, 22, 6, '#ff7b9c')}${R(46, 52, 16, 10, 5, '#fff')}${R(4, 84, 116, 14, 3, '#a98bff')}${star(62, 42, 7, '#ffcc33')}`)
  };
  const KAST = {
    boeken: V(70, 110, `${R(4, 4, 62, 104, 4, '#c98a4b')}${R(10, 10, 50, 28, 2, '#8a5a2b')}${R(10, 42, 50, 28, 2, '#8a5a2b')}${R(10, 74, 50, 28, 2, '#8a5a2b')}
      ${R(13, 16, 7, 22, 1, '#ff5a5f', 'stroke-width="1.6"')}${R(21, 14, 7, 24, 1, '#4c9aff', 'stroke-width="1.6"')}${R(29, 18, 7, 20, 1, '#ffcc33', 'stroke-width="1.6"')}${R(40, 20, 16, 18, 2, '#2ecc71', 'stroke-width="1.6" transform="rotate(-12 48 29)"')}
      ${R(13, 48, 7, 22, 1, '#a259ff', 'stroke-width="1.6"')}${R(21, 50, 7, 20, 1, '#ff7b9c', 'stroke-width="1.6"')}${C(44, 62, 8, '#ffcc33', 'stroke-width="1.6"')}${R(14, 84, 20, 18, 3, '#4c9aff', 'stroke-width="1.6"')}${R(38, 80, 7, 22, 1, '#2ecc71', 'stroke-width="1.6"')}${R(46, 82, 7, 20, 1, '#ff5a5f', 'stroke-width="1.6"')}`),
    kist: V(80, 64, `${R(4, 22, 72, 40, 5, '#4c9aff')}${P('M4 26 C 4 8 76 8 76 26Z', '#3a86e8')}${R(34, 22, 12, 10, 3, '#ffcc33', 'stroke-width="2"')}${star(20, 44, 7, '#ffcc33')}${star(60, 44, 7, '#ff7b9c')}${C(40, 10, 6, '#ff5a5f', 'stroke-width="2"')}`),
    aquarium: V(90, 100, `${R(6, 70, 78, 28, 3, '#8a5a2b')}${R(4, 8, 82, 62, 6, '#bfe6ff')}${P('M6 22 H84', 'none', 'stroke="#7ec8ff" stroke-width="2"')}${P('M14 66 C 14 56 18 50 16 42 M22 66 C 22 58 26 52 24 46', 'none', 'stroke="#2ecc71" stroke-width="3"')}
      ${P('M40 40 C 46 32 58 32 62 40 C 58 48 46 48 40 40Z', '#ff9f43', 'stroke-width="2"')}${P('M62 40 L70 34 V46Z', '#ff9f43', 'stroke-width="2"')}${C(47, 39, 1.6, O, N)}${P('M26 32 C 30 28 36 28 38 32 C 36 36 30 36 26 32Z', '#ff7b9c', 'stroke-width="2"')}${C(66, 24, 2.4, '#fff', 'stroke-width="1.4"')}${C(70, 16, 1.8, '#fff', 'stroke-width="1.4"')}`)
  };
  const POSTER = {
    voetbal: V(60, 72, `${R(3, 3, 54, 66, 3, '#2ecc71')}${C(30, 32, 15, '#fff')}${P('M30 25 L36 29 L34 36 H26 L24 29Z', O, N)}${P('M8 58 H52', 'none', 'stroke="#fff" stroke-width="3"')}${C(30, 32, 15, 'none')}`),
    dino: V(60, 72, `${R(3, 3, 54, 66, 3, '#ffe9a8')}${P('M10 56 C 10 40 20 34 30 36 C 34 22 42 16 50 20 C 54 24 52 30 46 30 C 44 40 44 50 40 56Z', '#2ecc71', 'stroke-width="2"')}${C(48, 23, 1.6, O, N)}${P('M18 38 l3 -5 l3 4 l3 -6 l3 5', 'none', 'stroke="#27ae60" stroke-width="2"')}${P('M16 56 v6 M34 56 v6', 'none', 'stroke-width="3"')}`),
    regenboog: V(60, 72, `${R(3, 3, 54, 66, 3, '#fff')}${['#ff5a5f', '#ffb020', '#ffe066', '#2ecc71', '#4c9aff'].map((c, i) => P(`M${10 + i * 4} 52 A${20 - i * 4} ${20 - i * 4} 0 0 1 ${50 - i * 4} 52`, 'none', `stroke="${c}" stroke-width="4.5"`)).join('')}${E(12, 54, 7, 4, '#fff', 'stroke-width="1.6"')}${E(48, 54, 7, 4, '#fff', 'stroke-width="1.6"')}`),
    planeten: V(60, 72, `${R(3, 3, 54, 66, 3, '#2b2a5a')}${C(22, 26, 10, '#ff9f43', 'stroke-width="2"')}${E(22, 26, 16, 4, 'none', 'stroke="#ffe066" stroke-width="2" transform="rotate(-15 22 26)"')}${C(42, 50, 7, '#4c9aff', 'stroke-width="2"')}${C(44, 16, 2, '#fff', N)}${C(12, 54, 1.6, '#fff', N)}${C(50, 32, 1.4, '#fff', N)}`)
  };
  const LAMP = {
    hang: V(50, 70, `${P('M25 0 V30', 'none', 'stroke-width="2"')}${P('M8 50 C 8 34 42 34 42 50Z', '#ffcc33')}${E(25, 52, 9, 5, '#fff6a8', 'stroke-width="1.6"')}`),
    slinger: V(200, 40, `${P('M0 6 Q50 30 100 10 Q150 -6 200 16', 'none', 'stroke-width="1.8"')}${[[14, 13, '#ff5a5f'], [36, 21, '#ffcc33'], [58, 22, '#2ecc71'], [80, 17, '#4c9aff'], [102, 10, '#ff7b9c'], [124, 6, '#ffcc33'], [146, 6, '#a259ff'], [168, 9, '#2ecc71'], [190, 14, '#ff5a5f']].map(([x, y, c]) => E(x, y + 6, 4, 6, c, 'stroke-width="1.6" class="bulb"')).join('')}`),
    disco: V(60, 80, `${P('M30 0 V18', 'none', 'stroke-width="2"')}${C(30, 44, 22, '#c9d6e8')}${P('M8 44 H52 M30 22 V66 M14 30 Q30 38 46 30 M14 58 Q30 50 46 58 M18 26 Q24 44 18 62 M42 26 Q36 44 42 62', 'none', 'stroke="#8aa0bf" stroke-width="1.4"')}${R(20, 32, 6, 6, 1, '#fff', N)}${R(34, 46, 6, 6, 1, '#fff', N)}${R(36, 30, 4, 4, 1, '#bfe6ff', N)}${C(30, 44, 22, 'none')}`)
  };
  const KLEED = {
    rond: V(160, 40, `${E(80, 20, 76, 17, '#ffb3c6')}${E(80, 20, 58, 12, '#ff7b9c', 'stroke-width="2"')}${E(80, 20, 36, 7, '#ffb3c6', 'stroke-width="2"')}`),
    regenboog: V(160, 40, `${['#a259ff', '#4c9aff', '#2ecc71', '#ffe066', '#ffb020', '#ff5a5f'].map((c, i) => E(80, 20, 76 - i * 12, 17 - i * 2.6, c, 'stroke-width="2"')).join('')}`),
    veld: V(160, 40, `${P('M14 4 H146 L156 36 H4Z', '#3cae5b')}${P('M80 4 V36 M14 4 L4 36 M146 4 L156 36', 'none', 'stroke="#fff" stroke-width="2"')}${E(80, 20, 14, 7, 'none', 'stroke="#fff" stroke-width="2"')}${C(80, 20, 2, '#fff', N)}`)
  };
  const PLANT = {
    plant: V(50, 80, `${P('M25 46 C 10 40 4 26 8 16 C 18 20 24 32 25 46Z', '#2ecc71')}${P('M25 46 C 40 40 46 26 42 14 C 32 18 26 30 25 46Z', '#27ae60')}${P('M25 46 C 22 30 24 14 26 6 C 32 18 30 32 25 46Z', '#55efc4')}${P('M10 48 H40 L36 78 H14Z', '#e17055')}${R(8, 44, 34, 8, 3, '#f08a6c')}`),
    cactus: V(50, 80, `${P('M18 50 V20 C 18 10 32 10 32 20 V50Z', '#2ecc71')}${P('M18 36 H10 V24 C 10 20 16 20 16 24 V30 H18 M32 32 H40 V20 C 40 16 34 16 34 20 V26 H32', '#2ecc71')}${C(25, 9, 4, '#ff7b9c', 'stroke-width="1.6"')}${P('M10 48 H40 L36 78 H14Z', '#ffcc33')}${R(8, 44, 34, 8, 3, '#ffd84d')}`),
    zonnebloem: V(50, 90, `${P('M25 34 V60', 'none', 'stroke="#27ae60" stroke-width="4"')}${P('M25 52 C 32 44 40 46 40 50 C 34 54 28 54 25 52Z', '#2ecc71', 'stroke-width="1.8"')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => E(25 + 13 * Math.cos(i * Math.PI / 4), 20 + 13 * Math.sin(i * Math.PI / 4), 6, 4, '#ffcc33', `stroke-width="1.6" transform="rotate(${i * 45} ${25 + 13 * Math.cos(i * Math.PI / 4)} ${20 + 13 * Math.sin(i * Math.PI / 4)})"`)).join('')}${C(25, 20, 9, '#8a5a2b')}${eye(22, 19, 1.6)}${eye(28, 19, 1.6)}
      ${P('M12 60 H38 L35 88 H15Z', '#4c9aff')}${R(10, 56, 30, 7, 3, '#7ab5ff')}`)
  };
  const TOY = {
    beer: V(60, 64, `${C(16, 12, 7, '#c98a4b')}${C(44, 12, 7, '#c98a4b')}${E(30, 48, 18, 15, '#c98a4b')}${C(30, 24, 15, '#c98a4b')}${E(30, 29, 7, 5, '#f4d3a1', 'stroke-width="1.6"')}${C(30, 27, 2, O, N)}${eye(24, 21, 1.8)}${eye(36, 21, 1.8)}${P('M22 40 L30 46 L38 40 L30 36Z', '#ff5a5f', 'stroke-width="1.6"')}${E(30, 52, 8, 7, '#f4d3a1', 'stroke-width="1.6"')}`),
    robot: V(56, 76, `${P('M28 4 V12', 'none', 'stroke-width="2"')}${C(28, 4, 3, '#ff5a5f', 'stroke-width="1.6"')}${R(10, 12, 36, 24, 6, '#c9d6e8')}${C(21, 24, 4, '#4c9aff', 'stroke-width="1.6"')}${C(35, 24, 4, '#4c9aff', 'stroke-width="1.6"')}${R(8, 38, 40, 26, 5, '#a3b4cc')}${R(18, 44, 20, 10, 2, '#ffcc33', 'stroke-width="1.6"')}${R(2, 40, 6, 18, 3, '#c9d6e8', 'stroke-width="1.8"')}${R(48, 40, 6, 18, 3, '#c9d6e8', 'stroke-width="1.8"')}${R(14, 64, 10, 10, 2, '#6c7a93')}${R(32, 64, 10, 10, 2, '#6c7a93')}`),
    gitaar: V(50, 90, `${R(21, 2, 8, 46, 2, '#8a5a2b')}${R(18, 0, 14, 8, 3, '#5c3a1b')}${P('M25 44 C 8 44 6 60 12 66 C 4 74 10 88 25 88 C 40 88 46 74 38 66 C 44 60 42 44 25 44Z', '#ff7a59')}${C(25, 66, 6, O, N)}${P('M23 8 V80 M27 8 V80', 'none', 'stroke="#fff6e0" stroke-width="1"')}${R(18, 76, 14, 4, 1, '#5c3a1b', 'stroke-width="1.6"')}`),
    raket: V(50, 90, `${P('M25 2 C 38 14 40 36 36 60 H14 C 10 36 12 14 25 2Z', '#f1f2f6')}${P('M14 46 L4 62 L14 62Z M36 46 L46 62 L36 62Z', '#ff5a5f')}${C(25, 28, 7, '#4c9aff')}${P('M18 62 L25 84 L32 62Z', '#ffb020')}${P('M21 62 L25 74 L29 62Z', '#ffe066', N)}${hl('M17 22 a12 16 0 0 1 3 -10 l2 1 a10 14 0 0 0 -3 9z')}`)
  };
  Art.room = { bed: BED, kast: KAST, poster: POSTER, lamp: LAMP, kleed: KLEED, plant: PLANT, speelgoed: TOY };

  /* ---------- dansjes (te koop) ---------- */
  const DANCES = [['zwaai', 0, 'Zwaaien'], ['spring', 40, 'Springen'], ['draai', 70, 'Rondje draaien'], ['wiebel', 90, 'Wiebelen'], ['robot', 130, 'Robotdans'], ['salto', 220, 'Salto']];
  const DANCE_ICON = { zwaai: Ico.zwaai, spring: Ico.spring, draai: Ico.draai, wiebel: Ico.wiebel, robot: Ico.robot, salto: Ico.salto };

  /* opslag in het profiel (oude profielen krijgen de standaardwaarden) */
  const room = p => (p.room = p.room || { behang: 'blauw' });
  const owns = (p, k) => (p.owned || []).includes(k);
  function dance(el, id) {
    if (!el) return; id = id || 'zwaai';
    el.classList.remove(...DANCES.map(d => 'dance-' + d[0])); void el.offsetWidth; el.classList.add('dance-' + id);
    Sound.tone && (Sound.tone(523, .12, 'triangle', .15), Sound.tone(659, .12, 'triangle', .15, .14), Sound.tone(784, .18, 'triangle', .15, .28));
    clearTimeout(el._dt); el._dt = setTimeout(() => el.classList.remove('dance-' + id), 1700);
  }
  const Figuur = window.Figuur = { DANCES, DANCE_ICON, ROOM, WALL, dance, room };

  /* de kamer zelf (ook gebruikt als kleine weergave) */
  function roomHTML(p, opt = {}) {
    const r = room(p), dp = dayPart();
    const night = dp.key === 'nacht' || dp.key === 'avond';
    const sl = (slot, cls) => r[slot] && Art.room[slot][r[slot]] ? `<div class="rm ${cls}">${Art.room[slot][r[slot]]}</div>` : '';
    return `<div class="room ${night ? 'night' : ''} ${r.lamp === 'disco' ? 'has-disco' : ''}" id="room">
      <div class="r-wall" style="background:${wallBg(r.behang)}"></div>
      <div class="r-window"><div class="r-sky">${night ? '<i class="moon"></i><i class="st s1"></i><i class="st s2"></i>' : '<i class="sun"></i><i class="cl"></i>'}</div></div>
      <div class="r-floor"></div>
      ${sl('poster', 'r-poster')}${sl('lamp', r.lamp === 'slinger' ? 'r-slinger' : 'r-lamp')}${sl('kast', 'r-kast')}${sl('bed', 'r-bed bed-' + r.bed)}${sl('kleed', 'r-kleed')}${sl('plant', 'r-plant')}${sl('speelgoed', 'r-toy')}
      <button class="r-kid" id="rkid" aria-label="Laat je figuur dansen">${Art.kid(p.look, 120)}</button>
      ${p.equip && p.equip.pet ? `<button class="r-pet" id="rpet" aria-label="Aai je huisdier">${Art.pet(p.equip.pet)}</button>` : ''}
      ${r.lamp === 'disco' ? '<div class="disco-lights"></div>' : ''}
    </div>`;
  }
  Figuur.roomHTML = roomHTML;
  Figuur.bindRoom = (root, p) => {
    const kid = $('#rkid', root), pt = $('#rpet', root);
    if (kid) kid.onclick = () => { dance(kid, p.equip.dance || 'zwaai'); };
    if (pt) pt.onclick = () => { pt.classList.remove('hop'); void pt.offsetWidth; pt.classList.add('hop'); Sound.pop && Sound.pop(); };
  };

  /* ---------- scherm: mijn kamer ---------- */
  App.vRoom = function (m, tab = 'bed') {
    const p = Store.profile, r = room(p);
    if (!ROOM[tab]) tab = 'bed';
    const cat = ROOM[tab];
    const prev = (slot, id) => slot === 'behang' ? sw(id) : Art.room[slot][id];
    m.innerHTML = `${head('Mijn kamer', `Richt je eigen kamer in. Je hebt ${p.coins} munten.`, Art.icons.kamer, '#a259ff', '#/shop')}
      <div class="room-wrap">${roomHTML(p)}<p class="muted center room-tip">Tik op je figuur om te dansen${p.equip.pet ? ' en op je huisdier om het te laten springen' : ''}!</p></div>
      <div class="tabs room-tabs">${Object.entries(ROOM).map(([k, c]) => `<a href="#/kamer/${k}" class="${k === tab ? 'on' : ''}">${c.name}</a>`).join('')}</div>
      <div class="shop-grid room-grid">${cat.items.map(([id, price, label]) => {
        const key = 'room-' + tab + ':' + id, owned = price === 0 || owns(p, key), on = r[tab] === id;
        return `<button class="shop-item ${on ? 'on' : ''} ${owned ? 'owned' : ''} ${!owned && p.coins < price ? 'poor' : ''}" data-id="${id}" data-price="${price}">
          <span class="si-prev ri-prev">${prev(tab, id)}</span><b>${label}</b>
          <span class="si-price">${on ? (tab === 'behang' ? 'Aan' : 'Weghalen') : owned ? 'Neerzetten' : `<i>${Art.icons.munt}</i>${price}`}</span></button>`; }).join('')}</div>`;
    Figuur.bindRoom(m, p);
    $$('.room-grid .shop-item', m).forEach(b => b.onclick = async () => {
      const id = b.dataset.id, price = +b.dataset.price, key = 'room-' + tab + ':' + id;
      if (price > 0 && !owns(p, key)) {
        if (p.coins < price) { toast(`Je hebt nog ${price - p.coins} munten tekort. Oefen nog even!`); Sound.bad(); return; }
        if (!(await ask(`Wil je dit kopen voor <b>${price} munten</b>?`, 'Kopen!', 'Nee'))) return;
        p.coins -= price; p.owned.push(key); Sound.coin(); confetti(1000);
      }
      if (tab === 'behang') r.behang = id; else r[tab] = r[tab] === id ? null : id;
      Store.save(); this.updateTop && this.updateTop();
      const y = scrollY; this.route(); scrollTo(0, y);
    });
  };

  Art.icons.kamer = `<svg viewBox="0 0 64 64" class="ico ill" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${P('M6 30 L32 8 L58 30Z', '#ff5a5f')}${R(10, 28, 44, 30, 4, '#ffe9a8')}${R(26, 40, 12, 18, 2, '#a259ff')}${R(14, 34, 9, 9, 2, '#bfe6ff', 'stroke-width="2"')}${R(41, 34, 9, 9, 2, '#bfe6ff', 'stroke-width="2"')}${C(35, 49, 1.4, '#fff', N)}${P('M44 18 V10 H50 V23', '#c98a4b', 'stroke-width="2"')}</g></svg>`;

  /* ---------- spel: Rennen & rekenen (met je eigen figuur) ---------- */
  Art.game.renner = `<svg viewBox="0 0 64 64" class="ico ill" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    ${P('M4 58 H60', 'none', 'stroke="#fff" stroke-width="3"')}${P('M2 30 H12 M0 40 H10', 'none', 'stroke="#fff" stroke-width="3"')}
    ${P('M24 40 L18 52 M34 40 L42 50 L48 48', 'none', 'stroke-width="5"')}${P('M22 26 C 22 20 36 20 36 26 V40 H22Z', '#ff5a5f')}${P('M22 28 L14 34 M36 28 L44 22', 'none', 'stroke-width="5"')}
    ${C(29, 14, 9, '#f4c79a')}${P('M20 12 C 20 4 38 4 38 12 C 34 9 26 9 20 12Z', '#6b3e1f')}${eye(26, 14, 1.6)}${eye(33, 14, 1.6)}
    ${R(46, 6, 16, 14, 4, '#ffcc33')}<text x="54" y="17" text-anchor="middle" font-size="10" font-weight="700" fill="${O}" stroke="none" font-family="Fredoka,sans-serif">?</text></g></svg>`;

  GAMES.push({ id: 'renner', name: 'Rennen & rekenen', icon: '', color: '#ff7b54', subjects: ['rekenen'], desc: 'Je eigen figuur rent! Spring naar de baan met het goede antwoord.', coinRate: .8,
    start(stage, ctx) {
      let raf, stopped = false, unkey;
      startScreen(stage, '', 'Rennen & rekenen', 'Jouw figuur rent door het park. Tik op een baan (of gebruik de pijltjes) om te wisselen. Ren door het goede antwoord en pak de munten. Pas op voor de stenen! Je hebt 3 levens.').then(() => {
        stage.innerHTML = `<div class="gw runner" id="run">${World.scene('park', { moving: true, ground: '66%' })}<div class="rn-q gsign" id="rq2"></div>${[0, 1, 2].map(i => `<div class="rn-lane" data-l="${i}"><i></i></div>`).join('')}
          <div class="ghud">${World.hearts('rl')}${World.pill(World.IC.star, 'rs', 0)}${World.pill(World.IC.coin, 'rc', 0)}</div>
          <div class="rn-kid" id="rk">${Art.kid(ctx.p.look, 64)}${ctx.p.equip.pet ? `<span class="rn-pet">${Art.pet(ctx.p.equip.pet)}</span>` : ''}</div></div>`;
        const run = $('#run', stage), kidEl = $('#rk', stage);
        let lane = 1, lives = 3, score = 0, coins = 0, speed = ctx.group <= 4 ? 95 : 120, things = [], last = performance.now(), q = null, nextGate = 1.2, nextBit = .6, inv = 0;
        /* bovenste kwart is decor (lucht en heuvels), daaronder de drie banen */
        const H = () => run.clientHeight, W = () => run.clientWidth, TOP = .3, laneY = l => H() * TOP + (H() * (1 - TOP) / 3) * (l + .5);
        const place = () => { kidEl.style.transform = `translate(0, ${laneY(lane) - 40}px)`; };
        const setLane = l => { lane = Math.max(0, Math.min(2, l)); place(); Sound.click && Sound.click(); };
        $$('.rn-lane', run).forEach(el => el.onpointerdown = e => { e.preventDefault(); setLane(+el.dataset.l); });
        unkey = keyListen(e => { if (e.key === 'ArrowUp') { e.preventDefault(); setLane(lane - 1); } if (e.key === 'ArrowDown') { e.preventDefault(); setLane(lane + 1); } });
        let ty = null; run.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
        run.addEventListener('touchend', e => { if (ty == null) return; const dy = e.changedTouches[0].clientY - ty; if (Math.abs(dy) > 30) setLane(lane + (dy > 0 ? 1 : -1)); ty = null; });
        place();
        const add = (cls, html, l, extra = {}) => { const el = h(`<div class="rn-thing ${cls}">${html}</div>`); run.appendChild(el); const t = { el, l, x: W() + 40, ...extra }; things.push(t); return t; };
        function gate() {
          q = mathQ(ctx.group); $('#rq2', stage).textContent = q.q + ' = ?';
          const vals = shuffle([q.a, ...sample(numWrongs(q.a, 4, 0, 6), 2)]);
          const id = Math.random();
          vals.forEach((v, l) => add('rn-gate', `<svg viewBox="0 0 80 70" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round"><rect x="4" y="6" width="8" height="62" rx="3" fill="#e9a45c"/><rect x="68" y="6" width="8" height="62" rx="3" fill="#e9a45c"/><circle cx="8" cy="6" r="5" fill="#ffd32a"/><circle cx="72" cy="6" r="5" fill="#ffd32a"/></g></svg><span>${v}</span>`, l, { gate: id, v }));
        }
        function bit() {
          const l = rnd(0, 2);
          if (Math.random() < .55) add('rn-coin', Art.icons.munt, l, { coin: true });
          else add('rn-rock', `<svg viewBox="0 0 40 30"><path d="M3 28 C 2 16 10 6 20 6 C 32 6 38 16 37 28Z" fill="#9aa0b4" stroke="${O}" stroke-width="2.4"/><path d="M12 14 l4 4" stroke="#fff" stroke-width="2" opacity=".6"/></svg>`, l, { rock: true });
        }
        function hurt() {
          if (inv > 0) return; lives--; inv = 1.2; World.setHearts($('#rl', stage), lives); Sound.bad(); run.classList.add('shake'); kidEl.classList.add('ouch'); World.float(run, 70, laneY(lane) - 40, '×', 'bad');
          setTimeout(() => { run.classList.remove('shake'); kidEl.classList.remove('ouch'); }, 500);
          if (lives <= 0) { stopped = true; cancelAnimationFrame(raf); setTimeout(() => ctx.end(score, 'goed'), 400); }
        }
        function loop(t) {
          if (stopped) return;
          const dt = Math.min(.05, (t - last) / 1000); last = t; inv = Math.max(0, inv - dt);
          run.style.setProperty('--bgx', ((t / 1000) * speed * -1 % 120) + 'px');
          const rr = Math.round(speed / 12) / 10; if (rr !== run._rate) { run._rate = rr; World.speed(run, rr); }
          nextGate -= dt; nextBit -= dt;
          if (nextGate <= 0 && !things.some(x => x.gate)) { gate(); nextGate = 3.2 + 60 / speed; }
          if (nextBit <= 0) { if (!things.some(x => x.gate && x.x > W() - 200)) bit(); nextBit = rnd(7, 13) / 10; }
          const kx = 34, kw = 44;
          for (const th of things) {
            th.x -= speed * dt; th.el.style.transform = `translate(${th.x}px, ${laneY(th.l) - th.el.offsetHeight / 2}px)`;
            if (th.done) continue;
            if (th.x < kx + kw && th.x + th.el.offsetWidth > kx + 6 && th.l === lane) {
              th.done = true;
              if (th.coin) { coins++; if (coins <= 20) ctx.p.coins++; $('#rc', stage).textContent = coins; World.bump($('#rc', stage)); Sound.coin(); th.el.classList.add('got'); World.burst(run, 70, laneY(lane), { n: 8, dist: 40, colors: ['#ffd32a', '#fff3a0'] }); }
              else if (th.rock) { hurt(); th.el.classList.add('hit'); }
              else if (th.gate) {
                things.filter(x => x.gate === th.gate).forEach(x => { x.done = true; x.el.classList.add(x.v === q.a ? 'good' : 'fade'); });
                if (th.v === q.a) { score++; speed += 9; Sound.good(); $('#rs', stage).textContent = score; World.bump($('#rs', stage)); World.burst(run, 80, laneY(lane)); World.float(run, 80, laneY(lane) - 40, '+1'); kidEl.classList.remove('yay'); void kidEl.offsetWidth; kidEl.classList.add('yay'); }
                else { hurt(); }
                q = null; $('#rq2', stage).textContent = '';
              }
            }
            if (th.gate && !th.done && th.x + th.el.offsetWidth < kx) { things.filter(x => x.gate === th.gate).forEach(x => x.done = true); hurt(); $('#rq2', stage).textContent = ''; }
          }
          things = things.filter(th => { if (th.x < -120) { th.el.remove(); return false; } return true; });
          raf = requestAnimationFrame(loop);
        }
        raf = requestAnimationFrame(loop);
      });
      return () => { stopped = true; cancelAnimationFrame(raf); unkey && unkey(); };
    } });
})();

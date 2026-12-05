/* Schooly – getekende iconen voor de vakken en alle opdrachten (eigen ontwerp, SVG).
   Stijl: dikke donkere lijn, felle kleuren, glimlichtjes en vaak een vrolijk gezichtje. */
(() => {
  const O = '#2d2550';
  const S = body => `<svg viewBox="0 0 64 64" class="ico ill" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const P = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const C = (cx, cy, r, f, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${x}/>`;
  const R = (x, y, w, h, rx, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const E = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
  const N = 'stroke="none"';
  const hl = d => `<path d="${d}" fill="#fff" opacity=".6" stroke="none"/>`;
  const T = (x, y, t, s = 16, c = O, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="${w}" fill="${c}" stroke="none" font-family="Fredoka,sans-serif">${t}</text>`;
  const eye = (x, y, r = 2.4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${O}" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .55}" r="${r * .4}" fill="#fff" stroke="none"/>`;
  /* gezichtje: ogen, lach, blosjes */
  const face = (x, y, s = 1, open = false) => `${eye(x - 5 * s, y, 2.3 * s)}${eye(x + 5 * s, y, 2.3 * s)}
    <ellipse cx="${x - 9 * s}" cy="${y + 4 * s}" rx="${2.6 * s}" ry="${1.6 * s}" fill="#ff7b9c" opacity=".7" stroke="none"/><ellipse cx="${x + 9 * s}" cy="${y + 4 * s}" rx="${2.6 * s}" ry="${1.6 * s}" fill="#ff7b9c" opacity=".7" stroke="none"/>
    ${open ? `<path d="M${x - 3.4 * s} ${y + 4 * s} Q${x} ${y + 9.5 * s} ${x + 3.4 * s} ${y + 4 * s} Z" fill="#c0344f" stroke-width="${2 * s}"/>` : `<path d="M${x - 3.2 * s} ${y + 4.5 * s} Q${x} ${y + 7.8 * s} ${x + 3.2 * s} ${y + 4.5 * s}" fill="none" stroke-width="${2.2 * s}"/>`}`;
  const sparkle = (x, y, s = 1, c = '#ffd32a') => `<path d="M${x} ${y - 5 * s} Q${x + 1 * s} ${y - 1 * s} ${x + 5 * s} ${y} Q${x + 1 * s} ${y + 1 * s} ${x} ${y + 5 * s} Q${x - 1 * s} ${y + 1 * s} ${x - 5 * s} ${y} Q${x - 1 * s} ${y - 1 * s} ${x} ${y - 5 * s}Z" fill="${c}" stroke-width="1.6"/>`;
  const star = (cx, cy, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return P(d + 'Z', f); };

  /* ---------- vakken ---------- */
  const subj = {
    rekenen: S(`${R(22, 30, 30, 28, 9, '#ff7a59')}${hl('M27 34 h10 a3 3 0 0 1 0 5 h-10 a3 3 0 0 1 0 -5z')}${face(37, 43, 1, true)}
      ${R(6, 12, 20, 20, 6, '#4c9aff', 'transform="rotate(-10 16 22)"')}${T(16, 28.5, '+', 20, '#fff')}
      ${R(36, 4, 20, 20, 6, '#2ecc71', 'transform="rotate(8 46 14)"')}${T(46, 20.5, '×', 18, '#fff')}${sparkle(10, 46, .8)}`),
    taal: S(`${P('M32 18 C 24 12 12 12 6 15 V52 C 12 49 24 49 32 55 C 40 49 52 49 58 52 V15 C 52 12 40 12 32 18Z', '#4c9aff')}
      ${P('M32 20 C 25 15 15 15 10 17 V48 C 15 46 25 46 32 50Z', '#fff')}${P('M32 20 C 39 15 49 15 54 17 V48 C 49 46 39 46 32 50Z', '#fff')}
      ${P('M32 20 V50', 'none')}${face(32, 32, 1)}${P('M14 24 h7 M14 40 h6 M43 24 h7 M44 40 h6', 'none', 'stroke-width="2" opacity=".35"')}${sparkle(55, 7, .8)}`),
    spelling: S(`<g transform="rotate(35 32 32)">${R(22, 4, 20, 38, 4, '#ffcc33')}${P('M22 42 H42 L32 60Z', '#ffe0b2')}${P('M28.5 52 H35.5 L32 60Z', O)}
      ${R(22, 2, 20, 8, 3, '#ff7b9c')}${R(22, 9, 20, 4, 0, '#c9c4d9')}${hl('M25 15 h3 v22 h-3z')}${face(32, 26, .85)}</g>${sparkle(52, 50, .8, '#a259ff')}`),
    engels: S(`${P('M6 20 A8 8 0 0 1 14 12 H44 A8 8 0 0 1 52 20 V36 A8 8 0 0 1 44 44 H24 L13 54 L15 44 H14 A8 8 0 0 1 6 36Z', '#00b894')}${face(29, 26, 1, true)}
      ${R(40, 34, 20, 15, 7, '#fff')}${T(50, 45.5, 'Hi!', 10)}${hl('M12 18 a4 4 0 0 1 4 -3 h6 v3 h-6 a2 2 0 0 0 -2 2z')}`),
    wereld: S(`${E(32, 34, 28, 8, 'none', 'stroke="#ffd32a" stroke-width="3.5" transform="rotate(-18 32 34)"')}${C(32, 32, 21, '#4c9aff')}
      ${P('M17 20 C 22 16 28 18 27 23 C 26 27 20 26 19 31 C 18 35 13 33 12 29 C 12 25 14 22 17 20Z', '#2ecc71', 'stroke-width="2"')}
      ${P('M38 14 C 44 15 50 20 51 26 C 47 28 43 25 40 27 C 37 29 39 34 35 35 C 32 33 33 28 34 25 C 35 21 33 17 38 14Z', '#2ecc71', 'stroke-width="2"')}
      ${P('M36 44 C 40 42 46 44 47 47 C 44 51 38 52 34 50 C 33 48 34 45 36 44Z', '#2ecc71', 'stroke-width="2"')}
      ${face(30, 34, .9)}${hl('M18 16 a18 18 0 0 1 10 -4 a2 2 0 0 1 0 4 a14 14 0 0 0 -7 3 a2 2 0 0 1 -3 -3z')}
      ${P('M7.5 41 A28 8 -18 0 0 58 22', 'none', 'stroke="#ffd32a" stroke-width="3.5"')}`),
    spellen: S(`${P('M14 20 H50 C 58 20 62 32 62 42 C 62 52 54 54 48 46 L44 41 H20 L16 46 C 10 54 2 52 2 42 C 2 32 6 20 14 20Z', '#e84393')}
      ${hl('M12 25 h10 a2.5 2.5 0 0 1 0 5 h-10 a2.5 2.5 0 0 1 0 -5z')}${P('M14 30 v10 M9 35 h10', 'none', 'stroke="#fff" stroke-width="3.6"')}
      ${C(47, 31, 3.2, '#ffd32a', 'stroke-width="2"')}${C(54, 37, 3.2, '#4c9aff', 'stroke-width="2"')}${face(32, 31, .8)}`)
  };

  /* ---------- opdrachten ---------- */
  const book = (c, t = '') => `${P('M12 10 H48 A4 4 0 0 1 52 14 V54 H16 A4 4 0 0 1 12 50Z', c)}${P('M16 54 A4 4 0 0 1 16 46 H52', '#fff')}${R(20, 16, 26, 12, 3, '#fff')}${t}${hl('M15 14 h3 v28 h-3z')}`;
  const bubble = (c, x = 0) => P(`M${8 + x} 14 A8 8 0 0 1 ${16 + x} 6 H${48 + x} A8 8 0 0 1 ${56 + x} 14 V32 A8 8 0 0 1 ${48 + x} 40 H${28 + x} L${16 + x} 50 L${18 + x} 40 H${16 + x} A8 8 0 0 1 ${8 + x} 32Z`, c);
  const top = {
    /* rekenen */
    tellen: S(`${P('M32 18 C 24 10 8 14 8 30 C 8 46 20 58 32 54 C 44 58 56 46 56 30 C 56 14 40 10 32 18Z', '#ff5a5f')}${P('M32 18 C 32 12 34 8 37 5', 'none', 'stroke-width="3"')}
      ${P('M35 10 C 40 3 50 4 52 8 C 46 12 40 13 35 10Z', '#2ecc71', 'stroke-width="2.2"')}${hl('M15 24 a10 10 0 0 1 8 -5 a2 2 0 0 1 1 4 a7 7 0 0 0 -5 4 a2 2 0 0 1 -4 -3z')}${face(32, 34, 1.05)}`),
    splitsen: S(`${P('M8 30 L32 8 L56 30Z', '#ff5a5f')}${R(12, 28, 40, 28, 4, '#ffe9a8')}${P('M32 30 V56', 'none')}${T(32, 26, '10', 13, '#fff')}
      ${R(17, 34, 11, 11, 3, '#4c9aff')}${R(36, 34, 11, 11, 3, '#4c9aff')}${T(22.5, 43.5, '4', 10, '#fff')}${T(41.5, 43.5, '6', 10, '#fff')}${hl('M16 31 h6 v2 h-6z')}`),
    plusmin20: S(`${C(22, 26, 16, '#2ecc71')}${C(43, 40, 16, '#ff7a59')}${P('M22 18 v16 M14 26 h16', 'none', 'stroke="#fff" stroke-width="4.5"')}${P('M35 40 h16', 'none', 'stroke="#fff" stroke-width="4.5"')}
      ${hl('M12 20 a11 11 0 0 1 6 -6 a2 2 0 0 1 1 3 a8 8 0 0 0 -4 4 a2 2 0 0 1 -3 -1z')}`),
    vergelijken: S(`${P('M6 36 C 6 22 20 16 34 18 L58 10 L54 22 L40 28 L56 32 L58 44 L34 46 C 18 48 6 46 6 36Z', '#3cc46b')}
      ${P('M40 28 L44 22 L47 27 L50 21 L53 25 M40 28 L44 35 L47 30 L50 37 L54 33', '#fff', 'stroke-width="2"')}${C(22, 26, 6, '#fff')}${eye(23, 26, 2.6)}${C(12, 34, 1.4, O, N)}
      ${P('M14 42 C 20 44 28 44 34 42', 'none', 'stroke-width="2" opacity=".4"')}${hl('M12 30 a8 8 0 0 1 4 -5 a1.5 1.5 0 0 1 1 3 a6 6 0 0 0 -3 3 a1.5 1.5 0 0 1 -2 -1z')}`),
    getallenrij: S(`${R(4, 34, 18, 22, 5, '#ff7a59')}${R(23, 22, 18, 34, 5, '#ffcc33')}${R(42, 10, 18, 46, 5, '#4c9aff')}${T(13, 51, '1', 15, '#fff')}${T(32, 51, '2', 15, O)}${T(51, 51, '3', 15, '#fff')}
      ${hl('M7 37 h3 v8 h-3z')}${hl('M26 25 h3 v8 h-3z')}${hl('M45 13 h3 v8 h-3z')}`),
    tot100: S(`${P('M18 40 L10 60 L20 55 L26 62 L30 44Z M46 40 L54 60 L44 55 L38 62 L34 44Z', '#ff5a5f')}${C(32, 28, 22, '#ffcc33')}${C(32, 28, 16, '#ffdb5c', 'stroke-width="2"')}${T(32, 34, '100', 15)}
      ${hl('M16 20 a18 18 0 0 1 8 -8 a2 2 0 0 1 2 3 a14 14 0 0 0 -6 6 a2 2 0 0 1 -4 -1z')}`),
    tafels: S(`${R(6, 10, 52, 44, 10, '#a259ff')}${R(11, 15, 42, 34, 7, '#b980ff', 'stroke-width="2"')}${T(32, 40, '3×4', 19, '#fff')}${star(52, 12, 8, '#ffd32a')}${hl('M13 18 h12 v3 h-12z')}`),
    delen: S(`${E(32, 48, 26, 9, '#e3e0f5')}${C(20, 36, 10, '#d9935a')}${C(44, 36, 10, '#d9935a')}${C(17, 33, 1.6, '#6b3e1f', N)}${C(22, 39, 1.6, '#6b3e1f', N)}${C(41, 33, 1.6, '#6b3e1f', N)}${C(47, 39, 1.6, '#6b3e1f', N)}
      ${C(32, 12, 2.8, '#4c9aff', 'stroke-width="1.8"')}${P('M24 18 h16', 'none', 'stroke="#4c9aff" stroke-width="4"')}${C(32, 24, 2.8, '#4c9aff', 'stroke-width="1.8"')}`),
    klok: S(`${C(14, 14, 7, '#ffcc33')}${C(50, 14, 7, '#ffcc33')}${P('M20 54 L16 60 M44 54 L48 60', 'none', 'stroke-width="3.5"')}${C(32, 35, 22, '#ff5a5f')}${C(32, 35, 17, '#fff')}
      ${P('M32 35 V24 M32 35 L40 39', 'none', 'stroke-width="3.2"')}${C(32, 35, 2.4, O, N)}${P('M32 20 v2 M47 35 h-2 M32 50 v-2 M17 35 h2', 'none', 'stroke-width="2"')}${hl('M17 26 a17 17 0 0 1 6 -7 a1.6 1.6 0 0 1 2 2 a14 14 0 0 0 -5 6 a1.6 1.6 0 0 1 -3 -1z')}`),
    geld: S(`${R(4, 14, 40, 26, 5, '#7bd389', 'transform="rotate(-12 24 27)"')}${C(23, 27, 6, '#a8e6b1', 'stroke-width="2" transform="rotate(-12 24 27)"')}${C(40, 40, 18, '#ffcc33')}${C(40, 40, 13, '#ffdb5c', 'stroke-width="2"')}${T(40, 46.5, '€', 18)}
      ${hl('M27 34 a14 14 0 0 1 6 -6 a1.6 1.6 0 0 1 2 2 a11 11 0 0 0 -5 5 a1.6 1.6 0 0 1 -3 -1z')}`),
    tot1000: S(`${R(6, 8, 52, 48, 6, '#b5651d')}${R(11, 13, 42, 38, 3, '#fff6e5', 'stroke-width="2"')}${P('M11 22 H53 M11 32 H53 M11 42 H53', 'none', 'stroke-width="2"')}
      ${C(18, 22, 4, '#ff5a5f', 'stroke-width="2"')}${C(26, 22, 4, '#ff5a5f', 'stroke-width="2"')}${C(44, 32, 4, '#4c9aff', 'stroke-width="2"')}${C(36, 32, 4, '#4c9aff', 'stroke-width="2"')}${C(28, 32, 4, '#4c9aff', 'stroke-width="2"')}${C(22, 42, 4, '#2ecc71', 'stroke-width="2"')}${C(46, 42, 4, '#ffcc33', 'stroke-width="2"')}`),
    keersommen: S(`<g transform="rotate(40 32 32)">${P('M32 2 C 44 12 46 28 42 44 H22 C 18 28 20 12 32 2Z', '#f1f2f6')}${P('M22 34 L12 46 L22 46Z M42 34 L52 46 L42 46Z', '#ff5a5f')}${C(32, 22, 6, '#4c9aff')}
      ${P('M26 46 L32 60 L38 46Z', '#ffb020')}${P('M29 46 L32 54 L35 46Z', '#ffe066', 'stroke="none"')}${P('M27 6 C 29 4 31 3 32 2', 'none')}${hl('M25 16 a14 14 0 0 1 3 -8 l2 1 a12 12 0 0 0 -3 8z')}</g>${sparkle(10, 12, .8)}${sparkle(54, 54, .6)}`),
    breuken: S(`${P('M32 32 L32 6 A26 26 0 1 1 9.5 45 Z', '#ffb020')}${P('M32 32 L32 10 A22 22 0 1 1 12.9 43 Z', '#ffdd6b', 'stroke="none"')}${C(40, 22, 4, '#ff5a5f', 'stroke-width="2"')}${C(46, 38, 4, '#ff5a5f', 'stroke-width="2"')}${C(30, 46, 4, '#ff5a5f', 'stroke-width="2"')}${C(20, 34, 2, '#2ecc71', N)}${C(40, 48, 2, '#2ecc71', N)}
      ${P('M26 28 L4 34 A24 24 0 0 1 14 12Z', '#ffb020', 'transform="translate(-2 -4)"')}${C(13, 21, 3, '#ff5a5f', 'stroke-width="2"')}${P('M32 32 L32 6 A26 26 0 1 1 9.5 45 Z', 'none')}`),
    komma: S(`${P('M10 14 H40 L56 32 L40 50 H10 A4 4 0 0 1 6 46 V18 A4 4 0 0 1 10 14Z', '#00b894')}${C(44, 32, 3.5, '#fff')}${T(25, 41, '3,5', 21, '#fff')}${hl('M10 18 h10 v3 h-10z')}`),
    procenten: S(`${C(32, 32, 26, '#fff')}${P('M32 32 V6 A26 26 0 0 1 56.7 40 Z', '#ff5a5f')}${P('M32 32 L56.7 40 A26 26 0 0 1 20 55 Z', '#ffcc33')}${P('M32 32 L20 55 A26 26 0 0 1 6 32 A26 26 0 0 1 32 6 Z', '#4c9aff')}
      ${C(32, 32, 12, '#fff')}${T(32, 38, '%', 16)}`),
    meten: S(`<g transform="rotate(-35 32 32)">${R(2, 22, 60, 20, 4, '#ffcc33')}${P('M10 22 v8 M18 22 v5 M26 22 v8 M34 22 v5 M42 22 v8 M50 22 v5 M58 22 v8', 'none', 'stroke-width="2"')}${hl('M5 36 h40 v2.5 h-40z')}</g>`),
    oppervlakte: S(`${R(6, 22, 34, 34, 3, '#4c9aff')}${P('M17.3 22 V56 M28.6 22 V56 M6 33.3 H40 M6 44.6 H40', 'none', 'stroke="#fff" stroke-width="2" opacity=".8"')}${R(6, 22, 34, 34, 3, 'none')}
      ${P('M28 6 L58 6 L58 36Z', '#ffcc33')}${P('M38 12 L52 12 L52 26Z', '#fff', 'stroke-width="2"')}`),
    verhaal: S(`${R(10, 6, 40, 52, 5, '#fff')}${P('M10 6 h8 v52 h-8 a4 4 0 0 1 -0 0Z', '#ff7a59')}${P('M24 18 H44 M24 26 H44 M24 34 H40 M24 42 H36', 'none', 'stroke-width="2.2" opacity=".5"')}
      <g transform="rotate(35 48 40)">${R(44, 22, 8, 26, 2, '#ffcc33')}${P('M44 48 H52 L48 56Z', '#ffe0b2')}</g>`),
    afronden: S(`${C(30, 34, 24, '#ff5a5f')}${C(30, 34, 17, '#fff')}${C(30, 34, 10, '#ff5a5f')}${C(30, 34, 4, '#fff')}${P('M30 34 L56 8', 'none', 'stroke-width="3.5"')}${P('M50 6 L58 4 L56 12 L52 14 L50 10Z', '#ffcc33', 'stroke-width="2"')}`),
    romeins: S(`${P('M6 22 L32 6 L58 22Z', '#f1e3c4')}${R(4, 22, 56, 6, 2, '#e6d2a6')}${R(10, 28, 8, 22, 1, '#fff6e5')}${R(28, 28, 8, 22, 1, '#fff6e5')}${R(46, 28, 8, 22, 1, '#fff6e5')}${R(4, 50, 56, 8, 2, '#e6d2a6')}${T(32, 20, 'IV', 10)}`),
    negatief: S(`${R(24, 4, 16, 40, 8, '#fff')}${C(32, 48, 11, '#4c9aff')}${R(29, 20, 6, 26, 3, '#4c9aff', N)}${P('M40 14 h5 M40 22 h5 M40 30 h5', 'none', 'stroke-width="2"')}
      ${T(14, 26, '−', 22, '#4c9aff')}${P('M50 40 l8 0 M54 36 l0 8 M51 37 l6 6 M57 37 l-6 6', 'none', 'stroke="#7ec8ff" stroke-width="2"')}${hl('M27 8 h3 v14 h-3z')}`),
    grotegetallen: S(`${P('M2 56 L24 16 L36 36 L44 26 L62 56Z', '#8e7cc3')}${P('M24 16 L30 27 L26 30 L22 26 L18 28Z', '#fff', 'stroke-width="2"')}${P('M44 26 L50 36 L46 38 L42 35Z', '#fff', 'stroke-width="2"')}
      ${P('M24 16 V4', 'none')}${P('M24 4 L36 8 L24 12Z', '#ff5a5f', 'stroke-width="2"')}${C(52, 14, 5, '#ffcc33')}`),
    bewerkingen: S(`${C(32, 26, 18, '#ffcc33')}${P('M24 40 H40 V48 H24Z', '#c9c4d9')}${P('M24 44 H40', 'none', 'stroke-width="2"')}${R(26, 48, 12, 6, 3, '#8a85a3')}${T(32, 32, '( )', 15)}
      ${P('M32 2 v2 M10 10 l2 2 M54 10 l-2 2 M4 28 h2 M58 28 h2', 'none', 'stroke="#ffb020" stroke-width="3"')}${hl('M21 20 a12 12 0 0 1 6 -7 a1.6 1.6 0 0 1 2 2 a9 9 0 0 0 -4 5 a1.6 1.6 0 0 1 -4 0z')}`),
    /* taal */
    plaatjes: S(`${R(6, 10, 52, 44, 6, '#ffb020')}${R(12, 16, 40, 32, 3, '#bfe6ff', 'stroke-width="2"')}${C(42, 25, 5, '#ffdd33', 'stroke-width="2"')}${P('M12 48 L24 32 L34 42 L40 36 L52 48Z', '#2ecc71', 'stroke-width="2"')}`),
    beginletter: S(`${P('M14 14 L32 6 L54 14 L54 46 L32 58 L10 46 L10 18Z', '#ff7a59', 'stroke="none"')}${P('M10 18 L32 26 L54 18 L32 8Z', '#ffb199')}${P('M10 18 L32 26 V58 L10 46Z', '#ff7a59')}${P('M32 26 L54 18 V46 L32 58Z', '#e05a3a')}
      ${T(21, 48, 'A', 17, '#fff')}${T(43, 48, 'a', 15, '#fff')}`),
    missendeletter: S(`${R(4, 18, 16, 22, 4, '#4c9aff')}${R(24, 18, 16, 22, 4, '#fff', 'stroke-dasharray="4 3"')}${R(44, 18, 16, 22, 4, '#4c9aff')}${T(12, 35, 'k', 15, '#fff')}${T(52, 35, 's', 15, '#fff')}${T(32, 36, '?', 17, '#a259ff')}
      ${sparkle(32, 50, .9)}`),
    rijmen: S(`${P('M22 46 V12 L54 6 V40', 'none', 'stroke-width="4"')}${P('M22 12 L54 6 V14 L22 20Z', O)}${E(16, 47, 8, 6, '#a259ff', 'transform="rotate(-20 16 47)"')}${E(48, 41, 8, 6, '#ff7b9c', 'transform="rotate(-20 48 41)"')}${sparkle(8, 14, .7)}`),
    meervoud: S(`${P('M18 42 L20 60 M32 42 L32 60 M46 42 L44 60', 'none', 'stroke-width="2"')}${E(18, 26, 12, 15, '#ff5a5f')}${E(46, 26, 12, 15, '#4c9aff')}${E(32, 22, 12, 15, '#ffcc33')}
      ${hl('M12 20 a6 8 0 0 1 4 -6 l1.5 2 a4 6 0 0 0 -3 5z')}${hl('M26 16 a6 8 0 0 1 4 -6 l1.5 2 a4 6 0 0 0 -3 5z')}${hl('M40 20 a6 8 0 0 1 4 -6 l1.5 2 a4 6 0 0 0 -3 5z')}`),
    verkleinwoord: S(`${C(18, 22, 9, '#c9c4d9')}${C(46, 22, 9, '#c9c4d9')}${C(18, 22, 5, '#ffb3c6', N)}${C(46, 22, 5, '#ffb3c6', N)}${E(32, 38, 20, 17, '#c9c4d9')}${face(32, 36, 1)}${C(32, 44, 2.4, '#ff7b9c', 'stroke-width="1.6"')}
      ${P('M14 44 L4 42 M14 48 L4 50 M50 44 L60 42 M50 48 L60 50', 'none', 'stroke-width="1.6"')}`),
    dehet: S(`${E(32, 50, 28, 7, '#3b3355')}${R(14, 12, 36, 38, 5, '#3b3355')}${R(14, 36, 36, 7, 0, '#ff5a5f')}${T(32, 30, 'de', 13, '#fff')}${hl('M18 15 h3 v18 h-3z')}${sparkle(54, 10, .8)}`),
    tegenstelling: S(`${C(32, 32, 26, '#ffcc33')}${P('M32 6 A26 26 0 0 1 32 58Z', '#3b3a7a')}${P('M44 18 A12 12 0 1 0 44 46 A16 16 0 0 1 44 18Z', '#ffe9a8', 'stroke-width="2"')}${face(20, 30, .75)}${star(50, 50, 3.5, '#fff')}`),
    synoniem: S(`${R(30, 26, 30, 26, 8, '#a259ff')}${bubble('#4c9aff', -3)}${T(45, 47, '=', 16, '#fff')}${T(30, 31, '=', 22, '#fff')}`),
    alfabet: S(`${R(4, 32, 26, 26, 5, '#ff5a5f')}${R(34, 32, 26, 26, 5, '#4c9aff')}${R(19, 6, 26, 26, 5, '#2ecc71')}${T(17, 52, 'B', 17, '#fff')}${T(47, 52, 'C', 17, '#fff')}${T(32, 26, 'A', 17, '#fff')}
      ${hl('M8 35 h6 v2.5 h-6z')}${hl('M38 35 h6 v2.5 h-6z')}${hl('M23 9 h6 v2.5 h-6z')}`),
    woordsoort: S(`${P('M30 6 H54 A4 4 0 0 1 58 10 V34 L32 60 L4 32 Z', '#ff7b9c')}${C(46, 18, 4.5, '#fff')}${P('M46 18 C 52 6 62 10 58 2', 'none', 'stroke-width="2"')}${T(30, 40, 'ww', 13, '#fff')}`),
    zinsdelen: S(`${P('M38 38 L56 56', 'none', 'stroke="#8a5a2b" stroke-width="8"')}${P('M38 38 L56 56', 'none', 'stroke-width="2.6" opacity="0"')}${C(26, 26, 18, '#bfe6ff')}${C(26, 26, 18, 'none', 'stroke-width="5" stroke="#4c9aff"')}${C(26, 26, 20.5, 'none')}${C(26, 26, 15.5, 'none', 'stroke-width="1.6"')}
      ${hl('M16 22 a11 11 0 0 1 6 -7 a1.6 1.6 0 0 1 2 2 a8 8 0 0 0 -4 5 a1.6 1.6 0 0 1 -4 0z')}${T(27, 32, 'pv', 13)}`),
    spreekwoorden: S(`${bubble('#ffb020')}${T(32, 36, '“ ”', 26, '#fff')}${sparkle(56, 48, .8, '#ff7b9c')}`),
    lezen: S(`${R(6, 42, 46, 12, 3, '#ff5a5f')}${R(10, 30, 46, 12, 3, '#4c9aff')}${R(4, 18, 46, 12, 3, '#2ecc71')}${P('M10 45 h30 M14 33 h30 M8 21 h30', 'none', 'stroke="#fff" stroke-width="2" opacity=".7"')}
      ${P('M40 18 V6 L46 10 L52 6 V18', '#ffcc33', 'stroke-width="2"')}`),
    /* spelling */
    klanken: S(`${P('M4 24 H16 L32 10 V54 L16 40 H4Z', '#fff')}${R(4, 24, 12, 16, 2, '#ffcc33')}${P('M40 22 C 46 28 46 36 40 42 M48 14 C 58 24 58 40 48 50', 'none', 'stroke="#fff" stroke-width="7"')}${P('M40 22 C 46 28 46 36 40 42 M48 14 C 58 24 58 40 48 50', 'none', 'stroke="#ffcc33" stroke-width="3"')}`),
    eiij: S(`${P('M32 4 C 46 4 56 26 56 38 C 56 52 46 60 32 60 C 18 60 8 52 8 38 C 8 26 18 4 32 4Z', '#fff6e0')}${P('M10 34 L18 30 L24 36 L32 30 L40 36 L46 30 L54 34', 'none', 'stroke-width="2"')}${face(32, 44, .95)}
      ${hl('M18 16 a14 18 0 0 1 8 -8 a1.6 1.6 0 0 1 2 2 a11 15 0 0 0 -6 7 a1.6 1.6 0 0 1 -4 -1z')}`),
    auou: S(`${C(14, 18, 7, '#00b894')}${C(24, 10, 7, '#4c9aff')}${C(40, 10, 7, '#00b894')}${C(50, 18, 7, '#4c9aff')}${C(14, 18, 2.6, '#ffcc33', N)}${C(24, 10, 2.6, '#ffcc33', N)}${C(40, 10, 2.6, '#ffcc33', N)}${C(50, 18, 2.6, '#ffcc33', N)}
      ${E(32, 40, 15, 18, '#2a6fdb')}${face(32, 36, .9)}${P('M30 42 L32 46 L34 42Z', '#ffb020', 'stroke-width="1.6"')}${P('M26 58 l-2 4 M38 58 l2 4', 'none', 'stroke-width="2"')}`),
    chg: S(`${P('M14 44 C 4 44 4 30 14 30 C 14 18 30 14 34 24 C 40 16 54 20 52 32 C 62 32 62 44 52 44Z', '#fff')}${face(32, 35, .85)}
      ${P('M2 52 C 14 48 20 56 34 52 M18 60 C 28 57 36 62 48 58', 'none', 'stroke="#7ec8ff" stroke-width="3"')}`),
    hoofdletters: S(`${R(4, 6, 38, 50, 8, '#ff5a5f')}${T(23, 46, 'A', 36, '#fff')}${R(40, 32, 20, 24, 6, '#ffcc33')}${T(50, 50, 'a', 17)}${hl('M8 10 h10 v3 h-10z')}`),
    dt: S(`${P('M38 2 L12 36 H30 L24 62 L52 24 H34Z', '#ffcc33')}${hl('M33 8 L18 30 h4 l13 -19z')}${T(50, 56, 'dt', 12, '#a259ff')}`),
    moeilijk: S(`${P('M8 18 H22 C 20 10 32 10 30 18 H44 V30 C 52 28 52 40 44 38 V54 H30 C 32 46 20 46 22 54 H8 V38 C 16 40 16 28 8 30Z', '#ffb020')}${face(26, 34, .85)}${sparkle(54, 12, .8)}`),
    dictee: S(`${P('M10 36 V30 A22 22 0 0 1 54 30 V36', 'none', 'stroke-width="5" stroke="#3b3355"')}${R(4, 32, 14, 22, 6, '#ff5a5f')}${R(46, 32, 14, 22, 6, '#ff5a5f')}${hl('M7 35 h3 v8 h-3z')}${hl('M49 35 h3 v8 h-3z')}
      ${P('M26 44 C 28 40 30 48 32 44 C 34 40 36 48 38 44', 'none', 'stroke="#a259ff" stroke-width="2.4"')}`),
    /* engels */
    'en-kleuren': S(`${P('M32 6 C 50 6 60 18 58 30 C 56 40 46 36 42 42 C 38 48 46 58 32 58 C 16 58 4 46 4 32 C 4 16 16 6 32 6Z', '#f4d3a1')}${C(36, 46, 5, '#fff')}
      ${C(18, 22, 5, '#ff5a5f', 'stroke-width="2"')}${C(32, 15, 5, '#ffcc33', 'stroke-width="2"')}${C(46, 22, 5, '#4c9aff', 'stroke-width="2"')}${C(15, 38, 5, '#2ecc71', 'stroke-width="2"')}`),
    'en-getallen': S(`${R(6, 18, 30, 30, 7, '#fff', 'transform="rotate(-12 21 33)"')}${C(14, 26, 2.8, '#ff5a5f', N)}${C(21, 33, 2.8, '#ff5a5f', N)}${C(28, 40, 2.8, '#ff5a5f', N)}
      ${R(30, 22, 28, 28, 7, '#4c9aff', 'transform="rotate(10 44 36)"')}${T(44, 43, 'one', 11, '#fff')}`),
    'en-dieren': S(`${C(12, 30, 8, '#b5651d')}${C(52, 30, 8, '#b5651d')}${C(12, 30, 4, '#f4c79a', N)}${C(52, 30, 4, '#f4c79a', N)}${C(32, 30, 20, '#b5651d')}${P('M18 34 C 18 22 30 22 32 28 C 34 22 46 22 46 34 C 46 46 18 46 18 34Z', '#f4c79a', 'stroke-width="2"')}
      ${eye(26, 32, 2.4)}${eye(38, 32, 2.4)}${P('M28 40 Q32 43 36 40', 'none', 'stroke-width="2"')}${P('M28 12 C 30 8 34 8 34 12', 'none', 'stroke-width="2"')}`),
    'en-eten': S(`${P('M8 28 C 8 12 56 12 56 28Z', '#f0a04b')}${C(22, 19, 1.3, '#fff6d6', N)}${C(32, 16, 1.3, '#fff6d6', N)}${C(42, 19, 1.3, '#fff6d6', N)}${P('M6 30 C 14 26 18 34 24 30 C 30 26 34 34 40 30 C 46 26 50 34 58 30 L58 34 H6Z', '#2ecc71', 'stroke-width="2"')}
      ${R(6, 34, 52, 8, 4, '#8a4b24')}${P('M8 42 H56 L52 46 H12Z', '#ffcc33', 'stroke-width="2"')}${P('M8 46 C 8 56 56 56 56 46Z', '#f0a04b')}`),
    'en-familie': S(`${C(16, 22, 8, '#f4c79a')}${C(48, 22, 8, '#c98a5a')}${P('M4 58 C 4 40 28 40 28 58Z', '#ff5a5f')}${P('M36 58 C 36 40 60 40 60 58Z', '#4c9aff')}${C(32, 40, 6, '#f7d7b5')}${P('M24 60 C 24 48 40 48 40 60Z', '#ffcc33')}
      ${P('M8 18 C 10 12 22 12 24 18', 'none', 'stroke="#6b3e1f" stroke-width="4"')}`),
    'en-lichaam': S(`${P('M20 58 V34 C 20 30 14 26 12 22 C 10 18 14 15 17 18 L22 24 V10 C 22 6 28 6 28 10 V22 V6 C 28 2 34 2 34 6 V22 V8 C 34 4 40 4 40 8 V24 V14 C 40 10 46 10 46 14 V38 C 46 48 40 52 40 58Z', '#f4c79a')}
      ${P('M28 22 V26 M34 22 V26 M40 24 V28', 'none', 'stroke-width="2" opacity=".4"')}${sparkle(54, 8, .8)}`),
    'en-school': S(`${P('M4 26 L32 8 L60 26Z', '#ff5a5f')}${R(8, 26, 48, 30, 3, '#ffe9a8')}${R(26, 38, 12, 18, 2, '#b5651d')}${R(12, 32, 10, 9, 2, '#bfe6ff', 'stroke-width="2"')}${R(42, 32, 10, 9, 2, '#bfe6ff', 'stroke-width="2"')}${C(32, 20, 4, '#ffcc33', 'stroke-width="2"')}`),
    'en-kleding': S(`${P('M22 6 C 24 12 40 12 42 6 L56 14 L60 28 L50 30 V58 H14 V30 L4 28 L8 14Z', '#4c9aff')}${P('M22 6 C 24 12 40 12 42 6', 'none')}${star(32, 32, 8, '#ffcc33')}${hl('M17 20 h3 v24 h-3z')}`),
    'en-werkwoorden': S(`${P('M4 40 C 4 30 12 26 18 28 L26 14 C 28 10 34 12 32 16 L30 26 C 40 30 50 30 56 34 C 62 38 60 50 52 50 H8 C 4 50 4 46 4 40Z', '#ff5a5f')}${P('M4 46 H58', 'none')}${P('M30 28 L36 22 M34 31 L40 25', 'none', 'stroke-width="2"')}
      ${P('M8 50 H56 V54 H8Z', '#fff')}${P('M2 22 H12 M0 30 H8', 'none', 'stroke="#7ec8ff" stroke-width="3"')}`),
    'en-dagen': S(`${R(6, 10, 52, 46, 7, '#fff')}${P('M6 17 A7 7 0 0 1 13 10 H51 A7 7 0 0 1 58 17 V24 H6Z', '#ff5a5f')}${P('M18 4 V14 M46 4 V14', 'none', 'stroke-width="4"')}${T(32, 48, 'Mon', 15)}`),
    'en-zinnetjes': S(`${bubble('#00b894', -4)}${T(28, 28, 'Hello', 12, '#fff')}${R(30, 34, 30, 20, 8, '#ffcc33')}${T(45, 48, 'Hi!', 11)}`),
    'en-luisteren': S(`${P('M20 30 C 20 14 44 12 46 28 C 47 36 40 38 38 44 C 36 52 30 58 24 54', '#f4c79a')}${P('M28 30 C 28 24 38 24 38 30 C 38 34 32 34 32 40', 'none', 'stroke-width="2.4"')}
      ${P('M52 18 C 56 24 56 32 52 38 M58 12 C 64 22 64 34 58 44', 'none', 'stroke="#00b894" stroke-width="3"')}`),
    'en-grammatica': S(`${book('#00b894', T(33, 26, 'ABC', 10))}${sparkle(54, 50, .8)}`),
    /* wereld */
    provincies: S(`${P('M8 14 L24 8 L40 14 L56 8 V50 L40 56 L24 50 L8 56Z', '#bfe6ff')}${P('M24 8 V50 M40 14 V56', 'none', 'stroke-width="2" opacity=".5"')}${P('M14 30 C 18 24 22 34 28 28 C 32 24 36 30 34 36 C 30 42 20 44 16 40Z', '#2ecc71', 'stroke-width="2"')}
      ${P('M42 30 C 42 20 56 20 56 30 C 56 38 49 44 49 48 C 49 44 42 38 42 30Z', '#ff5a5f')}${C(49, 29, 3, '#fff', 'stroke-width="2"')}`),
    europa: S(`${R(4, 10, 56, 44, 7, '#2a4fd6')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * Math.PI / 6; return star(32 + 13 * Math.cos(a), 32 + 13 * Math.sin(a), 3.6, '#ffcc33').replace('<path', '<path stroke-width="1"'); }).join('')}${hl('M8 14 h10 v3 h-10z')}`),
    werelddelen: S(`${P('M4 12 L22 6 L42 12 L60 6 V52 L42 58 L22 52 L4 58Z', '#ffe9a8')}${P('M22 6 V52 M42 12 V58', 'none', 'stroke-width="2" opacity=".4"')}${P('M10 20 C 16 16 22 22 18 28 C 14 32 8 28 10 20Z M26 30 C 32 26 40 32 36 40 C 32 46 24 40 26 30Z M44 18 C 50 16 56 22 52 28 C 48 30 42 26 44 18Z', '#2ecc71', 'stroke-width="2"')}
      ${P('M14 44 L18 40 M46 44 L52 48', 'none', 'stroke="#ff5a5f" stroke-width="2.4" stroke-dasharray="3 3"')}`),
    rivieren: S(`${P('M2 22 C 12 14 20 30 32 22 C 44 14 52 30 62 22 V58 H2Z', '#4c9aff')}${P('M2 36 C 12 28 20 44 32 36 C 44 28 52 44 62 36', 'none', 'stroke="#bfe6ff" stroke-width="3"')}${P('M2 48 C 12 40 20 56 32 48 C 44 40 52 56 62 48', 'none', 'stroke="#bfe6ff" stroke-width="3"')}
      ${P('M40 10 L52 10 L48 16 H36Z', '#ff5a5f', 'stroke-width="2"')}${P('M44 10 V2 L52 6 L44 8', '#fff', 'stroke-width="2"')}`),
    tijdvakken: S(`${R(10, 4, 44, 7, 3, '#b5651d')}${R(10, 53, 44, 7, 3, '#b5651d')}${P('M16 11 H48 C 48 24 36 28 36 32 C 36 36 48 40 48 53 H16 C 16 40 28 36 28 32 C 28 28 16 24 16 11Z', '#e8f4ff')}
      ${P('M21 18 H43 C 42 24 34 27 32 30 C 30 27 22 24 21 18Z', '#ffcc33', 'stroke="none"')}${P('M22 50 C 24 42 30 40 32 36 C 34 40 40 42 42 50Z', '#ffcc33', 'stroke="none"')}${P('M32 30 V40', 'none', 'stroke="#ffcc33" stroke-width="2"')}`),
    'w-geschiedenis': S(`${R(8, 22, 48, 36, 2, '#c9c4d9')}${P('M8 22 V14 H14 V20 H20 V14 H26 V20 H38 V14 H44 V20 H50 V14 H56 V22', '#c9c4d9')}${P('M26 58 V44 A6 6 0 0 1 38 44 V58Z', '#8a4b24')}${R(14, 30, 7, 9, 3, O)}${R(43, 30, 7, 9, 3, O)}
      ${P('M32 20 V4', 'none')}${P('M32 4 L44 8 L32 12Z', '#ff5a5f', 'stroke-width="2"')}`),
    'w-natuur': S(`${P('M14 40 H50 L46 60 H18Z', '#e17055')}${R(12, 36, 40, 7, 3, '#f08a6c')}${P('M32 38 V22', 'none', 'stroke="#2ecc71" stroke-width="4"')}${P('M32 26 C 22 26 14 18 16 8 C 26 8 32 16 32 26Z', '#2ecc71')}${P('M32 22 C 40 22 48 16 48 6 C 38 6 32 12 32 22Z', '#55efc4')}${face(32, 50, .65)}`),
    'w-dieren': S(`${E(32, 42, 14, 12, '#b5651d')}${E(14, 26, 6, 8, '#b5651d', 'transform="rotate(-20 14 26)"')}${E(26, 14, 6, 8, '#b5651d')}${E(40, 14, 6, 8, '#b5651d')}${E(51, 26, 6, 8, '#b5651d', 'transform="rotate(20 51 26)"')}
      ${hl('M24 38 a8 6 0 0 1 6 -4 l1 2 a6 4 0 0 0 -4 3z')}`),
    'w-verkeer': S(`${R(18, 2, 28, 52, 9, '#3b3355')}${C(32, 14, 7, '#ff5a5f')}${C(32, 28, 7, '#ffcc33')}${C(32, 42, 7, '#2ecc71')}${R(28, 54, 8, 8, 1, '#3b3355')}${hl('M28 11 a4 4 0 0 1 3 -3 l1 2 a2 2 0 0 0 -2 2z')}`),
    'w-jaar': S(`${P('M8 58 L22 18 L48 44Z', '#a259ff')}${P('M14 42 L36 34 M11 50 L42 40', 'none', 'stroke="#ffcc33" stroke-width="3"')}${C(40, 10, 3, '#ff5a5f', 'stroke-width="2"')}${C(54, 22, 3, '#4c9aff', 'stroke-width="2"')}${C(52, 40, 3, '#2ecc71', 'stroke-width="2"')}
      ${P('M30 14 C 34 6 30 4 34 2 M44 30 C 52 28 54 32 60 30', 'none', 'stroke="#ff7b9c" stroke-width="2.6"')}${sparkle(48, 6, .7)}`)
  };

  /* ---------- spelletjes ---------- */
  const game = {
    tafelrace: S(`${P('M2 30 H10 M0 38 H8 M4 46 H10', 'none', 'stroke="#fff" stroke-width="3"')}${P('M12 44 V34 C 12 30 14 28 18 28 L26 18 C 28 16 30 15 34 15 H44 C 48 15 50 17 52 20 L56 28 C 60 29 62 32 62 36 V44Z', '#4c9aff')}
      ${P('M28 27 L33 19 H43 L47 27Z', '#bfe6ff', 'stroke-width="2"')}${C(38, 36, 6, '#fff', 'stroke-width="2"')}${T(38, 40.5, '7', 11)}${C(22, 46, 7, '#3b3355')}${C(52, 46, 7, '#3b3355')}${C(22, 46, 2.6, '#c9c4d9', N)}${C(52, 46, 2.6, '#c9c4d9', N)}
      ${hl('M16 33 h10 v3 h-10z')}${eye(55, 33, 2)}`),
    ballonnen: S(`${P('M14 40 C 12 48 18 52 14 60 M32 44 C 30 52 36 56 32 62 M50 40 C 48 48 54 52 50 60', 'none', 'stroke-width="2"')}${E(14, 26, 10, 13, '#4c9aff')}${E(50, 26, 10, 13, '#2ecc71')}${E(32, 26, 13, 17, '#ffcc33')}
      ${P('M29 43 L32 46 L35 43Z', '#ffcc33', 'stroke-width="2"')}${T(32, 33, '9', 17)}${hl('M24 16 a8 10 0 0 1 5 -6 l1.5 2 a6 8 0 0 0 -4 5z')}${hl('M8 20 a6 8 0 0 1 3 -5 l1.5 1.5 a4 6 0 0 0 -2 4z')}${sparkle(56, 6, .8, '#fff')}`),
    memory: S(`${R(4, 10, 28, 40, 6, '#ff7b9c', 'transform="rotate(-10 18 30)"')}${P('M10 22 L24 18 M11 30 L25 26 M12 38 L26 34', 'none', 'stroke="#fff" stroke-width="2" opacity=".6" transform="rotate(-10 18 30)"')}${T(18, 36, '?', 18, '#fff')}
      ${R(30, 14, 28, 40, 6, '#fff', 'transform="rotate(10 44 34)"')}${star(44, 33, 10, '#ffcc33')}${sparkle(56, 8, .8)}`),
    woordzoeker: S(`${R(4, 4, 44, 44, 6, '#fff')}${T(13, 18, 'K', 9)}${T(25, 18, 'A', 9)}${T(37, 18, 'T', 9)}${T(13, 30, 'O', 9)}${T(25, 30, 'B', 9)}${T(37, 30, 'E', 9)}${T(13, 42, 'R', 9)}${T(25, 42, 'S', 9)}${T(37, 42, 'P', 9)}
      ${R(7, 9.5, 37, 12, 6, '#ffcc33', 'opacity=".55" stroke="none"')}${P('M44 44 L58 58', 'none', 'stroke="#8a5a2b" stroke-width="7"')}${C(38, 38, 12, '#bfe6ff', 'opacity=".9"')}${C(38, 38, 12, 'none', 'stroke="#ff5a5f" stroke-width="4.5"')}${C(38, 38, 14.3, 'none')}${hl('M31 33 a7 7 0 0 1 4 -4 l1 2 a5 5 0 0 0 -3 3z')}`),
    woordraden: S(`${R(2, 22, 18, 22, 5, '#fff')}${R(23, 22, 18, 22, 5, '#ffcc33')}${R(44, 22, 18, 22, 5, '#fff')}${T(11, 38, 'K', 14)}${T(32, 38, '?', 16)}${T(53, 38, 'T', 14)}
      ${C(32, 8, 6, '#fff6a8', 'stroke-width="2"')}${P('M30 14 h4', 'none', 'stroke-width="2"')}${P('M22 6 l-3 -2 M42 6 l3 -2 M32 0 v0', 'none', 'stroke="#fff" stroke-width="2"')}${P('M6 52 H18 M27 52 H37 M48 52 H58', 'none', 'stroke="#fff" stroke-width="3.5"')}`),
    slang: S(`${P('M8 52 C 8 40 30 44 32 34 C 34 24 14 26 16 16 C 18 8 34 6 42 10', 'none', 'stroke-width="13"')}${P('M8 52 C 8 40 30 44 32 34 C 34 24 14 26 16 16 C 18 8 34 6 42 10', 'none', 'stroke="#ffcc33" stroke-width="8"')}
      ${C(11, 45, 2, '#ff7a59', N)}${C(28, 38, 2, '#ff7a59', N)}${C(20, 24, 2, '#ff7a59', N)}${E(46, 12, 12, 9, '#ffcc33')}${eye(44, 10, 2)}${eye(51, 10, 2)}${P('M48 17 Q50 19 53 17', 'none', 'stroke-width="1.8"')}${P('M58 13 L62 12 M58 13 L62 16', 'none', 'stroke="#ff5a5f" stroke-width="2"')}
      ${C(46, 44, 8, '#fff')}${T(46, 48.5, '+3', 10)}`),
    vangen: S(`${C(16, 10, 6, '#4c9aff')}${C(34, 18, 6, '#ffcc33')}${C(50, 8, 6, '#2ecc71')}${P('M16 2 V-2 M34 10 V6', 'none', 'stroke="#fff" stroke-width="2"')}
      ${P('M6 36 H58 L52 60 H12Z', '#c98a4b')}${P('M8 44 H56 M10 52 H54 M22 36 L24 60 M32 36 V60 M42 36 L40 60', 'none', 'stroke-width="2" opacity=".5"')}${R(4, 32, 56, 7, 3, '#e0a868')}${C(28, 30, 6, '#ff5a5f')}${hl('M25 27 a3 3 0 0 1 3 -2 v2z')}`),
    zinnen: S(`${R(4, 42, 28, 16, 4, '#ff5a5f')}${R(34, 42, 26, 16, 4, '#ffcc33')}${R(14, 24, 36, 16, 4, '#2ecc71')}${R(20, 6, 24, 16, 4, '#fff')}
      ${T(18, 54, 'de', 10, '#fff')}${T(47, 54, 'kat', 10)}${T(32, 36, 'speelt', 10, '#fff')}${T(32, 18, 'Ik', 10)}${hl('M8 45 h6 v2 h-6z')}${hl('M18 27 h6 v2 h-6z')}`),
    klokzetter: S(`${C(32, 34, 24, '#fff')}${C(32, 34, 24, 'none', 'stroke="#6c5ce7" stroke-width="5"')}${C(32, 34, 26.5, 'none')}${C(32, 34, 21.5, 'none', 'stroke-width="1.6"')}
      ${P('M32 16 v3 M50 34 h-3 M32 52 v-3 M14 34 h3', 'none', 'stroke-width="2.4"')}${P('M32 34 V22 M32 34 L42 40', 'none', 'stroke-width="3.4"')}${P('M32 34 L42 40', 'none', 'stroke="#ff5a5f" stroke-width="2"')}${C(32, 34, 2.6, O, N)}
      ${P('M50 6 A30 30 0 0 1 60 22', 'none', 'stroke="#ffcc33" stroke-width="4"')}${P('M54 22 L61 24 L62 16', '#ffcc33', 'stroke-width="2"')}`),
    flitsquiz: S(`${R(27, 2, 10, 7, 2, '#ff5a5f')}${P('M50 14 L54 10', 'none', 'stroke-width="4"')}${C(32, 36, 24, '#fff')}${C(32, 36, 24, 'none', 'stroke="#ff5a5f" stroke-width="5"')}${C(32, 36, 26.5, 'none')}
      ${P('M36 18 L22 38 H31 L27 54 L43 32 H34Z', '#ffcc33', 'stroke-width="2.2"')}${hl('M14 28 a19 19 0 0 1 6 -8 l2 2 a16 16 0 0 0 -5 7z')}`)
  };

  /* ---------- kleine telvoorwerpen (voor de jongste groepen) ---------- */
  const o = body => `<svg viewBox="0 0 32 32" class="obj" aria-hidden="true"><g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  Art.obj = {
    appel: o(`${P('M16 9 C 12 5 4 7 4 16 C 4 24 10 30 16 28 C 22 30 28 24 28 16 C 28 7 20 5 16 9Z', '#ff5a5f')}${P('M16 9 C 16 6 17 4 19 3', 'none')}${P('M18 6 C 21 2 26 3 27 5 C 24 7 21 8 18 6Z', '#2ecc71', 'stroke-width="1.4"')}${hl('M8 13 a5 5 0 0 1 4 -3 l.6 1.6 a3.5 3.5 0 0 0 -3 2z')}`),
    koek: o(`${C(16, 16, 12, '#e0a060')}${C(11, 12, 1.8, '#6b3e1f', N)}${C(19, 11, 1.8, '#6b3e1f', N)}${C(21, 19, 1.8, '#6b3e1f', N)}${C(12, 20, 1.8, '#6b3e1f', N)}${C(16, 15, 1.4, '#6b3e1f', N)}`),
    ster: o(`${star(16, 16.5, 13, '#ffcc33')}${hl('M12 12 l2 -1 l.5 1.4 l-2 1z')}`),
    bal: o(`${C(16, 16, 12, '#4c9aff')}${P('M4.5 13 C 12 16 20 16 27.5 13 M6 22 C 12 19 20 19 26 22', 'none', 'stroke="#fff" stroke-width="2.4"')}${C(16, 16, 12, 'none')}`),
    vis: o(`${P('M4 16 C 8 8 20 8 24 16 C 20 24 8 24 4 16Z', '#ffb020')}${P('M23 16 L30 10 V22Z', '#ff7a59')}${eye(10, 15, 1.4)}${P('M14 11 C 15 14 15 18 14 21', 'none', 'stroke-width="1.4"')}`),
    bloem: o(`${C(16, 8, 5, '#ff7b9c')}${C(24, 14, 5, '#ff7b9c')}${C(21, 23, 5, '#ff7b9c')}${C(11, 23, 5, '#ff7b9c')}${C(8, 14, 5, '#ff7b9c')}${C(16, 16, 5, '#ffcc33')}`)
  };

  Art.game = Object.assign(Art.game || {}, game);
  Art.subj = subj;
  Art.topic = top;
  /* de vakiconen overal in de app vervangen door de nieuwe getekende versies */
  Object.assign(Art.icons, subj);
})();

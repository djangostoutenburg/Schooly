/* Slimzy – eigen iconen en plaatjes (SVG), in dezelfde stijl als de rest van de app:
   dikke donkere lijn, felle kleuren, een glimlichtje en vaak een vrolijk gezichtje.
   Regel voor nu en later: gebruik in de app NOOIT emoji. Heb je een nieuw icoon nodig, teken het hier
   (Ico voor knoppen, prijzen en meldingen; Pic voor plaatjes van woorden) en gebruik Ico.naam of Pic('woord').
   tools/check-icons.py controleert dat er geen emoji in de code staan. */
(() => {
  const O = '#2d2550';
  const S = (body, cls = 'pic') => `<svg viewBox="0 0 64 64" class="ico ${cls}" aria-hidden="true"><g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const P = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const C = (cx, cy, r, f, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${x}/>`;
  const E = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
  const R = (x, y, w, h, rx, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const N = 'stroke="none"';
  const hl = d => `<path d="${d}" fill="#fff" opacity=".55" stroke="none"/>`;
  const eye = (x, y, r = 2.2) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${O}" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .5}" r="${r * .38}" fill="#fff" stroke="none"/>`;
  const smile = (x, y, w = 3.5) => `<path d="M${x - w} ${y} Q${x} ${y + w * .9} ${x + w} ${y}" fill="none" stroke-width="2.2"/>`;
  const cheeks = (x, y, d = 9) => `<ellipse cx="${x - d}" cy="${y}" rx="2.6" ry="1.6" fill="#ff7b9c" opacity=".7" stroke="none"/><ellipse cx="${x + d}" cy="${y}" rx="2.6" ry="1.6" fill="#ff7b9c" opacity=".7" stroke="none"/>`;
  const face = (x, y, d = 5) => eye(x - d, y) + eye(x + d, y) + smile(x, y + 5) + cheeks(x, y + 4, d + 4);
  const star = (cx, cy, r, f, x = '') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return P(d + 'Z', f, x); };
  const T = (x, y, t, s = 16, c = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}" stroke="none" font-family="Fredoka,sans-serif">${t}</text>`;

  /* ================= plaatjes bij woorden ================= */
  const PIC = {
    appel: `${E(32, 38, 20, 19, '#ff5a5f')}${P('M32 20 Q33 12 36 7')}${P('M34 14 Q44 6 48 14 Q40 19 34 14Z', '#2ecc71')}${hl('M18 32 Q20 24 27 22 Q22 28 21 35Z')}`,
    hond: `${P('M14 16 C 4 20 6 40 15 40 C 19 32 19 22 14 16Z', '#8a5a2b')}${P('M50 16 C 60 20 58 40 49 40 C 45 32 45 22 50 16Z', '#8a5a2b')}${E(32, 34, 18, 18, '#e0a868')}${E(32, 42, 9, 7, '#f6d3a3')}${eye(25, 30)}${eye(39, 30)}${E(32, 38, 3.6, 2.6, O, N)}${P('M28 44 Q32 48 36 44')}`,
    kat: `${P('M14 30 L12 8 L28 18Z', '#ffa94d')}${P('M50 30 L52 8 L36 18Z', '#ffa94d')}${C(32, 36, 19, '#ffa94d')}${P('M17 24 L16 14 L24 19Z', '#ffb3c6', N)}${P('M47 24 L48 14 L40 19Z', '#ffb3c6', N)}${eye(25, 33)}${eye(39, 33)}${P('M30 40 L34 40 L32 42.5Z', '#ff7b9c', 'stroke-width="1.6"')}${P('M28 45 Q32 48 36 45')}${P('M12 38 L2 36 M12 43 L2 45 M52 38 L62 36 M52 43 L62 45', 'none', 'stroke-width="1.8"')}`,
    huis: `${R(12, 30, 40, 28, 3, '#ffd8a8')}${P('M6 32 L32 8 L58 32Z', '#ff6b6b')}${R(27, 40, 10, 18, 2, '#8d5a3b')}${R(15, 36, 9, 9, 2, '#bfe6ff')}${R(41, 36, 9, 9, 2, '#bfe6ff')}${C(35, 50, 1.2, O, N)}`,
    boom: `${R(27, 38, 10, 22, 3, '#8d5a3b')}${C(32, 24, 17, '#2ecc71')}${C(20, 32, 10, '#27b862')}${C(44, 32, 10, '#27b862')}${hl('M22 16 Q28 10 34 11 Q27 14 24 20Z')}${C(26, 26, 2.4, '#ff5a5f', 'stroke-width="1.6"')}${C(40, 22, 2.4, '#ff5a5f', 'stroke-width="1.6"')}`,
    zon: `${P('M32 4 V12 M32 52 V60 M4 32 H12 M52 32 H60 M12 12 L18 18 M46 46 L52 52 M52 12 L46 18 M18 46 L12 52', 'none', 'stroke="#ffb020" stroke-width="4"')}${C(32, 32, 16, '#ffd32a')}${face(32, 30, 5)}`,
    maan: `${P('M40 6 C 22 8 12 22 14 36 C 16 52 32 60 46 56 C 34 52 26 42 28 30 C 30 18 36 10 40 6Z', '#ffe066')}${P('M22 32 Q24 34 26 32', 'none', 'stroke-width="2"')}${cheeks(24, 37, 0)}${star(50, 16, 5, '#ffd32a', 'stroke-width="1.6"')}${star(54, 36, 3.5, '#ffd32a', 'stroke-width="1.4"')}`,
    vis: `${P('M48 32 L60 20 L60 44Z', '#ff9f43')}${E(30, 32, 20, 14, '#ffb020')}${P('M26 18 Q32 10 38 19', '#ff9f43')}${P('M22 26 Q26 32 22 38', 'none', 'stroke-width="2"')}${eye(16, 29)}${P('M10 35 Q13 37 15 35', 'none', 'stroke-width="2"')}${hl('M28 22 Q36 20 42 24 Q34 24 30 27Z')}`,
    fiets: `${C(16, 42, 11, 'none', 'stroke-width="3.4"')}${C(48, 42, 11, 'none', 'stroke-width="3.4"')}${P('M16 42 L26 24 L42 24 L48 42 M26 24 L32 42 L42 24 M32 42 H16', 'none', 'stroke="#ff5a5f" stroke-width="3.4"')}${P('M24 18 H32 M42 24 L40 16 H46', 'none', 'stroke-width="3"')}${C(32, 42, 2.4, O, N)}`,
    auto: `${P('M6 40 V32 Q6 28 10 28 L18 26 L24 16 H42 L50 26 L56 28 Q60 30 60 34 V40Z', '#ff5a5f')}${P('M26 19 H32 V26 H21Z M36 19 H41 L46 26 H36Z', '#bfe6ff')}${C(18, 42, 7, '#4a4560')}${C(48, 42, 7, '#4a4560')}${C(18, 42, 2.5, '#ddd', N)}${C(48, 42, 2.5, '#ddd', N)}${R(54, 30, 5, 3, 1, '#ffe066', 'stroke-width="1.6"')}`,
    boek: `${P('M10 12 H48 Q54 12 54 18 V56 H16 Q10 56 10 50Z', '#4c9aff')}${R(16, 46, 38, 10, 2, '#fff')}${P('M16 46 Q10 46 10 50')}${R(20, 20, 26, 10, 3, '#fff', 'stroke-width="2"')}${P('M24 25 H42', 'none', 'stroke-width="2"')}`,
    muis: `${P('M50 44 C 60 46 62 54 54 58', 'none', 'stroke="#ff7b9c" stroke-width="3"')}${C(18, 22, 9, '#b8b8c8')}${C(42, 22, 9, '#b8b8c8')}${C(18, 22, 5, '#ffb3c6', N)}${C(42, 22, 5, '#ffb3c6', N)}${E(30, 40, 20, 16, '#b8b8c8')}${eye(24, 36)}${eye(36, 36)}${C(30, 43, 2.6, '#ff7b9c', 'stroke-width="1.6"')}${P('M20 44 L10 42 M20 47 L10 49 M40 44 L50 42', 'none', 'stroke-width="1.6"')}`,
    koe: `${P('M14 16 Q8 10 10 4 M50 16 Q56 10 54 4', 'none', 'stroke="#c9b48a" stroke-width="4"')}${E(10, 24, 7, 4, '#fff')}${E(54, 24, 7, 4, '#fff')}${E(32, 28, 18, 18, '#fff')}${P('M18 18 Q24 14 26 22 Q20 26 18 18Z', O, N)}${P('M42 30 Q48 26 49 34 Q44 36 42 30Z', O, N)}${E(32, 46, 14, 10, '#ffb3c6')}${E(27, 46, 2, 2.6, O, N)}${E(37, 46, 2, 2.6, O, N)}${eye(25, 28)}${eye(39, 28)}`,
    eend: `${P('M10 40 Q10 56 30 56 Q52 56 54 42 Q50 34 40 36 Q40 26 32 20 Q22 16 18 26 Q16 34 22 38 Q14 36 10 40Z', '#ffd32a')}${P('M14 28 L4 30 L14 33Z', '#ff9f43')}${eye(24, 26)}${P('M30 44 Q38 40 44 46', 'none', 'stroke-width="2.2"')}`,
    banaan: `${P('M10 18 Q12 46 36 52 Q52 54 58 44 Q44 46 32 40 Q20 32 18 16Z', '#ffe066')}${P('M10 18 L14 12 L18 16', '#8d5a3b')}${P('M20 30 Q28 40 42 44', 'none', 'stroke="#e1b400" stroke-width="2"')}`,
    aardbei: `${P('M32 58 C 14 48 10 34 14 26 C 18 18 28 20 32 24 C 36 20 46 18 50 26 C 54 34 50 48 32 58Z', '#ff4757')}${P('M22 22 L18 14 L28 18 L32 10 L36 18 L46 14 L42 22 Q32 26 22 22Z', '#2ecc71')}${[[24, 32], [32, 34], [40, 32], [28, 42], [36, 42], [32, 50]].map(([x, y]) => E(x, y, 1.2, 1.8, '#ffe066', N)).join('')}`,
    ei: `${P('M32 6 C 46 6 54 30 54 40 C 54 52 44 60 32 60 C 20 60 10 52 10 40 C 10 30 18 6 32 6Z', '#fff8e7')}${hl('M20 26 Q24 14 30 12 Q26 20 24 30Z')}`,
    bal: `${C(32, 32, 26, '#fff')}${P('M32 22 L41 28 L38 39 H26 L23 28Z', O, N)}${P('M32 6 V22 M41 28 L56 22 M38 39 L46 54 M26 39 L18 54 M23 28 L8 22', 'none', 'stroke-width="2.2"')}`,
    taart: `${R(10, 34, 44, 22, 4, '#ff9ec4')}${P('M10 40 Q16 46 21 40 Q26 46 32 40 Q38 46 43 40 Q48 46 54 40', '#fff', 'stroke-width="2"')}${R(16, 22, 32, 14, 3, '#ffd8a8')}${R(30, 10, 4, 12, 1, '#4c9aff', 'stroke-width="2"')}${P('M32 4 Q36 8 32 10 Q28 8 32 4Z', '#ffb020', 'stroke-width="1.8"')}${R(6, 54, 52, 5, 2, '#dfe6e9')}`,
    bij: `${E(20, 22, 10, 7, '#dff4ff', 'opacity=".9"')}${E(40, 20, 10, 7, '#dff4ff', 'opacity=".9"')}${E(32, 38, 20, 15, '#ffd32a')}${P('M26 24 Q24 38 26 52 M36 24 Q38 38 36 52', 'none', `stroke="${O}" stroke-width="5"`)}${P('M52 38 L60 40 L52 42', O)}${eye(18, 34)}${smile(18, 40, 3)}${P('M14 26 Q10 18 6 16 M20 25 Q20 16 22 12', 'none', 'stroke-width="2"')}`,
    roos: `${P('M32 34 V60', 'none', 'stroke="#27b862" stroke-width="3.4"')}${P('M32 48 Q20 42 18 50 Q26 54 32 48Z', '#2ecc71')}${C(32, 22, 16, '#ff4757')}${P('M32 14 Q40 16 38 24 Q32 30 26 24 Q24 16 32 14Z M24 18 Q18 24 24 30 M40 18 Q46 24 40 30', 'none', 'stroke="#c0344f" stroke-width="2"')}`,
    kikker: `${C(20, 18, 9, '#2ecc71')}${C(44, 18, 9, '#2ecc71')}${E(32, 38, 26, 18, '#2ecc71')}${C(20, 18, 5, '#fff')}${C(44, 18, 5, '#fff')}${eye(20, 18, 2.6)}${eye(44, 18, 2.6)}${P('M18 40 Q32 52 46 40', 'none', 'stroke-width="2.6"')}${cheeks(32, 34, 16)}`,
    leeuw: `${C(32, 32, 26, '#e67e22')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return C((32 + 24 * Math.cos(a)).toFixed(1), (32 + 24 * Math.sin(a)).toFixed(1), 6, '#e67e22', N); }).join('')}${C(32, 34, 17, '#ffc857')}${eye(26, 31)}${eye(38, 31)}${E(32, 38, 6, 5, '#fff3d6', 'stroke-width="2"')}${P('M30 36 L34 36 L32 38.5Z', O, N)}${P('M29 42 Q32 45 35 42')}`,
    olifant: `${P('M14 18 C 2 18 2 44 16 44 C 20 38 20 26 14 18Z', '#a4b0be')}${P('M50 18 C 62 18 62 44 48 44 C 44 38 44 26 50 18Z', '#a4b0be')}${C(32, 30, 18, '#b8c2cc')}${P('M28 40 C 26 50 28 58 36 60 C 40 60 40 56 36 56 C 32 54 34 48 36 42Z', '#b8c2cc')}${eye(25, 28)}${eye(39, 28)}${cheeks(32, 34, 12)}`,
    schaap: `${[[18, 26], [32, 20], [46, 26], [14, 40], [50, 40], [24, 48], [40, 48], [32, 34]].map(([x, y]) => C(x, y, 11, '#fff')).join('')}${E(32, 36, 10, 12, '#4a4560')}${eye(28, 34, 1.8)}${eye(36, 34, 1.8)}${P('M29 41 Q32 43 35 41', 'none', 'stroke="#fff" stroke-width="1.8"')}${P('M22 54 V60 M42 54 V60', 'none', 'stroke-width="3.4"')}`,
    varken: `${P('M14 22 L12 8 L26 16Z', '#ff9ec4')}${P('M50 22 L52 8 L38 16Z', '#ff9ec4')}${C(32, 34, 21, '#ffb3d1')}${E(32, 40, 9, 6.5, '#ff9ec4')}${E(29, 40, 1.8, 2.6, O, N)}${E(35, 40, 1.8, 2.6, O, N)}${eye(25, 29)}${eye(39, 29)}${cheeks(32, 34, 13)}`,
    paard: `${P('M22 58 C 18 44 18 30 22 18 L20 6 L28 12 Q34 8 40 12 C 50 18 52 32 50 40 C 49 46 44 48 40 46 L38 58Z', '#c98b4e')}${P('M22 18 C 16 26 16 40 20 50 L24 40 L22 30Z', '#5a3a22')}${E(44, 42, 7, 5, '#e0b07a')}${C(46, 41, 1.4, O, N)}${eye(36, 24)}`,
    brood: `${P('M8 30 C 8 16 24 12 32 12 C 40 12 56 16 56 30 C 56 36 52 36 52 40 V54 H12 V40 C 12 36 8 36 8 30Z', '#e8a55c')}${P('M20 20 L26 28 M30 18 L36 26 M40 20 L46 28', 'none', 'stroke="#b8732e" stroke-width="2.4"')}${hl('M14 26 Q18 18 26 16 Q20 22 18 28Z')}`,
    kaas: `${P('M6 46 L50 18 L58 26 V50 H6Z', '#ffd32a')}${P('M6 46 L50 18 L58 26 L14 50Z', '#ffe680', 'stroke-width="2"')}${C(26, 48, 3, '#e1b400', N)}${C(44, 42, 4, '#e1b400', N)}${C(52, 34, 2.4, '#e1b400', N)}${C(34, 36, 2.4, '#e1b400', N)}`,
    melk: `${P('M18 22 L22 10 H42 L46 22Z', '#4c9aff')}${R(18, 22, 28, 36, 3, '#fff')}${P('M18 30 Q26 34 32 30 Q38 26 46 30', 'none', 'stroke="#4c9aff" stroke-width="2.4"')}${C(32, 44, 6, '#bfe6ff', 'stroke-width="2"')}${T(32, 47, 'M', 8, '#2f7be0')}`,
    ster: `${star(32, 32, 26, '#ffd32a')}${face(32, 32, 5)}`,
    regenboog: `${['#ff5a5f', '#ffb020', '#ffd32a', '#2ecc71', '#4c9aff', '#a259ff'].map((c, i) => P(`M${8 + i * 3.4} 46 A${24 - i * 3.4} ${24 - i * 3.4} 0 0 1 ${56 - i * 3.4} 46`, 'none', `stroke="${c}" stroke-width="3.6"`)).join('')}${C(10, 48, 7, '#fff')}${C(18, 50, 6, '#fff')}${C(54, 48, 7, '#fff')}${C(46, 50, 6, '#fff')}`,
    trein: `${R(26, 18, 30, 30, 4, '#ff5a5f')}${R(32, 22, 18, 12, 3, '#bfe6ff')}${R(6, 30, 24, 18, 4, '#4c9aff')}${R(10, 16, 8, 14, 2, '#4a4560')}${P('M8 12 Q14 4 22 8', 'none', 'stroke="#b8b8c8" stroke-width="3"')}${C(14, 50, 6, '#4a4560')}${C(32, 50, 6, '#4a4560')}${C(48, 50, 6, '#4a4560')}${P('M2 58 H62', 'none', 'stroke-width="3"')}`,
    vliegtuig: `${P('M6 34 Q6 28 14 28 H50 Q60 28 60 32 Q60 36 50 38 H14 Q6 38 6 34Z', '#fff')}${P('M26 32 L18 50 H26 L38 34Z', '#4c9aff')}${P('M26 32 L20 16 H27 L36 30Z', '#4c9aff')}${P('M12 28 L8 18 H14 L20 28Z', '#ff5a5f')}${[44, 38, 32].map(x => C(x, 32, 2, '#bfe6ff', 'stroke-width="1.6"')).join('')}`,
    boot: `${P('M6 40 H58 L50 54 H14Z', '#ff6b6b')}${P('M32 8 V40', 'none', 'stroke-width="3"')}${P('M34 10 L54 36 H34Z', '#fff')}${P('M30 14 L14 36 H30Z', '#ffd32a')}${P('M2 58 Q10 54 18 58 Q26 62 34 58 Q42 54 50 58 Q56 61 62 58', 'none', 'stroke="#4c9aff" stroke-width="3"')}`,
    sleutel: `${C(18, 32, 12, '#ffd32a')}${C(18, 32, 5, '#fff8d6')}${P('M30 28 H58 V36 H52 V42 H46 V36 H40 V42 H34 V36 H30Z', '#ffd32a')}${hl('M10 28 Q12 22 18 21 Q14 25 13 30Z')}`,
    ballon: `${P('M32 44 Q28 52 34 56 Q38 60 32 62', 'none', 'stroke-width="2"')}${E(32, 24, 17, 20, '#ff5a5f')}${P('M29 44 L35 44 L32 48Z', '#ff5a5f', 'stroke-width="2"')}${hl('M22 18 Q24 10 31 8 Q26 14 25 22Z')}`,
    vlinder: `${E(20, 22, 13, 12, '#a259ff')}${E(44, 22, 13, 12, '#a259ff')}${E(22, 44, 10, 9, '#ff9ec4')}${E(42, 44, 10, 9, '#ff9ec4')}${C(20, 22, 4, '#ffd32a', N)}${C(44, 22, 4, '#ffd32a', N)}${E(32, 34, 4, 18, '#4a4560')}${P('M30 16 Q24 6 20 6 M34 16 Q40 6 44 6', 'none', 'stroke-width="2"')}`,
    slak: `${P('M4 50 Q4 44 12 44 H44 Q54 44 56 36 L60 30', '#ffe0a3')}${P('M58 30 L56 20 M60 30 L62 20', 'none', 'stroke-width="2"')}${C(56, 19, 2, O, N)}${C(62, 19, 2, O, N)}${C(28, 34, 16, '#c98b4e')}${P('M28 34 m-3 0 a3 3 0 1 1 6 0 a7 7 0 1 1 -14 0 a11 11 0 1 1 22 0', 'none', 'stroke="#8d5a3b" stroke-width="2.4"')}${P('M4 50 H50', 'none', 'stroke-width="2.6"')}`,
    schildpad: `${P('M22 46 L18 56 M44 46 L48 56', 'none', 'stroke="#7bd389" stroke-width="6"')}${C(54, 38, 8, '#7bd389')}${eye(56, 36, 1.8)}${P('M8 46 C 8 26 20 18 32 18 C 44 18 50 28 50 46Z', '#2ecc71')}${P('M20 28 L28 24 L36 24 L42 30 L38 38 L24 38Z', '#46b06d', 'stroke-width="2"')}${P('M8 46 H50', 'none', 'stroke-width="2.6"')}`,
    kroon: `${P('M8 46 L6 18 L20 30 L32 12 L44 30 L58 18 L56 46Z', '#ffd32a')}${R(8, 44, 48, 10, 3, '#f0b400')}${C(32, 49, 3, '#ff5a5f', 'stroke-width="1.6"')}${C(20, 49, 2.4, '#4c9aff', 'stroke-width="1.6"')}${C(44, 49, 2.4, '#2ecc71', 'stroke-width="1.6"')}${C(6, 16, 3, '#ffd32a')}${C(32, 10, 3, '#ffd32a')}${C(58, 16, 3, '#ffd32a')}`,
    spin: `${P('M20 30 L6 20 L2 28 M20 36 L4 36 L2 44 M22 42 L8 50 L6 58 M44 30 L58 20 L62 28 M44 36 L60 36 L62 44 M42 42 L56 50 L58 58 M24 26 L14 12 L8 14 M40 26 L50 12 L56 14', 'none', 'stroke-width="2.6"')}${E(32, 40, 14, 12, '#4a4560')}${C(32, 24, 9, '#4a4560')}${C(28, 23, 3, '#fff', N)}${C(36, 23, 3, '#fff', N)}${C(28.5, 23.5, 1.4, O, N)}${C(36.5, 23.5, 1.4, O, N)}`,
    peer: `${P('M32 14 C 38 14 40 22 40 28 C 48 32 52 40 50 48 C 48 56 40 60 32 60 C 24 60 16 56 14 48 C 12 40 16 32 24 28 C 24 22 26 14 32 14Z', '#c8e64c')}${P('M32 14 Q32 8 36 4')}${P('M34 10 Q42 4 46 10 Q40 14 34 10Z', '#2ecc71')}${hl('M20 40 Q22 32 28 30 Q24 36 23 44Z')}`,
    wortel: `${P('M14 20 L50 30 Q54 34 50 38 L18 54 Q12 56 12 50Z', '#ff8c2b')}${P('M50 30 Q56 18 62 16 M50 32 Q60 30 62 26 M48 30 Q48 18 52 12', 'none', 'stroke="#27b862" stroke-width="4"')}${P('M24 30 L28 32 M22 40 L27 41 M32 38 L36 40', 'none', 'stroke="#d96a12" stroke-width="2"')}`,
    citroen: `${P('M6 32 Q8 24 16 18 Q26 10 38 12 Q50 14 56 26 Q60 30 58 34 Q54 46 42 52 Q30 56 18 50 Q8 44 6 32Z', '#ffe94d')}${P('M56 26 L62 24', 'none', 'stroke-width="2.6"')}${hl('M16 26 Q22 18 30 16 Q22 22 19 30Z')}`,
    beer: `${C(14, 16, 8, '#a0663a')}${C(50, 16, 8, '#a0663a')}${C(14, 16, 4, '#e0b07a', N)}${C(50, 16, 4, '#e0b07a', N)}${C(32, 34, 22, '#a0663a')}${E(32, 42, 10, 8, '#e0b07a')}${E(32, 38, 4, 3, O, N)}${P('M29 44 Q32 47 35 44')}${eye(24, 30)}${eye(40, 30)}`,
    vos: `${P('M10 10 L22 26 L14 30Z M54 10 L42 26 L50 30Z', '#ff8c2b')}${P('M8 24 Q32 8 56 24 Q54 42 32 58 Q10 42 8 24Z', '#ff8c2b')}${P('M12 32 Q22 34 32 58 Q20 48 12 32Z M52 32 Q42 34 32 58 Q44 48 52 32Z', '#fff', 'stroke-width="2"')}${C(32, 54, 3, O, N)}${eye(24, 30)}${eye(40, 30)}`,
    konijn: `${E(22, 16, 6, 15, '#f1f1f6')}${E(42, 16, 6, 15, '#f1f1f6')}${E(22, 16, 2.8, 10, '#ffb3c6', N)}${E(42, 16, 2.8, 10, '#ffb3c6', N)}${C(32, 40, 19, '#f1f1f6')}${eye(25, 37)}${eye(39, 37)}${P('M30 43 L34 43 L32 45.5Z', '#ff7b9c', 'stroke-width="1.6"')}${P('M32 46 V49 M29 50 Q32 52 35 50', 'none', 'stroke-width="1.8"')}${cheeks(32, 45, 12)}`,
    vogel: `${P('M42 40 L58 46 L46 50Z', '#2f7be0')}${C(30, 34, 20, '#4c9aff')}${P('M16 36 Q26 30 34 40 Q24 48 16 36Z', '#2f7be0')}${P('M10 28 L2 31 L10 34Z', '#ffb020')}${eye(18, 26)}${E(32, 44, 10, 6, '#bfe6ff', N)}${P('M26 54 V60 M34 54 V60', 'none', 'stroke="#ffb020" stroke-width="2.6"')}`,
    tulp: `${P('M32 34 V60', 'none', 'stroke="#27b862" stroke-width="3.4"')}${P('M32 52 Q18 44 16 34 Q28 38 32 48Z M32 54 Q44 46 48 38 Q38 40 32 50Z', '#2ecc71')}${P('M18 12 L24 20 L32 8 L40 20 L46 12 Q50 32 32 36 Q14 32 18 12Z', '#ff4757')}`,
    slang: `${P('M10 54 Q30 60 34 48 Q38 36 24 32 Q10 28 16 18 Q22 8 40 10', 'none', 'stroke="#2ecc71" stroke-width="9"')}${P('M10 54 Q30 60 34 48 Q38 36 24 32 Q10 28 16 18 Q22 8 40 10', 'none', 'stroke="#27b862" stroke-width="2" stroke-dasharray="3 6"')}${E(46, 12, 9, 7, '#2ecc71')}${eye(46, 10, 1.8)}${P('M55 14 L61 14 M58 14 L62 11 M58 14 L62 17', 'none', 'stroke="#ff4757" stroke-width="1.8"')}`,
    uil: `${P('M14 18 L18 6 L26 14Z M50 18 L46 6 L38 14Z', '#7a5cff')}${P('M12 30 C 12 14 20 10 32 10 C 44 10 52 14 52 30 V44 C 52 54 44 60 32 60 C 20 60 12 54 12 44Z', '#7a5cff')}${E(32, 46, 12, 11, '#d8ccff', N)}${C(24, 28, 8, '#fff')}${C(40, 28, 8, '#fff')}${eye(24, 28, 3)}${eye(40, 28, 3)}${P('M29 35 L35 35 L32 40Z', '#ffb020', 'stroke-width="1.8"')}`,
    druif: `${P('M32 14 Q32 8 36 4')}${P('M34 10 Q44 4 48 12 Q40 16 34 10Z', '#2ecc71')}${[[24, 20], [40, 20], [32, 22], [20, 32], [32, 32], [44, 32], [26, 43], [38, 43], [32, 53]].map(([x, y]) => C(x, y, 7, '#8e44ad')).join('')}${C(22, 30, 2, '#fff', 'opacity=".6" stroke="none"')}`,
    sok: `${P('M20 6 H42 V36 L52 44 Q58 52 50 58 Q46 60 40 56 L24 44 Q18 40 20 32Z', '#4c9aff')}${R(20, 6, 22, 8, 2, '#fff')}${P('M20 20 H42 M20 28 H42', 'none', 'stroke="#ff5a5f" stroke-width="4"')}${P('M44 50 Q48 46 54 50', 'none', 'stroke-width="2"')}`,
    cadeau: `${R(8, 26, 48, 32, 4, '#ff5a5f')}${R(4, 18, 56, 12, 3, '#ff7b7b')}${R(27, 18, 10, 40, 1, '#ffd32a')}${P('M32 18 C 20 6 12 10 16 16 C 18 20 28 18 32 18 C 36 18 46 20 48 16 C 52 10 44 6 32 18Z', '#ffd32a')}`,
    bel: `${P('M32 6 V10', 'none', 'stroke-width="3"')}${P('M14 46 C 16 40 16 34 16 28 C 16 18 24 10 32 10 C 40 10 48 18 48 28 C 48 34 48 40 50 46Z', '#ffd32a')}${R(10, 44, 44, 8, 4, '#f0b400')}${C(32, 56, 5, '#f0b400')}${hl('M22 22 Q26 14 32 13 Q27 18 25 28Z')}`,
    stoel: `${R(16, 6, 30, 26, 4, '#c98b4e')}${R(21, 11, 20, 4, 2, '#e0b07a', N)}${R(12, 32, 40, 8, 3, '#a0663a')}${P('M16 40 V60 M48 40 V60 M18 50 H46', 'none', 'stroke="#8d5a3b" stroke-width="4"')}`,
    bed: `${R(4, 16, 8, 42, 3, '#a0663a')}${R(52, 28, 8, 30, 3, '#a0663a')}${R(8, 36, 48, 12, 3, '#fff')}${R(10, 26, 14, 10, 4, '#bfe6ff')}${P('M24 36 Q24 28 32 28 H54 V48 H24Z', '#a259ff')}${P('M4 50 H60', 'none', 'stroke-width="2.6"')}`,
    lieveheersbeestje: `${C(32, 14, 9, '#4a4560')}${P('M24 10 L18 4 M40 10 L46 4', 'none', 'stroke-width="2"')}${C(32, 38, 22, '#ff4757')}${P('M32 18 V60', 'none', 'stroke-width="2.6"')}${[[22, 30], [42, 30], [20, 44], [44, 44], [28, 52], [36, 52]].map(([x, y]) => C(x, y, 4, O, N)).join('')}${C(29, 13, 2, '#fff', N)}${C(35, 13, 2, '#fff', N)}`
  };
  const picCache = {};
  window.Pic = w => picCache[w] || (picCache[w] = PIC[w] ? S(PIC[w]) : S(`${R(8, 8, 48, 48, 10, '#efecfb')}${T(32, 40, String(w || '?').slice(0, 2), 20, O)}`));
  Pic.has = w => !!PIC[w];

  /* ================= iconen voor knoppen, prijzen en meldingen ================= */
  const ICO = {
    cadeau: PIC.cadeau,
    herhaal: `${P('M12 30 A20 20 0 0 1 48 18', 'none', 'stroke="#6c5ce7" stroke-width="6"')}${P('M42 10 L52 18 L40 22Z', '#6c5ce7', 'stroke="#6c5ce7"')}${P('M52 34 A20 20 0 0 1 16 46', 'none', 'stroke="#a29bfe" stroke-width="6"')}${P('M22 54 L12 46 L24 42Z', '#a29bfe', 'stroke="#a29bfe"')}`,
    toets: `${R(12, 10, 40, 50, 5, '#fff')}${R(22, 4, 20, 10, 3, '#00a3a3')}${P('M20 26 L24 30 L30 22 M20 40 L24 44 L30 36', 'none', 'stroke="#2ecc71" stroke-width="3"')}${P('M34 27 H44 M34 41 H44', 'none', 'stroke-width="2.6"')}`,
    boek: `${P('M32 16 C 22 10 10 10 4 13 V52 C 12 49 22 49 32 55Z', '#4c9aff')}${P('M32 16 C 42 10 54 10 60 13 V52 C 52 49 42 49 32 55Z', '#7db6ff')}${P('M10 22 H26 M10 30 H26 M10 38 H22 M38 22 H54 M38 30 H54 M38 38 H50', 'none', 'stroke="#fff" stroke-width="2.6"')}`,
    doel: `${C(30, 34, 24, '#ff5a5f')}${C(30, 34, 16, '#fff')}${C(30, 34, 8, '#ff5a5f')}${P('M30 34 L56 8', 'none', 'stroke-width="3"')}${P('M50 6 L58 6 L58 14 Z', '#ffd32a', 'stroke-width="2"')}`,
    diploma: `${P('M32 8 L60 20 L32 32 L4 20Z', '#1e3a8a')}${P('M16 26 V40 Q32 50 48 40 V26 L32 32Z', '#2c4fb8')}${P('M56 22 V40', 'none', 'stroke-width="2.6"')}${C(56, 42, 3.4, '#ffd32a')}`,
    potlood: `<g transform="rotate(40 32 32)">${R(24, 2, 16, 10, 3, '#ff9ec4')}${R(24, 12, 16, 34, 0, '#a259ff')}${P('M24 46 L40 46 L32 62Z', '#ffd8a8')}${P('M29 56 L35 56 L32 62Z', O, N)}</g>`,
    cijfers: `${R(6, 30, 24, 24, 6, '#ff7a59')}${T(18, 49, '1', 18)}${R(34, 30, 24, 24, 6, '#4c9aff')}${T(46, 49, '2', 18)}${R(20, 6, 24, 24, 6, '#2ecc71')}${T(32, 25, '3', 18)}`,
    vuur: `${P('M32 4 C 36 18 52 24 52 40 C 52 52 42 60 32 60 C 22 60 12 52 12 40 C 12 30 18 24 22 18 C 24 26 28 28 30 28 C 28 18 30 10 32 4Z', '#ff7a29')}${P('M32 30 C 36 38 42 42 42 48 C 42 54 38 58 32 58 C 26 58 22 54 22 48 C 22 42 28 38 32 30Z', '#ffd32a', N)}`,
    medaille: `${P('M20 4 L30 26 L24 30 L12 6Z', '#ff5a5f')}${P('M44 4 L34 26 L40 30 L52 6Z', '#4c9aff')}${C(32, 42, 18, '#ffd32a')}${C(32, 42, 12, 'none', 'stroke="#f0b400" stroke-width="3"')}${star(32, 42, 7, '#fff', N)}`,
    goud: `${P('M20 4 L30 26 L24 30 L12 6Z', '#ff5a5f')}${P('M44 4 L34 26 L40 30 L52 6Z', '#ff5a5f')}${C(32, 42, 18, '#ffd32a')}${T(32, 50, '1', 22, '#c78a00')}`,
    rozet: `${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return C((32 + 16 * Math.cos(a)).toFixed(1), (26 + 16 * Math.sin(a)).toFixed(1), 8, '#a259ff', N); }).join('')}${C(32, 26, 16, '#c08bff')}${P('M24 38 L18 60 L26 54 L30 62 L32 40 M40 38 L46 60 L38 54 L34 62', '#a259ff')}${star(32, 26, 8, '#ffd32a', 'stroke-width="1.8"')}`,
    trofee: `${P('M18 8 H46 V26 C 46 38 40 44 32 44 C 24 44 18 38 18 26Z', '#ffd32a')}${P('M18 14 H8 C 8 26 14 30 20 30 M46 14 H56 C 56 26 50 30 44 30', 'none', 'stroke-width="3"')}${R(28, 44, 8, 8, 0, '#e1a100')}${R(18, 52, 28, 8, 3, '#8d6e63')}${star(32, 24, 7, '#fff', N)}`,
    ster: `${star(32, 32, 26, '#ffd32a')}${hl('M24 22 L30 12 L32 22Z')}`,
    sterren: `${star(24, 36, 20, '#ffd32a')}${star(48, 16, 12, '#ffe680', 'stroke-width="2"')}${star(52, 46, 8, '#ffe680', 'stroke-width="2"')}`,
    raket: `${P('M32 4 C 44 12 46 30 42 44 H22 C 18 30 20 12 32 4Z', '#fff')}${C(32, 24, 6, '#4c9aff')}${P('M22 34 L12 46 L22 46Z M42 34 L52 46 L42 46Z', '#ff5a5f')}${P('M26 46 Q32 64 38 46Z', '#ffb020')}`,
    regenboog: PIC.regenboog,
    gamepad: `${P('M16 20 H48 C 58 20 62 32 62 42 C 62 52 54 54 50 48 L44 40 H20 L14 48 C 10 54 2 52 2 42 C 2 32 6 20 16 20Z', '#e84393')}${R(13, 28, 12, 4, 2, '#fff', N)}${R(17, 24, 4, 12, 2, '#fff', N)}${C(44, 27, 3.5, '#ffe066')}${C(51, 33, 3.5, '#7df9ff')}`,
    joystick: `${R(8, 40, 48, 18, 6, '#6c5ce7')}${P('M32 40 V18', 'none', 'stroke-width="5"')}${C(32, 14, 9, '#ff5a5f')}${C(18, 49, 4, '#ffd32a')}${C(46, 49, 4, '#2ecc71')}`,
    tas: `${P('M12 22 H52 L48 58 H16Z', '#ff9ec4')}${P('M22 26 V18 Q22 8 32 8 Q42 8 42 18 V26', 'none', 'stroke-width="3"')}${star(32, 40, 8, '#fff', N)}`,
    kalender: `${R(8, 12, 48, 46, 6, '#fff')}${R(8, 12, 48, 14, 6, '#ff5a5f')}${P('M20 6 V16 M44 6 V16', 'none', 'stroke-width="3.4"')}${T(32, 50, '7', 20, O)}`,
    geldzak: `${P('M24 16 L20 6 H44 L40 16Z', '#c98b4e')}${P('M24 16 C 8 28 8 58 32 58 C 56 58 56 28 40 16Z', '#e0a868')}${C(32, 40, 10, '#ffd32a')}${T(32, 45, 'S', 13, '#c78a00')}`,
    boeken: `${R(10, 40, 44, 12, 3, '#ff5a5f')}${R(14, 28, 40, 12, 3, '#4c9aff')}${R(8, 16, 42, 12, 3, '#2ecc71')}${P('M14 22 H42 M20 34 H48 M16 46 H46', 'none', 'stroke="#fff" stroke-width="2"')}`,
    check: `${C(32, 32, 26, '#2ecc71')}${P('M20 33 L28 41 L44 24', 'none', 'stroke="#fff" stroke-width="6"')}`,
    diamant: `${P('M16 10 H48 L60 24 L32 58 L4 24Z', '#7df9ff')}${P('M4 24 H60 M16 10 L24 24 L32 58 L40 24 L48 10 M24 24 L32 10 L40 24', 'none', 'stroke-width="2"')}${hl('M18 14 H26 L20 22Z')}`,
    bord: `${R(6, 8, 52, 36, 5, '#8a5a32')}${R(10, 12, 44, 28, 3, '#2e8b57')}${P('M16 22 H24 M20 18 V26 M30 22 H38 M44 18 L40 26', 'none', 'stroke="#fff" stroke-width="2.6"')}${P('M16 32 H34', 'none', 'stroke="#fff" stroke-width="2" opacity=".6"')}${P('M20 44 L14 58 M44 44 L50 58', 'none', 'stroke-width="4"')}${R(40, 40, 10, 4, 1.5, '#fff')}${hl('M12 14 H30 V16 H12Z')}`,
    pauze: `${C(32, 32, 26, '#4c9aff')}${R(22, 19, 7, 26, 3, '#fff')}${R(35, 19, 7, 26, 3, '#fff')}${hl('M14 22 C 18 14 26 10 32 10 C 24 14 20 18 17 26Z')}`,
    bericht: `${P('M8 12 H56 C 59 12 60 13 60 16 V40 C 60 43 59 44 56 44 H26 L14 56 V44 H8 C 5 44 4 43 4 40 V16 C 4 13 5 12 8 12Z', '#ffcc33')}${P('M14 24 H50 M14 33 H40', 'none', 'stroke-width="3.4"')}${hl('M8 16 H30 V19 H8Z')}`,
    microfoon: `${R(22, 4, 20, 34, 10, '#ff5a5f')}${P('M22 20 H30 M22 27 H30', 'none', 'stroke="#fff" stroke-width="2.4" opacity=".8"')}${P('M14 28 C 14 40 22 46 32 46 C 42 46 50 40 50 28', 'none', 'stroke-width="4"')}${P('M32 46 V56 M22 58 H42', 'none', 'stroke-width="4"')}${hl('M26 10 C 27 7 30 6 31 7 V16 C 28 15 26 13 26 10Z')}`,
    /* avontuur: kompas, sterscherf en de Mopperwolk */
    kompas: `${C(32, 35, 24, '#ffb020')}${C(32, 35, 17, '#fff')}${P('M32 21 L37 35 L32 49 L27 35Z', '#ff5a5f')}${P('M27 35 L37 35 L32 49Z', '#4c9aff')}${C(32, 35, 3, '#2d2550')}${R(27, 5, 10, 8, 3, '#ffb020')}${hl('M14 28 C 16 20 22 15 28 14 C 22 18 18 23 17 30Z')}`,
    scherf: `${P('M10 40 L22 9 L35 23 L56 19 L45 40 L51 57 L28 49Z', '#ffd23f')}${hl('M21 17 L29 26 L23 29Z')}${face(32, 35, 4)}${star(55, 8, 5, '#fff')}`,
    mopperwolk: `${P('M32 47 L24 57 H31 L27 63 L39 51 H32 L35 47Z', '#ffd23f', 'stroke-width="2.2"')}${P('M14 46 C 4 46 4 31 14 31 C 13 18 30 13 34 24 C 39 13 57 16 54 31 C 63 32 62 46 52 46Z', '#8e8aa8')}${eye(25, 35)}${eye(41, 35)}${P('M19 28 L28 32 M45 28 L36 32', 'none', 'stroke-width="2.6"')}${P('M27 42 Q33 38 39 42', 'none', 'stroke-width="2.4"')}${hl('M16 33 C 16 27 22 23 26 25 C 22 27 19 30 18 34Z')}`,
    huiswerk: `${R(12, 8, 34, 48, 5, '#4c9aff')}${R(12, 8, 8, 48, 3, '#2f6fd6')}${P('M26 20 H40 M26 27 H40', 'none', 'stroke="#fff" stroke-width="2.4" opacity=".8"')}${face(33, 38, 4.5)}${hl('M22 11 H43 V14 H22Z')}${P('M46 22 L56 12 L60 16 L50 26 L44 28Z', '#ffd23f')}${P('M56 12 L60 16', 'none', 'stroke="#ff8fc7" stroke-width="5"')}${P('M44 28 L46 22', 'none')}`,
    luidspreker: `${P('M8 24 H18 L32 12 V52 L18 40 H8Z', '#4c9aff')}${P('M40 22 C 46 28 46 36 40 42 M46 16 C 56 26 56 38 46 48', 'none', 'stroke-width="4"')}`,
    /* wijzend handje (voor het introductiefilmpje): wijsvinger omhoog, de top zit linksboven (ongeveer 22,6) */
    hand: `${P('M18 30 V10 C 18 4 26 4 26 10 V26 C 26 22 34 22 34 27 C 34 23 42 23 42 28 C 42 25 50 25 50 30 V42 C 50 54 42 60 32 60 H30 C 22 60 18 54 14 48 L8 38 C 5 33 11 29 15 33 L18 37Z', '#ffd8b0')}${P('M34 27 V34 M42 28 V35', 'none', 'stroke-width="2"')}${hl('M20 12 C 20 8 23 7 24 10 V20 C 22 18 21 16 20 12Z')}${P('M30 60 V54 H46 V58', 'none', 'stroke-width="2"')}`,
    vink: `${P('M12 34 L26 48 L52 18', 'none', 'stroke="#fff" stroke-width="8"')}`,
    menu: `${R(10, 14, 44, 8, 4, '#7a5cff')}${R(10, 28, 44, 8, 4, '#7a5cff')}${R(10, 42, 44, 8, 4, '#7a5cff')}`,
    slot: `${P('M20 30 V22 Q20 10 32 10 Q44 10 44 22 V30', 'none', 'stroke="#9aa4b8" stroke-width="7"')}${R(12, 28, 40, 30, 8, '#ffc93c')}${C(32, 41, 5, O)}${P('M32 44 V51', 'none', 'stroke-width="4"')}${hl('M17 33 H24')}`,
    inklap: `${P('M14 40 L32 22 L50 40', 'none', 'stroke="#7a5cff" stroke-width="8"')}`,
    /* dagdelen */
    ochtend: `${P('M8 48 H56', 'none', 'stroke-width="3"')}${P('M14 48 A18 18 0 0 1 50 48Z', '#ffd32a')}${P('M32 14 V22 M12 26 L18 31 M52 26 L46 31', 'none', 'stroke="#ffb020" stroke-width="4"')}${eye(26, 40)}${eye(38, 40)}`,
    middag: `${C(26, 26, 16, '#ffd32a')}${P('M26 2 V6 M4 26 H8 M10 10 L13 13 M42 10 L39 13', 'none', 'stroke="#ffb020" stroke-width="3.4"')}${P('M22 54 Q14 54 14 46 Q14 38 22 38 Q24 30 34 30 Q44 30 46 38 Q56 38 56 46 Q56 54 48 54Z', '#fff')}`,
    avond: `${P('M38 8 C 22 10 12 22 14 36 C 16 52 32 60 46 54 C 34 50 26 40 28 28 C 30 18 34 12 38 8Z', '#ffe066')}${star(50, 18, 5, '#ffd32a', 'stroke-width="1.6"')}${star(52, 38, 3.4, '#ffd32a', 'stroke-width="1.4"')}`,
    nacht: `${P('M40 10 C 24 12 14 24 16 38 C 18 52 34 60 48 54 C 36 50 28 40 30 28 C 32 20 36 14 40 10Z', '#ffe066')}${P('M22 34 Q24 36 26 34', 'none', 'stroke-width="2"')}${T(48, 22, 'z', 12, O)}${T(56, 12, 'z', 9, O)}`,
    /* seizoenen */
    sint: `${P('M18 58 L20 22 C 22 10 28 4 32 4 C 36 4 42 10 44 22 L46 58Z', '#d63031')}${P('M18 58 H46', 'none', 'stroke-width="2.6"')}${P('M32 4 V58', 'none', 'stroke="#ffd32a" stroke-width="5"')}${P('M20 30 H44', 'none', 'stroke="#ffd32a" stroke-width="5"')}${P('M28 40 H36 M32 36 V48', 'none', 'stroke="#ffd32a" stroke-width="3"')}`,
    kerst: `${P('M32 4 L48 26 H40 L54 44 H38 V54 H26 V44 H10 L24 26 H16Z', '#2ecc71')}${star(32, 6, 6, '#ffd32a', 'stroke-width="1.8"')}${C(24, 38, 3, '#ff5a5f', 'stroke-width="1.6"')}${C(40, 34, 3, '#4c9aff', 'stroke-width="1.6"')}${C(32, 24, 3, '#ffd32a', 'stroke-width="1.6"')}${R(26, 54, 12, 6, 1, '#8d5a3b')}`,
    schaats: `${P('M12 10 H34 V30 L52 34 Q58 36 58 42 V46 H12Z', '#4c9aff')}${P('M12 24 H34', 'none', 'stroke="#fff" stroke-width="3"')}${P('M6 54 H56 Q62 54 62 48', 'none', 'stroke="#b8c2cc" stroke-width="4"')}${P('M20 46 V54 M48 46 V54', 'none', 'stroke-width="3"')}`,
    tulp: PIC.tulp,
    zomer: PIC.zon,
    herfst: `${P('M32 4 C 48 14 56 30 48 46 C 42 56 30 58 24 54 C 12 46 12 22 32 4Z', '#e17055')}${P('M24 54 L14 62 M24 54 C 30 40 32 24 32 10 M28 40 L38 34 M30 28 L40 22 M27 46 L18 40', 'none', 'stroke-width="2.4"')}`,
    /* dansjes */
    zwaai: `${P('M20 58 C 10 50 8 40 12 32 L18 22 C 20 18 25 20 24 24 L20 32 L28 12 C 30 8 35 10 34 14 L30 28 L36 8 C 38 4 43 6 42 10 L38 28 L44 14 C 46 10 51 12 50 16 L44 36 C 48 32 54 34 52 38 C 46 48 40 58 30 60Z', '#ffc8a0')}${P('M52 6 Q58 10 58 16 M56 2 Q64 8 62 18', 'none', 'stroke="#a29bfe" stroke-width="2.6"')}`,
    spring: `${P('M32 6 L52 28 H40 V58 H24 V28 H12Z', '#2ecc71')}`,
    draai: `${P('M50 30 A18 18 0 1 1 40 14', 'none', 'stroke="#4c9aff" stroke-width="7"')}${P('M34 4 L48 12 L36 22Z', '#4c9aff')}`,
    wiebel: `${P('M4 32 Q14 14 24 32 T44 32 T64 32', 'none', 'stroke="#ff9ec4" stroke-width="7"')}`,
    robot: `${P('M32 4 V12', 'none', 'stroke-width="3"')}${C(32, 4, 3, '#ff5a5f')}${R(12, 12, 40, 30, 8, '#b8c2cc')}${C(24, 26, 5, '#7df9ff')}${C(40, 26, 5, '#7df9ff')}${R(24, 34, 16, 4, 2, O, N)}${R(18, 44, 28, 16, 4, '#a4b0be')}${R(6, 20, 6, 14, 3, '#a4b0be')}${R(52, 20, 6, 14, 3, '#a4b0be')}`,
    salto: `${C(32, 14, 8, '#ffc8a0')}${P('M32 22 V40 M32 26 L18 18 M32 26 L46 18 M32 40 L22 56 M32 40 L42 56', 'none', 'stroke="#a259ff" stroke-width="5"')}${P('M8 40 A26 26 0 0 0 56 40', 'none', 'stroke="#ffb020" stroke-width="3" stroke-dasharray="4 5"')}`,
    /* doorstroomtoets */
    lezen: PIC.boek, taal: '', rekenen: ''
  };
  ICO.taal = ICO.potlood; ICO.rekenen = ICO.cijfers;
  window.Ico = {};
  Object.entries(ICO).forEach(([k, v]) => { Ico[k] = S(v, 'ui'); });
  /* klein icoon in een tekst of melding */
  Ico.mini = k => (Ico[k] || '').replace('class="ico ui"', 'class="ico ui mini"');
})();

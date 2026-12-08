/* Slimzy – getekende illustraties (SVG): mascotte, poppetje, iconen, wereldkaart, scènes */
const Art = {};
let _artId = 0;
const uid = p => p + (++_artId);
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(v + (pct / 100) * 255), 0, 255);
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function blob(cx, cy, rx, ry, seed = 1, n = 11) {
  let r = seed * 7919; const rand = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  const p = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = .86 + rand() * .2; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  const f = v => v.toFixed(1);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

/* ---------- Olli de uil ---------- */
Art.owl = (mood = 'happy', size = 120) => {
  const look = { happy: [0, 0], think: [-3, -4], sad: [0, 3], cheer: [0, 0], wow: [0, 0] }[mood] || [0, 0];
  const eyes = mood === 'cheer'
    ? `<path d="M33 54 Q42 44 51 54" stroke="#2d3436" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M69 54 Q78 44 87 54" stroke="#2d3436" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<g class="owl-eyes"><circle cx="${42 + look[0]}" cy="${54 + look[1]}" r="${mood === 'wow' ? 10 : 8}" fill="#2d3436"/><circle cx="${78 + look[0]}" cy="${54 + look[1]}" r="${mood === 'wow' ? 10 : 8}" fill="#2d3436"/>
       <circle cx="${45 + look[0]}" cy="${51 + look[1]}" r="3" fill="#fff"/><circle cx="${81 + look[0]}" cy="${51 + look[1]}" r="3" fill="#fff"/></g>`;
  const brows = mood === 'sad' ? `<path d="M28 34 L52 40" stroke="#4a2f9c" stroke-width="5" stroke-linecap="round"/><path d="M92 34 L68 40" stroke="#4a2f9c" stroke-width="5" stroke-linecap="round"/>` : '';
  const wingL = mood === 'cheer' ? 'rotate(60 22 78)' : mood === 'think' ? 'rotate(20 22 78)' : '';
  const wingR = mood === 'cheer' ? 'rotate(-60 98 78)' : '';
  return `<svg class="owl owl-${mood}" data-owl="1" viewBox="0 -6 120 136" width="${size}" height="${size * 136 / 120}" aria-hidden="true">
    <ellipse cx="60" cy="124" rx="34" ry="6" fill="rgba(0,0,0,.15)"/>
    <g transform="${wingL}"><path d="M22 66 C 6 80 8 104 24 112 C 26 94 28 80 22 66Z" fill="#5a3fc0"/></g>
    <g transform="${wingR}"><path d="M98 66 C 114 80 112 104 96 112 C 94 94 92 80 98 66Z" fill="#5a3fc0"/></g>
    <path d="M30 32 L22 8 L46 22Z" fill="#5a3fc0"/><path d="M90 32 L98 8 L74 22Z" fill="#5a3fc0"/>
    <path d="M60 16 C 96 16 108 48 106 80 C 104 108 86 120 60 120 C 34 120 16 108 14 80 C 12 48 24 16 60 16Z" fill="#7c5ce6"/>
    <path d="M60 16 C 84 16 98 30 103 48 C 90 30 70 26 60 26Z" fill="#9b82f0"/>
    <ellipse cx="60" cy="92" rx="28" ry="24" fill="#d9ceff"/>
    <path d="M48 86 q4 4 8 0 M64 86 q4 4 8 0 M56 98 q4 4 8 0" stroke="#b6a5f2" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="42" cy="54" r="17" fill="#fff"/><circle cx="78" cy="54" r="17" fill="#fff"/>
    <circle cx="42" cy="54" r="17" fill="none" stroke="#ffb02e" stroke-width="4"/><circle cx="78" cy="54" r="17" fill="none" stroke="#ffb02e" stroke-width="4"/>
    ${eyes}${brows}
    <path class="owl-mouthin" d="M53 67 Q60 65 67 67 Q66 80 60 82 Q54 80 53 67Z" fill="#6e1f35"/><path class="owl-mouthin" d="M55.5 77 Q60 73 64.5 77 Q62 81 60 81.5 Q58 81 55.5 77Z" fill="#ff7b9c"/>
    <path class="owl-jaw" d="M54 68.5 Q60 70.5 66 68.5 Q63.5 74 60 ${mood === 'wow' || mood === 'cheer' ? 79 : 76.5} Q56.5 74 54 68.5Z" fill="#f59f00" stroke="#d98200" stroke-width="2" stroke-linejoin="round"/>
    <path class="owl-beak" d="M51.5 64.5 Q60 62 68.5 64.5 Q65 69.5 60 ${mood === 'wow' || mood === 'cheer' ? 75 : 72.5} Q55 69.5 51.5 64.5Z" fill="#ffb02e" stroke="#d98200" stroke-width="2" stroke-linejoin="round"/><path d="M55 65.6 Q58 64.6 61.5 64.8" stroke="#fff" stroke-width="1.6" opacity=".65" fill="none" stroke-linecap="round"/>
    <ellipse cx="48" cy="120" rx="7" ry="4" fill="#ffb02e"/><ellipse cx="72" cy="120" rx="7" ry="4" fill="#ffb02e"/>
    <path d="M28 20 L60 6 L92 20 L60 32Z" fill="#2d3436"/><rect x="46" y="20" width="28" height="9" rx="2" fill="#2d3436"/>
    <path d="M90 20 L92 36" stroke="#ffd32a" stroke-width="3"/><circle cx="92" cy="38" r="4" fill="#ffd32a"/>
  </svg>`;
};

/* ---------- Poppetje ---------- */
Art.SKIN = ['#ffe0c2', '#f6c99a', '#e0a96d', '#c68642', '#8d5524', '#5c3a1e'];
Art.HAIRC = ['#2b1a0f', '#6b3e1f', '#b5651d', '#e8c15a', '#d35400', '#1b1b1b', '#e66fa8', '#3d8bfd'];
Art.SHIRT = ['#ff6b6b', '#4c9aff', '#2ecc71', '#ffb020', '#a259ff', '#ff8fc7', '#1abc9c', '#34495e'];
Art.HAIR = [['kort', 'Kort'], ['stekels', 'Stekels'], ['lang', 'Lang'], ['krul', 'Krullen'], ['staart', 'Staart'], ['knot', 'Knotje'], ['kaal', 'Kaal']];
Art.defaultLook = () => ({ skin: Art.SKIN[1], hair: 'kort', hairColor: Art.HAIRC[1], shirt: Art.SHIRT[1], pattern: null, hat: null, glasses: null });

/* extra spullen uit de dagwinkel (js/winkel.js) tekenen zich hier in: Art.extra[soort][id](L, clipId) */
Art.extra = { hat: {}, glasses: {}, pattern: {} };
Art.extraPart = (cat, L, id) => { const f = Art.extra[cat] && Art.extra[cat][L[cat]]; return f ? f(L, id) : ''; };
/* hoeden die het hoofd bedekken: hoogte van de rand. Haar boven die rand verdwijnt onder de hoed,
   en onder de rand komt een zachte schaduw op het voorhoofd, zodat de hoed echt op het hoofd zit. */
Art.HAT_BRIM = { pet: 52, muts: 50, helm: 54, tovenaar: 44, ridder: 52, viking: 50, piraat: 42, chef: 50, cowboy: 42, zomer: 42, kerstmuts: 48, pietenbaret: 48, pompoen: 46 };
Art.hatBrim = id => id ? Art.HAT_BRIM[String(id).split('-')[0]] || null : null;
Art.kid = (L = {}, size = 120, mood = 'happy') => {
  L = { ...Art.defaultLook(), ...L };
  const s = L.skin, hc = L.hairColor, sh = L.pattern === 'goud' ? '#ffcc33' : L.shirt, id = uid('k');
  const fringe = `<path d="M27 64 C 22 32 48 24 62 26 C 84 26 98 40 93 64 C 88 52 80 46 70 46 C 62 54 48 54 38 50 C 34 54 30 58 27 64Z" fill="${hc}"/>`;
  let back = '', front = '';
  switch (L.hair) {
    case 'kort': front = fringe; break;
    case 'stekels': front = `<path d="M27 62 L28 38 L37 44 L40 24 L51 36 L58 18 L66 34 L76 22 L80 40 L90 32 L93 62 C 86 50 72 44 60 46 C 48 44 34 50 27 62Z" fill="${hc}"/>`; break;
    case 'lang': back = `<path d="M26 62 C 22 30 98 30 94 62 L 100 112 C 84 120 36 120 20 112Z" fill="${hc}"/>`; front = fringe; break;
    case 'krul': back = `<circle cx="60" cy="58" r="38" fill="${hc}"/>`; front = [[28, 56], [31, 42], [40, 31], [52, 25], [66, 25], [79, 30], [88, 41], [92, 55], [46, 40], [62, 37], [76, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${hc}"/>`).join(''); break;
    case 'staart': back = `<path d="M86 48 C 116 50 116 94 102 104 C 104 86 100 68 84 60Z" fill="${hc}"/><circle cx="90" cy="52" r="5" fill="#ff6b6b"/>`; front = fringe; break;
    case 'knot': back = `<circle cx="60" cy="24" r="14" fill="${hc}"/>`; front = fringe; break;
  }
  let pattern = '';
  if (L.pattern === 'streep') pattern = `<g clip-path="url(#${id})">${[106, 116, 126, 136].map(y => `<rect x="0" y="${y}" width="120" height="5" fill="rgba(255,255,255,.55)"/>`).join('')}</g>`;
  if (L.pattern === 'regenboog') pattern = `<g clip-path="url(#${id})">${['#ff6b6b', '#ffb020', '#ffe066', '#2ecc71', '#4c9aff', '#a259ff'].map((c, i) => `<rect x="0" y="${102 + i * 7}" width="120" height="7" fill="${c}"/>`).join('')}</g>`;
  if (L.pattern === 'ster') pattern = `<path d="M60 108 l4 9 10 1 -8 6 3 10 -9 -5 -9 5 3 -10 -8 -6 10 -1z" fill="#ffe066" stroke="#e1a100" stroke-width="1.5"/>`;
  if (L.pattern === 'voetbal') pattern = `<text x="60" y="130" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="Fredoka,sans-serif">10</text>`;
  if (!pattern && L.pattern) pattern = Art.extraPart('pattern', L, id);
  const cape = L.pattern === 'cape' ? `<path d="M30 106 L10 140 L110 140 L90 106Z" fill="#e74c3c"/>` : '';
  const emblem = L.pattern === 'cape' ? `<circle cx="60" cy="120" r="9" fill="#ffe066"/><path d="M56 115 L64 115 L58 121 L64 121 L55 128" stroke="#e74c3c" stroke-width="2.5" fill="none"/>` : '';
  const glasses = {
    rond: `<g fill="rgba(255,255,255,.25)" stroke="#2d3436" stroke-width="3"><circle cx="47" cy="66" r="9"/><circle cx="73" cy="66" r="9"/></g><path d="M56 66 h8" stroke="#2d3436" stroke-width="3"/>`,
    zon: `<rect x="36" y="59" width="21" height="14" rx="6" fill="#2d3436"/><rect x="63" y="59" width="21" height="14" rx="6" fill="#2d3436"/><path d="M57 64 h6" stroke="#2d3436" stroke-width="3"/><path d="M40 62 l6 0" stroke="#fff" stroke-width="2" opacity=".6"/>`,
    ster: `<g fill="#ff8fc7" stroke="#d63384" stroke-width="2"><path d="M47 55 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z"/><path d="M73 55 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z"/></g>`
  }[L.glasses] || Art.extraPart('glasses', L, id);
  const hats = {
    pet: `<path d="M26 54 C 26 24 94 24 94 54Z" fill="#ff6b6b"/><path d="M58 50 L110 54 C 108 61 70 61 58 58Z" fill="#c0392b"/><circle cx="60" cy="28" r="4" fill="#c0392b"/>`,
    muts: `<path d="M26 56 C 24 20 96 20 94 56Z" fill="#4c9aff"/><rect x="24" y="48" width="72" height="12" rx="6" fill="#2f7be0"/><circle cx="60" cy="20" r="9" fill="#fff"/>`,
    strik: `<g transform="translate(84 36) rotate(20)"><path d="M0 0 L-16 -10 L-16 10Z M0 0 L16 -10 L16 10Z" fill="#ff5fa2"/><circle r="5" fill="#d63384"/></g>`,
    feest: `<path d="M44 34 L60 -4 L76 34Z" fill="#ffb020"/><path d="M50 22 L70 22 M47 30 L73 30 M54 12 L66 12" stroke="#ff6b6b" stroke-width="4"/><circle cx="60" cy="-6" r="6" fill="#ff5fa2"/>`,
    helm: `<path d="M24 56 C 24 18 96 18 96 56Z" fill="#ffd32a"/><rect x="18" y="52" width="84" height="9" rx="4" fill="#f0b400"/><rect x="54" y="22" width="12" height="30" rx="4" fill="#f0b400"/>`,
    koptelefoon: `<path d="M24 64 C 22 18 98 18 96 64" stroke="#2d3436" stroke-width="7" fill="none"/><rect x="14" y="56" width="16" height="24" rx="7" fill="#a259ff"/><rect x="90" y="56" width="16" height="24" rx="7" fill="#a259ff"/>`,
    kroon: `<path d="M32 42 L34 14 L47 28 L60 8 L73 28 L86 14 L88 42Z" fill="#ffd32a" stroke="#e1a100" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="32" r="5" fill="#ff6b6b"/><circle cx="44" cy="35" r="3.5" fill="#4c9aff"/><circle cx="76" cy="35" r="3.5" fill="#2ecc71"/>`,
    tovenaar: `<path d="M22 46 L64 -12 L98 46Z" fill="#6c5ce7"/><ellipse cx="60" cy="46" rx="44" ry="9" fill="#5241d4"/><path d="M58 14 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z M74 30 l1.5 3.5 3.5 .5 -2.5 2 1 3.5 -3 -2 -3 2 1 -3.5 -2.5 -2 3.5 -.5z" fill="#ffe066"/>`
  }[L.hat] || Art.extraPart('hat', L, id);
  const brim = Art.hatBrim(L.hat);
  const mouth = mood === 'sad' ? `<path d="M51 84 Q60 77 69 84" fill="none" stroke="#2d3436" stroke-width="3" stroke-linecap="round"/>` : `<path d="M49 78 Q60 92 71 78Z" fill="#c0392b"/><path d="M53 83 Q60 88 67 83" fill="#ff8a8a"/>`;
  return `<svg class="kid" viewBox="0 -16 120 158" width="${size}" height="${size * 158 / 120}" aria-hidden="true">
    <defs><clipPath id="${id}"><path d="M24 142 C 24 112 38 100 60 100 C 82 100 96 112 96 142Z"/></clipPath>${brim ? `<clipPath id="${id}c"><rect x="-20" y="${brim - 3}" width="160" height="200"/></clipPath><clipPath id="${id}h"><circle cx="60" cy="64" r="32"/></clipPath>` : ''}</defs>
    ${cape}${brim ? `<g clip-path="url(#${id}c)">${back}</g>` : back}
    <rect x="52" y="88" width="16" height="16" rx="4" fill="${shade(s, -14)}"/>
    <path d="M24 142 C 24 112 38 100 60 100 C 82 100 96 112 96 142Z" fill="${sh}"/>${pattern}${emblem}
    <path d="M50 101 Q60 112 70 101" fill="none" stroke="${shade(sh, -22)}" stroke-width="3"/>
    <circle cx="28" cy="67" r="7" fill="${s}"/><circle cx="92" cy="67" r="7" fill="${s}"/>
    <circle cx="60" cy="64" r="32" fill="${s}"/>
    <ellipse cx="47" cy="66" rx="4.3" ry="5.4" fill="#2d3436"/><ellipse cx="73" cy="66" rx="4.3" ry="5.4" fill="#2d3436"/>
    <circle cx="48.5" cy="64" r="1.6" fill="#fff"/><circle cx="74.5" cy="64" r="1.6" fill="#fff"/>
    <path d="M41 57 Q47 54 53 57 M67 57 Q73 54 79 57" stroke="${shade(hc, -10)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="39" cy="77" r="5" fill="#ff7a7a" opacity=".4"/><circle cx="81" cy="77" r="5" fill="#ff7a7a" opacity=".4"/>
    ${mouth}${brim ? `<g clip-path="url(#${id}c)">${front}</g><g clip-path="url(#${id}h)"><ellipse cx="60" cy="${brim + 5}" rx="36" ry="7" fill="#2d2550" opacity=".16"/></g>` : front}${glasses}${hats ? `<g class="kid-hat" stroke="rgba(45,37,80,.45)" stroke-width="1.8" stroke-linejoin="round">${hats}</g>` : ''}
  </svg>`;
};
Art.kidHead = (L, size = 44) => {
  /* zelfde figuur, maar ingezoomd op het hoofd zodat het gezicht precies in het midden van het rondje staat */
  const svg = Art.kid(L, size).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="10 10 100 100" width="${size}" height="${size}"`);
  return `<span class="kid-head" style="width:${size}px;height:${size}px">${svg}</span>`;
};

/* ---------- Iconen ---------- */
const I = (body, vb = 64) => `<svg viewBox="0 0 ${vb} ${vb}" class="ico" aria-hidden="true">${body}</svg>`;
const T = (x, y, t, s = 16, c = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}" font-family="Fredoka,sans-serif">${t}</text>`;
Art.icons = {
  rekenen: I(`<rect x="6" y="32" width="24" height="24" rx="6" fill="#ff7a59"/><rect x="6" y="50" width="24" height="6" rx="3" fill="#d95f40"/>${T(18, 50, '2', 17)}
    <rect x="34" y="32" width="24" height="24" rx="6" fill="#4c9aff"/><rect x="34" y="50" width="24" height="6" rx="3" fill="#2f7be0"/>${T(46, 50, '+', 20)}
    <rect x="20" y="6" width="24" height="24" rx="6" fill="#2ecc71"/><rect x="20" y="24" width="24" height="6" rx="3" fill="#1fa85a"/>${T(32, 24, '×', 20)}`),
  taal: I(`<path d="M32 16 C 22 10 10 10 4 13 L4 52 C 12 49 22 49 32 55Z" fill="#4c9aff"/><path d="M32 16 C 42 10 54 10 60 13 L60 52 C 52 49 42 49 32 55Z" fill="#7db6ff"/>
    <path d="M10 22 h16 M10 30 h16 M10 38 h12 M38 22 h16 M38 30 h16 M38 38 h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="30" y="15" width="4" height="41" rx="2" fill="#2f7be0"/>`),
  spelling: I(`<g transform="rotate(40 32 32)"><rect x="24" y="2" width="16" height="10" rx="3" fill="#ff8fc7"/><rect x="24" y="11" width="16" height="4" fill="#ccc"/><rect x="24" y="15" width="16" height="32" fill="#a259ff"/><rect x="30" y="15" width="4" height="32" fill="#c08bff"/><path d="M24 47 L40 47 L32 62Z" fill="#ffd8a8"/><path d="M29 56 L35 56 L32 62Z" fill="#2d3436"/></g>`),
  engels: I(`<path d="M8 10 H56 A6 6 0 0 1 62 16 V40 A6 6 0 0 1 56 46 H28 L16 58 V46 H8 A6 6 0 0 1 2 40 V16 A6 6 0 0 1 8 10Z" fill="#00b894"/>${T(32, 35, 'Hi!', 18)}`),
  wereld: I(`<circle cx="32" cy="32" r="28" fill="#4c9aff"/><path d="M14 20 C 22 16 26 24 22 30 C 18 36 24 42 20 48 C 12 42 8 30 14 20Z M36 8 C 46 10 52 18 48 24 C 42 22 38 28 42 34 C 48 40 54 36 58 30 C 60 44 50 56 40 58 C 38 50 32 46 34 40 C 30 34 26 26 32 20 C 34 16 32 12 36 8Z" fill="#2ecc71"/><circle cx="32" cy="32" r="28" fill="none" stroke="#2f7be0" stroke-width="3"/>`),
  spellen: I(`<path d="M16 20 H48 C 58 20 62 32 62 42 C 62 52 54 54 50 48 L 44 40 H20 L14 48 C 10 54 2 52 2 42 C 2 32 6 20 16 20Z" fill="#e84393"/><rect x="13" y="28" width="12" height="4" rx="2" fill="#fff"/><rect x="17" y="24" width="4" height="12" rx="2" fill="#fff"/><circle cx="44" cy="27" r="3.5" fill="#ffe066"/><circle cx="51" cy="33" r="3.5" fill="#7df9ff"/>`),
  kaart: I(`<path d="M4 14 L22 8 L42 14 L60 8 V50 L42 56 L22 50 L4 56Z" fill="#ffe0a3"/><path d="M22 8 V50 M42 14 V56" stroke="#e0b96a" stroke-width="2"/><path d="M10 40 C 18 30 28 44 36 30 S 50 26 54 20" stroke="#ff6b6b" stroke-width="3" stroke-dasharray="4 4" fill="none"/><circle cx="54" cy="20" r="4" fill="#ff6b6b"/>`),
  figuur: I(`<path d="M20 10 L8 18 L4 30 L14 34 L16 28 V56 H48 V28 L50 34 L60 30 L56 18 L44 10 C 42 16 38 18 32 18 C 26 18 22 16 20 10Z" fill="#a259ff"/><path d="M28 30 l4 8 4-8" stroke="#ffe066" stroke-width="3" fill="none"/>`),
  prijzen: I(`<path d="M18 8 H46 V26 C 46 38 40 44 32 44 C 24 44 18 38 18 26Z" fill="#ffd32a"/><path d="M18 14 H8 C 8 26 14 30 20 30 M46 14 H56 C 56 26 50 30 44 30" stroke="#ffd32a" stroke-width="4" fill="none"/><rect x="28" y="44" width="8" height="8" fill="#e1a100"/><rect x="18" y="52" width="28" height="7" rx="3" fill="#8d6e63"/><path d="M32 16 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1z" fill="#fff4b0"/>`),
  ouders: I(`<circle cx="22" cy="18" r="9" fill="#ffb020"/><path d="M8 50 C 8 34 14 28 22 28 C 30 28 36 34 36 50Z" fill="#4c9aff"/><circle cx="44" cy="26" r="7" fill="#ffb020"/><path d="M33 54 C 33 42 38 36 44 36 C 50 36 56 42 56 54Z" fill="#ff6b6b"/>`),
  munt: I(`<circle cx="32" cy="34" r="26" fill="#e1a100"/><circle cx="32" cy="30" r="26" fill="#ffd32a"/><circle cx="32" cy="30" r="19" fill="none" stroke="#f0b400" stroke-width="4"/>${T(32, 38, 'S', 22, '#e1a100')}`),
  ster: I(`<path d="M32 4 l8 17 18 2 -13.5 12 4 18 -16.5 -9.5 -16.5 9.5 4 -18 -13.5 -12 18 -2z" fill="#ffd32a" stroke="#e1a100" stroke-width="3" stroke-linejoin="round"/>`),
  vuur: I(`<path d="M32 4 C 36 18 52 24 52 40 C 52 52 42 60 32 60 C 22 60 12 52 12 40 C 12 30 18 24 22 18 C 24 26 28 28 30 28 C 28 18 30 10 32 4Z" fill="#ff7a29"/><path d="M32 30 C 36 38 42 42 42 48 C 42 54 38 58 32 58 C 26 58 22 54 22 48 C 22 42 28 38 32 30Z" fill="#ffd32a"/>`),
  geluid: I(`<path d="M8 24 H18 L32 12 V52 L18 40 H8Z" fill="#636e72"/><path d="M40 22 C 46 28 46 36 40 42 M46 16 C 56 26 56 38 46 48" stroke="#636e72" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  stil: I(`<path d="M8 24 H18 L32 12 V52 L18 40 H8Z" fill="#636e72"/><path d="M42 24 L56 40 M56 24 L42 40" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>`),
  terug: I(`<path d="M40 12 L20 32 L40 52" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  kruis: I(`<path d="M18 18 L46 46 M46 18 L18 46" stroke="#636e72" stroke-width="8" stroke-linecap="round"/>`),
  speaker: I(`<path d="M8 24 H18 L32 12 V52 L18 40 H8Z" fill="#fff"/><path d="M40 22 C 46 28 46 36 40 42 M46 16 C 56 26 56 38 46 48" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  cadeau: I(`<rect x="8" y="26" width="48" height="32" rx="5" fill="#ff6b6b"/><rect x="4" y="18" width="56" height="12" rx="4" fill="#ff8a8a"/><rect x="28" y="18" width="8" height="40" fill="#ffd32a"/><path d="M32 18 C 22 4 10 10 18 18 M32 18 C 42 4 54 10 46 18" stroke="#ffd32a" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  slot: I(`<rect x="12" y="28" width="40" height="30" rx="7" fill="#b2bec3"/><path d="M20 28 V20 C 20 6 44 6 44 20 V28" stroke="#b2bec3" stroke-width="6" fill="none"/>`)
};
Art.game = {
  tafelrace: I(`<path d="M6 40 C 6 32 12 30 18 30 L24 20 H42 L50 30 C 58 30 60 34 60 40 V44 H6Z" fill="#ff6b6b"/><path d="M27 23 H40 L45 30 H24Z" fill="#bfe9ff"/><circle cx="18" cy="45" r="7" fill="#2d3436"/><circle cx="18" cy="45" r="3" fill="#b2bec3"/><circle cx="48" cy="45" r="7" fill="#2d3436"/><circle cx="48" cy="45" r="3" fill="#b2bec3"/>${T(36, 41, '7', 11)}`),
  ballonnen: I(`<path d="M32 46 C 30 52 36 56 32 62" stroke="#636e72" stroke-width="2" fill="none"/><ellipse cx="32" cy="26" rx="18" ry="22" fill="#ff5fa2"/><path d="M28 47 L36 47 L32 43Z" fill="#d63384"/><ellipse cx="25" cy="17" rx="5" ry="8" fill="#fff" opacity=".5"/>${T(32, 32, '9', 16)}`),
  memory: I(`<rect x="6" y="12" width="28" height="38" rx="6" fill="#6c5ce7" transform="rotate(-10 20 31)"/><rect x="28" y="12" width="28" height="38" rx="6" fill="#fff" stroke="#6c5ce7" stroke-width="3" transform="rotate(10 42 31)"/>${T(19, 37, '?', 20)}<path d="M43 27 l3 6 6.5 .7 -5 4.4 1.5 6.4 -6 -3.4 -6 3.4 1.5 -6.4 -5 -4.4 6.5 -.7z" fill="#ffd32a"/>`),
  woordzoeker: I(`<rect x="4" y="6" width="40" height="40" rx="6" fill="#fff" stroke="#0984e3" stroke-width="3"/>${T(15, 22, 'A', 11, '#0984e3')}${T(31, 22, 'B', 11, '#0984e3')}${T(15, 38, 'C', 11, '#0984e3')}<circle cx="36" cy="36" r="13" fill="rgba(116,185,255,.35)" stroke="#2d3436" stroke-width="5"/><path d="M46 46 L58 58" stroke="#2d3436" stroke-width="7" stroke-linecap="round"/>`),
  woordraden: I(`<ellipse cx="20" cy="22" rx="12" ry="15" fill="#ffb020"/><ellipse cx="44" cy="20" rx="12" ry="15" fill="#2ecc71"/><ellipse cx="32" cy="30" rx="12" ry="15" fill="#4c9aff"/><path d="M20 37 L32 60 M44 35 L32 60 M32 45 V60" stroke="#636e72" stroke-width="2"/>${T(32, 35, 'A', 13)}`),
  slang: I(`<path d="M10 50 C 10 38 30 40 32 30 C 34 20 20 22 22 14 C 24 6 44 8 52 12" stroke="#27ae60" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="53" cy="12" r="8" fill="#27ae60"/><circle cx="55" cy="10" r="2.5" fill="#fff"/><path d="M60 14 l4 2 -4 1" stroke="#ff6b6b" stroke-width="2" fill="none"/><circle cx="12" cy="20" r="7" fill="#fdcb6e"/>${T(12, 24, '5', 10, '#2d3436')}`),
  vangen: I(`<circle cx="22" cy="12" r="7" fill="#ff6b6b"/><circle cx="42" cy="18" r="7" fill="#ffb020"/><path d="M8 32 H56 L50 58 H14Z" fill="#d68a3c"/><path d="M8 32 H56" stroke="#a8652a" stroke-width="5" stroke-linecap="round"/><path d="M14 42 H50 M16 50 H48" stroke="#a8652a" stroke-width="2.5"/>`),
  zinnen: I(`<rect x="4" y="38" width="26" height="18" rx="4" fill="#4c9aff"/><rect x="34" y="38" width="26" height="18" rx="4" fill="#ff6b6b"/><rect x="18" y="16" width="26" height="18" rx="4" fill="#ffb020"/>${T(17, 51, 'ik', 11)}${T(47, 51, 'ga', 11)}${T(31, 29, 'nu', 11)}`),
  klokzetter: I(`<circle cx="32" cy="36" r="22" fill="#fff" stroke="#a29bfe" stroke-width="6"/><path d="M32 36 V22 M32 36 L42 40" stroke="#2d3436" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="14" r="8" fill="#a29bfe"/><circle cx="50" cy="14" r="8" fill="#a29bfe"/><path d="M18 56 L14 62 M46 56 L50 62" stroke="#a29bfe" stroke-width="4" stroke-linecap="round"/>`),
  flitsquiz: I(`<path d="M38 2 L12 36 H30 L24 62 L52 24 H34Z" fill="#ffd32a" stroke="#e1a100" stroke-width="3" stroke-linejoin="round"/>`)
};

/* ---------- Schatkist ---------- */
Art.chest = () => `<svg class="chest" viewBox="0 0 160 130" width="170" aria-hidden="true">
  <ellipse cx="80" cy="122" rx="62" ry="7" fill="rgba(0,0,0,.18)"/>
  <g class="glow"><circle cx="80" cy="56" r="44" fill="#fff3a0" opacity=".7"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="78" y="0" width="4" height="22" rx="2" fill="#ffe066" transform="rotate(${a} 80 56)"/>`).join('')}</g>
  <rect x="22" y="62" width="116" height="56" rx="8" fill="#b9733a"/><rect x="22" y="62" width="116" height="12" fill="#9a5c2c"/>
  <rect x="22" y="84" width="116" height="7" fill="#e1a100"/><rect x="70" y="76" width="20" height="24" rx="4" fill="#ffd32a" stroke="#e1a100" stroke-width="3"/>
  <g class="coins-pop">${[[58, 60], [80, 52], [100, 60], [70, 56], [90, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffd32a" stroke="#e1a100" stroke-width="2.5"/>`).join('')}</g>
  <g class="lid"><path d="M22 62 C 22 30 138 30 138 62Z" fill="#c98345"/><path d="M22 62 C 22 46 138 46 138 62Z" fill="#b9733a"/><rect x="74" y="34" width="12" height="28" fill="#e1a100"/></g>
</svg>`;

/* ---------- Medaille ---------- */
Art.medal = (got, icon, color = '#ffd32a') => `<svg viewBox="0 0 80 100" class="medal" aria-hidden="true">
  <path d="M22 2 L36 40 L28 44 L14 4Z" fill="${got ? '#ff6b6b' : '#ccc'}"/><path d="M58 2 L44 40 L52 44 L66 4Z" fill="${got ? '#4c9aff' : '#bbb'}"/>
  <circle cx="40" cy="64" r="30" fill="${got ? shade(color, -18) : '#b2bec3'}"/><circle cx="40" cy="61" r="30" fill="${got ? color : '#dfe6e9'}"/>
  <circle cx="40" cy="61" r="22" fill="none" stroke="${got ? shade(color, 18) : '#fff'}" stroke-width="3"/>
  ${String(icon).startsWith('<svg') ? icon.replace(/<svg [^>]*?viewBox="0 0 64 64"[^>]*>/, `<svg x="21" y="42" width="38" height="38" viewBox="0 0 64 64" ${got ? '' : 'opacity=".35" filter="grayscale(1)"'}>`) : ''}</svg>`;

/* ---------- Scène-achtergrond (lucht + heuvels) ---------- */
Art.SCENES = {
  kaart: ['#7fd4ff', '#c9f0ff', '#7bd389', '#5cb870'],
  rekenen: ['#ffb199', '#ffe3d6', '#ff9b7a', '#f07a57'],
  taal: ['#8ec5ff', '#e0f0ff', '#7fc98f', '#5aa86e'],
  spelling: ['#c9a7ff', '#f1e6ff', '#b58cf5', '#9a6ee6'],
  engels: ['#7de8cf', '#e0fff7', '#5fd1a6', '#3db88a'],
  wereld: ['#ffd36e', '#fff5d6', '#ffc145', '#f0a92a'],
  spellen: ['#ff9ccf', '#ffe6f3', '#ff7ab8', '#e8559a'],
  ouders: ['#cfd8dc', '#f5f7f8', '#b0bec5', '#90a4ae']
};
Art.scene = key => {
  const [s1, s2, h1, h2] = Art.SCENES[key] || Art.SCENES.kaart;
  return `<svg class="scene-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
    <rect width="1440" height="900" fill="url(#sky)"/>
    <circle cx="1240" cy="140" r="70" fill="#fff6c2" opacity=".8"/><circle cx="1240" cy="140" r="48" fill="#fff9dc"/>
    <g class="cloud c1"><ellipse cx="200" cy="150" rx="70" ry="26" fill="#fff" opacity=".9"/><ellipse cx="240" cy="132" rx="44" ry="30" fill="#fff" opacity=".9"/></g>
    <g class="cloud c2"><ellipse cx="760" cy="90" rx="80" ry="24" fill="#fff" opacity=".8"/><ellipse cx="720" cy="74" rx="40" ry="26" fill="#fff" opacity=".8"/></g>
    <path d="M0 700 C 200 610 380 640 560 690 C 760 745 960 600 1180 640 C 1300 662 1380 690 1440 700 V900 H0Z" fill="${h1}" opacity=".75"/>
    <path d="M0 780 C 240 720 420 760 640 790 C 860 820 1080 730 1440 770 V900 H0Z" fill="${h2}"/>
    ${[[140, 760], [420, 790], [1010, 770], [1300, 780]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-5" y="-6" width="10" height="30" fill="${shade(h2, -30)}"/><circle cy="-22" r="26" fill="${shade(h2, -12)}"/><circle cx="-12" cy="-30" r="16" fill="${shade(h2, 8)}" opacity=".7"/></g>`).join('')}
  </svg>`;
};

/* ---------- Wereldkaart ---------- */
Art.map = (stars, kidLook) => {
  const isl = [
    { id: 'rekenen', x: 200, y: 175, rx: 160, ry: 100, g: '#8bd17c', seed: 3 },
    { id: 'taal', x: 505, y: 145, rx: 150, ry: 92, g: '#6cc07a', seed: 7 },
    { id: 'spelling', x: 812, y: 185, rx: 158, ry: 98, g: '#9ad67f', seed: 11 },
    { id: 'engels', x: 190, y: 470, rx: 150, ry: 92, g: '#7fcf86', seed: 5 },
    { id: 'wereld', x: 505, y: 480, rx: 158, ry: 98, g: '#8ad47a', seed: 2 },
    { id: 'spellen', x: 818, y: 468, rx: 160, ry: 100, g: '#a1d97f', seed: 9 }
  ];
  const tree = (x, y, s = 1, c = '#2f9e55') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-4" width="8" height="18" rx="2" fill="#8d5a2b"/><circle cy="-16" r="16" fill="${c}"/><circle cx="-6" cy="-22" r="8" fill="${shade(c, 15)}"/></g>`;
  const land = {
    rekenen: (x, y) => `<path d="M${x - 120} ${y + 20} L${x - 60} ${y - 92} L${x} ${y + 20}Z" fill="#9aa7b8"/><path d="M${x - 60} ${y - 92} L${x - 78} ${y - 58} L${x - 66} ${y - 64} L${x - 58} ${y - 52} L${x - 48} ${y - 66} L${x - 42} ${y - 58}Z" fill="#fff"/>
      <path d="M${x - 40} ${y + 20} L${x + 4} ${y - 60} L${x + 48} ${y + 20}Z" fill="#7d8a9c"/><path d="M${x + 4} ${y - 60} L${x - 10} ${y - 34} L${x + 4} ${y - 40} L${x + 18} ${y - 34}Z" fill="#fff"/>
      ${[['#ff7a59', 50, 0, '1'], ['#4c9aff', 86, 0, '2'], ['#ffd32a', 68, -34, '+']].map(([c, dx, dy, t]) => `<g transform="translate(${x + dx} ${y + dy})"><rect x="-17" y="-17" width="34" height="34" rx="6" fill="${c}"/><rect x="-17" y="10" width="34" height="7" rx="3" fill="${shade(c, -18)}"/>${T(0, 8, t, 22)}</g>`).join('')}`,
    taal: (x, y) => `${tree(x - 100, y + 10, 1.1)}${tree(x - 70, y - 30, .9, '#27ae60')}${tree(x + 96, y, 1.1)}${tree(x + 66, y - 40, .8, '#27ae60')}
      <path d="M${x} ${y - 46} C ${x - 22} ${y - 58} ${x - 50} ${y - 56} ${x - 62} ${y - 50} L${x - 62} ${y + 16} C ${x - 46} ${y + 10} ${x - 22} ${y + 10} ${x} ${y + 22}Z" fill="#fff"/><path d="M${x} ${y - 46} C ${x + 22} ${y - 58} ${x + 50} ${y - 56} ${x + 62} ${y - 50} L${x + 62} ${y + 16} C ${x + 46} ${y + 10} ${x + 22} ${y + 10} ${x} ${y + 22}Z" fill="#f1f6ff"/>
      <path d="M${x - 50} ${y - 34} h36 M${x - 50} ${y - 20} h36 M${x - 50} ${y - 6} h26 M${x + 14} ${y - 34} h36 M${x + 14} ${y - 20} h36 M${x + 14} ${y - 6} h26" stroke="#4c9aff" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y - 46} V${y + 22}" stroke="#2f7be0" stroke-width="4"/>`,
    spelling: (x, y) => [[-96, 14, '#ff6b6b'], [-50, 24, '#4c9aff'], [70, 22, '#ffb020'], [110, 4, '#2ecc71']].map(([dx, dy, c]) => `<g transform="translate(${x + dx} ${y + dy})"><rect x="-18" y="-22" width="36" height="30" fill="#fff4e0"/><path d="M-24 -20 L0 -44 L24 -20Z" fill="${c}"/><rect x="-6" y="-8" width="12" height="16" fill="${shade(c, -20)}"/></g>`).join('') +
      `<g transform="translate(${x + 10} ${y + 30})"><rect x="-16" y="-104" width="32" height="96" fill="#a259ff"/><rect x="-6" y="-104" width="10" height="96" fill="#c08bff"/><path d="M-16 -104 L0 -134 L16 -104Z" fill="#ffd8a8"/><path d="M-5 -124 L0 -134 L5 -124Z" fill="#2d3436"/><rect x="-16" y="-14" width="32" height="10" fill="#bbb"/><rect x="-16" y="-6" width="32" height="10" rx="3" fill="#ff8fc7"/><rect x="-6" y="-60" width="12" height="16" rx="3" fill="#ffe066"/></g>`,
    engels: (x, y) => `<rect x="${x - 20}" y="${y - 96}" width="40" height="116" fill="#d4a373"/><rect x="${x - 26}" y="${y - 30}" width="52" height="8" fill="#b5835a"/><path d="M${x - 24} ${y - 96} L${x} ${y - 140} L${x + 24} ${y - 96}Z" fill="#6d4c41"/>
      <circle cx="${x}" cy="${y - 70}" r="15" fill="#fff" stroke="#6d4c41" stroke-width="4"/><path d="M${x} ${y - 70} V${y - 80} M${x} ${y - 70} H${x + 8}" stroke="#2d3436" stroke-width="3" stroke-linecap="round"/>
      <rect x="${x + 50}" y="${y - 20}" width="70" height="40" rx="9" fill="#e74c3c"/><rect x="${x + 56}" y="${y - 14}" width="16" height="12" rx="2" fill="#bfe9ff"/><rect x="${x + 78}" y="${y - 14}" width="16" height="12" rx="2" fill="#bfe9ff"/><rect x="${x + 100}" y="${y - 14}" width="14" height="12" rx="2" fill="#bfe9ff"/><circle cx="${x + 64}" cy="${y + 22}" r="7" fill="#2d3436"/><circle cx="${x + 106}" cy="${y + 22}" r="7" fill="#2d3436"/>
      <g transform="translate(${x - 92} ${y - 60})"><path d="M-40 -18 H40 A8 8 0 0 1 48 -10 V10 A8 8 0 0 1 40 18 H-14 L-26 30 V18 H-40 A8 8 0 0 1 -48 10 V-10 A8 8 0 0 1 -40 -18Z" fill="#fff"/>${T(0, 7, 'Hello!', 20, '#00b894')}</g>`,
    wereld: (x, y) => `<g transform="translate(${x - 70} ${y + 18})"><path d="M-16 0 L-10 -110 H10 L16 0Z" fill="#fff"/>${[[0, 18], [36, 54], [72, 90]].map(([h1, h2]) => { const w = h => 16 - 6 * h / 110; return `<path d="M${-w(h1)} ${-h1} L${-w(h2)} ${-h2} H${w(h2)} L${w(h1)} ${-h1}Z" fill="#ff6b6b"/>`; }).join('')}<rect x="-16" y="-126" width="32" height="18" rx="4" fill="#ffe066"/><path d="M-20 -126 L0 -146 L20 -126Z" fill="#ff6b6b"/><path class="beam" d="M16 -118 L120 -150 L120 -86Z" fill="#fff6b0" opacity=".55"/></g>
      <g transform="translate(${x + 60} ${y - 6})"><path d="M-24 40 H24 L16 30 H-16Z" fill="#8d6e63"/><rect x="-3" y="12" width="6" height="20" fill="#8d6e63"/><path d="M-38 0 A38 38 0 0 0 38 0" stroke="#8d6e63" stroke-width="5" fill="none" transform="rotate(-20)"/><circle r="32" fill="#4c9aff"/><path d="M-20 -14 C -10 -22 0 -12 -6 -4 C -12 4 -4 12 -12 20 C -24 12 -28 -4 -20 -14Z M8 -28 C 22 -26 30 -14 26 -6 C 18 -8 14 0 20 6 C 26 12 30 8 30 12 C 24 24 14 30 6 30 C 6 20 0 16 4 8 C 0 0 -2 -12 8 -28Z" fill="#2ecc71"/></g>`,
    spellen: (x, y) => `<g transform="translate(${x - 40} ${y - 30})"><path d="M-30 64 L0 0 L30 64" stroke="#8d6e63" stroke-width="7" fill="none"/><g class="wheel"><circle r="58" fill="none" stroke="#e84393" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 0 L${58 * Math.cos(i * Math.PI / 4)} ${58 * Math.sin(i * Math.PI / 4)}" stroke="#ff9ccf" stroke-width="3"/><circle cx="${58 * Math.cos(i * Math.PI / 4)}" cy="${58 * Math.sin(i * Math.PI / 4)}" r="10" fill="${['#ff6b6b', '#ffb020', '#4c9aff', '#2ecc71'][i % 4]}"/>`).join('')}<circle r="9" fill="#e84393"/></g></g>
      <g transform="translate(${x + 80} ${y + 26})"><path d="M-46 0 L0 -70 L46 0Z" fill="#fff"/>${[-30, -10, 10, 30].map((dx, i) => `<path d="M0 -70 L${dx - 10} 0 L${dx + 10} 0Z" fill="${i % 2 ? '#fff' : '#ff6b6b'}"/>`).join('')}<path d="M-12 0 L0 -26 L12 0Z" fill="#6d214f"/><path d="M0 -70 V-88 L16 -82 L0 -76" stroke="#2d3436" stroke-width="2" fill="#ffd32a"/></g>`
  };
  const route = 'M200 262 Q352 330 505 230 Q658 330 812 274 Q975 360 818 560 Q660 640 505 570 Q350 640 190 555 Q40 380 200 262Z';
  const S = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
  return `<svg class="worldmap" viewBox="0 0 1000 650" role="img" aria-label="Wereldkaart met eilanden voor elk vak">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd0ff"/><stop offset="1" stop-color="#1e9be0"/></linearGradient>
      <filter id="ds" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="0" flood-color="#000" flood-opacity=".18"/></filter></defs>
    <rect width="1000" height="650" rx="36" fill="url(#sea)"/>
    <g class="waves" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round">${[[60, 330], [340, 320], [640, 330], [920, 320], [100, 620], [420, 625], [700, 615], [960, 600], [40, 60], [960, 90], [330, 40], [660, 40]].map(([x, y]) => `<path d="M${x - 16} ${y} q8 -8 16 0 q8 8 16 0"/>`).join('')}</g>
    <path d="${route}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".85"/>
    ${isl.map(i => { const s = S[i.id], st = stars[i.id] || [0, 0];
      return `<g class="isl" data-go="${i.id === 'spellen' ? '#/games' : '#/subject/' + i.id}" tabindex="0" role="link" aria-label="${i.id === 'spellen' ? 'Spellen' : s.name}">
        <path d="${blob(i.x, i.y + 16, i.rx + 18, i.ry + 12, i.seed)}" fill="#1b8fd0" opacity=".45"/>
        <path d="${blob(i.x, i.y + 6, i.rx + 8, i.ry + 4, i.seed)}" fill="#ffe2a8"/>
        <path d="${blob(i.x, i.y, i.rx - 8, i.ry - 10, i.seed + 1)}" fill="${i.g}"/>
        <path d="${blob(i.x - i.rx * .25, i.y - i.ry * .25, i.rx * .45, i.ry * .35, i.seed + 2)}" fill="#fff" opacity=".18"/>
        ${land[i.id](i.x, i.y)}
        <g transform="translate(${i.x} ${i.y + i.ry - 4})" filter="url(#ds)">
          <rect x="-86" y="-24" width="172" height="48" rx="24" fill="${i.id === 'spellen' ? '#e84393' : s.color}" stroke="#fff" stroke-width="5"/>
          ${T(0, 9, i.id === 'spellen' ? 'Spellen' : s.name, 26)}
          ${i.id === 'spellen' ? '' : `<g transform="translate(0 40)"><rect x="-44" y="-15" width="88" height="30" rx="15" fill="#fff"/><path d="M-26 -9 l3 6.5 7 .8 -5.3 4.6 1.6 7 -6.3 -3.7 -6.3 3.7 1.6 -7 -5.3 -4.6 7 -.8z" fill="#ffd32a" stroke="#e1a100" stroke-width="1.5"/>${T(10, 7, `${st[0]}/${st[1]}`, 18, '#2d3436')}</g>`}
        </g></g>`; }).join('')}
    <g class="boat"><animateMotion dur="60s" repeatCount="indefinite" rotate="0" path="${route}"/>
      <g transform="translate(-32 -60)"><path d="M0 44 H64 L54 60 H10Z" fill="#c0392b"/><rect x="31" y="4" width="3" height="40" fill="#6d4c41"/><path d="M34 6 L58 38 H34Z" fill="#fff"/><g transform="translate(4 2) scale(.32)">${Art.kid(kidLook, 76).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g></g>
    <g class="cloud c1"><ellipse cx="120" cy="60" rx="60" ry="22" fill="#fff" opacity=".9"/><ellipse cx="150" cy="46" rx="34" ry="24" fill="#fff" opacity=".9"/></g>
    <g class="cloud c2"><ellipse cx="840" cy="340" rx="56" ry="18" fill="#fff" opacity=".75"/><ellipse cx="866" cy="328" rx="30" ry="20" fill="#fff" opacity=".75"/></g>
  </svg>`;
};

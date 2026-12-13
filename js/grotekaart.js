/* Slimzy – de grote kaart: een schateiland in de zee.
   Tik op de kaart op het beginscherm: dan opent een kaart over het hele scherm. Elke wereld is een eigen eiland;
   een wit stippelpad loopt van onder naar boven over de eilanden en via houten bruggetjes naar het volgende eiland.
   Het pad slingert in rijen heen en weer over elk eiland. Elke ronde knop is een les: tik erop en je speelt hem.
   Bij elke knop staan je sterren; lessen die nog dicht zijn hebben een slotje. Je figuur staat boven de les die je nu doet.
   Op de eilanden staan palmen en een bouwwerk per wereld, in de zee varen schepen en zwemt een walvis.
   Alleen een klein kruisje bovenin. Scrollen met je vinger, inzoomen door te knijpen. */
const GroteKaart = (() => {
  const MINZ = .6, MAXZ = 2.2;
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const GROOT = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  const SLOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="5.5" y="10.5" width="13" height="10" rx="3" fill="#fff"/><circle cx="12" cy="15.5" r="1.8" fill="#9a93b8"/></svg>';
  const STER = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" fill="${c}" stroke="#2d2550" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  /* ---- tekeningen voor het eiland en de zee (Slimzy-stijl: donkere lijn, felle kleuren) ---- */
  const O = '#2d2550', LN = `stroke="${O}" stroke-width="2.5" stroke-linejoin="round"`;
  const svg = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const schaduw = (rx = 30, cy = 93) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="5" fill="rgba(45,37,80,.18)"/>`;
  const PALM = `<path d="M52 92 C50 72 46 54 50 34" stroke="${O}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M52 92 C50 72 46 54 50 34" stroke="#c98a4b" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M47 82h8M46 70h8M46 58h8M47 46h7" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>
    <g fill="#4cc23a" ${LN}><path d="M50 34 C36 26 18 30 9 45 C24 37 38 37 50 37Z"/><path d="M50 34 C66 26 84 30 93 45 C78 37 64 37 50 37Z"/><path d="M50 34 C40 16 22 11 12 18 C28 18 40 24 50 34Z"/><path d="M50 34 C60 14 78 11 89 19 C74 18 62 24 50 34Z"/><path d="M50 34 C46 20 50 8 59 3 C56 14 54 24 50 34Z"/></g>
    <circle cx="46" cy="39" r="4.5" fill="#8a5a2b" ${LN}/><circle cx="55" cy="39" r="4.5" fill="#8a5a2b" ${LN}/>`;
  const STRUIK = `<g fill="${O}"><circle cx="30" cy="68" r="20.5"/><circle cx="52" cy="56" r="24.5"/><circle cx="72" cy="70" r="18.5"/><rect x="12.5" y="68" width="77" height="22.5" rx="11"/></g>
    <g fill="#4cb63a"><circle cx="30" cy="68" r="18"/><circle cx="52" cy="56" r="22"/><circle cx="72" cy="70" r="16"/><rect x="15" y="68" width="72" height="20" rx="10"/></g>
    <circle cx="45" cy="47" r="7" fill="#7fdc5c"/><circle cx="25" cy="63" r="4.5" fill="#7fdc5c"/><circle cx="70" cy="64" r="4" fill="#7fdc5c"/>
    <circle cx="38" cy="72" r="3.5" fill="#ff5a7a" ${LN}/><circle cx="62" cy="66" r="3.5" fill="#ff5a7a" ${LN}/>`;
  const STEEN = `<path d="M18 86 Q12 66 28 60 Q34 44 54 48 Q72 44 78 62 Q92 68 84 86 Z" fill="#b5bdcc" ${LN}/><path d="M32 62 Q38 52 52 54" stroke="#e6eaf2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M60 70 Q68 76 66 86" stroke="#8d97aa" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  const BLOEM = (() => { const b = (x, y, c) => `<path d="M${x} ${y + 6} V88" stroke="#3f9e2e" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="4.6" fill="${c}" ${LN} stroke-width="1.8"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.6" fill="#ffd32a" ${LN} stroke-width="1.8"/>`;
    return b(28, 60, '#ff6fa5') + b(54, 52, '#a26bff') + b(76, 64, '#fff'); })();
  const GRAS = `<path d="M28 88 Q26 70 18 62 M36 88 Q38 66 46 58 M44 88 Q50 72 60 68 M58 88 Q62 74 74 70 M66 88 Q66 78 80 76" stroke="#3f9e2e" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  const VIJVER = `<ellipse cx="50" cy="70" rx="44" ry="19" fill="#ffe28f"/><ellipse cx="50" cy="70" rx="37" ry="14" fill="#4fc8ea" ${LN}/><path d="M28 66 q6 -4 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="64" cy="74" rx="8" ry="4" fill="#4cb63a" ${LN} stroke-width="1.8"/>`;
  const KRUIS = `<g stroke-linecap="round"><path d="M28 50 L72 84 M72 50 L28 84" stroke="${O}" stroke-width="15"/><path d="M28 50 L72 84 M72 50 L28 84" stroke="#ff4d4d" stroke-width="9"/></g>`;
  const KIST = `${schaduw(30)}<rect x="22" y="52" width="56" height="36" rx="4" fill="#b0703a" ${LN}/><path d="M22 52 V44 Q50 24 78 44 V52Z" fill="#c98a4b" ${LN}/><path d="M34 52 V88 M66 52 V88 M34 34 V52 M66 34 V52" stroke="#ffd32a" stroke-width="5"/><rect x="44" y="48" width="12" height="14" rx="3" fill="#ffd32a" ${LN}/><circle cx="40" cy="40" r="3" fill="#fff6c9"/>`;
  /* bouwwerk per wereld */
  const PIRAMIDE = `${schaduw(40)}<g fill="#ffd24a" ${LN}><rect x="10" y="74" width="80" height="14" rx="2"/><rect x="19" y="61" width="62" height="14" rx="2"/><rect x="28" y="48" width="44" height="14" rx="2"/><rect x="37" y="35" width="26" height="14" rx="2"/><rect x="44" y="24" width="12" height="12" rx="2"/></g>
    <path d="M44 36 H56 V88 H44Z" fill="#f2a72e" ${LN}/><path d="M44 44h12M44 52h12M44 60h12M44 68h12M44 76h12" stroke="${O}" stroke-width="1.6"/><path d="M60 74 h26 M64 61 h12" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/>`;
  const KASTEEL = `${schaduw(38)}<rect x="27" y="44" width="46" height="46" fill="#ffb3d1" ${LN}/><rect x="12" y="36" width="19" height="54" fill="#ff8fbd" ${LN}/><rect x="69" y="36" width="19" height="54" fill="#ff8fbd" ${LN}/>
    <path d="M9 38 L21.5 12 L34 38Z" fill="#7b6cff" ${LN}/><path d="M66 38 L78.5 12 L91 38Z" fill="#7b6cff" ${LN}/><rect x="40" y="28" width="20" height="20" fill="#ffb3d1" ${LN}/><path d="M37 30 L50 8 L63 30Z" fill="#ff5a7a" ${LN}/>
    <path d="M50 8 V2" stroke="${O}" stroke-width="2"/><path d="M50 2 L60 5 L50 8Z" fill="#ffd32a" ${LN} stroke-width="1.6"/><path d="M41 90 V76 a9 9 0 0 1 18 0 V90Z" fill="#8a5a2b" ${LN}/>
    <rect x="18" y="50" width="7" height="10" rx="3.5" fill="${O}"/><rect x="75" y="50" width="7" height="10" rx="3.5" fill="${O}"/><rect x="46.5" y="33" width="7" height="9" rx="3.5" fill="${O}"/>`;
  const MOLEN = `${schaduw(30)}<path d="M34 90 L41 42 H59 L66 90Z" fill="#7a5aa8" ${LN}/><path d="M38 42 Q50 26 62 42Z" fill="#ff7a59" ${LN}/><path d="M44 90 V76 a6 6 0 0 1 12 0 V90Z" fill="#ffd32a" ${LN}/><circle cx="50" cy="60" r="4" fill="#bfe6ff" ${LN} stroke-width="1.8"/>
    <g ${LN} fill="#fff">${[25, 115, 205, 295].map(a => `<g transform="rotate(${a} 50 38)"><rect x="46" y="4" width="10" height="32" rx="1.5"/><path d="M46 12h10M46 20h10M46 28h10" stroke-width="1.5"/></g>`).join('')}</g><circle cx="50" cy="38" r="5" fill="#ffd32a" ${LN}/>`;
  const KLOK = `${schaduw(26)}<rect x="30" y="78" width="40" height="12" fill="#e2a85c" ${LN}/><rect x="36" y="28" width="28" height="52" fill="#f0c27a" ${LN}/><path d="M33 30 L50 3 L67 30Z" fill="#4a7bd8" ${LN}/>
    <circle cx="50" cy="44" r="10" fill="#fff" ${LN}/><path d="M50 44 V37 M50 44 L55 47" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><rect x="42" y="60" width="6" height="10" rx="3" fill="${O}"/><rect x="52" y="60" width="6" height="10" rx="3" fill="${O}"/><path d="M44 90 V84 a6 6 0 0 1 12 0 V90Z" fill="#8a5a2b" ${LN} stroke-width="1.8"/>`;
  const VULKAAN = `${schaduw(44)}<path d="M6 90 L38 32 H62 L94 90Z" fill="#b06a4a" ${LN}/><path d="M38 32 Q50 40 62 32 L59 44 Q55 54 51 46 Q47 58 43 46 Q40 50 41 40Z" fill="#ff5a3a" ${LN}/><path d="M66 60 L80 84 M28 66 L20 82" stroke="#8a4a34" stroke-width="3" stroke-linecap="round"/>
    <g fill="#ecebf4" ${LN}><circle cx="48" cy="22" r="8"/><circle cx="58" cy="14" r="6"/><circle cx="49" cy="6" r="4.5"/></g><path d="M8 90 q10 -12 22 0 M70 90 q10 -12 22 0" fill="#4cb63a" ${LN}/>`;
  const BOOM = (c, hl, vrucht) => `${schaduw(24, 93)}<rect x="44" y="58" width="12" height="34" rx="3" fill="#a0673a" ${LN}/><g fill="${O}"><circle cx="50" cy="38" r="29.5"/><circle cx="29" cy="55" r="19.5"/><circle cx="71" cy="55" r="19.5"/></g>
    <g fill="${c}"><circle cx="50" cy="38" r="27"/><circle cx="29" cy="55" r="17"/><circle cx="71" cy="55" r="17"/></g><circle cx="40" cy="27" r="10" fill="${hl}"/><circle cx="23" cy="50" r="6" fill="${hl}"/><circle cx="64" cy="46" r="5" fill="${hl}"/>
    ${vrucht ? `<g fill="${vrucht}" ${LN} stroke-width="1.6"><circle cx="58" cy="30" r="4"/><circle cx="34" cy="44" r="4"/><circle cx="70" cy="58" r="4"/><circle cx="48" cy="52" r="4"/></g>` : ''}`;
  const DEN = `${schaduw(18)}<rect x="45" y="74" width="10" height="18" rx="2" fill="#8a5a2b" ${LN}/><path d="M50 4 L72 38 H62 L79 60 H65 L84 80 H16 L35 60 H21 L38 38 H28Z" fill="#2f9a4a" ${LN}/><path d="M48 14 L40 30 M42 46 L34 58 M36 66 L28 76" stroke="#5cc46a" stroke-width="3" stroke-linecap="round"/>`;
  const HEUVEL = `<path d="M2 92 Q12 46 50 38 Q88 46 98 92Z" fill="#76cc48" ${LN}/><path d="M16 72 Q26 52 46 47" stroke="#a8ea6c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M58 90 Q76 74 94 90Z" fill="#5fb53a"/><path d="M30 84 l-2 -6 M33 84 l1 -7 M36 84 l3 -5" stroke="#3f9e2e" stroke-width="2" stroke-linecap="round"/>`;
  /* in de zee */
  const GOLF = (y, x1 = 10, x2 = 90) => { let d = `M${x1} ${y}`; for (let x = x1; x < x2; x += 14) d += ` q3.5 -5 7 0 q3.5 5 7 0`; return `<path d="${d}" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>`; };
  const SCHIP = `<path d="M8 62 H92 L80 84 Q50 92 20 84Z" fill="#9a5a2e" ${LN}/><path d="M14 70 H86" stroke="#ffd32a" stroke-width="3"/><circle cx="34" cy="76" r="3" fill="${O}"/><circle cx="50" cy="77" r="3" fill="${O}"/><circle cx="66" cy="76" r="3" fill="${O}"/>
    <path d="M42 62 V8 M68 62 V22" stroke="${O}" stroke-width="3.5"/><path d="M24 14 H60 Q65 30 60 46 H24 Q29 30 24 14Z" fill="#fff8e6" ${LN}/><path d="M58 26 H80 Q84 38 80 54 H58 Q62 40 58 26Z" fill="#fff8e6" ${LN}/>
    <path d="M42 8 L56 4 L42 1Z" fill="#ff4d4d" ${LN} stroke-width="1.8"/>${GOLF(90, 4, 96)}`;
  const WALVIS = `<path d="M10 66 C10 40 44 34 66 46 C76 50 80 40 86 30 C93 34 91 46 84 52 C89 58 84 68 70 72 C50 80 10 82 10 66Z" fill="#5a7fd8" ${LN}/><path d="M16 70 C30 78 54 76 66 70" stroke="#a9c3ff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="56" r="3.2" fill="${O}"/><circle cx="27" cy="55" r="1" fill="#fff"/><path d="M18 64 q6 4 12 1" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="34" cy="62" r="3" fill="#ff9ec7" opacity=".8"/>
    <path d="M40 40 C40 30 36 24 28 20 M40 40 C40 30 44 24 52 20 M40 40 V22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="26" cy="18" r="2.6" fill="#bfe9ff"/><circle cx="54" cy="18" r="2.6" fill="#bfe9ff"/>${GOLF(86, 0, 98)}`;
  const EILANDJE = `<ellipse cx="50" cy="82" rx="46" ry="14" fill="#8fe7f3"/><ellipse cx="50" cy="80" rx="36" ry="10" fill="#ffe28f"/><ellipse cx="50" cy="77" rx="25" ry="7" fill="#6fcf45"/><g transform="translate(24 24) scale(.54)">${PALM}</g>`;
  const VUURTOREN = `<ellipse cx="50" cy="84" rx="46" ry="13" fill="#8fe7f3"/><ellipse cx="50" cy="82" rx="34" ry="9" fill="#ffe28f"/><path d="M28 82 Q30 72 42 72 H58 Q70 72 72 82Z" fill="#b5bdcc" ${LN}/>
    <path d="M40 76 L44 26 H56 L60 76Z" fill="#fff" ${LN}/><path d="M43.2 38 H56.8 L57.6 48 H42.4Z M41.6 58 H58.4 L59.2 68 H40.8Z" fill="#ff5a5a" ${LN} stroke-width="1.8"/><rect x="42" y="15" width="16" height="11" fill="#ffd32a" ${LN}/><path d="M39 16 L50 5 L61 16Z" fill="#ff5a5a" ${LN}/>
    <path d="M60 18 L80 12 M60 22 L82 24 M40 18 L20 12 M40 22 L18 24" stroke="#fff3a0" stroke-width="3" stroke-linecap="round"/>`;
  const ROTS = `<path d="M10 80 Q8 60 24 56 Q30 40 46 46 Q56 42 60 56 Q66 64 62 80Z" fill="#9aa4b8" ${LN}/><path d="M54 82 Q54 66 68 64 Q80 62 84 72 Q92 76 88 84Z" fill="#b5bdcc" ${LN}/><path d="M22 58 Q28 50 38 50" stroke="#dfe4ee" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 84 q10 -6 20 0 q10 6 20 0 q10 -6 20 0 q10 6 20 0 q6 -4 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const BOOTJE = `<path d="M12 62 H88 Q82 82 50 82 Q18 82 12 62Z" fill="#ff7a59" ${LN}/><path d="M18 68 H82" stroke="#fff" stroke-width="3"/><path d="M60 60 L86 38" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M84 36 l8 -6 l2 4 l-7 6z" fill="#c98a4b" ${LN} stroke-width="1.8"/>${GOLF(88, 6, 94)}`;
  const KOMPAS = `<circle cx="50" cy="54" r="36" fill="#fff" ${LN} stroke-width="3"/><circle cx="50" cy="54" r="28" fill="#e9f6ff"/><path d="M50 22 V86 M18 54 H82" stroke="#bcd7ea" stroke-width="2"/><path d="M50 24 L57 54 L50 50 L43 54Z" fill="#ff5a5a" ${LN} stroke-width="1.8"/><path d="M50 84 L43 54 L50 58 L57 54Z" fill="#4a7bd8" ${LN} stroke-width="1.8"/><circle cx="50" cy="54" r="4" fill="${O}"/><text x="50" y="14" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="14" fill="${O}">N</text>`;
  const WOLK = `<path d="M18 70 a15 15 0 0 1 6 -29 a22 22 0 0 1 40 -8 a17 17 0 0 1 24 22 a12 12 0 0 1 -4 15Z" fill="#fff" ${LN}/><path d="M24 64 H82" stroke="#d6eefc" stroke-width="5" stroke-linecap="round"/>`;
  const SC = { palm: PALM, struik: STRUIK, steen: STEEN, bloem: BLOEM, gras: GRAS, vijver: VIJVER, kruis: KRUIS, kist: KIST, piramide: PIRAMIDE, boom: BOOM('#3fae3a', '#6fd352'), boom2: BOOM('#58c43f', '#8fe06a', '#ff7a59'), den: DEN, heuvel: HEUVEL, kasteel: KASTEEL, molen: MOLEN, klok: KLOK, vulkaan: VULKAAN,
    schip: SCHIP, walvis: WALVIS, eilandje: EILANDJE, vuurtoren: VUURTOREN, rots: ROTS, bootje: BOOTJE, kompas: KOMPAS, wolk: WOLK };
  const tekening = k => k === 'vis' || k === 'schildpad' ? Pic(k) : svg(SC[k]);
  const BOUWWERK = { rekenen: 'piramide', taal: 'kasteel', spelling: 'molen', engels: 'klok', wereld: 'vulkaan' };
  const LAND = [['boom', 64], ['struik', 48], ['heuvel', 110], ['palm', 68], ['bloem', 40], ['boom2', 58], ['steen', 40], ['den', 56], ['gras', 32], ['vijver', 72], ['struik', 52], ['bloem', 36], ['heuvel', 90], ['gras', 30], ['palm', 74]];
  const ZEE = [['schip', 104], ['eilandje', 84], ['walvis', 88], ['rots', 62], ['vuurtoren', 92], ['vis', 40], ['bootje', 60], ['eilandje', 76], ['schildpad', 46], ['rots', 54]];
  let S = null;

  const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };
  /* vaste "willekeur", zodat de kaart er elke keer hetzelfde uitziet */
  const rng = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  /* alle lessen per wereld. Elke wereld is een rond eiland; het pad kronkelt erover in grote bochten (y van boven) */
  const TOPB = 150, GAPI = 170, BOTB = 200;
  function bouw(p, W) {
    const A0 = Math.min(250, W * .28);
    const ws = SUBJECTS.map((s, wi) => {
      const ts = topicsFor(s.id, p.group), open = App.openTopics(ts, p);
      const nu = ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 1) || ts.find(t => open.has(t.id) && (p.stars[t.id] || 0) < 3);
      return { s, wi, ts, open, nu, h: Math.max(1, ts.length) * 74 + 210, got: ts.reduce((a, t) => a + (p.stars[t.id] || 0), 0), max: ts.length * 3 };
    });
    const H = TOPB + 170 + GAPI + ws.reduce((a, w) => a + w.h, 0) + (ws.length - 1) * GAPI + BOTB;
    let y = TOPB + 170 + GAPI;
    for (let i = ws.length - 1; i >= 0; i--) {
      const w = ws[i], kant = i % 2 ? 1 : -1, n = w.ts.length;
      w.yT = y; w.yB = y + w.h; y = w.yB + GAPI;
      const cx0 = W / 2 + kant * Math.max(0, (W - 2 * (A0 + 150)) / 2) * .8, p0 = w.yB - 75, p1 = w.yT + 75, K = Math.max(2, Math.round(n / 2.6)), fase = i * 1.3;
      w.cx = yy => cx0 + 34 * Math.sin(yy * .004 + fase);
      w.amp = yy => { const t = Math.max(0, Math.min(1, (p0 - yy) / (p0 - p1))); return A0 * Math.pow(4 * t * (1 - t), .4); };
      /* de kronkelende lijn over het eiland, en de lessen op gelijke afstand ervan */
      const P = [], L = [0], N = 400;
      for (let j = 0; j <= N; j++) { const t = j / N, yy = p0 + (p1 - p0) * t; P.push([w.cx(yy) + w.amp(yy) * Math.sin(Math.PI * K * t) * kant, yy]); if (j) L.push(L[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); }
      let j = 0;
      w.nodes = w.ts.map((t, k) => { const doel = L[N] * (k + .5) / n; while (j < N && L[j] < doel) j++;
        return { t, k, s: w.s, st: p.stars[t.id] || 0, dicht: !w.open.has(t.id), nu: w.nu && w.nu.id === t.id, prev: w.open.prev[t.id] || '', x: P[j][0], y: P[j][1] }; });
      w.start = [w.cx(w.yB - 40), w.yB - 40];
      w.bord = { x: W / 2 - kant * Math.min(230, W * .3), top: w.yB + ((i === 0 ? BOTB : GAPI) - 72) / 2 };
    }
    return { worlds: ws, H, spX: W / 2, spY: TOPB + 85 };
  }
  /* een vloeiende lijn door alle punten (open, of rond voor een eiland) */
  function lijn(P, dicht) {
    if (P.length < 2) return '';
    const n = P.length, at = i => dicht ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < (dicht ? n : n - 1); i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + (dicht ? 'Z' : '');
  }
  /* punten langs dezelfde lijn, om te weten waar het pad loopt */
  function punten(P, stap = 12) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      for (let j = 0; j < stap; j++) {
        const t = j / stap, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }

  function teken(p, W) {
    const K = bouw(p, W), { worlds, H, spX, spY } = K, r = rng(7);
    const all = worlds.flatMap(w => w.nodes), start = worlds[0].start, pts = [start, ...all.map(n => [n.x, n.y]), [spX, spY]];
    const ik = all.find(n => n.nu) || null;
    /* punten van het pad, op hoogte gesorteerd: om te kijken of iets op het pad staat */
    const pp = punten(pts).sort((a, b) => a[1] - b[1]);
    const eerste = y => { let lo = 0, hi = pp.length; while (lo < hi) { const m = (lo + hi) >> 1; if (pp[m][1] < y) lo = m + 1; else hi = m; } return lo; };
    const bijPad = (x1, x2, y1, y2, c) => { for (let i = eerste(y1 - c); i < pp.length && pp[i][1] <= y2 + c; i++) if (pp[i][0] > x1 - c && pp[i][0] < x2 + c) return true; return false; };

    /* de eilanden: een klein eiland met Spellen bovenaan, daaronder een rond eiland per wereld, met baaien en kapen */
    const isl = [{ yT: spY - 80, yB: spY + 80, F: 96, b: .4, cx: () => spX, amp: () => 0, in: [spX, spY] }];
    for (let i = worlds.length - 1; i >= 0; i--) { const w = worlds[i], ns = w.nodes; isl.push({ w, yT: w.yT, yB: w.yB, F: 92, b: 1.5, cx: w.cx, amp: w.amp, in: ns.length ? [ns[0].x, ns[0].y] : w.start, uit: ns.length ? [ns[ns.length - 1].x, ns[ns.length - 1].y] : [w.cx(w.yT), w.yT] }); }
    isl.forEach((I, k) => {
      const len = I.yB - I.yT, n = Math.max(10, Math.ceil(len / 14)); I.rows = []; I.dy = len / n;
      for (let j = 0; j <= n; j++) {
        const y = I.yT + j * I.dy, e = Math.pow(Math.min(1, Math.min(y - I.yT, I.yB - y) / 110), .55);
        const bl = (22 + 18 * Math.sin(y * .0062 + k * 1.9) + 12 * Math.sin(y * .019 + k * 3.1)) * I.b, br = (22 + 18 * Math.sin(y * .0057 + k * 2.7 + 2) + 12 * Math.sin(y * .017 + k * 1.3 + 1)) * I.b;
        const c = I.cx(y), a = I.amp(y);
        I.rows.push({ y, l: c - (a + I.F + bl) * e, r: c + (a + I.F + br) * e });
      }
      const rand = I.rows.map(o => [o.l, o.y]).concat(I.rows.slice(1, -1).reverse().map(o => [o.r, o.y]));
      I.d = lijn(rand, true);
    });
    const rij = (I, y) => { const j = Math.max(0, Math.min(I.rows.length - 1, (y - I.yT) / I.dy)), a = I.rows[Math.floor(j)], b = I.rows[Math.ceil(j)], f = j - Math.floor(j); return { l: a.l + (b.l - a.l) * f, r: a.r + (b.r - a.r) * f }; };
    const opGras = (x, y) => isl.some(I => y > I.yT + 14 && y < I.yB - 14 && (o => x > o.l + 18 && x < o.r - 18)(rij(I, y)));
    const inZee = (x, y) => !isl.some(I => y > I.yT - 34 && y < I.yB + 34 && (o => x > o.l - 36 && x < o.r + 36)(rij(I, y)));

    /* plekken die vrij moeten blijven: knoppen, namen, bordjes, start en einde */
    const vrij = [], LW = 116;
    all.forEach(n => {
      const lw = Math.min(LW, n.t.name.length * 6.4 + 20);
      vrij.push([n.x - 48, n.y - 60, n.x + 48, n.y + 36], [n.x - lw / 2, n.y + 36, n.x + lw / 2, n.y + (n.t.name.length * 6.4 + 20 > LW ? 90 : 72)]);
    });
    if (ik) vrij.push([ik.x - 34, ik.y - 124, ik.x + 34, ik.y - 40]);
    worlds.forEach(w => vrij.push([w.bord.x - 120, w.bord.top - 8, w.bord.x + 120, w.bord.top + 86]));
    vrij.push([start[0] - 50, start[1] - 80, start[0] + 50, start[1] + 30], [spX - 62, spY - 62, spX + 62, spY + 78]);
    const botst = (a, c) => vrij.some(b => a[0] < b[2] + c && a[2] > b[0] - c && a[1] < b[3] + c && a[3] > b[1] - c);
    const items = [];
    const zet = (kind, s, y0, y1, land, pogingen = 70) => {
      const hr = kind === 'wolk' ? .7 : 1;
      for (let t = 0; t < pogingen; t++) {
        const y = y0 + r() * Math.max(1, y1 - y0 - s * hr), x = land ? 6 + r() * (W - 12 - s) : -s * .25 + r() * (W - s * .5);
        const lichaam = [x + s * .14, y + s * hr * .3, x + s * .86, y + s * hr * .96];
        if (botst(lichaam, land ? 4 : 8) || bijPad(lichaam[0], lichaam[2], lichaam[1], lichaam[3], land ? 20 : 34)) continue;
        const ok = land ? opGras(x + s * .2, y + s * .95) && opGras(x + s * .8, y + s * .95) && opGras(x + s * .5, y + s * .45)
          : [[.15, .3], [.85, .3], [.15, .95], [.85, .95], [.5, .6]].every(([a, b]) => inZee(x + s * a, y + s * hr * b));
        if (!ok) continue;
        vrij.push(lichaam); items.push({ kind, x, y, s, hr }); return true;
      }
      return false;
    };
    /* op elk eiland: eerst het bouwwerk van de wereld, dan palmen, struiken en bloemen */
    let li = 0;
    isl.forEach(I => {
      if (!I.w) { zet('kist', 44, I.yT, I.yB, true, 60); zet('palm', 62, I.yT, I.yB, true, 60); return; }
      if (BOUWWERK[I.w.s.id]) zet(BOUWWERK[I.w.s.id], W > 700 ? 104 : 84, I.yT + 30, I.yB - 20, true, 300);
      /* dicht bos langs de kust: bomen, palmen en dennen die over elkaar heen staan */
      const bos = [];
      for (let y = I.yT + 30; y < I.yB - 8; y += W > 700 ? 17 : 20) for (const zij of [-1, 1]) {
        const o = rij(I, y), rand = zij < 0 ? o.l : o.r, s = Math.round((W > 700 ? 54 : 46) + r() * 18), diep = 4 + r() * (W > 700 ? 120 : 56);
        const cx = rand - zij * (diep + s * .3), x = cx - s / 2, top = y - s, lichaam = [x + s * .22, top + s * .25, x + s * .78, y];
        if (botst(lichaam, 2) || bijPad(lichaam[0], lichaam[2], lichaam[1], lichaam[3], 18) || !opGras(cx, y - 4)) continue;
        const kk = r(); bos.push({ kind: kk < .42 ? 'boom' : kk < .7 ? 'palm' : kk < .86 ? 'den' : 'boom2', x, y: top, s, hr: 1, lichaam });
      }
      bos.forEach(b => { items.push(b); vrij.push(b.lichaam); });
      const n = Math.round((I.yB - I.yT) / 46 * (W > 700 ? 1.5 : 1));
      for (let k = 0; k < n; k++) { const [kind, s] = LAND[li++ % LAND.length], band = (I.yB - I.yT) / n; zet(kind, W > 700 ? s : Math.round(s * .9), I.yT + band * k - 40, I.yT + band * (k + 1) + 40, true); }
    });
    /* in de zee: schepen, eilandjes, een walvis; bovenaan wolken en een kompas */
    zet('kompas', 70, 90, 300, false, 80);
    let zi = 0;
    for (let y = 120; y < H - 160; y += W > 700 ? 170 : 200) { for (let k = 0; k < (W > 700 ? 3 : 1); k++) { const [kind, s] = ZEE[zi++ % ZEE.length]; zet(kind, s, y, y + 300, false); } }
    const wolken = [[-34, -18, 150], [W * .42, 6, 120], [W - 120, -26, 160]];
    if (W > 700) wolken.push([W * .2, 30, 110], [W * .7, 24, 130]);
    const wolk = ([x, y, s]) => `<i class="gk2-sc gk2-wolk" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${s}px;height:${(s * .7).toFixed(0)}px">${tekening('wolk')}</i>`;
    const DOBBER = ['vis', 'schildpad', 'walvis', 'schip', 'bootje'];
    items.sort((a, b) => (a.y + a.s * a.hr) - (b.y + b.s * b.hr));
    const gebruikt = [...new Set(items.filter(it => !DOBBER.includes(it.kind)).map(it => it.kind))];
    const symbolen = gebruikt.map(k => `<symbol id="gk2s-${k}" viewBox="0 0 100 100" overflow="visible">${SC[k]}</symbol>`).join('');
    const inSvg = items.filter(it => !DOBBER.includes(it.kind)).map(it => `<use href="#gk2s-${it.kind}" x="${it.x.toFixed(0)}" y="${it.y.toFixed(0)}" width="${it.s}" height="${it.s}"/>`).join('');
    const tek = items.filter(it => DOBBER.includes(it.kind)).map(it => `<i class="gk2-sc dobber" style="left:${it.x.toFixed(0)}px;top:${it.y.toFixed(0)}px;width:${it.s}px;height:${it.s}px">${tekening(it.kind)}</i>`).join('');

    /* bruggetjes tussen de eilanden, van de laatste les van het ene eiland naar de eerste van het volgende */
    const brug = (boven, onder) => {
      const A = onder.uit, B = boven.in, y = (boven.yB + onder.yT) / 2, f = (A[1] - y) / Math.max(1, A[1] - B[1]), x = A[0] + (B[0] - A[0]) * f;
      const ang = -Math.atan2(A[0] - B[0], A[1] - B[1]), len = (onder.yT - boven.yB + 40) / Math.cos(ang);
      let plank = ''; for (let v = -len / 2; v < len / 2 - 6; v += 11) plank += `<rect x="-17" y="${v.toFixed(1)}" width="34" height="8.5" rx="2"/>`;
      const h2 = (len / 2 + 4).toFixed(1);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang * 180 / Math.PI).toFixed(1)})">
        <rect x="-20" y="${(-len / 2 + 6).toFixed(1)}" width="40" height="${len.toFixed(1)}" rx="6" fill="rgba(20,60,110,.2)"/>
        <g fill="#c98a4b" stroke="${O}" stroke-width="1.8">${plank}</g>
        <path d="M-20 -${h2} V${h2} M20 -${h2} V${h2}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M-20 -${h2} V${h2} M20 -${h2} V${h2}" stroke="#8a5a2b" stroke-width="3.5" stroke-linecap="round"/>
        ${[-1, 1].flatMap(a => [-1, 1].map(b => `<circle cx="${a * 20}" cy="${(b * (len / 2 + 2)).toFixed(1)}" r="5" fill="#8a5a2b" stroke="${O}" stroke-width="2"/>`)).join('')}</g>`;
    };
    const bruggen = isl.slice(1).map((I, k) => brug(isl[k], I)).join('');
    const vlekken = isl.map(I => { let o = ''; const n = Math.round((I.yB - I.yT) / 60); for (let k = 0; k < n; k++) { const y = I.yT + r() * (I.yB - I.yT), q = rij(I, y), x = q.l + r() * (q.r - q.l), licht = r() < .6;
      o += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(30 + r() * 60).toFixed(0)}" ry="${(16 + r() * 26).toFixed(0)}" fill="${licht ? '#b6f07c' : '#57b538'}" opacity="${licht ? .5 : .3}"/>`; } return o; }).join('');
    const eilanden = isl.map(I => `<path d="${I.d}" fill="#8fe7f3" stroke="#8fe7f3" stroke-width="78"/>`).join('') + isl.map(I => `<path d="${I.d}" fill="none" stroke="#c6f5fb" stroke-width="50"/>`).join('')
      + isl.map(I => `<path d="${I.d}" fill="none" stroke="#fff" stroke-width="38" opacity=".85"/>`).join('') + isl.map(I => `<path d="${I.d}" fill="url(#gk2gras)"/>`).join('')
      + `<g clip-path="url(#gk2land)">${isl.map(I => `<path d="${I.d}" fill="url(#gk2gp)"/>`).join('')}${vlekken}${isl.map(I => `<path d="${I.d}" fill="none" stroke="#2f8a2c" stroke-width="80" opacity=".22"/><path d="${I.d}" fill="none" stroke="#4fae34" stroke-width="38"/>`).join('')}</g>`
      + isl.map(I => `<path d="${I.d}" fill="none" stroke="#ffe28f" stroke-width="30"/>`).join('');
    /* open plekjes van zand onder elke les */
    const plekjes = all.map(n => `<ellipse cx="${n.x.toFixed(1)}" cy="${(n.y + 10).toFixed(1)}" rx="${n.nu ? 50 : 44}" ry="${n.nu ? 30 : 26}" fill="#ecd49a" stroke="#c9a35e" stroke-width="3"/>`).join('');

    const bord = w => `<div class="gk2-bord" style="left:${w.bord.x.toFixed(0)}px;top:${w.bord.top.toFixed(0)}px;--c:${w.s.color};--d:${shade(w.s.color, -45)}"><i>${Art.icons[w.s.id]}</i><span><b>${esc(w.s.name)}</b><small>${STER('#ffd32a')}${w.got} / ${w.max}</small></span></div>`;
    const knop = n => {
      const kl = n.dicht ? '#b7b2cc' : n.s.color;
      return `<a class="gk2-n ${n.dicht ? 'dicht' : ''} ${n.st === 3 ? 'goud' : ''} ${n.nu ? 'nu' : ''}" ${n.dicht ? `data-prev="${esc(n.prev)}" role="button"` : `href="#/play/${n.t.id}"`} draggable="false"
          style="left:${n.x.toFixed(1)}px;top:${n.y.toFixed(1)}px;--c:${kl};--l:${shade(kl, 60)};--d:${shade(kl, -60)}" aria-label="${esc(n.t.name)}${n.dicht ? ', nog dicht' : `, ${n.st} van 3 sterren`}">
          <span class="gk2-st">${[0, 1, 2].map(i => `<i class="s${i}">${STER(i < n.st ? '#ffd32a' : '#ffffff')}</i>`).join('')}</span>
          <span class="gk2-b">${n.dicht ? SLOT : `<b>${n.k + 1}</b>`}</span>
          <span class="gk2-naam o" style="max-width:${LW}px">${esc(n.t.name)}</span></a>`;
    };
    const d = lijn(pts);
    const html = `<svg class="gk2-pad" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <defs><radialGradient id="gk2gras" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#a8ea6c"/><stop offset=".75" stop-color="#7fd64c"/><stop offset="1" stop-color="#5fbf3a"/></radialGradient>
          <pattern id="gk2gp" width="46" height="38" patternUnits="userSpaceOnUse"><path d="M8 14 l-2 -6 M10 14 l1 -7 M12 14 l3 -5 M30 33 l-2 -6 M32 33 l1 -7 M34 33 l3 -5" stroke="#3f9e2e" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".5"/></pattern>
          ${symbolen}<clipPath id="gk2land">${isl.map(I => `<path d="${I.d}"/>`).join('')}</clipPath></defs>
        ${eilanden}
        <g clip-path="url(#gk2land)"><path d="${d}" fill="none" stroke="#c9a35e" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#ecd49a" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#d6b574" stroke-width="4.5" stroke-dasharray="1 15" stroke-linecap="round" transform="translate(-5 2)"/>
        <path d="${d}" fill="none" stroke="#fff6d8" stroke-width="3" stroke-dasharray="1 21" stroke-linecap="round" transform="translate(5 -2)"/></g>
        ${plekjes}${bruggen}${inSvg}</svg>
      ${tek}${wolken.map(wolk).join('')}${worlds.map(bord).join('')}
      <div class="gk2-start" style="left:${start[0].toFixed(0)}px;top:${start[1].toFixed(0)}px">${Art.owl('happy', 70)}<span>Start</span></div>
      <a class="gk2-eind" href="#/games" draggable="false" style="left:${spX}px;top:${spY}px"><i>${Art.icons.spellen}</i><span>Spellen</span></a>
      ${all.map(knop).join('')}
      ${ik ? `<div class="gk2-ik o" style="left:${ik.x.toFixed(1)}px;top:${(ik.y - 70).toFixed(1)}px">${Art.kid(p.look, 54)}</div>` : ''}`;
    return { html, H, ik };
  }

  function open(herstel, meteen) {
    const p = Store.profile; if (!p || S) return;
    const ov = h(`<div class="gk2" role="dialog" aria-modal="true" aria-label="Kaart">
      <div class="gk2-scroll"><div class="gk2-sizer"><div class="gk2-map"></div></div></div>
      <button class="gk2-x" aria-label="Kaart sluiten">${X}</button></div>`);
    document.body.appendChild(ov); document.body.classList.add('gk-on');
    const sc = $('.gk2-scroll', ov), sizer = $('.gk2-sizer', ov), map = $('.gk2-map', ov);
    S = { ov, sc, sizer, map, z: 1, W: 0, H: 0, minz: MINZ };
    function render() {
      /* de kaart is minstens zo breed als het eiland; op een telefoon schuif je ook opzij, of zoom je uit tot alles past */
      S.W = Math.max(sc.clientWidth, 760); S.minz = Math.min(MINZ, sc.clientWidth / S.W); const r = teken(p, S.W); S.H = r.H; S.ik = r.ik;
      map.innerHTML = r.html; map.style.width = S.W + 'px'; map.style.height = S.H + 'px'; size();
    }
    function size() {
      const w = S.W * S.z, hh = S.H * S.z;
      sizer.style.width = Math.max(w, sc.clientWidth) + 'px'; sizer.style.height = hh + 'px';
      map.style.transform = `translate(${Math.max(0, (sc.clientWidth - w) / 2)}px, 0) scale(${S.z})`;
    }
    /* zoomen rond een punt op het scherm: wat onder je vingers staat, blijft daar staan */
    function zoom(nz, cx, cy) {
      nz = Math.min(MAXZ, Math.max(S.minz, nz)); if (Math.abs(nz - S.z) < .001) return;
      const r = sc.getBoundingClientRect(); cx = cx === undefined ? r.width / 2 : cx - r.left; cy = cy === undefined ? r.height / 2 : cy - r.top;
      const off = z => Math.max(0, (sc.clientWidth - S.W * z) / 2);
      const mx = (sc.scrollLeft + cx - off(S.z)) / S.z, my = (sc.scrollTop + cy) / S.z;
      S.z = nz; size();
      sc.scrollLeft = mx * nz + off(nz) - cx; sc.scrollTop = my * nz - cy;
    }
    const naarIk = smooth => { const y = S.ik ? S.ik.y : S.H - 300; sc.scrollTo({ top: y * S.z - sc.clientHeight * .55, left: S.ik ? S.ik.x * S.z - sc.clientWidth / 2 : 0, behavior: smooth ? 'smooth' : 'auto' }); };
    render();
    if (herstel && herstel.z) { S.z = Math.min(MAXZ, Math.max(S.minz, herstel.z)); size(); sc.scrollTop = herstel.top; sc.scrollLeft = herstel.left; }
    else { if (sc.clientWidth < S.W) { S.z = .85; size(); } naarIk(false); }
    /* terug uit een les: de kaart staat er meteen, zonder in te faden */
    if (meteen) ov.classList.add('meteen', 'in'); else requestAnimationFrame(() => ov.classList.add('in'));

    /* knijpen om te zoomen (twee vingers); met één vinger scroll je gewoon */
    let pinch = null;
    sc.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: S.z }; } }, { passive: true });
    sc.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || !pinch || !S) return; e.preventDefault();
      const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      zoom(pinch.z * d / pinch.d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    }, { passive: false });
    sc.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; });
    ['gesturestart', 'gesturechange'].forEach(n => ov.addEventListener(n, e => e.preventDefault()));
    sc.addEventListener('wheel', e => { if (!e.ctrlKey || !S) return; e.preventDefault(); zoom(S.z * Math.exp(-e.deltaY * .01), e.clientX, e.clientY); }, { passive: false });

    /* tikken op een les, een opdracht of het einde */
    ov.addEventListener('click', e => {
      if (!S) return;
      const a = e.target.closest('a[href]');
      if (a && ov.contains(a)) { e.preventDefault(); Sound.click(); return go(a.getAttribute('href')); }
      const d = e.target.closest('.gk2-n.dicht');
      if (d) { if (Sound.bad) Sound.bad(); toast(d.dataset.prev ? `Haal eerst een ster bij "${d.dataset.prev}"` : 'Deze les is nog dicht', 2600); d.classList.remove('wiebel'); void d.offsetWidth; d.classList.add('wiebel'); }
    });
    ov.addEventListener('dragstart', e => e.preventDefault());
    $('.gk2-x', ov).onclick = e => { e.stopPropagation(); Sound.click(); close(); };
    S.key = e => { if (e.key === 'Escape') close(); };
    let rt; S.res = () => { clearTimeout(rt); rt = setTimeout(() => { if (!S) return; const f = sc.scrollTop / Math.max(1, S.H * S.z); render(); sc.scrollTop = f * S.H * S.z; }, 150); };
    S.hash = () => { if (S && S.blijf && /^#\/home/.test(location.hash)) { S.blijf = false; return; } close(); };
    addEventListener('keydown', S.key); addEventListener('resize', S.res); addEventListener('hashchange', S.hash);
  }
  /* uit de kaart naar een les: onthoud waar je was, dan kom je na de les weer terug op de kaart */
  const TERUG = 'slimzy-kaart-terug';
  function go(href) {
    if (S) try { sessionStorage.setItem(TERUG, JSON.stringify({ t: Date.now(), top: S.sc.scrollTop, left: S.sc.scrollLeft, z: S.z })); } catch (e) { }
    close(); if (href) App.go(href);
  }
  const terug = () => { try { const v = JSON.parse(sessionStorage.getItem(TERUG) || 'null'); return v && Date.now() - v.t < 3 * 3600e3 ? v : null; } catch (e) { return null; } };
  function close() {
    if (!S) return; const { ov } = S;
    removeEventListener('keydown', S.key); removeEventListener('resize', S.res); removeEventListener('hashchange', S.hash);
    S = null; document.body.classList.remove('gk-on');
    ov.classList.remove('in'); ov.classList.add('uit'); setTimeout(() => ov.remove(), 260);
  }

  /* op het beginscherm: tik op de kaart (of op de knop) en de grote kaart gaat open */
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments), w = $('.map-wrap', m); if (!w || !Store.profile) return r;
    w.insertAdjacentHTML('beforeend', `<button class="map-groot" aria-label="Grote kaart openen">${GROOT}<span>Kaart</span></button>`);
    w.classList.add('map-tik');
    const st = terug();
    if (st) { try { sessionStorage.removeItem(TERUG); } catch (e) { } if (!S) open(st, true); }
    const touch = matchMedia('(pointer: coarse)').matches;
    w.addEventListener('click', e => {
      /* met de muis ga je op een eiland meteen naar het vak; met je vinger opent de grote kaart */
      if (!touch && e.target.closest('.isl') && !e.target.closest('.map-groot')) return;
      e.preventDefault(); e.stopPropagation(); Sound.click(); open();
    }, true);
    const old = this.cleanup;
    this.cleanup = () => { if (old) old(); close(); };
    return r;
  };
  /* terug uit een les die je op de kaart koos: niet naar het vak, maar weer naar de kaart */
  const _go = App.go;
  App.go = function (hh) {
    /* stoppen met een les die je op de kaart koos: in een keer naar de kaart, zonder eerst het vak of het beginscherm */
    if (typeof hh === 'string' && hh.startsWith('#/subject/')) {
      const st = terug();
      if (st) { try { sessionStorage.removeItem(TERUG); } catch (e) { } if (!S) open(st, true); if (S) S.blijf = true; hh = '#/home'; }
    }
    return _go.call(this, hh);
  };
  const _vak = App.vSubject;
  App.vSubject = function () {
    const st = terug();
    if (st) {
      /* de kaart gaat meteen open; het beginscherm komt er onzichtbaar achter */
      try { sessionStorage.removeItem(TERUG); } catch (e) { }
      if (!S) open(st, true); if (S) S.blijf = true;
      return this.go('#/home');
    }
    return _vak.apply(this, arguments);
  };
  return { open, close };
})();

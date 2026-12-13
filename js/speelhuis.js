/* Slimzy – Het Speelhuis: een gezellige online plek om te ontspannen met vrienden.
   - Je koopt speeltijd met munten die je verdient door te oefenen (zo blijft schermtijd beperkt en leer je eerst).
   - Je loopt met je eigen figuur door vier kamers (woonkamer, speelkamer, disco en tuin), schuin van boven gezien.
     Je doet dingen (op de bank, tv kijken, glijbaan, ballenbak, dansen, trampoline, schommel, ijsje)
     en praat met de anderen in de chat. Door een deur ga je naar een andere kamer.
   - Schelden mag niet: wie scheldt, wordt eruit gezet en mag een dag (24 uur) niet meer in het Speelhuis.
     Telefoonnummers, e-mailadressen en links worden niet verstuurd.
   - Elk kind heeft een eigen huis met een vaste code (en QR-code) die altijd hetzelfde blijft. Je breidt je huis uit
     door kamers te kopen. Dezelfde code is ook je vriendcode.
   - Vrienden: voeg een vriend toe met zijn of haar code, of tik in het Speelhuis op iemand. De ander moet ja zeggen.
     Je ziet welke vrienden online zijn en of ze in een huis zijn, en je kunt ze uitnodigen in het huis waar je bent.
   - Ouders kunnen het Speelhuis of de chat uitzetten in het ouderportaal.
   De apparaten praten rechtstreeks met elkaar (PeerJS), net als bij Samen spelen en de klas.
   Routes: #/speelhuis (tijd kopen, huis maken of naar een vriend)  ·  #/speelhuis/huis (in het huis)  ·  #/speelhuis/<code> */
const Speelhuis = (() => {
  const PREFIX = 'slimzy-huis-', MAX = 10, DAY = 864e5;
  const BUY = [[5, 20], [10, 35], [15, 50]]; /* [minuten, munten] */
  const peerOpts = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('slimzy-peer') || '{}'); } catch (e) { } return { debug: 0, ...o }; };
  const link = code => (/claude/.test(location.hostname) && (window.SLIMZY_CONFIG || {}).publicUrl ? window.SLIMZY_CONFIG.publicUrl : location.href.split('#')[0]) + '#/speelhuis/' + code;
  const S = () => Store.data.settings || {};
  const on = () => S().speelhuis !== false && typeof Peer !== 'undefined';
  const chatOn = () => S().speelhuisChat !== false;

  /* ---------- tijd en straf (per kind) ---------- */
  const H = p => (p.huis = p.huis || { left: 0, ban: 0 });
  const banned = p => H(p).ban > Date.now();
  const banLeft = p => { const ms = H(p).ban - Date.now(), h = Math.ceil(ms / 36e5); return h <= 1 ? 'minder dan een uur' : `${h} uur`; };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

  /* ---------- scheldfilter ---------- */
  /* lange woorden tellen ook midden in een woord (kankerweer), korte alleen als los woord */
  const BAD_IN = ['kanker', 'kenker', 'kanka', 'kankr', 'tering', 'tyfus', 'tiefus', 'tyfes', 'klootzak', 'kutwijf', 'kuthoer', 'neuk', 'godver', 'godsamme', 'verdomme', 'klere', 'pleuris', 'debiel', 'achterlijk', 'flikker', 'slet', 'teef', 'eikel', 'trut', 'sukkel', 'idioot', 'dombo', 'mafkees', 'oetlul', 'stommerd', 'rotzak', 'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'pussy', 'retard', 'stfu', 'kahba', 'sharmuta', 'dikzak', 'vetzak', 'lelijkerd', 'loser', 'kutje', 'lullo'];
  const BAD_WORD = ['kk', 'kkr', 'kut', 'lul', 'pik', 'hoer', 'hoeren', 'hoertje', 'wtf', 'mongool', 'mongol', 'mongooltje', 'kech', 'dick', 'hou je bek', 'houd je bek', 'kop dicht', 'rot op', 'rot toch op', 'oprotten', 'tyf op', 'tief op', 'flikker op', 'kanker op'];
  const norm = s => String(s || '').toLowerCase()
    .replace(/[0]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/8/g, 'b')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');
  const squash = s => s.replace(/(.)\1+/g, '$1');
  const BAD_SQ = BAD_IN.map(squash);
  function isBad(text) {
    const raw = norm(text).split(/[^a-z]+/).filter(Boolean);
    /* losse letters aan elkaar plakken: "k a n k e r" telt ook */
    const words = []; let run = '';
    raw.forEach(w => { if (w.length === 1) run += w; else { if (run) words.push(run); run = ''; words.push(w); } }); if (run) words.push(run);
    if (words.some(w => BAD_SQ.some(b => squash(w).includes(b)))) return true;
    const phrase = ' ' + words.join(' ') + ' ', phraseSq = ' ' + words.map(squash).join(' ') + ' ';
    if (BAD_WORD.some(w => phrase.includes(' ' + w + ' ') || phraseSq.includes(' ' + squash(w) + ' '))) return true;
    if (/ (je|jij|jou|jullie|ga) (dood|kapot)\b/.test(phrase) || / (jij|je|jullie) (bent|gaat|gaan) (dood|kapot)\b/.test(phrase) || / ik (maak|sla|schop) je/.test(phrase)) return true;
    return false;
  }
  /* persoonlijke gegevens niet delen */
  const isPrivate = t => /\d[\d\s-]{5,}\d/.test(t) || /@|https?:|www\.|\.(nl|com|be|net|org)\b|instagram|insta\b|snap(chat)?\b|tiktok|whatsapp|discord|adres|straat\b|woon ?ik/i.test(t);

  /* ---------- de wereld: kamers in schuin bovenaanzicht (isometrisch) ----------
     Elke kamer is 10 bij 10 vakjes. Een punt in de kamer is (x, y, z): x en y in vakjes, z in pixels omhoog.
     Je loopt van vakje naar vakje (ook schuin) en gaat door een deur naar een andere kamer. */
  const TW = 32, TH = 16, OX = 400, OY = 170, WW = 800, WH = 520, N = 10, WALL = 150, SPEED = 3.4;
  const P = (x, y, z = 0) => [OX + (x - y) * TW, OY + (x + y) * TH - z];
  const r1 = n => Math.round(n * 10) / 10;
  const pt = (x, y, z = 0) => P(x, y, z).map(r1).join(',');
  const pts = a => a.map(q => pt(...q)).join(' ');
  const OL = 'stroke="#2d2550" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const OL1 = 'stroke="#2d2550" stroke-width="1.5" stroke-linejoin="round"';
  const poly = (a, f, e = '') => `<polygon points="${pts(a)}" fill="${f}" ${OL} ${e}/>`;
  const flat = (a, f, e = '') => `<polygon points="${pts(a)}" fill="${f}" ${e}/>`;
  const quadA = (x, y, w, d, z) => [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]];
  const quad = (x, y, w, d, z, f, e) => poly(quadA(x, y, w, d, z), f, e);
  /* een vlak dat naar voren-links kijkt (y vast, zoals de rechtermuur) en een vlak naar voren-rechts (x vast, zoals de linkermuur) */
  const faceY = (x0, x1, y, z0, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const faceX = (x, y0, y1, z0, z1) => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]];
  const box = (x, y, w, d, z, h, c, e = '') => `<g ${e}>${poly(faceY(x, x + w, y + d, z, z + h), shade(c, -10))}${poly(faceX(x + w, y, y + d, z, z + h), shade(c, -22))}${quad(x, y, w, d, z + h, c)}</g>`;
  const ell = (x, y, z, r, f, e = '') => { const [cx, cy] = P(x, y, z); return `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r * 45.25)}" ry="${r1(r * 22.6)}" fill="${f}" ${e || OL}/>`; };
  const cyl = (x, y, z, r, h, c) => { const [cx, cb] = P(x, y, z), ct = cb - h, rx = r1(r * 45.25), ry = r1(r * 22.6); return `<path d="M${r1(cx - rx)} ${r1(ct)} V${r1(cb)} A${rx} ${ry} 0 0 0 ${r1(cx + rx)} ${r1(cb)} V${r1(ct)}Z" fill="${shade(c, -16)}" ${OL}/><ellipse cx="${r1(cx)}" cy="${r1(ct)}" rx="${rx}" ry="${ry}" fill="${c}" ${OL}/>`; };
  const ln = (a, b, st = OL) => `<path d="M${pt(...a)} L${pt(...b)}" fill="none" ${st}/>`;
  const rail = (a, b, c, w = 4) => ln(a, b, `stroke="#2d2550" stroke-width="${w + 3}" stroke-linecap="round"`) + ln(a, b, `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
  const at = (x, y, z, inner, e = '') => { const [X, Y] = P(x, y, z); return `<g transform="translate(${r1(X)} ${r1(Y)})" ${e}>${inner}</g>`; };
  /* plat tekenen op een muur of zijvlak: 'l' = vlak met vaste x (linkermuur), 'r' = vlak met vaste y (rechtermuur) */
  const onWall = (side, x, y, z, inner, e = '') => { const [X, Y] = P(x, y, z); return `<g transform="matrix(1 ${side === 'l' ? -0.5 : 0.5} 0 1 ${r1(X)} ${r1(Y)})" ${e}>${inner}</g>`; };
  const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const WOOD = '#b07a4c', DISCO = ['#ff6b6b', '#4c9aff', '#ffd32a', '#a259ff', '#2ecc71', '#ff8fc7'];

  /* ramen, schilderijen en andere dingen op de muren */
  const windowL = (a, b, z0 = 58, z1 = 124) => poly(faceX(0, a, b, z0, z1), '#bfe9ff') + flat(faceX(0, a + .1, (a + b) / 2, z0 + 34, z1 - 6), '#e4f7ff') + ln([0, (a + b) / 2, z0], [0, (a + b) / 2, z1]) + ln([0, a, (z0 + z1) / 2], [0, b, (z0 + z1) / 2]) + poly(faceX(0, a - .25, a + .15, z0 - 10, z1 + 8), '#ff9ec4') + poly(faceX(0, b - .15, b + .25, z0 - 10, z1 + 8), '#ff9ec4') + box(0, a - .1, .22, b - a + .2, z0 - 8, 5, '#ffffff');
  const windowR = (a, b, z0 = 58, z1 = 124, bloem) => poly(faceY(a, b, 0, z0, z1), '#bfe9ff') + flat(faceY((a + b) / 2, b - .1, 0, z0 + 34, z1 - 6), '#e4f7ff') + ln([(a + b) / 2, 0, z0], [(a + b) / 2, 0, z1]) + ln([a, 0, (z0 + z1) / 2], [b, 0, (z0 + z1) / 2]) + box(a - .1, 0, b - a + .2, .22, z0 - 8, 5, '#ffffff')
    + (bloem ? box(a, 0, b - a, .3, z0 - 22, 14, '#c0392b') + Array.from({ length: 5 }, (_, i) => at(a + .2 + i * (b - a - .4) / 4, .15, z0 - 8, `<circle r="5" fill="${['#ff8fc7', '#ffd32a', '#fff'][i % 3]}" ${OL1}/>`)).join('') : '');
  const sign = (side, x, y, z, text, cls = 'sh-sign') => onWall(side, x, y, z, `<rect x="${-text.length * 4.2 - 9}" y="-12" width="${text.length * 8.4 + 18}" height="22" rx="8" fill="#fff" ${OL}/><text x="0" y="4" text-anchor="middle" class="${cls}">${text}</text>`);
  const star = (r, c) => `<path d="M0 ${-r} L${r * .29} ${-r * .4} L${r * .95} ${-r * .31} L${r * .47} ${r * .15} L${r * .59} ${r * .81} L0 ${r * .5} L${-r * .59} ${r * .81} L${-r * .47} ${r * .15} L${-r * .95} ${-r * .31} L${-r * .29} ${-r * .4}Z" fill="${c}" ${OL1}/>`;

  /* ---------- meubels en speeldingen ---------- */
  const DRAW = {
    plant: ({ x, y }) => { const [cx, cy] = P(x + .5, y + .5, 22); return cyl(x + .5, y + .5, 0, .24, 22, '#ff6b6b') + `<g class="sh-sway">${[-52, -26, 0, 26, 52].map((a, i) => `<ellipse cx="${r1(cx)}" cy="${r1(cy - 20)}" rx="7" ry="${i % 2 ? 17 : 22}" fill="${i % 2 ? '#48c96a' : '#2ecc71'}" ${OL} transform="rotate(${a} ${r1(cx)} ${r1(cy)})"/>`).join('')}</g>`; },
    bank: ({ x, y, w, c }) => { let s = box(x, y, w, .38, 0, 46, shade(c, -4)) + box(x, y, .24, 1, 0, 30, shade(c, -8)) + box(x + .24, y + .38, w - .48, .62, 0, 18, c); const cw = (w - .56) / w; for (let i = 0; i < w; i++) s += box(x + .28 + i * cw, y + .42, cw - .06, .52, 18, 7, shade(c, 14)); return s + box(x + w - .24, y, .24, 1, 0, 30, shade(c, -8)); },
    lounge: ({ x, y, d, c }) => { let s = box(x, y, .38, d, 0, 46, shade(c, -4)) + box(x, y, 1, .24, 0, 30, shade(c, -8)) + box(x + .38, y + .24, .62, d - .48, 0, 18, c); const cd = (d - .56) / d; for (let i = 0; i < d; i++) s += box(x + .42, y + .28 + i * cd, .52, cd - .06, 18, 7, shade(c, 14)); return s + box(x, y + d - .24, 1, .24, 0, 30, shade(c, -8)); },
    lamp: ({ x, y }) => { const [cx, cy] = P(x + .5, y + .5, 84); return `<circle class="sh-glow" cx="${r1(cx)}" cy="${r1(cy - 10)}" r="50" fill="#fff3a0" opacity=".3"/>` + ell(x + .5, y + .5, 0, .22, '#8a84b0') + box(x + .46, y + .46, .08, .08, 0, 84, '#8a84b0') + `<path d="M${r1(cx - 22)} ${r1(cy + 2)} L${r1(cx + 22)} ${r1(cy + 2)} L${r1(cx + 13)} ${r1(cy - 26)} L${r1(cx - 13)} ${r1(cy - 26)}Z" fill="#ffe066" ${OL}/><path d="M${r1(cx - 14)} ${r1(cy - 4)} L${r1(cx - 9)} ${r1(cy - 20)}" stroke="#fff" stroke-width="3" opacity=".6"/>`; },
    haard: ({ x, y, w }) => { const [cx, cy] = P(x + w / 2, y + .5, 6); let s = box(x, y, w, .5, 0, 76, '#e0896a'); for (let z = 14; z < 76; z += 14) s += ln([x, y + .5, z], [x + w, y + .5, z], 'stroke="#c46f52" stroke-width="1.5"'); return s + poly(faceY(x + .35, x + w - .35, y + .5, 4, 50), '#2d2550') + `<g transform="translate(${r1(cx)} ${r1(cy)})"><rect x="-16" y="-7" width="32" height="7" rx="3" fill="#8d5a2b" ${OL1}/><path class="sh-fire" d="M-14 -5 C-18 -20 -6 -22 -4 -36 C4 -24 8 -30 8 -42 C18 -28 18 -16 14 -5Z" fill="#ff9f43"/><path class="sh-fire f2" d="M-7 -5 C-9 -14 -2 -16 0 -26 C5 -16 9 -12 7 -5Z" fill="#ffe066"/></g>`
      + box(x - .06, y, w + .12, .62, 76, 7, '#a8734a') + cyl(x + .4, y + .3, 83, .07, 16, '#ffffff') + cyl(x + .7, y + .3, 83, .07, 11, '#ffffff') + at(x + .4, y + .3, 101, '<path class="sh-fire" d="M0 0 C-3 -4 0 -8 0 -10 C2 -7 3 -4 0 0Z" fill="#ff9f43"/>') + at(x + .7, y + .3, 96, '<path class="sh-fire f2" d="M0 0 C-3 -4 0 -8 0 -10 C2 -7 3 -4 0 0Z" fill="#ff9f43"/>') + box(x + 1.2, y + .15, .5, .3, 83, 22, '#4c9aff') + at(x + 1.45, y + .45, 93, '<circle r="5" fill="#ffd32a" stroke="#2d2550" stroke-width="1.5"/>'); },
    tafel: ({ x, y, w, d }) => { const L = (a, b) => box(a, b, .1, .1, 0, 22, '#8d5a2b'); return L(x + .15, y + .15) + L(x + w - .25, y + .15) + L(x + .15, y + d - .25) + L(x + w - .25, y + d - .25) + box(x + .06, y + .06, w - .12, d - .12, 22, 6, WOOD) + ell(x + w / 2 + .2, y + d / 2, 28, .3, '#fff') + at(x + w / 2 + .2, y + d / 2, 30, '<circle cx="-8" cy="-1" r="5" fill="#d9a05b" stroke="#2d2550" stroke-width="1.5"/><circle cx="4" cy="-3" r="5" fill="#d9a05b" stroke="#2d2550" stroke-width="1.5"/><circle cx="-2" cy="3" r="5" fill="#d9a05b" stroke="#2d2550" stroke-width="1.5"/>') + cyl(x + .45, y + .45, 28, .1, 14, '#4c9aff'); },
    zitzak: ({ x, y, c }) => at(x + .5, y + .5, 0, `<path d="M-27 -2 C-30 -26 -12 -34 2 -32 C18 -32 30 -22 27 -2 C20 8 -20 8 -27 -2Z" fill="${c}" ${OL}/><path d="M-14 -14 C-6 -8 8 -8 16 -14" fill="none" stroke="${shade(c, -18)}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-10" cy="-24" rx="6" ry="3" fill="#fff" opacity=".5"/>`),
    kast: ({ x, y, d }) => {
      const X = x + .5; let s = box(x, y, .5, d, 0, 106, '#a8734a');
      [10, 44, 78].forEach((z, r) => {
        s += flat(faceX(X, y + .06, y + d - .06, z - 3, z + 27), '#6e4a2c');
        let g = y + .1, k = r * 3;
        while (g < y + d - .22) { const bw = .1 + ((k * 7) % 3) * .03, h = 17 + ((k * 5) % 3) * 4; s += flat(faceX(X, g, g + bw, z, z + h), DISCO[k % 6], OL1); g += bw + .025; k++; }
      });
      return s;
    },
    kat: ({ x, y }) => at(x + .5, y + .5, 0, `<ellipse cx="0" cy="-2" rx="27" ry="10" fill="#a259ff" ${OL}/><path class="sh-tail" d="M16 -10 C30 -12 32 -24 24 -27" fill="none" stroke="#2d2550" stroke-width="8" stroke-linecap="round"/><path class="sh-tail" d="M16 -10 C30 -12 32 -24 24 -27" fill="none" stroke="#ffb020" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="3" cy="-12" rx="17" ry="10" fill="#ffb020" ${OL}/><path d="M-21 -23 L-19 -34 L-12 -27Z M-12 -27 L-8 -35 L-4 -26Z" fill="#ffb020" ${OL}/><circle cx="-12" cy="-18" r="9.5" fill="#ffb020" ${OL}/><path d="M-18 -18 q2 2 4 0 M-11 -18 q2 2 4 0" fill="none" stroke="#2d2550" stroke-width="1.6" stroke-linecap="round"/><text class="sh-zz" x="-4" y="-34">z</text><text class="sh-zz z2" x="4" y="-42">z</text>`),
    arcade: ({ x, y }) => { const X = x + .62; return box(x, y + .05, .62, .9, 0, 98, '#6c4ef2') + poly(faceX(X, y + .1, y + .9, 88, 98), '#ffd32a') + poly(faceX(X, y + .18, y + .82, 52, 84), '#2d2550') + flat(faceX(X, y + .24, y + .76, 56, 80), '#4c9aff', 'class="sh-arc"') + onWall('l', X, y + .5, 68, `<path d="M-6 -2 h4 v-4 h4 v4 h4 v6 h-12z" fill="#fff"/><circle cx="12" cy="-6" r="2.5" fill="#ffd32a"/>`) + box(X, y + .14, .22, .72, 40, 6, '#a259ff') + ell(X + .11, y + .32, 46, .05, '#ff6b6b') + ell(X + .11, y + .5, 46, .05, '#ffd32a') + ln([X + .12, y + .72, 46], [X + .12, y + .72, 58], 'stroke="#2d2550" stroke-width="3"') + ell(X + .12, y + .72, 58, .06, '#ff6b6b'); },
    glijbaan: ({ x, y, d }) => { const post = (a, b) => box(a, b, .1, .1, 0, 80, '#ff6b6b'); let s = post(x + .1, y) + post(x + .8, y); for (let z = 14; z < 76; z += 14) s += ln([x + .15, y + .05, z], [x + .85, y + .05, z], 'stroke="#2d2550" stroke-width="3"'); s += box(x + .06, y, .88, .5, 74, 6, '#4c9aff'); s += poly([[x + .2, y + .5, 80], [x + .8, y + .5, 80], [x + .8, y + d - .05, 4], [x + .2, y + d - .05, 4]], '#ffd32a') + flat([[x + .4, y + .5, 80], [x + .55, y + .5, 80], [x + .55, y + d - .05, 4], [x + .4, y + d - .05, 4]], '#fff3a0'); return s + rail([x + .18, y + .5, 90], [x + .18, y + d - .05, 12], '#ff6b6b') + rail([x + .82, y + .5, 90], [x + .82, y + d - .05, 12], '#ff6b6b'); },
    aquarium: ({ x, y, w }) => {
      let s = box(x, y, w, .6, 0, 34, '#a8734a');
      s += flat(faceY(x, x + w, y + .6, 34, 84), '#5cc8ff', 'opacity=".9"') + flat(faceX(x + w, y, y + .6, 34, 84), '#3fb2ee', 'opacity=".9"') + flat(quadA(x, y, w, .6, 84), '#a8e4ff');
      [[x + .3, '#2ecc71'], [x + 1.5, '#48c96a'], [x + 1.7, '#2ecc71']].forEach(([g, c]) => s += at(g, y + .6, 34, `<path class="sh-sway" d="M0 0 C-6 -10 6 -18 0 -30" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`));
      [[x + .5, 58, '#ff9f43', 0], [x + 1.1, 70, '#ffd32a', 2], [x + .8, 46, '#ff8fc7', 4]].forEach(([g, z, c, dl]) => s += at(g, y + .6, z, `<g class="sh-fish" style="animation-delay:-${dl}s"><path d="M-8 0 C-4 -6 4 -6 8 0 C4 6 -4 6 -8 0Z M7 0 L13 -5 L13 5Z" fill="${c}" ${OL1}/><circle cx="-4" cy="-1" r="1.2" fill="#2d2550"/></g>`));
      s += at(x + 1.4, y + .6, 40, '<circle class="sh-bel" r="2.5" fill="none" stroke="#fff" stroke-width="1.5"/><circle class="sh-bel b2" cx="4" r="2" fill="none" stroke="#fff" stroke-width="1.5"/>');
      return s + poly(faceY(x, x + w, y + .6, 34, 84), 'none') + poly(faceX(x + w, y, y + .6, 34, 84), 'none') + box(x - .03, y - .03, w + .06, .66, 84, 5, '#2d2550');
    },
    ballenbak: ({ x, y, w, d }) => {
      const C = '#4c9aff', rnd2 = seeded(7); let s = box(x, y, w, .15, 0, 24, C) + box(x, y + .15, .15, d - .15, 0, 24, C) + flat(quadA(x + .15, y + .15, w - .3, d - .3, 12), '#ffe7f1');
      const balls = Array.from({ length: 46 }, () => [x + .25 + rnd2() * (w - .5), y + .25 + rnd2() * (d - .5), 12 + rnd2() * 9, DISCO[Math.floor(rnd2() * 6)]]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      s += balls.map(([gx, gy, z, c], i) => at(gx, gy, z, `<circle r="6.5" fill="${c}" ${OL1} ${i % 5 === 0 ? 'class="sh-ball"' : ''}/><circle cx="-2" cy="-2" r="1.8" fill="#fff" opacity=".7"/>`)).join('');
      return s + box(x + w - .15, y, .15, d, 0, 24, C) + box(x, y + d - .15, w - .15, .15, 0, 24, C);
    },
    paard: ({ x, y }) => at(x + .5, y + .5, 0, `<g class="sh-rockh"><path d="M-30 -6 Q0 10 30 -6" fill="none" stroke="#2d2550" stroke-width="8" stroke-linecap="round"/><path d="M-30 -6 Q0 10 30 -6" fill="none" stroke="#ff6b6b" stroke-width="4.5" stroke-linecap="round"/><path d="M-13 0 L-9 -20 M13 0 L9 -20" stroke="#2d2550" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="-24" rx="20" ry="11" fill="#fff" ${OL}/><path d="M-20 -26 C-28 -24 -30 -14 -26 -10" fill="none" stroke="#ff9ec4" stroke-width="5" stroke-linecap="round"/><path d="M10 -28 C14 -44 22 -50 30 -46 C35 -42 31 -35 22 -33Z" fill="#fff" ${OL}/><path d="M13 -42 C9 -36 8 -32 10 -27" fill="none" stroke="#ff9ec4" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="-43" r="1.8" fill="#2d2550"/><ellipse cx="-2" cy="-34" rx="9" ry="4" fill="#ff6b6b" ${OL}/></g>`),
    beer: ({ x, y }) => { const b = '#c68642'; return at(x + .5, y + .5, 0, `<ellipse cx="0" cy="-20" rx="18" ry="20" fill="${b}" ${OL}/><ellipse cx="0" cy="-16" rx="10" ry="11" fill="#f3c999"/><circle cx="-14" cy="-4" r="7" fill="${b}" ${OL}/><circle cx="14" cy="-4" r="7" fill="${b}" ${OL}/><circle cx="-13" cy="-58" r="7" fill="${b}" ${OL}/><circle cx="13" cy="-58" r="7" fill="${b}" ${OL}/><circle cx="0" cy="-48" r="15" fill="${b}" ${OL}/><ellipse cx="0" cy="-43" rx="6" ry="4.5" fill="#f3c999"/><circle cx="0" cy="-45" r="2" fill="#2d2550"/><circle cx="-6" cy="-51" r="1.8" fill="#2d2550"/><circle cx="6" cy="-51" r="1.8" fill="#2d2550"/><path d="M-9 -35 L0 -31 L-9 -27Z M9 -35 L0 -31 L9 -27Z" fill="#ff5fa2" ${OL1}/>`); },
    speaker: ({ x, y }) => { const [cx, cy] = P(x + .5, y + .82, 0); return box(x + .15, y + .15, .7, .67, 0, 80, '#2d2550') + `<circle class="sh-bass" cx="${r1(cx)}" cy="${r1(cy - 26)}" r="12" fill="#5a4e8c" ${OL}/><circle cx="${r1(cx)}" cy="${r1(cy - 26)}" r="4" fill="#2d2550"/><circle class="sh-bass" cx="${r1(cx)}" cy="${r1(cy - 58)}" r="8" fill="#5a4e8c" ${OL}/>` + ell(x + .5, y + .48, 80, .12, '#ff5fa2', 'class="sh-neon"'); },
    dj: ({ x, y, w }) => {
      let s = box(x, y, w, .8, 0, 42, '#3b2f6b');
      ['#ff5fa2', '#4c9aff', '#ffd32a'].forEach((c, i) => s += flat(faceY(x + .15, x + w - .15, y + .8, 8 + i * 10, 12 + i * 10), c, `class="sh-neon" style="animation-delay:${i * .3}s"`));
      [x + .7, x + w - .7].forEach(g => { const [cx, cy] = P(g, y + .4, 42), rx = 13.6, ry = 6.8; s += ell(g, y + .4, 42, .3, '#2d2550') + ell(g, y + .4, 42.5, .1, '#ff5fa2') + `<circle r="2.2" fill="#fff"><animateMotion dur="1s" repeatCount="indefinite" path="M${r1(cx + rx)} ${r1(cy)} A${rx} ${ry} 0 1 1 ${r1(cx - rx)} ${r1(cy)} A${rx} ${ry} 0 1 1 ${r1(cx + rx)} ${r1(cy)}"/></circle>`; });
      return s + box(x + w / 2 - .2, y + .2, .4, .4, 42, 5, '#6c4ef2') + at(x + w / 2, y + .4, 48, '<circle cx="-5" r="2" fill="#2ecc71"/><circle cx="1" r="2" fill="#ffd32a" class="sh-neon"/><circle cx="7" r="2" fill="#ff6b6b"/>');
    },
    vloer: ({ x, y, w, d }) => flat(quadA(x, y, w, d, 0), 'rgba(255,255,255,.01)'),
    discobal: () => { const X = 400, Y = 96; return `<path d="M${X} 0 V${Y - 22}" stroke="#2d2550" stroke-width="2"/><g class="sh-dball"><circle cx="${X}" cy="${Y}" r="22" fill="#d6d9ff" ${OL}/><path d="M${X - 22} ${Y} H${X + 22} M${X - 19} ${Y - 11} H${X + 19} M${X - 19} ${Y + 11} H${X + 19} M${X} ${Y - 22} V${Y + 22} M${X - 11} ${Y - 19} Q${X - 17} ${Y} ${X - 11} ${Y + 19} M${X + 11} ${Y - 19} Q${X + 17} ${Y} ${X + 11} ${Y + 19}" stroke="#9498d8" stroke-width="1.5" fill="none"/><circle cx="${X - 8}" cy="${Y - 9}" r="5" fill="#fff" opacity=".85"/></g>${[[-34, -6, 0], [30, 14, .4], [-18, 30, .8], [26, -24, 1.2]].map(([a, b, dl]) => `<g transform="translate(${X + a} ${Y + b})"><g class="sh-spark" style="animation-delay:${dl}s">${star(6, '#fff')}</g></g>`).join('')}`; },
    boom: ({ x, y }) => { const [cx, cy] = P(x + .5, y + .5, 66); return ell(x + .5, y + .5, 0, .5, 'rgba(45,37,80,.18)', 'stroke="none"') + box(x + .4, y + .4, .2, .2, 0, 72, '#8d5a2b') + `<g class="sh-sway slow"><circle cx="${r1(cx - 26)}" cy="${r1(cy - 8)}" r="30" fill="#3cb45a" ${OL}/><circle cx="${r1(cx + 26)}" cy="${r1(cy - 10)}" r="30" fill="#3cb45a" ${OL}/><circle cx="${r1(cx)}" cy="${r1(cy - 36)}" r="36" fill="#48c96a" ${OL}/><circle cx="${r1(cx - 4)}" cy="${r1(cy - 6)}" r="24" fill="#48c96a"/><circle cx="${r1(cx - 14)}" cy="${r1(cy - 46)}" r="9" fill="#7ee08e" opacity=".7"/>${[[-22, -16], [18, -28], [4, -2], [28, -4]].map(([a, b]) => `<circle cx="${r1(cx + a)}" cy="${r1(cy + b)}" r="5" fill="#ff6b6b" ${OL1}/>`).join('')}</g>`; },
    tramp: ({ x, y }) => { const cx = x + 1, cy = y + 1; let s = ell(cx, cy, 0, .9, 'rgba(45,37,80,.18)', 'stroke="none"'); [[-.68, 0], [0, -.68], [.68, 0], [0, .68]].forEach(([a, b]) => s += ln([cx + a, cy + b, 0], [cx + a, cy + b, 14], 'stroke="#2d2550" stroke-width="3.5" stroke-linecap="round"')); return s + ell(cx, cy, 14, .98, '#4c9aff') + ell(cx, cy, 15, .74, '#2d2550') + ell(cx, cy, 15.5, .5, '#3d3270', 'stroke="none"'); },
    schommel: ({ x, y }) => { const c = '#ff6b6b', [ox, oy] = P(x + .5, y + .5, 110); let s = rail([x, y + .1, 0], [x, y + .5, 112], c) + rail([x, y + .9, 0], [x, y + .5, 112], c) + rail([x, y + .5, 112], [x + 1, y + .5, 112], c); s += `<g class="sh-swing" style="transform-origin:${r1(ox)}px ${r1(oy)}px">${ln([x + .3, y + .5, 110], [x + .3, y + .5, 22])}${ln([x + .7, y + .5, 110], [x + .7, y + .5, 22])}${box(x + .22, y + .38, .56, .24, 18, 4, '#ffd32a')}</g>`; return s + rail([x + 1, y + .1, 0], [x + 1, y + .5, 112], c) + rail([x + 1, y + .9, 0], [x + 1, y + .5, 112], c); },
    ijskar: ({ x, y, w }) => {
      let s = box(x + .1, y + .1, w - .2, .75, 10, 44, '#ffffff');
      for (let i = 0; i < 4; i++) s += flat(faceY(x + .18 + i * .42, x + .38 + i * .42, y + .85, 14, 50), '#ff9ec4');
      s += sign('r', x + w / 2, y + .85, 34, 'IJS');
      [x + .4, x + w - .4].forEach(g => s += at(g, y + .85, 9, `<circle r="10" fill="#fff" ${OL}/><circle r="3" fill="#2d2550"/>`));
      s += ln([x + .2, y + .5, 54], [x + .2, y + .5, 100], 'stroke="#2d2550" stroke-width="3"') + ln([x + w - .2, y + .5, 54], [x + w - .2, y + .5, 100], 'stroke="#2d2550" stroke-width="3"');
      s += at(x + .6, y + .45, 54, `<path d="M-6 0 L0 16 L6 0Z" fill="#f4c27a" ${OL1} transform="translate(0 -10)"/><circle cy="-12" r="7" fill="#ff9ec4" ${OL1}/>`) + at(x + 1.1, y + .45, 54, `<path d="M-6 0 L0 16 L6 0Z" fill="#f4c27a" ${OL1} transform="translate(0 -10)"/><circle cy="-12" r="7" fill="#7ee08e" ${OL1}/>`) + at(x + 1.5, y + .45, 54, `<path d="M-6 0 L0 16 L6 0Z" fill="#f4c27a" ${OL1} transform="translate(0 -10)"/><circle cy="-12" r="7" fill="#ffe066" ${OL1}/>`);
      for (let i = 0; i < 6; i++) s += at(x + (i + .5) * w / 6, y + .95, 100, `<circle r="7" fill="${i % 2 ? '#fff' : '#ff6b6b'}" ${OL}/>`);
      return s + box(x, y + .05, w, .9, 100, 8, '#ff6b6b');
    },
    bad: ({ x, y }) => { const cx = x + 1, cy = y + 1, [X, Y] = P(cx, cy, 10); return cyl(cx, cy, 0, .95, 10, '#ff9ec4') + ell(cx, cy, 10, .8, '#5cc8ff') + `<ellipse class="sh-rip" cx="${r1(X - 10)}" cy="${r1(Y)}" rx="18" ry="9" fill="none" stroke="#fff" stroke-width="2"/><ellipse class="sh-rip r2" cx="${r1(X + 12)}" cy="${r1(Y + 4)}" rx="18" ry="9" fill="none" stroke="#fff" stroke-width="2"/><g transform="translate(${r1(X + 16)} ${r1(Y - 4)})"><g class="sh-duck"><path d="M-9 0 C-10 -8 6 -8 8 -2 C10 4 -6 6 -9 0Z" fill="#ffd32a" ${OL1}/><circle cx="4" cy="-8" r="5" fill="#ffd32a" ${OL1}/><path d="M8 -8 l5 1 l-5 2Z" fill="#ff9f43"/><circle cx="5" cy="-9" r="1" fill="#2d2550"/></g></g>`; },
    vlinder: () => [['#ff8fc7', 'M560 250 C640 190 700 290 640 330 C580 370 500 290 560 250Z', 11], ['#ffd32a', 'M230 300 C290 240 360 320 300 360 C240 400 170 340 230 300Z', 14]].map(([c, p, d]) => `<g><animateMotion dur="${d}s" repeatCount="indefinite" path="${p}"/><g class="sh-bfly"><ellipse cx="-5" cy="-2" rx="6" ry="7" fill="${c}" ${OL1}/><ellipse cx="5" cy="-2" rx="6" ry="7" fill="${c}" ${OL1}/></g><ellipse rx="1.6" ry="6" fill="#2d2550"/></g>`).join('')
  };

  /* ---------- de kamers ---------- */
  const ROOMS = {
    kamer: {
      name: 'Woonkamer', wl: '#ffe3c2', wr: '#ffd6aa', cap: '#fff4e6', edge: '#c98b4e',
      tile: (x, y) => (x + y) % 2 ? '#eab97c' : '#e2ad6c',
      doors: [{ side: 'l', at: 7, to: 'tuin' }, { side: 'r', at: 8, to: 'speel' }],
      deco: () => {
        let s = '';
        for (let i = 0; i < N; i++) s += flat(faceX(0, i + .25, i + .55, 10, WALL), '#ffeed8') + flat(faceY(i + .45, i + .75, 0, 10, WALL), '#ffe3c2');
        s += windowL(1.1, 3.1);
        s += poly(faceX(0, 4.1, 6.1, 50, 104), '#2d2550') + flat(faceX(0, 4.25, 5.95, 56, 98), '#4c9aff', 'class="sh-tv"') + onWall('l', 0, 5.1, 77, '<circle cx="-6" cy="-2" r="6" fill="#ffd32a"/><path d="M-20 12 L-8 2 L2 10 L12 0 L24 12Z" fill="#2ecc71"/>') + flat(faceX(0, 5.2, 5.8, 86, 96), '#fff', 'opacity=".25"');
        s += poly(faceY(1.9, 4.1, 0, 74, 120), '#fff') + flat(faceY(2.05, 3.95, 0, 80, 114), '#bfe9ff') + onWall('r', 3, 0, 92, '<circle cx="-10" cy="-8" r="6" fill="#ffd32a"/><path d="M-30 12 C-14 -6 0 4 6 -2 C14 -8 24 4 30 12Z" fill="#48c96a"/>');
        s += onWall('r', 5.9, 0, 126, `<circle r="11" fill="#fff" ${OL}/><path d="M0 0 V-7 M0 0 L5 2" stroke="#2d2550" stroke-width="2" stroke-linecap="round"/>`);
        s += quad(1.3, 1.4, 3.4, 2.6, .5, '#ff9ec4') + flat(quadA(1.55, 1.65, 2.9, 2.1, .6), 'none', 'stroke="#fff" stroke-width="3" opacity=".7"');
        return s;
      },
      items: [
        { k: 'plant', x: 0, y: 0 },
        { k: 'bank', x: 2, y: 0, w: 2, c: '#6c4ef2', seat: 1, name: 'Op de bank zitten', spots: [{ t: [2, 0], act: 'zit', at: [2.5, .62, 18] }, { t: [3, 0], act: 'zit', at: [3.5, .62, 18] }] },
        { k: 'lamp', x: 4, y: 0 },
        { k: 'haard', x: 5, y: 0, w: 2 },
        { k: 'plant', x: 9, y: 0 },
        { k: 'tafel', x: 2, y: 2, w: 2, d: 1 },
        { k: 'zitzak', x: 2, y: 5, c: '#ff6b6b', seat: 1, name: 'Tv kijken', spots: [{ t: [2, 5], act: 'kijk', at: [2.5, 5.5, 8] }] },
        { k: 'zitzak', x: 2, y: 6, c: '#2ecc71', seat: 1, name: 'Tv kijken', spots: [{ t: [2, 6], act: 'kijk', at: [2.5, 6.5, 8] }] },
        { k: 'kast', x: 0, y: 8, d: 2, name: 'Een boek lezen', spots: [{ t: [1, 8], act: 'lees' }, { t: [1, 9], act: 'lees' }] },
        { k: 'kat', x: 6, y: 5 }
      ]
    },
    speel: {
      name: 'Speelkamer', wl: '#bfe6ff', wr: '#a9dcff', cap: '#eaf7ff', edge: '#7a6bd0',
      tile: (x, y) => ['#ffc2da', '#b5e2ff', '#fff0a6', '#c4efaa'][(x * 3 + y * 2) % 4],
      doors: [{ side: 'l', at: 7, to: 'kamer' }, { side: 'r', at: 7, to: 'disco' }],
      deco: () => {
        let s = '';
        [[1.5, 120, '#ffd32a'], [3.3, 96, '#ff8fc7'], [5.2, 128, '#fff'], [8.8, 112, '#ffd32a']].forEach(([g, z, c]) => s += onWall('l', 0, g, z, star(9, c)));
        [[.8, 128, '#ff8fc7'], [5.8, 116, '#fff'], [9.3, 126, '#ffd32a']].forEach(([g, z, c]) => s += onWall('r', g, 0, z, star(9, c)));
        s += windowR(1.2, 3.2, 62, 120);
        s += poly(faceX(0, 4.2, 5.8, 62, 112), '#fff') + onWall('l', 0, 5, 87, `<text x="0" y="8" text-anchor="middle" class="sh-abc">ABC</text>`);
        const rnd2 = seeded(3); [[7.6, 2.4], [8.3, 4.6], [3.6, 8.2], [1.2, 6.4]].forEach(([gx, gy]) => s += box(gx, gy, .3, .3, 0, 14, DISCO[Math.floor(rnd2() * 6)]));
        return s;
      },
      items: [
        { k: 'arcade', x: 0, y: 2, name: 'Een spelletje spelen', spots: [{ t: [1, 2], act: 'game' }] },
        { k: 'glijbaan', x: 2, y: 3, d: 3, seat: 1, name: 'Van de glijbaan', spots: [{ t: [2, 4], act: 'glij', glide: [[2.5, 3.4, 82], [2.5, 5.85, 6]] }] },
        { k: 'aquarium', x: 4, y: 0, w: 2, name: 'Naar de vissen kijken', spots: [{ t: [4, 1], act: 'kijk' }, { t: [5, 1], act: 'kijk' }] },
        { k: 'ballenbak', x: 5, y: 5, w: 3, d: 3, flat: 1, area: 'bal', name: 'In de ballenbak' },
        { k: 'paard', x: 8, y: 2, seat: 1, name: 'Hobbelen', spots: [{ t: [8, 2], act: 'hobbel', at: [8.5, 2.5, 18] }] },
        { k: 'beer', x: 0, y: 9 }
      ]
    },
    disco: {
      name: 'Disco', wl: '#3b2f6b', wr: '#32285d', cap: '#4b3f86', edge: '#211a40', dark: 1,
      tile: (x, y) => x >= 2 && x < 8 && y >= 2 && y < 8 ? [DISCO[(x * 2 + y) % 4], `class="sh-dt" style="animation-delay:${-((x + y) % 4) * .6}s"`] : ((x + y) % 2 ? '#2d2550' : '#352a60'),
      doors: [{ side: 'l', at: 7, to: 'speel' }],
      deco: () => {
        let s = '';
        ['#ff5fa2', '#4c9aff', '#ffd32a'].forEach((c, i) => s += flat(faceX(0, 0, N, 24 + i * 8, 27 + i * 8), c, `class="sh-neon" style="animation-delay:${i * .4}s"`) + flat(faceY(0, N, 0, 24 + i * 8, 27 + i * 8), c, `class="sh-neon" style="animation-delay:${i * .4}s"`));
        s += onWall('r', 5.1, 0, 108, '<text x="0" y="0" text-anchor="middle" class="sh-neon-t">DISCO</text>');
        const rnd2 = seeded(5); for (let i = 0; i < 14; i++) s += (i % 2 ? onWall('l', 0, .4 + rnd2() * 9.2, 60 + rnd2() * 80, `<circle r="2" fill="#fff" class="sh-spark" style="animation-delay:${rnd2() * 2}s"/>`) : onWall('r', .4 + rnd2() * 9.2, 0, 60 + rnd2() * 80, `<circle r="2" fill="#fff" class="sh-spark" style="animation-delay:${rnd2() * 2}s"/>`));
        [[2.5, 6.5, '#ff5fa2', 0], [6.5, 3, '#4c9aff', 1.3], [5, 7.5, '#ffd32a', 2.6], [7.2, 6.8, '#2ecc71', .7]].forEach(([gx, gy, c, dl]) => { const [a, b] = P(gx - .7, gy, 0), [cx, cy] = P(gx + .7, gy, 0); s += `<polygon class="sh-beam" style="animation-delay:-${dl}s" points="400,96 ${r1(a)},${r1(b)} ${r1(cx)},${r1(cy)}" fill="${c}" opacity=".16"/>`; });
        return s;
      },
      items: [
        { k: 'speaker', x: 1, y: 0 },
        { k: 'dj', x: 3, y: 0, w: 3, name: 'DJ zijn', spots: [{ t: [4, 1], act: 'dj' }] },
        { k: 'speaker', x: 8, y: 0 },
        { k: 'vloer', x: 2, y: 2, w: 6, d: 6, flat: 1, area: 'dans', name: 'Dansen' },
        { k: 'lounge', x: 0, y: 3, d: 2, c: '#a259ff', seat: 1, name: 'Even zitten', spots: [{ t: [0, 3], act: 'zit', at: [.66, 3.5, 18] }, { t: [0, 4], act: 'zit', at: [.66, 4.5, 18] }] },
        { k: 'discobal', top: 1 }
      ]
    },
    tuin: {
      name: 'Tuin', wr: '#f6a986', cap: '#c0392b', edge: '#6aa84f', garden: 1,
      tile: (x, y) => (x + y) % 2 ? '#8fd46b' : '#86cb62',
      doors: [{ side: 'r', at: 7, to: 'kamer' }],
      deco: () => {
        let s = '';
        for (let z = 18; z < WALL; z += 18) s += ln([0, 0, z], [N, 0, z], 'stroke="#e38c69" stroke-width="1.5"');
        s += windowR(1.4, 3.2, 62, 122, 1) + windowR(4.2, 6, 62, 122, 1);
        [[7.5, 1.6], [7, 2.7], [6.2, 3.6]].forEach(([gx, gy]) => s += ell(gx, gy, .5, .26, '#c9c3dc', OL1));
        const rnd2 = seeded(11); [[9.4, 1.5], [9.5, 3.2], [3.6, 9.4], [8.6, 9.3], [9.2, 7.8], [6.8, 9.5], [4.4, 1.2]].forEach(([gx, gy]) => { for (let i = 0; i < 3; i++) s += at(gx + (rnd2() - .5) * .4, gy + (rnd2() - .5) * .4, 0, `<path d="M0 0 V-10" stroke="#2e9e4f" stroke-width="2"/><circle cy="-12" r="4.5" fill="${['#ff8fc7', '#ffd32a', '#fff', '#a259ff'][Math.floor(rnd2() * 4)]}" ${OL1}/><circle cy="-12" r="1.5" fill="#ff9f43"/>`); });
        return s;
      },
      items: [
        { k: 'boom', x: 1, y: 1 },
        { k: 'tramp', x: 2, y: 4, w: 2, d: 2, flat: 1, name: 'Trampolinespringen', spots: [{ t: [2, 4], act: 'spring', at: [3, 5, 16] }] },
        { k: 'schommel', x: 6, y: 2, seat: 1, name: 'Schommelen', spots: [{ t: [6, 2], act: 'schommel', at: [6.5, 2.5, 22] }] },
        { k: 'ijskar', x: 7, y: 5, w: 2, name: 'Een ijsje halen', spots: [{ t: [7, 6], act: 'ijs' }, { t: [8, 6], act: 'ijs' }] },
        { k: 'bad', x: 4, y: 7, w: 2, d: 2, flat: 1, area: 'zwem', name: 'Pootjebaden' },
        { k: 'lounge', x: 0, y: 5, d: 2, c: '#c98b4e', seat: 1, name: 'Op het bankje zitten', spots: [{ t: [0, 5], act: 'zit', at: [.66, 5.5, 18] }, { t: [0, 6], act: 'zit', at: [.66, 6.5, 18] }] },
        { k: 'vlinder', top: 1 }
      ]
    }
  };
  /* ---------- extra kamers: te koop met munten, en elke dag een nieuwe ---------- */
  const W1 = '#ffffff';
  Object.assign(DRAW, {
    snoepauto: ({ x, y }) => cyl(x + .5, y + .5, 0, .26, 30, '#ff6b6b') + at(x + .5, y + .5, 30, `<circle cy="-20" r="21" fill="#e8f7ff" ${OL}/>${[[-8, -12], [2, -9], [10, -14], [-12, -22], [-2, -20], [8, -24], [-6, -30], [4, -31], [13, -23]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="4.5" fill="${DISCO[i % 6]}" ${OL1}/>`).join('')}<path d="M-12 -30 q5 -8 13 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cy="-40" rx="11" ry="5" fill="#ff6b6b" ${OL}/><circle cy="-46" r="4" fill="#ffd32a" ${OL1}/>`) + at(x + .5, y + .76, 14, `<rect x="-5" y="-5" width="10" height="9" rx="2" fill="#ffd32a" ${OL1}/>`),
    lolly: ({ x, y, c = '#ff5fa2' }) => rail([x + .5, y + .5, 0], [x + .5, y + .5, 78], W1, 4) + at(x + .5, y + .5, 92, `<g class="sh-sway"><circle r="21" fill="${c}" ${OL}/><circle r="15" fill="#fff"/><circle r="10" fill="${c}"/><circle r="5" fill="#fff"/><path d="M-8 -14 q6 -4 12 -2" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>`),
    taart: it => { const { x, y, w } = it, L = (a, b) => box(a, b, .1, .1, 0, 22, '#8d5a2b'); return L(x + .15, y + .15) + L(x + w - .25, y + .15) + L(x + .15, y + .75) + L(x + w - .25, y + .75) + box(x + .06, y + .06, w - .12, .88, 22, 6, '#ffe7f1') + cyl(x + w / 2, y + .5, 28, .42, 16, '#ff9ec4') + cyl(x + w / 2, y + .5, 44, .28, 12, '#fff6fa') + at(x + w / 2, y + .5, 56, `<rect x="-9" y="-12" width="4" height="12" fill="#4c9aff"/><rect x="-2" y="-14" width="4" height="14" fill="#ffd32a"/><rect x="5" y="-12" width="4" height="12" fill="#2ecc71"/><path class="sh-fire" d="M-7 -12 c-3 -4 0 -8 0 -9 c2 3 3 6 0 9Z M0 -14 c-3 -4 0 -8 0 -9 c2 3 3 6 0 9Z M7 -12 c-3 -4 0 -8 0 -9 c2 3 3 6 0 9Z" fill="#ff9f43"/>`) + at(x + w / 2 + .2, y + .9, 34, `<circle r="4" fill="#ff6b6b" ${OL1}/>`); },
    stuur: ({ x, y, w }) => { let s = poly(faceY(x + .2, x + w - .2, 0, 60, 128), '#0f1530') + onWall('r', x + w / 2, 0, 94, `<circle cx="-30" cy="-14" r="2" fill="#fff"/><circle cx="24" cy="-24" r="1.5" fill="#fff"/><circle cx="34" cy="8" r="2" fill="#fff"/><circle cx="-12" cy="16" r="1.5" fill="#fff"/><circle cx="6" cy="0" r="14" fill="#ff9f43" ${OL}/><ellipse cx="6" cy="0" rx="24" ry="5" fill="none" stroke="#ffd32a" stroke-width="3"/>`); s += box(x, y, w, .7, 0, 40, '#5a6a9a'); [['#2ecc71', 'sh-arc'], ['#4c9aff', 'sh-tv'], ['#ff6b6b', 'sh-arc']].forEach(([c, k], i) => s += flat(faceY(x + .2 + i, x + .85 + i, y + .7, 14, 32), c, `class="${k}" style="animation-delay:-${i * .5}s"`)); for (let i = 0; i < 6; i++) s += ell(x + .3 + i * (w - .6) / 5, y + .35, 40, .06, DISCO[i], `class="sh-neon" style="animation-delay:-${i * .3}s" ${OL1}`); return s; },
    teleport: ({ x, y }) => cyl(x + .5, y + .5, 0, .44, 6, '#8a84b0') + ell(x + .5, y + .5, 6, .34, '#7fd3ff', 'class="sh-glow"') + at(x + .5, y + .5, 6, `<path class="sh-beamv" d="M-15 0 L-10 -80 L10 -80 L15 0Z" fill="#7fd3ff" opacity=".35"/><g class="sh-spark">${star(4, '#fff')}</g>`),
    robot: ({ x, y }) => at(x + .5, y + .5, 0, `<rect x="-10" y="-14" width="7" height="14" rx="3" fill="#8a93b8" ${OL1}/><rect x="3" y="-14" width="7" height="14" rx="3" fill="#8a93b8" ${OL1}/><rect x="-14" y="-38" width="28" height="26" rx="7" fill="#b8c0e0" ${OL}/><circle cy="-25" r="5" fill="#ff5fa2" class="sh-neon"/><rect x="-12" y="-60" width="24" height="20" rx="6" fill="#d6dbf2" ${OL}/><circle cx="-5" cy="-50" r="3.5" fill="#4c9aff" class="sh-neon"/><circle cx="5" cy="-50" r="3.5" fill="#4c9aff" class="sh-neon"/><path d="M0 -60 V-68" stroke="#2d2550" stroke-width="2"/><circle cy="-70" r="3.5" fill="#ff6b6b" ${OL1} class="sh-neon"/>`),
    palm: ({ x, y }) => at(x + .5, y + .5, 0, `<path d="M0 0 C4 -30 2 -60 12 -92" fill="none" stroke="#2d2550" stroke-width="11" stroke-linecap="round"/><path d="M0 0 C4 -30 2 -60 12 -92" fill="none" stroke="#b07a4c" stroke-width="7" stroke-linecap="round"/><g class="sh-sway slow">${[-165, -125, -60, -15, 25, 160].map(a => { const r = a * Math.PI / 180, cx = r1(12 + Math.cos(r) * 24), cy = r1(-86 + Math.sin(r) * 12); return `<ellipse cx="${cx}" cy="${cy}" rx="26" ry="7" fill="${a % 2 ? '#2ecc71' : '#48c96a'}" ${OL} transform="rotate(${a < -90 || a > 90 ? a + 180 + 20 : a + 20} ${cx} ${cy})"/>`; }).join('')}<circle cx="8" cy="-86" r="5" fill="#8d5a2b" ${OL1}/><circle cx="16" cy="-85" r="5" fill="#8d5a2b" ${OL1}/></g>`),
    parasol: ({ x, y }) => ln([x + .5, y + .5, 0], [x + .5, y + .5, 86], 'stroke="#2d2550" stroke-width="3"') + at(x + .5, y + .5, 86, `<path d="M-40 6 Q0 -40 40 6Z" fill="#ff6b6b"/><path d="M-14 -12 Q0 -36 14 -12 L8 8 L-8 8Z" fill="#fff"/><path d="M-40 6 Q0 -40 40 6Z" fill="none" ${OL}/><path d="M-40 6 Q-28 12 -16 6 Q-4 12 8 6 Q20 12 32 6 Q36 10 40 6" fill="#ff6b6b" ${OL}/>`),
    handdoek: ({ x, y, d, c }) => quad(x + .12, y + .06, .76, d - .12, 1, c) + [.3, .55, .8].map(f => flat(quadA(x + .12, y + .06 + (d - .12) * f, .76, .08, 1.5), '#fff')).join(''),
    zandkasteel: ({ x, y }) => { const S = '#f0c96a'; return box(x + .15, y + .15, .7, .7, 0, 18, S) + box(x + .15, y + .15, .22, .22, 18, 20, S) + box(x + .63, y + .15, .22, .22, 18, 20, S) + box(x + .15, y + .63, .22, .22, 18, 20, S) + box(x + .63, y + .63, .22, .22, 18, 20, S) + ln([x + .74, y + .74, 38], [x + .74, y + .74, 58], 'stroke="#2d2550" stroke-width="2"') + at(x + .74, y + .74, 58, `<path d="M0 0 L12 4 L0 8Z" fill="#ff6b6b" ${OL1}/>`); },
    strandbal: ({ x, y }) => at(x + .5, y + .5, 14, `<circle r="14" fill="#fff" ${OL}/><path d="M0 -14 A14 14 0 0 1 12 7 L0 0Z" fill="#ff6b6b"/><path d="M0 0 L-12 7 A14 14 0 0 1 0 -14Z" fill="#4c9aff"/><path d="M0 0 L12 7 A14 14 0 0 1 -12 7Z" fill="#ffd32a"/><circle r="14" fill="none" ${OL}/><circle cx="-5" cy="-6" r="3" fill="#fff" opacity=".7"/>`),
    tent: ({ x, y }) => { const c = '#ff9f43'; return poly([[x, y, 0], [x + 2, y, 0], [x + 2, y + 1, 64], [x, y + 1, 64]], shade(c, 10)) + poly([[x, y + 1, 64], [x + 2, y + 1, 64], [x + 2, y + 2, 0], [x, y + 2, 0]], c) + poly([[x + 2, y, 0], [x + 2, y + 2, 0], [x + 2, y + 1, 64]], shade(c, -18)) + flat([[x + 2, y + .6, 0], [x + 2, y + 1.4, 0], [x + 2, y + 1, 42]], '#2d2550') + ln([x + 2, y + 1, 64], [x + 2, y + 1, 76], 'stroke="#2d2550" stroke-width="2.5"') + at(x + 2, y + 1, 76, `<path d="M0 0 L12 4 L0 8Z" fill="#ffd32a" ${OL1}/>`); },
    vuur: ({ x, y }) => { const [cx, cy] = P(x + .5, y + .5, 0); return `<circle class="sh-glow" cx="${r1(cx)}" cy="${r1(cy - 14)}" r="54" fill="#ffb020" opacity=".25"/>` + at(x + .5, y + .5, 0, `${Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return `<ellipse cx="${r1(Math.cos(a) * 20)}" cy="${r1(Math.sin(a) * 10)}" rx="7" ry="5" fill="#9aa3c7" ${OL1}/>`; }).join('')}<rect x="-16" y="-6" width="32" height="7" rx="3" fill="#8d5a2b" ${OL1} transform="rotate(14)"/><rect x="-16" y="-6" width="32" height="7" rx="3" fill="#a8734a" ${OL1} transform="rotate(-14)"/><path class="sh-fire" d="M-14 -2 C-18 -20 -6 -24 -4 -40 C4 -26 8 -32 8 -46 C20 -30 18 -14 14 -2Z" fill="#ff9f43" ${OL1}/><path class="sh-fire f2" d="M-7 -2 C-9 -14 -2 -16 0 -28 C5 -18 9 -12 7 -2Z" fill="#ffe066"/>`); },
    boomstam: ({ x, y }) => box(x + .12, y + .3, .76, .4, 0, 16, '#8d5a2b') + at(x + .88, y + .5, 8, `<ellipse rx="5" ry="8" fill="#d9a05b" ${OL1} transform="skewY(30)"/>`),
    troon: ({ x, y }) => box(x + .1, y, .8, .22, 0, 86, '#ffd32a') + at(x + .5, y + .22, 92, `<path d="M-14 0 L-14 -12 L-7 -5 L0 -16 L7 -5 L14 -12 L14 0Z" fill="#ffd32a" ${OL}/>`) + at(x + .5, y + .22, 64, `<circle r="6" fill="#4c9aff" ${OL1}/>`) + box(x + .05, y + .2, .15, .72, 0, 40, '#ffd32a') + box(x + .2, y + .22, .6, .7, 0, 24, '#c0392b') + box(x + .8, y + .2, .15, .72, 0, 40, '#ffd32a'),
    harnas: ({ x, y }) => at(x + .5, y + .5, 0, `<ellipse rx="16" ry="6" fill="#5e6380" ${OL1}/><rect x="-9" y="-30" width="7" height="30" rx="3" fill="#b8c0e0" ${OL1}/><rect x="2" y="-30" width="7" height="30" rx="3" fill="#b8c0e0" ${OL1}/><rect x="-14" y="-60" width="28" height="34" rx="10" fill="#d6dbf2" ${OL}/><path d="M18 -70 V-10" stroke="#2d2550" stroke-width="3"/><path d="M14 -40 H22" stroke="#2d2550" stroke-width="3"/><circle cy="-72" r="13" fill="#d6dbf2" ${OL}/><path d="M-8 -73 H8 M-8 -69 H8" stroke="#2d2550" stroke-width="2"/><path d="M0 -85 C6 -96 16 -94 18 -86" fill="none" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>`),
    schatkist: ({ x, y }) => poly([[x + .12, y + .2, 24], [x + .88, y + .2, 24], [x + .88, y + .04, 50], [x + .12, y + .04, 50]], '#8d5a2b') + box(x + .12, y + .2, .76, .62, 0, 24, '#a8734a') + flat(faceY(x + .12, x + .88, y + .82, 10, 15), '#ffd32a') + at(x + .5, y + .82, 14, `<rect x="-4" y="-4" width="8" height="8" rx="2" fill="#ffd32a" ${OL1}/>`) + at(x + .5, y + .5, 24, `${[[-10, -2], [-2, -4], [7, -2], [-6, -8], [3, -9], [0, -14]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="3" fill="#ffd32a" ${OL1}/>`).join('')}<g transform="translate(10 -18)"><g class="sh-spark">${star(5, '#fff')}</g></g><g transform="translate(-12 -16)"><g class="sh-spark" style="animation-delay:.6s">${star(4, '#fff')}</g></g>`),
    stoel: ({ x, y, c = '#c0392b' }) => box(x + .1, y + .15, .14, .7, 0, 26, shade(c, -10)) + box(x + .24, y + .15, .52, .62, 0, 16, c) + box(x + .1, y + .72, .8, .16, 0, 34, shade(c, -6)) + box(x + .76, y + .15, .14, .7, 0, 26, shade(c, -10)),
    popcorn: ({ x, y }) => box(x + .15, y + .15, .7, .7, 0, 30, '#c0392b') + flat(faceY(x + .15, x + .85, y + .85, 30, 68), '#fff8d6', 'opacity=".95"') + flat(faceX(x + .85, y + .15, y + .85, 30, 68), '#f3eab8', 'opacity=".95"') + at(x + .5, y + .85, 36, [[-12, -2], [-4, -3], [4, -2], [12, -3], [-8, -8], [0, -9], [8, -8], [-3, -14], [5, -15]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="${b < -10 ? '#fff' : '#ffe066'}" ${OL1}/>`).join('')) + poly(faceY(x + .15, x + .85, y + .85, 30, 68), 'none') + poly(faceX(x + .85, y + .15, y + .85, 30, 68), 'none') + box(x + .1, y + .1, .8, .8, 68, 10, '#ff6b6b') + sign('r', x + .5, y + .9, 18, 'POPCORN'),
    planeet: () => `<path d="M560 0 V60" stroke="#2d2550" stroke-width="2"/><g class="sh-sway slow"><circle cx="560" cy="82" r="20" fill="#ff9f43" ${OL}/><path d="M546 74 q8 -4 16 2" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/><ellipse cx="560" cy="84" rx="34" ry="8" fill="none" stroke="#ffd32a" stroke-width="4"/></g><path d="M250 0 V40" stroke="#2d2550" stroke-width="2"/><circle cx="250" cy="52" r="12" fill="#4c9aff" ${OL}/>`,
    kroon: () => `<path d="M400 0 V70" stroke="#2d2550" stroke-width="2"/><ellipse cx="400" cy="86" rx="40" ry="12" fill="none" stroke="#2d2550" stroke-width="7"/><ellipse cx="400" cy="86" rx="40" ry="12" fill="none" stroke="#ffd32a" stroke-width="4"/>${[-36, -18, 0, 18, 36].map((a, i) => `<rect x="${398 + a}" y="${i % 2 ? 72 : 82}" width="5" height="12" fill="#fff" ${OL1}/><path class="sh-fire" d="M${400 + a} ${i % 2 ? 72 : 82} c-3 -4 0 -8 0 -9 c2 3 3 6 0 9Z" fill="#ff9f43"/>`).join('')}`,
    vuurvlieg: () => [['M200 250 C260 180 340 260 280 300 C220 340 160 300 200 250Z', 9], ['M520 180 C600 140 640 220 580 260 C520 300 470 220 520 180Z', 12], ['M380 300 C430 250 470 320 420 350 C370 380 340 330 380 300Z', 7]].map(([p, d]) => `<g><animateMotion dur="${d}s" repeatCount="indefinite" path="${p}"/><circle r="7" fill="#fff3a0" opacity=".35" class="sh-spark"/><circle r="2.5" fill="#ffe066"/></g>`).join(''),
    dansvloer: ({ x, y, w, d }) => { let s = ''; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) s += flat(quadA(x + a, y + b, 1, 1, .5), DISCO[(a * 2 + b) % 4], `class="sh-dt" style="animation-delay:${-((a + b) % 4) * .6}s" stroke="rgba(45,37,80,.3)" stroke-width="1"`); return s; }
  });
  /* dingen op de muren */
  const porthole = (side, x, y, z) => onWall(side, x, y, z, `<circle r="20" fill="#0f1530"/><circle cx="-8" cy="-6" r="1.6" fill="#fff"/><circle cx="7" cy="-10" r="1.2" fill="#fff"/><circle cx="9" cy="6" r="6" fill="#ff8fc7"/><circle cx="-5" cy="9" r="1.4" fill="#fff"/><circle r="20" fill="none" stroke="#b8c0e0" stroke-width="6"/><circle r="23" fill="none" stroke="#2d2550" stroke-width="2"/>`);
  const banner = (side, x, y, z, c) => onWall(side, x, y, z, `<path d="M-14 -44 H14 V16 L0 6 L-14 16Z" fill="${c}" ${OL}/><path d="M-6 -22 L0 -32 L6 -22 L0 -12Z" fill="#ffd32a" ${OL1}/>`);
  const torch = (side, x, y, z) => onWall(side, x, y, z, `<rect x="-3" y="-4" width="6" height="18" rx="2" fill="#8d5a2b" ${OL1}/>`) + at(side === 'l' ? 0 : x, side === 'l' ? y : 0, z + 4, `<path class="sh-fire" d="M-6 0 C-8 -10 -2 -12 0 -20 C3 -12 8 -10 6 0Z" fill="#ff9f43" ${OL1}/><circle class="sh-glow" r="22" cy="-8" fill="#ffb020" opacity=".25"/>`);
  function wallPat(pat, c) {
    let s = '';
    if (pat === 'stripes') for (let i = 0; i < N; i++) s += flat(faceX(0, i + .25, i + .55, 10, WALL), c) + flat(faceY(i + .45, i + .75, 0, 10, WALL), c);
    if (pat === 'dots') for (let i = 0; i < N; i++) for (let r = 0; r < 4; r++) { const g = i + .3 + (r % 2) * .45, z = 30 + r * 32; s += onWall('l', 0, g, z, `<circle r="4" fill="${c}"/>`) + onWall('r', g, 0, z, `<circle r="4" fill="${c}"/>`); }
    if (pat === 'stars') { const rr = seeded(9); for (let i = 0; i < 9; i++) s += onWall('l', 0, .5 + i * 1.05, 50 + rr() * 85, star(6, c)) + onWall('r', .5 + i * 1.05, 0, 50 + rr() * 85, star(6, c)); }
    if (pat === 'bricks') for (let z = 18, r = 0; z < WALL; z += 18, r++) { s += ln([0, 0, z], [0, N, z], `stroke="${c}" stroke-width="1.5"`) + ln([0, 0, z], [N, 0, z], `stroke="${c}" stroke-width="1.5"`); for (let i = (r % 2) * .5; i < N; i += 1) s += ln([0, i, z - 18], [0, i, z], `stroke="${c}" stroke-width="1.5"`) + ln([i, 0, z - 18], [i, 0, z], `stroke="${c}" stroke-width="1.5"`); }
    return s;
  }
  /* kant-en-klare stukken voor een kamer: positie erin, plekken om iets te doen eruit */
  const rng = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const T = {
    bank: (x, y, w, c) => ({ k: 'bank', x, y, w, c, seat: 1, name: 'Op de bank zitten', spots: rng(w, i => ({ t: [x + i, y], act: 'zit', at: [x + i + .5, y + .62, 18] })) }),
    lounge: (x, y, d, c) => ({ k: 'lounge', x, y, d, c, seat: 1, name: 'Even zitten', spots: rng(d, i => ({ t: [x, y + i], act: 'zit', at: [x + .66, y + i + .5, 18] })) }),
    kast: (x, y, d) => ({ k: 'kast', x, y, d, name: 'Een boek lezen', spots: rng(d, i => ({ t: [x + 1, y + i], act: 'lees' })) }),
    aquarium: (x, y, w) => ({ k: 'aquarium', x, y, w, name: 'Naar de vissen kijken', spots: rng(w, i => ({ t: [x + i, y + 1], act: 'kijk' })) }),
    haard: (x, y) => ({ k: 'haard', x, y, w: 2 }),
    dj: (x, y) => ({ k: 'dj', x, y, w: 3, name: 'DJ zijn', spots: [{ t: [x + 1, y + 1], act: 'dj' }] }),
    stuur: (x, y) => ({ k: 'stuur', x, y, w: 3, name: 'Het ruimteschip besturen', spots: [{ t: [x, y + 1], act: 'game' }, { t: [x + 1, y + 1], act: 'game' }, { t: [x + 2, y + 1], act: 'game' }] }),
    arcade: (x, y) => ({ k: 'arcade', x, y, name: 'Een spelletje spelen', spots: [{ t: [x + 1, y], act: 'game' }] }),
    zitzak: (x, y, c) => ({ k: 'zitzak', x, y, c, seat: 1, name: 'Lekker zitten', spots: [{ t: [x, y], act: 'kijk', at: [x + .5, y + .5, 8] }] }),
    paard: (x, y) => ({ k: 'paard', x, y, seat: 1, name: 'Hobbelen', spots: [{ t: [x, y], act: 'hobbel', at: [x + .5, y + .5, 18] }] }),
    ballenbak: (x, y) => ({ k: 'ballenbak', x, y, w: 3, d: 3, flat: 1, area: 'bal', name: 'In de ballenbak' }),
    dansvloer: (x, y, w = 3, d = 3) => ({ k: 'dansvloer', x, y, w, d, flat: 1, area: 'dans', name: 'Dansen' }),
    tramp: (x, y) => ({ k: 'tramp', x, y, w: 2, d: 2, flat: 1, name: 'Trampolinespringen', spots: [{ t: [x, y], act: 'spring', at: [x + 1, y + 1, 16] }] }),
    bad: (x, y) => ({ k: 'bad', x, y, w: 2, d: 2, flat: 1, area: 'zwem', name: 'Pootjebaden' }),
    tafel: (x, y) => ({ k: 'tafel', x, y, w: 2 }),
    taart: (x, y) => ({ k: 'taart', x, y, w: 2, name: 'Een stukje taart', spots: [{ t: [x, y + 1], act: 'snoep' }, { t: [x + 1, y + 1], act: 'snoep' }] }),
    ijskar: (x, y) => ({ k: 'ijskar', x, y, w: 2, name: 'Een ijsje halen', spots: [{ t: [x, y + 1], act: 'ijs' }, { t: [x + 1, y + 1], act: 'ijs' }] }),
    snoepauto: (x, y) => ({ k: 'snoepauto', x, y, name: 'Een kauwgombal halen', spots: [{ t: [x, y + 1], act: 'snoep' }] }),
    popcorn: (x, y, t = [x, y + 1]) => ({ k: 'popcorn', x, y, name: 'Popcorn halen', spots: [{ t, act: 'popcorn' }] }),
    teleport: (x, y) => ({ k: 'teleport', x, y, flat: 1, area: 'draai', name: 'Teleporteren' }),
    schatkist: (x, y) => ({ k: 'schatkist', x, y, name: 'De schat bekijken', spots: [{ t: [x, y + 1], act: 'juich' }] }),
    troon: (x, y) => ({ k: 'troon', x, y, seat: 1, name: 'Op de troon zitten', spots: [{ t: [x, y], act: 'zit', at: [x + .5, y + .58, 24] }] }),
    boomstam: (x, y) => ({ k: 'boomstam', x, y, seat: 1, name: 'Bij het vuur zitten', spots: [{ t: [x, y], act: 'zit', at: [x + .5, y + .5, 16] }] }),
    stoel: (x, y, c) => ({ k: 'stoel', x, y, c, seat: 1, name: 'Film kijken', spots: [{ t: [x, y], act: 'kijk', at: [x + .5, y + .45, 16], back: 1 }] }),
    handdoek: (x, y, c) => ({ k: 'handdoek', x, y, d: 2, c, flat: 1, area: 'zit', name: 'Lekker liggen' }),
    schommel: (x, y) => ({ k: 'schommel', x, y, seat: 1, name: 'Schommelen', spots: [{ t: [x, y], act: 'schommel', at: [x + .5, y + .5, 22] }] }),
    deco: (k, x, y, more) => ({ k, x, y, ...more })
  };
  const back = [{ side: 'l', at: 7, to: 'kamer' }];
  Object.assign(ROOMS, {
    snoep: {
      name: 'Snoepkamer', wl: '#ffd1e6', wr: '#ffc2dc', cap: '#fff0f7', edge: '#e07aa8', doors: back,
      tile: (x, y) => (x + y) % 2 ? '#fff0f7' : '#ffc9e0',
      deco: () => wallPat('stripes', '#ffe3f0') + windowR(1.2, 2.8, 92, 136) + rng(12, i => onWall(i % 2 ? 'l' : 'r', i % 2 ? 0 : .6 + i * .75, i % 2 ? .6 + i * .75 : 0, 134 - (i % 3) * 6, `<circle r="6" fill="${DISCO[i % 6]}" ${OL1}/>`)).join(''),
      items: [T.deco('lolly', 0, 0), T.snoepauto(3, 0), T.snoepauto(4, 0), T.deco('lolly', 6, 0, { c: '#4c9aff' }), T.deco('lolly', 9, 0, { c: '#2ecc71' }), T.lounge(0, 2, 2, '#ff8fc7'), T.taart(3, 4), T.zitzak(7, 3, '#ff8fc7'), T.zitzak(8, 4, '#a259ff'), T.ballenbak(6, 6), T.deco('lolly', 0, 9, { c: '#ffd32a' })]
    },
    ruimte: {
      name: 'Ruimteschip', wl: '#2a3566', wr: '#232d5a', cap: '#4a5a9a', edge: '#161d3d', dark: 1, doors: back,
      tile: (x, y) => (x + y) % 2 ? '#9aa3c7' : '#8a93b8',
      deco: () => ['#4c9aff', '#2ecc71'].map((c, i) => flat(faceX(0, 0, N, 30 + i * 8, 33 + i * 8), c, 'class="sh-neon"') + flat(faceY(0, N, 0, 30 + i * 8, 33 + i * 8), c, 'class="sh-neon"')).join('') + porthole('l', 0, 2, 96) + porthole('l', 0, 4.6, 96) + porthole('r', 7.2, 0, 96) + porthole('r', 9, 0, 96),
      items: [T.lounge(0, 1, 2, '#4c9aff'), T.stuur(3, 0), T.deco('robot', 9, 0), T.arcade(0, 4), T.teleport(6, 4), T.teleport(3, 7), T.zitzak(7, 7, '#2ecc71'), T.deco('robot', 0, 9), T.deco('planeet', 0, 0, { top: 1 })]
    },
    strand: {
      name: 'Strand', garden: 1, right: 'zee', hedge: '#f0d28a', edge: '#d9b25f', doors: back,
      tile: (x, y) => (x + y) % 2 ? '#f6dc9c' : '#f0d28a',
      deco: () => rng(6, i => at(1.5 + i * 1.4, 9.3 - (i % 2) * .4, 0, `<path d="M-6 0 q6 -4 12 0" fill="none" stroke="#d9b25f" stroke-width="2" stroke-linecap="round"/>`)).join('') + at(8.6, 8.4, 0, `<path d="M-6 0 L0 -6 L6 0 L0 3Z" fill="#ff8fc7" ${OL1}/>`),
      items: [T.deco('palm', 1, 1), T.deco('palm', 8, 2), T.deco('parasol', 2, 3), T.handdoek(2, 4, '#ff6b6b'), T.handdoek(3, 4, '#4c9aff'), T.deco('zandkasteel', 6, 5), T.deco('strandbal', 5, 7), T.ijskar(8, 7)]
    },
    kamp: {
      name: 'Kampvuur', garden: 1, night: 1, right: 'hedge', hedge: '#2e7d4f', edge: '#3d6e32', doors: back,
      tile: (x, y) => (x + y) % 2 ? '#5fa64a' : '#57a043',
      deco: () => at(2.4, 8.6, 0, `<path d="M0 0 V-10" stroke="#2e9e4f" stroke-width="2"/><circle cy="-12" r="4" fill="#fff" ${OL1}/>`) + at(8.6, 9.2, 0, `<path d="M0 0 V-10" stroke="#2e9e4f" stroke-width="2"/><circle cy="-12" r="4" fill="#ffd32a" ${OL1}/>`),
      items: [T.deco('tent', 1, 1, { w: 2, d: 2 }), T.deco('tent', 6, 1, { w: 2, d: 2 }), T.boomstam(4, 3), T.boomstam(3, 4), T.deco('vuur', 4, 4), T.boomstam(5, 4), T.boomstam(4, 5), T.deco('boom', 9, 5), T.deco('boom', 0, 9), T.deco('vuurvlieg', 0, 0, { top: 1 })]
    },
    kasteel: {
      name: 'Kasteel', wl: '#9a9fb8', wr: '#8b90aa', cap: '#c3c7da', edge: '#5e6380', doors: back,
      tile: (x, y) => x === 4 || x === 5 ? ((y % 2) ? '#c0392b' : '#b03427') : ((x + y) % 2 ? '#6b7194' : '#5f6587'),
      deco: () => wallPat('bricks', '#7f849e') + banner('r', 2.5, 0, 136, '#c0392b') + banner('r', 7.5, 0, 136, '#4c9aff') + banner('l', 0, 4, 136, '#2ecc71') + torch('r', 3.5, 0, 96) + torch('r', 6.5, 0, 96) + torch('l', 0, 6, 96),
      items: [T.deco('harnas', 2, 0), T.troon(4, 0), T.troon(5, 0), T.deco('harnas', 7, 0), T.kast(0, 1, 2), T.schatkist(8, 3), T.tafel(6, 6), T.deco('plant', 0, 9), T.deco('kroon', 0, 0, { top: 1 })]
    },
    bios: {
      name: 'Bioscoop', wl: '#5a1f2e', wr: '#4a1826', cap: '#7a2c40', edge: '#2d0f18', dark: 1, doors: back,
      tile: (x, y) => (x + y) % 2 ? '#3b2f6b' : '#352a60',
      deco: () => poly(faceY(.9, 1.8, 0, 26, 148), '#c0392b') + poly(faceY(8.2, 9.1, 0, 26, 148), '#c0392b') + poly(faceY(1.6, 8.4, 0, 44, 140), '#2d2550') + flat(faceY(1.8, 8.2, 0, 50, 134), '#7fd3ff') + onWall('r', 5, 0, 92, `<path d="M-100 40 C-60 0 -20 20 0 10 C30 -6 70 20 100 40Z" fill="#48c96a"/><g class="sh-cloud"><path d="M-60 -24 q6 -14 20 -8 q10 -12 22 -2 q14 0 12 12Z" fill="#fff"/></g><circle class="sh-hop" cx="10" cy="22" r="10" fill="#ff6b6b" stroke="#2d2550" stroke-width="2"/><circle cx="60" cy="-26" r="12" fill="#ffd32a"/>`),
      items: [T.popcorn(0, 2, [1, 2]), ...rng(6, i => T.stoel(2 + i, 4, '#c0392b')), ...rng(6, i => T.stoel(2 + i, 6, '#a259ff')), T.popcorn(9, 8, [9, 9])]
    }
  });
  const BASE = ['kamer', 'speel', 'disco', 'tuin'];
  const SHOP = [['snoep', 60], ['ruimte', 90], ['strand', 80], ['kamp', 70], ['kasteel', 100], ['bios', 80]];
  const DAYPRICE = 50;
  const dayId = () => { const d = new Date(); return 'dag' + (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()); };

  /* de kamer van de dag: elke dag een andere kleur, naam en inrichting (hetzelfde voor iedereen) */
  const THEMES = [
    { adj: 'Roze', wl: '#ffd1e6', wr: '#ffc2dc', cap: '#fff0f7', edge: '#e07aa8', f: ['#fff0f7', '#ffc9e0'], pat: 'dots', pc: W1 },
    { adj: 'Mintgroene', wl: '#c9f2e3', wr: '#b2e8d4', cap: '#effbf6', edge: '#4fae8a', f: ['#e9fbf3', '#c4eedc'], pat: 'stripes', pc: '#dcf8ec' },
    { adj: 'Zonnige', wl: '#fff1b8', wr: '#ffe58a', cap: '#fffbe6', edge: '#d9a53a', f: ['#f3c27a', '#ebb76c'], pat: 'stars', pc: W1 },
    { adj: 'Paarse', wl: '#d9c9ff', wr: '#c9b4ff', cap: '#f1ebff', edge: '#6c4ef2', f: ['#efe8ff', '#ddd0ff'], pat: 'dots', pc: W1 },
    { adj: 'Blauwe', wl: '#bfe3ff', wr: '#a6d6ff', cap: '#eaf6ff', edge: '#3d7fd6', f: ['#e3f2ff', '#c6e4ff'], pat: 'stripes', pc: '#d6edff' },
    { adj: 'Oranje', wl: '#ffd2b0', wr: '#ffc093', cap: '#fff1e6', edge: '#d9773a', f: ['#eab97c', '#e2ad6c'], pat: 'bricks', pc: '#f4b183' },
    { adj: 'Knusse', wl: '#e9d8c4', wr: '#dfc8ae', cap: '#f8f0e6', edge: '#8d5a2b', f: ['#c98b4e', '#bf8146'], pat: 'stripes', pc: '#f2e6d8' },
    { adj: 'Groene', wl: '#d4f0c0', wr: '#c2e8a8', cap: '#f0faea', edge: '#4f9a3a', f: ['#8fd46b', '#86cb62'], pat: 'dots', pc: W1 },
    { adj: 'Nachtblauwe', wl: '#2a3566', wr: '#232d5a', cap: '#4a5a9a', edge: '#161d3d', f: ['#3a4580', '#33407a'], pat: 'stars', pc: '#ffd32a', dark: 1 },
    { adj: 'Feestelijke', wl: '#fff4d6', wr: '#ffeab0', cap: '#fffaf0', edge: '#e07aa8', f: ['#ffc2da', '#b5e2ff'], pat: 'stars', pc: '#ff8fc7' }
  ];
  /* extra kleuren voor de kamer van de dag */
  THEMES.push(
    { adj: 'Turkooise', wl: '#bff3f0', wr: '#a6ebe6', cap: '#ebfcfb', edge: '#2aa79b', f: ['#e6fbf9', '#c3f0ec'], pat: 'dots', pc: W1 },
    { adj: 'Kersenrode', wl: '#ffc9c9', wr: '#ffb3b3', cap: '#fff0f0', edge: '#d64545', f: ['#f3d0b0', '#ebc39f'], pat: 'stripes', pc: '#ffdede' },
    { adj: 'Kleurrijke', wl: '#fff4d6', wr: '#e6f4ff', cap: '#ffffff', edge: '#6c4ef2', f: ['#ffd1e6', '#c9f2e3', '#fff1b8', '#bfe3ff'], pat: 'stars', pc: '#ff8fc7' },
    { adj: 'Lila', wl: '#ead9ff', wr: '#dfc7ff', cap: '#f7f0ff', edge: '#9a6cf0', f: ['#fff0f7', '#efe1ff'], pat: 'stars', pc: '#ffd1e6' },
    { adj: 'Citroengele', wl: '#fff7a8', wr: '#fff07a', cap: '#fffde0', edge: '#c9a400', f: ['#e3f2ff', '#cfe6ff'], pat: 'dots', pc: '#ffffff' },
    { adj: 'Chique', wl: '#2f2a4a', wr: '#27223f', cap: '#4a4370', edge: '#16122a', f: ['#c98b4e', '#bf8146'], pat: 'stripes', pc: '#3a3460', dark: 1 },
    { adj: 'Glinsterende', wl: '#1d2350', wr: '#181d46', cap: '#3a438a', edge: '#0d1130', f: ['#2b3170', '#252a66'], pat: 'stars', pc: '#fff3a0', dark: 1 }
  );
  /* buiten: gras, heg en een sfeer */
  const GTHEMES = [
    { adj: 'Zonnige', f: ['#8fd46b', '#86cb62'], hedge: '#3cb45a', edge: '#6aa84f' },
    { adj: 'Herfstige', f: ['#e3b15c', '#d9a54f'], hedge: '#d9773a', edge: '#a86a2f' },
    { adj: 'Bloemrijke', f: ['#9fdc7a', '#94d36f'], hedge: '#ff8fc7', edge: '#5f9e48' },
    { adj: 'Zomerse', f: ['#b4e36b', '#a8da5f'], hedge: '#2e9e4f', edge: '#6aa84f' }
  ];
  const SNOW = { adj: 'Besneeuwde', f: ['#ffffff', '#eef6ff'], hedge: '#dcebff', edge: '#9fb8d6' };
  /* elke dag een ander soort kamer: eigen naam, eigen spullen en passende meubels uit de winkel */
  const glij = (x, y) => ({ k: 'glijbaan', x, y, d: 3, seat: 1, name: 'Van de glijbaan', spots: [{ t: [x, y + 1], act: 'glij', glide: [[x + .5, y + .4, 82], [x + .5, y + 2.85, 6]] }] });
  const CONCEPTS = [
    { id: 'spel', noun: 'spelletjeshal', price: 60, cats: ['spel', 'spel', 'zit'], sig: (C, pk) => [T.arcade(1, 0), T.arcade(3, 0), pk([() => T.ballenbak(4, 3), () => T.tramp(4, 4)])(), T.paard(8, 6)] },
    { id: 'dans', noun: 'danszaal', price: 60, cats: ['licht', 'zit'], sig: (C, pk) => [T.deco('speaker', 2, 0), T.dj(4, 0), T.deco('speaker', 8, 0), T.dansvloer(3, 3, 4, 3), T.deco('discobal', 0, 0, { top: 1 })] },
    { id: 'snoep', noun: 'snoepwinkel', price: 55, cats: ['eten', 'eten', 'zit'], sig: (C, pk) => [T.snoepauto(1, 0), T.snoepauto(2, 0), T.deco('lolly', 4, 0), T.taart(4, 4), T.ijskar(7, 7)] },
    { id: 'lees', noun: 'leeskamer', price: 45, cats: ['zit', 'plant', 'licht', 'tafel'], sig: (C, pk) => [T.kast(0, 1, 2), T.kast(0, 4, 2), T.bank(4, 0, 3, C()), T.deco('lamp', 8, 0)] },
    { id: 'dier', noun: 'dierenkamer', price: 50, cats: ['dier', 'dier', 'plant'], sig: (C, pk) => [T.aquarium(1, 0, 2), T.deco('kat', 5, 5), T.deco('plant', 8, 0), T.deco('vlinder', 0, 0, { top: 1 })] },
    { id: 'ruimte', noun: 'ruimtebasis', price: 70, dark: 1, cats: ['spel', 'licht', 'extra'], sig: (C, pk) => [T.stuur(4, 0), T.teleport(4, 4), T.deco('robot', 8, 0), T.deco('robot', 0, 9)] },
    { id: 'ridder', noun: 'ridderzaal', price: 70, cats: ['extra', 'licht', 'tafel'], sig: (C, pk) => [T.deco('harnas', 2, 0), T.troon(4, 0), T.troon(5, 0), T.deco('harnas', 7, 0), T.schatkist(8, 4), T.deco('kroon', 0, 0, { top: 1 })] },
    { id: 'film', noun: 'filmzaal', price: 55, cats: ['eten', 'licht'], sig: (C, pk) => { const c1 = C(), c2 = C(); return [T.popcorn(0, 2, [1, 2]), ...rng(5, i => T.stoel(3 + i, 5, c1)), ...rng(5, i => T.stoel(3 + i, 7, c2))]; } },
    { id: 'feest', noun: 'feestzaal', price: 55, cats: ['eten', 'extra', 'licht'], sig: (C, pk) => [T.deco('lolly', 1, 0), T.taart(4, 1), T.dansvloer(5, 5, 3, 3), T.deco('discobal', 0, 0, { top: 1 })] },
    { id: 'slaap', noun: 'logeerkamer', price: 50, cats: ['slaap', 'slaap', 'licht', 'kleed'], sig: (C, pk) => [T.haard(4, 0), T.deco('lamp', 8, 0), T.deco('beer', 0, 9)] },
    { id: 'zwem', noun: 'zwemzaal', price: 60, cats: ['plant', 'zit'], sig: (C, pk) => [T.bad(3, 3), T.bad(6, 6), T.handdoek(1, 2, C()), T.deco('plant', 0, 0), T.deco('plant', 9, 0)] },
    { id: 'speeltuin', noun: 'speeltuin', price: 65, garden: 1, cats: ['plant', 'spel'], sig: (C, pk) => [T.schommel(2, 1), glij(5, 1), T.tramp(6, 6), T.deco('boom', 0, 0), T.deco('vlinder', 0, 0, { top: 1 })] },
    { id: 'picknick', noun: 'picknickweide', price: 55, garden: 1, cats: ['eten', 'plant'], sig: (C, pk) => [T.handdoek(3, 3, C()), T.handdoek(4, 3, C()), T.ijskar(6, 1), T.deco('boom', 1, 1), T.deco('boom', 8, 7), T.deco('vlinder', 0, 0, { top: 1 })] },
    { id: 'winter', noun: 'wintertuin', price: 70, garden: 1, snow: 1, cats: ['licht', 'plant'], sig: (C, pk) => [T.deco('boom', 1, 1), T.deco('boom', 8, 2), T.boomstam(4, 3), T.boomstam(3, 4), T.deco('vuur', 4, 4), T.boomstam(5, 4), T.boomstam(4, 5)] }
  ];
  /* elke 14 dagen komt elk soort kamer precies een keer langs, steeds in een andere volgorde */
  const conceptOf = id => {
    const s = String(id).slice(3), n = Math.round((Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)) - Date.UTC(2026, 0, 1)) / 864e5), L = CONCEPTS.length;
    const cyc = Math.floor(n / L), rr = seeded((cyc * 977 + 31) % 233279 || 3), order = CONCEPTS.map((c, i) => i);
    for (let i = L - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return CONCEPTS[order[((n % L) + L) % L]];
  };
  function genRoom(id) {
    const rr = seeded((+id.slice(3) % 233279) || 7); for (let i = 0; i < 5; i++) rr();
    const pick = a => a[Math.floor(rr() * a.length)], C = () => pick(DISCO), K = conceptOf(id);
    const items = K.sig(C, pick);
    /* bezette vakjes: de vaste spullen, hun plekken om iets te doen en de deur */
    const busy = new Set(['0,7', '1,7', '2,7', '1,6', '1,8']);
    const take = (x, y, w, d) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) busy.add((x + a) + ',' + (y + b)); };
    const free = (x, y, w, d) => { if (x < 0 || y < 0 || x + w > N || y + d > N) return false; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (busy.has((x + a) + ',' + (y + b))) return false; return true; };
    items.forEach(it => { if (it.top) return; take(it.x, it.y, it.w || 1, it.d || 1); (it.spots || []).forEach(sp => take(sp.t[0], sp.t[1], 1, 1)); });
    /* meubels uit de winkel erbij, passend bij de kamer */
    const pool = c => Object.values(FURNI).filter(F => F.cat === c && !F.wall && !(K.garden && F.cat === 'kleed'));
    const tries = 6 + Math.floor(rr() * 3);
    for (let n = 0; n < tries; n++) {
      const list = pool(pick(K.cats)); if (!list.length) continue;
      const F = pick(list);
      for (let t = 0; t < 24; t++) {
        const x = Math.floor(rr() * (N - F.w + 1)), y = Math.floor(rr() * (N - F.d + 1));
        if (!free(x, y, F.w, F.d)) continue;
        const use = F.base.use ? F.base.use(x, y) : {};
        if ((use.spots || []).some(sp => !free(sp.t[0], sp.t[1], 1, 1) && !(sp.t[0] >= x && sp.t[0] < x + F.w && sp.t[1] >= y && sp.t[1] < y + F.d))) continue;
        take(x, y, F.w, F.d); (use.spots || []).forEach(sp => take(sp.t[0], sp.t[1], 1, 1));
        items.push({ k: '_f', f: F.id, x, y, w: F.w, d: F.d, ...(F.flat ? { flat: 1 } : {}), ...use });
        break;
      }
    }
    const d = new Date(+id.slice(3, 7), +id.slice(7, 9) - 1, +id.slice(9, 11)), day = d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
    if (K.garden) {
      const g = K.snow ? SNOW : pick(GTHEMES);
      return { name: `${g.adj} ${K.noun}`, concept: K.id, price: K.price, day, garden: 1, right: 'hedge', hedge: g.hedge, edge: g.edge, doors: back, tile: (x, y) => g.f[(x + y) % 2], deco: () => '', items };
    }
    const dk = THEMES.filter(t => t.dark), t = K.dark ? pick(dk) : pick(THEMES.filter(t => !(K.id === 'feest' && t.adj === 'Feestelijke'))), fp = pick(['ruit', 'ruit', 'streep', 'groot']);
    const tile = fp === 'streep' ? (x, y) => t.f[x % t.f.length] : fp === 'groot' ? (x, y) => t.f[((x >> 1) + (y >> 1)) % t.f.length] : (x, y) => t.f[(x + y) % t.f.length];
    return {
      name: `${t.adj} ${K.noun}`, concept: K.id, price: K.price, day, wl: t.wl, wr: t.wr, cap: t.cap, edge: t.edge, dark: t.dark || K.dark, doors: back,
      tile, deco: () => wallPat(t.pat, t.pc) + (t.dark ? '' : windowR(1.2, 2.8, 92, 136)), items
    };
  }
  function room(id) {
    if (ROOMS[id]) return ROOMS[id];
    if (/^dag\d{8}$/.test(id || '')) { const R = genRoom(id); R.items.forEach(it => { it.w = it.w || 1; it.d = it.d || 1; }); return (ROOMS[id] = R); }
    return null;
  }
  Object.values(ROOMS).forEach(R => R.items.forEach(it => { it.w = it.w || 1; it.d = it.d || 1; }));
  const owned = p => H(p).rooms || (H(p).rooms = []);
  const houseRooms = p => [...BASE, ...owned(p).filter(id => room(id))];

  /* ---------- meubels: kopen met munten en zelf je kamers inrichten ----------
     Elk meubel heeft een basis (tekening, grootte, wat je ermee kunt doen) en vaak een paar kleuren.
     De eerste kleuren liggen altijd in de winkel; de andere kleuren en de bijzondere meubels komen langs
     in de dagwinkel: elke dag 20 andere meubels. Wat je koopt, komt in je opslag (inv); wat je neerzet,
     staat in je huis (place) en zien je vrienden ook. */
  const KL = [['rood', '#ff6b6b'], ['blauw', '#4c9aff'], ['geel', '#ffd32a'], ['groen', '#2ecc71'], ['paars', '#a259ff'], ['roze', '#ff8fc7'], ['oranje', '#ff9f43'], ['turkoois', '#2ad4c4'], ['zwart', '#4a4560'], ['wit', '#f4f1ff']];
  const kl = (...names) => names.map(n => KL.find(k => k[0] === n));
  const shadowF = (x, y, w, d) => flat(quadA(x + .1, y + .12, w - .06, d - .06, 0), 'rgba(45,37,80,.16)');
  const gloss = (x0, x1, y, z) => ln([x0, y, z], [x1, y, z], 'stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"');
  const seatSpot = (x, y, z, act = 'zit', dx = .5, dy = .6) => ({ name: act === 'zit' ? 'Gaan zitten' : 'Erop', seat: 1, spots: [{ t: [x, y], act, at: [x + dx, y + dy, z] }] });
  const front = (x, y, act, name, n = 1, back = 0) => ({ name, spots: rng(n, i => ({ t: [x + i, y + 1], act, ...(back ? { back: 1 } : {}) })) });
  const FB = [
    /* ---- zitten ---- */
    { id: 'stoel', name: 'Stoel', cat: 'zit', price: 20, h: 70, colors: kl('rood', 'blauw', 'groen', 'geel', 'paars', 'roze', 'zwart'),
      draw: (x, y, c) => { const L = (a, b) => box(a, b, .08, .08, 0, 18, '#8d5a2b'); return L(x + .2, y + .2) + L(x + .72, y + .2) + L(x + .2, y + .72) + L(x + .72, y + .72) + box(x + .15, y + .15, .7, .7, 18, 6, c) + gloss(x + .2, x + .8, y + .85, 24) + box(x + .15, y + .15, .7, .12, 24, 36, shade(c, -6)) + flat(faceY(x + .25, x + .75, y + .27, 40, 52), '#fff', 'opacity=".35"'); },
      use: (x, y) => seatSpot(x, y, 24) },
    { id: 'fauteuil', name: 'Fauteuil', cat: 'zit', price: 40, h: 70, colors: kl('paars', 'rood', 'blauw', 'groen', 'oranje', 'roze', 'turkoois'),
      draw: (x, y, c) => box(x + .08, y + .08, .84, .84, 0, 20, shade(c, -8)) + box(x + .08, y + .08, .84, .24, 20, 32, shade(c, -4)) + box(x + .08, y + .32, .18, .6, 20, 14, c) + box(x + .26, y + .32, .48, .56, 20, 7, shade(c, 14)) + box(x + .74, y + .32, .18, .6, 20, 14, c) + gloss(x + .3, x + .7, y + .88, 27),
      use: (x, y) => seatSpot(x, y, 26) },
    { id: 'bank2', name: 'Bank', cat: 'zit', price: 60, w: 2, h: 70, colors: kl('paars', 'rood', 'blauw', 'groen', 'geel', 'roze', 'zwart'),
      draw: (x, y, c) => DRAW.bank({ x, y, w: 2, c }), use: (x, y) => ({ name: 'Op de bank zitten', seat: 1, spots: rng(2, i => ({ t: [x + i, y], act: 'zit', at: [x + i + .5, y + .62, 18] })) }) },
    { id: 'bank3', name: 'Grote bank', cat: 'zit', price: 85, w: 3, h: 70, colors: kl('blauw', 'groen', 'oranje', 'paars', 'turkoois'),
      draw: (x, y, c) => DRAW.bank({ x, y, w: 3, c }), use: (x, y) => ({ name: 'Op de bank zitten', seat: 1, spots: rng(3, i => ({ t: [x + i, y], act: 'zit', at: [x + i + .5, y + .62, 18] })) }) },
    { id: 'hoekbank', name: 'Zijbank', cat: 'zit', price: 60, d: 2, h: 70, colors: kl('rood', 'paars', 'blauw', 'roze', 'groen'),
      draw: (x, y, c) => DRAW.lounge({ x, y, d: 2, c }), use: (x, y) => ({ name: 'Even zitten', seat: 1, spots: rng(2, i => ({ t: [x, y + i], act: 'zit', at: [x + .66, y + i + .5, 18] })) }) },
    { id: 'zitzak', name: 'Zitzak', cat: 'zit', price: 25, h: 50, colors: kl('rood', 'groen', 'blauw', 'geel', 'roze', 'paars', 'oranje', 'turkoois'),
      draw: (x, y, c) => DRAW.zitzak({ x, y, c }), use: (x, y) => seatSpot(x, y, 8, 'zit', .5, .5) },
    { id: 'kruk', name: 'Kruk', cat: 'zit', price: 15, h: 50, colors: kl('rood', 'geel', 'blauw', 'groen', 'wit'),
      draw: (x, y, c) => cyl(x + .5, y + .5, 0, .2, 4, '#8a84b0') + cyl(x + .5, y + .5, 4, .06, 16, '#8a84b0') + cyl(x + .5, y + .5, 20, .3, 7, c) + at(x + .5, y + .5, 27, '<path d="M-8 -2 q6 -3 12 -2" stroke="#fff" stroke-width="2.5" fill="none" opacity=".6" stroke-linecap="round"/>'),
      use: (x, y) => seatSpot(x, y, 28, 'zit', .5, .5) },
    { id: 'troon', name: 'Troon', cat: 'zit', price: 120, dag: 1, h: 100, draw: (x, y) => DRAW.troon({ x, y }), use: (x, y) => ({ name: 'Op de troon zitten', seat: 1, spots: [{ t: [x, y], act: 'zit', at: [x + .5, y + .58, 24] }] }) },
    { id: 'boomstam', name: 'Boomstam', cat: 'zit', price: 25, dag: 1, h: 40, draw: (x, y) => DRAW.boomstam({ x, y }), use: (x, y) => seatSpot(x, y, 16, 'zit', .5, .5) },
    { id: 'schommelstoel', name: 'Hangstoel', cat: 'zit', price: 75, dag: 1, h: 120, colors: kl('wit', 'roze', 'turkoois'),
      draw: (x, y, c) => { const [cx, cy] = P(x + .5, y + .5, 100); return ell(x + .5, y + .5, 0, .34, '#8a84b0') + box(x + .47, y + .47, .06, .06, 0, 112, '#8a84b0') + `<path d="M${r1(cx)} ${r1(cy - 12)} q10 -12 22 -4" fill="none" stroke="#2d2550" stroke-width="4" stroke-linecap="round"/>` + at(x + .5, y + .5, 18, `<g class="sh-sway slow"><path d="M-24 -10 C-26 -48 26 -48 24 -10 C18 6 -18 6 -24 -10Z" fill="${c}" ${OL}/><path d="M-18 -10 C-16 -2 16 -2 18 -10" fill="${shade(c, -14)}" ${OL1}/><path d="M-10 -34 q8 -6 18 -2" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/><path d="M0 -40 V-80" stroke="#2d2550" stroke-width="2.5"/></g>`); },
      use: (x, y) => seatSpot(x, y, 22, 'zit', .5, .55) },
    /* ---- tafels en kasten ---- */
    { id: 'rondetafel', name: 'Ronde tafel', cat: 'tafel', price: 30, h: 60, colors: kl('wit', 'geel', 'turkoois', 'roze'),
      draw: (x, y, c) => cyl(x + .5, y + .5, 0, .22, 3, '#5a4e8c') + cyl(x + .5, y + .5, 3, .06, 22, '#5a4e8c') + cyl(x + .5, y + .5, 25, .42, 5, c) + cyl(x + .4, y + .42, 30, .07, 9, '#fff') + at(x + .62, y + .55, 30, `<circle r="5" fill="#ff6b6b" ${OL1}/><path d="M0 -5 q2 -3 4 -3" stroke="#2ecc71" stroke-width="2" fill="none"/>`) },
    { id: 'eettafel', name: 'Eettafel', cat: 'tafel', price: 45, w: 2, h: 60, draw: (x, y) => DRAW.tafel({ x, y, w: 2, d: 1 }) },
    { id: 'bureau', name: 'Bureau met laptop', cat: 'tafel', price: 70, w: 2, h: 80, colors: kl('wit', 'blauw', 'roze', 'zwart'),
      draw: (x, y, c) => box(x + .05, y + .1, .14, .8, 0, 28, shade(c, -12)) + box(x + 1.81, y + .1, .14, .8, 0, 28, shade(c, -12)) + box(x + 1.25, y + .14, .52, .72, 0, 28, shade(c, -6)) + flat(faceY(x + 1.3, x + 1.72, y + .86, 14, 16), '#2d2550') + box(x + .02, y + .06, 1.96, .88, 28, 5, c) + gloss(x + .1, x + 1.9, y + .94, 33) + box(x + .55, y + .3, .7, .42, 33, 2, '#5a5f7a') + poly(faceY(x + .55, x + 1.25, y + .3, 35, 70), '#2d2550') + flat(faceY(x + .6, x + 1.2, y + .3, 39, 66), '#5cc8ff', 'class="sh-arc"') + at(x + .9, y + .3, 52, '<circle r="3" fill="#fff" opacity=".8"/>'),
      use: (x, y) => front(x, y, 'game', 'Achter de laptop', 2, 1) },
    { id: 'kledingkast', name: 'Kledingkast', cat: 'tafel', price: 55, h: 125, colors: kl('wit', 'roze', 'blauw', 'geel', 'groen'),
      draw: (x, y, c) => box(x + .06, y + .12, .88, .8, 0, 108, c) + ln([x + .5, y + .92, 8], [x + .5, y + .92, 102], 'stroke="#2d2550" stroke-width="2"') + at(x + .43, y + .92, 56, `<circle r="2.5" fill="#ffd32a" ${OL1}/>`) + at(x + .57, y + .92, 56, `<circle r="2.5" fill="#ffd32a" ${OL1}/>`) + box(x + .02, y + .08, .96, .88, 108, 6, shade(c, -8)) + flat(faceY(x + .12, x + .3, y + .92, 20, 96), '#fff', 'opacity=".28"') },
    { id: 'boekenkast', name: 'Boekenkast', cat: 'tafel', price: 50, d: 2, h: 125, draw: (x, y) => DRAW.kast({ x, y, d: 2 }), use: (x, y) => ({ name: 'Een boek lezen', spots: rng(2, i => ({ t: [x + 1, y + i], act: 'lees' })) }) },
    { id: 'ladekast', name: 'Ladekast', cat: 'tafel', price: 35, h: 70, colors: kl('wit', 'geel', 'turkoois', 'roze', 'oranje'),
      draw: (x, y, c) => { let s = box(x + .08, y + .15, .84, .72, 0, 48, c); [8, 22, 36].forEach(z => s += poly(faceY(x + .16, x + .84, y + .87, z, z + 11), shade(c, 8)) + at(x + .5, y + .87, z + 6, `<circle r="2.2" fill="#2d2550"/>`)); return s + at(x + .5, y + .5, 48, `<rect x="-8" y="-16" width="16" height="16" rx="3" fill="#ffd8a8" ${OL1}/><circle cy="-8" r="3" fill="#ff6b6b"/>`); } },
    { id: 'tvmeubel', name: 'Tv met kastje', cat: 'tafel', price: 90, w: 2, h: 95, colors: kl('wit', 'zwart', 'blauw'),
      draw: (x, y, c) => box(x + .05, y + .12, 1.9, .66, 0, 24, c) + poly(faceY(x + .2, x + 1.8, y + .78, 6, 18), shade(c, 10)) + box(x + .9, y + .3, .2, .2, 24, 6, '#2d2550') + box(x + .25, y + .3, 1.5, .1, 30, 54, '#2d2550') + flat(faceY(x + .32, x + 1.68, y + .4, 35, 80), '#4c9aff', 'class="sh-tv"') + onWall('r', x + 1, y + .4, 58, '<circle cx="-14" cy="-4" r="5" fill="#ffd32a"/><path d="M-30 14 L-14 2 L-2 10 L10 -2 L30 14Z" fill="#2ecc71"/>') + flat(faceY(x + 1.2, x + 1.6, y + .4, 70, 78), '#fff', 'opacity=".3"'),
      use: (x, y) => front(x, y, 'kijk', 'Tv kijken', 2, 1) },
    /* ---- slapen ---- */
    { id: 'bed', name: 'Bed', cat: 'slaap', price: 80, d: 2, h: 70, colors: kl('blauw', 'roze', 'groen', 'paars', 'geel', 'rood'),
      draw: (x, y, c) => box(x + .04, y + .02, .92, .12, 0, 52, '#a8734a') + box(x + .06, y + .1, .88, 1.85, 0, 16, '#b07a4c') + box(x + .1, y + .14, .8, 1.76, 16, 8, '#ffffff') + box(x + .2, y + .2, .6, .4, 24, 7, '#f4f1ff') + box(x + .08, y + .7, .84, 1.24, 16, 12, c) + flat(faceY(x + .08, x + .92, y + 1.94, 18, 22), '#fff', 'opacity=".4"') + box(x + .04, y + 1.86, .92, .1, 0, 30, '#a8734a') + gloss(x + .14, x + .86, y + .74, 28),
      use: (x, y) => ({ name: 'Op bed zitten', seat: 1, spots: [{ t: [x, y + 1], act: 'zit', at: [x + .5, y + 1.2, 28] }] }) },
    { id: 'stapelbed', name: 'Stapelbed', cat: 'slaap', price: 140, dag: 1, d: 2, h: 140, colors: kl('rood', 'blauw', 'groen'),
      draw: (x, y, c) => { const post = (a, b) => box(a, b, .1, .1, 0, 118, '#a8734a'); return post(x + .04, y + .04) + post(x + .86, y + .04) + box(x + .1, y + .1, .8, 1.8, 10, 8, '#fff') + box(x + .1, y + .7, .8, 1.2, 10, 10, shade(c, 20)) + box(x + .1, y + .1, .8, 1.8, 70, 8, '#fff') + box(x + .1, y + .7, .8, 1.2, 70, 10, c) + box(x + .2, y + .2, .6, .36, 78, 7, '#f4f1ff') + post(x + .04, y + 1.86) + post(x + .86, y + 1.86) + rail([x + .92, y + 1.2, 0], [x + .92, y + 1.2, 80], '#ffd32a', 3) + rail([x + .92, y + 1.6, 0], [x + .92, y + 1.6, 80], '#ffd32a', 3) + [20, 40, 60].map(z => ln([x + .92, y + 1.2, z], [x + .92, y + 1.6, z], 'stroke="#2d2550" stroke-width="3"')).join(''); },
      use: (x, y) => ({ name: 'Op bed zitten', seat: 1, spots: [{ t: [x, y + 1], act: 'zit', at: [x + .5, y + 1.2, 22] }] }) },
    /* ---- lampen ---- */
    { id: 'staandelamp', name: 'Staande lamp', cat: 'licht', price: 35, h: 115, colors: kl('geel', 'roze', 'turkoois', 'wit', 'oranje'),
      draw: (x, y, c) => { const [cx, cy] = P(x + .5, y + .5, 90); return `<circle class="sh-glow" cx="${r1(cx)}" cy="${r1(cy - 10)}" r="46" fill="#fff3a0" opacity=".3"/>` + ell(x + .5, y + .5, 0, .22, '#8a84b0') + box(x + .47, y + .47, .06, .06, 0, 90, '#8a84b0') + `<path d="M${r1(cx - 22)} ${r1(cy + 2)} L${r1(cx + 22)} ${r1(cy + 2)} L${r1(cx + 13)} ${r1(cy - 28)} L${r1(cx - 13)} ${r1(cy - 28)}Z" fill="${c}" ${OL}/><path d="M${r1(cx - 8)} ${r1(cy - 22)} L${r1(cx - 13)} ${r1(cy - 2)}" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`; } },
    { id: 'lavalamp', name: 'Lavalamp', cat: 'licht', price: 30, h: 70, colors: kl('rood', 'paars', 'groen', 'blauw', 'roze', 'oranje'),
      draw: (x, y, c) => at(x + .5, y + .5, 0, `<circle class="sh-glow" cy="-30" r="30" fill="${c}" opacity=".25"/><path d="M-9 0 L-11 -8 L11 -8 L9 0Z" fill="#8a84b0" ${OL}/><path d="M-10 -8 C-14 -26 -7 -42 -5 -48 L5 -48 C7 -42 14 -26 10 -8Z" fill="${shade(c, 40)}" ${OL}/><circle class="sh-lava" cy="-16" r="5" fill="${c}"/><circle class="sh-lava l2" cx="2" cy="-30" r="4" fill="${c}"/><circle class="sh-lava l3" cx="-3" cy="-24" r="3" fill="${c}"/><path d="M-6 -48 L-5 -56 L5 -56 L6 -48Z" fill="#8a84b0" ${OL}/><path d="M-6 -36 q-1 -6 1 -10" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`) },
    { id: 'discobol', name: 'Mini-discobal', cat: 'licht', price: 65, dag: 1, h: 80, draw: (x, y) => cyl(x + .5, y + .5, 0, .2, 10, '#2d2550') + box(x + .47, y + .47, .06, .06, 10, 26, '#8a84b0') + at(x + .5, y + .5, 52, `<g class="sh-dball"><circle r="16" fill="#d6dbf2" ${OL}/><path d="M-16 0 H16 M-14 -8 H14 M-14 8 H14 M0 -16 V16 M-8 -14 Q-12 0 -8 14 M8 -14 Q12 0 8 14" stroke="#9aa3c7" stroke-width="1.2" fill="none"/><circle cx="-5" cy="-6" r="3" fill="#fff"/></g>`) + at(x + .5, y + .5, 52, `<circle class="sh-spark" cx="-26" cy="8" r="2.5" fill="#ff5fa2"/><circle class="sh-spark" cx="24" cy="-6" r="2.5" fill="#4c9aff" style="animation-delay:-.6s"/><circle class="sh-spark" cx="18" cy="16" r="2" fill="#ffd32a" style="animation-delay:-1.2s"/>`) },
    /* ---- planten ---- */
    { id: 'plant', name: 'Kamerplant', cat: 'plant', price: 20, vast: 1, h: 75, draw: (x, y) => DRAW.plant({ x, y }) },
    { id: 'cactus', name: 'Cactus', cat: 'plant', price: 20, h: 70, colors: kl('oranje', 'roze', 'blauw'),
      draw: (x, y, c) => cyl(x + .5, y + .5, 0, .24, 18, c) + at(x + .5, y + .5, 18, `<path d="M-7 0 V-38 a7 7 0 0 1 14 0 V0Z" fill="#48c96a" ${OL}/><path d="M-7 -16 H-14 V-28 a4 4 0 0 1 8 0" fill="#48c96a" ${OL}/><path d="M7 -22 H14 V-34 a4 4 0 0 1 -8 0" fill="#48c96a" ${OL}/><path d="M-2 -8 V-34 M3 -10 V-32" stroke="#2e9e4f" stroke-width="1.5"/><circle cy="-46" r="4" fill="#ff8fc7" ${OL1}/>`) },
    { id: 'bloemen', name: 'Bloemen', cat: 'plant', price: 20, h: 60, colors: kl('rood', 'geel', 'roze', 'paars', 'wit'),
      draw: (x, y, c) => cyl(x + .5, y + .5, 0, .2, 16, '#4c9aff') + at(x + .5, y + .5, 16, [[-10, -30], [0, -38], [10, -28], [-4, -22], [6, -18]].map(([a, b], i) => `<path d="M0 0 Q${a / 2} ${b / 2} ${a} ${b}" stroke="#2e9e4f" stroke-width="2.5" fill="none"/><g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-4" rx="3" ry="4.5" fill="${i % 2 ? shade(c, 18) : c}" ${OL1} transform="rotate(${r})"/>`).join('')}<circle r="2.4" fill="#ffd32a"/></g>`).join('')) },
    { id: 'monstera', name: 'Grote plant', cat: 'plant', price: 35, h: 100, draw: (x, y) => { const [cx, cy] = P(x + .5, y + .5, 26); return cyl(x + .5, y + .5, 0, .3, 26, '#f4f1ff') + `<g class="sh-sway slow">${[[-40, -30, -30], [40, -32, 30], [-14, -58, -10], [18, -54, 14], [0, -36, 0]].map(([a, b, r]) => `<g transform="translate(${r1(cx + a / 2)} ${r1(cy + b / 2)}) rotate(${r})"><path d="M0 18 C-24 4 -20 -24 0 -26 C20 -24 24 4 0 18Z" fill="#2e9e4f" ${OL}/><path d="M0 16 V-22 M0 0 L-10 -8 M0 -8 L10 -16" stroke="#2d2550" stroke-width="1.5" fill="none"/></g>`).join('')}</g>`; } },
    { id: 'palm', name: 'Palmboom', cat: 'plant', price: 55, dag: 1, h: 120, draw: (x, y) => DRAW.palm({ x, y }) },
    { id: 'boom', name: 'Boompje', cat: 'plant', price: 50, dag: 1, h: 130, draw: (x, y) => DRAW.boom({ x, y }) },
    /* ---- spelen ---- */
    { id: 'arcade', name: 'Spelkast', cat: 'spel', price: 110, h: 115, draw: (x, y) => DRAW.arcade({ x, y }), use: (x, y) => ({ name: 'Een spelletje spelen', spots: [{ t: [x + 1, y], act: 'game' }] }) },
    { id: 'jukebox', name: 'Jukebox', cat: 'spel', price: 95, h: 100, colors: kl('rood', 'blauw', 'paars'),
      draw: (x, y, c) => box(x + .12, y + .2, .76, .64, 0, 56, c) + at(x + .5, y + .84, 56, `<path d="M-22 0 V-12 A22 18 0 0 1 22 -12 V0Z" fill="${shade(c, 20)}" ${OL}/><path class="sh-neon" d="M-16 -2 V-12 A16 12 0 0 1 16 -12 V-2" fill="none" stroke="#ffd32a" stroke-width="3"/>`) + poly(faceY(x + .22, x + .78, y + .84, 12, 48), '#2d2550') + ['#ff5fa2', '#4c9aff', '#2ecc71'].map((k, i) => flat(faceY(x + .28, x + .72, y + .84, 18 + i * 9, 22 + i * 9), k, `class="sh-neon" style="animation-delay:${i * .3}s"`)).join('') + at(x + .5, y + .84, 80, '<g class="sh-note"><path d="M0 0 V-12 L8 -14 V-2" stroke="#2d2550" stroke-width="2" fill="none"/><circle cx="-2" cy="0" r="3" fill="#2d2550"/><circle cx="6" cy="-2" r="3" fill="#2d2550"/></g>'),
      use: (x, y) => front(x, y, 'dans', 'Dansen bij de muziek') },
    { id: 'piano', name: 'Piano', cat: 'spel', price: 120, w: 2, h: 90, colors: kl('zwart', 'wit', 'rood'),
      draw: (x, y, c) => { let s = box(x + .1, y + .55, .1, .3, 0, 32, '#2d2550') + box(x + 1.8, y + .55, .1, .3, 0, 32, '#2d2550') + box(x + .05, y + .05, 1.9, .5, 0, 74, c) + box(x + .05, y + .55, 1.9, .34, 30, 6, c) + box(x + .15, y + .55, 1.7, .26, 36, 2, '#ffffff'); for (let i = 0; i < 12; i++) if (i % 7 !== 2 && i % 7 !== 6) s += box(x + .22 + i * .14, y + .55, .07, .14, 38, 3, '#2d2550'); return s + gloss(x + .1, x + 1.9, y + .55, 74) + at(x + 1, y + .3, 74, `<rect x="-10" y="-14" width="20" height="14" rx="2" fill="#fff" ${OL1}/><path d="M-6 -10 H6 M-6 -6 H6" stroke="#2d2550" stroke-width="1.2"/>`); },
      use: (x, y) => front(x, y, 'dj', 'Piano spelen', 2, 1) },
    { id: 'hobbelpaard', name: 'Hobbelpaard', cat: 'spel', price: 45, h: 70, draw: (x, y) => DRAW.paard({ x, y }), use: (x, y) => ({ name: 'Hobbelen', seat: 1, spots: [{ t: [x, y], act: 'hobbel', at: [x + .5, y + .5, 18] }] }) },
    { id: 'trampoline', name: 'Trampoline', cat: 'spel', price: 100, w: 2, d: 2, flat: 1, h: 40, draw: (x, y) => DRAW.tramp({ x, y }), use: (x, y) => ({ name: 'Trampolinespringen', spots: [{ t: [x, y], act: 'spring', at: [x + 1, y + 1, 16] }] }) },
    { id: 'ballenbak', name: 'Ballenbak', cat: 'spel', price: 150, w: 3, d: 3, flat: 1, h: 50, dag: 1, draw: (x, y) => DRAW.ballenbak({ x, y, w: 3, d: 3 }), use: () => ({ area: 'bal', name: 'In de ballenbak' }) },
    { id: 'dansvloer', name: 'Dansvloer', cat: 'spel', price: 130, w: 3, d: 3, flat: 1, h: 20, dag: 1, draw: (x, y) => DRAW.dansvloer({ x, y, w: 3, d: 3 }), use: () => ({ area: 'dans', name: 'Dansen' }) },
    { id: 'teleport', name: 'Teleporter', cat: 'spel', price: 90, flat: 1, h: 90, dag: 1, draw: (x, y) => DRAW.teleport({ x, y }), use: () => ({ area: 'draai', name: 'Teleporteren' }) },
    { id: 'schommel', name: 'Schommel', cat: 'spel', price: 85, h: 125, dag: 1, draw: (x, y) => DRAW.schommel({ x, y }), use: (x, y) => ({ name: 'Schommelen', seat: 1, spots: [{ t: [x, y], act: 'schommel', at: [x + .5, y + .5, 22] }] }) },
    { id: 'zwembadje', name: 'Zwembadje', cat: 'spel', price: 95, w: 2, d: 2, flat: 1, h: 40, dag: 1, draw: (x, y) => DRAW.bad({ x, y }), use: () => ({ area: 'zwem', name: 'Pootjebaden' }) },
    { id: 'dj', name: 'DJ-tafel', cat: 'spel', price: 140, w: 3, h: 70, dag: 1, draw: (x, y) => DRAW.dj({ x, y, w: 3 }), use: (x, y) => ({ name: 'DJ zijn', spots: [{ t: [x + 1, y + 1], act: 'dj' }] }) },
    { id: 'speaker', name: 'Grote speaker', cat: 'spel', price: 40, h: 95, dag: 1, draw: (x, y) => DRAW.speaker({ x, y }) },
    { id: 'strandbal', name: 'Strandbal', cat: 'spel', price: 10, h: 40, dag: 1, draw: (x, y) => DRAW.strandbal({ x, y }) },
    { id: 'robot', name: 'Robot', cat: 'spel', price: 70, h: 85, dag: 1, draw: (x, y) => DRAW.robot({ x, y }) },
    /* ---- eten en snoep ---- */
    { id: 'koelkast', name: 'Koelkast', cat: 'eten', price: 60, h: 125, colors: kl('wit', 'roze', 'turkoois', 'geel'),
      draw: (x, y, c) => box(x + .1, y + .12, .8, .76, 0, 112, c) + ln([x + .1, y + .88, 74], [x + .9, y + .88, 74], 'stroke="#2d2550" stroke-width="2"') + box(x + .72, y + .88, .05, .03, 30, 30, '#8a84b0') + box(x + .72, y + .88, .05, .03, 82, 20, '#8a84b0') + onWall('r', x + .4, y + .88, 50, `<circle cx="-6" r="4" fill="#ff6b6b" ${OL1}/><rect x="2" y="-10" width="9" height="9" rx="2" fill="#4c9aff" ${OL1}/><path d="M-8 14 l4 -4 l4 4" stroke="#2ecc71" stroke-width="3" fill="none"/>`) + flat(faceY(x + .16, x + .3, y + .88, 10, 104), '#fff', 'opacity=".35"'),
      use: (x, y) => front(x, y, 'ijs', 'Een ijsje pakken') },
    { id: 'snoepautomaat', name: 'Kauwgomautomaat', cat: 'eten', price: 55, h: 95, draw: (x, y) => DRAW.snoepauto({ x, y }), use: (x, y) => front(x, y, 'snoep', 'Een kauwgombal halen') },
    { id: 'popcorn', name: 'Popcornmachine', cat: 'eten', price: 60, h: 100, dag: 1, draw: (x, y) => DRAW.popcorn({ x, y }), use: (x, y) => front(x, y, 'popcorn', 'Popcorn halen') },
    { id: 'ijskar', name: 'IJskar', cat: 'eten', price: 120, w: 2, h: 115, dag: 1, draw: (x, y) => DRAW.ijskar({ x, y, w: 2 }), use: (x, y) => front(x, y, 'ijs', 'Een ijsje halen', 2) },
    { id: 'taart', name: 'Feesttaart', cat: 'eten', price: 50, w: 2, h: 80, dag: 1, draw: (x, y) => DRAW.taart({ x, y, w: 2 }), use: (x, y) => front(x, y, 'snoep', 'Een stukje taart', 2) },
    { id: 'lolly', name: 'Reuzelolly', cat: 'eten', price: 30, h: 120, dag: 1, colors: kl('roze', 'blauw', 'groen', 'oranje'), draw: (x, y, c) => DRAW.lolly({ x, y, c }) },
    /* ---- dieren ---- */
    { id: 'kat', name: 'Poes in mandje', cat: 'dier', price: 45, h: 50, draw: (x, y) => DRAW.kat({ x, y }) },
    { id: 'beer', name: 'Knuffelbeer', cat: 'dier', price: 25, h: 75, draw: (x, y) => DRAW.beer({ x, y }) },
    { id: 'hond', name: 'Hond in mand', cat: 'dier', price: 50, h: 55, colors: kl('blauw', 'rood', 'groen'),
      draw: (x, y, c) => at(x + .5, y + .5, 0, `<ellipse cy="-2" rx="28" ry="11" fill="${c}" ${OL}/><ellipse cy="-6" rx="21" ry="7" fill="${shade(c, -24)}"/><g class="sh-breath"><ellipse cx="2" cy="-12" rx="15" ry="9" fill="#e0a868" ${OL}/><circle cx="-11" cy="-20" r="9" fill="#e0a868" ${OL}/><ellipse cx="-17" cy="-22" rx="4" ry="7" fill="#8a5a2b" ${OL1} transform="rotate(20 -17 -22)"/><ellipse cx="-6" cy="-24" rx="4" ry="7" fill="#8a5a2b" ${OL1} transform="rotate(-15 -6 -24)"/><circle cx="-15" cy="-17" r="2" fill="#2d2550"/><path d="M-9 -20 q2 2 4 0" stroke="#2d2550" stroke-width="1.5" fill="none"/></g><path class="sh-tail" d="M16 -14 q10 -6 8 -14" fill="none" stroke="#2d2550" stroke-width="6" stroke-linecap="round"/><path class="sh-tail" d="M16 -14 q10 -6 8 -14" fill="none" stroke="#e0a868" stroke-width="3" stroke-linecap="round"/>`) },
    { id: 'vissenkom', name: 'Vissenkom', cat: 'dier', price: 40, h: 75, draw: (x, y) => cyl(x + .5, y + .5, 0, .18, 26, '#a8734a') + at(x + .5, y + .5, 26, `<circle cy="-18" r="18" fill="#a8e4ff" opacity=".9" ${OL}/><path d="M-16 -14 Q0 -8 16 -14 V-4 Q0 4 -16 -4Z" fill="#5cc8ff" opacity=".6"/><g class="sh-fish"><path d="M-6 -14 C-3 -18 3 -18 6 -14 C3 -10 -3 -10 -6 -14Z M5 -14 L10 -18 L10 -10Z" fill="#ff9f43" ${OL1}/></g><path d="M-8 -30 q4 -4 8 -3" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`) },
    { id: 'aquarium', name: 'Aquarium', cat: 'dier', price: 110, w: 2, h: 90, dag: 1, draw: (x, y) => DRAW.aquarium({ x, y, w: 2 }), use: (x, y) => ({ name: 'Naar de vissen kijken', spots: rng(2, i => ({ t: [x + i, y + 1], act: 'kijk' })) }) },
    /* ---- bijzonder ---- */
    { id: 'schatkist', name: 'Schatkist', cat: 'extra', price: 90, h: 55, dag: 1, draw: (x, y) => DRAW.schatkist({ x, y }), use: (x, y) => front(x, y, 'juich', 'De schat bekijken') },
    { id: 'harnas', name: 'Ridderharnas', cat: 'extra', price: 80, h: 110, dag: 1, draw: (x, y) => DRAW.harnas({ x, y }) },
    { id: 'kampvuur', name: 'Kampvuur', cat: 'extra', price: 60, h: 60, dag: 1, draw: (x, y) => DRAW.vuur({ x, y }) },
    { id: 'zandkasteel', name: 'Zandkasteel', cat: 'extra', price: 35, h: 60, dag: 1, draw: (x, y) => DRAW.zandkasteel({ x, y }) },
    { id: 'parasol', name: 'Parasol', cat: 'extra', price: 45, h: 120, dag: 1, draw: (x, y) => DRAW.parasol({ x, y }) },
    { id: 'feestboom', name: 'Lichtjesboom', cat: 'extra', price: 75, h: 120, dag: 1, colors: kl('groen', 'wit', 'roze'),
      draw: (x, y, c) => cyl(x + .5, y + .5, 0, .2, 12, '#c0392b') + at(x + .5, y + .5, 12, `<path d="M0 -96 L-30 -6 H30Z" fill="${c}" ${OL}/><path d="M0 -96 L-22 -40 H22Z" fill="${shade(c, 10)}" ${OL1}/>${[[-12, -20, '#ff5fa2'], [10, -26, '#ffd32a'], [-4, -48, '#4c9aff'], [14, -12, '#ff9f43'], [-18, -10, '#2ecc71'], [6, -62, '#ff5fa2'], [-6, -74, '#fff']].map(([a, b, k], i) => `<circle class="sh-spark" style="animation-delay:-${i * .3}s" cx="${a}" cy="${b}" r="3.5" fill="${k}" ${OL1}/>`).join('')}<g transform="translate(0 -100)">${star(9, '#ffd32a')}</g>`) },
    { id: 'raket', name: 'Raketmodel', cat: 'extra', price: 95, h: 120, dag: 1, colors: kl('wit', 'rood'),
      draw: (x, y, c) => at(x + .5, y + .5, 0, `<ellipse cy="-2" rx="22" ry="9" fill="#8a84b0" ${OL}/><path d="M-10 -8 L-20 0 L-12 -24Z M10 -8 L20 0 L12 -24Z" fill="#ff6b6b" ${OL}/><path d="M-12 -10 C-14 -50 -6 -80 0 -96 C6 -80 14 -50 12 -10Z" fill="${c}" ${OL}/><circle cy="-56" r="7" fill="#5cc8ff" ${OL}/><path d="M-6 -96 C-3 -102 3 -102 6 -96" fill="#ff6b6b"/><path d="M-6 -40 q-2 -20 2 -38" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`) },
    { id: 'zuil', name: 'Zuil met beeld', cat: 'extra', price: 70, h: 110, dag: 1, colors: kl('wit', 'geel'),
      draw: (x, y, c) => box(x + .2, y + .2, .6, .6, 0, 8, shade(c, -6)) + cyl(x + .5, y + .5, 8, .22, 56, c) + box(x + .18, y + .18, .64, .64, 64, 6, shade(c, -6)) + at(x + .5, y + .5, 70, `<circle cy="-16" r="12" fill="${c}" ${OL}/><circle cx="-4" cy="-18" r="1.6" fill="#2d2550"/><circle cx="4" cy="-18" r="1.6" fill="#2d2550"/><path d="M-4 -12 q4 3 8 0" stroke="#2d2550" stroke-width="1.5" fill="none"/>`) },
    /* ---- vloerkleden (je kunt erop lopen) ---- */
    { id: 'kleed', name: 'Vloerkleed', cat: 'kleed', rug: 1, price: 30, w: 2, d: 3, h: 10, colors: kl('rood', 'blauw', 'roze', 'groen', 'paars', 'geel'),
      draw: (x, y, c) => quad(x + .1, y + .1, 1.8, 2.8, .5, c) + flat(quadA(x + .3, y + .3, 1.4, 2.4, .6), 'none', 'stroke="#fff" stroke-width="3" opacity=".7"') + flat(quadA(x + .55, y + .6, .9, 1.8, .6), shade(c, 14)) },
    { id: 'rondkleed', name: 'Rond kleed', cat: 'kleed', rug: 1, price: 30, w: 2, d: 2, h: 10, colors: kl('geel', 'turkoois', 'roze', 'paars', 'oranje'),
      draw: (x, y, c) => ell(x + 1, y + 1, .5, .9, c) + ell(x + 1, y + 1, .6, .66, shade(c, 16), 'stroke="#fff" stroke-width="2.5"') + ell(x + 1, y + 1, .7, .34, c, 'stroke="#fff" stroke-width="2"') },
    { id: 'streepkleed', name: 'Streepkleed', cat: 'kleed', rug: 1, price: 35, w: 3, d: 2, h: 10, colors: kl('blauw', 'rood', 'groen', 'paars'),
      draw: (x, y, c) => { let s = quad(x + .1, y + .1, 2.8, 1.8, .5, '#fff'); for (let i = 0; i < 7; i += 2) s += flat(quadA(x + .1 + i * .4, y + .1, .4, 1.8, .6), c); return s + poly(quadA(x + .1, y + .1, 2.8, 1.8, .6), 'none'); } },
    { id: 'damkleed', name: 'Damkleed', cat: 'kleed', rug: 1, price: 35, w: 2, d: 2, h: 10, dag: 1, colors: kl('zwart', 'rood', 'blauw'),
      draw: (x, y, c) => { let s = quad(x + .1, y + .1, 1.8, 1.8, .5, '#fff'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) s += flat(quadA(x + .1 + i * .45, y + .1 + j * .45, .45, .45, .6), c); return s + poly(quadA(x + .1, y + .1, 1.8, 1.8, .6), 'none'); } },
    { id: 'hartkleed', name: 'Hartjeskleed', cat: 'kleed', rug: 1, price: 40, w: 2, d: 2, h: 10, dag: 1, colors: kl('roze', 'rood', 'paars'),
      draw: (x, y, c) => quad(x + .1, y + .1, 1.8, 1.8, .5, shade(c, 30)) + [[.6, .6], [1.4, .6], [1, 1], [.6, 1.4], [1.4, 1.4]].map(([a, b]) => at(x + a, y + b, 1, `<path d="M0 4 C-10 -2 -8 -10 -3 -9 Q0 -8 0 -5 Q0 -8 3 -9 C8 -10 10 -2 0 4Z" fill="${c}" transform="scale(1 .55)"/>`)).join('') },
    /* ---- aan de muur ---- */
    { id: 'schilderij', name: 'Schilderij', cat: 'muur', wall: 1, price: 30, h: 70, colors: kl('geel', 'zwart', 'wit', 'rood'),
      draw: c => `<rect x="-24" y="-20" width="48" height="38" rx="3" fill="${c}" ${OL}/><rect x="-18" y="-14" width="36" height="26" fill="#bfe9ff"/><circle cx="8" cy="-6" r="4.5" fill="#ffd32a"/><path d="M-18 12 L-6 -2 L4 8 L10 2 L18 12Z" fill="#2ecc71" ${OL1}/>` },
    { id: 'poster', name: 'Sterrenposter', cat: 'muur', wall: 1, price: 20, h: 70, colors: kl('paars', 'blauw', 'roze'),
      draw: c => `<rect x="-17" y="-26" width="34" height="46" rx="2" fill="${c}" ${OL}/><g transform="translate(0 -6)">${star(11, '#ffd32a')}</g><rect x="-10" y="10" width="20" height="4" rx="2" fill="#fff"/><circle cx="-12" cy="-22" r="1.6" fill="#fff"/><circle cx="12" cy="-22" r="1.6" fill="#fff"/>` },
    { id: 'raketposter', name: 'Raketposter', cat: 'muur', wall: 1, price: 25, h: 70, draw: () => `<rect x="-17" y="-26" width="34" height="46" rx="2" fill="#2a3566" ${OL}/><circle cx="-9" cy="-18" r="1.5" fill="#fff"/><circle cx="10" cy="-2" r="1.5" fill="#fff"/><path d="M0 -20 C6 -12 6 0 4 6 H-4 C-6 0 -6 -12 0 -20Z" fill="#fff" ${OL1}/><circle cy="-8" r="2.5" fill="#5cc8ff"/><path d="M-4 6 L-8 12 L-3 9 Z M4 6 L8 12 L3 9Z" fill="#ff6b6b"/><path class="sh-fire" d="M-2 9 C-3 14 0 18 0 18 C0 18 3 14 2 9Z" fill="#ff9f43"/>` },
    { id: 'klok', name: 'Klok', cat: 'muur', wall: 1, price: 20, h: 60, colors: kl('rood', 'blauw', 'wit'),
      draw: c => `<circle r="15" fill="${c}" ${OL}/><circle r="11" fill="#fff"/><path d="M0 0 V-8 M0 0 L6 2" stroke="#2d2550" stroke-width="2" stroke-linecap="round"/><circle r="1.5" fill="#2d2550"/>` },
    { id: 'plank', name: 'Wandplank', cat: 'muur', wall: 1, price: 25, h: 60, colors: kl('wit', 'geel'),
      draw: c => `<rect x="-26" y="2" width="52" height="6" rx="2" fill="${c === '#f4f1ff' ? '#b07a4c' : '#ffb020'}" ${OL}/><rect x="-20" y="-14" width="10" height="16" rx="2" fill="#ff6b6b" ${OL1}/><rect x="-8" y="-18" width="8" height="20" rx="2" fill="#4c9aff" ${OL1}/><path d="M6 2 V-8 C6 -14 18 -14 18 -8 V2Z" fill="#2ecc71" ${OL1}/><path d="M12 -12 q-6 -8 -2 -12 M12 -12 q6 -8 2 -12" stroke="#2e9e4f" stroke-width="2" fill="none"/>` },
    { id: 'spiegel', name: 'Spiegel', cat: 'muur', wall: 1, price: 35, h: 80, colors: kl('geel', 'roze', 'wit'),
      draw: c => `<ellipse rx="16" ry="24" fill="${c}" ${OL}/><ellipse rx="11" ry="19" fill="#d8f2ff"/><path d="M-6 -10 L2 -16 M-6 -2 L6 -12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
    { id: 'neonhart', name: 'Neon hartje', cat: 'muur', wall: 1, price: 45, h: 60, dag: 1, colors: kl('roze', 'rood', 'turkoois'),
      draw: c => `<path d="M0 14 C-22 0 -18 -18 -8 -16 Q-2 -15 0 -8 Q2 -15 8 -16 C18 -18 22 0 0 14Z" fill="none" stroke="${c}" stroke-width="9" opacity=".3"/><path class="sh-neon" d="M0 14 C-22 0 -18 -18 -8 -16 Q-2 -15 0 -8 Q2 -15 8 -16 C18 -18 22 0 0 14Z" fill="none" stroke="${c}" stroke-width="4"/>` },
    { id: 'neonster', name: 'Neon ster', cat: 'muur', wall: 1, price: 45, h: 60, dag: 1, colors: kl('geel', 'blauw', 'groen'),
      draw: c => `<g opacity=".3">${star(19, 'none').replace(OL1, `stroke="${c}" stroke-width="9" stroke-linejoin="round"`)}</g><g class="sh-neon">${star(19, 'none').replace(OL1, `stroke="${c}" stroke-width="4" stroke-linejoin="round"`)}</g>` },
    { id: 'slinger', name: 'Vlaggenlijn', cat: 'muur', wall: 1, price: 15, h: 50, draw: () => `<path d="M-30 -14 Q0 0 30 -14" fill="none" stroke="#2d2550" stroke-width="2"/>${[-22, -8, 8, 22].map((a, i) => `<path d="M${a - 5} ${-12 + Math.abs(a) * -.12 + 6} h10 l-5 11z" fill="${DISCO[i]}" ${OL1}/>`).join('')}` },
    { id: 'dartbord', name: 'Dartbord', cat: 'muur', wall: 1, price: 30, h: 60, dag: 1, draw: () => `<circle r="17" fill="#2d2550"/><circle r="15" fill="#ff6b6b"/><circle r="11" fill="#fff"/><circle r="7" fill="#2ecc71"/><circle r="3" fill="#ff6b6b"/><path d="M4 -4 L14 -14" stroke="#ffd32a" stroke-width="2.5"/>` },
    { id: 'wandlamp', name: 'Wandlamp', cat: 'muur', wall: 1, price: 25, h: 60, colors: kl('geel', 'turkoois'),
      draw: c => `<circle class="sh-glow" r="22" fill="#fff3a0" opacity=".35"/><rect x="-3" y="-2" width="6" height="14" rx="2" fill="#8a84b0" ${OL1}/><path d="M-12 -2 L12 -2 L7 -18 L-7 -18Z" fill="${c}" ${OL}/>` },
    { id: 'schild', name: 'Ridderschild', cat: 'muur', wall: 1, price: 40, h: 70, dag: 1, colors: kl('rood', 'blauw'),
      draw: c => `<path d="M-16 -20 H16 V2 C16 14 0 22 0 22 C0 22 -16 14 -16 2Z" fill="${c}" ${OL}/><path d="M0 -20 V20 M-16 -4 H16" stroke="#ffd32a" stroke-width="4"/><path d="M-16 -20 H16 V2 C16 14 0 22 0 22 C0 22 -16 14 -16 2Z" fill="none" ${OL}/>` },
    { id: 'regenboog', name: 'Regenboog', cat: 'muur', wall: 1, price: 35, h: 60, dag: 1, draw: () => ['#ff6b6b', '#ff9f43', '#ffd32a', '#2ecc71', '#4c9aff', '#a259ff'].map((k, i) => `<path d="M${-26 + i * 3.5} 10 A${26 - i * 3.5} ${24 - i * 3.5} 0 0 1 ${26 - i * 3.5} 10" fill="none" stroke="${k}" stroke-width="4"/>`).join('') + `<path d="M-30 10 q4 -6 10 -2 q6 -4 8 2Z M30 10 q-4 -6 -10 -2 q-6 -4 -8 2Z" fill="#fff" ${OL1}/>` }
  ];
  /* alle varianten (basis + kleur) */
  const FURNI = {};
  FB.forEach(b => {
    b.w = b.w || 1; b.d = b.d || 1;
    const cs = b.colors || [[null, null]];
    cs.forEach(([kn, c], i) => {
      const id = b.colors ? `${b.id}-${kn}` : b.id;
      FURNI[id] = { id, base: b, name: b.colors ? `${b.name} ${kn}` : b.name, c, price: b.price + (i >= 2 ? 5 : 0), vast: !b.dag && (i < 2 || b.vast), w: b.w, d: b.d, wall: !!b.wall, rug: !!b.rug, flat: !!(b.flat || b.rug), cat: b.cat };
    });
  });
  const FCATS = [['zit', 'Zitten'], ['tafel', 'Tafels en kasten'], ['slaap', 'Slapen'], ['licht', 'Lampen'], ['plant', 'Planten'], ['spel', 'Spelen'], ['eten', 'Eten en snoep'], ['dier', 'Dieren'], ['kleed', 'Vloerkleden'], ['muur', 'Aan de muur'], ['extra', 'Bijzonder']];
  const fDraw = (f, x, y) => { const F = FURNI[f]; return F.wall ? F.base.draw(F.c) : (F.rug ? '' : shadowF(x, y, F.w, F.d)) + F.base.draw(x, y, F.c); };
  /* de dagwinkel: elke dag 20 andere meubels (die niet altijd in de winkel liggen) */
  function dayFurni(d = dayId()) {
    const r = seeded(+d.slice(3) % 233280), pool = Object.values(FURNI).filter(F => !F.vast).map(F => F.id);
    const out = []; while (out.length < 20 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }
  const inv = p => H(p).inv || (H(p).inv = {});
  const places = p => H(p).place || (H(p).place = {});
  /* een plaatje van één meubel (voor de winkel en je opslag) */
  /* plaatjes worden onthouden: dan hoeven ze niet steeds opnieuw getekend te worden (sneller) */
  const PICS = new Map(), keep = (k, make) => { let v = PICS.get(k); if (v === undefined) { v = make(); if (PICS.size > 400) PICS.clear(); PICS.set(k, v); } return v; };
  function furniPic(f) { return keep('f:' + f, () => furniPic0(f)); }
  function furniPic0(f) {
    const F = FURNI[f]; if (!F) return '';
    if (F.wall) return `<svg viewBox="-34 -34 68 68" aria-hidden="true"><g transform="matrix(1 .5 0 1 0 -4)">${F.base.draw(F.c)}</g></svg>`;
    const x = 4, y = 4, h = F.base.h || 80, x0 = OX - F.d * TW - 10, x1 = OX + F.w * TW + 10, yb = OY + (8 + F.w + F.d) * TH + 8, yt = OY + 8 * TH - h - 6;
    const W = x1 - x0, Hh = yb - yt, S = Math.max(W, Hh);
    return `<svg viewBox="${r1(x0 - (S - W) / 2)} ${r1(yt - (S - Hh) / 2)} ${r1(S)} ${r1(S)}" aria-hidden="true">${fDraw(f, x, y)}</svg>`;
  }
  /* geplaatste meubels omzetten naar dingen in de kamer */
  const okPlace = e => e && FURNI[e.f] && (FURNI[e.f].wall ? (e.side === 'l' || e.side === 'r') && Number.isInteger(e.at) && e.at >= 0 && e.at < N : Number.isInteger(e.x) && Number.isInteger(e.y) && e.x >= 0 && e.y >= 0 && e.x + FURNI[e.f].w <= N && e.y + FURNI[e.f].d <= N);
  const cleanPlaces = o => { const out = {}; if (!o || typeof o !== 'object') return out; Object.keys(o).slice(0, 40).forEach(id => { if (room(id) && Array.isArray(o[id])) out[id] = o[id].filter(okPlace).slice(0, 60).map(e => FURNI[e.f].wall ? { f: e.f, side: e.side, at: e.at } : { f: e.f, x: e.x, y: e.y }); }); return out; };
  function toItem(e, pi) {
    const F = FURNI[e.f], use = F.base.use ? F.base.use(e.x, e.y) : {};
    return { k: '_f', f: e.f, x: e.x, y: e.y, w: F.w, d: F.d, pi, ...(F.flat ? { flat: 1 } : {}), ...use };
  }
  DRAW._f = it => fDraw(it.f, it.x, it.y);
  const LIVE = new Map();
  /* de kamer zoals hij nu is: de vaste dingen plus wat er is neergezet */
  function live(id, own) {
    const R = room(id), list = own || (G && G.furni && G.furni[id]) || [];
    if (!list.length) return R;
    const key = id + '#' + (own ? 'p' + JSON.stringify(own).length + ':' + list.length : G.fver); if (!own && LIVE.has(key)) return LIVE.get(key);
    const floor = [], wall = [];
    list.forEach((e, pi) => { if (!okPlace(e)) return; (FURNI[e.f].wall ? wall : floor).push([e, pi]); });
    const L = Object.create(R);
    L._g = null;
    L.items = [...R.items, ...floor.map(([e, pi]) => toItem(e, pi))];
    L.deco = () => R.deco() + wall.map(([e, pi]) => { const F = FURNI[e.f]; return `<g class="sh-wi" data-p="${pi}">${onWall(e.side, e.side === 'l' ? 0 : e.at + .5, e.side === 'l' ? e.at + .5 : 0, F.base.h > 70 ? 92 : 88, F.base.draw(F.c))}</g>`; }).join('');
    if (!own) { LIVE.clear(); LIVE.set(key, L); }
    return L;
  }
  const ACT = ['zit', 'kijk', 'lees', 'dans', 'spring', 'schommel', 'ijs', 'zwem', 'bal', 'glij', 'game', 'dj', 'hobbel', 'draai', 'snoep', 'popcorn', 'juich'];
  const EMO = ['zwaai', 'ster', 'check', 'cadeau', 'vuur', 'trofee'];
  const doorTile = d => d.side === 'l' ? [0, d.at] : [d.at, 0];
  const doorIn = d => d.side === 'l' ? [1, d.at] : [d.at, 1];
  const zOf = it => it.top ? 9000 : it.flat ? 1 : it.seat ? 10 * (it.x + it.y) + 2 : 10 * (it.x + it.y) + 6;

  function doorSvg(R, d, i) {
    const n = d.at, name = room(d.to).name, frame = R.dark ? '#5a4e8c' : R.garden ? '#c98b4e' : '#fff';
    if (d.side === 'l') return `<g class="sh-door" data-door="${i}">${poly(faceX(0, n + .08, n + .92, 0, 92), frame)}${flat(faceX(0, n + .18, n + .9, 0, 84), '#2d2550')}${flat(faceX(0, n + .18, n + .9, 0, 10), 'rgba(255,255,255,.12)')}${poly([[0, n + .18, 0], [.55, n + .18, 0], [.55, n + .18, 84], [0, n + .18, 84]], '#c98b4e')}${at(.45, n + .18, 42, `<circle r="3" fill="#ffd32a" ${OL1}/>`)}${sign('l', 0, n + .5, 110, name)}</g>`;
    return `<g class="sh-door" data-door="${i}">${poly(faceY(n + .08, n + .92, 0, 0, 92), frame)}${flat(faceY(n + .1, n + .82, 0, 0, 84), '#2d2550')}${flat(faceY(n + .1, n + .82, 0, 0, 10), 'rgba(255,255,255,.12)')}${poly([[n + .82, 0, 0], [n + .82, .55, 0], [n + .82, .55, 84], [n + .82, 0, 84]], '#c98b4e')}${at(n + .82, .45, 42, `<circle r="3" fill="#ffd32a" ${OL1}/>`)}${sign('r', n + .5, 0, 110, name)}</g>`;
  }
  /* achtergrond: lucht (tuin), muren, vloer, versiering en deuren */
  function roomBg(R) {
    let s = `<defs><linearGradient id="shsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc8ff"/><stop offset="1" stop-color="#d4f3ff"/></linearGradient></defs>`;
    if (R.garden && R.night) {
      s += `<defs><linearGradient id="shnight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141838"/><stop offset="1" stop-color="#3d3a78"/></linearGradient></defs><rect x="64" y="-30" width="672" height="366" rx="34" fill="url(#shnight)"/><g transform="translate(640 70)"><circle r="28" fill="#fff6c8" ${OL}/><circle cx="-9" cy="-6" r="5" fill="#ece0a0"/><circle cx="8" cy="8" r="4" fill="#ece0a0"/></g>`;
      const rs = seeded(4); for (let i = 0; i < 22; i++) s += `<circle cx="${r1(90 + rs() * 620)}" cy="${r1(10 + rs() * 200)}" r="${r1(1 + rs() * 1.8)}" fill="#fff" class="sh-spark" style="animation-delay:-${r1(rs() * 2)}s"/>`;
    } else if (R.garden) {
      s += `<rect x="64" y="-30" width="672" height="366" rx="34" fill="url(#shsky)"/><g transform="translate(150 70)"><g class="sh-sunr">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -40 V-50" stroke="#ffb020" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="30" fill="#ffd32a" ${OL}/><path d="M-10 4 q10 10 20 0" fill="none" stroke="#2d2550" stroke-width="2.5" stroke-linecap="round"/><circle cx="-9" cy="-6" r="2.5" fill="#2d2550"/><circle cx="9" cy="-6" r="2.5" fill="#2d2550"/></g>`;
      s += `<g class="sh-cloud"><path d="M250 150 q8 -24 32 -16 q14 -20 36 -4 q24 0 20 22Z" fill="#fff" ${OL}/></g><g class="sh-cloud c2"><path d="M560 60 q8 -22 30 -14 q12 -18 32 -4 q22 0 18 20Z" fill="#fff" ${OL}/></g>`;
    }
    const E = R.edge, thick = 16;
    s += poly([[0, N, 0], [N, N, 0], [N, N, -thick], [0, N, -thick]], shade(E, -6)) + poly([[N, 0, 0], [N, N, 0], [N, N, -thick], [N, 0, -thick]], shade(E, -18));
    if (R.garden) {
      const hc = R.hedge || '#3cb45a', hc2 = shade(hc, 8), hh = R.right === 'zee' ? 34 : 58;
      const hedgeL = poly(faceX(0, 0, N, 0, hh), hc) + Array.from({ length: 21 }, (_, i) => at(0, i * .5, hh - 2, `<circle r="12" fill="${i % 2 ? hc : hc2}" ${OL}/>`)).join('') + flat(faceX(0, .05, N, 2, hh - 8), hc);
      if (R.right === 'zee') {
        s += poly(faceY(0, N, 0, 0, 48), '#4cb6f0') + flat(faceY(0, N, 0, 30, 48), '#7fd3ff') + onWall('r', 5, 0, 30, `<g class="sh-wave">${Array.from({ length: 8 }, (_, i) => `<path d="M${-146 + i * 34} 0 q8 -6 17 0 q8 6 17 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g>`) + onWall('r', 6.5, 0, 46, `<g class="sh-boat"><path d="M-14 0 H14 L9 7 H-9Z" fill="#ff6b6b" ${OL1}/><path d="M0 0 V-22 L12 -4Z" fill="#fff" ${OL1}/></g>`) + flat(faceY(0, N, 0, 0, 6), '#fff', 'opacity=".7" class="sh-neon"');
        s += hedgeL;
      } else if (R.right === 'hedge') {
        s += hedgeL + poly(faceY(0, N, 0, 0, hh), hc) + Array.from({ length: 21 }, (_, i) => at(i * .5, 0, hh - 2, `<circle r="12" fill="${i % 2 ? hc2 : hc}" ${OL}/>`)).join('') + flat(faceY(.05, N, 0, 2, hh - 8), hc);
      } else s += hedgeL + poly(faceY(0, N, 0, 0, WALL), R.wr) + poly([[-.3, -.3, WALL], [N + .3, -.3, WALL], [N + .3, 0, WALL], [0, 0, WALL]], R.cap) + poly([[N, -.3, 0], [N, 0, 0], [N, 0, WALL], [N, -.3, WALL]], shade(R.wr, -20)) + poly([[N, -.3, WALL], [N + .3, -.3, WALL], [N + .3, 0, WALL], [N, 0, WALL]], shade(R.cap, -10));
    } else {
      s += poly(faceX(0, 0, N, 0, WALL), R.wl) + poly(faceY(0, N, 0, 0, WALL), R.wr);
      s += flat(faceX(0, 0, N, 0, 10), shade(R.wl, -16)) + flat(faceY(0, N, 0, 0, 10), shade(R.wr, -16));
      s += poly([[-.3, -.3, WALL], [-.3, N, WALL], [0, N, WALL], [0, 0, WALL]], R.cap) + poly([[-.3, -.3, WALL], [N, -.3, WALL], [N, 0, WALL], [0, 0, WALL]], R.cap);
      s += poly([[-.3, N, -thick], [0, N, -thick], [0, N, WALL], [-.3, N, WALL]], shade(R.wl, -24)) + poly([[N, -.3, -thick], [N, 0, -thick], [N, 0, WALL], [N, -.3, WALL]], shade(R.wr, -30));
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = R.tile(x, y), [f, e] = Array.isArray(t) ? t : [t, '']; s += flat(quadA(x, y, 1, 1, 0), f, `stroke="rgba(45,37,80,.12)" stroke-width="1" ${e}`); }
    s += poly(quadA(0, 0, N, N, 0), 'none');
    s += R.deco() + R.doors.map((d, i) => doorSvg(R, d, i)).join('');
    return s;
  }
  const itemSvg = (it, i, live) => { const c = [live && (it.spots || it.area) ? 'sh-it' : '', it.pi != null ? 'sh-pi' : ''].filter(Boolean).join(' '); return `<g ${c ? `class="${c}" data-i="${i}"` : ''}${it.pi != null ? ` data-p="${it.pi}"` : ''}>${DRAW[it.k](it)}</g>`; };
  /* een plaatje van de hele kamer (voor het startscherm en de kamerlijst) */
  function roomPic(id, vb = '56 4 688 504', own) { return keep('r:' + id + '|' + vb + '|' + (own && own.length ? JSON.stringify(own) : ''), () => roomPic0(id, vb, own)); }
  function roomPic0(id, vb, own) {
    const R = own ? live(id, own) : room(id), items = R.items.map((it, i) => [zOf(it), itemSvg(it, i)]).sort((a, b) => a[0] - b[0]).map(a => a[1]).join('');
    /* een plaatje staat stil: vlinders en vuurvliegjes vliegen niet (dat scheelt veel rekenwerk) */
    return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${roomBg(R)}${items}</svg>`.replace(/<animateMotion dur="[\d.]+s" repeatCount="indefinite"/g, '<animateMotion dur="0.01s" fill="freeze"');
  }
  /* de kamer om in te spelen: elk meubel een eigen laag, zodat je er voor of achter kunt lopen */
  const roomLive = R => `<svg class="sh-bg" viewBox="0 0 ${WW} ${WH}" width="${WW}" height="${WH}">${roomBg(R)}<polygon class="sh-mark" points=""/><polygon class="sh-hov" points=""/></svg>`
    + R.items.map((it, i) => `<svg class="sh-is" viewBox="0 0 ${WW} ${WH}" width="${WW}" height="${WH}" style="z-index:${zOf(it)}">${itemSvg(it, i, true)}</svg>`).join('') + '<div class="sh-bubs"></div>';

  /* ---------- lopen: welke vakjes zijn vrij, en de kortste weg ---------- */
  function grid(R) {
    if (R._g) return R._g;
    const block = new Set(), seat = new Set();
    R.items.forEach(it => {
      if (it.top || it.flat) return;
      for (let a = 0; a < it.w; a++) for (let b = 0; b < it.d; b++) block.add((it.x + a) + ',' + (it.y + b));
      (it.spots || []).forEach(s => { if (block.has(s.t.join())) seat.add(s.t.join()); });
    });
    return (R._g = { block, seat });
  }
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function findPath(R, sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    const g = grid(R), K = (x, y) => x + ',' + y, goal = K(tx, ty);
    const free = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !g.block.has(K(x, y));
    const ok = (x, y) => free(x, y) || (K(x, y) === goal && g.seat.has(goal));
    if (!ok(tx, ty)) return null;
    const prev = new Map([[K(sx, sy), null]]), q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === tx && y === ty) { const out = []; let k = goal; while (k !== K(sx, sy)) { out.unshift(k.split(',').map(Number)); k = prev.get(k); } return out; }
      if (g.seat.has(K(x, y)) && !(x === sx && y === sy)) continue;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy, k = K(nx, ny);
        if (prev.has(k) || !ok(nx, ny)) continue;
        if (dx && dy && (!free(x + dx, y) || !free(x, y + dy))) continue;
        prev.set(k, K(x, y)); q.push([nx, ny]);
      }
    }
    return null;
  }
  const tileFree = (R, x, y) => x >= 0 && y >= 0 && x < N && y < N && !grid(R).block.has(x + ',' + y);
  function spotOf(R, use) {
    if (!use) return null;
    if (use[0] === 'a') { const it = R.items[+use.slice(1)]; return it && it.area ? { act: it.area } : null; }
    const [i, j] = use.split(':').map(Number), it = R.items[i];
    return it && it.spots && it.spots[j] || null;
  }

  /* ---------- poppetjes: hoofd van je eigen figuur, met een lijfje dat kan lopen, dansen en zwaaien ---------- */
  function headFront(L) { return Art.kid(L, 44).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, 'viewBox="4 -14 112 116" width="44" height="46"').replace('class="kid"', 'class="kid sh-hf"'); }
  function headBack(L) {
    L = { ...Art.defaultLook(), ...L };
    const hc = L.hair === 'kaal' ? shade(L.skin, -6) : L.hairColor;
    const extra = { lang: `<path d="M24 62 C 22 30 98 30 96 62 L 100 102 C 84 110 36 110 20 102Z" fill="${hc}"/>`, staart: `<path d="M56 76 C 66 86 64 98 58 104 C 52 94 50 84 52 76Z" fill="${hc}"/><circle cx="56" cy="74" r="4" fill="#ff6b6b"/>`, knot: `<circle cx="60" cy="26" r="14" fill="${hc}"/>`, krul: `<circle cx="60" cy="60" r="38" fill="${hc}"/>` }[L.hair] || '';
    return `<svg class="sh-hb" viewBox="4 -14 112 116" width="44" height="46" aria-hidden="true"><rect x="52" y="88" width="16" height="14" rx="4" fill="${shade(L.skin, -14)}"/><circle cx="28" cy="67" r="7" fill="${L.skin}"/><circle cx="92" cy="67" r="7" fill="${L.skin}"/><circle cx="60" cy="64" r="32" fill="${L.skin}"/>${extra}<path d="M27 70 C 22 28 98 28 93 70 C 82 86 38 86 27 70Z" fill="${hc}"/></svg>`;
  }
  function bodySvg(L) {
    L = { ...Art.defaultLook(), ...L };
    const sh = L.pattern === 'goud' ? '#ffcc33' : L.shirt, sk = L.skin, o = 'stroke="#2d2550" stroke-width="2"';
    return `<svg class="sh-body" viewBox="0 0 30 34" width="30" height="34" aria-hidden="true">
      <g class="lg l"><rect x="8" y="17" width="6" height="13" rx="3" fill="#41508a" ${o}/><ellipse cx="10.5" cy="30.5" rx="4.5" ry="2.6" fill="#2d2550"/></g>
      <g class="lg r"><rect x="16" y="17" width="6" height="13" rx="3" fill="#41508a" ${o}/><ellipse cx="19.5" cy="30.5" rx="4.5" ry="2.6" fill="#2d2550"/></g>
      <g class="arm l"><rect x="1.5" y="5" width="6" height="14" rx="3" fill="${shade(sh, -12)}" ${o}/><circle cx="4.5" cy="19" r="3" fill="${sk}" ${o}/></g>
      <g class="arm r"><rect x="22.5" y="5" width="6" height="14" rx="3" fill="${shade(sh, -12)}" ${o}/><circle cx="25.5" cy="19" r="3" fill="${sk}" ${o}/></g>
      <rect x="5" y="3" width="20" height="18" rx="8" fill="${sh}" ${o}/><path d="M9 8 q2 -3 5 -1" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/></svg>`;
  }
  const RING = `<svg class="sh-ring w" viewBox="0 0 56 20"><ellipse cx="28" cy="10" rx="25" ry="8" fill="#5cc8ff" stroke="#fff" stroke-width="2" opacity=".9"/></svg><svg class="sh-ring b" viewBox="0 0 56 20">${[[8, 11, 0], [18, 14, 1], [28, 15, 2], [38, 14, 3], [48, 11, 4], [14, 7, 5], [42, 7, 0]].map(([cx, cy, c]) => `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${DISCO[c]}" stroke="#2d2550" stroke-width="1.2"/>`).join('')}</svg>`;
  const avHtml = (p, mine) => `<div class="sh-av ${mine ? 'mine' : ''}" data-pid="${esc(p.pid)}"><div class="sh-pos"><span class="sh-sh"></span><div class="sh-fig">${bodySvg(p.look)}<div class="sh-head">${headFront(p.look)}${headBack(p.look)}</div><span class="sh-prop"></span></div>${RING}<span class="sh-nm">${esc(p.name)}</span></div></div>`;
  const PROPS = {
    ijs: () => `<svg viewBox="0 0 20 30" width="14" height="21"><path d="M5 12 L10 28 L15 12Z" fill="#f4c27a" stroke="#2d2550" stroke-width="1.8" stroke-linejoin="round"/><circle cx="10" cy="9" r="6.5" fill="#ff9ec4" stroke="#2d2550" stroke-width="1.8"/></svg>`,
    snoep: () => `<svg viewBox="0 0 20 30" width="14" height="21"><path d="M10 14 V29" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M10 14 V29" stroke="#2d2550" stroke-width="1" opacity=".3"/><circle cx="10" cy="9" r="8" fill="#ff5fa2" stroke="#2d2550" stroke-width="1.8"/><circle cx="10" cy="9" r="4" fill="#fff"/></svg>`,
    popcorn: () => `<svg viewBox="0 0 22 28" width="16" height="20"><circle cx="6" cy="8" r="4" fill="#ffe066" stroke="#2d2550" stroke-width="1.3"/><circle cx="12" cy="6" r="4" fill="#fff" stroke="#2d2550" stroke-width="1.3"/><circle cx="17" cy="9" r="4" fill="#ffe066" stroke="#2d2550" stroke-width="1.3"/><path d="M3 11 H19 L17 27 H5Z" fill="#fff" stroke="#2d2550" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 11 L8.5 27 M14 11 L13.5 27" stroke="#ff6b6b" stroke-width="2.5"/></svg>`,
    lees: () => Ico.boek || '', game: () => Ico.gamepad || ''
  };

  /* ---------- verbinding ---------- */
  let G = null;
  const me = () => { const p = Store.profile; return { pid: p.id, name: p.name, look: p.look, code: H(p).code || '' }; };
  function send(c, m) { if (c && c.open) try { c.send(m); } catch (e) { } }
  function bc(m) { if (G && G.host) G.conns.forEach(c => send(c, m)); }
  const pubP = x => ({ pid: x.pid, name: x.name, look: x.look, code: x.code || '', room: x.room, x: x.x, y: x.y, act: x.act || '', use: x.use || '' });

  function open(done, tries = 0) {
    const code = myCode(Store.profile), peer = new Peer(PREFIX + code, peerOpts());
    let ok = false;
    const fail = setTimeout(() => { if (!ok) { try { peer.destroy(); } catch (e) { } done(false); } }, 15000);
    peer.on('open', () => {
      ok = true; clearTimeout(fail);
      H(Store.profile).place = cleanPlaces(places(Store.profile));
      G = { host: true, peer, code, conns: new Map(), players: new Map(), chat: [], banned: new Set(), rooms: houseRooms(Store.profile), furni: places(Store.profile), fver: 0 };
      G.players.set(me().pid, { ...me(), room: 'kamer', x: 5, y: 6, act: '', use: '' });
      peer.on('connection', c => { c.on('data', d => fromGuest(c, d)); c.on('close', () => gone(c)); c.on('error', () => { }); });
      peer.on('disconnected', () => { if (G && G.peer === peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) { } }, 1500); });
      pushStatus(); done(true);
    });
    /* je huis is nog even bezet (net weggegaan, of open op een ander apparaat): een paar keer opnieuw proberen */
    peer.on('error', e => { if (!ok) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } if (e.type === 'unavailable-id' && tries < 6) return setTimeout(() => open(done, tries + 1), 2500); done(e.type === 'unavailable-id' ? 'bezet' : false); } });
  }
  function fromGuest(c, d) {
    if (!G || !G.host || !d || typeof d !== 'object') return;
    if (d.t === 'hello') {
      const pid = String(d.pid || '').slice(0, 40); if (!pid) return;
      if (G.banned.has(pid) || d.ban) { send(c, { t: 'nope', why: 'ban' }); return; }
      if (!G.players.has(pid) && G.players.size >= MAX) { send(c, { t: 'nope', why: 'vol' }); return; }
      const x = G.players.get(pid) || { pid, room: 'kamer', x: rnd(4, 6), y: rnd(6, 8), act: '', use: '' };
      x.name = String(d.name || 'Speler').replace(/[<>]/g, '').slice(0, 16).trim() || 'Speler';
      if (isBad(x.name)) x.name = 'Speler';
      x.code = /^\d{5}$/.test(d.code || '') ? d.code : '';
      x.look = d.look && typeof d.look === 'object' ? d.look : null;
      G.players.set(pid, x);
      const old = G.conns.get(pid); if (old && old !== c) try { old.close(); } catch (e) { }
      G.conns.set(pid, c); c._pid = pid;
      send(c, { t: 'welcome', code: G.code, rooms: G.rooms, furni: G.furni, players: [...G.players.values()].map(pubP), chat: G.chat.slice(-12) });
      const m = { t: 'p', p: pubP(x) }; bc(m); hostSee(m);
      sys(`${x.name} komt binnen`); return;
    }
    const pid = c._pid, x = pid && G.players.get(pid); if (!x) return;
    act(pid, d);
  }
  /* de host verwerkt een actie van iemand (ook van zichzelf) en stuurt hem naar iedereen */
  function act(pid, d) {
    const x = G.players.get(pid); if (!x) return;
    if (d.t === 'move') {
      const from = x.room;
      x.room = G.rooms.includes(d.room) ? d.room : x.room || 'kamer';
      x.x = clamp(Math.round(+d.x || 0), 0, N - 1); x.y = clamp(Math.round(+d.y || 0), 0, N - 1);
      x.use = /^(a\d{1,2}|\d{1,2}:\d)$/.test(d.use || '') ? d.use : ''; x.act = ACT.includes(d.act) ? d.act : '';
      const m = { t: 'p', p: pubP(x), from }; bc(m); hostSee(m);
    }
    else if (d.t === 'emo' && EMO.includes(d.e)) { const m = { t: 'emo', pid, e: d.e }; bc(m); hostSee(m); }
    else if (d.t === 'say') {
      const text = String(d.text || '').replace(/[<>]/g, '').slice(0, 80).trim(); if (!text) return;
      const now = Date.now(); if (now - (x.lastSay || 0) < 1500) return; x.lastSay = now;
      if (isBad(text) || isBad(x.name)) { kick(pid); return; }
      if (isPrivate(text)) return;
      const m = { t: 'say', pid, name: x.name, room: x.room, text, at: now }; G.chat.push(m); G.chat = G.chat.slice(-30); bc(m); hostSee(m);
    }
  }
  function kick(pid) {
    if (!G || !G.host) return;
    const x = G.players.get(pid), c = G.conns.get(pid);
    G.banned.add(pid);
    if (pid === me().pid) return selfBan();
    send(c, { t: 'kick' }); setTimeout(() => { try { c.close(); } catch (e) { } }, 300);
    G.players.delete(pid); G.conns.delete(pid);
    const m = { t: 'gone', pid }; bc(m); hostSee(m);
    sys(`${x ? x.name : 'Iemand'} is eruit gezet omdat er werd gescholden`);
  }
  /* de eigenaar stuurt iemand uit het huis (zonder straf); die kan deze keer niet meer terugkomen */
  function sendOut(pid) {
    if (!G || !G.host || pid === me().pid) return;
    const x = G.players.get(pid), c = G.conns.get(pid);
    G.banned.add(pid);
    send(c, { t: 'out' }); setTimeout(() => { try { c.close(); } catch (e) { } }, 300);
    G.players.delete(pid); G.conns.delete(pid);
    const m = { t: 'gone', pid }; bc(m); hostSee(m);
    sys(`${x ? x.name : 'Iemand'} moest het huis uit`);
  }
  const muted = pid => !!(pid && G && G.muted && G.muted.has(pid));
  function mute(pid, on) {
    if (!G) return; G.muted = G.muted || new Set();
    if (on) G.muted.add(pid); else G.muted.delete(pid);
    log(); if (V && V.world) V.world.querySelectorAll('.sh-cb').forEach(b => b.remove());
  }
  /* melden: kies wat er gebeurde; de melding gaat met de laatste chatberichten naar de beheerder */
  const REASONS = [['schelden', 'Schelden of pesten'], ['eng', 'Iets engs of vervelends'], ['persoonlijk', 'Vraagt om persoonlijke dingen'], ['anders', 'Iets anders']];
  function reportModal(pid) {
    const x = G && G.players.get(pid); if (!x) return;
    const b = modal(`<div class="sh-ask sh-report">${headOf(x.look, 70)}<h2>${esc(x.name)} melden</h2>
      <p class="muted">Wat gebeurde er?</p>
      <div class="sh-reasons">${REASONS.map(([k, t]) => `<button class="sh-reason" data-k="${k}">${t}</button>`).join('')}</div>
      <p class="kl-err"></p></div>`);
    $$('.sh-reason', b).forEach(bt => bt.onclick = async () => {
      $$('.sh-reason', b).forEach(z => z.disabled = true); Sound.click();
      const chat = G.chat.filter(m => !m.sys).slice(-15).map(m => `${String(m.name || '').slice(0, 16)}: ${String(m.text || '').slice(0, 80)}`);
      let sent = false;
      if (typeof Cloud !== 'undefined' && Cloud.user && Cloud.report) {
        try { await Cloud.report({ waar: 'speelhuis', huis: String(G.code || '').slice(0, 12), over: String(x.name || '').slice(0, 20), reden: bt.textContent.slice(0, 60), chat, door: String(me().name || '').slice(0, 20) }); sent = true; } catch (e) { }
      }
      mute(pid, true);
      if (!b.isConnected) return;
      $('.sh-report', b).innerHTML = `${Art.owl('happy', 80)}<h2>Goed dat je het meldt!</h2>
        <p class="muted">${sent ? 'Je melding is verstuurd. Wij kijken ernaar. ' : typeof Cloud !== 'undefined' && Cloud.user ? 'Je melding kon nu niet worden verstuurd. ' : ''}Je ziet de berichten van ${esc(x.name)} nu niet meer.</p>
        <p class="sh-tell">${Ico.mini('vrienden')}Vertel het ook aan je papa, mama of juf.</p>
        ${G.host ? `<button class="btn danger block" id="shout2">${esc(x.name)} uit mijn huis sturen</button>` : '<p class="muted">Wil je weg? Tik dan linksboven op de pijl.</p>'}
        <button class="btn block" data-close>Klaar</button>`;
      const o = $('#shout2', b); if (o) o.onclick = () => { Sound.click(); sendOut(pid); b.remove(); };
      const k = $('[data-close]', b); if (k) k.onclick = () => b.remove();
    });
  }
  function reportPick() {
    const others = G ? [...G.players.values()].filter(x => x.pid !== me().pid) : [];
    const b = modal(`<div class="sh-ask"><h2>${Ico.mini('hand')}Iemand melden</h2>
      ${others.length ? `<p class="muted">Doet iemand vervelend? Kies wie je wilt melden.</p><div class="sh-rpick">${others.map(x => `<button data-pid="${esc(x.pid)}">${headOf(x.look, 40)}<b>${esc(x.name)}</b></button>`).join('')}</div>` : '<p class="muted">Er is nu niemand anders in het huis.</p>'}
      <p class="muted sh-tell">Vertel het ook altijd aan je papa, mama of juf.</p></div>`);
    $$('.sh-rpick button', b).forEach(bt => bt.onclick = () => { Sound.click(); b.remove(); reportModal(bt.dataset.pid); });
  }
  function gone(c) {
    if (!G || !G.host || !c._pid || G.conns.get(c._pid) !== c) return;
    const x = G.players.get(c._pid); G.conns.delete(c._pid); G.players.delete(c._pid);
    const m = { t: 'gone', pid: c._pid }; bc(m); hostSee(m);
    if (x) sys(`${x.name} is weggegaan`);
  }
  function sys(text) { const m = { t: 'say', pid: '', name: '', text, at: Date.now(), sys: true }; G.chat.push(m); G.chat = G.chat.slice(-30); bc(m); hostSee(m); }

  function join(code, done) {
    const peer = new Peer(undefined, peerOpts()); let ok = false;
    const fail = setTimeout(() => { if (!ok) { try { peer.destroy(); } catch (e) { } done('Geen verbinding. Klopt de code?'); } }, 15000);
    peer.on('open', () => {
      const c = peer.connect(PREFIX + code, { reliable: true });
      c.on('open', () => { ok = true; clearTimeout(fail); G = { host: false, peer, conn: c, code, players: new Map(), chat: [] }; send(c, { t: 'hello', ...me() }); });
      c.on('data', d => {
        if (!G) return;
        if (d && d.t === 'welcome' && !G.ready) { G.ready = true; G.rooms = (Array.isArray(d.rooms) ? d.rooms : BASE).filter(id => typeof id === 'string' && room(id)).slice(0, 40); G.furni = cleanPlaces(d.furni); G.fver = 0; G.players = new Map(d.players.map(x => [x.pid, x])); G.chat = d.chat || []; pushStatus(); done(null); return; }
        if (d && d.t === 'nope') { const why = d.why === 'vol' ? 'Dit huis is vol.' : 'Je mag nu niet naar binnen.'; leave(true); done(why); return; }
        see(d);
      });
      c.on('close', () => { if (G && G.conn === c && !G.closed) { G.closed = true; bye('Het huis is gesloten', 'Degene die het huis had gemaakt, is weggegaan.'); } });
    });
    peer.on('error', e => { if (!ok) { clearTimeout(fail); try { peer.destroy(); } catch (x) { } done(e.type === 'peer-unavailable' ? 'Dit huis bestaat niet (meer). Klopt de code?' : 'Geen verbinding. Probeer het nog eens.'); } });
  }
  /* ---------- wat er in beeld gebeurt ---------- */
  function hostSee(m) { see(m); }
  function see(d) {
    if (!G || !d) return;
    if (d.t === 'p') { const old = G.players.get(d.p.pid), from = d.from || (old && old.room); G.players.set(d.p.pid, { ...(old || {}), ...d.p }); syncAv(d.p, from); navCount(); if (!old) paintFriends(); }
    else if (d.t === 'gone') { G.players.delete(d.pid); const a = V && V.avs.get(d.pid); if (a) dropAv(a); navCount(); paintFriends(); }
    else if (d.t === 'emo') emote(d.pid, d.e);
    else if (d.t === 'say') { if (!G.host) G.chat.push(d); G.chat = G.chat.slice(-30); if (d.pid) chatBubble(d); log(); if (d.pid && d.pid !== me().pid && V && V.avs.has(d.pid)) Sound.click(); }
    else if (d.t === 'kick') selfBan();
    else if (d.t === 'out') bye('Je moest het huis uit', 'De eigenaar van dit huis heeft je uit het huis gestuurd. Je kunt wel naar een ander huis gaan.', false);
    else if (d.t === 'furni' && !G.host && typeof d.room === 'string' && room(d.room)) { G.furni[d.room] = cleanPlaces({ [d.room]: d.list })[d.room] || []; G.fver++; if (V && V.room === d.room) showRoom(V.room, null, true); }
  }
  function log() {
    const L = G && G.el && G.el.querySelector('#shlog'); if (!L) return;
    L.innerHTML = G.chat.filter(m => !muted(m.pid)).slice(-6).map(m => m.sys ? `<p class="sys">${esc(m.text)}</p>` : `<p><b>${esc(m.name)}:</b> ${esc(m.text)}${m.room && V && m.room !== V.room && room(m.room) ? ` <small>(${room(m.room).name})</small>` : ''}</p>`).join('');
    L.scrollTop = L.scrollHeight;
  }
  function doAct(d) { if (!G) return; if (G.host) act(me().pid, d); else send(G.conn, d); }

  /* ---------- de kamer in beeld: poppetjes lopen van vakje naar vakje ---------- */
  let V = null;
  const R_ = () => live(V.room);
  function draw(a) {
    const [X, Y] = P(a.x + .5, a.y + .5);
    a.sx = X; a.sy = Y;
    a.el.style.transform = `translate(${r1(X - 22)}px, ${r1(Y - 74)}px)`;
    a.el.style.zIndex = 10 * (Math.ceil(a.x - 1e-6) + Math.ceil(a.y - 1e-6)) + 5;
  }
  function makeAv(p, start) {
    const world = V.world, mine = p.pid === me().pid;
    world.insertAdjacentHTML('beforeend', avHtml(p, mine));
    const el = world.lastElementChild;
    const a = { pid: p.pid, el, pos: el.firstElementChild, x: start[0], y: start[1], path: [], act: '', use: '', mine, look: p.look, name: p.name };
    V.avs.set(p.pid, a); draw(a);
    return a;
  }
  function dropAv(a) { V.avs.delete(a.pid); a.el.classList.add('bye'); setTimeout(() => a.el.remove(), 350); }
  /* iemand heeft een nieuw doel: daarheen lopen (of in een andere kamer verdwijnen) */
  function syncAv(p, from) {
    if (!V) return;
    let a = V.avs.get(p.pid);
    if (p.room !== V.room) { if (a) dropAv(a); return; }
    if (!a) {
      let start = [p.x, p.y];
      if (from && from !== p.room) { const d = R_().doors.find(d => d.to === from); if (d) start = doorTile(d); }
      a = makeAv(p, start);
    }
    const key = [p.x, p.y, p.use || '', p.act || ''].join();
    if (a.mine && a.dest === key) return;
    a.dest = key; a.use = p.use || ''; a.act = p.act || ''; a.door = null;
    route(a, p.x, p.y);
  }
  function route(a, tx, ty) {
    const start = a.path.length ? a.path[0] : [Math.round(a.x), Math.round(a.y)];
    const pth = findPath(R_(), start[0], start[1], tx, ty);
    if (pth === null) { a.path = []; a.x = tx; a.y = ty; draw(a); arrive(a); return false; }
    a.path = a.path.length ? [a.path[0], ...pth] : pth;
    if (!a.path.length) arrive(a);
    return true;
  }
  function arrive(a) {
    a.walking = false; a.el.classList.remove('walk', 'back');
    const s = spotOf(R_(), a.use), act = a.act || (s && s.act) || '';
    let ox = 0, oy = 0;
    if (s && s.t) {
      const [X0, Y0] = P(s.t[0] + .5, s.t[1] + .5);
      if (s.at) { const [X, Y] = P(...s.at); ox = X - X0; oy = Y - Y0; }
      if (s.glide) { const [ax, ay] = P(...s.glide[0]), [bx, by] = P(...s.glide[1]); a.el.style.setProperty('--ax', r1(ax - X0) + 'px'); a.el.style.setProperty('--ay', r1(ay - Y0) + 'px'); a.el.style.setProperty('--bx', r1(bx - X0) + 'px'); a.el.style.setProperty('--by', r1(by - Y0) + 'px'); }
    }
    a.pos.style.translate = `${r1(ox)}px ${r1(oy)}px`;
    if (s && s.back) a.el.classList.add('back');
    a.el.dataset.act = act;
    const pr = a.el.querySelector('.sh-prop'); pr.innerHTML = PROPS[act] ? PROPS[act]() : '';
    if (a.mine && a.door) { const d = a.door; a.door = null; setTimeout(() => goRoom(d.to), 120); }
  }
  function tick(now) {
    if (!V) return;
    const dt = Math.min(.05, (now - (V.last || now)) / 1000); V.last = now;
    V.avs.forEach(a => {
      if (!a.path.length) return;
      if (!a.walking) { a.walking = true; a.el.classList.add('walk'); a.el.dataset.act = ''; a.pos.style.translate = ''; a.el.querySelector('.sh-prop').innerHTML = ''; }
      const [tx, ty] = a.path[0], dx = tx - a.x, dy = ty - a.y, dist = Math.hypot(dx, dy), step = SPEED * dt;
      const sx = dx - dy, sy = dx + dy;
      a.el.classList.toggle('back', sy < -.01);
      if (Math.abs(sx) > .01) a.el.classList.toggle('flip', sx < 0);
      if (dist <= step) { a.x = tx; a.y = ty; a.path.shift(); } else { a.x += dx / dist * step; a.y += dy / dist * step; }
      draw(a);
      if (!a.path.length) arrive(a);
    });
    follow();
    V.raf = requestAnimationFrame(tick);
  }
  /* de camera volgt je eigen poppetje als de kamer breder is dan het scherm */
  function follow(force) {
    const a = V.avs.get(me().pid), st = V.stage; if (!a || !st) return;
    if (!force && !a.walking) return;
    const s = V.s, wl = V.wrap.offsetLeft, wt = V.wrap.offsetTop;
    const tx = wl + a.sx * s - st.clientWidth / 2, ty = wt + (a.sy - 30) * s - st.clientHeight / 2;
    if (force) { st.scrollLeft = tx; st.scrollTop = ty; return; }
    st.scrollLeft += (tx - st.scrollLeft) * .08; st.scrollTop += (ty - st.scrollTop) * .08;
  }
  /* inzoomen en uitzoomen: knoppen, knijpen met twee vingers, het muiswiel en slepen met de muis */
  const ZMIN = .6, ZMAX = 2.4;
  function fit(keep) {
    if (!V) return;
    const st = V.stage, w = st.clientWidth, h = st.clientHeight;
    let s = Math.min(h / 500, w / 660);
    if (w < 620) s = Math.min(h / 480, w / 540);
    s = Math.max(.45, Math.min(s, 1.6)) * (V.zoom || 1);
    V.s = s; V.wrap.style.width = WW * s + 'px'; V.wrap.style.height = WH * s + 'px'; V.world.style.transform = `scale(${s})`;
    if (!keep) follow(true);
  }
  function setZoom(z, cx, cy) {
    if (!V) return;
    z = Math.max(ZMIN, Math.min(ZMAX, Math.round(z * 100) / 100));
    const st = V.stage, r = st.getBoundingClientRect();
    if (Math.abs(z - (V.zoom || 1)) < .005) return zoomUi();
    const ox = cx == null ? st.clientWidth / 2 : cx - r.left, oy = cy == null ? st.clientHeight / 2 : cy - r.top;
    const wx = (st.scrollLeft + ox - V.wrap.offsetLeft) / V.s, wy = (st.scrollTop + oy - V.wrap.offsetTop) / V.s;
    V.zoom = z; try { localStorage.setItem('slimzy-sh-zoom', z); } catch (e) { }
    fit(true);
    st.scrollLeft = V.wrap.offsetLeft + wx * V.s - ox; st.scrollTop = V.wrap.offsetTop + wy * V.s - oy;
    zoomUi();
  }
  function zoomUi() {
    const z = V && V.zoom || 1, el = G.el; if (!el) return;
    const zi = $('#shzin', el), zo = $('#shzout', el), zp = $('#shzfit', el);
    if (zi) zi.disabled = z >= ZMAX; if (zo) zo.disabled = z <= ZMIN; if (zp) zp.classList.toggle('on', Math.abs(z - 1) > .005);
  }
  function zoomCtl(m) {
    const st = V.stage, step = 1.25;
    $('#shzin', m).onclick = () => { Sound.click(); setZoom((V.zoom || 1) * step); };
    $('#shzout', m).onclick = () => { Sound.click(); setZoom((V.zoom || 1) / step); };
    $('#shzfit', m).onclick = () => { Sound.click(); setZoom(1); follow(true); };
    st.addEventListener('wheel', e => {
      if (!V) return; e.preventDefault();
      setZoom((V.zoom || 1) * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .01 : .003)), e.clientX, e.clientY);
    }, { passive: false });
    let pin = null;
    const two = t => [Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    st.addEventListener('touchstart', e => { if (V && e.touches.length === 2) { const [d] = two(e.touches); pin = { d, z: V.zoom || 1 }; V.noClick = Date.now(); } }, { passive: true });
    st.addEventListener('touchmove', e => {
      if (!pin || e.touches.length !== 2) return;
      e.preventDefault(); const [d, x, y] = two(e.touches); V.noClick = Date.now(); setZoom(pin.z * d / pin.d, x, y);
    }, { passive: false });
    const end = e => { if (pin && e.touches.length < 2) { pin = null; V && (V.noClick = Date.now()); } };
    st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
    ['gesturestart', 'gesturechange'].forEach(t => st.addEventListener(t, e => e.preventDefault()));
    let drag = null;
    st.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop, on: false }; });
    window.addEventListener('pointermove', V.onDrag = e => {
      if (!drag || !V) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) < 6) return;
      drag.on = true; st.classList.add('drag'); st.scrollLeft = drag.l - dx; st.scrollTop = drag.t - dy;
    });
    window.addEventListener('pointerup', V.onUp = () => { if (drag && drag.on && V) { V.noClick = Date.now(); st.classList.remove('drag'); } drag = null; });
    zoomUi();
  }
  function tileAt(e) {
    const r = V.world.getBoundingClientRect(), wx = (e.clientX - r.left) / V.s, wy = (e.clientY - r.top) / V.s, u = (wx - OX) / TW, v = (wy - OY) / TH;
    return [Math.floor((u + v) / 2), Math.floor((v - u) / 2)];
  }
  function markTile(x, y) {
    const m = V.world.querySelector('.sh-mark'); if (!m) return;
    m.setAttribute('points', pts(quadA(x + .1, y + .1, .8, .8, 0))); m.classList.remove('go'); void m.getBBox(); m.classList.add('go');
  }
  /* zelf ergens heen lopen (en eventueel iets doen) */
  function go(x, y, use = '', act = '', door = null) {
    const a = V.avs.get(me().pid); if (!a) return;
    const key = [x, y, use, act].join();
    if (!route(a, x, y)) return;
    a.dest = key; a.use = use; a.act = act; a.door = door;
    if (!a.path.length) arrive(a);
    markTile(x, y);
    const mp = G.players.get(me().pid); if (mp) Object.assign(mp, { x, y, use, act });
    doAct({ t: 'move', room: V.room, x, y, use, act });
  }
  function useItem(i, e) {
    const R = R_(), it = R.items[i], a = V.avs.get(me().pid); if (!it || !a) return;
    if (it.area) {
      let [x, y] = tileAt(e);
      if (x < it.x || y < it.y || x >= it.x + it.w || y >= it.y + it.d) { x = it.x + (it.w >> 1); y = it.y + (it.d >> 1); }
      Sound.click(); return go(x, y, 'a' + i, it.area);
    }
    const taken = new Set([...V.avs.values()].filter(o => o !== a).map(o => o.use));
    const opts = it.spots.map((s, j) => ({ s, j, d: Math.hypot(s.t[0] - a.x, s.t[1] - a.y) + (taken.has(i + ':' + j) ? 50 : 0) })).sort((p, q) => p.d - q.d);
    const { s, j } = opts[0];
    Sound.click(); go(s.t[0], s.t[1], i + ':' + j, s.act);
  }
  /* naar een andere kamer: je komt binnen door de deur die bij de vorige kamer hoort */
  function goRoom(to) {
    if (!V || !room(to) || !G.rooms.includes(to) || to === V.room) return;
    const from = V.room, R2 = room(to), d = R2.doors.find(d => d.to === from) || R2.doors[0], [ix, iy] = doorIn(d);
    const mp = G.players.get(me().pid); if (mp) Object.assign(mp, { room: to, x: ix, y: iy, use: '', act: '' });
    showRoom(to, doorTile(d));
    doAct({ t: 'move', room: to, x: ix, y: iy, use: '', act: '' });
    Sound.click();
  }
  function showRoom(id, myStart, quiet) {
    V.room = id; V.avs.clear();
    V.world.innerHTML = roomLive(live(id)) + `<svg class="sh-ghost" viewBox="0 0 ${WW} ${WH}" width="${WW}" height="${WH}"></svg>`;
    if (!quiet) { V.world.classList.remove('enter'); void V.world.offsetWidth; V.world.classList.add('enter'); }
    if (V.build) buildPanel();
    const nm = G.el.querySelector('#shrname'); if (nm) nm.textContent = room(id).name;
    G.players.forEach(p => {
      if (p.room !== id) return;
      const mine = p.pid === me().pid, a = makeAv(p, mine && myStart ? myStart : [p.x, p.y]);
      a.use = p.use || ''; a.act = p.act || ''; a.dest = [p.x, p.y, a.use, a.act].join();
      if (mine && myStart) route(a, p.x, p.y); else arrive(a);
    });
    fit(quiet); log();
  }
  function chatBubble(d) {
    if (muted(d.pid)) return;
    const a = V && V.avs.get(d.pid); if (!a) return;
    const layer = V.world.querySelector('.sh-bubs'); if (!layer) return;
    const b = document.createElement('div'); b.className = 'sh-cb' + (a.mine ? ' me' : '');
    b.innerHTML = `<i>${Art.kidHead(a.look, 22)}</i><span><b>${esc(a.name)}</b> ${esc(d.text)}</span>`;
    const bx = clamp(a.sx + (parseFloat(a.pos.style.translate) || 0), 120, WW - 120);
    b.style.left = r1(bx) + 'px'; b.style.top = r1(a.sy - 84) + 'px';
    layer.appendChild(b);
    const h = b.offsetHeight + 6;
    [...layer.children].forEach(o => { if (o !== b) { o._up = (o._up || 0) + h; o.style.setProperty('--up', o._up + 'px'); } });
    setTimeout(() => b.classList.add('out'), 6500); setTimeout(() => b.remove(), 7100);
  }
  function emote(pid, e) {
    const a = V && V.avs.get(pid); if (!a) return;
    const layer = V.world.querySelector('.sh-bubs'), f = document.createElement('span');
    f.className = 'sh-fl'; f.innerHTML = Ico[e] || ''; f.style.left = r1(a.sx) + 'px'; f.style.top = r1(a.sy - 86) + 'px';
    layer.appendChild(f); setTimeout(() => f.remove(), 2000);
    if (e === 'zwaai') { a.el.classList.remove('zw'); void a.el.offsetWidth; a.el.classList.add('zw'); clearTimeout(a.zt); a.zt = setTimeout(() => a.el.classList.remove('zw'), 1600); }
  }
  function navCount() {
    const b = G && G.el && G.el.querySelector('#shnavn'); if (!b) return;
    const n = [...G.players.values()].filter(p => V && p.room === V.room).length; b.textContent = n;
  }
  function navModal() {
    const box = document.createElement('div'); box.className = 'kl-modal';
    const by = {}; G.players.forEach(p => (by[p.room] = by[p.room] || []).push(p));
    box.innerHTML = `<div class="kl-modal-in panel pop-in sh-nav"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button><h2>Waar wil je heen?</h2><div class="sh-navl">${G.rooms.map(id => [id, room(id)]).map(([id, R]) => `<button class="sh-navc ${V && id === V.room ? 'on' : ''}" data-r="${id}"><span class="sh-navi">${roomPic(id, undefined, G.furni && G.furni[id])}</span><b>${R.name}</b><span class="sh-navp">${(by[id] || []).slice(0, 5).map(p => Art.kidHead(p.look, 26)).join('')}<small>${(by[id] || []).length ? (by[id].length === 1 ? '1 kind' : by[id].length + ' kinderen') : 'leeg'}</small></span></button>`).join('')}</div></div>`;
    document.body.appendChild(box);
    const close = () => box.remove(); $('.kl-x', box).onclick = close; box.onclick = e => { if (e.target === box) close(); };
    $$('.sh-navc', box).forEach(b => b.onclick = () => { close(); goRoom(b.dataset.r); });
  }


  /* ---------- inrichten: meubels neerzetten en oppakken (alleen in je eigen huis) ---------- */
  function placeCheck(f, x, y) {
    const F = FURNI[f], R = room(V.room), L = live(V.room), list = G.furni[V.room] || [];
    if (list.length >= 60) return { why: 'Er staan al 60 meubels in deze kamer.' };
    if (F.wall) {
      const side = x <= y ? 'l' : 'r', at = side === 'l' ? y : x;
      if (at < 0 || at >= N) return { why: 'Tik dicht bij een muur.' };
      if (R.garden && (side === 'l' || R.right === 'zee' || R.right === 'hedge')) return { why: 'Hier is geen muur.', side, at };
      if (R.doors.some(d => d.side === side && d.at === at)) return { why: 'Daar zit een deur.', side, at };
      if (list.some(e => e.side === side && e.at === at)) return { why: 'Daar hangt al iets.', side, at };
      return { ok: 1, e: { f, side, at } };
    }
    x = Math.max(0, Math.min(x, N - F.w)); y = Math.max(0, Math.min(y, N - F.d));
    const tiles = []; for (let a = 0; a < F.w; a++) for (let b = 0; b < F.d; b++) tiles.push([x + a, y + b]);
    const K = t => t.join(), doorT = new Set(R.doors.flatMap(d => [K(doorTile(d)), K(doorIn(d))]));
    const g = grid(L), flatHit = t => L.items.some(it => it.flat && !it.top && t[0] >= it.x && t[1] >= it.y && t[0] < it.x + it.w && t[1] < it.y + it.d && !(it.k === '_f' && FURNI[it.f].rug && !F.rug));
    for (const t of tiles) {
      if (doorT.has(K(t))) return { why: 'Laat de deur vrij.', x, y };
      if (F.rug ? flatHit(t) : (g.block.has(K(t)) || flatHit(t))) return { why: 'Daar staat al iets.', x, y };
    }
    return { ok: 1, e: { f, x, y }, x, y };
  }
  function ghost(f, x, y) {
    const gs = V && V.world.querySelector('.sh-ghost'); if (!gs) return;
    if (!f || x < 0 || y < 0 || x >= N || y >= N) { gs.innerHTML = ''; return; }
    const c = placeCheck(f, x, y), F = FURNI[f], col = c.ok ? '#2ecc71' : '#ff6b6b';
    if (F.wall) { if (!c.side) { gs.innerHTML = ''; return; } gs.innerHTML = `<g opacity=".75">${onWall(c.side, c.side === 'l' ? 0 : c.at + .5, c.side === 'l' ? c.at + .5 : 0, 88, `<rect x="-30" y="-30" width="60" height="60" rx="8" fill="${col}" opacity=".35"/>` + F.base.draw(F.c))}</g>`; return; }
    gs.innerHTML = flat(quadA(c.x, c.y, F.w, F.d, 0), col, `opacity=".45" stroke="${col}" stroke-width="2"`) + `<g opacity=".72">${fDraw(f, c.x, c.y)}</g>`;
  }
  function furniChanged() {
    G.fver++; LIVE.clear(); Store.save();
    bc({ t: 'furni', room: V.room, list: G.furni[V.room] || [] });
    showRoom(V.room, null, true);
  }
  function placeAt(x, y) {
    const p = Store.profile, f = V.pick, I = inv(p); if (!f || !(I[f] > 0)) return;
    const c = placeCheck(f, x, y);
    if (!c.ok) { Sound.bad(); toast(c.why || 'Hier past het niet.'); return; }
    (G.furni[V.room] = G.furni[V.room] || []).push(c.e);
    I[f]--; if (I[f] <= 0) { delete I[f]; V.pick = null; }
    Sound.good(); furniChanged();
  }
  function pickUp(pi) {
    const list = G.furni[V.room] || [], e = list[pi]; if (!e) return;
    list.splice(pi, 1); const I = inv(Store.profile); I[e.f] = (I[e.f] || 0) + 1; V.pick = e.f;
    Sound.click(); furniChanged();
    toast(`${FURNI[e.f].name} opgepakt. Tik waar het moet komen.`);
  }
  function buildPanel() {
    const box = G.el && G.el.querySelector('.sh-buildp'); if (!box || !V) return;
    const p = Store.profile, I = inv(p), ids = Object.keys(I).filter(f => FURNI[f] && I[f] > 0);
    if (V.pick && !I[V.pick]) V.pick = null;
    box.innerHTML = `<div class="sh-bhead"><b>${Ico.mini('meubel')}Inrichten: ${esc(room(V.room).name)}</b><span><button class="btn small" id="shshop">${Art.icons.munt}Winkel</button><button class="btn small play" id="shbdone">Klaar</button></span></div>
      <p class="sh-bhint">${V.pick ? `Tik in de kamer waar <b>${esc(FURNI[V.pick].name)}</b> moet komen.` : ids.length ? 'Kies een meubel uit je opslag. Tik op een meubel in de kamer om het op te pakken.' : 'Je opslag is leeg. Koop meubels in de winkel!'}</p>
      <div class="sh-inv">${ids.map(f => `<button class="sh-invc ${V.pick === f ? 'on' : ''}" data-f="${f}"><span>${furniPic(f)}</span><small>${esc(FURNI[f].name)}</small><em>${I[f]}</em></button>`).join('')}</div>`;
    $$('.sh-invc', box).forEach(b => b.onclick = () => { Sound.click(); V.pick = V.pick === b.dataset.f ? null : b.dataset.f; ghost(null); buildPanel(); });
    $('#shbdone', box).onclick = () => { Sound.click(); setBuild(false); };
    $('#shshop', box).onclick = () => { Sound.click(); shopModal(() => buildPanel()); };
  }
  function setBuild(onOff) {
    if (!V || !G || !G.host) return;
    V.build = onOff; V.pick = null;
    const m = G.el; m.querySelector('.sh-room').classList.toggle('building', onOff);
    V.world.classList.toggle('build', onOff); ghost(null);
    m.querySelector('.sh-buildp').hidden = !onOff; m.querySelector('.sh-bottom').hidden = onOff;
    if (onOff) buildPanel();
    fit(true);
  }
  function buildClick(e) {
    const pi = e.target.closest('.sh-pi, .sh-wi');
    if (pi && !V.pick) return pickUp(+pi.dataset.p);
    if (!V.pick) { Sound.bad(); toast('Kies eerst een meubel uit je opslag, of tik op een meubel om het op te pakken.'); return; }
    const [x, y] = tileAt(e); placeAt(x, y);
  }

  /* ---------- kamers kopen ---------- */
  /* wat nieuw was blijft daarna in de winkel: we onthouden welke dagen je hebt gezien */
  function remember(p) {
    const h = H(p), d = dayId(); h.dagen = Array.isArray(h.dagen) ? h.dagen.filter(x => /^dag\d{8}$/.test(x)) : [];
    if (h.dagen.includes(d)) return;
    h.dagen.push(d); if (h.dagen.length > 400) h.dagen.splice(0, h.dagen.length - 400);
    const fs = new Set(Array.isArray(h.fseen) ? h.fseen : []); dayFurni(d).forEach(f => fs.add(f)); h.fseen = [...fs].filter(f => FURNI[f]);
    Store.save();
  }
  const oldRooms = p => (H(p).dagen || []).filter(id => id !== dayId() && room(id)).reverse();
  const roomPrice = id => /^dag\d{8}$/.test(id) ? (room(id).price || DAYPRICE) : ((SHOP.find(r => r[0] === id) || [])[1] || 0);
  async function buyRoom(id, from) {
    const p = Store.profile, R = room(id), cost = roomPrice(id); if (!R || !cost) return false;
    if (houseRooms(p).includes(id)) { toast(`De ${R.name} is al van jou!`); return false; }
    if (id.startsWith('dag') && id !== dayId() && !(H(p).dagen || []).includes(id)) { Sound.bad(); toast('Deze kamer is niet te koop.'); return false; }
    if (p.coins < cost) { Sound.bad(); toast(`Je hebt nog ${cost - p.coins} munten tekort voor de ${R.name}. Oefen nog even!`); return false; }
    if (!await ask(`Wil je de <b>${esc(R.name)}</b> kopen voor <b>${cost} munten</b>?`, 'Kopen!', 'Nee')) return false;
    owned(p).push(id); p.coins -= cost; Store.save(); Sound.good(); try { App.updateTop(); } catch (e) { }
    try { if (from) confetti.buy(from); } catch (e) { }
    toast(`De ${R.name} is van jou! Ga naar je huis en neem je vrienden mee.`, 3500);
    return true;
  }
  /* wat er vandaag nieuw is: voor de melding en het beginscherm */
  const seenToday = p => H(p).nieuw === dayId();
  function todayCard(p) {
    if (!p || !on()) return '';
    remember(p);
    const id = dayId(), R = room(id), have = houseRooms(p).includes(id);
    return `<a class="quest nieuw sh-qroom" href="#/speelhuis/winkel"><span class="q-ic sh-qpic">${roomPic(id)}</span><span class="q-txt"><b>Nieuwe kamer${seenToday(p) ? '' : '<em class="nw-badge">Nieuw</em>'}</b><small>${esc(R.name)} · ${have ? 'Is van jou!' : `<i class="q-coin">${Art.icons.munt}</i>${R.price} munten`}</small></span><span class="go">Kijk</span></a>`;
  }
  function newsModal(p, toShop) {
    const id = dayId(), R = room(id), fs = dayFurni().slice(0, 5); H(p).nieuw = id; Store.save();
    const b = modal(`<div class="sh-news"><span class="nw-badge">Nieuw vandaag</span><h2>Er is weer iets nieuws in het Speelhuis!</h2>
      <div class="sh-newsroom">${roomPic(id)}</div><b class="sh-newsname">${esc(R.name)}</b><small class="muted">De kamer van vandaag. Nu te koop voor ${R.price} munten!</small>
      <div class="sh-newsf">${fs.map(f => `<span>${furniPic(f)}</span>`).join('')}<em>+20 nieuwe meubels</em></div>
      <div class="sh-askb"><button class="btn" data-n>Later</button><button class="btn play" data-y>Naar de winkel</button></div></div>`, 'sh-newsbox');
    $('[data-n]', b).onclick = () => { Sound.click(); b.remove(); };
    $('[data-y]', b).onclick = () => { Sound.click(); b.remove(); toShop(); };
  }

  /* ---------- de meubelwinkel ---------- */
  function shopModal(after, startTab = 'dag') {
    if (Store.profile) remember(Store.profile);
    const p = Store.profile, left = (() => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); const h = Math.ceil((e - n) / 36e5); return h <= 1 ? 'nog maar even' : `nog ${h} uur`; })();
    const REP = { zit: 'fauteuil-paars', tafel: 'ladekast-geel', slaap: 'bed-blauw', licht: 'lavalamp-rood', plant: 'plant', spel: 'arcade', eten: 'snoepautomaat', dier: 'kat', kleed: 'rondkleed-geel', muur: 'schilderij-geel', extra: 'schatkist' };
    const old = $('.sh-store'); if (old) old.remove();
    const box = document.createElement('div'); box.className = 'sh-store';
    box.innerHTML = `<div class="sh-stop"><div class="sh-sbar">
        <button class="round-btn back" id="shsx" aria-label="Terug">${Art.icons.terug}</button>
        <span class="bh-ic sh-sic">${Ico.meubel}</span>
        <div class="sh-stxt"><h1>Winkel</h1><p>Kamers en meubels</p></div>
        <span class="sh-scoins" id="shcoinsw"><i>${Art.icons.munt}</i><b id="shcoins">${p.coins}</b></span></div>
        <div class="sh-awning" aria-hidden="true"></div></div>
      <div class="sh-sscroll" id="shbody"><div class="sh-swrap">
        <div class="sh-stabs" role="tablist"><button data-t="dag" role="tab"><i>${Ico.ster}</i>Vandaag</button><button data-t="kamers" role="tab"><i>${Ico.huis}</i>Kamers</button>${FCATS.map(([k, t]) => `<button data-t="${k}" role="tab"><i>${furniPic(REP[k])}</i>${t}</button>`).join('')}</div>
        <div id="shcontent"></div></div></div>`;
    document.body.appendChild(box); document.body.classList.add('sh-storeopen');
    requestAnimationFrame(() => box.classList.add('in'));
    let tab = startTab, gone = false;
    const close = () => { if (gone) return; gone = true; Sound.click(); box.classList.remove('in'); box.classList.add('out'); document.removeEventListener('keydown', esc_); setTimeout(() => { box.remove(); if (!$('.sh-store')) document.body.classList.remove('sh-storeopen'); }, 260); };
    const esc_ = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc_);
    $('#shsx', box).onclick = close;
    const card = (f, I) => { const F = FURNI[f], poor = p.coins < F.price;
      return `<button class="sh-item ${poor ? 'poor' : ''}" data-f="${f}">${I[f] ? `<em class="sh-have">${I[f]} in opslag</em>` : ''}${HOOK.fcard ? HOOK.fcard(f) : ''}
        <span class="sh-iprev">${furniPic(f)}</span><span class="sh-itxt"><b>${esc(F.name)}</b><small>${F.wall ? 'Aan de muur' : F.rug ? 'Vloerkleed' : `${F.w} bij ${F.d} vakjes`}${F.base.use ? ' · te gebruiken' : ''}</small></span>
        <span class="sh-iprice"><i>${Art.icons.munt}</i>${F.price}</span></button>`; };
    const mine = () => houseRooms(p);
    const rcard = (id, big) => { const R = room(id), cost = roomPrice(id), have = mine().includes(id), day = id === dayId();
      return `<button class="sh-rcard ${big ? 'big' : ''} ${have ? 'have' : p.coins < cost ? 'poor' : ''}" data-r="${id}">${day ? '<em class="nw-badge">Kamer van vandaag</em>' : ''}<span class="sh-rprev">${roomPic(id)}</span>
        <span class="sh-rtxt"><b>${esc(R.name)}</b><small>${have ? 'Deze kamer is van jou!' : day ? 'Nieuw vandaag! Daarna blijft hij in de winkel.' : id.startsWith('dag') ? `Kamer van ${esc(R.day || 'een eerdere dag')}` : 'Altijd te koop'}</small>
        ${have ? `<span class="sh-iprice own">${Ico.mini('check')}Van jou</span>` : `<span class="sh-iprice"><i>${Art.icons.munt}</i>${cost}</span>`}</span></button>`; };
    const paint = () => {
      const I = inv(p), c = $('#shcontent', box);
      if (tab === 'dag') {
        const ids = dayFurni();
        c.innerHTML = `<div class="sh-sday"><div><b>Elke dag nieuw: een kamer en 20 meubels!</b><small>Daarna blijven ze gewoon in de winkel</small></div><span class="sh-sclock">${Ico.mini('klok')}Weer nieuwe spullen over ${left.replace('nog ', '')}</span></div>
          ${rcard(dayId(), 1)}
          <h3 class="sh-shead">Nieuwe meubels van vandaag<small>${ids.length} stuks</small></h3><div class="sh-sgrid">${ids.map(f => card(f, I)).join('')}</div>
          <p class="muted sh-snote">Morgen staan hier weer een andere kamer en 20 andere meubels. Wat je vandaag ziet, kun je later nog kopen: de kamer bij Kamers en de meubels bij hun eigen soort.</p>`;
      } else if (tab === 'kamers') {
        const have = mine();
        const olds = oldRooms(p);
        c.innerHTML = `<h3 class="sh-shead">Kamers<small>Je hebt er ${have.length}</small></h3><div class="sh-rgrid">${rcard(dayId())}${SHOP.map(([id]) => rcard(id)).join('')}</div>
          ${olds.length ? `<h3 class="sh-shead">Kamers van eerdere dagen<small>${olds.length}</small></h3><div class="sh-rgrid">${olds.map(id => rcard(id)).join('')}</div>` : ''}
          <p class="muted sh-snote">Elke dag komt er een nieuwe kamer bij: een danszaal, een snoepwinkel, een speeltuin, een ridderzaal en nog veel meer. Kamers die je hebt gezien, blijven hier altijd te koop.</p>`;
      } else {
        const seen = new Set(H(p).fseen || []), ids = Object.values(FURNI).filter(F => F.cat === tab && (F.vast || seen.has(F.id))).sort((x, y) => x.price - y.price).map(F => F.id);
        c.innerHTML = `<h3 class="sh-shead">${FCATS.find(x => x[0] === tab)[1]}<small>Altijd te koop</small></h3><div class="sh-sgrid">${ids.map(f => card(f, I)).join('')}</div>`;
      }
      $$('[data-r]', c).forEach(b => b.onclick = async () => {
        if (b.classList.contains('have')) { Sound.click(); toast('Deze kamer is al van jou. Ga naar je huis om erin te spelen!'); return; }
        if (!await buyRoom(b.dataset.r, b)) return;
        $('#shcoins', box).textContent = p.coins; const cn = $('#shcoinsw', box); cn.classList.remove('pop'); void cn.offsetWidth; cn.classList.add('pop');
        const y = $('#shbody', box).scrollTop; paint(); $('#shbody', box).scrollTop = y; if (after) after();
      });
      $$('[data-f]', c).forEach(b => b.onclick = async () => {
        const F = FURNI[b.dataset.f]; if (!F) return;
        if (p.coins < F.price) { Sound.bad(); toast(`Je hebt nog ${F.price - p.coins} munten tekort. Oefen nog even, dan verdien je ze!`); return; }
        if (!await ask(`Wil je <b>${esc(F.name)}</b> kopen voor <b>${F.price} munten</b>?`, 'Kopen!', 'Nee')) return;
        p.coins -= F.price; const I2 = inv(p); I2[F.id] = (I2[F.id] || 0) + 1; Store.save(); Sound.good(); try { App.updateTop(); } catch (e) { }
        try { confetti.buy(b); } catch (e) { }
        $('#shcoins', box).textContent = p.coins; const cn = $('#shcoinsw', box); cn.classList.remove('pop'); void cn.offsetWidth; cn.classList.add('pop');
        toast(`${F.name} staat in je opslag. Zet het neer met Inrichten in je huis!`, 3200);
        const y = $('#shbody', box).scrollTop; paint(); $('#shbody', box).scrollTop = y; if (after) after();
      });
    };
    $$('.sh-stabs button', box).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    $$('.sh-stabs button', box).forEach(b => b.onclick = () => { if (b.dataset.t === tab) return; Sound.click(); tab = b.dataset.t; $$('.sh-stabs button', box).forEach(x => x.classList.toggle('on', x === b)); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); paint(); $('#shbody', box).scrollTop = 0; });
    paint();
  }
  function furniPanel(p) {
    const n = Object.values(inv(p)).reduce((a, b) => a + b, 0), day = dayFurni();
    return `<div class="panel sh-fshop"><div class="sh-fhd"><h3>${Ico.mini('meubel')}Meubels voor je kamers</h3>${n ? `<span class="sh-own">${n} in je opslag</span>` : ''}</div>
      <p class="muted">Koop meubels met je munten en richt je kamers in. Elke dag liggen er 20 nieuwe meubels in de winkel! Zet ze neer in je huis met de knop <b>Inrichten</b>.</p>
      <div class="sh-fprev">${day.slice(0, 8).map(f => `<span>${furniPic(f)}</span>`).join('')}</div>
      <button class="btn play block" id="shfshop">Naar de winkel</button></div>`;
  }

  function selfBan() {
    const p = Store.profile; if (p) { H(p).ban = Date.now() + DAY; Store.save(); }
    bye('Je bent eruit gezet', 'Er werd gescholden in de chat. Daarom mag je 24 uur niet in het Speelhuis. Wees aardig tegen elkaar, dan is het voor iedereen leuk.', true);
  }
  function bye(title, text, ban) {
    const el = G && G.el; leave(true);
    const m = el && el.isConnected ? el : $('#main');
    if (!location.hash.startsWith('#/speelhuis')) return;
    m.innerHTML = `<div class="sh-page"><div class="panel sh-msg pop-in">${Art.owl(ban ? 'sad' : 'think', 100)}<h2>${title}</h2><p class="muted">${text}</p><a class="btn play" href="#/home">Terug naar de app</a></div></div>`;
    if (ban) Sound.bad();
  }
  function stopView() { if (!V) return; cancelAnimationFrame(V.raf); if (V.ro) V.ro.disconnect(); if (V.onDrag) { window.removeEventListener('pointermove', V.onDrag); window.removeEventListener('pointerup', V.onUp); } V = null; }
  function leave(quiet) {
    if (!G) return;
    const g = G; G = null; clearInterval(g.tick); saveTime(g); stopView();
    if (g.host) { g.conns.forEach(c => send(c, { t: 'bye' })); setTimeout(() => { try { g.peer.destroy(); } catch (e) { } }, 500); }
    else { try { g.conn.close(); } catch (e) { } try { g.peer.destroy(); } catch (e) { } }
    document.body.classList.remove('sh-in');
    pushStatus();
  }
  function saveTime(g) { const p = Store.profile; if (p && g && g.endAt) { H(p).left = Math.max(0, Math.round((g.endAt - Date.now()) / 1000)); Store.save(); } }
  addEventListener('beforeunload', () => { if (G) leave(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G) saveTime(G); });


  /* ---------- vrienden en wie er online is ----------
     Iedereen die het Speelhuis heeft gebruikt, is online te zien zolang Slimzy open is (PeerJS, id slimzy-mij-<code>).
     Vrienden houden een verbinding met elkaar open; zo zie je meteen wie er online is en in welk huis.
     Berichten: hi (wie ben je + status), st (status), req/ja/nee (vriendverzoek), inv (uitnodiging). */
  const ME = 'slimzy-mij-', CODE = /^\d{5}$/;
  /* uitbreidingen (js/ruilen.js): eigen berichten (t begint met '_'), knoppen bij een vriend en panelen op de startpagina */
  const HOOK = { msg: [], hi: [], row: [], lobby: [], fcard: null };
  const hookRun = (list, ...a) => list.forEach(fn => { try { fn(...a); } catch (e) { console.warn(e); } });
  const myCode = p => { const h = H(p); if (!CODE.test(h.code || '')) { h.code = String(rnd(10000, 99999)); Store.save(); } return h.code; };
  const friends = p => (p.vrienden = Array.isArray(p.vrienden) ? p.vrienden : []);
  const friendOf = code => Store.profile && friends(Store.profile).find(f => f.code === code);
  const cleanName = n => { n = String(n || '').replace(/[<>]/g, '').slice(0, 16).trim() || 'Speler'; return isBad(n) ? 'Speler' : n; };
  const cleanLook = l => l && typeof l === 'object' && !Array.isArray(l) ? l : null;
  let F = null, Fwait = 0, Fturn = 0;
  const status = () => G ? (G.host ? { huis: G.code } : { bij: G.code }) : {};
  const hiMsg = () => ({ t: 'hi', code: F.code, name: me().name, look: me().look, ...status() });
  function presence() {
    const p = Store.profile, ok = !!(p && on() && H(p).code);
    if (F && (!ok || F.pid !== p.id || F.peer.destroyed)) stopPresence();
    if (!ok) return;
    if (F) { if (F.peer.disconnected && !F.peer.destroyed) try { F.peer.reconnect(); } catch (e) { } if (F.up && ++Fturn % 4 === 0) reach(); return; }
    if (Date.now() < Fwait) return;
    const f = F = { pid: p.id, code: H(p).code, conns: new Map(), st: new Map(), wait: new Map(), up: false };
    const peer = f.peer = new Peer(ME + f.code, peerOpts());
    peer.on('open', () => { if (F !== f) return; f.up = true; reach(); });
    peer.on('connection', c => { if (F === f) wire(c, false); });
    peer.on('disconnected', () => { if (F === f && !peer.destroyed) setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch (e) { } }, 2000); });
    peer.on('error', e => { if (F !== f || e.type === 'peer-unavailable') return; stopPresence(); Fwait = Date.now() + (e.type === 'unavailable-id' ? 30000 : 8000); });
  }
  function stopPresence() {
    const f = F; F = null; if (!f) return;
    f.conns.forEach(c => { try { c.close(); } catch (e) { } });
    try { f.peer.destroy(); } catch (e) { }
    paintFriends();
  }
  /* maak verbinding met alle vrienden die nog niet verbonden zijn */
  function reach() { if (!F || !F.up) return; friends(Store.profile).forEach(fr => { const c = F.conns.get(fr.code); if (!c || !c.open) dial(fr.code); }); }
  function dial(code, then) {
    const f = F; if (!f || !f.up) return then && then(null);
    if (f.dialing && f.dialing.has(code)) return then && then(null);
    (f.dialing = f.dialing || new Set()).add(code);
    let c, done = false;
    try { c = f.peer.connect(ME + code, { reliable: true }); } catch (e) { f.dialing.delete(code); return then && then(null); }
    c._code = code;
    const t = setTimeout(() => { if (done) return; done = true; f.dialing.delete(code); try { c.close(); } catch (e) { } then && then(null); }, 9000);
    c.on('open', () => { if (done) return; done = true; clearTimeout(t); f.dialing.delete(code); if (F !== f) return c.close(); wire(c, true); then && then(c); });
  }
  function wire(c, out) {
    c.on('data', d => fromFriend(c, d));
    c.on('close', () => { const f = F, code = c._code; if (f && code && f.conns.get(code) === c) { f.conns.delete(code); f.st.delete(code); paintFriends(); } });
    c.on('error', () => { });
    if (out) send(c, hiMsg()); else c.on('open', () => F && send(c, hiMsg()));
  }
  function fromFriend(c, d) {
    const f = F, p = Store.profile; if (!f || !p || !d || typeof d !== 'object') return;
    if (d.t === 'hi') {
      if (!CODE.test(d.code || '') || d.code === f.code) { try { c.close(); } catch (e) { } return; }
      if (c._code && c._code !== d.code) { try { c.close(); } catch (e) { } return; }
      c._code = d.code;
    }
    const code = c._code; if (!code) return;
    const fr = friendOf(code);
    if (typeof d.t === 'string' && d.t[0] === '_') { if (fr && f.conns.get(code) === c) hookRun(HOOK.msg, code, d, fr); return; }
    if (d.t === 'hi' || d.t === 'st') {
      if (!fr) return;
      const was = f.st.has(code);
      if (d.t === 'hi') { f.conns.set(code, c); fr.name = cleanName(d.name); fr.look = cleanLook(d.look) || fr.look; Store.save(); }
      else if (f.conns.get(code) !== c) return;
      f.st.set(code, { huis: CODE.test(d.huis || '') ? d.huis : '', bij: CODE.test(d.bij || '') ? d.bij : '' });
      if (!was && location.hash.startsWith('#/speelhuis')) toast(`${fr.name} is online`);
      paintFriends(); if (d.t === 'hi') hookRun(HOOK.hi, code, fr); return;
    }
    if (d.t === 'req') {
      if (fr) { send(c, { t: 'ja', name: me().name, look: me().look }); return; }
      if (f.asking || G && G.closed) { send(c, { t: 'nee', why: 'bezig' }); return; }
      f.asking = true; const name = cleanName(d.name), look = cleanLook(d.look);
      Sound.good();
      choose(`<b>${esc(name)}</b> wil je vriend worden in het Speelhuis. Ken je ${esc(name)}?`, look, 'Ja, vrienden!', 'Nee').then(yes => {
        f.asking = false; if (F !== f) return;
        if (!yes) return send(c, { t: 'nee' });
        addFriend(code, name, look); send(c, { t: 'ja', name: me().name, look: me().look }); send(c, hiMsg());
        f.conns.set(code, c); toast(`${name} is nu je vriend!`, 3000);
      });
      return;
    }
    if (d.t === 'ja' || d.t === 'nee') { const cb = f.wait.get(code); if (cb) { f.wait.delete(code); cb(d, c); } return; }
    if (d.t === 'inv' && fr && CODE.test(d.huis || '')) {
      if (G && G.code === d.huis) return;
      if (f.inviting) return; f.inviting = true;
      Sound.good();
      choose(`<b>${esc(fr.name)}</b> nodigt je uit in ${d.huis === code ? 'zijn of haar huis' : 'een huis'} in het Speelhuis!`, fr.look, 'Ga erheen', 'Nu niet').then(yes => {
        f.inviting = false; if (!yes) return;
        if (G) leave(); App.go('#/speelhuis/' + d.huis);
      });
    }
  }
  function addFriend(code, name, look) {
    const p = Store.profile, list = friends(p); if (!CODE.test(code) || list.some(f => f.code === code)) return;
    list.push({ code, name: cleanName(name), look: cleanLook(look), sinds: Date.now() }); Store.save(); paintFriends();
  }
  function pushStatus() { if (F) F.conns.forEach(c => send(c, { t: 'st', ...status() })); }
  /* vriendverzoek sturen; done(fout) of done(null) als het gelukt is */
  function askFriend(code, done) {
    const p = Store.profile;
    if (!F || !F.up) { presence(); return done('Je bent nog niet online. Probeer het zo nog eens.'); }
    if (code === F.code) return done('Dat is je eigen code.');
    if (friendOf(code)) return done('Jullie zijn al vrienden.');
    if (friends(p).length >= 50) return done('Je hebt al 50 vrienden.');
    const go = c => {
      if (!c) return done('Die vriend is nu niet online. Probeer het als hij of zij Slimzy open heeft.');
      const t = setTimeout(() => { if (F && F.wait.has(code)) { F.wait.delete(code); done('Je vriend heeft nog geen antwoord gegeven. Probeer het later nog eens.'); } }, 60000);
      F.wait.set(code, (d, c2) => {
        clearTimeout(t);
        if (d.t !== 'ja') return done(d.why === 'bezig' ? 'Je vriend is even bezig. Probeer het zo nog eens.' : 'Je vriend wil nu geen vrienden worden.');
        addFriend(code, d.name, d.look); F.conns.set(code, c2); send(c2, hiMsg()); done(null);
      });
      send(c, { t: 'req', name: me().name, look: me().look });
    };
    const c = F.conns.get(code); if (c && c.open) go(c); else dial(code, go);
  }
  function invite(code) {
    const c = F && F.conns.get(code), fr = friendOf(code); if (!G || !fr) return;
    if (!c || !c.open) { toast(`${fr.name} is niet meer online.`); return; }
    send(c, { t: 'inv', huis: G.code }); Sound.good(); toast(`Je hebt ${fr.name} uitgenodigd!`);
  }
  const headOf = (look, w = 56) => `<span class="sh-fhead" style="--w:${w}px">${headFront(look || {})}</span>`;
  function friendRows(mode) {
    const list = friends(Store.profile), st = c => F && F.st.get(c);
    if (!list.length) return `<p class="muted sh-fempty">Je hebt nog geen vrienden. Vraag de code van een vriend en typ hem hieronder, of tik in het Speelhuis op iemand.</p>`;
    const here = c => G && G.players && [...G.players.values()].some(x => x.code === c);
    return list.slice().sort((a, b) => (!!st(b.code) - !!st(a.code)) || a.name.localeCompare(b.name)).map(f => {
      const s = st(f.code), h = s && here(f.code);
      const txt = !s ? 'Niet online' : h ? 'Is hier bij jou' : s.huis ? 'Online, in zijn of haar huis' : s.bij ? 'Online, op bezoek in een huis' : 'Online';
      let btn = '';
      if (s && !h && mode === 'huis') btn = `<button class="btn small play sh-finv" data-c="${f.code}">${Ico.mini('bericht')}Uitnodigen</button>`;
      else if (s && mode === 'start' && (s.huis || s.bij)) btn = `<button class="btn small play sh-fgo" data-h="${s.huis || s.bij}">${Ico.mini('huis')}Ga erheen</button>`;
      return `<div class="sh-fr ${s ? 'on' : ''}">${headOf(f.look, 44)}<i class="sh-dot"></i><span class="sh-ft"><b>${esc(f.name)}</b><small>${txt}</small></span>${btn}${HOOK.row.map(fn => { try { return fn(f, s, mode); } catch (e) { return ''; } }).join('')}${mode === 'start' ? `<button class="sh-fdel" data-c="${f.code}" aria-label="${esc(f.name)} weghalen als vriend">${Art.icons.kruis}</button>` : ''}</div>`;
    }).join('');
  }
  function paintFriends() {
    $$('.sh-flist').forEach(el => { el.innerHTML = friendRows(el.dataset.fr); });
    const n = F ? F.st.size : 0;
    $$('.sh-fcount').forEach(el => { el.textContent = n; el.hidden = !n; });
  }
  function modal(html, cls = '') {
    const box = document.createElement('div'); box.className = 'kl-modal sh-modal';
    box.innerHTML = `<div class="kl-modal-in panel pop-in ${cls}"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button>${html}</div>`;
    document.body.appendChild(box);
    const close = () => box.remove(); $('.kl-x', box).onclick = close; box.onclick = e => { if (e.target === box) close(); };
    return box;
  }
  function choose(text, look, yes, no) {
    return new Promise(res => {
      const b = modal(`<div class="sh-ask">${headOf(look, 84)}<p>${text}</p><div class="sh-askb"><button class="btn" data-n>${no}</button><button class="btn play" data-y>${yes}</button></div></div>`, 'sh-askbox');
      let done = false; const fin = v => { if (done) return; done = true; b.remove(); res(v); };
      $('[data-y]', b).onclick = () => fin(true); $('[data-n]', b).onclick = () => fin(false); $('.kl-x', b).onclick = () => fin(false);
      b.onclick = e => { if (e.target === b) fin(false); };
      setTimeout(() => fin(false), 60000);
    });
  }
  /* een mooi codeveld: vijf vakjes die vollopen terwijl je typt (er zit een gewoon invoerveld onder) */
  const pin = (id, val, label) => `<label class="sh-pin"><input ${id ? `id="${id}"` : ''} inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" aria-label="${label}" value="${esc(val || '')}"><span class="sh-cells" aria-hidden="true">${'<i></i>'.repeat(5)}</span></label>`;
  function pinPaint(inp) {
    const v = inp.value.replace(/\D/g, '').slice(0, 5); if (v !== inp.value) inp.value = v;
    const cells = inp.parentNode.querySelectorAll('.sh-cells i'), f = document.activeElement === inp;
    cells.forEach((c, i) => {
      const was = c.textContent; c.textContent = v[i] || '';
      c.classList.toggle('full', !!v[i]); c.classList.toggle('now', f && i === Math.min(v.length, 4));
      if (v[i] && was !== v[i]) { c.classList.toggle('pop', false); void c.offsetWidth; c.classList.add('pop'); }
    });
    inp.parentNode.classList.toggle('done', v.length === 5);
  }
  const pinAll = root => $$('.sh-pin input', root).forEach(pinPaint);
  ['input', 'focusin', 'focusout'].forEach(t => document.addEventListener(t, e => {
    if (!e.target.matches || !e.target.matches('.sh-pin input')) return;
    pinPaint(e.target);
    const fm = e.target.closest('form'), er = fm && fm.querySelector('.kl-err'); if (t === 'input' && er) er.textContent = '';
  }));
  /* het formulier om een vriend toe te voegen met een code */
  const addForm = () => `<form class="sh-fadd" autocomplete="off"><b>Vriend toevoegen met een code</b>${pin('', '', 'Code van je vriend')}<button class="btn play">Vriend toevoegen</button><small class="kl-err"></small></form>`;
  document.addEventListener('submit', e => {
    const f = e.target.closest && e.target.closest('.sh-fadd'); if (!f) return;
    e.preventDefault();
    const inp = $('input', f), err = $('.kl-err', f), v = inp.value.trim();
    if (!CODE.test(v)) { err.textContent = 'Een code heeft 5 cijfers.'; Sound.bad(); return; }
    err.textContent = 'Verzoek sturen... Je vriend moet nu ja zeggen.'; $('button', f).disabled = true;
    askFriend(v, why => { $('button', f).disabled = false; if (why) { err.textContent = why; Sound.bad(); return; } inp.value = ''; err.textContent = ''; pinPaint(inp); Sound.good(); toast('Jullie zijn nu vrienden!', 3000); });
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest && e.target.closest('.sh-flist button'); if (!t) return;
    if (t.classList.contains('sh-finv')) return invite(t.dataset.c);
    if (t.classList.contains('sh-fgo')) { Sound.click(); if (!G) location.replace('#/speelhuis/' + t.dataset.h); return; }
    if (t.classList.contains('sh-fdel')) {
      const fr = friendOf(t.dataset.c); if (!fr) return;
      if (!await ask(`${esc(fr.name)} weghalen als vriend?`, 'Weghalen', 'Nee')) return;
      const p = Store.profile; p.vrienden = friends(p).filter(f => f.code !== fr.code); Store.save();
      if (F) { const c = F.conns.get(fr.code); F.conns.delete(fr.code); F.st.delete(fr.code); try { c && c.close(); } catch (x) { } }
      paintFriends();
    }
  });
  /* tik in het huis op iemand: vriend worden */
  function avatarCard(pid) {
    const x = G && G.players.get(pid); if (!x || pid === me().pid) return;
    const fr = x.code && friendOf(x.code);
    const b = modal(`<div class="sh-ask">${headOf(x.look, 84)}<h2>${esc(x.name)}</h2>${!x.code ? `<p class="muted">Deze speler kan nog geen vrienden maken.</p>` : fr ? `<p class="sh-isfr">${Ico.mini('check')}Jullie zijn vrienden</p>` : `<p class="muted">Ken je ${esc(x.name)}? Dan kun je vrienden worden. ${esc(x.name)} moet wel ja zeggen.</p><button class="btn play" id="shbefr">${Ico.mini('vrienden')}Vriend worden</button><small class="kl-err"></small>`}</div>`, 'sh-askbox');
    const safe = h(`<div class="sh-safe"><button class="btn" data-mute>${muted(pid) ? 'Weer laten zien' : 'Negeren'}</button><button class="btn" data-rep>${Ico.mini('hand')}Melden</button>${G.host ? '<button class="btn danger" data-out>Uit mijn huis</button>' : ''}</div>`);
    const ask = $('.sh-ask', b); if (ask) ask.appendChild(safe);
    $('[data-mute]', safe).onclick = () => { Sound.click(); const on = !muted(pid); mute(pid, on); b.remove(); toast(on ? `Je ziet de berichten van ${x.name} niet meer.` : `Je ziet de berichten van ${x.name} weer.`); };
    $('[data-rep]', safe).onclick = () => { Sound.click(); b.remove(); reportModal(pid); };
    const out = $('[data-out]', safe); if (out) out.onclick = () => { Sound.click(); sendOut(pid); b.remove(); };
    const bt = $('#shbefr', b); if (!bt) return;
    bt.onclick = () => {
      bt.disabled = true; $('.kl-err', b).textContent = 'Verzoek sturen...';
      askFriend(x.code, why => { if (!b.isConnected) return; if (why) { bt.disabled = false; $('.kl-err', b).textContent = why; Sound.bad(); return; } Sound.good(); b.remove(); toast(`${x.name} is nu je vriend!`, 3000); });
    };
  }
  function friendsModal() {
    const own = G.host;
    modal(`<h2>${Ico.mini('vrienden')}Vrienden uitnodigen</h2><div class="sh-flist" data-fr="huis">${friendRows('huis')}</div>
      ${addForm()}
      <div class="sh-qrbox"><p class="muted">${own ? 'Dit is de code van jouw huis. Hij blijft altijd hetzelfde.' : 'De code van dit huis:'}</p><b class="sm-code">${G.code}</b><div class="sh-qr">${Klas.api.qrSvg(link(G.code))}</div><p class="muted">Wie geen vriend is, kan in Slimzy naar <b>Het Speelhuis</b> gaan en deze code typen of de QR-code scannen. Geef de code alleen aan kinderen die je kent.</p></div>`, 'sh-codemodal');
    presence(); reach();
  }
  setInterval(presence, 7000);
  addEventListener('online', () => { Fwait = 0; presence(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { Fwait = 0; presence(); } });

  /* ---------- schermen ---------- */
  function heroArt(p) {
    const friend = { ...Art.defaultLook(), hair: 'staart', hairColor: Art.HAIRC[3], shirt: '#ff6b6b', skin: Art.SKIN[3] };
    const fig = (L, x, y, actv, flip) => { const [X, Y] = P(x + .5, y + .5); return avHtml({ pid: 'x', name: '', look: L }, false).replace('class="sh-av ', `data-act="${actv}" style="transform:translate(${r1(X - 22)}px,${r1(Y - 74)}px);z-index:${10 * (x + y) + 5}" class="sh-av ${flip ? 'flip ' : ''}`); };
    return `<div class="sh-hero-art"><div class="sh-hworld">${roomPic('kamer', `0 0 ${WW} ${WH}`, places(p).kamer)}${fig(p.look, 4, 4, 'dans')}${fig(friend, 6, 3, 'dans', 1)}</div></div>`;
  }
  function fitHero(m) {
    const box = $('.sh-hero-art', m), w = box && $('.sh-hworld', box); if (!w) return;
    const s = box.clientWidth / 600; w.style.transform = `translate(${r1(box.clientWidth / 2 - 400 * s)}px, ${r1(box.clientHeight / 2 - 270 * s)}px) scale(${s})`;
  }
  /* jouw kamers en de kamerwinkel (elke dag een nieuwe kamer) */
  function roomsPanel(p) {
    remember(p);
    /* meer dan 6 kamers: dan veeg je opzij, zodat de pagina niet te lang wordt */
    const rl = n => n > 6 ? `<p class="sh-rlhint">${Ico.mini('veeg')}Veeg opzij voor alle ${n} kamers</p><div class="sh-rl scroll">` : '<div class="sh-rl">';
    const mine = houseRooms(p), dId = dayId(), dR = room(dId), have = id => mine.includes(id);
    const left = (() => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); const h = Math.ceil((e - n) / 36e5); return h <= 1 ? 'nog maar even' : `nog ${h} uur`; })();
    const card = (id, cost, extra = '') => { const R = room(id); return `<div class="sh-rc ${extra}">${extra ? `<span class="sh-new">Nieuw vandaag</span>` : ''}<span class="sh-navi">${roomPic(id)}</span><b>${R.name}</b>${have(id) ? `<span class="sh-own">${Ico.mini('check')}Van jou</span>` : `<button class="sh-roombuy ${p.coins < cost ? 'cant' : ''}" data-id="${id}" data-cost="${cost}"><i>${Art.icons.munt}</i>${cost}</button>`}${extra ? `<small>${have(id) ? 'Je hebt de kamer van vandaag!' : 'Nieuw vandaag! Daarna blijft hij in de winkel.'}</small>` : ''}</div>`; };
    return `<div class="panel sh-rooms"><h3>Jouw kamers <small>${mine.length}</small></h3><p class="muted">Als je een huis maakt, kunnen je vrienden in al jouw kamers komen.</p>${rl(mine.length)}${mine.map(id => `<div class="sh-rc"><span class="sh-navi">${roomPic(id, undefined, places(p)[id])}</span><b>${room(id).name}</b></div>`).join('')}</div></div>
      <div class="panel sh-rooms sh-shop"><h3>${Ico.mini('huis')}Kamers kopen</h3><p class="muted">Koop nieuwe kamers met je munten. Elke dag komt er een nieuwe kamer bij, en die blijft daarna te koop.</p>${rl(1 + SHOP.length + oldRooms(p).length)}${card(dId, dR.price || DAYPRICE, 'day')}${SHOP.map(([id, c]) => card(id, c)).join('')}${oldRooms(p).map(id => card(id, roomPrice(id))).join('')}</div></div>`;
  }
  /* het huis vervangt de pagina in de geschiedenis: terug (vegen) gaat dan niet weer het huis in */
  const toHuis = () => location.replace('#/speelhuis/huis');
  const SWIPE = '<a class="sh-swipe" data-swipe-back href="#/home" hidden></a>';
  function vStart(m, code) {
    if (G) leave(); /* terug uit het huis: je gaat het huis uit */
    const p = Store.profile, h = H(p);
    if (!on()) { m.innerHTML = `<div class="sh-page"><div class="panel sh-msg">${Art.owl('think', 90)}<h2>Het Speelhuis staat uit</h2><p class="muted">Je ouders hebben het Speelhuis uitgezet in het ouderportaal.</p><a class="btn" href="#/home">Terug</a></div></div>`; return; }
    if (banned(p)) { m.innerHTML = `<div class="sh-page"><div class="panel sh-msg">${Art.owl('sad', 100)}<h2>Je mag nog even niet naar binnen</h2><p class="muted">Er werd gescholden in de chat. Over <b>${banLeft(p)}</b> mag je weer in het Speelhuis. Tot die tijd kun je gewoon oefenen en munten sparen.</p><a class="btn play" href="#/home">Naar de kaart</a></div></div>`; return; }
    const c = /^\d{5}$/.test(code || '') ? code : '';
    const left = h.left;
    m.innerHTML = `${SWIPE}<div class="sh-page"><div class="panel sh-hero pop-in">${heroArt(p)}
        <div class="sh-hero-t"><h1>Het Speelhuis</h1><p class="muted">Even ontspannen met je vrienden! Loop door de woonkamer, de speelkamer, de disco en de tuin, en koop er nieuwe kamers bij. Spring op de trampoline, ga van de glijbaan, dans en klets gezellig. Speeltijd koop je met de munten die je verdient door te oefenen.</p></div></div>
      <div class="panel sh-time"><div class="sh-tleft"><small>Jouw speeltijd</small><b id="shleft">${left > 0 ? fmt(left) : '0:00'}</b><span class="muted">minuten</span></div>
        <div class="sh-buy">${BUY.map(([min, cost]) => `<button class="sh-buyb ${p.coins < cost ? 'cant' : ''}" data-min="${min}" data-cost="${cost}"><b>${min} min</b><span><i>${Art.icons.munt}</i>${cost}</span></button>`).join('')}</div>
        <p class="sh-hint muted" id="shhint">${p.coins < BUY[0][1] ? `Je hebt ${p.coins} munten. Oefen nog even om munten te verdienen!` : `Je hebt ${p.coins} munten.`}</p></div>
      <div class="sh-go ${left > 0 ? '' : 'locked'}">
        <button class="panel sh-card make" id="shmake"><i>${Ico.huis}</i><b>Naar mijn huis</b><small>Jouw code: <em>${myCode(p)}</em></small></button>
        <form class="panel sh-card join" id="shjf" autocomplete="off"><b>Naar het huis van een vriend</b>${pin('shc', c, 'Code van het huis')}<button class="btn play block">Naar binnen</button><button type="button" class="btn block kl-scanbtn" id="shscan">${Ico.mini('camera')}Scan de code</button><small class="kl-err" id="sherr" aria-live="polite"></small></form>
      </div>
      <div class="panel sh-friends"><div class="sh-fhd"><h3>${Ico.mini('vrienden')}Vrienden <em class="sh-fcount" hidden></em></h3><span class="sh-mycode"><small>Jouw code</small><b>${myCode(p)}</b></span></div>
        <p class="muted">Geef je code aan een vriend. Met deze code kan je vriend je toevoegen en naar jouw huis komen. Hij blijft altijd hetzelfde.</p>
        <div class="sh-flist" data-fr="start">${friendRows('start')}</div>${addForm()}</div>
      ${furniPanel(p)}
      ${roomsPanel(p)}
      <div class="panel sh-rules"><h3>${Ico.mini('slot')}Regels in het Speelhuis</h3><ul><li>Wees aardig. <b>Schelden mag niet</b>: dan word je eruit gezet en mag je <b>een dag</b> niet meer naar binnen.</li><li>Deel nooit je telefoonnummer, adres of andere gegevens.</li><li>Alleen wie jouw code heeft, kan binnenkomen. Geef je code alleen aan vrienden die je kent, en word alleen vrienden met kinderen die je echt kent.</li></ul></div></div>`;
    presence(); paintFriends(); pinAll(m); hookRun(HOOK.lobby, m, p);
    $('#shfshop', m).onclick = () => { Sound.click(); shopModal(() => App.route()); };
    fitHero(m); requestAnimationFrame(() => fitHero(m));
    /* de plaat bovenaan: de poppetjes dansen even en staan daarna stil (zuinig); tik erop en ze dansen weer */
    const hero = $('.sh-hero-art', m);
    if (hero) { let rt; const dance = () => { hero.classList.remove('rust'); clearTimeout(rt); rt = setTimeout(() => hero.classList.add('rust'), 5000); }; hero.onclick = () => { Sound.click(); dance(); }; dance(); }
    const onR = () => { if (!m.isConnected || !$('.sh-hero-art', m)) return removeEventListener('resize', onR); fitHero(m); }; addEventListener('resize', onR);
    $$('.sh-roombuy', m).forEach(b => b.onclick = async () => { if (await buyRoom(b.dataset.id, b)) App.route(); });
    const toShop = () => shopModal(() => App.route());
    if (code === 'winkel') { H(p).nieuw = dayId(); Store.save(); try { history.replaceState(history.state, '', '#/speelhuis'); } catch (e) { } setTimeout(toShop, 120); }
    else if (!seenToday(p)) setTimeout(() => { if (m.isConnected && !G && location.hash === '#/speelhuis') newsModal(p, toShop); }, 700);
    $$('.sh-buyb', m).forEach(b => b.onclick = async () => {
      const min = +b.dataset.min, cost = +b.dataset.cost;
      if (p.coins < cost) { Sound.bad(); toast(`Je hebt ${cost} munten nodig. Oefen nog even, dan verdien je ze!`); return; }
      if (!await ask(`${min} minuten speeltijd kopen voor ${cost} munten?`, 'Kopen', 'Nee')) return;
      p.coins -= cost; H(p).left += min * 60; Store.save(); Sound.good(); try { App.updateTop(); } catch (e) { }
      App.route();
    });
    const need = () => { if (H(p).left > 0) return true; Sound.bad(); toast('Koop eerst speeltijd met je munten.'); return false; };
    $('#shmake', m).onclick = () => {
      if (!need()) return;
      const b = $('#shmake', m); b.disabled = true; $('#sherr', m).textContent = '';
      b.querySelector('small').textContent = 'Je huis gaat open...';
      open(ok => { if (ok !== true) { b.disabled = false; b.querySelector('small').textContent = ok === 'bezet' ? 'Je huis is nog open op een ander apparaat.' : 'Dat lukt nu niet. Heb je internet?'; Sound.bad(); return; } Sound.good(); toHuis(); });
    };
    $('#shscan', m).onclick = () => { Sound.click(); Klas.api.scanModal('speelhuis'); };
    $('#shjf', m).onsubmit = e => {
      e.preventDefault(); if (!need()) return;
      const v = $('#shc', m).value.trim(), err = $('#sherr', m);
      if (!/^\d{5}$/.test(v)) { err.textContent = 'De code heeft 5 cijfers.'; Sound.bad(); return; }
      if (v === myCode(p)) { $('#shmake', m).click(); return; }
      err.textContent = 'Naar binnen...';
      join(v, why => { if (why) { err.textContent = why; Sound.bad(); return; } Sound.good(); toHuis(); });
    };
    if (c && left > 0) $('#shjf button', m).click();
  }

  const ACTS = [['zwaai', 'zwaai', 'Zwaai'], ['dans', 'wiebel', 'Dans'], ['spring', 'spring', 'Spring'], ['draai', 'draai', 'Draai']];
  function vHuis(m) {
    const p = Store.profile;
    document.body.classList.add('sh-in');
    G.endAt = Date.now() + H(p).left * 1000;
    const mine = G.players.get(me().pid) || { room: 'kamer' };
    m.innerHTML = `${SWIPE}<div class="sh-room">
      <div class="sh-top"><button class="round-btn" id="shout" aria-label="Weggaan">${Art.icons.terug}</button>
        <button class="sh-roombtn" id="shnav"><i>${Ico.huis}</i><span><small>Kamer</small><b id="shrname">${room(mine.room).name}</b></span><em id="shnavn">1</em></button>
        <span class="sh-clock" id="shclock">${fmt(H(p).left)}</span>
        <button class="sh-codebtn" id="shcode" aria-label="Vrienden uitnodigen"><i>${Ico.vrienden}</i><span><small>${G.host ? 'Mijn huis' : 'Huis'}</small><b>${G.code}</b></span><em class="sh-fcount" hidden></em></button></div>
      <div class="sh-view"><div class="sh-stage"><div class="sh-wrap"><div class="sh-world"></div></div></div>
        <div class="sh-zoom"><button id="shzin" aria-label="Inzoomen">${Ico.zoomin}</button><button id="shzfit" aria-label="Normale grootte">${Ico.zoompas}</button><button id="shzout" aria-label="Uitzoomen">${Ico.zoomuit}</button></div>
        ${G.host ? `<button class="sh-buildbtn" id="shbuild"><i>${Ico.meubel}</i><small>Inrichten</small></button>` : ''}</div>
      <div class="sh-buildp" hidden></div>
      <div class="sh-bottom">
        <div class="sh-log" id="shlog" aria-live="polite"></div>
        <div class="sh-acts">${ACTS.map(([a, ic, t]) => `<button class="sh-act" data-a="${a}">${Ico[ic] || ''}<small>${t}</small></button>`).join('')}<span class="sh-sep"></span>${EMO.slice(1).map(e => `<button class="sh-emo" data-e="${e}" aria-label="${e}">${Ico[e] || ''}</button>`).join('')}<span class="sh-sep"></span><button class="sh-act sh-repbtn" id="shrep">${Ico.hand || ''}<small>Melden</small></button></div>
        ${chatOn() ? `<form class="sh-chat" id="shchat" autocomplete="off"><input class="field" id="shmsg" maxlength="80" placeholder="Zeg iets aardigs..." enterkeyhint="send"><button class="btn play">Stuur</button></form>` : `<p class="muted sh-nochat">De chat staat uit. Je kunt wel zwaaien en plaatjes sturen.</p>`}
      </div></div>`;
    G.el = m;
    stopView();
    V = { room: mine.room, avs: new Map(), world: $('.sh-world', m), wrap: $('.sh-wrap', m), stage: $('.sh-stage', m), s: 1, zoom: (() => { try { const z = +localStorage.getItem('slimzy-sh-zoom'); return z >= ZMIN && z <= ZMAX ? z : 1; } catch (e) { return 1; } })() };
    zoomCtl(m);
    showRoom(mine.room);
    navCount(); log();
    V.ro = new ResizeObserver(() => fit()); V.ro.observe(V.stage);
    V.raf = requestAnimationFrame(tick);
    const world = V.world;
    world.addEventListener('click', e => {
      if (!V || Date.now() - (V.noClick || 0) < 350) return;
      if (V.build) return buildClick(e);
      const av = e.target.closest('.sh-av:not(.mine)'); if (av) { Sound.click(); return avatarCard(av.dataset.pid); }
      const dr = e.target.closest('.sh-door'), it = e.target.closest('.sh-it');
      if (dr) { const d = R_().doors[+dr.dataset.door], [x, y] = doorTile(d); Sound.click(); return go(x, y, '', '', d); }
      if (it) return useItem(+it.dataset.i, e);
      const [x, y] = tileAt(e), R = R_(), d = R.doors.find(d => doorTile(d).join() === [x, y].join());
      if (d) return go(x, y, '', '', d);
      if (tileFree(R, x, y)) go(x, y);
    });
    world.addEventListener('pointermove', e => {
      if (!V || e.pointerType !== 'mouse') return;
      const [x, y] = tileAt(e), hv = world.querySelector('.sh-hov'); if (!hv) return;
      if (V.build) { hv.setAttribute('points', ''); return ghost(V.pick, x, y); }
      hv.setAttribute('points', x >= 0 && y >= 0 && x < N && y < N ? pts(quadA(x, y, 1, 1, 0)) : '');
    });
    $('#shnav', m).onclick = () => { Sound.click(); navModal(); };
    if ($('#shbuild', m)) $('#shbuild', m).onclick = () => { Sound.click(); setBuild(!V.build); };
    $$('.sh-act', m).forEach(b => b.onclick = () => {
      Sound.click(); const a = b.dataset.a, av = V && V.avs.get(me().pid); if (!av) return;
      if (a === 'zwaai') return doAct({ t: 'emo', e: 'zwaai' });
      const [x, y] = av.path.length ? av.path[av.path.length - 1] : [Math.round(av.x), Math.round(av.y)];
      go(x, y, '', av.act === a ? '' : a);
    });
    $$('.sh-emo', m).forEach(b => b.onclick = () => { Sound.click(); doAct({ t: 'emo', e: b.dataset.e }); });
    $('#shrep', m).onclick = () => { Sound.click(); reportPick(); };
    const f = $('#shchat', m);
    if (f) f.onsubmit = e => {
      e.preventDefault();
      const inp = $('#shmsg', m), t = inp.value.trim(); if (!t) return;
      if (isBad(t)) { inp.value = ''; if (G.host) return kick(me().pid); doAct({ t: 'say', text: t }); return selfBan(); }
      if (isPrivate(t)) { toast('Deel geen telefoonnummer, adres, e-mail of links. Dat is niet veilig.', 3500); Sound.bad(); return; }
      if (Date.now() - (G.lastSay || 0) < 1500) return; G.lastSay = Date.now();
      inp.value = ''; doAct({ t: 'say', text: t });
    };
    $('#shout', m).onclick = () => { leave(); location.replace('#/speelhuis'); };
    $('#shcode', m).onclick = () => { Sound.click(); friendsModal(); };
    paintFriends();
    /* de klok: als de tijd op is, ga je terug naar de app */
    clearInterval(G.tick);
    G.tick = setInterval(() => {
      if (!G) return;
      const s = Math.max(0, Math.round((G.endAt - Date.now()) / 1000)), c = $('#shclock', m);
      if (c) { c.textContent = fmt(s); c.classList.toggle('low', s <= 60); }
      if (s % 10 === 0) saveTime(G);
      if (s === 60) toast('Nog 1 minuut in het Speelhuis!');
      if (s <= 0) { H(Store.profile).left = 0; Store.save(); bye('Je speeltijd is op', 'Ga lekker oefenen om nieuwe munten te verdienen. Dan kun je straks weer naar het Speelhuis.'); }
    }, 1000);
  }

  /* ---------- aansluiten op de app ---------- */
  const _route = App.route;
  App.route = function () {
    const [view, a] = (location.hash.slice(2) || '').split('/');
    if (view !== 'speelhuis') { if (G) leave(); return _route.apply(this, arguments); }
    if (!Store.profile || (typeof Cloud !== 'undefined' && Cloud.on && (!Cloud.ready || !Cloud.user))) return _route.apply(this, arguments);
    if (typeof Slim !== 'undefined' && Slim.over(Store.profile)) { if (G) leave(); return this.go('#/pauze'); }
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    Speech.stop(); this.underCover = false; this.started = true; this.say = null;
    document.body.dataset.view = 'speelhuis';
    $('#navwrap').innerHTML = ''; $('#hudwrap').innerHTML = '';
    if (a !== 'huis') { $('#hudwrap').innerHTML = this.hud(Store.profile); this.bindHud(); document.body.classList.remove('sh-in'); stopView(); }
    try { this.scene('spellen'); } catch (e) { }
    const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = ''; Scroller.to(0);
    const enter = c => { if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return; m.classList.remove('enter-fwd', 'enter-back', 'enter-up', 'enter-down', 'enter-fade', 'enter-app', 'enter-exit', 'enter-swiped'); void m.offsetWidth; m.classList.add(c); };
    const bi = this.backIn ? this.backIn() : '', from = this.prevView;
    this.prevView = 'speelhuis';
    if (a === 'huis') { if (!G) return location.replace('#/speelhuis'); vHuis.call(this, m); return enter(bi || 'enter-fade'); }
    vStart.call(this, m, a); enter(bi || (from === 'speelhuis' ? 'enter-fade' : 'enter-fwd'));
  };

  const vriend = {
    friends: () => Store.profile ? friends(Store.profile) : [], friendOf, on, inv, headOf, modal, choose, paintFriends,
    online: code => !!(F && F.st.get(code) && F.conns.get(code) && F.conns.get(code).open),
    send: (code, msg) => { const c = F && F.conns.get(code); if (!c || !c.open) return false; send(c, msg); return true; }
  };
  return { hook: HOOK, vriend, isBad, isPrivate, get room() { return G; }, get view() { return V; }, leave, ROOMS, FURNI, furniPic, dayFurni, roomOf: room, roomPic, dayId, todayCard, remember };
})();

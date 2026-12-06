/* Slimzy – Mijn stad
   Elk vak heeft een eigen gebouw. Een gebouw groeit pas als je genoeg goede antwoorden hebt gegeven
   in dat vak, en dan betaal je de bouw met je munten. Met munten koop je ook versiering (bomen,
   een molen, een fontein...). Hoe meer je leert, hoe levendiger je stad: er komen inwoners bij die
   over straat lopen. 's Avonds gaan de lichtjes aan. */
const Stad = (() => {
  const O = '#2d2550';
  const MAX = 5;
  const REQ = [0, 10, 40, 100, 200, 400];   /* goede antwoorden in het vak voor niveau 1..5 */
  const COST = [0, 20, 50, 100, 160, 250];  /* munten voor niveau 1..5 */
  const B = [
    { id: 'rekenen', naam: 'Rekentoren', x: 120, w: 120, kleur: '#ff7a59', licht: '#ffd9cc' },
    { id: 'taal', naam: 'Bibliotheek', x: 320, w: 150, kleur: '#4c9aff', licht: '#d6e7ff' },
    { id: 'stadhuis', naam: 'Stadhuis', x: 545, w: 190, kleur: '#ff6bb5', licht: '#ffe0f0' },
    { id: 'spelling', naam: 'Postkantoor', x: 770, w: 140, kleur: '#a259ff', licht: '#ece0ff' },
    { id: 'wereld', naam: 'Museum', x: 965, w: 150, kleur: '#f9a825', licht: '#fff0c7' },
    { id: 'engels', naam: 'Vuurtoren', x: 1135, w: 70, kleur: '#00b894', licht: '#d4f5ec' }
  ];
  const DECO = [
    { id: 'boom', naam: 'Bomen', prijs: 15, x: 40 }, { id: 'bloemen', naam: 'Bloemen', prijs: 15, x: 745 },
    { id: 'lantaarn', naam: 'Lantaarns', prijs: 20, x: 425 }, { id: 'bankje', naam: 'Bankje', prijs: 20, x: 432 },
    { id: 'fontein', naam: 'Fontein', prijs: 60, x: 545 }, { id: 'ijskar', naam: 'IJscokar', prijs: 40, x: 867 },
    { id: 'vijver', naam: 'Vijver met eend', prijs: 50, x: 1050 }, { id: 'ballonnen', naam: 'Ballonnen', prijs: 30, x: 220 },
    { id: 'speeltuin', naam: 'Speeltuin', prijs: 70, x: 330 }, { id: 'molen', naam: 'Molen', prijs: 80, x: 0 },
    { id: 'standbeeld', naam: 'Standbeeld van Olli', prijs: 120, x: 655 }, { id: 'regenboog', naam: 'Regenboog', prijs: 150, x: 0 }
  ];
  const st = p => { p.stad = p.stad || { lv: {}, deco: [] }; return p.stad; };
  const goed = (p, sid) => {
    let n = 0;
    Object.entries(p.stats || {}).forEach(([tid, s]) => { const t = TOPIC[tid]; if (t && t.s === sid) n += s.r || 0; });
    if (sid === 'wereld') n += p.topoGoed || 0;
    return n;
  };
  const lvl = (p, id) => {
    const s = st(p);
    if (id === 'stadhuis') { const som = B.filter(b => b.id !== 'stadhuis').reduce((a, b) => a + (s.lv[b.id] || 0), 0); return Math.max(1, Math.min(MAX, Math.ceil(som / 4))); }
    return s.lv[id] || 0;
  };
  const kan = (p, id) => { const l = lvl(p, id); return id !== 'stadhuis' && l < MAX && goed(p, id) >= REQ[l + 1]; };
  const kanNu = (p, id) => kan(p, id) && p.coins >= COST[lvl(p, id) + 1];
  const inwoners = p => B.reduce((a, b) => a + lvl(p, b.id), 0) * 6 + st(p).deco.length * 2 + 3;
  const nacht = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
  const embed = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);

  /* ---------- gebouwen tekenen ---------- */
  const win = (x, y, w, h, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${on ? '#ffe28a' : '#bfe3ff'}" stroke="${O}" stroke-width="2.4"/>${on ? '' : `<path d="M${x + 3} ${y + h - 4} L${x + w - 4} ${y + 3}" stroke="#fff" stroke-width="2" opacity=".7"/>`}`;
  const face = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-9" cy="0" rx="3" ry="3.6" fill="${O}"/><ellipse cx="9" cy="0" rx="3" ry="3.6" fill="${O}"/><circle cx="-8" cy="-1.4" r="1.1" fill="#fff"/><circle cx="10" cy="-1.4" r="1.1" fill="#fff"/><path d="M-6 6 Q0 11 6 6" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-14" cy="6" rx="3.4" ry="2.2" fill="#ff8fa3" opacity=".7"/><ellipse cx="14" cy="6" rx="3.4" ry="2.2" fill="#ff8fa3" opacity=".7"/></g>`;
  const flag = (x, y, c) => `<path d="M${x} ${y} V${y - 34}" stroke="${O}" stroke-width="3"/><path d="M${x} ${y - 34} L${x + 24} ${y - 28} L${x} ${y - 21}Z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round" class="st-flag"/>`;
  const ster = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`; }).join('')}Z" fill="#ffd23f" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
  function bouwplaats(b, G) {
    const x = b.x, w = Math.max(110, b.w);
    return `<g class="st-plot">
      <path d="M${x + w / 2 - 20} ${G} V${G - 150} M${x + w / 2 - 20} ${G - 150} H${x - w / 2 - 10} M${x + w / 2 - 20} ${G - 150} L${x + w / 2 - 2} ${G - 150}" stroke="#ffb020" stroke-width="7" stroke-linecap="round"/>
      <path d="M${x + w / 2 - 20} ${G - 130} L${x + w / 2 - 40} ${G - 150} M${x + w / 2 - 20} ${G - 100} L${x + w / 2 - 34} ${G - 120}" stroke="${O}" stroke-width="2.2"/>
      <path d="M${x - w / 2 + 6} ${G - 150} V${G - 110}" stroke="${O}" stroke-width="2"/><rect x="${x - w / 2 - 4}" y="${G - 112}" width="20" height="14" rx="2" fill="#a0785a" stroke="${O}" stroke-width="2.2" class="st-hook"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${x - w / 2 + i * w / 7}" y="${G - 40}" width="${w / 7 - 4}" height="40" rx="3" fill="${i % 2 ? '#ffd23f' : '#fff'}" stroke="${O}" stroke-width="2.2"/>`).join('')}
      <path d="M${x - w / 2} ${G - 28} H${x + w / 2}" stroke="${O}" stroke-width="2.2"/>
      <rect x="${x - 46}" y="${G - 86}" width="92" height="38" rx="6" fill="#fff" stroke="${O}" stroke-width="2.4"/><text x="${x}" y="${G - 62}" class="st-t">Bouwplaats</text>
      <path d="M${x} ${G - 48} V${G - 40}" stroke="${O}" stroke-width="3"/></g>`;
  }
  function gebouw(b, l, G, night) {
    if (l <= 0) return bouwplaats(b, G);
    const x = b.x, w = b.w, H = 60 + l * 34, top = G - H, c = b.kleur, li = b.licht;
    let s = '', roofTop = top;
    if (b.id === 'engels') {
      /* vuurtoren: taps toelopend met strepen */
      const tw = 46, bw = 70, th = 90 + l * 36, t = G - th;
      s += `<path d="M${x - bw / 2} ${G} L${x - tw / 2} ${t} H${x + tw / 2} L${x + bw / 2} ${G}Z" fill="#fff" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
      for (let k = 0; k < l + 1; k++) { const y1 = t + 18 + k * (th - 18) / (l + 1), y2 = y1 + (th - 18) / (l + 1) / 2, f = y => (y - t) / th, a = bw / 2 - (bw - tw) / 2 * (1 - f(y1)), bb = bw / 2 - (bw - tw) / 2 * (1 - f(y2)); s += `<path d="M${x - a} ${y1} H${x + a} L${x + bb} ${y2} H${x - bb}Z" fill="${c}" stroke="${O}" stroke-width="2"/>`; }
      s += `<rect x="${x - tw / 2 - 6}" y="${t - 6}" width="${tw + 12}" height="10" rx="3" fill="${O}"/><rect x="${x - 15}" y="${t - 34}" width="30" height="28" rx="4" fill="${l >= 2 || night ? '#ffe28a' : '#bfe3ff'}" stroke="${O}" stroke-width="2.4"/><path d="M${x - 20} ${t - 34} Q${x} ${t - 56} ${x + 20} ${t - 34}Z" fill="${c}" stroke="${O}" stroke-width="2.4"/>`;
      if (l >= 3 || night) s += `<path d="M${x + 15} ${t - 24} L${x + 120} ${t - 50} L${x + 120} ${t + 4}Z" fill="#fff6b0" opacity=".55" class="st-beam"/>`;
      s += face(x, G - 30, .9) + `<path d="M${x - 10} ${G} V${G - 14} Q${x} ${G - 22} ${x + 10} ${G - 14} V${G}" fill="${O}" opacity=".85"/>`;
      roofTop = t - 56;
    } else {
      s += `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${H}" rx="6" fill="${li}" stroke="${O}" stroke-width="2.6"/>`;
      if (b.id === 'wereld') s += Array.from({ length: 4 }, (_, i) => `<rect x="${x - w / 2 + 12 + i * (w - 34) / 3}" y="${top + 10}" width="10" height="${H - 12}" fill="#fff" stroke="${O}" stroke-width="2"/>`).join('');
      /* ramen: per verdieping een rij */
      const cols = Math.max(2, Math.floor(w / 42));
      for (let r = 0; r < l; r++) for (let k = 0; k < cols; k++) {
        const wx = x - w / 2 + (k + .5) * w / cols - 9, wy = top + 14 + r * 34;
        if (wy > G - 60) continue;
        s += win(wx, wy, 18, 20, night || (r + k + l) % 3 === 0);
      }
      s += `<path d="M${x - 16} ${G} V${G - 30} Q${x} ${G - 44} ${x + 16} ${G - 30} V${G}" fill="${c}" stroke="${O}" stroke-width="2.4"/><circle cx="${x + 8}" cy="${G - 16}" r="2.2" fill="${O}"/>`;
      s += face(x, G - 54, 1);
      /* dak per soort gebouw */
      if (b.id === 'rekenen') {
        s += `<path d="M${x - w / 2 - 8} ${top + 2} L${x} ${top - 40} L${x + w / 2 + 8} ${top + 2}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
        const th = 20 + l * 10; s += `<rect x="${x - 22}" y="${top - 40 - th}" width="44" height="${th + 14}" fill="${li}" stroke="${O}" stroke-width="2.6"/><circle cx="${x}" cy="${top - 40 - th + 20}" r="16" fill="#fff" stroke="${O}" stroke-width="2.6"/><path d="M${x} ${top - 40 - th + 20} V${top - 40 - th + 9} M${x} ${top - 40 - th + 20} L${x + 8} ${top - 40 - th + 24}" stroke="${O}" stroke-width="2.6" stroke-linecap="round" class="st-clock"/><path d="M${x - 28} ${top - 40 - th + 2} L${x} ${top - 40 - th - 26} L${x + 28} ${top - 40 - th + 2}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
        roofTop = top - 40 - th - 26;
      } else if (b.id === 'taal') {
        s += `<path d="M${x - w / 2 + 6} ${top + 2} Q${x} ${top - 70} ${x + w / 2 - 6} ${top + 2}Z" fill="${c}" stroke="${O}" stroke-width="2.6"/><path d="M${x - 24} ${top - 22} Q${x - 12} ${top - 30} ${x} ${top - 22} Q${x + 12} ${top - 30} ${x + 24} ${top - 22} V${top - 6} Q${x + 12} ${top - 14} ${x} ${top - 6} Q${x - 12} ${top - 14} ${x - 24} ${top - 6}Z" fill="#fff" stroke="${O}" stroke-width="2.2"/><path d="M${x} ${top - 22} V${top - 6}" stroke="${O}" stroke-width="2"/>`;
        roofTop = top - 36;
      } else if (b.id === 'spelling') {
        s += `<rect x="${x - w / 2 - 6}" y="${top - 12}" width="${w + 12}" height="16" rx="4" fill="${c}" stroke="${O}" stroke-width="2.6"/><rect x="${x - 26}" y="${top - 46}" width="52" height="34" rx="4" fill="#fff" stroke="${O}" stroke-width="2.6"/><path d="M${x - 26} ${top - 44} L${x} ${top - 26} L${x + 26} ${top - 44}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${x + 20}" cy="${top - 18}" r="5" fill="#ff5a5f" stroke="${O}" stroke-width="2"/>`;
        roofTop = top - 46;
      } else if (b.id === 'wereld') {
        s += `<path d="M${x - w / 2 - 8} ${top + 2} L${x} ${top - 38} L${x + w / 2 + 8} ${top + 2}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
        if (l >= 2) s += `<circle cx="${x}" cy="${top - 56}" r="18" fill="#4cc9ff" stroke="${O}" stroke-width="2.6"/><path d="M${x - 10} ${top - 64} Q${x - 2} ${top - 60} ${x - 6} ${top - 52} Q${x + 4} ${top - 50} ${x + 8} ${top - 60}" fill="#7bed6f" stroke="${O}" stroke-width="2"/><path d="M${x} ${top - 38} V${top - 37}" stroke="${O}" stroke-width="3"/>`;
        roofTop = top - 76;
      } else if (b.id === 'stadhuis') {
        s += `<path d="M${x - w / 2 - 8} ${top + 2} L${x} ${top - 44} L${x + w / 2 + 8} ${top + 2}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><rect x="${x - 26}" y="${top - 84}" width="52" height="50" fill="${li}" stroke="${O}" stroke-width="2.6"/><circle cx="${x}" cy="${top - 62}" r="14" fill="#fff" stroke="${O}" stroke-width="2.6"/><path d="M${x} ${top - 62} V${top - 72} M${x} ${top - 62} L${x + 7} ${top - 58}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M${x - 32} ${top - 82} L${x} ${top - 110} L${x + 32} ${top - 82}Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
        roofTop = top - 110;
      }
    }
    if (l >= 3) s += flag(x + (b.id === 'engels' ? 0 : 0), roofTop, b.id === 'stadhuis' ? '#ff5a5f' : c);
    if (l >= MAX) s += ster(x, roofTop - (l >= 3 ? 52 : 14), 13) + `<g class="st-glim">${ster(x - b.w / 2 - 4, roofTop + 30, 6)}${ster(x + b.w / 2 + 6, roofTop + 50, 5)}</g>`;
    if (l >= 4 && b.id !== 'engels') s += `<path d="M${x - w / 2} ${top + 6} Q${x - w / 4} ${top + 18} ${x} ${top + 6} Q${x + w / 4} ${top + 18} ${x + w / 2} ${top + 6}" fill="none" stroke="${O}" stroke-width="1.6"/>${[-.375, -.125, .125, .375].map((f, k) => `<circle cx="${x + f * w}" cy="${top + 13}" r="3.6" fill="${['#ff5a5f', '#ffd23f', '#4cc9ff', '#7bed6f'][k]}" stroke="${O}" stroke-width="1.4"/>`).join('')}`;
    return `<g class="st-b">${s}</g>`;
  }
  /* ---------- versiering ---------- */
  function deco(id, G, night, yb) {
    const d = DECO.find(x => x.id === id), x = d.x, y = yb ?? G + 176;
    const tree = (tx, ty, s = 1) => `<g transform="translate(${tx} ${ty}) scale(${s})"><rect x="-5" y="-24" width="10" height="26" rx="3" fill="#a0785a" stroke="${O}" stroke-width="2.4"/><circle cx="0" cy="-40" r="22" fill="#5fd068" stroke="${O}" stroke-width="2.6"/><circle cx="-8" cy="-48" r="6" fill="#fff" opacity=".45"/></g>`;
    switch (id) {
      case 'boom': return tree(x, y) + tree(x + 1110, y - 4, .9) + tree(x + 895, y + 6, .8) + tree(x + 720, G + 6, .7);
      case 'bloemen': return [0, 18, 36, 54].map((dx, k) => `<g transform="translate(${x + dx} ${y})"><path d="M0 0 V-16" stroke="#3aa655" stroke-width="3"/><circle cx="0" cy="-20" r="7" fill="${['#ff6bb5', '#ffd23f', '#ff5a5f', '#a259ff'][k]}" stroke="${O}" stroke-width="2"/><circle cx="0" cy="-20" r="2.6" fill="#fff"/></g>`).join('');
      case 'lantaarn': return [0, 230, 480].map(dx => `<g transform="translate(${x + dx} ${G + 14})"><path d="M0 0 V-70" stroke="${O}" stroke-width="4"/><rect x="-9" y="-88" width="18" height="20" rx="4" fill="${night ? '#ffe28a' : '#fff6cf'}" stroke="${O}" stroke-width="2.4"/>${night ? '<circle cx="0" cy="-78" r="26" fill="#fff3a6" opacity=".35"/>' : ''}</g>`).join('');
      case 'bankje': return `<g transform="translate(${x} ${y})"><rect x="-30" y="-22" width="60" height="9" rx="3" fill="#ff9f43" stroke="${O}" stroke-width="2.4"/><rect x="-30" y="-36" width="60" height="9" rx="3" fill="#ff9f43" stroke="${O}" stroke-width="2.4"/><path d="M-24 -13 V0 M24 -13 V0" stroke="${O}" stroke-width="3.4"/></g>`;
      case 'fontein': return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-6" rx="46" ry="12" fill="#7cc4f0" stroke="${O}" stroke-width="2.6"/><rect x="-6" y="-40" width="12" height="32" fill="#e8e4f7" stroke="${O}" stroke-width="2.4"/><path class="st-water" d="M0 -40 Q-22 -70 -34 -10 M0 -40 Q22 -70 34 -10 M0 -40 V-62" fill="none" stroke="#4cc9ff" stroke-width="3.4" stroke-linecap="round"/></g>`;
      case 'ijskar': return `<g transform="translate(${x} ${y})"><rect x="-30" y="-36" width="60" height="30" rx="6" fill="#fff" stroke="${O}" stroke-width="2.6"/><path d="M-30 -24 H30" stroke="#ff8fc7" stroke-width="6"/><circle cx="-18" cy="-4" r="7" fill="${O}"/><circle cx="18" cy="-4" r="7" fill="${O}"/><path d="M0 -36 V-70" stroke="${O}" stroke-width="3"/><path d="M-34 -66 Q0 -92 34 -66Z" fill="#ff6bb5" stroke="${O}" stroke-width="2.4"/><path d="M-12 -66 Q0 -92 12 -66" fill="#fff" stroke="${O}" stroke-width="1.6"/></g>`;
      case 'vijver': return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-8" rx="58" ry="14" fill="#4cc9ff" stroke="${O}" stroke-width="2.6"/><g class="st-eend"><ellipse cx="-6" cy="-14" rx="12" ry="7" fill="#ffd23f" stroke="${O}" stroke-width="2"/><circle cx="4" cy="-22" r="6" fill="#ffd23f" stroke="${O}" stroke-width="2"/><path d="M9 -22 L15 -20 L9 -18Z" fill="#ff9f43"/><circle cx="5" cy="-23" r="1.2" fill="${O}"/></g></g>`;
      case 'ballonnen': return `<g transform="translate(${x} ${y})" class="st-ball">${[[-14, -84, '#ff5a5f'], [0, -98, '#4cc9ff'], [14, -84, '#ffd23f'], [-4, -74, '#7bed6f']].map(([bx, by, f]) => `<path d="M0 0 Q${bx / 2} ${by / 2} ${bx} ${by + 12}" fill="none" stroke="${O}" stroke-width="1.4"/><ellipse cx="${bx}" cy="${by}" rx="11" ry="13" fill="${f}" stroke="${O}" stroke-width="2.2"/>`).join('')}</g>`;
      case 'speeltuin': return `<g transform="translate(${x} ${y})"><path d="M-40 0 L-28 -60 L-16 0 M-28 -60 H22 M10 0 L22 -60 L34 0" fill="none" stroke="#ff5a5f" stroke-width="4" stroke-linejoin="round"/><g class="st-swing"><path d="M-4 -60 V-22 M8 -60 V-22" stroke="${O}" stroke-width="2"/><rect x="-8" y="-24" width="20" height="6" rx="2" fill="#ffd23f" stroke="${O}" stroke-width="2"/></g></g>`;
      case 'molen': return `<g transform="translate(36 ${G - 2})"><path d="M-18 0 L-12 -90 H12 L18 0Z" fill="#c98b5e" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-16 -88 Q0 -112 16 -88Z" fill="#8a5a32" stroke="${O}" stroke-width="2.6"/><rect x="-6" y="-24" width="12" height="24" rx="5" fill="${O}"/><g transform="translate(0 -92)"><g class="st-wieken">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><rect x="-4" y="-62" width="8" height="58" fill="#fff" stroke="${O}" stroke-width="2"/><path d="M4 -60 H16 V-14 H4" fill="#f3f1ff" stroke="${O}" stroke-width="1.6"/></g>`).join('')}<circle r="6" fill="${O}"/></g></g></g>`;
      case 'standbeeld': return `<g transform="translate(${x} ${y})"><rect x="-22" y="-20" width="44" height="20" rx="3" fill="#cfc8e8" stroke="${O}" stroke-width="2.4"/>${embed(Art.owl('happy', 60), -27, -76, 54, 58)}</g>`;
      case 'regenboog': return `<g opacity=".85">${['#ff5a5f', '#ff9f43', '#ffd23f', '#7bed6f', '#4cc9ff', '#a259ff'].map((f, k) => `<path d="M${380 + k * 10} ${G - 40} A${270 - k * 10} ${230 - k * 10} 0 0 1 ${920 - k * 10} ${G - 40}" fill="none" stroke="${f}" stroke-width="10"/>`).join('')}</g>`;
    }
    return '';
  }
  function scene(p, opts = {}) {
    const s = st(p), night = nacht(), G = 400, W = 1280, Hh = 610;
    const walkers = Math.min(12, Math.floor(inwoners(p) / 6));
    const cols = ['#ff6b6b', '#4c9aff', '#2ecc71', '#ffb020', '#a259ff', '#ff8fc7', '#00b894'];
    const has = id => s.deco.includes(id);
    return `<svg class="st-svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="stLucht" x1="0" x2="0" y1="0" y2="1">${night ? '<stop offset="0" stop-color="#1b1747"/><stop offset="1" stop-color="#4a3f8f"/>' : '<stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#d6f1ff"/>'}</linearGradient></defs>
      <rect width="${W}" height="${Hh}" fill="url(#stLucht)"/>
      ${night ? Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 197) % W}" cy="${(i * 53) % 220 + 10}" r="${i % 3 ? 1.6 : 2.6}" fill="#fff" opacity=".8" class="st-twinkle" style="animation-delay:${(i % 7) * .4}s"/>`).join('') + `<circle cx="1120" cy="80" r="34" fill="#fff6cf" stroke="${O}" stroke-width="2.4"/><circle cx="1134" cy="70" r="30" fill="#2a2468"/>`
        : `<circle cx="1110" cy="86" r="40" fill="#ffd23f" stroke="${O}" stroke-width="2.6"/><g class="st-cloud"><ellipse cx="220" cy="90" rx="60" ry="22" fill="#fff"/><ellipse cx="250" cy="74" rx="34" ry="22" fill="#fff"/></g><g class="st-cloud s2"><ellipse cx="700" cy="60" rx="50" ry="18" fill="#fff"/><ellipse cx="724" cy="48" rx="26" ry="16" fill="#fff"/></g>`}
      ${has('regenboog') ? deco('regenboog', G, night) : ''}
      <path d="M0 ${G - 40} Q200 ${G - 110} 420 ${G - 50} T860 ${G - 60} T1280 ${G - 70} V${G} H0Z" fill="${night ? '#3c5a52' : '#9be29b'}"/>
      <path d="M1170 ${G + 6} Q1220 ${G - 6} 1280 ${G} V${Hh} H1190Z" fill="${night ? '#24527a' : '#4cc9ff'}"/>
      ${has('molen') ? deco('molen', G, night) : ''}
      ${B.map(b => `<g class="st-bwrap ${opts.sel === b.id ? 'sel' : ''} ${opts.grow === b.id ? 'st-grow' : ''}" data-b="${b.id}" style="transform-origin:${b.x}px ${G}px">${gebouw(b, lvl(p, b.id), G, night)}<rect x="${b.x - b.w / 2 - 10}" y="${G - 300}" width="${b.w + 20}" height="300" fill="transparent"/></g>`).join('')}
      <rect x="0" y="${G}" width="1180" height="16" fill="#e8e1d1" stroke="${O}" stroke-width="2"/>
      <rect x="0" y="${G + 16}" width="1180" height="44" fill="${night ? '#55507a' : '#8e8aa8'}"/>
      <path d="M10 ${G + 38} H1170" stroke="#fff" stroke-width="4" stroke-dasharray="26 22" opacity=".8"/>
      <rect x="0" y="${G + 60}" width="1180" height="${Hh - G - 60}" fill="${night ? '#3e7a4e' : '#7bd87b'}"/>
      ${B.map(b => { const l = lvl(p, b.id); return `<g class="st-sign" data-b="${b.id}"><rect x="${b.x - 52}" y="${G + 64}" width="104" height="30" rx="8" fill="#fff" stroke="${O}" stroke-width="2.2"/><text x="${b.x}" y="${G + 80}" class="st-t sm">${b.naam}</text>${Array.from({ length: MAX }, (_, i) => `<circle cx="${b.x - 24 + i * 12}" cy="${G + 101}" r="4" fill="${i < l ? '#ffd23f' : '#fff'}" stroke="${O}" stroke-width="1.6"/>`).join('')}${kan(p, b.id) ? `<g class="st-can" transform="translate(${b.x + 50} ${G + 62})"><circle r="12" fill="#2ecc71" stroke="${O}" stroke-width="2.2"/><path d="M-5 0 H5 M0 -5 V5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>` : ''}</g>`; }).join('')}
      <g transform="translate(1225 ${G + 30})" class="st-boot"><path d="M-30 0 H30 L20 16 H-20Z" fill="#ff5a5f" stroke="${O}" stroke-width="2.4"/><path d="M0 0 V-40" stroke="${O}" stroke-width="3"/><path d="M2 -38 L24 -8 H2Z" fill="#fff" stroke="${O}" stroke-width="2.2"/></g>
      ${Array.from({ length: walkers }, (_, i) => `<g class="st-walk ${i % 2 ? 'back' : ''}" style="animation-duration:${22 + (i * 7) % 17}s;animation-delay:-${(i * 5.3) % 20}s"><g transform="translate(0 ${G + 30 + (i % 3) * 8})"><g class="st-hop" style="animation-delay:-${i * .13}s"><ellipse cx="0" cy="-12" rx="12" ry="13" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="2.2"/><circle cx="-4" cy="-14" r="1.8" fill="${O}"/><circle cx="4" cy="-14" r="1.8" fill="${O}"/><path d="M-3 -8 Q0 -5 3 -8" fill="none" stroke="${O}" stroke-width="1.6"/></g></g></g>`).join('')}
      ${s.deco.filter(id => id !== 'molen' && id !== 'regenboog').map(id => deco(id, G, night)).join('')}
      ${embed(Art.kid(p.look, 80), 592, G - 72, 56, 80)}
    </svg>`;
  }

  /* ---------- pagina ---------- */
  function view(m, sel, grow) {
    const p = Store.profile, s = st(p);
    if (!s.gezien) { s.gezien = true; Store.save(); }
    sel = sel || B.find(b => kanNu(p, b.id))?.id || B.find(b => kan(p, b.id))?.id || B.find(b => b.id !== 'stadhuis' && lvl(p, b.id) < MAX)?.id || 'stadhuis';
    const b = B.find(x => x.id === sel), l = lvl(p, b.id), sub = SUBJECTS.find(x => x.id === b.id);
    const bouwd = B.filter(x => lvl(p, x.id) > 0).length;
    let info;
    if (b.id === 'stadhuis') info = `<p>Het stadhuis groeit vanzelf als je de andere gebouwen bouwt. Hier woon jij als burgemeester van je stad!</p>`;
    else if (l >= MAX) info = `<p class="st-done">${Ico.mini('ster')} Helemaal af! Dit is het mooiste ${b.naam.toLowerCase()} van Slimzy-land.</p>`;
    else {
      const need = REQ[l + 1], g = Math.min(need, goed(p, b.id)), cost = COST[l + 1];
      info = `<div class="st-need"><span>${l ? 'Volgende stap' : 'Eerst bouwen'}: <b>niveau ${l + 1}</b></span>
        <div class="st-bar"><i style="width:${g / need * 100}%;background:${b.kleur}"></i></div>
        <small>${g >= need ? `${Ico.mini('ster')} Genoeg goede antwoorden bij ${sub.name}!` : `${g} van de ${need} goede antwoorden bij ${sub.name}. Nog ${need - g} te gaan!`}</small></div>
        <div class="row">${g >= need ? `<button class="btn play big" id="stbuild" ${p.coins >= cost ? '' : 'disabled'}>Bouwen voor <i class="st-coin">${Art.icons.munt}</i>${cost}</button>` : ''}<a class="btn ${g >= need ? '' : 'play'}" href="#/subject/${b.id}">Oefen ${sub.name}</a></div>
        ${g >= need && p.coins < cost ? `<small class="muted">Je hebt nog ${cost - p.coins} munten nodig. Speel een spelletje of doe de dagopdracht!</small>` : ''}`;
    }
    m.innerHTML = `<div class="st">
      <div class="st-head"><div><h1>De stad van ${esc(p.name)}</h1><p>${inwoners(p)} inwoners · ${bouwd} van de ${B.length} gebouwen</p></div><span class="pill big"><i>${Art.icons.munt}</i><b>${p.coins}</b></span></div>
      <div class="st-view" id="stview">${scene(p, { sel, grow })}</div>
      <div class="panel st-info" style="--c:${b.kleur}"><div class="st-info-h"><span class="st-mini">${miniB(b, Math.max(1, l))}</span><div><h2>${b.naam}</h2><p class="muted">${b.id === 'stadhuis' ? 'Het hart van je stad' : `Hoort bij ${sub.name}`} · niveau ${l} van ${MAX}</p></div></div>${info}</div>
      <div class="panel st-shop"><h2>Versiering</h2><p class="muted">Maak je stad mooier met je munten.</p><div class="st-items">${DECO.map(d => { const own = s.deco.includes(d.id); return `<button class="st-item ${own ? 'own' : ''} ${!own && p.coins < d.prijs ? 'poor' : ''}" data-d="${d.id}" ${own ? 'disabled' : ''}><span class="st-dimg">${miniD(d.id)}</span><b>${d.naam}</b><small>${own ? 'In je stad' : `<i class="st-coin">${Art.icons.munt}</i>${d.prijs}`}</small></button>`; }).join('')}</div></div></div>`;
    $$('.st-bwrap, .st-sign', m).forEach(g => g.addEventListener('click', () => { Sound.click(); const y = Scroller.y, sx = $('#stview', m).scrollLeft; view(m, g.dataset.b); $('#stview', m).scrollLeft = sx; Scroller.to(y); }));
    const bb = $('#stbuild', m); if (bb) bb.onclick = () => {
      const cost = COST[l + 1]; if (p.coins < cost || !kan(p, b.id)) return;
      p.coins -= cost; s.lv[b.id] = l + 1; Store.save(); App.updateTop();
      Sound.win(); confetti.win(1600);
      const y = Scroller.y, sx = $('#stview', m).scrollLeft; view(m, b.id, b.id); $('#stview', m).scrollLeft = sx; Scroller.to(y);
      setTimeout(() => toast(`${Ico.mini('ster')} ${b.naam} is nu niveau ${l + 1}! Er komen nieuwe inwoners bij.`, 3500), 600);
      App.checkBadges && App.checkBadges();
    };
    $$('.st-item:not(.own)', m).forEach(it => it.onclick = () => {
      const d = DECO.find(x => x.id === it.dataset.d);
      if (p.coins < d.prijs) { Sound.bad(); toast(`Je hebt nog ${d.prijs - p.coins} munten nodig voor ${d.naam.toLowerCase()}.`); return; }
      p.coins -= d.prijs; s.deco.push(d.id); Store.save(); App.updateTop(); Sound.coin ? Sound.coin() : Sound.good();
      const y = Scroller.y; view(m, sel); Scroller.to(y);
      const v = $('#stview', m), r = v.scrollWidth / 1280; v.scrollTo({ left: Math.max(0, (d.x || 600) * r - v.clientWidth / 2), behavior: 'smooth' });
      toast(`${d.naam} staat nu in je stad!`);
    });
    /* op de telefoon: begin bij het gekozen gebouw */
    const v = $('#stview', m); if (v.scrollWidth > v.clientWidth + 4 && !v.dataset.sx) { const r = v.scrollWidth / 1280; v.scrollLeft = Math.max(0, b.x * r - v.clientWidth / 2); }
  }
  const miniB = (b, l) => `<svg viewBox="${b.x - 110} 120 220 300" width="64" height="88">${gebouw(b, l, 400, false)}</svg>`;
  const miniD = id => { const d = DECO.find(x => x.id === id), rb = id === 'regenboog', ml = id === 'molen', x = ml ? 36 : rb ? 650 : d.x, w = rb ? 620 : 170; return `<svg viewBox="${x - w / 2} ${rb ? 140 : ml ? 225 : 300} ${w} ${rb ? 280 : 200}" width="100%" height="60">${deco(id, 400, false, 492)}</svg>`; };

  /* een kaartje en knop op de startpagina */
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments), p = Store.profile; if (!p) return r;
    const s = st(p), klaar = B.filter(b => kanNu(p, b.id)), bijna = B.filter(b => kan(p, b.id));
    const sub = klaar.length ? `Je kunt de ${klaar[0].naam} bouwen!` : bijna.length ? `Spaar munten voor de ${bijna[0].naam}` : `${inwoners(p)} inwoners · leer verder om te bouwen`;
    const card = `<a class="quest stq" href="#/stad"><span class="q-ic">${Ico.stad}</span><span class="q-txt"><b>Mijn stad${!s.gezien ? '<em class="nw-badge">Nieuw</em>' : klaar.length ? '<em class="nw-badge">Bouw!</em>' : ''}</b><small>${sub}</small></span><span class="go">Bekijk</span></a>`;
    const at = $('.quest.avq', m) || $('#daily', m); if (at) at.insertAdjacentHTML('afterend', card);
    const isl = $('.island-btns', m); if (isl) isl.insertAdjacentHTML('afterbegin', `<a href="#/stad" class="isl-btn" style="--c:#ff6bb5"><i>${Ico.stad}</i><b>Mijn stad</b><small>${B.filter(b => lvl(p, b.id) > 0).length}/${B.length}</small></a>`);
    return r;
  };
  App.vStad = function (m) { if (!Store.profile) return this.go('#/profiles'); view(m); };
  return { st, lvl, goed, kan, B, DECO, REQ, COST };
})();

/* Schooly – spelwerelden: getekende decors, figuren en effecten zodat de spellen als echte games voelen.
   World.scene(soort) geeft een decor (lucht, zon, wolken, heuvels, bomen) dat achter een spel ligt.
   Lagen met de klasse "mv" kunnen schuiven (racen, rennen): World.speed(el, x). */
const World = (() => {
  const O = '#2d2550', SW = 2.6;
  const R = (a, b) => a + Math.random() * (b - a);
  /* vaste "willekeur" zodat een decor er elke keer hetzelfde uitziet */
  const seeded = s => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };

  const cloud = (w, x, y, d, dl) => `<div class="wd-cloud" style="--w:${w}px;top:${y}%;--d:${d}s;animation-delay:-${dl}s;left:${x}%"><svg viewBox="0 0 120 60" width="${w}"><path d="M18 52 C 4 52 2 34 16 32 C 14 16 36 10 46 22 C 52 6 80 6 84 24 C 98 16 116 26 108 40 C 118 46 112 54 100 52Z" fill="#fff" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M28 43 C 44 47 64 47 84 43" stroke="#dbe8ff" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div>`;

  function hill(tw, h, top, amp, seed, n, fill, shade) {
    const r = seeded(seed), ys = Array.from({ length: n }, () => top + r() * amp); ys.push(ys[0]);
    const dx = tw / n; let c = `M0 ${ys[0]}`;
    for (let i = 0; i < n; i++) { const x0 = i * dx, x1 = x0 + dx; c += ` C${x0 + dx / 2} ${ys[i]} ${x1 - dx / 2} ${ys[i + 1]} ${x1} ${ys[i + 1]}`; }
    const body = `<path d="${c} L${tw} ${h + 6} L0 ${h + 6}Z" fill="${fill}"/>` + (shade ? `<path d="${c} L${tw} ${h + 6} L0 ${h + 6}Z" fill="${shade}" transform="translate(0 14)" opacity=".5"/>` : '');
    return { svg: body + `<path d="${c}" fill="none" stroke="${O}" stroke-width="${SW}"/>`, ys, dx };
  }
  const tree = (x, y, s, kind, c1 = '#3fbf5a', c2 = '#2fa84a') => kind === 'den'
    ? `<g transform="translate(${x} ${y}) scale(${s})" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"><rect x="-4" y="-14" width="8" height="16" fill="#9a6235"/><path d="M0 -70 L22 -32 H12 L26 -12 H-26 L-12 -32 H-22Z" fill="${c2}"/><path d="M-6 -52 L-2 -58" stroke="#fff" stroke-width="3" opacity=".5"/></g>`
    : `<g transform="translate(${x} ${y}) scale(${s})" stroke="${O}" stroke-width="${SW / s}"><rect x="-5" y="-26" width="10" height="28" rx="3" fill="#9a6235"/><circle cx="0" cy="-44" r="24" fill="${c1}"/><circle cx="-14" cy="-30" r="14" fill="${c1}"/><circle cx="15" cy="-31" r="13" fill="${c1}"/><circle cx="-8" cy="-52" r="6" fill="#fff" stroke="none" opacity=".35"/><circle cx="6" cy="-36" r="3" fill="#ff5a5f" stroke-width="1"/><circle cx="-12" cy="-40" r="3" fill="#ff5a5f" stroke-width="1"/></g>`;
  const house = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${O}" stroke-width="${SW / s}" stroke-linejoin="round"><rect x="-18" y="-26" width="36" height="28" fill="${c}"/><path d="M-24 -24 L0 -46 L24 -24Z" fill="#ff6b6b"/><rect x="-6" y="-14" width="12" height="16" fill="#9a6235"/><rect x="8" y="-20" width="7" height="7" fill="#bfe9ff"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0 V-8" stroke="#2f9a45" stroke-width="2"/><circle cy="-10" r="4" fill="${c}" stroke="${O}" stroke-width="1.5"/><circle cy="-10" r="1.6" fill="#ffd32a"/></g>`;

  /* één laag die naadloos herhaalt: tegel twee keer naast elkaar */
  function layer(cls, tw, h, bottom, inner, dur) {
    return `<div class="wd-layer ${cls}" style="--tw:${tw}px;height:${h}px;bottom:${typeof bottom === 'number' ? bottom + 'px' : bottom};--dur:${dur}s"><svg width="${tw * 2}" height="${h}" viewBox="0 0 ${tw * 2} ${h}" aria-hidden="true"><g>${inner}</g><g transform="translate(${tw} 0)">${inner}</g></svg></div>`;
  }
  function hillsLayer(cls, tw, h, bottom, top, amp, seed, n, fill, extra, dur, shade) {
    const hl = hill(tw, h, top, amp, seed, n, fill, shade);
    return layer(cls, tw, h, bottom, (extra ? extra(hl) : '') + hl.svg, dur);
  }

  const SKY = {
    park: 'linear-gradient(#5ec2ff, #bfe9ff 70%, #e8f8ff)',
    sky: 'linear-gradient(#3fa9ff, #9fdcff 60%, #dff5ff)',
    road: 'linear-gradient(#58bfff, #c4ecff 75%)',
    town: 'linear-gradient(#ffb47a, #ffd9a8 45%, #fff1d6)',
    garden: 'linear-gradient(#6fcaff, #d2f1ff)',
    show: 'radial-gradient(ellipse at 50% 0%, #7b4dff, #3a1d8f 60%, #24125e)',
    table: 'linear-gradient(#ffe7c2, #ffd9a0)'
  };

  function scene(kind = 'park', opt = {}) {
    let out = `<div class="wd wd-${kind}" aria-hidden="true" style="background:${SKY[kind] || SKY.park}">`;
    if (kind === 'show') {
      out += `<div class="wd-spot s1"></div><div class="wd-spot s2"></div><div class="wd-spot s3"></div>
        <div class="wd-curtain l"></div><div class="wd-curtain r"></div><div class="wd-valance"></div><div class="wd-floor"></div>`;
      return out + '</div>';
    }
    if (kind === 'table') {
      out += `<div class="wd-wall"></div><div class="wd-window"><i></i></div><div class="wd-wood"></div>`;
      return out + '</div>';
    }
    /* zon */
    if (kind !== 'town') out += `<div class="wd-sun"><svg viewBox="0 0 100 100"><g class="rays" stroke="#ffd32a" stroke-width="7" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<line x1="50" y1="6" x2="50" y2="18" transform="rotate(${i * 36} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="25" fill="#ffd32a" stroke="${O}" stroke-width="${SW}"/><circle cx="42" cy="48" r="2.6" fill="${O}"/><circle cx="58" cy="48" r="2.6" fill="${O}"/><path d="M42 57 Q50 64 58 57" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="37" cy="56" r="3.5" fill="#ff8f8f" opacity=".6"/><circle cx="63" cy="56" r="3.5" fill="#ff8f8f" opacity=".6"/></svg></div>`;
    else out += `<div class="wd-sun set"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="#ffe066" stroke="${O}" stroke-width="${SW}"/></svg></div>`;
    /* wolken */
    const nc = kind === 'sky' ? 6 : 3;
    for (let i = 0; i < nc; i++) out += cloud(Math.round(R(70, 130)), R(-10, 90), R(4, kind === 'sky' ? 60 : 30), Math.round(R(40, 80)), Math.round(R(0, 60)));

    const mv = opt.moving ? 'mv' : '';
    if (kind === 'town') {
      const r = seeded(7); let b = '';
      for (let x = 0; x < 900; x += 60) { const hh = 50 + r() * 70, w = 44 + r() * 14, c = ['#f7a072', '#f48c6a', '#e9a97a', '#f2b880'][Math.floor(r() * 4)];
        b += `<g stroke="${O}" stroke-width="${SW}"><rect x="${x}" y="${170 - hh}" width="${w}" height="${hh + 10}" fill="${c}"/>${Array.from({ length: Math.floor(hh / 26) }, (_, k) => `<rect x="${x + 9}" y="${180 - hh + k * 24}" width="9" height="11" fill="#fff3c4" stroke-width="1.6"/><rect x="${x + w - 18}" y="${180 - hh + k * 24}" width="9" height="11" fill="#fff3c4" stroke-width="1.6"/>`).join('')}</g>`; }
      out += layer(mv, 900, 170, 40, b, 80);
      out += hillsLayer(mv, 900, 80, 0, 20, 14, 3, 6, '#7ccf6a', null, 30);
      return out + '</div>';
    }
    /* verre heuvels */
    out += hillsLayer(mv + ' far', 900, 190, opt.ground ?? 40, 40, 70, 11, 5, '#a8e39a', hl => hl.ys.slice(0, -1).map((y, i) => i % 2 ? tree(i * hl.dx + 40, y + 8, .55, 'den', 0, '#5cbf6a') : '').join(''), 90);
    if (kind === 'sky') {
      out += hillsLayer(mv, 900, 110, 0, 30, 40, 5, 6, '#79d06b', hl => hl.ys.slice(0, -1).map((y, i) => house(i * hl.dx + 70, y + 10, .9, ['#ffe066', '#9fd7ff', '#ffb3d1', '#c9a7ff', '#fff', '#ffd8a8'][i])).join(''), 50);
      return out + '</div>';
    }
    /* dichtbij: heuvels met bomen en bloemen */
    out += hillsLayer(mv + ' near', 900, 130, opt.ground ?? 0, 30, 36, 23, 7, '#6cc75e', hl => {
      const r = seeded(31);
      return hl.ys.slice(0, -1).map((y, i) => tree(i * hl.dx + 20 + r() * 60, y + 22, .9 + r() * .4, r() < .3 ? 'den' : 'boom')).join('')
        + Array.from({ length: 14 }, (_, k) => flower(k * 64 + 20, 120 - r() * 30, ['#ff6b9a', '#fff', '#ffd32a', '#a98bff'][k % 4])).join('');
    }, 40);
    return out + '</div>';
  }
  /* snelheid van schuivende lagen (1 = normaal) */
  function speed(root, x) {
    $$('.wd-layer.mv, .r-road i', root).forEach(el => (el.getAnimations ? el.getAnimations() : []).forEach(a => { a.playbackRate = x; }));
  }

  /* ---------- HUD ---------- */
  const IC = {
    heart: `<svg viewBox="0 0 32 30"><path d="M16 28 C 6 21 2 15 2 9.5 C 2 5 5.5 2 9.5 2 C 12.5 2 14.8 3.8 16 6 C 17.2 3.8 19.5 2 22.5 2 C 26.5 2 30 5 30 9.5 C 30 15 26 21 16 28Z" fill="#ff4d6d" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 9 C 7 7 8.5 5.8 10.5 5.8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
    star: `<svg viewBox="0 0 32 32"><path d="M16 2 l4.2 8.6 9.4 1.2 -6.9 6.5 1.8 9.3 -8.5 -4.6 -8.5 4.6 1.8 -9.3 -6.9 -6.5 9.4 -1.2z" fill="#ffd32a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 12 l3 -1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    clock: `<svg viewBox="0 0 32 32"><circle cx="16" cy="17" r="12.5" fill="#fff" stroke="${O}" stroke-width="2.4"/><path d="M16 10 V17 L21 20" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="12" y="1" width="8" height="4" rx="2" fill="#ff6b6b" stroke="${O}" stroke-width="2"/></svg>`,
    turn: `<svg viewBox="0 0 32 32"><path d="M6 16 A10 10 0 1 1 9 23" stroke="${O}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M6 16 A10 10 0 1 1 9 23" stroke="#4c9aff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M2 14 L6 20 L11 14Z" fill="#4c9aff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></svg>`,
    check: `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#2ecc71" stroke="${O}" stroke-width="2.4"/><path d="M10 16 L14.5 20.5 L22 11" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    fire: `<svg viewBox="0 0 32 32"><path d="M16 2 C 18 9 26 12 26 20 C 26 26 21 30 16 30 C 11 30 6 26 6 20 C 6 15 9 12 11 9 C 12 13 14 14 15 14 C 14 9 15 5 16 2Z" fill="#ff7a29" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 16 C 18 20 21 22 21 25 C 21 28 19 29 16 29 C 13 29 11 28 11 25 C 11 22 14 20 16 16Z" fill="#ffd32a"/></svg>`,
    flag: `<svg viewBox="0 0 32 32"><path d="M7 30 V3" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M8 4 H27 V18 H8Z" fill="#fff" stroke="${O}" stroke-width="2.2"/><path d="M8 4 h5 v5 h-5z M18 4 h5 v5 h-5z M13 9 h5 v5 h-5z M23 9 h4 v5 h-4z M8 14 h5 v4 h-5z M18 14 h5 v4 h-5z" fill="${O}"/></svg>`
  };
  IC.coin = () => Art.icons.munt;
  const pill = (icon, id, val, cls = '') => `<span class="gpill ${cls}"><i>${typeof icon === 'function' ? icon() : icon}</i><b ${id ? `id="${id}"` : ''}>${val}</b></span>`;
  const hearts = (id, n = 3) => `<span class="ghearts" id="${id}">${Array.from({ length: n }, () => `<i>${IC.heart}</i>`).join('')}</span>`;
  function setHearts(el, left) { if (!el) return; [...el.children].forEach((h, k) => { const was = h.classList.contains('lost'), now = k >= left; h.classList.toggle('lost', now); if (now && !was) { h.classList.add('break'); setTimeout(() => h.classList.remove('break'), 600); } }); }
  function bump(el) { if (!el) return; const p = el.closest('.gpill') || el; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }

  /* ---------- effecten ---------- */
  const FXC = ['#ffd32a', '#ff6b9a', '#4cc9ff', '#7bed6f', '#a98bff', '#ff9f43'];
  function burst(host, x, y, { n = 14, colors = FXC, stars = true, dist = 90 } = {}) {
    if (!host) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + R(-.3, .3), d = R(dist * .5, dist), s = stars && i % 3 === 0;
      const el = document.createElement('i');
      el.className = 'fxp' + (s ? ' st' : '');
      el.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${pick(colors)};--r:${R(-200, 200)}deg;--s:${R(.7, 1.3)}`;
      if (s) el.innerHTML = IC.star;
      host.appendChild(el); setTimeout(() => el.remove(), 900);
    }
  }
  function float(host, x, y, text, cls = 'good') {
    if (!host) return;
    const el = document.createElement('b'); el.className = 'fxt ' + cls; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px'; host.appendChild(el); setTimeout(() => el.remove(), 1000);
  }
  /* positie van een element binnen een ander element (voor effecten) */
  function at(host, el) { const a = host.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; }
  function shake(el) { if (!el) return; el.classList.remove('wshake'); void el.offsetWidth; el.classList.add('wshake'); }

  /* ---------- Olli in de hoek, met tekstballon ---------- */
  const owl = (mood = 'happy', size = 78, cls = '') => `<div class="w-owl ${cls}"><div class="w-bub"></div><div class="w-owl-b">${Art.owl(mood, size)}</div></div>`;
  const SAY = { good: ['Top!', 'Super!', 'Goed zo!', 'Yes!', 'Knap!', 'Wauw!'], bad: ['Oeps!', 'Bijna!', 'Nog eens!', 'Jammer!'] };
  function say(host, kind, text) {
    const w = host && host.querySelector('.w-owl'); if (!w) return;
    const size = +(w.querySelector('svg').getAttribute('width')) || 78;
    w.querySelector('.w-owl-b').innerHTML = Art.owl(kind === 'good' ? 'cheer' : kind === 'bad' ? 'sad' : kind === 'think' ? 'think' : 'happy', size);
    const b = w.querySelector('.w-bub'); b.textContent = text || pick(SAY[kind] || SAY.good);
    w.classList.remove('talk', 'hop'); void w.offsetWidth; w.classList.add('talk'); if (kind === 'good') w.classList.add('hop');
    clearTimeout(w._t); w._t = setTimeout(() => { w.classList.remove('talk', 'hop'); w.querySelector('.w-owl-b').innerHTML = Art.owl('happy', size); }, 1400);
  }

  /* svg binnen svg plaatsen (figuur in een auto, mandje, ...) */
  const nest = (svg, x, y, w) => svg.replace(/^<svg/, `<svg x="${x}" y="${y}"`).replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${w * 1.2}"`);
  const kidHead = (L, x, y, s) => Art.kid(L, s).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `x="${x}" y="${y}" viewBox="10 4 100 100" width="${s}" height="${s}"`);

  /* ---------- figuren ---------- */
  function car(color, driver, num) {
    return `<svg class="w-car" viewBox="0 0 150 86" aria-hidden="true">
      <g class="exhaust"><circle cx="2" cy="62" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="-10" cy="58" r="4" fill="#fff" stroke="${O}" stroke-width="2"/></g>
      ${driver}
      <g stroke="${O}" stroke-width="${SW}" stroke-linejoin="round">
        <path d="M10 40 H24 V50" fill="none" stroke-width="4"/><rect x="4" y="34" width="24" height="8" rx="3" fill="${color}"/>
        <path d="M8 70 C 6 56 14 50 28 50 H58 L66 40 H98 L108 50 H130 C 142 50 148 58 146 70Z" fill="${color}"/>
        <path d="M68 44 H96 L102 50 H64Z" fill="#bfe9ff"/>
        <circle cx="86" cy="60" r="8" fill="#fff"/><text x="86" y="64.5" text-anchor="middle" font-size="12" font-weight="800" fill="${O}" stroke="none">${num}</text>
        <path d="M120 56 H138" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
      </g>
      <g class="wheel" style="transform-origin:36px 70px"><circle cx="36" cy="70" r="14" fill="#3a3550" stroke="${O}" stroke-width="${SW}"/><circle cx="36" cy="70" r="6" fill="#d0d4e8"/><path d="M36 58 V64 M36 76 V82 M24 70 H30 M42 70 H48" stroke="#d0d4e8" stroke-width="2.4"/></g>
      <g class="wheel" style="transform-origin:120px 70px"><circle cx="120" cy="70" r="14" fill="#3a3550" stroke="${O}" stroke-width="${SW}"/><circle cx="120" cy="70" r="6" fill="#d0d4e8"/><path d="M120 58 V64 M120 76 V82 M108 70 H114 M126 70 H132" stroke="#d0d4e8" stroke-width="2.4"/></g>
    </svg>`;
  }
  const kidCar = (L, color = '#ff5a5f') => car(color, kidHead(L, 50, -8, 52), 1);
  const owlCar = (color = '#a98bff') => car(color, nest(Art.owl('happy', 46), 56, -6, 46), 2);

  function balloon(color, text = '') {
    const fs = String(text).length > 3 ? 20 : String(text).length > 2 ? 24 : 30;
    return `<svg class="w-balloon" viewBox="0 0 80 132" aria-hidden="true">
      <path class="str" d="M40 94 C 32 104 48 112 40 130" stroke="#6b6a85" stroke-width="2" fill="none"/>
      <path d="M40 4 C 63 4 77 22 77 45 C 77 69 58 87 40 91 C 22 87 3 69 3 45 C 3 22 17 4 40 4Z" fill="${color}" stroke="${O}" stroke-width="${SW}"/>
      <path d="M33 91 H47 L44 98 H36Z" fill="${color}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M62 70 C 69 61 72 52 72 44" stroke="rgba(0,0,0,.13)" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="23" cy="29" rx="7" ry="13" fill="#fff" opacity=".6" transform="rotate(24 23 29)"/>
      ${text !== '' ? `<text x="40" y="${50 + fs * .36}" text-anchor="middle" font-size="${fs}" class="w-bt">${text}</text>` : ''}
    </svg>`;
  }

  function cardBack() {
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#7a5cff"/>
      <g stroke="#8f76ff" stroke-width="6">${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 16 - 60}" y1="0" x2="${i * 16 + 40}" y2="100"/>`).join('')}</g>
      <rect x="7" y="7" width="86" height="86" rx="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" opacity=".75"/>
      <circle cx="50" cy="50" r="22" fill="#ffd32a" stroke="${O}" stroke-width="3"/>
      <path d="M50 35 l4.4 9 9.9 1.3 -7.2 6.8 1.8 9.8 -8.9 -4.8 -8.9 4.8 1.8 -9.8 -7.2 -6.8 9.9 -1.3z" fill="#fff" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  }

  /* titel-scherm van een spel: decor, Olli + jouw figuur, uitleg, opties en een grote speelknop */
  function intro(g, text, opts = '', btn = 'Spelen!') {
    const L = Store.profile ? Store.profile.look : {};
    return `<div class="gw gw-intro">${scene(g.scene || 'park')}
      <div class="gi pop-in"><div class="gi-logo"><i>${Art.game[g.id]}</i><h2>${g.name}</h2></div>
        <div class="gi-cast"><span class="gi-owl">${Art.owl('happy', 92)}</span><span class="gi-kid">${Art.kid(L, 92)}</span></div>
        <div class="gi-card"><p>${text}</p><div id="gopts">${opts}</div>
        <button class="btn play big" id="gstart"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 4 L20 12 L7 20Z" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></svg>${btn}</button></div></div></div>`;
  }
  /* aftellen 3-2-1 voor het spel begint */
  function countdown(host) {
    return new Promise(res => {
      const el = h('<div class="w-count"><b>3</b></div>'); host.appendChild(el); let n = 3;
      Sound.click();
      const t = setInterval(() => {
        n--; if (n < 0) { clearInterval(t); el.remove(); return res(); }
        el.innerHTML = `<b>${n || 'Go!'}</b>`; n ? Sound.click() : Sound.coin();
      }, 650);
    });
  }

  return { O, scene, speed, IC, pill, hearts, setHearts, bump, burst, float, at, shake, owl, say, car, kidCar, owlCar, balloon, cardBack, intro, countdown, nest, kidHead };
})();

/* Schooly – vakken, onderwerpen en vraaggeneratoren
   Elke generator: gen(groep, niveau 1..3) -> vraagobject
   Vraagobject: { type:'mc'|'input', q, answer, options?, visual?, explain?, speak?, lang?, accept?, numeric?, autoSpeak? } */

function MC(q, answer, wrongs, extra = {}) {
  answer = String(answer);
  const w = uniq(wrongs.map(String)).filter(x => x !== answer);
  const n = extra.n || 4;
  return { type: 'mc', q, answer, options: shuffle([answer, ...shuffle(w).slice(0, n - 1)]), ...extra };
}
function INP(q, answer, extra = {}) { return { type: 'input', q, answer: String(answer), ...extra }; }
function NUM(q, ans, extra = {}) { return INP(q, fmt(ans), { numeric: true, ...extra }); }
function mcOrInput(q, ans, wrongs, lvl, extra = {}) {
  return (lvl >= 2 && Math.random() < .6) ? NUM(q, ans, extra) : MC(q, fmt(ans), wrongs.map(fmt), extra);
}

const SUBJECTS = [
  { id: 'rekenen', name: 'Rekenen', icon: '🔢', color: '#ff7a59', desc: 'Sommen, tafels, klok, geld, breuken en meer' },
  { id: 'taal', name: 'Taal', icon: '📖', color: '#4c9aff', desc: 'Woordenschat, lezen en grammatica' },
  { id: 'spelling', name: 'Spelling', icon: '✏️', color: '#a259ff', desc: 'ei/ij, d/t, dictee en lastige woorden' },
  { id: 'engels', name: 'Engels', icon: '🇬🇧', color: '#00b894', desc: 'Woordjes, luisteren en zinnetjes' },
  { id: 'wereld', name: 'Wereld', icon: '🌍', color: '#f9a825', desc: 'Aardrijkskunde, geschiedenis, natuur en verkeer' }
];

/* --- rekenhulpjes --- */
function plusMinQ(max, lvl, minA = 0) {
  for (let t = 0; t < 300; t++) {
    const plus = Math.random() < .5;
    let a = rnd(minA, max), b = rnd(1, max);
    if (lvl === 1 && max >= 100) { b = Math.random() < .5 ? rnd(1, 9) : rnd(1, 9) * (max >= 1000 ? 100 : 10); }
    if (plus ? a + b > max : b > a) continue;
    const ones = max >= 1000 ? 100 : 10;
    const cross = plus ? (a % ones) + (b % ones) >= ones : (a % ones) < (b % ones);
    if (lvl <= 2 && cross && max > 20) continue;
    if (lvl === 3 && !cross && max > 20) continue;
    return { q: `${a} ${plus ? '+' : '−'} ${b}`, a: plus ? a + b : a - b, spoken: `${a} ${plus ? 'plus' : 'min'} ${b}` };
  }
  return { q: '5 + 5', a: 10, spoken: '5 plus 5' };
}
/* --- plaatjes voor de jongste groepen (groep 3 en 4): rekenen met dingen die je kunt tellen --- */
const OBJ_KINDS = [['appel', 'appels'], ['koek', 'koekjes'], ['ster', 'sterren'], ['bal', 'ballen'], ['vis', 'visjes'], ['bloem', 'bloemen']];
/* n voorwerpen in rijtjes van 5 (zoals een rekenrek); de laatste 'weg' zijn doorgestreept */
function objRow(n, kind, weg = 0) {
  return `<span class="objs">${Array.from({ length: n }, (_, i) => `<i class="${i >= n - weg ? 'weg' : ''}${i % 5 === 4 && i < n - 1 ? ' g5' : ''}">${Art.obj[kind]}</i>`).join('')}</span>`;
}
/* MAB-blokjes: staven van 10 en losse blokjes */
function mab(n) {
  const t = Math.floor(n / 10), e = n % 10;
  return `<span class="mab">${'<i class="ten"></i>'.repeat(t)}<span class="ones">${'<i></i>'.repeat(e)}</span></span>`;
}
const BIG = t => `<div class="big-eq">${t}</div>`;

const NAMEN = ['Sara', 'Daan', 'Emma', 'Noah', 'Lotte', 'Sem', 'Julia', 'Liam', 'Mila', 'Finn', 'Yara', 'Mohammed', 'Zoë', 'Lucas', 'Fatima', 'Jesse'];

const TOPICS = [
  /* ===================== REKENEN ===================== */
  { id: 'tellen', s: 'rekenen', name: 'Tellen', icon: '🍎', g: [3, 3], gen(g, l) {
    const [kind, name] = pick(OBJ_KINDS), n = rnd(2, [10, 15, 20][l - 1]);
    const vis = `<div class="obj-card">${objRow(n, kind)}</div>`;
    return MC(`Hoeveel ${name} zie je?`, n, numWrongs(n, 3, 1), { visual: vis, young: true });
  } },
  { id: 'splitsen', s: 'rekenen', name: 'Splitsen', icon: '🏠', g: [3, 3], gen(g, l) {
    const tot = l === 1 ? rnd(4, 10) : rnd(10, 20), a = rnd(0, tot);
    const vis = `<div class="split"><div class="roof">${tot}</div><div class="cells"><span>${a}</span><span>?</span></div></div>`;
    return NUM(`Splits ${tot}. Wat moet er op het vraagteken?`, tot - a, { visual: vis, young: true, explain: `${a} + ${tot - a} = ${tot}` });
  } },
  { id: 'plusmin20', s: 'rekenen', name: 'Plussen & minnen tot 20', icon: '➕', g: [3, 4], gen(g, l) {
    const max = l === 1 ? 10 : 20;
    let a, b, plus = Math.random() < .5;
    if (l === 3 && plus) { a = rnd(5, 9); b = rnd(11 - a, 9); }
    else if (plus) { a = rnd(0, max); b = rnd(0, max - a); }
    else { a = rnd(1, max); b = rnd(0, a); }
    const ans = plus ? a + b : a - b;
    const [kind, name] = pick(OBJ_KINDS);
    /* plus: twee groepjes; min: de weggehaalde zijn doorgestreept */
    const vis = `<div class="obj-card">${plus ? `${objRow(a, kind)}${a && b ? '<b class="op">+</b>' : ''}${objRow(b, kind)}` : objRow(a, kind, b)}</div>`;
    const say = plus ? `Je hebt ${a} ${name} en je krijgt er ${b} bij. Hoeveel ${name} heb je nu? ${a} plus ${b} is?` : `Je hebt ${a} ${name}. Er gaan er ${b} weg. Hoeveel ${name} heb je nog? ${a} min ${b} is?`;
    return mcOrInput(BIG(`${a} ${plus ? '+' : '−'} ${b} = ?`), ans, numWrongs(ans, 3), g <= 3 ? 1 : l, { visual: vis, young: true, say });
  } },
  { id: 'vergelijken', s: 'rekenen', name: 'Groter of kleiner', icon: '🐊', g: [3, 5], gen(g, l) {
    const max = g <= 3 ? 20 : g === 4 ? 100 : 1000;
    const a = rnd(0, max), b = Math.random() < .15 ? a : rnd(0, max);
    if (g <= 3) {
      const kind = pick(OBJ_KINDS)[0];
      return MC(BIG(`${a} … ${b}`), a > b ? '>' : a < b ? '<' : '=', ['<', '>', '='], { n: 3, young: true, visual: `<div class="obj-card cmp"><div>${objRow(a, kind)}</div><b class="op">?</b><div>${objRow(b, kind)}</div></div>`, say: `Welk teken hoort op de stippen? ${a} of ${b}. Het krokodillenbekje gaat open naar het grootste getal.`, explain: 'De bek van het krokodilletje gaat altijd open naar het grootste getal.' });
    }
    return MC(`Welk teken hoort op de stippen?<div class="big-eq">${a} … ${b}</div>`, a > b ? '>' : a < b ? '<' : '=', ['<', '>', '='], { n: 3, explain: 'De bek van het krokodilletje gaat altijd open naar het grootste getal.' });
  } },
  { id: 'getallenrij', s: 'rekenen', name: 'Getallenrijen', icon: '🔢', g: [3, 8], gen(g, l) {
    let seq;
    if (g >= 6 && Math.random() < .35) {
      const mul = pick([2, 3]), start = rnd(1, 5); seq = Array.from({ length: 5 }, (_, i) => start * mul ** i);
    } else {
      const steps = g === 3 ? [1, 2, -1, -2] : g === 4 ? [2, 5, 10, -2, -10] : g === 5 ? [3, 4, 25, 50, -5] : [6, 7, 8, 9, 12, 15, 25, -6, -7];
      const st = pick(steps), start = st > 0 ? rnd(0, g * 8) : rnd(Math.abs(st) * 5, Math.abs(st) * 5 + g * 10);
      seq = Array.from({ length: 5 }, (_, i) => start + i * st);
    }
    const hole = rnd(1, 4), ans = seq[hole];
    const show = seq.map((v, i) => i === hole ? '<b class="hole">?</b>' : v).join(', ');
    return mcOrInput(`Welk getal hoort op de plaats van het vraagteken?<div class="big-eq">${show}</div>`, ans, numWrongs(ans, 4, 0), l + (g > 4 ? 1 : 0));
  } },
  { id: 'tot100', s: 'rekenen', name: 'Rekenen tot 100', icon: '💯', g: [4, 5], gen(g, l) {
    const p = plusMinQ(100, l, 10);
    if (g <= 4) {
      const [x, op, y] = p.q.split(' ');
      return mcOrInput(BIG(`${p.q} = ?`), p.a, numWrongs(p.a, 2, 0, 3, 10).concat(numWrongs(p.a, 3, 0, 6)), l, { young: true, say: `${p.spoken} is?`, visual: `<div class="obj-card">${mab(+x)}<b class="op">${op}</b>${mab(+y)}</div>` });
    }
    return mcOrInput(`${p.q} = ?`, p.a, numWrongs(p.a, 2, 0, 3, 10).concat(numWrongs(p.a, 3, 0, 6)), l, { speak: p.spoken });
  } },
  { id: 'tafels', s: 'rekenen', name: 'Tafels', icon: '✖️', g: [4, 7], gen(g, l) {
    const pool = g === 4 ? [1, 2, 3, 4, 5, 10] : g === 5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 11, 12];
    let a = rnd(1, 10), b = pick(pool), c = a * b, v = l === 3 ? rnd(0, 2) : l === 2 ? rnd(0, 1) : 0;
    let vis = '';
    if (g <= 4) {
      /* groep 4: altijd met plaatjes, bijvoorbeeld 3 bordjes met elk 2 koekjes */
      v = 0; a = rnd(1, b >= 10 ? 4 : b >= 5 ? 6 : 8); c = a * b;
      const [kind, name] = pick(OBJ_KINDS);
      vis = `<div class="groups2">${Array.from({ length: a }, () => `<span class="plate">${objRow(b, kind)}</span>`).join('')}</div>`;
      return mcOrInput(BIG(`${a} × ${b} = ?`), c, [c + b, c - b, c + 1, c - 1, (a + 1) * b].filter(x => x >= 0), l, { visual: vis, young: true, say: `${a} groepjes met elk ${b} ${name}. Hoeveel ${name} zijn het samen? ${a} keer ${b} is?`, explain: `${a} groepjes van ${b} is ${c}.` });
    }
    if (v === 0) return mcOrInput(`${a} × ${b} = ?`, c, [c + b, c - b, c + 1, c - 1, (a + 1) * (b + 1)].filter(x => x >= 0), l, { visual: vis, speak: `${a} keer ${b}`, explain: `${a} groepjes van ${b} is ${c}.` });
    if (v === 1) return NUM(`? × ${b} = ${c}`, a, { explain: `${a} × ${b} = ${c}` });
    return mcOrInput(`${c} : ${b} = ?`, a, numWrongs(a, 3, 0), l, { explain: `Want ${a} × ${b} = ${c}.` });
  } },
  { id: 'delen', s: 'rekenen', name: 'Delen', icon: '➗', g: [5, 7], gen(g, l) {
    const b = rnd(2, g >= 6 ? 12 : 10), q = rnd(1, 10);
    if (l === 3 && g >= 6) {
      const r = rnd(1, b - 1), a = b * q + r;
      return MC(`${a} : ${b} = ?`, `${q} rest ${r}`, [`${q} rest ${r + 1 < b ? r + 1 : r - 1}`, `${q + 1} rest ${r}`, `${q - 1} rest ${r}`, `${q}`].filter(x => !x.startsWith('-') && !x.startsWith('0 ')), { explain: `${q} × ${b} = ${b * q}, en dan blijft er ${r} over.` });
    }
    const a = b * q;
    return mcOrInput(`${a} : ${b} = ?`, q, numWrongs(q, 3, 1), l, { explain: `${q} × ${b} = ${a}` });
  } },
  { id: 'klok', s: 'rekenen', name: 'Klokkijken', icon: '🕒', g: [4, 8], gen(g, l) {
    const hh = rnd(1, 12);
    if (g <= 5) {
      const mins = g === 4 ? (l === 1 ? [0, 30] : [0, 15, 30, 45]) : (l === 1 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
      const mm = pick(mins), ans = timeWords(hh, mm);
      const wr = [];
      for (let i = 0; i < 12; i++) { const h2 = Math.random() < .5 ? hh : rnd(1, 12), m2 = pick(mins); const w = timeWords(h2, m2); if (w !== ans) wr.push(w); }
      wr.push(timeWords(hh % 12 + 1, mm), timeWords(hh === 1 ? 12 : hh - 1, mm));
      return MC('Hoe laat is het?', ans, wr, { visual: clockSVG(hh, mm), explain: mm === 30 ? 'Let op: bij "half" noem je het volgende uur!' : '' });
    }
    const mm = l === 1 ? rnd(0, 11) * 5 : rnd(0, 59), v = rnd(0, 2);
    if (v === 0) {
      const ans = `${hh}:${pad2(mm)}`;
      return MC('Hoe laat is het? Kies de digitale tijd.', ans, [`${hh}:${pad2((mm + 5) % 60)}`, `${hh % 12 + 1}:${pad2(mm)}`, `${Math.round(mm / 5) || 12}:${pad2(hh * 5 % 60)}`, `${hh}:${pad2((mm + 55) % 60)}`], { visual: clockSVG(hh, mm) });
    }
    if (v === 1) {
      const h24 = hh === 12 ? 12 : hh + 12;
      return INP(`Het is ’s middags of ’s avonds. Schrijf de tijd in 24-uursnotatie (bijv. 15:20).`, `${h24}:${pad2(mm)}`, { visual: clockSVG(hh, mm), accept: [`${h24}.${pad2(mm)}`], explain: `Na 12 uur ’s middags tel je er 12 bij op: ${hh} + 12 = ${h24}.` });
    }
    const start = rnd(6, 20) * 60 + rnd(0, 11) * 5, add = pick([15, 25, 35, 45, 50, 75, 90, 105]), end = start + add;
    const t = x => `${Math.floor(x / 60) % 24}:${pad2(x % 60)}`;
    return INP(`Het is ${t(start)}. Hoe laat is het over ${add} minuten?`, t(end), { accept: [t(end).replace(':', '.')], explain: `${t(start)} + ${add} min = ${t(end)}` });
  } },
  { id: 'geld', s: 'rekenen', name: 'Rekenen met geld', icon: '💶', g: [4, 7], gen(g, l) {
    const v = g <= 4 ? 0 : rnd(0, 2);
    if (v === 0) {
      const coinSet = g === 4 ? [10, 20, 50, 100, 200] : [5, 10, 20, 50, 100, 200, 500];
      const list = Array.from({ length: rnd(2, l + 3) }, () => pick(coinSet)).sort((a, b) => b - a), sum = list.reduce((a, b) => a + b, 0);
      return MC(g <= 4 ? BIG('€ = ?') : 'Hoeveel geld is dit samen?', euro(sum), numWrongs(sum, 3, 5, 6, pick([10, 20, 50])).map(euro), { visual: coinsHTML(list), young: g <= 4, say: 'Hoeveel geld is dit samen?' });
    }
    if (v === 1) {
      const price = g === 4 ? rnd(2, 19) * 25 : rnd(11, 199) * 5, pay = [100, 200, 500, 1000, 2000].find(x => x > price);
      const item = pick(['een ijsje', 'een boek', 'een bal', 'een knuffel', 'een tijdschrift', 'een pot pindakaas', 'een puzzel']);
      return MC(`Je koopt ${item} van ${euro(price)}. Je betaalt met ${euro(pay)}. Hoeveel krijg je terug?`, euro(pay - price), numWrongs(pay - price, 3, 5, 6, 5).map(euro), { visual: coinsHTML([pay]), explain: `${euro(pay)} − ${euro(price)} = ${euro(pay - price)}` });
    }
    const n = rnd(2, 6), p = rnd(3, 40) * 25, item = pick(['ijsjes', 'kaartjes', 'broodjes', 'stripboeken', 'zakjes chips']);
    return MC(`Hoeveel kosten ${n} ${item} van ${euro(p)} per stuk?`, euro(n * p), [n * p + p, n * p - p, n * p + 50, (n + 1) * p - 25].map(euro), { explain: `${n} × ${euro(p)} = ${euro(n * p)}` });
  } },
  { id: 'tot1000', s: 'rekenen', name: 'Rekenen tot 1000', icon: '🧮', g: [5, 6], gen(g, l) {
    const p = plusMinQ(1000, l, 100);
    return mcOrInput(`${p.q} = ?`, p.a, numWrongs(p.a, 2, 0, 3, pick([10, 100])).concat(numWrongs(p.a, 3, 0, 6)), l + 1);
  } },
  { id: 'keersommen', s: 'rekenen', name: 'Grote keersommen', icon: '🚀', g: [6, 8], gen(g, l) {
    let a, b;
    if (l === 1) { a = rnd(2, 99); b = pick([10, 100, 1000, 20, 30, 40, 50]); }
    else if (l === 2) { a = rnd(12, 99); b = rnd(3, 9); }
    else { a = rnd(12, 49); b = rnd(11, 29); }
    const c = a * b;
    return mcOrInput(`${a} × ${b} = ?`, c, [c + 10, c - 10, c + b, c - a, c + 100].filter(x => x > 0), l === 3 ? 1 : 2, { explain: l >= 2 ? `Splits: ${a} × ${b} = ${Math.floor(a / 10) * 10} × ${b} + ${a % 10} × ${b} = ${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${c}` : '' });
  } },
  { id: 'breuken', s: 'rekenen', name: 'Breuken', icon: '🍕', g: [5, 8], gen(g, l) {
    const v = g === 5 ? rnd(0, 1) : g === 6 ? rnd(0, 3) : rnd(1, 5);
    if (v === 0) {
      const n = rnd(2, g === 5 ? 6 : 10), k = rnd(1, n - 1), pie = Math.random() < .5;
      return MC('Welk deel is gekleurd?', `${k}/${n}`, [`${n - k}/${n}`, `${k}/${n + 1}`, `${n}/${k}`, `${k + 1}/${n}`, `1/${n}`], { visual: pie ? pieSVG(n, k) : barSVG(n, k) });
    }
    if (v === 1) {
      const n = pick([2, 3, 4, 5, 10]), k = rnd(1, n - 1), tot = n * rnd(2, g === 5 ? 6 : 12);
      return NUM(`Hoeveel is ${frac(k, n)} van ${tot}?`, tot / n * k, { explain: `${tot} : ${n} = ${tot / n}, en dat ${k} keer = ${tot / n * k}` });
    }
    if (v === 2) {
      const n = rnd(2, 6), k = rnd(1, n - 1), m = rnd(2, 4); const d = gcd(k, n);
      return MC(`Vereenvoudig ${frac(k * m, n * m)}`, `${k / d}/${n / d}`, [`${k}/${n * m}`, `${k * m}/${n}`, `${k / d + 1}/${n / d}`, `1/${m}`, `${k / d}/${n / d + 1}`], { explain: `Deel boven en onder door hetzelfde getal.` });
    }
    if (v === 3) {
      let a, b, c, d; do { b = rnd(2, 9); d = rnd(2, 9); a = rnd(1, b - 1); c = rnd(1, d - 1); } while (a / b === c / d || b === d && a === c);
      const ans = a / b > c / d ? `${a}/${b}` : `${c}/${d}`;
      return MC(`Welke breuk is het grootst?`, ans, [a / b > c / d ? `${c}/${d}` : `${a}/${b}`], { n: 2, explain: `${a}/${b} ≈ ${fmt(Math.round(a / b * 100) / 100)} en ${c}/${d} ≈ ${fmt(Math.round(c / d * 100) / 100)}` });
    }
    if (v === 4) {
      if (g === 7 || Math.random() < .5) {
        const n = rnd(3, 12), a = rnd(1, n - 2), b = rnd(1, n - 1 - a), s = a + b, d = gcd(s, n);
        const ans = `${s / d}/${n / d}`;
        return MC(`${frac(a, n)} + ${frac(b, n)} = ?`, ans, [`${s}/${n * 2}`, `${s + 1}/${n}`, `${a * b}/${n}`, `${s - 1 || 1}/${n}`].filter(x => x !== `${s}/${n}`), { explain: `Bij gelijke noemers tel je alleen de tellers op: ${a} + ${b} = ${s}${d > 1 ? `, en ${s}/${n} = ${ans}` : ''}.` });
      }
      const [x, y, r] = pick([['1/2', '1/4', '3/4'], ['1/2', '1/3', '5/6'], ['1/3', '1/6', '1/2'], ['1/4', '1/8', '3/8'], ['2/3', '1/6', '5/6'], ['1/2', '3/10', '4/5'], ['1/5', '1/10', '3/10']]);
      return MC(`${frac(...x.split('/'))} + ${frac(...y.split('/'))} = ?`, r, ['2/6', '2/12', '1/1', '3/5', '2/5', '1/3', '7/8'], { explain: 'Maak eerst de noemers gelijk.' });
    }
    const [f, p] = pick([['1/2', 50], ['1/4', 25], ['3/4', 75], ['1/5', 20], ['2/5', 40], ['1/10', 10], ['3/10', 30], ['1/1', 100], ['4/5', 80]]);
    return MC(`Hoeveel procent is ${frac(...f.split('/'))}?`, `${p}%`, ['10%', '20%', '25%', '30%', '40%', '50%', '60%', '75%', '80%'], {});
  } },
  { id: 'komma', s: 'rekenen', name: 'Kommagetallen', icon: '🔟', g: [6, 8], gen(g, l) {
    const v = rnd(0, g >= 7 ? 3 : 2);
    if (v === 0) {
      let a, b; do { a = rnd(1, 999) / (Math.random() < .5 ? 100 : 1000); b = rnd(1, 99) / (Math.random() < .5 ? 10 : 100); } while (a === b);
      return MC('Welk getal is het grootst?', fmt(Math.max(a, b)), [fmt(Math.min(a, b))], { n: 2, explain: 'Vergelijk eerst de cijfers vóór de komma, dan de tienden, dan de honderdsten.' });
    }
    if (v === 1) {
      const d = l === 1 ? 10 : 100, a = rnd(11, 999), b = rnd(11, 999), plus = Math.random() < .5;
      const [x, y] = plus ? [a, b] : [Math.max(a, b), Math.min(a, b)];
      return NUM(`${fmt(x / d)} ${plus ? '+' : '−'} ${fmt(y / d)} = ?`, (plus ? x + y : x - y) / d, { explain: 'Zet de komma\'s onder elkaar.' });
    }
    if (v === 2) {
      const n = rnd(1, 9999) / 100, f = pick([10, 100, 1000]), mul = Math.random() < .5;
      return NUM(`${fmt(n)} ${mul ? '×' : ':'} ${f} = ?`, mul ? n * f : n / f, { explain: `Bij ${mul ? '×' : ':'} ${f} schuift de komma ${String(f).length - 1} plaats(en) naar ${mul ? 'rechts' : 'links'}.` });
    }
    const [dec, fr] = pick([['0,5', '1/2'], ['0,25', '1/4'], ['0,75', '3/4'], ['0,2', '1/5'], ['0,1', '1/10'], ['0,4', '2/5'], ['0,125', '1/8']]);
    return MC(`Welke breuk is gelijk aan ${dec}?`, fr, ['1/2', '1/4', '3/4', '1/5', '1/10', '2/5', '1/8', '1/3'], {});
  } },
  { id: 'procenten', s: 'rekenen', name: 'Procenten', icon: '％', g: [7, 8], gen(g, l) {
    const v = rnd(0, 2);
    if (v === 0) {
      const p = pick(l === 1 ? [50, 25, 10] : [50, 25, 10, 20, 75, 5, 30, 40]), step = 100 / gcd(p, 100), x = step * rnd(1, Math.floor(600 / step));
      return NUM(`Hoeveel is ${p}% van ${x}?`, x * p / 100, { explain: p === 10 ? `10% = delen door 10.` : `1% van ${x} = ${fmt(x / 100)}, dus ${p}% = ${fmt(x * p / 100)}` });
    }
    if (v === 1) {
      const p = pick([10, 20, 25, 50]), price = pick([20, 40, 60, 80, 120, 200, 240, 300]), item = pick(['fiets', 'jas', 'spelcomputer', 'skateboard', 'tent']);
      return NUM(`Een ${item} kost € ${price}. Je krijgt ${p}% korting. Hoeveel euro betaal je?`, price - price * p / 100, { explain: `Korting: ${p}% van ${price} = ${price * p / 100}. Je betaalt ${price} − ${price * p / 100} = ${price - price * p / 100}.` });
    }
    const tot = pick([20, 25, 40, 50, 80, 200]), p = pick([10, 20, 25, 50, 75].filter(x => tot * x % 100 === 0)), part = tot * p / 100;
    return MC(`${part} van de ${tot} kinderen gaat op de fiets naar school. Hoeveel procent is dat?`, `${p}%`, ['10%', '20%', '25%', '40%', '50%', '75%', '30%'], { explain: `${part}/${tot} = ${p}/100 = ${p}%` });
  } },
  { id: 'meten', s: 'rekenen', name: 'Meten & omrekenen', icon: '📏', g: [5, 8], gen(g, l) {
    const ladders = [[['km', 3], ['m', 0], ['dm', -1], ['cm', -2], ['mm', -3]], [['kg', 3], ['g', 0]], [['l', 0], ['dl', -1], ['cl', -2], ['ml', -3]]];
    if (g >= 7) ladders.push([['t', 6], ['kg', 3], ['g', 0]]);
    const lad = pick(ladders);
    if (Math.random() < .2) {
      const [q, a] = pick([[`Hoeveel minuten zitten er in ${rnd(2, 5)} uur?`, 0], [`Hoeveel seconden zitten er in ${rnd(2, 9)} minuten?`, 1], [`Hoeveel uur zitten er in ${rnd(2, 4)} dagen?`, 2]]);
      const n = Number(q.match(/\d+/)[0]);
      return NUM(q, n * [60, 60, 24][a]);
    }
    let i = rnd(0, lad.length - 1), j = rnd(0, lad.length - 1); while (j === i) j = rnd(0, lad.length - 1);
    if (g <= 5 && lad[i][1] < lad[j][1]) [i, j] = [j, i];
    const [fu, fe] = lad[i], [tu, te] = lad[j];
    let val = fe > te ? rnd(1, 20) : rnd(1, 9) * 10 ** (fe < te ? Math.min(te - fe, 3) : 0);
    if (g >= 6 && fe > te && Math.random() < .5) val = rnd(11, 99) / 10;
    const res = val * 10 ** (fe - te);
    return NUM(`${fmt(val)} ${fu} = ? ${tu}`, res, { explain: `1 ${fu} = ${fmt(10 ** (fe - te))} ${tu}` });
  } },
  { id: 'oppervlakte', s: 'rekenen', name: 'Omtrek & oppervlakte', icon: '📐', g: [6, 8], gen(g, l) {
    const w = rnd(2, 12), hh = rnd(2, 9), v = g >= 8 ? rnd(0, 3) : rnd(0, 1);
    if (v === 0) return NUM('Wat is de omtrek van deze rechthoek (in cm)?', 2 * (w + hh), { visual: rectSVG(w, hh), explain: `Omtrek = alle zijden bij elkaar: ${w} + ${hh} + ${w} + ${hh} = ${2 * (w + hh)} cm` });
    if (v === 1) return NUM('Wat is de oppervlakte van deze rechthoek (in cm²)?', w * hh, { visual: rectSVG(w, hh), explain: `Oppervlakte = lengte × breedte = ${w} × ${hh} = ${w * hh} cm²` });
    if (v === 2) { const b = rnd(2, 10) * 2, t = rnd(2, 9); return NUM(`Een driehoek heeft een basis van ${b} cm en een hoogte van ${t} cm. Wat is de oppervlakte (cm²)?`, b * t / 2, { explain: `basis × hoogte : 2 = ${b} × ${t} : 2 = ${b * t / 2} cm²` }); }
    const a = rnd(2, 10), b = rnd(2, 8), c = rnd(2, 6);
    return NUM(`Een doos is ${a} cm lang, ${b} cm breed en ${c} cm hoog. Wat is de inhoud (cm³)?`, a * b * c, { explain: `l × b × h = ${a} × ${b} × ${c} = ${a * b * c} cm³` });
  } },
  { id: 'verhaal', s: 'rekenen', name: 'Verhaaltjessommen', icon: '📝', g: [4, 8], gen(g, l) {
    const n = pick(NAMEN), m = pick(NAMEN.filter(x => x !== n));
    const T = [
      [4, () => { const a = rnd(5, 40), b = rnd(2, 20); return [`${n} heeft ${a} knikkers. ${n} krijgt er ${b} bij van ${m}. Hoeveel knikkers heeft ${n} nu?`, a + b]; }],
      [4, () => { const a = rnd(20, 60), b = rnd(3, 19); return [`In de bus zitten ${a} mensen. Bij de halte stappen er ${b} uit. Hoeveel mensen zitten er nog in de bus?`, a - b]; }],
      [5, () => { const a = rnd(3, 9), b = rnd(4, 10); return [`Een doos eieren heeft ${a} rijen van ${b} eieren. Hoeveel eieren zijn dat?`, a * b]; }],
      [5, () => { const k = rnd(2, 8), q = rnd(3, 10); return [`${n} verdeelt ${k * q} snoepjes eerlijk over ${k} kinderen. Hoeveel krijgt ieder kind?`, q]; }],
      [6, () => { const k = rnd(2, 5), v = rnd(1, 3), pk = rnd(6, 12), pv = pk + rnd(3, 8); return [`Een kaartje voor de dierentuin kost € ${pk} voor een kind en € ${pv} voor een volwassene. Hoeveel euro betalen ${k} kinderen en ${v} volwassenen samen?`, k * pk + v * pv]; }],
      [6, () => { const p = rnd(12, 30), d = rnd(3, 7); return [`${n} leest elke dag ${p} bladzijden. Hoeveel bladzijden heeft ${n} na ${d} dagen gelezen?`, p * d]; }],
      [7, () => { const s = pick([60, 80, 90, 100, 120]), t = pick([1.5, 2, 2.5, 3]); return [`Een auto rijdt gemiddeld ${s} km per uur. Hoeveel km rijdt de auto in ${fmt(t)} uur?`, s * t]; }],
      [7, () => { const tot = pick([24, 30, 32, 28]), f = pick([[1, 2], [1, 4], [3, 4], [1, 3]].filter(([a, b]) => tot % b === 0)); return [`In de klas zitten ${tot} kinderen. ${f[0]}/${f[1]} deel komt met de fiets. Hoeveel kinderen zijn dat?`, tot / f[1] * f[0]]; }],
      [8, () => { const xs = Array.from({ length: 4 }, () => rnd(4, 10)); const s = xs.reduce((a, b) => a + b, 0); return [`${n} haalt de cijfers ${xs.join(', ')}. Wat is het gemiddelde?`, s / 4]; }],
      [8, () => { const cm = rnd(2, 9), sc = pick([100000, 50000, 200000]); return [`Op een kaart met schaal 1 : ${sc.toLocaleString('nl-NL')} is een afstand ${cm} cm. Hoeveel km is dat in het echt?`, cm * sc / 100000]; }],
      [8, () => { const km = pick([12, 15, 18, 20, 30]), min = pick([30, 45, 60, 90]); return [`${n} fietst ${km} km in ${min} minuten. Hoeveel km is dat per uur?`, km * 60 / min]; }]
    ].filter(t => t[0] <= g && t[0] >= g - 3);
    const [q, a] = pick(T)[1]();
    return NUM(q, a);
  } },
  { id: 'afronden', s: 'rekenen', name: 'Afronden & schatten', icon: '🎯', g: [6, 7], gen(g, l) {
    if (Math.random() < .65) {
      const to = pick([10, 100, 1000]); let n; do { n = rnd(to + 1, to * 99); } while (n % to === 0);
      const r = Math.round(n / to) * to;
      return MC(`Rond ${n} af op ${to === 10 ? 'tientallen' : to === 100 ? 'honderdtallen' : 'duizendtallen'}.`, r, [r + to, r - to, Math.round(n / 10) * 10, Math.round(n / 100) * 100, r + 2 * to, r + 3 * to].filter(x => x > 0), { explain: 'Kijk naar het cijfer erachter: 5 of meer? Dan rond je naar boven af.' });
    }
    let n; do { n = rnd(10, 999) / 10; } while (Number.isInteger(n));
    const r = Math.round(n);
    return MC(`Rond ${fmt(n)} af op een heel getal.`, r, [r + 1, r - 1, r + 2, Math.round(n * 10)].filter(x => x >= 0), { explain: 'Kijk naar het cijfer achter de komma: 5 of meer? Dan naar boven.' });
  } },
  { id: 'romeins', s: 'rekenen', name: 'Romeinse cijfers', icon: '🏛️', g: [7, 8], gen(g, l) {
    const n = rnd(1, l === 1 ? 40 : l === 2 ? 200 : 2030);
    if (Math.random() < .5) return MC(`Wat is ${n} in Romeinse cijfers?`, toRoman(n), numWrongs(n, 5, 1).map(toRoman), { explain: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000' });
    return NUM(`Welk getal is <b>${toRoman(n)}</b>?`, n, { explain: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000. Staat een kleinere vóór een grotere? Dan trek je af.' });
  } },
  { id: 'negatief', s: 'rekenen', name: 'Negatieve getallen', icon: '🌡️', g: [7, 8], gen(g, l) {
    if (Math.random() < .5) {
      const t = rnd(-10, 5), d = rnd(2, 12), up = Math.random() < .5;
      return NUM(`Het is ${t} °C. Het wordt ${d} graden ${up ? 'warmer' : 'kouder'}. Hoe warm is het nu?`, up ? t + d : t - d, { explain: 'Denk aan een thermometer: warmer = omhoog, kouder = omlaag.' });
    }
    const a = rnd(-15, 15), b = rnd(1, 15), plus = Math.random() < .5;
    return NUM(`${a} ${plus ? '+' : '−'} ${b} = ?`, plus ? a + b : a - b, { explain: 'Gebruik een getallenlijn.' });
  } },
  { id: 'grotegetallen', s: 'rekenen', name: 'Grote getallen', icon: '🏔️', g: [6, 8], gen(g, l) {
    if (Math.random() < .5) {
      const mil = rnd(1, 9), dz = rnd(1, 999), n = mil * 1e6 + dz * 1000;
      return NUM(`Schrijf in cijfers: <b>${mil} miljoen ${dz} duizend</b>`, n, { stripDots: true, explain: `${mil} miljoen = ${mil}000000` });
    }
    const n = rnd(100000, 999999), s = String(n), i = rnd(0, 5), digit = Number(s[i]) || 1;
    const t = s.slice(0, i) + String(digit) + s.slice(i + 1), val = digit * 10 ** (5 - i);
    return MC(`Wat is de waarde van het onderstreepte cijfer?<div class="big-eq">${t.slice(0, i)}<u>${t[i]}</u>${t.slice(i + 1)}</div>`, val, [0, 1, 2, 3, 4, 5].filter(k => k !== 5 - i).map(k => digit * 10 ** k));
  } },
  { id: 'bewerkingen', s: 'rekenen', name: 'Volgorde van bewerkingen', icon: '🧠', g: [7, 8], gen(g, l) {
    const a = rnd(2, 12), b = rnd(2, 9), c = rnd(2, 9);
    const opts = [[`${a} + ${b} × ${c}`, a + b * c], [`(${a} + ${b}) × ${c}`, (a + b) * c], [`${a * c} − ${b * c} : ${c}`, a * c - b], [`${a} × ${b} − ${c}`, a * b - c], [`${b * c} : ${c} + ${a}`, b + a], [`${a} + ${b} × ${c} − ${b}`, a + b * c - b]];
    const [q, ans] = pick(opts);
    return NUM(`${q} = ?`, ans, { explain: 'Hoe Moeten Wij Van Die Onvoldoendes Afkomen: Haakjes, Machtsverheffen, Worteltrekken, Vermenigvuldigen & Delen, Optellen & Aftrekken.' });
  } },

  /* ===================== TAAL ===================== */
  { id: 'plaatjes', s: 'taal', name: 'Woord bij plaatje', icon: '🖼️', g: [3, 3], gen(g, l) {
    const [e, w] = pick(C.plaatjes);
    return MC('Welk woord hoort bij het plaatje?', w, C.plaatjes.map(x => x[1]).filter(x => x !== w && (l === 1 || x[0] === w[0] || x.length === w.length)).concat(sample(C.plaatjes, 6).map(x => x[1])), { visual: `<div class="emoji-big">${e}</div>`, speak: w });
  } },
  { id: 'beginletter', s: 'taal', name: 'Eerste letter', icon: '🔤', g: [3, 3], gen(g, l) {
    const [e, w] = pick(C.plaatjes), f = w[0];
    return MC(`Met welke letter begint dit woord?`, f, 'abdefghklmnoprstvwz'.split(''), { visual: `<div class="emoji-big">${e}</div>`, speak: w, autoSpeak: true });
  } },
  { id: 'missendeletter', s: 'taal', name: 'Welke letter mist?', icon: '❓', g: [3, 4], gen(g, l) {
    const [e, w] = pick(C.plaatjes.filter(x => x[1].length <= (l === 1 ? 4 : 9)));
    const idx = [...w].map((c, i) => 'aeiou'.includes(c) ? i : -1).filter(i => i >= 0);
    const i = pick(idx.length ? idx : [0]);
    return MC(`Welke letter mist er?<div class="big-eq">${w.slice(0, i)}<b class="hole">_</b>${w.slice(i + 1)}</div>`, w[i], 'aeiou'.split(''), { visual: `<div class="emoji-big">${e}</div>`, speak: w });
  } },
  { id: 'rijmen', s: 'taal', name: 'Rijmen', icon: '🎵', g: [3, 4], gen(g, l) {
    const grp = pick(C.rijm), [w, r] = sample(grp, 2);
    const others = C.rijm.filter(x => x !== grp).map(x => pick(x));
    return MC(`Wat rijmt op <b>${w}</b>?`, r, others, { speak: w });
  } },
  { id: 'meervoud', s: 'taal', name: 'Meervoud', icon: '👯', g: [4, 6], gen(g, l) {
    const [e, m] = pick(C.meervoud);
    const wr = [e + 'en', e + 's', e + e.slice(-1) + 'en', e + "'s", e + 'n', e + 'eren', m.replace(/en$/, 's')];
    return MC(`Wat is het meervoud van <b>${e}</b>?`, m, wr, { explain: `één ${e}, twee ${m}` });
  } },
  { id: 'verkleinwoord', s: 'taal', name: 'Verkleinwoorden', icon: '🐜', g: [4, 5], gen(g, l) {
    const [e, k] = pick(C.verklein);
    return MC(`Wat is het verkleinwoord van <b>${e}</b>?`, k, [e + 'je', e + 'tje', e + 'pje', e + 'etje', e + 'kje', e + e.slice(-1) + 'etje'], {});
  } },
  { id: 'dehet', s: 'taal', name: 'De of het?', icon: '🎩', g: [4, 6], gen(g, l) {
    const [w, a] = pick(C.dehet);
    return MC(`Is het <b>de</b> of <b>het</b>?<div class="big-eq">… ${w}</div>`, a, [a === 'de' ? 'het' : 'de'], { n: 2, explain: `Het is: ${a} ${w}. Tip: verkleinwoorden zijn altijd 'het'.` });
  } },
  { id: 'tegenstelling', s: 'taal', name: 'Tegenstellingen', icon: '↔️', g: [3, 6], gen(g, l) {
    const p = pick(C.tegen), rev = Math.random() < .5, [w, a] = rev ? [p[1], p[0]] : p;
    return MC(`Wat is het tegenovergestelde van <b>${w}</b>?`, a, C.tegen.filter(x => x !== p).map(x => pick(x)), {});
  } },
  { id: 'synoniem', s: 'taal', name: 'Woorden die hetzelfde betekenen', icon: '🟰', g: [5, 7], gen(g, l) {
    const p = pick(C.synoniem), rev = Math.random() < .4, [w, a] = rev ? [p[1], p[0]] : p;
    return MC(`Welk woord betekent (bijna) hetzelfde als <b>${w}</b>?`, a, C.synoniem.filter(x => x !== p).map(x => pick(x)), {});
  } },
  { id: 'alfabet', s: 'taal', name: 'Alfabetisch ordenen', icon: '🔠', g: [4, 5], gen(g, l) {
    let words;
    if (l === 3) { const f = pick('bkms'.split('')); words = sample(uniq(C.plaatjes.map(x => x[1]).concat(C.dehet.map(x => x[0]))).filter(w => w[0] === f), 4); if (words.length < 3) words = sample(C.plaatjes.map(x => x[1]), 4); }
    else words = sample(uniq(C.plaatjes.map(x => x[1])), 4);
    const first = [...words].sort((a, b) => a.localeCompare(b, 'nl'))[0];
    return MC('Welk woord komt als eerste in het woordenboek?', first, words.filter(w => w !== first), { explain: 'Kijk naar de eerste letter. Is die hetzelfde? Kijk dan naar de tweede letter.' });
  } },
  { id: 'woordsoort', s: 'taal', name: 'Woordsoorten', icon: '🏷️', g: [6, 8], gen(g, l) {
    const [z, t] = pick(C.woordsoort);
    return MC(`Wat voor woord is het onderstreepte woord?<div class="sentence">${z}</div>`, t, ['zelfstandig naamwoord', 'werkwoord', 'bijvoeglijk naamwoord', 'lidwoord', 'voorzetsel', 'persoonlijk voornaamwoord'], { explain: { 'zelfstandig naamwoord': 'Je kunt er de/het/een voor zetten.', 'werkwoord': 'Het zegt wat iemand doet.', 'bijvoeglijk naamwoord': 'Het zegt iets over een zelfstandig naamwoord.', 'lidwoord': 'De, het en een zijn lidwoorden.', 'voorzetsel': 'Het geeft vaak een plaats of richting aan.', 'persoonlijk voornaamwoord': 'Ik, jij, hij, zij, wij, jullie...' }[t] });
  } },
  { id: 'zinsdelen', s: 'taal', name: 'Persoonsvorm & onderwerp', icon: '🔍', g: [6, 8], gen(g, l) {
    const [z, pv, ow, dis] = pick(C.zinsdelen), words = z.replace(/[.?!,]/g, '').split(' ');
    if (Math.random() < .5) return MC(`Wat is de persoonsvorm?<div class="sentence">${z}</div>`, pv, words.filter(w => w !== pv), { explain: 'Maak de zin vragend of verander de tijd: het woord dat verandert is de persoonsvorm.' });
    return MC(`Wat is het onderwerp?<div class="sentence">${z}</div>`, ow, dis, { explain: `Vraag: wie of wat + persoonsvorm (${pv})?` });
  } },
  { id: 'spreekwoorden', s: 'taal', name: 'Spreekwoorden & gezegdes', icon: '💬', g: [6, 8], gen(g, l) {
    const p = pick(C.spreekwoord);
    if (Math.random() < .7) return MC(`Wat betekent: <i>“${p[0]}”</i>?`, p[1], C.spreekwoord.filter(x => x !== p).map(x => x[1]));
    return MC(`Welk spreekwoord past bij: <i>${p[1]}</i>?`, p[0], C.spreekwoord.filter(x => x !== p).map(x => x[0]));
  } },
  { id: 'lezen', s: 'taal', name: 'Begrijpend lezen', icon: '📚', g: [3, 8], gen(g, l) {
    const t = pick(C.teksten.filter(x => g >= x.g[0] && g <= x.g[1] + 1)) || C.teksten[0];
    const [q, a, w] = pick(t.v);
    return MC(q, a, w, { visual: `<div class="reading"><h4>${t.titel}</h4><p>${t.tekst}</p></div>`, speak: t.tekst });
  } },

  /* ===================== SPELLING ===================== */
  { id: 'klanken', s: 'spelling', name: 'Lange & korte klanken', icon: '🔊', g: [3, 5], gen(g, l) {
    const [good, bad] = pick(C.klank);
    return MC('Welk woord is goed geschreven?', good, [bad], { n: 2, speak: good, explain: 'Hakken: bo-men. Eindigt een klankgroep op een lange klank? Dan schrijf je één letter.' });
  } },
  { id: 'eiij', s: 'spelling', name: 'ei of ij', icon: '🥚', g: [4, 8], gen(g, l) {
    const ei = Math.random() < .5, w = pick(ei ? C.ei : C.ij), other = ei ? w.replace('ei', 'ij') : w.replace('ij', 'ei');
    return MC('Welk woord is goed geschreven?', w, [other], { n: 2, speak: w, explain: 'Ei/ij moet je onthouden. Tip: oefen met de ei-woorden-rijtjes.' });
  } },
  { id: 'auou', s: 'spelling', name: 'au of ou', icon: '🦚', g: [4, 8], gen(g, l) {
    const au = Math.random() < .5, w = pick(au ? C.au : C.ou), other = au ? w.replace('au', 'ou') : w.replace('ou', 'au');
    return MC('Welk woord is goed geschreven?', w, [other], { n: 2, speak: w });
  } },
  { id: 'chg', s: 'spelling', name: 'ch of g', icon: '🌬️', g: [5, 7], gen(g, l) {
    const ch = Math.random() < .5, w = pick(ch ? C.chg_ch : C.chg_g);
    const other = ch ? w.replace('ch', 'g') : w.replace(/g(?!.*g)/, 'ch');
    return MC('Welk woord is goed geschreven?', w, [other], { n: 2, speak: w, explain: 'Na een korte klank schrijf je vaak ch (lucht, nacht). Twijfel? Maak het woord langer: bergen → berg.' });
  } },
  { id: 'hoofdletters', s: 'spelling', name: 'Hoofdletters', icon: '🅰️', g: [4, 6], gen(g, l) {
    const [good, bad] = pick(C.hoofdletter);
    return MC('Welke zin is goed geschreven?', good, bad, { n: 3, explain: 'Een hoofdletter aan het begin van een zin en bij namen van mensen, plaatsen, landen en talen. Dagen en maanden krijgen géén hoofdletter.' });
  } },
  { id: 'dt', s: 'spelling', name: 'Werkwoorden (d/t)', icon: '⚡', g: [6, 8], gen(g, l) {
    const [z, a, w, tip] = pick(C.dt);
    return MC(`Vul het juiste werkwoord in:<div class="sentence">${z.replace('___', '<b class="hole">…</b>')}</div>`, a, w, { n: 3, explain: tip });
  } },
  { id: 'moeilijk', s: 'spelling', name: 'Lastige woorden', icon: '🧩', g: [6, 8], gen(g, l) {
    const [w, wr] = pick(C.moeilijk);
    return MC('Welk woord is goed geschreven?', w, wr, { n: 3, speak: w });
  } },
  { id: 'dictee', s: 'spelling', name: 'Dictee (luisteren & typen)', icon: '🎧', g: [3, 8], gen(g, l) {
    const lvlG = clamp(g + (l - 2), 3, 8), w = pick(C.dictee[lvlG]);
    return INP(`Luister goed en typ het woord.`, w, { speak: w, autoSpeak: true, dictee: true });
  } },

  /* ===================== ENGELS ===================== */
  ...[['kleuren', 'Kleuren', '🎨', [3, 8]], ['getallen', 'Getallen', '1️⃣', [3, 8]], ['dieren', 'Dieren', '🐵', [3, 8]], ['eten', 'Eten & drinken', '🍔', [5, 8]],
    ['familie', 'Familie', '👨‍👩‍👧', [5, 8]], ['lichaam', 'Lichaam', '🦵', [5, 8]], ['school', 'School', '🏫', [5, 8]], ['kleding', 'Kleding', '👕', [5, 8]],
    ['werkwoorden', 'Werkwoorden', '🏃', [6, 8]], ['dagen', 'Dagen & maanden', '📅', [5, 8]], ['zinnetjes', 'Handige zinnetjes', '💬', [5, 8]]
  ].map(([k, name, icon, gr]) => ({ id: 'en-' + k, s: 'engels', name, icon, g: gr, gen(g, l) {
    const list = C.en[k], [en, nl] = pick(list), v = g >= 7 && l === 3 && k !== 'zinnetjes' ? 2 : rnd(0, 1);
    if (v === 0) return MC(`Wat is <b>${nl}</b> in het Engels?`, en, list.map(x => x[0]), { speak: en, lang: 'en-GB', speakAfter: true });
    if (v === 1) return MC(`Wat betekent <b>${en}</b>?`, nl, list.map(x => x[1]), { speak: en, lang: 'en-GB' });
    return INP(`Typ het Engelse woord voor <b>${nl}</b>.`, en.replace(/^to /, ''), { accept: [en], speak: en, lang: 'en-GB', speakAfter: true });
  } })),
  { id: 'en-luisteren', s: 'engels', name: 'Luisteren', icon: '👂', g: [4, 8], gen(g, l) {
    const cats = g <= 4 ? ['kleuren', 'getallen', 'dieren'] : Object.keys(C.en).filter(k => k !== 'zinnetjes');
    const list = C.en[pick(cats)], [en, nl] = pick(list);
    return MC(`Luister. Wat hoor je? 🔊`, nl, list.map(x => x[1]), { speak: en, lang: 'en-GB', autoSpeak: true, hideSpeakText: true });
  } },
  { id: 'en-grammatica', s: 'engels', name: 'Grammatica', icon: '📘', g: [7, 8], gen(g, l) {
    const [z, a, w] = pick(C.enGram);
    return MC(`Choose the right word:<div class="sentence">${z.replace('___', '<b class="hole">…</b>')}</div>`, a, w, { n: 3, speak: z.replace('___', a), lang: 'en-GB', speakAfter: true });
  } },

  /* ===================== WERELD ===================== */
  { id: 'provincies', s: 'wereld', name: 'Provincies & hoofdsteden', icon: '🇳🇱', g: [5, 8], gen(g, l) {
    const p = pick(C.provincies);
    if (Math.random() < .5) return MC(`Wat is de hoofdstad van de provincie <b>${p[0]}</b>?`, p[1], C.provincies.map(x => x[1]).concat(['Amsterdam', 'Rotterdam', 'Eindhoven', 'Enschede']), {});
    return MC(`<b>${p[1]}</b> is de hoofdstad van welke provincie?`, p[0], C.provincies.map(x => x[0]), {});
  } },
  { id: 'europa', s: 'wereld', name: 'Europa', icon: '🇪🇺', g: [6, 8], gen(g, l) {
    const p = pick(C.europa);
    if (Math.random() < .6) return MC(`Wat is de hoofdstad van <b>${p[0]}</b>?`, p[1], C.europa.map(x => x[1]), {});
    return MC(`<b>${p[1]}</b> is de hoofdstad van ...`, p[0], C.europa.map(x => x[0]), {});
  } },
  { id: 'werelddelen', s: 'wereld', name: 'Werelddelen', icon: '🗺️', g: [5, 8], gen(g, l) {
    if (Math.random() < .3) { const f = pick(C.feiten.wereld.filter(x => g >= x[3][0])); return MC(f[0], f[1], f[2]); }
    const [land, wd] = pick(C.werelddelen);
    return MC(`In welk werelddeel ligt <b>${land}</b>?`, wd, ['Europa', 'Azië', 'Afrika', 'Noord-Amerika', 'Zuid-Amerika', 'Oceanië'], {});
  } },
  { id: 'rivieren', s: 'wereld', name: 'Rivieren van Nederland', icon: '🌊', g: [6, 8], gen(g, l) {
    const [stad, riv] = pick(C.rivieren);
    return MC(`Aan welke rivier ligt <b>${stad}</b>?`, riv, ['Rijn', 'Waal', 'Maas', 'IJssel', 'Amstel', 'Schelde', 'Nieuwe Maas'], {});
  } },
  { id: 'tijdvakken', s: 'wereld', name: 'De 10 tijdvakken', icon: '⏳', g: [5, 8], gen(g, l) {
    const [feit, i] = pick(C.tijdvakFeiten);
    if (Math.random() < .25) { const k = rnd(0, 8); return MC(`Welk tijdvak komt direct na <b>${C.tijdvakken[k]}</b>?`, C.tijdvakken[k + 1], C.tijdvakken.filter((_, j) => j !== k + 1)); }
    return MC(`In welk tijdvak hoort dit?<div class="sentence">${feit}</div>`, C.tijdvakken[i], C.tijdvakken.filter((_, j) => Math.abs(j - i) <= 3 && j !== i), { explain: `Tijdvak ${i + 1}: ${C.tijdvakken[i]}` });
  } },
  ...[['geschiedenis', 'Geschiedenis', '🏰', [5, 8]], ['natuur', 'Natuur & techniek', '🔬', [4, 8]], ['dieren', 'Dieren', '🐾', [3, 6]], ['verkeer', 'Verkeer', '🚦', [4, 8]], ['jaar', 'Kalender & feestdagen', '🎉', [3, 6]]]
    .map(([k, name, icon, gr]) => ({ id: 'w-' + k, s: 'wereld', name, icon, g: gr, gen(g, l) {
      const list = C.feiten[k].filter(f => g >= f[3][0] - 1 && g <= f[3][1] + 1);
      const [q, a, w] = pick(list.length ? list : C.feiten[k]);
      return MC(q, a, w, { speak: q });
    } }))
];
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const topicsFor = (subject, group, all = false) => TOPICS.filter(t => t.s === subject && (all || (group >= t.g[0] && group <= t.g[1])));

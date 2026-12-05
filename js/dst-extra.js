/* Slimzy – extra's voor de oefen-doorstroomtoets:
   plaatjes en grafieken bij vragen (DstPic), meer rekenvragen, leestekenvragen, extra taalvragen en extra leesteksten.
   Bij een vraag wordt alleen een korte beschrijving van het plaatje bewaard (bijv. ['bars', ...]); het plaatje wordt bij het tonen getekend. */

/* ================= plaatjes en grafieken ================= */
const DstPic = (() => {
  const O = '#2d2550', F = 'font-family="Fredoka,sans-serif" font-weight="700"';
  const svg = (w, h, body, cls = '') => `<div class="dst-pic ${cls}"><svg viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${body}</svg></div>`;
  const t = (x, y, s, size = 14, c = O, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" fill="${c}" ${F}>${s}</text>`;
  const num = n => String(n).replace('.', ',');
  const P = {
    pic: w => `<div class="dst-pic one">${Pic(w)}</div>`,
    items: (w, k, price) => `<div class="dst-pic row">${Array.from({ length: k }, () => `<span>${Pic(w)}</span>`).join('')}<em class="dst-price">${price} per stuk</em></div>`,
    tag: (pr, pc) => svg(260, 120, `<path d="M40 20 H200 L240 60 L200 100 H40 Q28 100 28 88 V32 Q28 20 40 20Z" fill="#ffe066" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="204" cy="60" r="7" fill="#fff" stroke="${O}" stroke-width="3"/>${t(110, 72, '€' + pr, 34)}
      <circle cx="56" cy="26" r="24" fill="#ff5a5f" stroke="${O}" stroke-width="3"/>${t(56, 32, '−' + pc + '%', 15, '#fff')}`),
    clock: (h, m) => { const a = (m / 60) * 360, b = ((h % 12) + m / 60) * 30, hand = (deg, len, w, c) => `<line x1="80" y1="80" x2="${80 + len * Math.sin(deg * Math.PI / 180)}" y2="${80 - len * Math.cos(deg * Math.PI / 180)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      return svg(160, 160, `<circle cx="80" cy="80" r="70" fill="#fff" stroke="${O}" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const r = i * 30 * Math.PI / 180; return t(80 + 54 * Math.sin(r), 86 - 54 * Math.cos(r), i || 12, 15); }).join('')}${hand(b, 36, 7, O)}${hand(a, 54, 4, '#ff5a5f')}<circle cx="80" cy="80" r="6" fill="${O}"/>`, 'small'); },
    thermo: tv => { const y = v => 150 - (v + 10) * 6; return svg(200, 180, `<rect x="70" y="14" width="26" height="140" rx="13" fill="#fff" stroke="${O}" stroke-width="3"/><circle cx="83" cy="160" r="16" fill="#ff5a5f" stroke="${O}" stroke-width="3"/><rect x="77" y="${y(tv)}" width="12" height="${160 - y(tv)}" fill="#ff5a5f"/>
      ${[-10, -5, 0, 5, 10].map(v => `<line x1="96" y1="${y(v)}" x2="108" y2="${y(v)}" stroke="${O}" stroke-width="2"/>${t(114, y(v) + 5, v < 0 ? '−' + -v : v, 13, O, 'start')}`).join('')}${t(160, y(tv) + 5, 'ochtend', 12, '#d63031')}<line x1="96" y1="${y(tv)}" x2="132" y2="${y(tv)}" stroke="#d63031" stroke-width="2" stroke-dasharray="3 3"/>`, 'small'); },
    rect: (l, b, u) => svg(300, 170, `<rect x="40" y="20" width="220" height="${Math.max(70, Math.min(120, 220 * b / l))}" rx="4" fill="#bfe6ff" stroke="${O}" stroke-width="3"/>${t(150, 14, num(l) + ' ' + u, 15)}${t(282, 20 + Math.max(70, Math.min(120, 220 * b / l)) / 2 + 5, num(b) + ' ' + u, 15, O, 'middle')}`),
    box: (l, b, h) => svg(300, 190, `<path d="M40 70 L170 70 L170 160 L40 160Z" fill="#ffd8a8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M40 70 L90 30 L220 30 L170 70Z" fill="#ffe8c8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M170 70 L220 30 L220 120 L170 160Z" fill="#f0b880" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      ${t(105, 182, l + ' cm', 14)}${t(236, 85, h + ' cm', 14, O, 'start')}${t(212, 60, b + ' cm', 13, O, 'start')}`),
    map: cm => svg(300, 150, `<rect x="6" y="6" width="288" height="138" rx="14" fill="#d8f3c8" stroke="${O}" stroke-width="3"/><path d="M6 110 Q80 90 140 120 T294 100" fill="none" stroke="#7fc8ff" stroke-width="10"/><circle cx="60" cy="50" r="10" fill="#ff5a5f" stroke="${O}" stroke-width="3"/><circle cx="${60 + cm * 25}" cy="60" r="10" fill="#ff5a5f" stroke="${O}" stroke-width="3"/>
      <line x1="60" y1="50" x2="${60 + cm * 25}" y2="60" stroke="${O}" stroke-width="2.5" stroke-dasharray="6 5"/>${t(60 + cm * 12.5, 42, cm + ' cm', 15)}${t(60, 80, 'A', 13)}${t(60 + cm * 25, 90, 'B', 13)}`),
    grades: (...c) => `<div class="dst-pic row">${c.map(g => `<span class="dst-grade">${g}</span>`).join('')}</div>`,
    bars: (labels, vals, unit) => { const mx = Math.ceil(Math.max(...vals) / 5) * 5, H = 140, W = 300, bw = 44, y = v => 160 - v / mx * H, cols = ['#ff7a59', '#4c9aff', '#2ecc71', '#a259ff', '#ffb020'];
      return svg(W + 40, 200, `${Array.from({ length: mx / 5 + 1 }, (_, i) => i * 5).map(v => `<line x1="34" y1="${y(v)}" x2="${W + 30}" y2="${y(v)}" stroke="#d9d6ee" stroke-width="1.5"/>${t(28, y(v) + 4, v, 11, '#6b6890', 'end')}`).join('')}
        ${vals.map((v, i) => `<rect x="${50 + i * 68}" y="${y(v)}" width="${bw}" height="${160 - y(v)}" rx="5" fill="${cols[i % 5]}" stroke="${O}" stroke-width="2.5"/>${t(50 + i * 68 + bw / 2, 182, labels[i], 13)}`).join('')}<line x1="34" y1="160" x2="${W + 30}" y2="160" stroke="${O}" stroke-width="2.5"/>${t(36, 12, unit, 12, '#6b6890', 'start')}`); },
    line: (xs, ys) => { const mn = Math.min(0, ...ys), mx = Math.ceil(Math.max(...ys) / 5) * 5, x = i => 50 + i * 52, y = v => 150 - (v - mn) / (mx - mn) * 130;
      return svg(340, 190, `${Array.from({ length: (mx - mn) / 5 + 1 }, (_, i) => mn + i * 5).map(v => `<line x1="40" y1="${y(v)}" x2="320" y2="${y(v)}" stroke="#d9d6ee" stroke-width="1.5"/>${t(34, y(v) + 4, v < 0 ? '−' + -v : v, 11, '#6b6890', 'end')}`).join('')}
        <polyline points="${ys.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="#ff5a5f" stroke-width="4" stroke-linejoin="round"/>${ys.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#fff" stroke="#ff5a5f" stroke-width="3"/>${t(x(i), 172, xs[i], 12)}`).join('')}${t(40, 12, '°C', 12, '#6b6890', 'start')}${t(320, 188, 'uur', 11, '#6b6890', 'end')}`); },
    pie: (labels, fr) => { let a0 = -Math.PI / 2; const cols = ['#ffb020', '#4c9aff', '#2ecc71', '#ff7a59'];
      const seg = fr.map((f, i) => { const a1 = a0 + f * 2 * Math.PI, big = f > .5 ? 1 : 0, mid = (a0 + a1) / 2, d = `M90 90 L${90 + 70 * Math.cos(a0)} ${90 + 70 * Math.sin(a0)} A70 70 0 ${big} 1 ${90 + 70 * Math.cos(a1)} ${90 + 70 * Math.sin(a1)}Z`; const out = `<path d="${d}" fill="${cols[i]}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`; a0 = a1; return out; }).join('');
      return svg(330, 180, seg + labels.map((l, i) => `<rect x="190" y="${30 + i * 32}" width="20" height="20" rx="5" fill="${cols[i]}" stroke="${O}" stroke-width="2.5"/>${t(218, 46 + i * 32, l, 15, O, 'start')}`).join('')); },
    frac: (n, k) => svg(300, 90, Array.from({ length: n }, (_, i) => `<rect x="${10 + i * 280 / n}" y="10" width="${280 / n}" height="70" fill="${i < k ? '#a259ff' : '#fff'}" stroke="${O}" stroke-width="3"/>`).join('')),
    beker: ml => { const y = v => 170 - v / 500 * 140; return svg(200, 190, `<path d="M50 20 V170 Q50 180 60 180 H130 Q140 180 140 170 V20" fill="#fff" stroke="${O}" stroke-width="3"/><path d="M53 ${y(ml)} H137 V170 Q137 177 130 177 H60 Q53 177 53 170Z" fill="#7fc8ff"/>
      ${[100, 200, 300, 400, 500].map(v => `<line x1="140" y1="${y(v)}" x2="152" y2="${y(v)}" stroke="${O}" stroke-width="2.5"/>${t(158, y(v) + 5, v, 13, O, 'start')}`).join('')}${[50, 150, 250, 350, 450].map(v => `<line x1="140" y1="${y(v)}" x2="147" y2="${y(v)}" stroke="${O}" stroke-width="2"/>`).join('')}${t(170, 14, 'ml', 12, '#6b6890', 'start')}`, 'small'); },
    scale: kg => svg(240, 150, `<rect x="30" y="70" width="180" height="60" rx="14" fill="#dfe6e9" stroke="${O}" stroke-width="3"/><rect x="60" y="84" width="120" height="32" rx="6" fill="#1e2a38" stroke="${O}" stroke-width="2.5"/>${t(120, 107, num(kg) + ' kg', 20, '#7df9ff')}
      <path d="M50 70 Q120 10 190 70Z" fill="#ff5a5f" stroke="${O}" stroke-width="3"/>${[70, 100, 130, 160].map(x => `<circle cx="${x}" cy="56" r="13" fill="#ff5a5f" stroke="${O}" stroke-width="2.5"/>`).join('')}`),
    money: (bill, price) => svg(300, 120, `<rect x="10" y="20" width="150" height="80" rx="8" fill="${bill === 50 ? '#ffb27a' : bill === 20 ? '#8fd0ff' : '#ff9e9e'}" stroke="${O}" stroke-width="3"/>${t(85, 72, '€' + bill, 30)}<circle cx="34" cy="40" r="10" fill="#fff" opacity=".6"/>
      <path d="M190 30 H270 L290 60 L270 90 H190 Q182 90 182 82 V38 Q182 30 190 30Z" fill="#ffe066" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>${t(236, 67, price, 18)}`),
    lt: () => ''
  };
  return desc => { try { const [k, ...a] = desc; return P[k] ? P[k](...a) : ''; } catch (e) { return ''; } };
})();
window.DstPic = DstPic;

/* ================= extra rekenvragen (met plaatjes) ================= */
DST_REKEN.push(
  { dom: 'Verbanden', niv: '1F', g() {
      const labels = shuffle(['voetbal', 'hockey', 'zwemmen', 'tennis', 'judo']).slice(0, 4); let vals; do { vals = labels.map(() => rnd(2, 12) * 2); } while (new Set(vals).size < 4);
      const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2), hi = vals[i] > vals[j] ? i : j, lo = hi === i ? j : i;
      return { q: `In de grafiek zie je welke sport de kinderen van groep 8 het leukst vinden. Hoeveel kinderen kozen <b>${labels[hi]}</b> meer dan <b>${labels[lo]}</b>?`, ans: vals[hi] - vals[lo], pic: ['bars', labels, vals, 'kinderen'] };
    } },
  { dom: 'Verhoudingen', niv: '1F', g() {
      const n = pick([4, 5, 6, 8, 10]); let k; do { k = rnd(1, n - 1); } while (k * 2 === n);
      const opts = [`${k}/${n}`, `${n - k}/${n}`, `${k}/${n - k}`, `1/${n}`, `${k}/${n + 1}`].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
      return { q: 'Welk deel van de strook is paars gekleurd?', pic: ['frac', n, k], mc: opts, ansText: `${k}/${n}` };
    } },
  { dom: 'Meten & meetkunde', niv: '1F', g() { const ml = pick([150, 250, 300, 350, 400, 450]); return { q: 'Hoeveel milliliter water zit er in de maatbeker?', ans: ml, pic: ['beker', ml] }; } },
  { dom: 'Getallen', niv: '1F', g() { const bill = pick([10, 20, 50]), pr = rnd(Math.round(bill * 25), bill * 95) / 100; return { q: `Je koopt een boek van ${eur(pr)}. Je betaalt met een briefje van €${bill}. Hoeveel euro krijg je terug?`, ans: Math.round((bill - pr) * 100) / 100, pic: ['money', bill, eur(pr)] }; } },
  { dom: 'Meten & meetkunde', niv: '1F', g() { const l = rnd(6, 18), b = rnd(3, 9); return { q: `Om een rechthoekige tuin komt een hek. Hoeveel meter hek is er nodig?`, ans: 2 * (l + b), pic: ['rect', l, b, 'm'] }; } },
  { dom: 'Meten & meetkunde', niv: '1F', g() {
      const h = rnd(7, 11), m = pick([5, 10, 20, 35, 40, 50]), plus = pick([25, 35, 45, 55]);
      const tt = (hh, mm) => { hh += Math.floor(mm / 60); mm %= 60; return `${hh}.${pad2(mm)} uur`; }, ok = tt(h, m + plus);
      return { q: `Het is ochtend. Hoe laat is het over ${plus} minuten?`, pic: ['clock', h, m], mc: [ok, tt(h, m + plus - 10), tt(h + 1, m + plus), tt(h, m + plus + 5)].filter((x, i, a) => a.indexOf(x) === i), ansText: ok };
    } },
  { dom: 'Verbanden', niv: '1S', g() {
      const xs = [6, 8, 10, 12, 14, 16]; let v = rnd(-3, 6); const ys = xs.map((_, i) => (v += i ? rnd(0, 5) : 0));
      const a = pick([0, 1]), b = pick([3, 4]);
      return { q: `In de grafiek zie je de temperatuur op één dag. Hoeveel graden steeg de temperatuur tussen ${xs[a]}.00 uur en ${xs[b]}.00 uur?`, ans: ys[b] - ys[a], pic: ['line', xs, ys] };
    } },
  { dom: 'Verhoudingen', niv: '1S', g() {
      const N = pick([120, 240, 360, 480]), labels = ['pizza', 'pasta', 'patat', 'soep'], fr = [1 / 2, 1 / 4, 1 / 8, 1 / 8], i = rnd(0, 3);
      return { q: `${N} kinderen kozen hun lievelingseten. In het cirkeldiagram zie je de uitslag. Hoeveel kinderen kozen <b>${labels[i]}</b>?`, ans: N * fr[i], pic: ['pie', labels, fr] };
    } },
  { dom: 'Verhoudingen', niv: '1S', g() { const kg = pick([1.25, 1.5, 0.75, 2.5, 1.75]), pk = pick([2, 2.4, 3, 1.6]); return { q: `Op de weegschaal liggen appels. Een kilo appels kost ${eur(pk)}. Hoeveel euro betaal je voor deze appels?`, ans: Math.round(kg * pk * 100) / 100, pic: ['scale', kg] }; } },
  { dom: 'Meten & meetkunde', niv: '1S', g() { const ml = pick([250, 350, 450]), gl = pick([4, 6, 8]); return { q: `In de maatbeker zit limonade. Je schenkt ${gl} keer zoveel in een kan. Hoeveel liter limonade zit er in de kan?`, ans: ml * gl / 1000, pic: ['beker', ml] }; } }
);

/* ================= leestekens (interpunctie) ================= */
const LT = { '.': 'punt ( . )', ',': 'komma ( , )', '?': 'vraagteken ( ? )', '!': 'uitroepteken ( ! )', ':': 'dubbele punt ( : )', "'": "apostrof ( ' )" };
const ltQ = (niv, zin, mark) => ['Interpunctie', niv, `Welk leesteken hoort in het vakje?<br><i>${zin.replace('[]', '<span class="lt-box"></span>')}</i>`, LT[mark], Object.keys(LT).filter(k => k !== mark).map(k => LT[k])];
DST_TAAL.push(
  ltQ('1F', 'Wat een prachtige regenboog[]', '!'),
  ltQ('1F', 'Hoe laat begint de voorstelling[]', '?'),
  ltQ('1F', 'We kochten appels[] peren en bananen.', ','),
  ltQ('1F', 'Weet jij waar mijn gymtas is[]', '?'),
  ltQ('1F', 'Stop[] Er komt een auto aan!', '!'),
  ltQ('1F', 'Morgen gaan we met de klas naar de dierentuin[]', '.'),
  ltQ('1F', 'Er stonden drie auto[]s voor de deur.', "'"),
  ltQ('1F', 'Kom[] we gaan naar huis!', ','),
  ltQ('2F', 'De juf zei[] "Pak je rekenschrift maar."', ':'),
  ltQ('2F', 'Neem dit mee[] een handdoek, zwemkleding en een flesje water.', ':'),
  ltQ('2F', 'Toen het ging regenen[] renden we naar binnen.', ','),
  ltQ('2F', 'Sara[]s moeder werkt in het ziekenhuis.', "'"),
  ltQ('2F', 'Ik vroeg me af of hij zou komen[]', '.'),
  ltQ('2F', 'Hij is erg moe[] want hij heeft slecht geslapen.', ','),
  ltQ('2F', 'De baby[]s in de crèche lagen allemaal te slapen.', "'"),
  ltQ('2F', 'Opa vroeg[] "Wil je nog een kopje thee?"', ':'),
  ['Interpunctie', '1F', 'Welke zin is goed geschreven?', 'Mijn vriendin Noor woont in Amsterdam.', ['mijn vriendin Noor woont in Amsterdam.', 'Mijn vriendin noor woont in Amsterdam.', 'Mijn Vriendin Noor woont in amsterdam.']],
  ['Interpunctie', '1F', 'Welke zin is goed geschreven?', 'Heb jij je huiswerk al gemaakt?', ['Heb jij je huiswerk al gemaakt.', 'heb jij je huiswerk al gemaakt?', 'Heb jij, je huiswerk al gemaakt?']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', '"Ik ben morgen jarig," zei Daan.', ['"Ik ben morgen jarig" zei Daan.', '"ik ben morgen jarig," zei Daan.', 'Ik ben morgen jarig, "zei Daan."']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', 'Mijn broer, die in Utrecht woont, komt zondag langs.', ['Mijn broer die, in Utrecht woont komt zondag langs.', 'Mijn broer, die in Utrecht woont komt zondag langs.', 'Mijn broer die in Utrecht woont, komt, zondag langs.']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', 'We gaan in de herfstvakantie naar opa\'s huis in Zeeland.', ['We gaan in de herfstvakantie naar opas huis in Zeeland.', 'We gaan in de Herfstvakantie naar opa\'s huis in Zeeland.', 'We gaan in de herfstvakantie naar opa\'s huis in zeeland.']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', '\'s Ochtends drink ik altijd een glas melk.', ['\'S ochtends drink ik altijd een glas melk.', '\'s ochtends drink ik altijd een glas melk', 'S\'ochtends drink ik altijd een glas melk.']]
);

/* ================= extra taalvragen ================= */
DST_TAAL.push(
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Mijn moeder … elke ochtend koffie.</i> (drinken)', 'drinkt', ['drink', 'drinkd', 'drinken']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Gisteren … we naar het strand.</i> (fietsen)', 'fietsten', ['fietsden', 'fietste', 'fietstten']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Ik … je morgen wel even.</i> (bellen)', 'bel', ['belt', 'beld', 'bell']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Vorige week … de hond de hele dag.</i> (blaffen)', 'blafte', ['blafde', 'blaften', 'blafden']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>De kat … op de bank.</i> (liggen)', 'ligt', ['lig', 'ligd', 'liggt']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Gisteren … ik een taart.</i> (bakken)', 'bakte', ['bakde', 'bakten', 'backte']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Wat … je van mijn nieuwe fiets?</i> (vinden)', 'vind', ['vindt', 'vint', 'vinden']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Hij heeft de hele middag … .</i> (gamen)', 'gegamed', ['gegamet', 'gegamedt', 'gegaamd']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Het … glas lag in scherven op de grond.</i> (breken)', 'gebroken', ['gebreekte', 'gebrokene', 'gebrookt']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>De wedstrijd … door de scheidsrechter stilgelegd.</i> (worden, verleden tijd)', 'werd', ['wert', 'wordt', 'werdt']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Gisteren … de bakker de winkel al om zes uur.</i> (openen)', 'opende', ['opente', 'openden', 'opendde']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>… jij die nieuwe film al gezien?</i> (hebben)', 'Heb', ['Hebt', 'Hep', 'Hebd']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Het … pakket is vandaag bezorgd.</i> (verzenden)', 'verzonden', ['verzende', 'verzondde', 'verzent']],
  ['Spelling', '1F', 'Welk woord is goed geschreven?', 'politie', ['polietie', 'politsie', 'pollitie']],
  ['Spelling', '1F', 'Welk woord moet op de stippen?<br><i>In de wei staan vier …</i> (paard)', 'paarden', ['paarde', 'paardten', 'paards']],
  ['Spelling', '1F', 'Welk woord moet op de stippen?<br><i>Wij wonen in een … huis.</i> (groot)', 'groot', ['grote', 'groote', 'grood']],
  ['Spelling', '1F', 'Welk woord is goed geschreven?', 'vriendelijk', ['vriendelek', 'vrientelijk', 'vriendelijck']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'enthousiast', ['entousiast', 'enthousiasd', 'enthoesiast']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'zee-egel', ['zeeegel', 'zeeëgel', 'zee egel']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'bureau', ['buro', 'burreau', 'bureaux']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'tv-programma', ['tv programma', 'tvprogramma', 'Tv-programma']],
  ['Spelling', '2F', 'Welk woord moet op de stippen?<br><i>Wij hebben twee … in de klas.</i> (computer)', 'computers', ['computer\'s', 'computeren', 'computerz']],
  ['Grammatica', '1F', 'Wat is de persoonsvorm in deze zin?<br><i>Na school speelt Tim altijd buiten.</i>', 'speelt', ['Tim', 'buiten', 'school']],
  ['Grammatica', '1F', 'Welk woord is een zelfstandig naamwoord?<br><i>De vrolijke clown maakt een grap.</i>', 'clown', ['vrolijke', 'maakt', 'een']],
  ['Grammatica', '1F', 'Welke zin is goed?', 'Ik ben groter dan mijn zus.', ['Ik ben groter als mijn zus.', 'Ik ben groter dan als mijn zus.', 'Ik ben groter wat mijn zus.']],
  ['Grammatica', '2F', 'Welk woord moet op de stippen?<br><i>De jongen … fiets gestolen is, gaat naar de politie.</i>', 'wiens', ['wie zijn', 'die zijn', 'wat']],
  ['Grammatica', '2F', 'Welke zin is goed?', 'Ik heb het boek aan hen gegeven.', ['Ik heb het boek aan hun gegeven.', 'Ik heb het boek aan zij gegeven.', 'Ik heb het boek aan ze hun gegeven.']],
  ['Grammatica', '2F', 'Welk woord is het lijdend voorwerp?<br><i>Mijn opa leest elke avond de krant.</i>', 'de krant', ['Mijn opa', 'elke avond', 'leest']]
);

/* ================= extra leesteksten, en een plaatje bij elke tekst ================= */
['vogel', 'bal', 'zon', 'boek', 'vis'].forEach((w, i) => { if (DST_TEKSTEN[i]) DST_TEKSTEN[i].pic = w; });
DST_TEKSTEN.push(
  { titel: 'De fiets: een Nederlandse uitvinding?', soort: 'informatieve tekst', pic: 'fiets', tekst: [
      'In Nederland zijn meer fietsen dan mensen. Daarom denken veel mensen dat de fiets hier is uitgevonden. Dat klopt niet.',
      'De eerste "fiets" werd in 1817 gemaakt door de Duitser Karl Drais. Deze loopfiets had geen trappers. Je zette je af met je voeten, net als een kind op een loopfietsje.',
      'Pas later kwamen er trappers en een ketting. Rond 1890 leek de fiets al op de fiets van nu. Hij werd goedkoper, en steeds meer mensen konden er een kopen.',
      'Dat Nederland zo\'n fietsland werd, komt vooral doordat ons land plat is en de afstanden klein zijn. Bovendien zijn er veel fietspaden aangelegd.'],
    v: [['Lezen: letterlijk', '1F', 'Wie maakte de eerste loopfiets?', 'Karl Drais', ['een Nederlander', 'een kind', 'Dat staat niet in de tekst.']],
      ['Lezen: letterlijk', '1F', 'Wat had de eerste fiets NIET?', 'trappers', ['wielen', 'een zadel', 'een stuur']],
      ['Lezen: interpreteren', '2F', 'Waarom konden rond 1890 meer mensen een fiets kopen?', 'De fiets werd goedkoper.', ['Er kwamen meer fietspaden.', 'Nederland werd platter.', 'De fiets kreeg een ketting.']],
      ['Lezen: hoofdgedachte', '2F', 'Wat is de belangrijkste gedachte van deze tekst?', 'De fiets is niet in Nederland uitgevonden, maar werd hier wel heel populair.', ['In Nederland zijn meer fietsen dan mensen.', 'Karl Drais was de beste uitvinder van Duitsland.', 'Fietsen is gezonder dan autorijden.']]] },
  { titel: 'Gezocht: Pluis', soort: 'oproep (advertentie)', pic: 'kat', tekst: [
      '<b>KAT KWIJT!</b>',
      'Sinds zaterdag 12 oktober is onze kat Pluis weg. Pluis is een rode kater met een witte staartpunt. Hij is 3 jaar oud en draagt een blauw halsbandje met een belletje.',
      'Pluis is erg nieuwsgierig. Misschien is hij per ongeluk in een schuur of garage opgesloten. Wilt u even in uw schuur kijken?',
      'Heeft u Pluis gezien? Bel dan naar 06-12345678 (Femke). Wie Pluis terugbrengt, krijgt een beloning.'],
    v: [['Lezen: informatie zoeken', '1F', 'Welke kleur heeft het halsbandje van Pluis?', 'blauw', ['rood', 'wit', 'Dat staat niet in de tekst.']],
      ['Lezen: letterlijk', '1F', 'Sinds wanneer is Pluis weg?', 'sinds zaterdag 12 oktober', ['sinds 3 jaar', 'sinds zondag', 'sinds vorige maand']],
      ['Lezen: interpreteren', '2F', 'Waarom vraagt Femke of mensen in hun schuur willen kijken?', 'Pluis kan daar per ongeluk opgesloten zitten.', ['Pluis woont in een schuur.', 'Femke wil een schuur kopen.', 'Pluis is bang voor garages.']],
      ['Lezen: tekstdoel', '2F', 'Wat is het doel van deze tekst?', 'mensen vragen om te helpen zoeken', ['uitleggen hoe je een kat verzorgt', 'een grappig verhaal vertellen', 'een kat verkopen']]] }
);

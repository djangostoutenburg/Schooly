/* Slimzy – oefentoets voor de doorstroomtoets van groep 8 (in de vorm van de toets van Cito en andere aanbieders)
   Drie onderdelen zoals in het echt: Lezen, Taalverzorging en Rekenen.
   Binnen een onderdeel kun je heen en terug bladeren en antwoorden aanpassen; pas na inleveren zie je de uitslag.
   De uitslag is een oefenindicatie (referentieniveau per onderdeel en een indicatie van het toetsadvies), geen officiële uitslag. */

const DST_PARTS = [
  { id: 'lezen', name: 'Lezen', icon: Ico.lezen, color: '#4c9aff', min: 30, desc: '3 teksten met elk 4 vragen', top: '2F' },
  { id: 'taal', name: 'Taalverzorging', icon: Ico.taal, color: '#a259ff', min: 20, desc: '16 vragen over spelling, werkwoorden, leestekens en zinnen', top: '2F' },
  { id: 'rekenen', name: 'Rekenen', icon: Ico.rekenen, color: '#ff7a59', min: 35, desc: '16 vragen, open en meerkeuze. Kladpapier mag, rekenmachine niet', top: '1S' }
];
const nl = n => Number(n).toLocaleString('nl-NL');
const eur = n => '€' + Number(n).toFixed(2).replace('.', ',');

/* ---------- Rekenen: elke keer andere getallen ---------- */
const DST_REKEN = [
  { dom: 'Getallen', niv: '1F', g() { const a = rnd(2000, 9500), b = rnd(900, a - 400); return { q: `Reken uit.<div class="big-eq">${nl(a)} − ${nl(b)} = ?</div>`, ans: a - b, dots: true }; } },
  { dom: 'Getallen', niv: '1F', g() { const n = rnd(1050, 9949); return { q: `Rond <b>${nl(n)}</b> af op honderdtallen.`, ans: Math.round(n / 100) * 100, dots: true }; } },
  { dom: 'Getallen', niv: '1F', g() { const pr = rnd(105, 295) / 100, k = rnd(3, 6), [it, w] = pick([['pakken melk', 'melk'], ['bakjes aardbeien', 'aardbei'], ['broden', 'brood'], ['zakken peren', 'peer'], ['stukken kaas', 'kaas']]); return { q: `Je koopt ${k} ${it} van ${eur(pr)} per stuk. Hoeveel euro betaal je in totaal?`, ans: Math.round(k * pr * 100) / 100, pic: ['items', w, k, eur(pr)] }; } },
  { dom: 'Verhoudingen', niv: '1F', g() { const pr = pick([20, 40, 60, 80, 120]), pc = pick([10, 25, 50]), it = pick(['trui', 'skateboard', 'spelcomputer', 'jas']); return { q: `Een ${it} kost €${pr}. In de uitverkoop krijg je ${pc}% korting. Hoeveel euro betaal je?`, ans: pr * (100 - pc) / 100, pic: ['tag', pr, pc] }; } },
  { dom: 'Verhoudingen', niv: '1F', g() { const d = pick([3, 4, 5, 6, 8]), n = d * rnd(4, 12); return { q: `In de klas zitten ${n} kinderen. ${d === 4 ? 'Een kwart' : `1 op de ${d}`} van hen gaat op de fiets naar school. Hoeveel kinderen zijn dat?`, ans: n / d, pic: ['pic', 'fiets'] }; } },
  { dom: 'Meten & meetkunde', niv: '1F', g() { const m = pick([1.5, 2.5, 3.25, 0.75, 1.8]); return { q: `Hoeveel centimeter is ${fmt(m)} meter?`, ans: m * 100 }; } },
  { dom: 'Meten & meetkunde', niv: '1F', g() {
      const h = rnd(14, 19), mi = pick([15, 30, 45, 50]), dh = rnd(1, 2), dm = pick([10, 20, 25, 35, 40, 55]);
      const t = (hh, mm) => { hh += Math.floor(mm / 60); mm %= 60; return `${hh}.${pad2(mm)} uur`; };
      const ok = t(h + dh, mi + dm);
      return { q: `De film begint om ${h}.${pad2(mi)} uur en duurt ${dh} uur en ${dm} minuten. Hoe laat is de film afgelopen?`, pic: ['clock', h, mi], mc: [ok, t(h + dh, mi + dm + 10), t(h + dh + 1, mi + dm), t(h + dh, (mi + dm) % 60)].filter((x, i, a) => a.indexOf(x) === i), ansText: ok };
    } },
  { dom: 'Verbanden', niv: '1F', g() {
      const days = ['ma', 'di', 'wo', 'do', 'vr'], tp = days.map(() => rnd(-3, 14));
      const tbl = `<table class="dst-tbl"><tr><th>Dag</th>${days.map(d => `<th>${d}</th>`).join('')}</tr><tr><td>°C</td>${tp.map(x => `<td>${x < 0 ? '−' + -x : x}</td>`).join('')}</tr></table>`;
      return { q: `In de tabel staat de temperatuur om 12 uur 's middags.${tbl}Hoeveel graden verschil is er tussen de warmste en de koudste dag?`, ans: Math.max(...tp) - Math.min(...tp) };
    } },
  { dom: 'Getallen', niv: '1S', g() { const a = pick([0.75, 0.25, 1.5, 0.6, 2.5]), b = pick([240, 360, 480, 120, 80]); return { q: `Reken uit.<div class="big-eq">${fmt(a)} × ${b} = ?</div>`, ans: a * b }; } },
  { dom: 'Getallen', niv: '1S', g() { const a = rnd(20, 60) / 10; return { q: `Welk getal ligt precies in het midden tussen ${fmt(a)} en ${fmt(Math.round((a + 0.1) * 10) / 10)}?`, ans: Math.round((a + 0.05) * 100) / 100 }; } },
  { dom: 'Getallen', niv: '1S', g() { const t = rnd(-9, -2), up = rnd(5, 14); return { q: `'s Ochtends is het −${-t} °C. 's Middags is het ${up} graden warmer. Hoeveel graden is het dan?`, ans: t + up, pic: ['thermo', t] }; } },
  { dom: 'Getallen', niv: '1S', g() {
      const [q, a, w] = pick([['2/3 + 1/4', '11/12', ['3/7', '3/12', '8/12']], ['3/4 − 1/3', '5/12', ['2/1', '1/2', '4/7']], ['1/2 + 2/5', '9/10', ['3/7', '3/10', '1/10']], ['5/6 − 1/2', '1/3', ['4/4', '1/6', '3/4']], ['1/3 + 1/6', '1/2', ['2/9', '1/9', '2/3']]]);
      return { q: `Reken uit.<div class="big-eq">${q.replace(/(\d+)\/(\d+)/g, (_, x, y) => frac(x, y))} = ?</div>`, mc: [a, ...w], ansText: a };
    } },
  { dom: 'Verhoudingen', niv: '1S', g() { const p2 = pick([6, 10, 2, 3]), am = pick([300, 200, 500, 240]); return { q: `Voor pannenkoeken voor 4 personen heb je ${am} gram meel nodig. Hoeveel gram meel heb je nodig voor ${p2} personen?`, ans: am * p2 / 4 }; } },
  { dom: 'Verhoudingen', niv: '1S', g() { const o = pick([40, 80, 120, 200, 250]), pc = pick([5, 10, 15, 20, 25]), n = o * (100 + pc) / 100; return { q: `Een fiets kostte vorig jaar €${o}. Nu kost hij €${fmt(n)}. Met hoeveel procent is de prijs gestegen?`, ans: pc }; } },
  { dom: 'Verhoudingen', niv: '1S', g() { const km = pick([30, 45, 60, 90]), mi = pick([20, 30, 45]); return { q: `Een trein rijdt ${km} kilometer in ${mi} minuten. Hoeveel kilometer per uur rijdt de trein gemiddeld?`, ans: km * 60 / mi, pic: ['pic', 'trein'] }; } },
  { dom: 'Meten & meetkunde', niv: '1S', g() { const l = pick([7.5, 6.5, 8.5, 5.5]), b = pick([4, 6, 2]); return { q: `Een slaapkamer is ${fmt(l)} meter lang en ${b} meter breed. Hoeveel m² is de vloer?`, ans: l * b, pic: ['rect', l, b, 'm'] }; } },
  { dom: 'Meten & meetkunde', niv: '1S', g() { const [l, b, h] = pick([[20, 10, 15], [25, 20, 10], [30, 20, 10], [40, 25, 10]]); return { q: `Een doos is ${l} cm lang, ${b} cm breed en ${h} cm hoog. Hoeveel liter past er in de doos?`, ans: l * b * h / 1000, pic: ['box', l, b, h] }; } },
  { dom: 'Meten & meetkunde', niv: '1S', g() { const s = pick([25000, 50000, 100000]), cm = pick([2, 4, 6, 8]); return { q: `Op een kaart met schaal 1 : ${nl(s)} is de afstand tussen twee dorpen ${cm} cm. Hoeveel kilometer is dat in het echt?`, ans: cm * s / 100000, pic: ['map', cm] }; } },
  { dom: 'Verbanden', niv: '1S', g() { const c = Array.from({ length: 4 }, () => rnd(4, 9)); return { q: `Sem had vier toetsen. Hij haalde een ${c.join(', een ').replace(/, een (\d)$/, ' en een $1')}. Wat is zijn gemiddelde cijfer?`, ans: c.reduce((a, b) => a + b) / 4, pic: ['grades', ...c] }; } }
];

/* ---------- Taalverzorging ---------- */
const DST_TAAL = [
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Mijn broer … elke dag naar school.</i> (fietsen)', 'fietst', ['fiets', 'fietsd', 'fietsdt']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Gisteren … ik mijn fiets.</i> (poetsen)', 'poetste', ['poetsde', 'poetsten', 'poetstte']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>… jij morgen ook naar het feest?</i> (komen)', 'Kom', ['Komt', 'Komd', 'Kommen']],
  ['Werkwoordspelling', '1F', 'Welk woord moet op de stippen?<br><i>Vorige week … wij een spannend boek.</i> (lezen)', 'lazen', ['leesden', 'laasen', 'lasen']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Het verhaal werd door de juf …</i> (vertellen)', 'verteld', ['vertelt', 'verteldt', 'vertelld']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>De agent … de auto aan.</i> (aanhouden, nu)', 'houdt', ['houd', 'hout', 'houdd']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Wat … jij gisteren op die vraag?</i> (antwoorden)', 'antwoordde', ['antwoorde', 'antwoordden', 'antwoordt']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Het … pakketje ligt al bij de buren.</i> (bestellen)', 'bestelde', ['bestellde', 'besteld', 'bestelden']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>… jij ook opgehaald na de training?</i> (worden)', 'Word', ['Wordt', 'Wort', 'Worden']],
  ['Werkwoordspelling', '2F', 'Welk woord moet op de stippen?<br><i>Vorig jaar … mijn buren naar Utrecht.</i> (verhuizen)', 'verhuisden', ['verhuisde', 'verhuisten', 'verhuizden']],
  ['Spelling', '1F', 'Welk woord is goed geschreven?', 'cadeau', ['kado', 'cadoo', 'kadeau']],
  ['Spelling', '1F', 'Welk woord moet op de stippen?<br><i>Over de rivier liggen drie …</i> (brug)', 'bruggen', ['brugen', 'bruggens', 'brugs']],
  ['Spelling', '1F', 'Welk woord moet op de stippen?<br><i>Ze draagt een … jurk.</i> (rood)', 'rode', ['roode', 'rodde', 'roote']],
  ['Spelling', '1F', 'Welk woord is goed geschreven?', 'schoolbus', ['school bus', 'school-bus', 'schoolbuss']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'ideeën', ['ideëen', 'idee\'s', 'ideen']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?<br><i>Op het plein staan drie …</i>', 'auto\'s', ['autos', 'autoos', 'auto\'es']],
  ['Spelling', '2F', 'Welk woord is goed geschreven?', 'chauffeur', ['chauffeuur', 'sjoffeur', 'chaufeur']],
  ['Spelling', '2F', 'Welk woord moet op de stippen?<br><i>Lisa is de … van de klas.</i> (snel)', 'snelste', ['snelst', 'snelsten', 'snellste']],
  ['Interpunctie', '1F', 'Welke zin is goed geschreven?', 'Ga jij mee naar het zwembad?', ['Ga jij mee naar het zwembad.', 'ga jij mee naar het zwembad?', 'Ga jij mee, naar het zwembad?']],
  ['Interpunctie', '1F', 'Welke zin is goed geschreven?', 'In de zomer gaan we naar Frankrijk.', ['In de zomer gaan we naar frankrijk.', 'In de Zomer gaan we naar Frankrijk.', 'in de zomer gaan we naar Frankrijk.']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', 'Moeder vroeg: "Kom je eten?"', ['Moeder vroeg: "kom je eten?"', 'Moeder vroeg "Kom je eten"?', 'Moeder vroeg: Kom je eten?"']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', 'Als het morgen regent, blijven we binnen.', ['Als het morgen, regent blijven we binnen.', 'Als het morgen regent blijven, we binnen.', 'Als, het morgen regent blijven we binnen.']],
  ['Interpunctie', '2F', 'Welke zin is goed geschreven?', 'Op 4 mei herdenken we de doden.', ['Op 4 Mei herdenken we de doden.', 'op 4 mei herdenken we de doden.', 'Op 4 mei, herdenken we de doden.']],
  ['Grammatica', '1F', 'Wat is het onderwerp in deze zin?<br><i>Morgen gaat mijn grote broer naar Parijs.</i>', 'mijn grote broer', ['Morgen', 'naar Parijs', 'gaat']],
  ['Grammatica', '1F', 'Welk woord is een bijvoeglijk naamwoord?<br><i>De kleine hond blaft naar de postbode.</i>', 'kleine', ['hond', 'blaft', 'postbode']],
  ['Grammatica', '2F', 'Welk woord moet op de stippen?<br><i>Het meisje … naast mij zit, heet Fatima.</i>', 'dat', ['die', 'wat', 'wie']],
  ['Grammatica', '2F', 'Welk woord moet op de stippen?<br><i>Mijn zus is twee jaar ouder … ik.</i>', 'dan', ['als', 'als dat', 'dat']],
  ['Grammatica', '2F', 'Welke zin is goed?', 'Zij hebben de wedstrijd gewonnen.', ['Hun hebben de wedstrijd gewonnen.', 'Hen hebben de wedstrijd gewonnen.', 'Zij heeft de wedstrijd gewonnen.']],
  ['Grammatica', '2F', 'Welk woord moet op de stippen?<br><i>Alles … hij zei, was waar.</i>', 'wat', ['dat', 'die', 'wie']]
];

/* ---------- Lezen: eigen teksten in de stijl van de toets ---------- */
const DST_TEKSTEN = [
  { titel: 'Waarom trekken vogels weg?', soort: 'informatieve tekst', tekst: [
      'Elk najaar vertrekken miljoenen vogels uit Nederland naar het zuiden. Zwaluwen vliegen zelfs helemaal naar Afrika. Maar waarom doen ze dat eigenlijk?',
      'Veel mensen denken dat vogels vertrekken omdat het hier te koud wordt. Toch is de kou niet het grootste probleem. Een vogel kan zich met zijn veren goed warm houden. Het echte probleem is voedsel. Zwaluwen eten insecten, en in de winter zijn er hier bijna geen insecten.',
      'Vogels die wel hier blijven, zoals de koolmees, eten in de winter iets anders. Ze zoeken zaadjes en bessen. Daarom helpt het als mensen in de winter vogelvoer buiten hangen.',
      'In het voorjaar komen de trekvogels terug. Dan is er weer genoeg voedsel om jongen groot te brengen.'],
    v: [['Lezen: letterlijk', '1F', 'Waar vliegen zwaluwen in het najaar naartoe?', 'naar Afrika', ['naar het noorden', 'naar de koolmees', 'naar Nederland']],
      ['Lezen: letterlijk', '1F', 'Wat eten koolmezen in de winter?', 'zaadjes en bessen', ['insecten', 'vissen', 'gras']],
      ['Lezen: tekstverband', '2F', 'Alinea 2 begint met "Veel mensen denken…" en daarna staat "Toch…". Wat doet de schrijver hier?', 'Hij laat zien dat een veelgehoorde gedachte niet klopt.', ['Hij geeft een voorbeeld van een trekvogel.', 'Hij vat de hele tekst samen.', 'Hij vertelt wat er daarna gebeurt.']],
      ['Lezen: hoofdgedachte', '2F', 'Wat is de belangrijkste gedachte van deze tekst?', 'Vogels trekken weg omdat er in de winter te weinig voedsel is.', ['Vogels trekken weg omdat ze niet tegen de kou kunnen.', 'Alle vogels vliegen in de winter naar Afrika.', 'Mensen moeten vogelvoer buiten hangen.']]] },
  { titel: 'De nieuwe', soort: 'verhaal', tekst: [
      'Op maandag stond er een jongen naast de juf die niemand kende. "Dit is Amir," zei juf Ellen. "Hij komt uit Syrië en woont sinds kort in ons dorp."',
      'Amir keek naar de grond. Zijn handen zaten diep in zijn zakken. Toen de juf vroeg of hij iets over zichzelf wilde vertellen, schudde hij zijn hoofd.',
      'In de pauze stond hij alleen bij het hek. Noah liep naar hem toe met een bal. Hij zei niets, maar schopte de bal zachtjes naar Amir. Amir keek verbaasd op. Toen schopte hij de bal terug, zo hard dat hij over het hek vloog.',
      'Iedereen lachte, ook Amir. Vanaf die dag was het ijs gebroken.'],
    v: [['Lezen: letterlijk', '1F', 'Wie is de juf van de klas?', 'juf Ellen', ['juf Amir', 'juf Noah', 'Dat staat niet in de tekst.']],
      ['Lezen: interpreteren', '2F', 'Hoe voelt Amir zich waarschijnlijk op de eerste ochtend?', 'verlegen en onzeker', ['boos en jaloers', 'blij en trots', 'moe en ziek']],
      ['Lezen: woordbetekenis', '2F', 'Wat betekent "het ijs was gebroken"?', 'De spanning was weg en ze werden vrienden.', ['Het was die dag erg koud.', 'Er was iets kapotgegaan.', 'Amir mocht niet meer voetballen.']],
      ['Lezen: interpreteren', '2F', 'Waarom zegt Noah niets als hij de bal naar Amir schopt?', 'Met de bal laat hij zien dat Amir mag meedoen.', ['Noah is boos op Amir.', 'Noah mag van de juf niet praten.', 'Noah weet niet hoe Amir heet.']]] },
  { titel: 'Zo maak je een regenmeter', soort: 'instructie', tekst: [
      'Wil je weten hoeveel regen er valt? Met een regenmeter meet je het zelf. Je hebt nodig: een lege plastic fles, een schaar, een liniaal, tape en een paar steentjes.',
      'Stap 1. Knip de bovenkant van de fles eraf, ongeveer op een derde van de hoogte. Vraag een volwassene om te helpen.',
      'Stap 2. Leg de steentjes onderin de fles. Zo waait hij niet om.',
      'Stap 3. Zet de bovenkant omgekeerd in de fles, als een trechter. Plak hem vast met tape.',
      'Stap 4. Plak de liniaal aan de buitenkant, met de 0 boven de steentjes.',
      'Stap 5. Zet de regenmeter buiten op een open plek, niet onder een boom. Kijk elke dag op hetzelfde tijdstip hoeveel millimeter regen er is gevallen.'],
    v: [['Lezen: letterlijk', '1F', 'Wat doe je bij stap 2?', 'Je legt steentjes onderin de fles.', ['Je knipt de fles door.', 'Je plakt de liniaal vast.', 'Je zet de fles buiten.']],
      ['Lezen: letterlijk', '1F', 'Wat heb je NIET nodig?', 'een trechter uit de winkel', ['een schaar', 'een liniaal', 'tape']],
      ['Lezen: interpreteren', '2F', 'Waarom moet de regenmeter niet onder een boom staan?', 'Dan valt er minder regen in en klopt de meting niet.', ['Dan waait hij om.', 'Dan gaan vogels erin zitten.', 'Dan wordt het water te warm.']],
      ['Lezen: tekstdoel', '2F', 'Wat is het doel van deze tekst?', 'uitleggen hoe je iets maakt', ['de lezer overtuigen', 'een verhaal vertellen', 'informeren over het weer in Nederland']]] },
  { titel: 'Een kortere schooldag?', soort: 'mening (ingezonden brief)', tekst: [
      'Beste redactie,',
      'Ik vind dat de schooldag korter moet. Veel kinderen zitten van half negen tot drie uur in de klas. Aan het einde van de dag kunnen ze zich niet meer goed concentreren.',
      'Uit een onderzoek bleek dat kinderen in de middag minder onthouden dan in de ochtend. Bovendien hebben kinderen tijd nodig om te sporten, te spelen en buiten te zijn. Dat is ook goed voor hun gezondheid.',
      'Sommige mensen zeggen dat kinderen dan te weinig leren. Maar het gaat niet om hoeveel uur je in de klas zit. Het gaat erom hoe goed je die uren gebruikt.',
      'Groeten, Lotte (12 jaar)'],
    v: [['Lezen: letterlijk', '1F', 'Wat vindt Lotte?', 'De schooldag moet korter.', ['De schooldag moet langer.', 'Kinderen moeten meer sporten op school.', 'De pauze moet langer.']],
      ['Lezen: argumenten', '2F', 'Welk argument gebruikt Lotte?', 'Kinderen onthouden in de middag minder.', ['Juffen en meesters zijn ook moe.', 'Kinderen hebben te veel huiswerk.', 'Op school is het te druk.']],
      ['Lezen: feit of mening', '2F', 'Welke zin is een mening?', 'Ik vind dat de schooldag korter moet.', ['Veel kinderen zitten van half negen tot drie uur in de klas.', 'Lotte is 12 jaar.', 'De brief is gestuurd naar de redactie.']],
      ['Lezen: tekstverband', '2F', 'Wat doet Lotte in de vierde alinea ("Sommige mensen zeggen…")?', 'Ze noemt een tegenargument en reageert erop.', ['Ze geeft een nieuw voorbeeld.', 'Ze vat haar brief samen.', 'Ze stelt een vraag aan de lezer.']]] },
  { titel: 'Zwembad De Golf', soort: 'tabel en informatie', tekst: [
      '<table class="dst-tbl"><tr><th>Dag</th><th>Vrij zwemmen</th><th>Banenzwemmen</th></tr><tr><td>maandag</td><td>gesloten</td><td>7.00 – 9.00</td></tr><tr><td>woensdag</td><td>13.00 – 17.00</td><td>7.00 – 9.00</td></tr><tr><td>zaterdag</td><td>10.00 – 16.00</td><td>geen</td></tr><tr><td>zondag</td><td>11.00 – 15.00</td><td>8.00 – 10.00</td></tr></table>',
      'Prijzen: kind (tot 12 jaar) €4,50 · volwassene €6,00 · gezinskaart (2 volwassenen en maximaal 3 kinderen) €18,00.',
      'Let op: in de herfstvakantie zijn de openingstijden anders. Kijk op de website. Wijzigingen onder voorbehoud.'],
    v: [['Lezen: informatie zoeken', '1F', 'Op welke dag is er geen banenzwemmen?', 'zaterdag', ['maandag', 'woensdag', 'zondag']],
      ['Lezen: informatie zoeken', '1F', 'Hoe laat begint vrij zwemmen op woensdag?', '13.00 uur', ['7.00 uur', '10.00 uur', '11.00 uur']],
      ['Lezen: informatie verwerken', '2F', 'Twee ouders gaan met hun drie kinderen van 6, 9 en 11 jaar zwemmen. Wat is het goedkoopst?', 'een gezinskaart van €18,00', ['losse kaartjes', 'Het kost allebei evenveel.', 'Dat kun je niet uitrekenen.']],
      ['Lezen: woordbetekenis', '2F', 'Wat betekent "wijzigingen onder voorbehoud"?', 'De tijden kunnen nog veranderen.', ['De tijden veranderen nooit.', 'Je moet vooraf betalen.', 'Je moet je eerst aanmelden.']]] }
];

const DST_TIPS = {
  'Getallen': ['bewerkingen', 'grotegetallen', 'komma'], 'Verhoudingen': ['procenten', 'breuken'], 'Meten & meetkunde': ['meten', 'oppervlakte'], 'Verbanden': ['verhaal'],
  'Werkwoordspelling': ['dt'], 'Spelling': ['moeilijk', 'klanken'], 'Interpunctie': ['hoofdletters'], 'Grammatica': ['zinsdelen', 'woordsoort'], lezen: ['lezen']
};
const ADVIES = [[.9, 'vwo'], [.8, 'havo/vwo'], [.68, 'havo'], [.56, 'vmbo-gt/havo'], [.46, 'vmbo-gt'], [.36, 'vmbo-kader'], [0, 'vmbo-basis']];

/* leesvragen in drie groepen, zoals leesvaardigheid meestal wordt beschreven */
const LEESGROEP = { 'letterlijk': 'Letterlijk begrijpen', 'informatie zoeken': 'Letterlijk begrijpen', 'interpreteren': 'Interpreteren', 'woordbetekenis': 'Interpreteren', 'informatie verwerken': 'Interpreteren', 'feit of mening': 'Interpreteren', 'argumenten': 'Interpreteren', 'tekstverband': 'Tekststructuur en doel', 'hoofdgedachte': 'Tekststructuur en doel', 'tekstdoel': 'Tekststructuur en doel' };
const domName = d => d.startsWith('Lezen: ') ? LEESGROEP[d.slice(7)] || d.slice(7) : d;
const Dst = {
  data(p) { p.dst = p.dst || { run: null, hist: [] }; return p.dst; },
  newRun(p) {
    const d = this.data(p), id = Date.now().toString(36);
    d.run = { id, started: today(), parts: {} };
    Store.save(); return d.run;
  },
  /* Afwisseling: vragen die je kort geleden had komen pas later terug. Per profiel onthouden. */
  fresh(list, key, seen, n) {
    const pos = k => { const i = seen.indexOf(k); return i < 0 ? -1 : i; };
    return shuffle(list.slice()).sort((x, y) => pos(key(x)) - pos(key(y))).slice(0, n);
  },
  remember(p, kind, keys) { const d = this.data(p); d.seen = d.seen || {}; const old = (d.seen[kind] || []).filter(k => !keys.includes(k)); d.seen[kind] = old.concat(keys).slice(-150); },
  makeItems(part, p = Store.profile) {
    const d = this.data(p), seen = (d.seen = d.seen || {});
    if (part === 'rekenen') {
      const idx = DST_REKEN.map((x, i) => i), sk = seen.reken || [];
      const one = this.fresh(idx.filter(i => DST_REKEN[i].niv === '1F'), i => i, sk, 8), two = this.fresh(idx.filter(i => DST_REKEN[i].niv === '1S'), i => i, sk, 8);
      this.remember(p, 'reken', [...one, ...two]);
      return [...shuffle(one), ...shuffle(two)].map(i => DST_REKEN[i]).map(x => { const r = x.g(); const base = { dom: x.dom, niv: x.niv, q: r.q, ...(r.pic ? { pic: r.pic } : {}) }; return r.mc ? { ...base, type: 'mc', options: shuffle(r.mc), answer: r.ansText } : { ...base, type: 'open', answer: fmt(r.ans), numeric: true, stripDots: !!r.dots }; });
    }
    if (part === 'taal') {
      const sk = seen.taal || [], quota = { Werkwoordspelling: 5, Spelling: 3, Interpunctie: 5, Grammatica: 3 }, out = [];
      Object.entries(quota).forEach(([dom, n]) => {
        const pool = DST_TAAL.filter(x => x[0] === dom), n1 = Math.floor(n / 2);
        let pickd = this.fresh(pool.filter(x => x[1] === '1F'), x => x[2] + x[3], sk, n1);
        pickd = pickd.concat(this.fresh(pool.filter(x => x[1] !== '1F'), x => x[2] + x[3], sk, n - pickd.length));
        if (pickd.length < n) pickd = pickd.concat(this.fresh(pool.filter(x => !pickd.includes(x)), x => x[2] + x[3], sk, n - pickd.length));
        out.push(...pickd);
      });
      this.remember(p, 'taal', out.map(x => x[2] + x[3]));
      const sorted = [...out.filter(x => x[1] === '1F'), ...out.filter(x => x[1] !== '1F')];
      return sorted.map(([dom, niv, q, a, w, pic]) => ({ dom, niv, type: 'mc', q, answer: a, options: shuffle([a, ...shuffle(w).slice(0, 3)]), ...(pic ? { pic } : {}) }));
    }
    const ts = this.fresh(DST_TEKSTEN.map((t, i) => i), i => DST_TEKSTEN[i].titel, seen.lezen || [], 3);
    this.remember(p, 'lezen', ts.map(i => DST_TEKSTEN[i].titel));
    return ts.flatMap(ti => DST_TEKSTEN[ti].v.map(([dom, niv, q, a, w]) => ({ dom, niv, type: 'mc', q, answer: a, options: shuffle([a, ...w]), text: ti })));
  },
  part(p, id) {
    const d = this.data(p); if (!d.run) this.newRun(p);
    const r = d.run; if (!r.parts[id]) { r.parts[id] = { items: this.makeItems(id, p), ans: [], done: false, secs: 0 }; Store.save(); }
    return r.parts[id];
  },
  grade(pt) {
    const res = { r: 0, n: pt.items.length, niv: {}, dom: {} };
    pt.items.forEach((q, i) => {
      const ok = pt.ans[i] != null && pt.ans[i] !== '' && isCorrect(q, pt.ans[i]);
      if (ok) res.r++;
      const lv = q.niv === '1F' ? '1F' : 'hoog'; res.niv[lv] = res.niv[lv] || [0, 0]; res.niv[lv][1]++; if (ok) res.niv[lv][0]++;
      const dm = domName(q.dom); res.dom[dm] = res.dom[dm] || [0, 0]; res.dom[dm][1]++; if (ok) res.dom[dm][0]++;
    });
    return res;
  },
  /* referentieniveau als indicatie: 1F beheerst bij ±70% goed op de 1F-vragen; 2F/1S als daarnaast ±65% van de moeilijkere vragen goed is */
  level(g, top) {
    const f1 = g.niv['1F'] ? g.niv['1F'][0] / g.niv['1F'][1] : 0, f2 = g.niv.hoog ? g.niv.hoog[0] / g.niv.hoog[1] : 0;
    return f1 >= .7 && f2 >= .65 ? top : f1 >= .7 ? '1F' : '<1F';
  },
  finishRun(p) {
    const d = this.data(p), r = d.run; if (!r || !DST_PARTS.every(x => r.parts[x.id]?.done)) return null;
    const per = {}; DST_PARTS.forEach(x => { const g = this.grade(r.parts[x.id]); per[x.id] = { r: g.r, n: g.n, niv: g.niv, dom: g.dom, lvl: this.level(g, x.top), secs: r.parts[x.id].secs }; });
    const tot = DST_PARTS.reduce((a, x) => a + per[x.id].r / per[x.id].n, 0) / DST_PARTS.length;
    const adv = ADVIES.find(([min]) => tot >= min)[1];
    const res = { id: r.id, d: today(), per, tot: Math.round(tot * 100), adv, items: Object.fromEntries(DST_PARTS.map(x => [x.id, { items: r.parts[x.id].items, ans: r.parts[x.id].ans }])) };
    d.hist = d.hist.filter(h => h.id !== r.id).concat([res]).slice(-6);
    d.run = null; Store.save();
    return res;
  },
  latest(p) { const h = this.data(p).hist; return h[h.length - 1] || null; }
};

/* ================= schermen ================= */
App.vDoorstroom = function (m, a, b) {
  const p = Store.profile, d = Dst.data(p);
  if (a === 'rapport') return this.vDstRapport(m, b);
  if (a === 'nakijken') return this.vDstNakijken(m, b);
  if (DST_PARTS.some(x => x.id === a)) return this.vDstRun(m, a);
  if (a === 'nieuw') { Dst.newRun(p); return this.go('#/doorstroom'); }
  const r = d.run, last = Dst.latest(p);
  const status = x => { const pt = r && r.parts[x.id]; if (!pt) return ['Nog niet begonnen', 'Start']; if (pt.done) return ['Ingeleverd', 'Bekijk']; const n = pt.ans.filter(v => v != null && v !== '').length; return [`Bezig: ${n} van ${pt.items.length} beantwoord`, 'Verder']; };
  m.innerHTML = `${head('Doorstroomtoets oefenen', 'Groep 8 · lezen, taalverzorging en rekenen', `<span class="bh-emo">${Ico.diploma}</span>`, '#1e3a8a')}
    <div class="panel dst-rules"><h3>Zo werkt de toets</h3>
      <ul class="checks">
        <li>In groep 8 maak je in februari de <b>doorstroomtoets</b>. Je school kiest welke toets, bijvoorbeeld die van Cito.</li>
        <li>Er zijn drie onderdelen: <b>Lezen</b>, <b>Taalverzorging</b> en <b>Rekenen</b>. Je mag ze op verschillende momenten maken.</li>
        <li>Binnen een onderdeel mag je heen en terug bladeren en je antwoorden nog veranderen.</li>
        <li>Je ziet pas na het inleveren wat goed en fout was. Er is geen joker en geen hulp.</li>
        <li>Bij rekenen mag je kladpapier gebruiken, maar geen rekenmachine.</li>
        <li>Er loopt een klok mee. Probeer binnen de tijd te blijven, maar raak niet in paniek. Word je onrustig van de klok? Zet hem dan hieronder uit.</li>
      </ul>
      <label class="toggle dst-klok"><input type="checkbox" id="dklok" ${d.klok === false ? '' : 'checked'}> Klok laten zien tijdens de toets</label>
      <p class="muted">Dit is een oefentoets van Slimzy met eigen vragen in de stijl van de echte toets. De uitslag is een indicatie, geen officiële uitslag. Aan deze oefentoets en de uitslag kunnen geen rechten worden ontleend.</p></div>
    <div class="dst-parts">${DST_PARTS.map(x => { const [s, btn] = status(x); return `<a class="dst-part" href="#/doorstroom/${x.id}" style="--c:${x.color}"><span class="dp-ic">${x.icon}</span><span class="dp-txt"><b>${x.name}</b><small>${x.desc} · ${x.min} minuten</small><em>${s}</em></span><span class="go">${btn}</span></a>`; }).join('')}</div>
    ${last ? `<a class="btn primary big block" href="#/doorstroom/rapport">Bekijk het rapport van ${new Date(last.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}</a>` : ''}
    ${r && Object.keys(r.parts).length ? `<button class="btn block dst-reset" id="dnew">Opnieuw beginnen met nieuwe vragen</button>` : ''}`;
  $('#dklok', m).onchange = e => { d.klok = e.target.checked; Store.save(); toast(d.klok ? 'De klok staat aan' : 'De klok staat uit. De tijd wordt wel bijgehouden voor het rapport.'); };
  const nw = $('#dnew', m); if (nw) nw.onclick = async () => { if (await ask('Opnieuw beginnen? De antwoorden van deze oefentoets gaan verloren.', 'Opnieuw', 'Annuleren')) { Dst.newRun(p); this.route(); } };
};

App.vDstRun = function (m, id) {
  const p = Store.profile, P = DST_PARTS.find(x => x.id === id), pt = Dst.part(p, id);
  if (pt.done) return this.vDstNakijken(m, id);
  let i = Math.max(0, pt.ans.findIndex((v, k) => v == null || v === '')); if (i < 0 || i >= pt.items.length) i = 0;
  const answered = () => pt.items.filter((_, k) => pt.ans[k] != null && pt.ans[k] !== '').length;
  const klok = () => Dst.data(p).klok !== false;
  const draw = () => {
    const q = pt.items[i], left = P.min * 60 - pt.secs, T = q.text != null ? DST_TEKSTEN[q.text] : null;
    m.innerHTML = `<div class="dst-run" style="--c:${P.color}">
      <div class="dst-top"><a class="round-btn" href="#/doorstroom" aria-label="Pauzeren">${Art.icons.kruis}</a><b>${P.icon} ${P.name}</b><button class="dst-time ${left <= 0 && klok() ? 'over' : ''} ${klok() ? '' : 'off'}" id="dtime" aria-label="Klok aan of uit">${klok() ? `${Slim.mmss(Math.abs(left) * 1000)}${left <= 0 ? ' over tijd' : ''}` : 'Klok uit'}</button></div>
      ${T ? `<details class="panel dst-text" ${SS.get('dsttxt') === '0' ? '' : 'open'} id="dtxt"><summary><b>${T.titel}</b> <small>${T.soort}</small></summary>${T.pic ? `<div class="dst-tpic">${Pic(T.pic)}</div>` : ''}${T.tekst.map(x => x.startsWith('<') ? x : `<p>${x}</p>`).join('')}</details>` : ''}
      <div class="panel dst-q"><div class="dst-num">Vraag ${i + 1} van ${pt.items.length}</div>${q.pic ? DstPic(q.pic) : ''}<div class="dst-qt">${q.q}</div>
        ${q.type === 'mc' ? `<div class="dst-opts">${q.options.map((o, k) => `<button class="dst-opt ${pt.ans[i] === o ? 'on' : ''}" data-v="${esc(o)}"><span class="k">${'ABCD'[k]}</span><span>${renderOpt(o)}</span></button>`).join('')}</div>`
          : `<div class="dst-open"><input id="dans" inputmode="decimal" autocomplete="off" placeholder="Typ je antwoord" value="${esc(pt.ans[i] || '')}"><small>Gebruik een komma voor kommagetallen, bijvoorbeeld 2,5.</small></div>`}</div>
      <div class="dst-nav"><button class="btn" id="dprev" ${i === 0 ? 'disabled' : ''}>Vorige</button><button class="btn primary" id="dnext">${i === pt.items.length - 1 ? 'Naar inleveren' : 'Volgende'}</button></div>
      <div class="dst-grid">${pt.items.map((_, k) => `<button class="${k === i ? 'cur' : ''} ${pt.ans[k] != null && pt.ans[k] !== '' ? 'done' : ''}" data-k="${k}">${k + 1}</button>`).join('')}</div>
      <button class="btn good big block" id="dsubmit">Inleveren (${answered()} van ${pt.items.length} beantwoord)</button></div>`;
    const save = () => Store.save();
    $$('.dst-opt', m).forEach(b => b.onclick = () => { pt.ans[i] = b.dataset.v; Sound.click(); save(); $$('.dst-opt', m).forEach(x => x.classList.toggle('on', x === b)); refresh(); });
    const inp = $('#dans', m); if (inp) inp.oninput = () => { pt.ans[i] = inp.value.trim(); save(); refresh(); };
    const go = k => { i = clamp(k, 0, pt.items.length - 1); draw(); scrollTo(0, 0); };
    $('#dprev', m).onclick = () => go(i - 1);
    $('#dnext', m).onclick = () => i === pt.items.length - 1 ? $('#dsubmit', m).scrollIntoView({ behavior: 'smooth', block: 'center' }) : go(i + 1);
    $$('.dst-grid button', m).forEach(b => b.onclick = () => go(+b.dataset.k));
    $('#dtime', m).onclick = () => { const d = Dst.data(p); d.klok = !klok(); Store.save(); Sound.click(); draw(); };
    const tx = $('#dtxt', m); if (tx) tx.ontoggle = () => SS.set('dsttxt', tx.open ? '1' : '0');
    $('#dsubmit', m).onclick = async () => {
      const open = pt.items.length - answered();
      if (!await ask(open ? `Je hebt nog ${open} ${open === 1 ? 'vraag' : 'vragen'} niet beantwoord. Toch inleveren?` : `${P.name} inleveren? Daarna kun je je antwoorden niet meer veranderen.`, 'Inleveren', 'Nog even kijken')) return;
      pt.done = true; Store.save(); Sound.win();
      const res = Dst.finishRun(p);
      if (res) { App.addReward(60, 200); App.checkBadges(); this.go('#/doorstroom/rapport'); }
      else { toast(`${P.name} ingeleverd! Maak ook de andere onderdelen.`); this.go('#/doorstroom'); }
    };
    this.say = btn => { const t = T ? T.tekst.filter(x => !x.startsWith('<')).join(' ') + '. ' : ''; Speech.speak(q.q + (q.options ? '. ' + q.options.join('. ') : ''), 'nl-NL', .9, btn); };
  };
  const refresh = () => { const s = $('#dsubmit', m); if (s) s.textContent = `Inleveren (${answered()} van ${pt.items.length} beantwoord)`; $$('.dst-grid button', m).forEach((b, k) => b.classList.toggle('done', pt.ans[k] != null && pt.ans[k] !== '')); };
  draw();
  const iv = setInterval(() => { if (document.visibilityState !== 'visible') return; pt.secs++; if (pt.secs % 10 === 0) Store.save(true); const left = P.min * 60 - pt.secs, el = $('#dtime', m); if (el && klok()) { el.textContent = Slim.mmss(Math.abs(left) * 1000) + (left <= 0 ? ' over tijd' : ''); el.classList.toggle('over', left <= 0); } if (left === 0 && klok()) toast('De oefentijd is om. Rond rustig af en lever in.', 4000); }, 1000);
  this.cleanup = () => { clearInterval(iv); Store.save(); };
};

App.vDstNakijken = function (m, id) {
  const p = Store.profile, P = DST_PARTS.find(x => x.id === id), last = Dst.latest(p);
  const src = Dst.data(p).run?.parts[id]?.done ? Dst.data(p).run.parts[id] : last && last.items[id];
  if (!P || !src) return this.go('#/doorstroom');
  m.innerHTML = `${head(`Nakijken: ${P.name}`, 'Groen is goed, rood is fout. Lees bij fouten het goede antwoord.', `<span class="bh-emo">${P.icon}</span>`, P.color, '#/doorstroom')}
    ${src.items.map((q, k) => { const a = src.ans[k], ok = a != null && a !== '' && isCorrect(q, a); return `<div class="panel dst-check ${ok ? 'ok' : 'nok'}">
      <div class="dst-num">Vraag ${k + 1} · ${q.dom.replace(/^Lezen: /, '')} · niveau ${q.niv}</div>${q.text != null ? `<small class="muted">Bij de tekst "${DST_TEKSTEN[q.text].titel}"</small>` : ''}
      ${q.pic ? DstPic(q.pic) : ''}<div class="dst-qt">${q.q}</div>
      <p>Jouw antwoord: <b>${a ? renderOpt(a) : '—'}</b> ${ok ? `<span class="ok-mark">${Ico.mini('check')} goed</span>` : `<br>Goed antwoord: <b>${renderOpt(q.answer)}</b>`}</p>${!ok ? Explain.add({ type: 'input', q: q.q, answer: q.answer }).explain ? `<div class="explain">${Explain.add({ type: 'input', q: q.q, answer: q.answer }).explain}</div>` : '' : ''}</div>`; }).join('')}`;
};

App.vDstRapport = function (m) {
  const p = Store.profile, res = Dst.latest(p);
  if (!res) return this.go('#/doorstroom');
  const hist = Dst.data(p).hist, lvlTxt = { '<1F': 'Nog niet 1F', '1F': '1F', '2F': '2F', '1S': '1S' };
  const lvlExpl = { '<1F': 'het basisniveau is nog niet gehaald', '1F': 'het basisniveau (fundamenteel) is gehaald', '2F': 'het streefniveau voor taal is gehaald', '1S': 'het streefniveau voor rekenen is gehaald' };
  const doms = []; DST_PARTS.forEach(x => Object.entries(res.per[x.id].dom).forEach(([d, [r, n]]) => doms.push({ part: x, d, r, n, pc: r / n })));
  const weak = doms.filter(x => x.pc < .6 && x.n >= 2).sort((a, b) => a.pc - b.pc), strong = doms.filter(x => x.pc >= .8 && x.n >= 2).sort((a, b) => b.pc - a.pc);
  const tipTopics = uniq(weak.flatMap(w => DST_TIPS[w.part.id === 'lezen' ? 'lezen' : w.d] || [])).filter(t => TOPIC[t]).slice(0, 5);
  const ladder = ['vmbo-basis', 'vmbo-kader', 'vmbo-gt', 'vmbo-gt/havo', 'havo', 'havo/vwo', 'vwo'];
  m.innerHTML = `${head('Rapport doorstroomtoets (oefening)', `${esc(p.name)} · gemaakt op ${new Date(res.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}`, `<span class="bh-emo">${Ico.diploma}</span>`, '#1e3a8a', '#/doorstroom')}
    <div class="panel dst-rep">
      <div class="rep-head"><div><small>Indicatie toetsadvies</small><b class="rep-adv">${res.adv}</b></div><div><small>Totaal goed</small><b>${res.tot}%</b></div></div>
      <div class="rep-ladder">${ladder.map(l => `<span class="${l === res.adv ? 'on' : ''}">${l}</span>`).join('')}</div>
      <h3>Referentieniveaus per onderdeel</h3>
      <p class="muted">De toets meet welk niveau je kind beheerst. <b>1F</b> is het basisniveau dat bijna alle kinderen aan het eind van groep 8 halen. <b>2F</b> (taal) en <b>1S</b> (rekenen) zijn het streefniveau.</p>
      ${DST_PARTS.map(x => { const r = res.per[x.id], steps = ['<1F', '1F', x.top], at = steps.indexOf(r.lvl); return `<div class="rep-part" style="--c:${x.color}">
        <div class="rp-top"><b>${x.icon} ${x.name}</b><span>${r.r} van de ${r.n} goed · ${Slim.mmss(r.secs * 1000)} min</span></div>
        <div class="rp-steps">${steps.map((s, k) => `<span class="${k <= at ? 'on' : ''}">${lvlTxt[s]}</span>`).join('')}</div>
        <p class="rp-lvl">Indicatie: <b>${lvlTxt[r.lvl]}</b>, ${lvlExpl[r.lvl]}.</p>
        <div class="rp-doms">${Object.entries(r.dom).map(([d, [a, n]]) => `<div class="hbar"><span>${d}</span><div class="track"><div style="width:${a / n * 100}%;background:${x.color}"></div></div><b>${a}/${n}</b></div>`).join('')}</div>
        <a class="rp-link" href="#/doorstroom/nakijken/${x.id}">Antwoorden nakijken →</a></div>`; }).join('')}
    </div>
    <div class="panel"><h3>Sterke punten</h3>${strong.length ? `<ul>${strong.slice(0, 5).map(x => `<li><b>${x.d}</b> (${x.part.name}): ${x.r} van de ${x.n} goed</li>`).join('')}</ul>` : '<p class="muted">Nog geen onderdelen met 80% of meer goed.</p>'}
      <h3>Hier valt winst te halen</h3>${weak.length ? `<ul>${weak.slice(0, 5).map(x => `<li><b>${x.d}</b> (${x.part.name}): ${x.r} van de ${x.n} goed</li>`).join('')}</ul>` : '<p class="muted">Geen opvallende zwakke punten. Knap!</p>'}</div>
    <div class="panel wr-tip"><h3>Advies</h3>
      <p>${res.tot >= 80 ? `${esc(p.name)} is goed voorbereid. Blijf af en toe oefenen om het niveau vast te houden, vooral met teksten lezen onder tijdsdruk.` : res.tot >= 56 ? `${esc(p.name)} is op de goede weg. Met gericht oefenen op de onderdelen hierboven is er nog winst te halen.` : `${esc(p.name)} heeft nog wat extra oefening nodig. Oefen een paar keer per week kort, liefst 15 tot 20 minuten, en begin met de basis (1F-vragen).`}</p>
      ${tipTopics.length ? `<p><b>Oefen in Slimzy:</b></p><div class="chips">${tipTopics.map(t => `<a class="chipbtn" href="#/play/${t}">${TOPIC[t].name}</a>`).join('')}${weak.some(w => w.part.id === 'lezen') ? '<a class="chipbtn" href="#/lezen">Leeshoek</a>' : ''}</div>` : ''}
      <p><b>Goed om te weten:</b> is het toetsadvies van de echte doorstroomtoets hoger dan het schooladvies, dan moet de school het schooladvies opnieuw bekijken. Het schooladvies kan dan omhoog, nooit omlaag.</p></div>
    ${hist.length > 1 ? `<div class="panel"><h3>Ontwikkeling</h3>${hist.map(h => `<div class="hist-row"><span>${new Date(h.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</span><div class="track"><div style="width:${h.tot}%"></div></div><b>${h.tot}% · ${h.adv}</b></div>`).join('')}</div>` : ''}
    <div class="panel"><p class="muted"><b>Let op:</b> dit is een oefenrapport van Slimzy, geen officiële uitslag van Cito of een andere toetsaanbieder. De echte toets gebruikt andere vragen en een eigen berekening. Gebruik dit rapport om te zien waar je kind staat en wat het nog kan oefenen. Aan dit rapport en het indicatieve toetsadvies kunnen geen rechten worden ontleend.</p>
      <div class="row center"><button class="btn" id="dprint">Rapport afdrukken</button><a class="btn primary" href="#/doorstroom">Terug</a></div></div>`;
  $('#dprint', m).onclick = () => print();
};

/* op de kaart (groep 7 en 8) en in het ouderportaal */
const _homeD = App.vHome;
App.vHome = function (m) {
  _homeD.call(this, m);
  const p = Store.profile, side = $('.home-side', m); if (!side || p.group < 7) return;
  const r = Dst.data(p).run, n = r ? Object.values(r.parts).filter(x => x.done).length : 0;
  const card = `<a class="quest small dst-card" href="#/doorstroom">${emo(Ico.diploma)}<span class="q-txt"><b>Doorstroomtoets oefenen</b><small>${r && Object.keys(r.parts).length ? `${n} van de 3 onderdelen ingeleverd` : 'Lezen, taalverzorging en rekenen, met rapport'}</small></span></a>`;
  const t = $('a[href="#/toets"]', side); if (t) t.insertAdjacentHTML('beforebegin', card); else side.insertAdjacentHTML('beforeend', card);
};
const _parentsD = App.vParents;
App.vParents = function (m) {
  _parentsD.call(this, m);
  if (!this.parentOk) return;
  const p = Store.profile, res = Dst.latest(p), wr = $('.week-rep', m); if (!wr || (p.group < 7 && !res)) return;
  wr.insertAdjacentHTML('afterend', `<div class="panel"><h3>Doorstroomtoets (oefening)</h3>
    ${res ? `<p>Laatste oefentoets (${new Date(res.d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}): <b>${res.tot}%</b> goed · indicatie toetsadvies <b>${res.adv}</b></p>
      <div class="chips">${DST_PARTS.map(x => `<span class="chipbtn">${x.name}: ${{ '<1F': 'nog niet 1F' }[res.per[x.id].lvl] || res.per[x.id].lvl}</span>`).join('')}</div>
      <a class="btn primary block" href="#/doorstroom/rapport">Volledig rapport bekijken</a><p class="muted small">Dit is een oefening van Slimzy. Aan de uitslag kunnen geen rechten worden ontleend.</p>` : `<p class="muted">${esc(p.name)} heeft nog geen oefentoets gemaakt. Je vindt hem op de kaart onder "Doorstroomtoets oefenen".</p>`}</div>`);
};

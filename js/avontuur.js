/* Slimzy – Avonturenkaart met verhaal
   Olli en het kind zoeken de vijf scherven van de Kennisster, die de Mopperwolk kapot heeft geblazen.
   Vijf werelden (een per vak) met elk zes hoofdstukken. Elk hoofdstuk: een stukje verhaal (voorlezen kan)
   en een missie met vragen voor de eigen groep. Per dag gaan er twee hoofdstukken open, zodat je morgen
   weer verder wilt. Na de laatste scherf begint een nieuwe, moeilijkere ronde. */
const Avontuur = (() => {
  const PER_DAG = 2;
  const W = [
    { s: 'rekenen', naam: 'De Rekenrots', kleur: '#ff7a59', licht: '#ffe6dc', hs: [
      ['Het pad naar de rots', 'We staan aan de voet van de Rekenrots. Een stenen poort laat alleen kinderen door die goed kunnen rekenen. Laat maar zien wat je kunt, {n}!'],
      ['De wiebelbrug', 'Een oude touwbrug hangt over een diepe kloof. Op elke plank staat een som. Alleen goede antwoorden houden de brug stevig.'],
      ['De grot van de getallen', 'In de grot glinsteren getallen op de muren. Een vleermuis fluistert: "Los mijn raadsels op, dan wijs ik je de weg."'],
      ['De klimwand', 'Om hoger te komen moeten we klimmen. Elke greep is een som. Hou je goed vast, {n}!'],
      ['De Mopperwolk!', 'Daar is de Mopperwolk! Hij blaast koude wind en moppert: "Rekenen is saai!" Laat hem zien dat dat niet waar is.'],
      ['De top van de rots', 'Boven op de rots ligt iets te schitteren. Het is de eerste scherf van de Kennisster! Nog één opdracht en hij is van jou.']] },
    { s: 'taal', naam: 'Het Letterbos', kleur: '#4c9aff', licht: '#e1eeff', hs: [
      ['Het fluisterende bos', 'In het Letterbos kunnen de bomen praten. Maar door de Mopperwolk zijn hun woorden door elkaar geraakt. Help jij ze?'],
      ['De woordenbeek', 'Over de beek liggen stapstenen met woorden. Kies steeds het goede antwoord, anders word je nat!'],
      ['Het huis van professor Oehoe', 'Mijn oom, professor Oehoe, woont in deze holle boom. Hij heeft een stapel boeken vol vragen voor je klaargelegd.'],
      ['Het verdwaalde eekhoorntje', 'Een eekhoorntje is zijn eikels kwijt. Bij elk goed antwoord vinden we er eentje terug.'],
      ['De Mopperwolk!', 'De Mopperwolk laat het regenen op de bladeren. "Taal is niks!" bromt hij. Jij weet wel beter, {n}.'],
      ['De open plek', 'Tussen de bomen gloeit de tweede scherf. De bomen ruisen zachtjes: "Dank je wel, {n}!"']] },
    { s: 'spelling', naam: 'Het Spellingmoeras', kleur: '#a259ff', licht: '#efe3ff', hs: [
      ['De mistige rand', 'Het Spellingmoeras is grijs en mistig. Woorden die verkeerd geschreven zijn, zakken hier weg in de modder.'],
      ['De kikkerkoning', 'Een kikker met een kroontje kwaakt: "Schrijf mijn woorden goed, dan mag je over mijn waterlelies springen."'],
      ['De twee bruggen', 'Hier liggen twee bruggen naast elkaar. Maar één is stevig. Kies telkens het goed geschreven woord!'],
      ['Het lichtjespad', 'Vuurvliegjes lichten op bij elk goed geschreven woord. Zo vinden we de weg door de mist.'],
      ['De Mopperwolk!', 'De Mopperwolk maakt de mist nog dikker. "Spelling is veel te moeilijk!" Laat hem zien dat jij het kunt.'],
      ['Het eilandje in het moeras', 'Op een klein eilandje schittert de derde scherf. Kijk, de mist trekt al op!']] },
    { s: 'engels', naam: 'De Engelse Eilanden', kleur: '#00b894', licht: '#d8f6ee', hs: [
      ['Aan boord!', 'We stappen op een bootje naar de Engelse Eilanden. Kapitein Polly de papegaai spreekt alleen Engels. "Welcome aboard!"'],
      ['Op zee', 'De golven klotsen tegen de boot. Polly roept Engelse woorden. Weet jij wat ze betekenen?'],
      ['Het markteiland', 'Op de markt verkopen ze fruit, vis en kleren. Maar alles staat in het Engels. Kun jij de boodschappen doen?'],
      ['De vuurtoren', 'De wachter van de vuurtoren wil een wachtwoord horen. "Answer my questions, please!"'],
      ['De Mopperwolk!', 'Storm! De Mopperwolk blaast bijna de zeilen kapot. "English is boring!" roept hij. Niet waar!'],
      ['Het schateiland', 'In een schatkist op het strand ligt de vierde scherf. "Well done!" roept Polly blij.']] },
    { s: 'wereld', naam: 'De Ontdekkersvallei', kleur: '#f9a825', licht: '#fff1cc', hs: [
      ['De oude kaart', 'Professor Oehoe geeft je een oude kaart. De laatste scherf ligt in de Ontdekkersvallei. Maar waar precies?'],
      ['Het museum', 'In het museum vertellen schilderijen en beelden verhalen. Weet jij er iets van?'],
      ['De dierenweide', 'Dieren uit de hele wereld wonen in deze vallei. Ze willen weten hoeveel jij over ze weet.'],
      ['Het drukke plein', 'Om dieper de vallei in te gaan, moeten we over een druk plein. Weet jij hoe je veilig verder komt?'],
      ['De Mopperwolk!', 'De Mopperwolk is nu heel groot en donker. "Ik wil niet dat jij zoveel weet!" Dit is het laatste gevecht.'],
      ['De Kennisster', 'Met de vijfde scherf maak je de Kennisster weer heel. Ze straalt zo fel dat de Mopperwolk een Vrolijke Wolk wordt!']] }
  ];
  const PROLOOG = 'Oh nee, {n}! De Mopperwolk heeft de Kennisster van Slimzy-land kapotgeblazen. De vijf scherven liggen verspreid over het land. Zonder de ster wordt alles grijs en saai. Ga jij met mij mee om ze terug te vinden?';
  const EINDE = 'Het is gelukt, {n}! De Kennisster straalt weer en Slimzy-land is vrolijk en kleurrijk. De Vrolijke Wolk wil graag je vriend zijn. Maar wacht... in de verte rommelt het. Zou er nog een Mopperwolk zijn?';
  const TOTAAL = W.length * 6;

  const st = p => { p.avontuur = p.avontuur || { done: 0, ronde: 1, dag: 0, vandaag: 0, gezien: false }; const a = p.avontuur; if (a.dag !== dayNo()) { a.dag = dayNo(); a.vandaag = 0; } return a; };
  const hoofdstuk = i => { const w = W[Math.floor(i / 6)], k = i % 6; return { w, k, titel: w.hs[k][0], tekst: w.hs[k][1] }; };
  const naam = (s, p) => s.replaceAll('{n}', p.name);
  const kanVandaag = a => a.vandaag < PER_DAG;
  /* de missie: vragen uit de onderwerpen van dit vak voor de eigen groep */
  function missie(p, i) {
    const a = st(p), { w, k } = hoofdstuk(i), ts = topicsFor(w.s, p.group);
    if (!ts.length) return null;
    const n = p.group <= 3 ? 5 : 6, nodig = p.group <= 3 ? 3 : 4;
    const start = (i * 3 + a.ronde * 7) % ts.length;
    /* gewone hoofdstukken: één of twee onderwerpen; Mopperwolk en de scherf: een mix */
    const kies = k >= 4 ? sample(ts, Math.min(3, ts.length)) : [ts[start], ts[(start + 1) % ts.length]].filter((t, j, arr) => arr.indexOf(t) === j).slice(0, k % 2 ? 2 : 1);
    return { n, nodig, topics: kies, lvl: Math.max(1, Math.min(3, a.ronde)) };
  }
  function vragen(p, ms) {
    const used = new Set();
    return Array.from({ length: ms.n }, (_, j) => {
      const t = ms.topics[j % ms.topics.length];
      const q = Fresh.pick(p, t.id, () => t.gen(p.group, Math.max(ms.lvl, Math.min(3, p.levels[t.id] || 1))), used);
      q._topic = t.id; return q;
    });
  }

  /* ---------- tekeningen voor op de kaart ---------- */
  const O = '#2d2550';
  const nodeSvg = (state, k, kleur) => {
    const fill = state === 'klaar' ? kleur : state === 'nu' ? '#fff' : '#d9d4ea';
    const inner = state === 'dicht' ? Ico.slot : k === 4 ? Ico.mopperwolk : k === 5 ? Ico.scherf : state === 'klaar' ? Art.icons.ster : '';
    return `<span class="av-dot ${state}" style="--c:${kleur};--f:${fill}">${inner ? `<i>${inner}</i>` : `<b>${k + 1}</b>`}</span>`;
  };

  function kaart(p) {
    const a = st(p), shards = Math.floor(a.done / 6);
    const H = 6 * 96 + 40, X = [24, 56, 78, 50, 22, 54];
    const wereld = (w, wi) => {
      const pts = X.map((x, k) => [x, 46 + k * 96]);
      const d = pts.map(([x, y], k) => k ? `C ${pts[k - 1][0]} ${y - 48} ${x} ${pts[k - 1][1] + 48} ${x} ${y}` : `M ${x} ${y}`).join(' ');
      const nodes = w.hs.map((h, k) => {
        const i = wi * 6 + k, state = i < a.done ? 'klaar' : i === a.done ? 'nu' : 'dicht';
        return `<a class="av-node ${state} ${k === 4 ? 'boss' : ''} ${k === 5 ? 'shard' : ''}" style="left:${X[k]}%;top:${46 + k * 96}px" href="${state === 'dicht' ? '#/avontuur' : '#/avontuur/h/' + i}" data-i="${i}" aria-label="Hoofdstuk ${i + 1}: ${esc(h[0])}${state === 'dicht' ? ' (nog dicht)' : ''}">
          ${state === 'nu' ? `<span class="av-me">${Art.kidHead(p.look, 44)}</span>` : ''}${nodeSvg(state, k, w.kleur)}<small>${esc(h[0])}</small></a>`;
      }).join('');
      return `<section class="av-world ${a.done >= wi * 6 ? '' : 'locked'}" style="--c:${w.kleur};--l:${w.licht};height:${H}px">
        <h3 class="av-wtitle"><i>${Art.icons[w.s]}</i>${esc(w.naam)}${a.done >= wi * 6 + 6 ? `<em>${Ico.mini('scherf')} gevonden</em>` : ''}</h3>
        <svg class="av-path" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".12"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${nodes}</section>`;
    };
    return `<div class="av-map">${W.map(wereld).join('')}
      <section class="av-world av-end ${a.done >= TOTAAL ? '' : 'locked'}" style="--c:#ffb020;--l:#fff4d6"><div class="av-star">${Ico.scherf}</div><b>De Kennisster</b><small>${a.done >= TOTAAL ? 'Weer heel!' : `Nog ${5 - shards} scherf${5 - shards === 1 ? '' : 'en'} te gaan`}</small></section></div>`;
  }

  /* ---------- schermen ---------- */
  function vMap(m) {
    const p = Store.profile, a = st(p), shards = Math.floor(a.done / 6), klaar = a.done >= TOTAAL;
    const just = App._avJust; App._avJust = null;
    const status = klaar ? 'Alle scherven gevonden!' : !kanVandaag(a) ? 'Olli is moe. Morgen gaan we verder!' : `Vandaag ${PER_DAG - a.vandaag === 1 ? 'nog 1 hoofdstuk' : `nog ${PER_DAG - a.vandaag} hoofdstukken`}`;
    m.innerHTML = `${head('Avontuur', `Ronde ${a.ronde} · hoofdstuk ${Math.min(a.done + 1, TOTAAL)} van ${TOTAAL}`, Ico.kompas, '#ff7a59')}
      <div class="av">
        <div class="panel av-top">
          <span class="av-owl">${Art.owl(klaar ? 'cheer' : 'happy', 76)}</span>
          <div class="av-top-t"><b>${klaar ? 'Slimzy-land is gered!' : 'Zoek de 5 scherven van de Kennisster'}</b>
            <div class="av-shards">${[0, 1, 2, 3, 4].map(i => `<span class="${i < shards ? 'on' : ''}">${Ico.scherf}</span>`).join('')}</div>
            <small class="${kanVandaag(a) || klaar ? '' : 'moe'}">${status}</small></div>
          ${!klaar && kanVandaag(a) ? `<a class="btn play" href="#/avontuur/h/${a.done}">Verder</a>` : ''}
        </div>
        ${!a.gezien ? `<div class="panel av-story av-prol"><span class="av-owl">${Art.owl('think', 70)}</span><div><h3>Het begin</h3><p>${esc(naam(PROLOOG, p))}</p>
          <div class="row"><button class="btn" id="avread">${Art.icons.speaker.replaceAll('#fff', '#ff7a59')} Voorlezen</button><button class="btn play" id="avgo">Op avontuur!</button></div></div></div>` : ''}
        ${klaar ? `<div class="panel av-story"><span class="av-owl">${Art.owl('cheer', 70)}</span><div><h3>Gered!</h3><p>${esc(naam(EINDE, p))}</p><div class="row"><button class="btn play" id="avnew">Nieuwe ronde (moeilijker)</button></div></div></div>` : ''}
        ${kaart(p)}
      </div>`;
    const go = $('#avgo', m); if (go) go.onclick = () => { a.gezien = true; Store.save(); Speech.stop(); Sound.click(); App.go('#/avontuur/h/0'); };
    const rd = $('#avread', m); if (rd) rd.onclick = e => { if (Speech.busy) Speech.stop(); else Speech.speak(naam(PROLOOG, p), 'nl-NL', .9, e.currentTarget); };
    const nw = $('#avnew', m); if (nw) nw.onclick = () => { a.ronde++; a.done = 0; a.gezien = false; Store.save(); Sound.win(); App.route(); };
    if (!a.gezien) App.say = btn => Speech.speak(naam(PROLOOG, p), 'nl-NL', .9, btn);
    /* de huidige plek in beeld schuiven */
    requestAnimationFrame(() => { const cur = $('.av-node.nu', m) || $('.av-end', m); if (cur && a.gezien) cur.scrollIntoView({ block: 'center', behavior: just ? 'smooth' : 'auto' }); });
    if (just) setTimeout(() => {
      if (just.pass) {
        const sh = just.i % 6 === 5;
        confetti.win(); Sound.win();
        App.coach(sh ? [`Je hebt de <b>${Math.floor(just.i / 6) + 1}e scherf</b> gevonden!`, just.i + 1 >= TOTAAL ? 'De Kennisster is weer heel. Wat een held ben jij!' : `Op naar ${esc(W[Math.floor(just.i / 6) + 1].naam)}!`]
          : [`Hoofdstuk ${just.i + 1} is gelukt! +15 munten.`, kanVandaag(a) ? 'Ga je verder met het volgende hoofdstuk?' : 'Morgen gaat het avontuur verder. Tot morgen!'], { done: 'Super!' });
      } else App.coach([`Bijna! Je had ${just.right} goed. Je hebt er ${just.nodig} nodig.`, 'Probeer het nog een keer, je kunt het!'], { done: 'Oké!' });
    }, 500);
  }

  function vHoofdstuk(m, i) {
    const p = Store.profile, a = st(p);
    i = +i; if (!(i >= 0 && i < TOTAAL)) return App.go('#/avontuur');
    if (i > a.done) return App.go('#/avontuur');
    const h = hoofdstuk(i), opnieuw = i < a.done, ms = missie(p, i), tekst = naam(h.tekst, p);
    const magNieuw = opnieuw || kanVandaag(a);
    m.innerHTML = `${head(h.titel, `${h.w.naam} · hoofdstuk ${i + 1}`, Art.icons[h.w.s], h.w.kleur, '#/avontuur')}
      <div class="av av-ch" style="--c:${h.w.kleur};--l:${h.w.licht}">
        <div class="panel av-story"><span class="av-owl">${Art.owl(h.k === 4 ? 'think' : 'happy', 84)}</span>
          ${h.k === 4 ? `<span class="av-boss">${Ico.mopperwolk}</span>` : h.k === 5 ? `<span class="av-boss shard">${Ico.scherf}</span>` : ''}
          <div><p class="av-txt">${esc(tekst)}</p><button class="btn" id="avread">${Art.icons.speaker.replaceAll('#fff', h.w.kleur)} Voorlezen</button></div></div>
        <div class="panel av-mis">
          <h3>${Ico.mini('kompas')} Missie</h3>
          ${ms ? `<p>Beantwoord er <b>${ms.nodig} van de ${ms.n}</b> goed.<br><span class="muted">Over: ${ms.topics.map(t => esc(t.name)).join(', ')}</span></p>
          ${magNieuw ? `<button class="btn play big block" id="avstart">${opnieuw ? 'Nog een keer spelen' : 'Start de missie'}</button>` : `<p class="av-moe">Olli is moe van al het avontuur. Morgen gaan we verder!</p>`}` : '<p class="muted">Voor jouw groep zijn hier nog geen vragen.</p>'}
          ${opnieuw ? '<p class="muted small">Dit hoofdstuk heb je al gehaald. Oefenen mag altijd.</p>' : ''}
        </div></div>`;
    $('#avread', m).onclick = e => { if (Speech.busy) Speech.stop(); else Speech.speak(tekst, 'nl-NL', .9, e.currentTarget); };
    App.say = btn => Speech.speak(tekst, 'nl-NL', .9, btn);
    const sb = $('#avstart', m);
    if (sb) sb.onclick = () => { Speech.stop(); Sound.click(); App.go(`#/avontuur/speel/${i}`); };
  }

  function vSpeel(m, i) {
    const p = Store.profile, a = st(p); i = +i;
    if (!(i >= 0 && i <= a.done && i < TOTAAL) || (i === a.done && !kanVandaag(a))) return App.go('#/avontuur');
    const h = hoofdstuk(i), ms = missie(p, i); if (!ms) return App.go('#/avontuur');
    const qz = new Quiz(m, { title: h.titel, icon: h.k === 4 ? Ico.mopperwolk : Art.icons[h.w.s], color: h.w.kleur, questions: vragen(p, ms), mode: 'avontuur', again: false, av: { i, nodig: ms.nodig, nieuw: i === a.done }, onQuit: () => App.go('#/avontuur') });
    App.cleanup = () => qz.destroy();
  }

  /* missie gehaald? dan verder op de kaart, met een extra beloning */
  const _fin = Quiz.prototype.finish;
  Quiz.prototype.finish = function () {
    if (this.o.mode === 'avontuur' && this.o.av) {
      const p = this.p, a = st(p), { i, nodig, nieuw } = this.o.av, pass = this.right >= nodig;
      if (pass && nieuw && i === a.done) {
        a.done++; a.vandaag++;
        const shard = i % 6 === 5;
        App.addReward(shard ? 60 : 15, shard ? 80 : 30);
      }
      App._avJust = { i, pass, right: this.right, nodig, nieuw };
      Store.save();
    }
    return _fin.call(this);
  };

  /* een kaartje op de startpagina */
  const _home = App.vHome;
  App.vHome = function (m) {
    const r = _home.apply(this, arguments), p = Store.profile; if (!p) return r;
    const a = st(p), klaar = a.done >= TOTAAL, h = klaar ? null : hoofdstuk(a.done);
    const card = `<a class="quest avq ${!klaar && !kanVandaag(a) ? 'done' : ''}" href="#/avontuur"><span class="q-ic">${Ico.kompas}</span>
      <span class="q-txt"><b>Avontuur${!a.gezien ? '<em class="nw-badge">Nieuw</em>' : ''}</b><small>${klaar ? 'Slimzy-land is gered! Begin een nieuwe ronde.' : !kanVandaag(a) ? `Morgen verder: ${esc(h.titel)}` : `Hoofdstuk ${a.done + 1}: ${esc(h.titel)}`}</small></span>
      <span class="go">${!klaar && !kanVandaag(a) ? 'Kaart' : 'Verder'}</span></a>`;
    const at = $('#daily', m); if (at) at.insertAdjacentHTML('afterend', card);
    const isl = $('.island-btns', m); if (isl) isl.insertAdjacentHTML('afterbegin', `<a href="#/avontuur" class="isl-btn" style="--c:#ff7a59"><i>${Ico.kompas}</i><b>Avontuur</b><small>${Ico.mini('scherf')} ${Math.floor(a.done / 6)}/5</small></a>`);
    return r;
  };

  App.vAvontuur = function (m, a, b) {
    if (!Store.profile) return this.go('#/profiles');
    if (a === 'h') return vHoofdstuk(m, b);
    if (a === 'speel') return vSpeel(m, b);
    return vMap(m);
  };
  /* voor de grote kaart: waar het avontuur nu is */
  const info = p => { const a = st(p), klaar = a.done >= TOTAAL, h = klaar ? null : hoofdstuk(a.done); return { klaar, kan: kanVandaag(a), nr: a.done + 1, titel: h ? h.titel : '', s: h ? h.w.s : '', wereld: h ? h.w.naam : '' }; };
  return { st, TOTAAL, W, info };
})();

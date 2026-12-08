/* Slimzy – docentenportaal: eigen sommen en vragen maken, als huiswerk geven of in de klas gebruiken,
   en alle uitslagen op één plek bekijken. Alleen voor tablet en computer (vanaf 768 px breed).

   Routes:  #/docent              overzicht
            #/docent/sets         mijn opgaven (alle sets)
            #/docent/set/<id>     een set bewerken
            #/docent/huiswerk     al het huiswerk
            #/docent/uitslagen    uitslagen per leerling (en downloaden)

   De sets staan in het account (via Klas: slimzy-klas-sets). Huiswerk met eigen opgaven komt in de
   database onder opgaven/<code>, zodat leerlingen zonder account het kunnen ophalen. */
const Juf = (() => {
  const K = () => Klas.api;
  const SETS = 'slimzy-klas-sets', MAXQ = 60;
  const wide = () => matchMedia('(min-width: 768px)').matches;
  const sets = () => K().LS.get(SETS, []);
  const saveSets = l => K().LS.set(SETS, l);
  const newId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const VAK = [['rekenen', 'Rekenen'], ['taal', 'Taal'], ['spelling', 'Spelling'], ['engels', 'Engels'], ['wereld', 'Wereld'], ['anders', 'Anders']];
  const vakNaam = v => (VAK.find(x => x[0] === v) || VAK[0])[1];
  const TYPES = { som: 'Som', open: 'Open vraag', mc: 'Meerkeuze', tf: 'Waar of niet waar' };
  const keuze = () => K().LS.get('slimzy-klas-keuze', {});
  /* kleine lijn-iconen voor knoppen in de editor */
  const G = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const GI = {
    plus: G('M12 5 V19 M5 12 H19'), up: G('M6 15 L12 9 L18 15'), down: G('M6 9 L12 15 L18 9'),
    copy: G('M8 8 H19 V19 H8 Z M5 16 V5 H16'), del: G('M5 7 H19 M10 7 V5 H14 V7 M7 7 L8 19 H16 L17 7'),
    back: G('M15 5 L8 12 L15 19'), x: G('M6 6 L18 18 M18 6 L6 18'), play: G('M8 5 L19 12 L8 19 Z'), dl: G('M12 4 V15 M7 10 L12 15 L17 10 M5 19 H19')
  };
  const pct = (r, n) => n ? Math.round(r / n * 100) : 0;
  const fmtDate = ms => new Date(ms).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });

  /* ---------- opgaven: hulpjes ---------- */
  const somUit = it => { const op = K().OPS[it.op] || K().OPS['+']; return op[1](+it.a, +it.b); };
  const blank = t => t === 'som' ? { t, a: 7, op: 'x', b: 8, gat: 'c' } : t === 'mc' ? { t, q: '', opts: ['', '', ''], goed: 0 } : t === 'tf' ? { t: 'mc', tf: true, q: '', opts: ['Waar', 'Niet waar'], goed: 0, vast: true } : { t: 'open', q: '', a: '' };
  const itemOk = it => !!K().customQ(it);
  const summary = it => {
    if (it.t === 'som') { const op = K().OPS[it.op] || K().OPS['+']; return `${K().numFmt(+it.a)} ${op[0]} ${K().numFmt(+it.b)} = ${K().numFmt(somUit(it))}`; }
    if (it.t === 'mc') return `${it.q || '(nog geen vraag)'} → ${(it.opts || [])[+it.goed || 0] || ''}`;
    return `${it.q || '(nog geen vraag)'} → ${Array.isArray(it.a) ? it.a.join(' / ') : it.a || ''}`;
  };
  const kind = it => it.t === 'mc' && it.tf ? 'tf' : it.t;

  /* sommen in één keer maken */
  function generate(o) {
    const ops = o.ops.length ? o.ops : ['+'], out = [], seen = new Set();
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    for (let tries = 0; out.length < o.n && tries < o.n * 80; tries++) {
      const op = ops[R(0, ops.length - 1)];
      let a = R(o.a1, o.a2), b = o.tafel ? o.tafel : R(o.b1, o.b2);
      if (op === ':') { if (b === 0) continue; if (o.heel) { const q = o.tafel ? R(Math.max(o.a1, 1), Math.max(o.a2, 1)) : R(1, Math.max(2, Math.floor(o.a2 / Math.max(1, b)))); a = q * b; } }
      if (op === '-' && o.pos && a < b) [a, b] = [b, a];
      if (op === 'x' && o.tafel && Math.random() < .5) [a, b] = [b, a];
      const key = a + op + b; if (seen.has(key)) continue; seen.add(key);
      const it = { t: 'som', a, op, b, gat: o.gat && Math.random() < .3 ? (Math.random() < .5 ? 'a' : 'b') : 'c' };
      if (op === ':' && o.tafel && it.gat === 'b') it.gat = 'c';
      out.push(it);
    }
    return out;
  }
  /* een lijst plakken: "vraag = antwoord", "7 x 8", "12 + 5 =", of meerkeuze "vraag ; *goed ; fout ; fout" */
  function parseList(text) {
    const out = [];
    text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, MAXQ).forEach(l => {
      const som = l.replace(/\s/g, '').replace(/[×*]/g, 'x').replace(/[÷/]/g, ':').replace(/[−–]/g, '-').match(/^(\d+(?:[.,]\d+)?)([+\-x:])(\d+(?:[.,]\d+)?)=?(\d+(?:[.,]\d+)?)?$/i);
      if (som) return out.push({ t: 'som', a: +som[1].replace(',', '.'), op: som[2].toLowerCase(), b: +som[3].replace(',', '.'), gat: 'c' });
      if (l.includes(';')) {
        const [q, ...rest] = l.split(';').map(x => x.trim()); const opts = rest.filter(Boolean).slice(0, 4);
        const goed = Math.max(0, opts.findIndex(x => x.startsWith('*')));
        if (q && opts.length >= 2) return out.push({ t: 'mc', q, opts: opts.map(x => x.replace(/^\*/, '').trim()), goed });
      }
      const k = l.lastIndexOf('=');
      if (k > 0) return out.push({ t: 'open', q: l.slice(0, k).trim(), a: l.slice(k + 1).trim() });
    });
    return out;
  }

  /* ---------- opmaak: het portaal ---------- */
  function shell(m, active, html) {
    const nav = [['', 'Overzicht', Ico.bord], ['sets', 'Mijn opgaven', Ico.huiswerk], ['huiswerk', 'Huiswerk', Ico.kalender], ['uitslagen', 'Uitslagen', Ico.trofee]];
    m.innerHTML = `<div class="jp">
      <aside class="jp-side">
        <a class="jp-brand" href="#/docent">${Art.owl('happy', 46)}<span><b>Slimzy</b><small>Docentenportaal</small></span></a>
        <nav class="jp-nav">${nav.map(([r, t, ic]) => `<a href="#/docent${r ? '/' + r : ''}" class="${active === r ? 'on' : ''}"><i>${ic}</i>${t}</a>`).join('')}</nav>
        <div class="jp-side-foot">
          <a class="jp-klas" href="#/klas"><i>${Ico.bord}</i>Naar de klas</a>
          <a class="jp-back" href="${Store.data.profiles.length ? '#/profiles' : '#/welkom'}">${GI.back}Terug naar Slimzy</a>
          ${Cloud.user ? `<small class="jp-acc">${esc(Cloud.user.email || '')}</small>` : ''}
        </div>
      </aside>
      <main class="jp-main">${html}</main></div>`;
  }
  const head = (title, sub, right = '') => `<header class="jp-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="jp-head-r">${right}</div></header>`;
  function modal(html, cls = '') {
    const box = document.createElement('div'); box.className = 'kl-modal jp-modal';
    box.innerHTML = `<div class="kl-modal-in panel pop-in ${cls}"><button class="round-btn jp-x" aria-label="Sluiten">${GI.x}</button>${html}</div>`;
    const close = () => box.remove();
    box.onclick = e => { if (e.target === box) close(); };
    $('.jp-x', box).onclick = close;
    document.body.appendChild(box); return { box, close };
  }

  /* ---------- overzicht ---------- */
  function vHome(m) {
    const S = sets(), hw = K().hwList(), today0 = K().dayOf(new Date());
    const open = hw.filter(h => h.due >= today0), res = hw.flatMap(h => (h.results || []).map(r => ({ ...r, hw: h })));
    const week = res.filter(r => Date.now() - r.when < 7 * 864e5);
    const avg = res.length ? Math.round(res.reduce((s, r) => s + r.r / Math.max(1, r.n), 0) / res.length * 100) : 0;
    const naam = keuze().teacher;
    shell(m, '', head(`Welkom${naam ? ', ' + esc(naam) : ''}`, 'Maak je eigen sommen en vragen, geef ze als huiswerk of gebruik ze in de klas.')
      + `<div class="jp-stats">
          <div class="jp-stat"><i>${Ico.huiswerk}</i><b>${S.length}</b><span>${S.length === 1 ? 'set' : 'sets'} met ${S.reduce((s, x) => s + x.items.length, 0)} opgaven</span></div>
          <div class="jp-stat"><i>${Ico.kalender}</i><b>${open.length}</b><span>huiswerk nog open</span></div>
          <div class="jp-stat"><i>${Ico.check}</i><b>${week.length}</b><span>uitslagen deze week</span></div>
          <div class="jp-stat"><i>${Ico.trofee}</i><b>${avg}%</b><span>gemiddeld goed</span></div>
        </div>
        <div class="jp-quick">
          <button class="jp-qa" id="jnew"><i>${Ico.cijfers}</i><b>Nieuwe set maken</b><small>Sommen, open vragen, meerkeuze of waar/niet waar</small></button>
          <button class="jp-qa" id="jgen"><i>${Ico.raket}</i><b>Sommen laten maken</b><small>Kies de bewerking en de getallen, Slimzy maakt de sommen</small></button>
          <a class="jp-qa" href="#/klas"><i>${Ico.bord}</i><b>Les of huiswerk met Slimzy-onderwerpen</b><small>Kies uit alle onderwerpen van groep 3 tot 8</small></a>
        </div>
        <div class="jp-cols">
          <section class="panel jp-card"><h2>Mijn opgaven</h2>${S.length ? `<div class="jp-mini">${S.slice(0, 5).map(x => `<a href="#/docent/set/${x.id}"><b>${esc(x.name)}</b><span>Groep ${x.group} · ${vakNaam(x.vak)} · ${x.items.length} opgaven</span></a>`).join('')}</div><a class="jp-more" href="#/docent/sets">Alle sets</a>` : `<p class="muted">Nog geen sets. Maak je eerste set met eigen sommen of vragen.</p>`}</section>
          <section class="panel jp-card"><h2>Laatst binnengekomen</h2>${res.length ? `<div class="jp-mini">${res.sort((a, b) => b.when - a.when).slice(0, 6).map(r => `<a href="#/klas/huiswerk/${r.hw.code}"><b>${esc(r.name)}</b><span>${esc(K().hwTitle(r.hw))} · ${r.r} van ${r.n} goed · ${fmtDate(r.when)}</span></a>`).join('')}</div><a class="jp-more" href="#/docent/uitslagen">Alle uitslagen</a>` : `<p class="muted">Nog geen uitslagen. Die verschijnen hier zodra leerlingen huiswerk inleveren.</p>`}</section>
        </div>`);
    $('#jnew', m).onclick = () => newSet();
    $('#jgen', m).onclick = () => newSet(true);
    const n0 = res.length;
    K().hwPull().then(() => { if (location.hash === '#/docent' && K().hwList().reduce((s, h) => s + (h.results || []).length, 0) !== n0) App.route(); });
  }
  function newSet(gen) {
    const k = keuze(), s = { id: newId(), name: 'Nieuwe set', group: k.group || 5, vak: 'rekenen', items: [], made: Date.now(), edited: Date.now() };
    saveSets([s, ...sets()]); Sound.click();
    App.go('#/docent/set/' + s.id + (gen ? '/maak' : ''));
  }

  /* ---------- mijn opgaven ---------- */
  function vSets(m) {
    const S = sets();
    shell(m, 'sets', head('Mijn opgaven', 'Een set is een rijtje eigen sommen of vragen. Gebruik hem zo vaak als je wilt.', `<button class="btn play" id="jnew">${GI.plus}Nieuwe set</button>`)
      + (S.length ? `<div class="jp-grid">${S.map(x => `<div class="panel jp-set" data-id="${x.id}">
          <a class="jp-set-main" href="#/docent/set/${x.id}"><span class="jp-set-ic" data-vak="${x.vak}">${Art.icons[x.vak] || Ico.huiswerk}</span><b>${esc(x.name)}</b>
          <span class="muted">Groep ${x.group} · ${vakNaam(x.vak)} · ${x.items.length} ${x.items.length === 1 ? 'opgave' : 'opgaven'}</span>
          <small class="muted">Bewerkt ${fmtDate(x.edited || x.made)}</small></a>
          <div class="jp-set-act"><button class="jp-ib" data-a="dup" title="Kopie maken" aria-label="Kopie maken">${GI.copy}</button><button class="jp-ib bad" data-a="del" title="Verwijderen" aria-label="Verwijderen">${GI.del}</button></div></div>`).join('')}</div>`
        : `<div class="panel jp-empty">${Art.owl('think', 100)}<h2>Nog geen opgaven</h2><p>Maak een set met eigen sommen of vragen. Je kunt sommen ook automatisch laten maken.</p><button class="btn play" id="jnew2">${GI.plus}Eerste set maken</button></div>`));
    $$('#jnew, #jnew2', m).forEach(b => b.onclick = () => newSet());
    $$('.jp-set [data-a]', m).forEach(b => b.onclick = () => {
      const id = b.closest('.jp-set').dataset.id, all = sets(), x = all.find(y => y.id === id); if (!x) return;
      if (b.dataset.a === 'dup') { all.unshift({ ...JSON.parse(JSON.stringify(x)), id: newId(), name: x.name + ' (kopie)', made: Date.now(), edited: Date.now() }); saveSets(all); Sound.click(); App.route(); return; }
      const md = modal(`<h2>Set verwijderen?</h2><p><b>${esc(x.name)}</b> met ${x.items.length} opgaven wordt verwijderd. Huiswerk dat je er al mee gaf, blijft werken.</p><div class="row"><button class="btn" id="jno">Nee</button><button class="btn bad" id="jyes">Verwijderen</button></div>`, 'jp-small');
      $('#jno', md.box).onclick = md.close;
      $('#jyes', md.box).onclick = () => { saveSets(sets().filter(y => y.id !== id)); md.close(); toast('Set verwijderd'); App.route(); };
    });
  }

  /* ---------- een set bewerken ---------- */
  function vSet(m, id, extra) {
    let S = sets().find(x => x.id === id);
    if (!S) { shell(m, 'sets', `<div class="panel jp-empty">${Art.owl('sad', 90)}<h2>Deze set bestaat niet (meer)</h2><a class="btn" href="#/docent/sets">Naar mijn opgaven</a></div>`); return; }
    let timer = 0;
    const persist = (now) => { clearTimeout(timer); const go = () => { const all = sets(), i = all.findIndex(x => x.id === id); if (i < 0) return; S.edited = Date.now(); all[i] = S; saveSets(all); const st = $('#jsaved'); if (st) { st.textContent = 'Opgeslagen'; st.classList.add('on'); setTimeout(() => st.classList.remove('on'), 1200); } }; if (now) go(); else timer = setTimeout(go, 500); };
    const draw = () => {
      const y = Scroller.y;
      const ok = S.items.filter(itemOk).length;
      shell(m, 'sets', `<header class="jp-head jp-edhead"><a class="jp-ib" href="#/docent/sets" aria-label="Terug">${GI.back}</a>
          <input class="jp-title" id="jname" maxlength="60" value="${esc(S.name)}" aria-label="Naam van de set"><span class="jp-saved" id="jsaved"></span></header>
        <div class="jp-setbar panel">
          <label>Groep<div class="chips" id="jgroup">${[3, 4, 5, 6, 7, 8].map(g => `<button class="chipbtn ${S.group === g ? 'on' : ''}" data-g="${g}">${g}</button>`).join('')}</div></label>
          <label>Vak<select class="field" id="jvak">${VAK.map(([v, t]) => `<option value="${v}" ${S.vak === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <div class="jp-setbar-r"><b>${ok}</b> van ${S.items.length} opgaven klaar${S.items.length >= MAXQ ? ` <span class="kl-late">maximaal ${MAXQ}</span>` : ''}</div>
        </div>
        <div class="jp-ed">
          <div class="jp-items">${S.items.length ? S.items.map((it, i) => itemCard(it, i)).join('') : `<div class="panel jp-empty small"><p>Nog geen opgaven. Voeg er een toe met de knoppen hiernaast, laat sommen maken of plak een lijst.</p></div>`}</div>
          <aside class="jp-tools">
            <div class="panel"><h3>Toevoegen</h3>
              <div class="jp-add">${Object.entries(TYPES).map(([t, n]) => `<button class="btn" data-add="${t}">${GI.plus}${n}</button>`).join('')}</div>
              <button class="btn block" id="jgen">${Ico.mini('raket')}Sommen laten maken</button>
              <button class="btn block" id="jpaste">${Ico.mini('huiswerk')}Een lijst plakken</button></div>
            <div class="panel"><h3>Gebruiken</h3>
              <button class="btn block" id="jtry" ${ok ? '' : 'disabled'}>${GI.play}Bekijk als leerling</button>
              <button class="btn play block" id="jhw" ${ok ? '' : 'disabled'}>${Ico.mini('kalender')}Geef als huiswerk</button>
              <button class="btn block" id="jles" ${ok ? '' : 'disabled'}>${Ico.mini('bord')}Start een les in de klas</button></div>
          </aside>
        </div>`);
      Scroller.to(y);
      bind();
    };
    const itemCard = (it, i) => {
      const k = kind(it), bad = !itemOk(it);
      let body = '';
      if (k === 'som') {
        const r = somUit(it), rest = it.op === ':' && isFinite(r) && Math.round(r) !== r;
        body = `<div class="jp-som"><input class="field num" data-f="a" inputmode="decimal" value="${esc(String(it.a))}" aria-label="Eerste getal">
          <select class="field op" data-f="op" aria-label="Bewerking">${Object.entries(K().OPS).map(([o, v]) => `<option value="${o}" ${it.op === o ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
          <input class="field num" data-f="b" inputmode="decimal" value="${esc(String(it.b))}" aria-label="Tweede getal"><span class="eq">=</span><b class="jp-uit">${isFinite(r) ? K().numFmt(r) : '?'}</b></div>
          <div class="jp-row"><label>Vraag naar<select class="field" data-f="gat">${[['c', 'de uitkomst'], ['a', 'het eerste getal'], ['b', 'het tweede getal']].map(([v, t]) => `<option value="${v}" ${(it.gat || 'c') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          ${rest ? '<small class="jp-warn">Let op: de uitkomst is geen heel getal.</small>' : ''}${r < 0 ? '<small class="jp-warn">Let op: de uitkomst is negatief.</small>' : ''}</div>`;
      } else if (k === 'open') {
        body = `<label class="jp-l">Vraag<textarea class="field" data-f="q" rows="2" maxlength="300" placeholder="Bijvoorbeeld: Hoeveel poten heeft een spin?">${esc(it.q || '')}</textarea></label>
          <label class="jp-l">Goed antwoord<input class="field" data-f="a" maxlength="160" value="${esc(Array.isArray(it.a) ? it.a.join(' | ') : it.a || '')}" placeholder="Bijvoorbeeld: 8"><small class="muted">Meer antwoorden goed? Zet er een | tussen, bijvoorbeeld: acht | 8</small></label>`;
      } else {
        const tf = k === 'tf';
        body = `<label class="jp-l">${tf ? 'Stelling' : 'Vraag'}<textarea class="field" data-f="q" rows="2" maxlength="300" placeholder="${tf ? 'Bijvoorbeeld: Amsterdam is de hoofdstad van Nederland.' : 'Bijvoorbeeld: Welk getal is even?'}">${esc(it.q || '')}</textarea></label>
          ${tf ? `<div class="seg jp-tf">${['Waar', 'Niet waar'].map((t, j) => `<button data-goed="${j}" class="${(+it.goed || 0) === j ? 'on' : ''}">${t}</button>`).join('')}</div>`
            : `<div class="jp-opts">${(it.opts || []).map((o, j) => `<div class="jp-opt ${(+it.goed || 0) === j ? 'good' : ''}"><button class="jp-goed" data-goed="${j}" aria-label="Dit is het goede antwoord" title="Goede antwoord">${(+it.goed || 0) === j ? Ico.mini('vink') : ''}</button>
                <input class="field" data-opt="${j}" maxlength="80" value="${esc(o)}" placeholder="Antwoord ${'ABCD'[j]}">${it.opts.length > 2 ? `<button class="jp-ib" data-delopt="${j}" aria-label="Antwoord weghalen">${GI.x}</button>` : ''}</div>`).join('')}
              ${it.opts.length < 4 ? `<button class="btn small" data-addopt>${GI.plus}Antwoord</button>` : ''}<small class="muted">Tik op het rondje voor het goede antwoord.</small></div>`}`;
      }
      return `<div class="panel jp-item ${bad ? 'bad' : ''}" data-i="${i}">
        <div class="jp-item-h"><span class="jp-n">${i + 1}</span><span class="jp-type">${TYPES[k]}</span>${bad ? '<span class="jp-todo">Nog niet af</span>' : ''}
          <span class="jp-item-act"><button class="jp-ib" data-mv="-1" aria-label="Omhoog" ${i ? '' : 'disabled'}>${GI.up}</button><button class="jp-ib" data-mv="1" aria-label="Omlaag" ${i < S.items.length - 1 ? '' : 'disabled'}>${GI.down}</button>
          <button class="jp-ib" data-dup aria-label="Kopie">${GI.copy}</button><button class="jp-ib bad" data-del aria-label="Verwijderen">${GI.del}</button></span></div>
        ${body}
        <details class="jp-uitleg" ${it.uitleg ? 'open' : ''}><summary>Uitleg bij een fout antwoord (mag leeg)</summary><input class="field" data-f="uitleg" maxlength="300" value="${esc(it.uitleg || '')}" placeholder="Bijvoorbeeld: Een spin is geen insect, hij heeft 8 poten."></details>
      </div>`;
    };
    const refreshCard = i => {
      const el = $(`.jp-item[data-i="${i}"]`, m); if (!el) return;
      const it = S.items[i], bad = !itemOk(it); el.classList.toggle('bad', bad);
      const td = $('.jp-todo', el); if (bad && !td) $('.jp-type', el).insertAdjacentHTML('afterend', '<span class="jp-todo">Nog niet af</span>'); if (!bad && td) td.remove();
      if (it.t === 'som') { const r = somUit(it), u = $('.jp-uit', el); if (u) u.textContent = isFinite(r) ? K().numFmt(r) : '?'; }
      const okN = S.items.filter(itemOk).length, bar = $('.jp-setbar-r b', m); if (bar) bar.textContent = okN;
      ['#jtry', '#jhw', '#jles'].forEach(s => { const b = $(s, m); if (b) b.disabled = !okN; });
    };
    const bind = () => {
      $('#jname', m).oninput = e => { S.name = e.target.value.slice(0, 60) || 'Naamloze set'; persist(); };
      $$('#jgroup button', m).forEach(b => b.onclick = () => { S.group = +b.dataset.g; persist(true); Sound.click(); draw(); });
      $('#jvak', m).onchange = e => { S.vak = e.target.value; persist(true); };
      $$('[data-add]', m).forEach(b => b.onclick = () => { if (S.items.length >= MAXQ) return toast(`Een set heeft maximaal ${MAXQ} opgaven`); S.items.push(blank(b.dataset.add)); persist(true); Sound.click(); draw(); setTimeout(() => { const c = $$('.jp-item', m).pop(); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); const f = $('textarea, input', c); if (f) f.focus({ preventScroll: true }); } }, 60); });
      $$('.jp-item', m).forEach(card => {
        const i = +card.dataset.i, it = S.items[i];
        $$('[data-f]', card).forEach(f => f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', () => {
          const k = f.dataset.f; let v = f.value;
          if (it.t === 'som' && (k === 'a' || k === 'b')) v = v.trim() === '' ? NaN : +v.replace(',', '.');
          it[k] = v; if (k === 'uitleg' && !v) delete it.uitleg;
          persist(); refreshCard(i);
          if (it.t === 'som' && (k === 'op')) draw();
        }));
        $$('[data-opt]', card).forEach(f => f.oninput = () => { it.opts[+f.dataset.opt] = f.value; persist(); refreshCard(i); });
        $$('[data-goed]', card).forEach(b => b.onclick = () => { it.goed = +b.dataset.goed; persist(true); Sound.click(); draw(); });
        $$('[data-delopt]', card).forEach(b => b.onclick = () => { const j = +b.dataset.delopt; it.opts.splice(j, 1); if (+it.goed >= it.opts.length || +it.goed === j) it.goed = 0; else if (+it.goed > j) it.goed--; persist(true); draw(); });
        const ao = $('[data-addopt]', card); if (ao) ao.onclick = () => { it.opts.push(''); persist(true); draw(); };
        $$('[data-mv]', card).forEach(b => b.onclick = () => { const j = i + +b.dataset.mv; if (j < 0 || j >= S.items.length) return; [S.items[i], S.items[j]] = [S.items[j], S.items[i]]; persist(true); Sound.click(); draw(); });
        $('[data-dup]', card).onclick = () => { if (S.items.length >= MAXQ) return; S.items.splice(i + 1, 0, JSON.parse(JSON.stringify(it))); persist(true); draw(); };
        $('[data-del]', card).onclick = () => { S.items.splice(i, 1); persist(true); Sound.click(); draw(); };
      });
      $('#jgen', m).onclick = () => genModal(list => { S.items.push(...list.slice(0, MAXQ - S.items.length)); persist(true); draw(); toast(`${Math.min(list.length, MAXQ)} sommen toegevoegd`); });
      $('#jpaste', m).onclick = () => pasteModal(list => { S.items.push(...list.slice(0, MAXQ - S.items.length)); persist(true); draw(); toast(`${list.length} opgaven toegevoegd`); });
      $('#jtry', m).onclick = () => tryModal(S);
      $('#jhw', m).onclick = () => hwModal(S);
      $('#jles', m).onclick = () => lesModal(S);
    };
    draw();
    if (extra === 'maak') { history.replaceState(null, '', '#/docent/set/' + id); $('#jgen', m).click(); }
  }

  /* ---------- sommen laten maken ---------- */
  function genModal(onAdd) {
    const o = { ops: ['x'], a1: 1, a2: 10, b1: 1, b2: 10, tafel: 0, n: 20, pos: true, heel: true, gat: false };
    const md = modal(`<h2>Sommen laten maken</h2><div id="jgform"></div>`, 'jp-gen');
    const draw = () => {
      const sample = generate({ ...o, n: 6 }).map(it => { const op = K().OPS[it.op]; return `${it.gat === 'a' ? '?' : K().numFmt(it.a)} ${op[0]} ${it.gat === 'b' ? '?' : K().numFmt(it.b)} = ${it.gat === 'c' ? '?' : K().numFmt(somUit(it))}`; });
      $('#jgform', md.box).innerHTML = `
        <label class="lbl">Bewerking</label><div class="chips" id="jgops">${Object.entries(K().OPS).map(([k, v]) => `<button class="chipbtn big ${o.ops.includes(k) ? 'on' : ''}" data-op="${k}">${v[0]}</button>`).join('')}</div>
        <label class="lbl">Tafel van <small class="muted">(of kies "Vrij" voor eigen getallen)</small></label>
        <div class="chips" id="jgtafel"><button class="chipbtn ${o.tafel ? '' : 'on'}" data-t="0">Vrij</button>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(t => `<button class="chipbtn ${o.tafel === t ? 'on' : ''}" data-t="${t}">${t}</button>`).join('')}</div>
        <div class="jp-ranges"><label>${o.tafel ? 'Keer' : 'Eerste getal'} van<input class="field" type="number" id="ja1" value="${o.a1}"></label><label>tot<input class="field" type="number" id="ja2" value="${o.a2}"></label>
          ${o.tafel ? '' : `<label>Tweede getal van<input class="field" type="number" id="jb1" value="${o.b1}"></label><label>tot<input class="field" type="number" id="jb2" value="${o.b2}"></label>`}</div>
        <label class="lbl">Hoeveel sommen?</label><div class="seg" id="jgn">${[10, 20, 30, 40].map(v => `<button data-v="${v}" class="${o.n === v ? 'on' : ''}">${v}</button>`).join('')}</div>
        <div class="jp-checks"><label><input type="checkbox" id="jpos" ${o.pos ? 'checked' : ''}> Geen uitkomsten onder nul</label><label><input type="checkbox" id="jheel" ${o.heel ? 'checked' : ''}> Delen zonder rest</label><label><input type="checkbox" id="jgat" ${o.gat ? 'checked' : ''}> Soms een gat-som (? + 5 = 12)</label></div>
        <div class="jp-sample"><small>Voorbeeld</small>${sample.map(s => `<span>${s}</span>`).join('')}</div>
        <button class="btn play big block" id="jgok">Voeg ${o.n} sommen toe</button>`;
      const num = (id, k) => { const f = $(id, md.box); if (f) f.onchange = () => { o[k] = Math.max(0, Math.min(100000, Math.round(+f.value || 0))); if (o.a1 > o.a2) [o.a1, o.a2] = [o.a2, o.a1]; if (o.b1 > o.b2) [o.b1, o.b2] = [o.b2, o.b1]; draw(); }; };
      num('#ja1', 'a1'); num('#ja2', 'a2'); num('#jb1', 'b1'); num('#jb2', 'b2');
      $$('#jgops button', md.box).forEach(b => b.onclick = () => { const k = b.dataset.op; o.ops = o.ops.includes(k) ? o.ops.filter(x => x !== k) : [...o.ops, k]; if (!o.ops.length) o.ops = [k]; Sound.click(); draw(); });
      $$('#jgtafel button', md.box).forEach(b => b.onclick = () => { o.tafel = +b.dataset.t; if (o.tafel && !o.ops.some(x => x === 'x' || x === ':')) o.ops = ['x']; Sound.click(); draw(); });
      $$('#jgn button', md.box).forEach(b => b.onclick = () => { o.n = +b.dataset.v; draw(); });
      [['#jpos', 'pos'], ['#jheel', 'heel'], ['#jgat', 'gat']].forEach(([id, k]) => $(id, md.box).onchange = e => { o[k] = e.target.checked; draw(); });
      $('#jgok', md.box).onclick = () => { const list = generate(o); if (!list.length) return toast('Met deze getallen lukt het niet. Kies andere getallen.'); md.close(); Sound.good(); onAdd(list); };
    };
    draw();
  }

  /* ---------- een lijst plakken ---------- */
  function pasteModal(onAdd) {
    const md = modal(`<h2>Een lijst plakken</h2>
      <p class="muted">Eén opgave per regel. Zo schrijf je ze:</p>
      <ul class="jp-howto"><li><code>7 x 8</code> of <code>12 + 5 =</code> wordt een som</li><li><code>Hoofdstad van Frankrijk = Parijs</code> wordt een open vraag</li><li><code>Welk dier blaft? ; *hond ; kat ; vis</code> wordt meerkeuze (het sterretje is het goede antwoord)</li></ul>
      <textarea class="field" id="jpt" rows="9" placeholder="7 x 8&#10;Hoofdstad van Frankrijk = Parijs&#10;Welk dier blaft? ; *hond ; kat ; vis"></textarea>
      <p class="jp-count" id="jpc">0 opgaven herkend</p><button class="btn play big block" id="jpok" disabled>Toevoegen</button>`, 'jp-gen');
    const t = $('#jpt', md.box), c = $('#jpc', md.box), ok = $('#jpok', md.box);
    t.oninput = () => { const n = parseList(t.value).length; c.textContent = `${n} ${n === 1 ? 'opgave' : 'opgaven'} herkend`; ok.disabled = !n; };
    ok.onclick = () => { const list = parseList(t.value); md.close(); Sound.good(); onAdd(list); };
    setTimeout(() => t.focus(), 100);
  }

  /* ---------- bekijken als leerling ---------- */
  function tryModal(S) {
    const qs = K().customQs(S.items), X = { i: 0, r: 0, ans: null };
    const md = modal(`<div id="jtry" class="kl kl-stu jp-try"></div>`, 'jp-trybox');
    const draw = () => {
      const el = $('#jtry', md.box);
      if (X.i >= qs.length) { el.innerHTML = `<div class="kl-msgbox pop-in"><span class="kl-owl">${Art.owl('cheer', 100)}</span><h2>Klaar!</h2><p>${X.r} van de ${qs.length} goed. Zo ziet een leerling het.</p><button class="btn play" id="jtagain">Nog een keer</button></div>`; $('#jtagain', el).onclick = () => { X.i = 0; X.r = 0; X.ans = null; draw(); }; return; }
      const q = qs[X.i], a = X.ans;
      el.innerHTML = `<div class="kl-qhead"><span class="kl-qnum">Vraag ${X.i + 1} van ${qs.length}</span><span class="kl-answered">${X.r} goed</span></div>
        <div class="panel kl-board">${K().qBlock(q)}${a ? `<div class="kl-fb ${a.ok ? 'ok' : 'nok'}"><b>${a.ok ? 'Goed zo!' : 'Net niet.'}</b>${a.ok ? '' : `<span>Het goede antwoord is <b>${esc(String(q.answer))}</b></span>`}${q.explain && !a.ok ? `<p>${q.explain}</p>` : ''}<button class="btn play" id="jtnext">Volgende</button></div>` : ''}</div>`;
      if (!a) K().bindQ(el, q, v => { X.ans = { ok: isCorrect(q, v) }; if (X.ans.ok) { X.r++; Sound.good(); } else Sound.bad(); draw(); });
      else { $$('.opt', el).forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); }); $('#jtnext', el).onclick = () => { X.i++; X.ans = null; draw(); }; }
    };
    draw();
  }

  /* ---------- als huiswerk geven ---------- */
  function hwModal(S) {
    const items = S.items.filter(itemOk), k = keuze();
    const d0 = new Date(); d0.setDate(d0.getDate() + 7);
    const st = { title: S.name, teacher: k.teacher || '', due: K().iso(d0), mix: true };
    const md = modal(`<h2>Geef als huiswerk</h2><div id="jhf"></div>`, 'jp-small');
    const draw = () => {
      $('#jhf', md.box).innerHTML = `<p class="muted">${items.length} opgaven uit <b>${esc(S.name)}</b> · groep ${S.group}</p>
        <label class="lbl">Naam van het huiswerk<input class="field" id="jht" maxlength="40" value="${esc(st.title)}"></label>
        <label class="lbl">Jouw naam (zien de leerlingen)<input class="field" id="jhn" maxlength="30" placeholder="Bijvoorbeeld juf Anna of meester Tim" value="${esc(st.teacher)}"></label>
        <label class="lbl">Inleveren voor</label><button class="btn block jp-date" id="jhd">${Ico.mini('kalender')}${K().dueLabel(st.due)}</button>
        <label class="jp-check"><input type="checkbox" id="jhm" ${st.mix ? 'checked' : ''}> Vragen in een andere volgorde zetten (voor iedereen dezelfde)</label>
        <p class="kl-err" id="jherr"></p><button class="btn play big block" id="jhok">Huiswerk klaarzetten</button>`;
      const keep = () => { st.title = $('#jht', md.box).value.trim(); st.teacher = $('#jhn', md.box).value.trim(); st.mix = $('#jhm', md.box).checked; };
      $('#jhd', md.box).onclick = () => { keep(); K().pickDate(st.due, K().iso(new Date()), v => { st.due = v; draw(); }); };
      $('#jhok', md.box).onclick = async () => {
        keep(); const b = $('#jhok', md.box); b.disabled = true; b.textContent = 'Bezig...';
        try {
          const kk = keuze(); if (st.teacher && st.teacher !== kk.teacher) K().LS.set('slimzy-klas-keuze', { ...kk, teacher: st.teacher });
          const hw = await K().hwCreateCustom({ items, title: st.title || S.name, teacher: st.teacher, group: S.group, due: K().dayOf(K().fromIso(st.due)), mix: st.mix, setName: S.name });
          md.close(); Sound.good(); App.go('#/klas/huiswerk/' + hw.code);
        } catch (e) {
          b.disabled = false; b.textContent = 'Huiswerk klaarzetten';
          $('#jherr', md.box).textContent = /Log in/.test(e.message) ? e.message : 'Dat lukte niet. Controleer het internet en probeer het opnieuw.';
        }
      };
    };
    draw();
  }

  /* ---------- een les in de klas ---------- */
  function lesModal(S) {
    const items = S.items.filter(itemOk), k = keuze(), st = { teacher: k.teacher || '', time: 30, mix: false };
    const md = modal(`<h2>Start een les</h2><div id="jlf"></div>`, 'jp-small');
    const draw = () => {
      $('#jlf', md.box).innerHTML = `<p class="muted">De leerlingen doen mee met een QR-code. Je kunt de ${items.length} opgaven samen als quiz doen, of iedereen in eigen tempo laten oefenen.</p>
        <label class="lbl">Jouw naam (zien de leerlingen)<input class="field" id="jln" maxlength="30" placeholder="Bijvoorbeeld juf Anna of meester Tim" value="${esc(st.teacher)}"></label>
        <label class="lbl">Tijd per vraag bij de quiz</label><div class="seg" id="jlt">${[[0, 'Geen'], [20, '20 sec'], [30, '30 sec'], [60, '1 min']].map(([v, t]) => `<button data-v="${v}" class="${st.time === v ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="jp-check"><input type="checkbox" id="jlm" ${st.mix ? 'checked' : ''}> Vragen husselen</label>
        <p class="kl-err" id="jlerr"></p><button class="btn play big block" id="jlok">Klas openen</button>`;
      $$('#jlt button', md.box).forEach(b => b.onclick = () => { st.teacher = $('#jln', md.box).value.trim(); st.mix = $('#jlm', md.box).checked; st.time = +b.dataset.v; draw(); });
      $('#jlok', md.box).onclick = () => {
        st.teacher = $('#jln', md.box).value.trim(); st.mix = $('#jlm', md.box).checked;
        const b = $('#jlok', md.box); b.disabled = true; b.textContent = 'De klas wordt geopend...';
        const lesson = { teacher: st.teacher, name: S.name, group: S.group, topics: [], level: 2, count: items.length, time: st.time, custom: items, mix: st.mix };
        K().openRoom(lesson, (h, err) => {
          if (h) { md.close(); Sound.good(); return App.go('#/klas/les'); }
          b.disabled = false; b.textContent = 'Klas openen';
          $('#jlerr', md.box).textContent = err === 'browser-incompatible' ? 'Deze browser kan geen klas openen. Probeer Safari of Chrome.' : 'Er is geen verbinding met de klasdienst. Controleer het internet en probeer het opnieuw.';
        });
      };
    };
    draw();
  }

  /* ---------- huiswerk ---------- */
  function vHuiswerk(m) {
    const list = K().hwList(), today0 = K().dayOf(new Date());
    const row = h => { const rs = h.results || [], av = rs.length ? Math.round(rs.reduce((s, r) => s + r.r / Math.max(1, r.n), 0) / rs.length * 100) : null;
      return `<tr><td><a href="#/klas/huiswerk/${h.code}"><b>${esc(K().hwTitle(h))}</b></a><small>${h.custom ? 'Eigen opgaven' : 'Slimzy-onderwerpen'} · groep ${h.group}</small></td>
        <td class="mono">${K().niceCode(h.code)}</td><td>${K().fmtDay(h.due)}${h.due < today0 ? ' <span class="kl-late">voorbij</span>' : ''}</td><td>${rs.length}</td><td>${av === null ? '-' : av + '%'}</td>
        <td><a class="btn small" href="#/klas/huiswerk/${h.code}">Bekijk</a></td></tr>`; };
    shell(m, 'huiswerk', head('Huiswerk', 'Al het huiswerk dat je hebt klaargezet. Uitslagen komen vanzelf binnen.', `<a class="btn" href="#/klas">${GI.plus}Met Slimzy-onderwerpen</a><a class="btn play" href="#/docent/sets">${GI.plus}Met eigen opgaven</a>`)
      + (list.length ? `<div class="panel jp-table"><table><thead><tr><th>Huiswerk</th><th>Code</th><th>Inleveren voor</th><th>Ingeleverd</th><th>Gemiddeld</th><th></th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>`
        : `<div class="panel jp-empty">${Art.owl('happy', 90)}<h2>Nog geen huiswerk</h2><p>Geef een set met eigen opgaven als huiswerk, of kies onderwerpen van Slimzy.</p></div>`));
    const n0 = list.reduce((s, h) => s + (h.results || []).length, 0);
    K().hwPull().then(() => { if (location.hash === '#/docent/huiswerk' && K().hwList().reduce((s, h) => s + (h.results || []).length, 0) !== n0) App.route(); });
  }

  /* ---------- uitslagen ---------- */
  function vUitslagen(m) {
    const list = K().hwList(), all = list.flatMap(h => (h.results || []).map(r => ({ ...r, hw: h })));
    const kids = {};
    all.forEach(r => { const k = r.name.trim().toLowerCase(); const x = kids[k] || (kids[k] = { name: r.name, n: 0, sum: 0, last: 0, list: [] }); x.n++; x.sum += r.r / Math.max(1, r.n); x.last = Math.max(x.last, r.when); x.list.push(r); });
    const rows = Object.values(kids).sort((a, b) => a.name.localeCompare(b.name));
    const bar = p => `<span class="jp-bar"><i style="width:${p}%;background:${p >= 75 ? '#2ecc71' : p >= 55 ? '#ffb020' : '#ff6b6b'}"></i></span>`;
    shell(m, 'uitslagen', head('Uitslagen', 'Per leerling: hoeveel huiswerk is ingeleverd en hoeveel er goed was.', all.length ? `<button class="btn" id="jcsv">${GI.dl}Download (Excel)</button>` : '')
      + (rows.length ? `<div class="panel jp-table"><table><thead><tr><th>Leerling</th><th>Ingeleverd</th><th>Gemiddeld goed</th><th>Laatst</th></tr></thead><tbody>
          ${rows.map((x, i) => { const p = Math.round(x.sum / x.n * 100); return `<tr class="jp-kid" data-i="${i}"><td><b>${esc(x.name)}</b></td><td>${x.n}</td><td>${bar(p)} ${p}%</td><td>${fmtDate(x.last)}</td></tr>
            <tr class="jp-kid-d" data-d="${i}" hidden><td colspan="4">${x.list.sort((a, b) => b.when - a.when).map(r => `<div><a href="#/klas/huiswerk/${r.hw.code}">${esc(K().hwTitle(r.hw))}</a><span>${r.r} van ${r.n} goed (${pct(r.r, r.n)}%) · ${fmtDate(r.when)}</span></div>`).join('')}</td></tr>`; }).join('')}
        </tbody></table><p class="muted jp-tip">Tik op een leerling voor alle uitslagen.</p></div>`
        : `<div class="panel jp-empty">${Art.owl('think', 90)}<h2>Nog geen uitslagen</h2><p>Zodra leerlingen huiswerk inleveren, zie je hier per leerling hoe het gaat.</p></div>`));
    $$('.jp-kid', m).forEach(r => r.onclick = () => { const d = $(`.jp-kid-d[data-d="${r.dataset.i}"]`, m); d.hidden = !d.hidden; r.classList.toggle('open', !d.hidden); });
    const c = $('#jcsv', m); if (c) c.onclick = () => {
      const q = v => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [['Leerling', 'Huiswerk', 'Code', 'Goed', 'Vragen', 'Procent', 'Ingeleverd op'].map(q).join(';')]
        .concat(all.sort((a, b) => a.name.localeCompare(b.name) || a.when - b.when).map(r => [r.name, K().hwTitle(r.hw), r.hw.code, r.r, r.n, pct(r.r, r.n), new Date(r.when).toLocaleString('nl-NL')].map(q).join(';')));
      const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'slimzy-uitslagen.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    K().hwPull().then(() => { if (location.hash === '#/docent/uitslagen' && K().hwList().flatMap(h => h.results || []).length !== all.length) App.route(); });
  }

  /* ---------- toegang: alleen breed scherm, en ingelogd ---------- */
  function gate(m) {
    if (!wide()) {
      m.innerHTML = `<div class="jp-gate"><div class="panel">${Art.owl('think', 110)}<h1>Het docentenportaal werkt op een tablet of computer</h1><p>Hier maak je eigen sommen en vragen, en bekijk je alle uitslagen. Daar is een groter scherm voor nodig. Open Slimzy op je tablet of computer en ga naar Klas.</p><a class="btn play" href="#/klas">Naar de klas</a></div></div>`;
      return false;
    }
    if (Cloud.on && !Cloud.ready) { m.innerHTML = ''; return false; }
    if (Cloud.on && !Cloud.user) {
      m.innerHTML = `<div class="jp-gate"><div class="panel">${Art.owl('happy', 110)}<h1>Log in voor het docentenportaal</h1><p>Je opgaven en uitslagen worden in je account bewaard, zodat je ze op elk apparaat hebt.</p><div class="row center"><a class="btn play" href="#/inloggen">Inloggen</a><a class="btn" href="#/aanmelden">Account maken</a></div></div></div>`;
      return false;
    }
    return true;
  }

  /* ---------- aansluiten op de app ---------- */
  const _route = App.route;
  App.route = function () {
    const [view, a, b, c] = (location.hash.slice(2) || '').split('/');
    if (view === 'juf') { history.replaceState(null, '', location.hash.replace('#/juf', '#/docent')); return App.route(); } /* oude links */
    if (view !== 'docent') return _route.apply(this, arguments);
    if (this.cleanup) { try { this.cleanup(); } catch (e) { } this.cleanup = null; }
    Speech.stop(); this.prevView = 'juf'; this.underCover = false; this.started = true; this.say = null;
    document.body.dataset.view = 'juf';
    $('#hudwrap').innerHTML = ''; $('#navwrap').innerHTML = '';
    $$('.kl-modal.jp-modal').forEach(x => x.remove());
    const m = $('#main'); m.innerHTML = ''; m.style.transform = ''; m.style.opacity = ''; Scroller.to(0);
    try { this.topColor('kaart'); } catch (e) { }
    if (!Klas.teaches()) { m.innerHTML = `<div class="jp-gate"><div class="panel">${Art.owl('think', 110)}<h1>Het docentenportaal is voor juffen en meesters</h1><p>Zet in het ouderportaal bij Instellingen <b>Ik geef les</b> aan. Daarna kun je hier eigen sommen en vragen maken en alle uitslagen bekijken.</p><a class="btn play" href="#/parents">Naar het ouderportaal</a> <a class="btn" href="#/klas">Terug</a></div></div>`; return; }
    if (!gate(m)) return;
    if (a === 'sets') return vSets(m);
    if (a === 'set') return vSet(m, b, c);
    if (a === 'huiswerk') return vHuiswerk(m);
    if (a === 'uitslagen') return vUitslagen(m);
    return vHome(m);
  };
  /* een link naar het portaal (#/docent) moet ook bij een nieuw bezoek blijven staan */
  const _init = App.init;
  App.init = function () {
    if (/^#\/(docent|juf)/.test(location.hash)) try { sessionStorage.setItem('slimzy_bezoek', '1'); } catch (e) { }
    return _init.apply(this, arguments);
  };
  /* van telefoon naar tablet (of andersom) draaien: opnieuw opbouwen */
  let wasWide = wide();
  addEventListener('resize', () => { const w = wide(); if (w !== wasWide && location.hash.startsWith('#/docent')) { wasWide = w; App.route(); } wasWide = w; });

  return { generate, parseList };
})();

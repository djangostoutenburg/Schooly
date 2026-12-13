/* Slimzy – cadeautjes geven, ruilen en een verlanglijstje (in het Speelhuis, alleen met vrienden).
   - Cadeautje: kies iets uit je spullen (kleding, huisdier, meubel uit je opslag), iets van het verlanglijstje van je vriend
     (dat koop je dan met je munten) of wat munten. Is je vriend niet online, dan blijft het cadeautje "onderweg" en komt
     het aan zodra jullie allebei online zijn. Zolang het onderweg is, kun je het terugnemen.
   - Ruilen: alleen als je vriend online is. Allebei leggen jullie iets neer; pas als jullie allebei op "Ruilen" tikken
     (en niemand daarna nog iets verandert), gaat de ruil door.
   - Verlanglijstje: tik op het hartje in de winkel. Je vrienden zien je lijstje als ze je een cadeautje willen geven.
   Veilig: alleen met vrienden, hooguit 3 cadeautjes, 5 ruilen en 50 munten per dag, en ouders kunnen het uitzetten.
   De berichten gaan over de vriendenverbinding van het Speelhuis (PeerJS); ze beginnen met '_'. */
const Ruilen = (() => {
  if (typeof Speelhuis === 'undefined' || !Speelhuis.vriend) return null;
  const V = Speelhuis.vriend, HK = Speelhuis.hook;
  const MAXC = 3, MAXR = 5, MAXM = 50, MAXW = 12, MAXUIT = 10, MAXKOOP = 150;
  const TEKST = ['Voor jou!', 'Fijne dag!', 'Omdat je mijn vriend bent', 'Gefeliciteerd!', 'Dankjewel!', 'Veel plezier ermee!'];
  const CATS = ['hat', 'glasses', 'pattern', 'pet'];
  const dag = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const aan = () => V.on() && Store.data.settings.speelhuisRuil !== false;
  const R = (p = Store.profile) => {
    const r = p.ruil || (p.ruil = {});
    if (r.dag !== dag()) { r.dag = dag(); r.cadeaus = 0; r.ruilen = 0; r.munten = 0; r.koop = 0; }
    r.uit = r.uit || []; r.inbox = r.inbox || []; r.wens = r.wens || []; r.gekregen = r.gekregen || []; r.log = r.log || [];
    return r;
  };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const logboek = (p, tekst) => { const r = R(p); r.log.unshift({ t: Date.now(), tekst }); r.log = r.log.slice(0, 40); };

  /* ---------- spullen: sleutels zoals 'hat:pet' (kleding en huisdieren) of 'f:bed-blauw' (meubel) ---------- */
  function info(k) {
    if (typeof k !== 'string') return null;
    const [cat, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
    if (cat === 'f') { const F = Speelhuis.FURNI[id]; return F ? { k, cat, id, naam: F.name, prijs: F.price, soort: 'Meubel' } : null; }
    if (!CATS.includes(cat)) return null;
    const b = SHOP[cat] && SHOP[cat].items.find(x => x[0] === id), w = !b && Winkel.find(cat, id);
    if (!b && !w) return null;
    return { k, cat, id, naam: b ? b[2] : w.label, prijs: b ? b[1] : w.price, soort: Winkel.CATN[cat] };
  }
  function pic(k) {
    const it = info(k); if (!it) return '';
    if (it.cat === 'f') return Speelhuis.furniPic(it.id);
    const L = (Store.profile && Store.profile.look) || Art.defaultLook();
    return it.cat === 'pet' ? Art.pet(it.id) : it.cat === 'pattern' ? Art.kid({ ...L, pattern: it.id }, 56) : Art.kidHead({ ...L, [it.cat]: it.id }, 56);
  }
  const heeft = (p, k) => { const it = info(k); if (!it) return false; return it.cat === 'f' ? (V.inv(p)[it.id] || 0) > 0 : p.owned.includes(k); };
  function weg(p, k) {
    const it = info(k); if (!it || !heeft(p, k)) return false;
    if (it.cat === 'f') { const I = V.inv(p); I[it.id]--; if (!I[it.id]) delete I[it.id]; return true; }
    p.owned = p.owned.filter(x => x !== k);
    if (it.cat === 'pet') { if (p.equip.pet === it.id) p.equip.pet = null; } else if (p.look[it.cat] === it.id) p.look[it.cat] = null;
    return true;
  }
  /* erbij: had je het al (kleding), dan krijg je de munten die het waard is */
  function erbij(p, k) {
    const it = info(k); if (!it) return { munten: 0 };
    if (it.cat === 'f') { const I = V.inv(p); I[it.id] = (I[it.id] || 0) + 1; return {}; }
    if (p.owned.includes(k)) { p.coins += it.prijs; return { munten: it.prijs }; }
    p.owned.push(k); return {};
  }
  /* wat kan ik weggeven? */
  const mijnSpullen = p => [
    ...p.owned.filter(k => CATS.some(c => k.startsWith(c + ':')) && info(k)),
    ...Object.keys(V.inv(p)).filter(f => V.inv(p)[f] > 0).map(f => 'f:' + f).filter(info)
  ];
  const draagt = (p, k) => { const it = info(k); return it && it.cat !== 'f' && (it.cat === 'pet' ? p.equip.pet === it.id : p.look[it.cat] === it.id); };
  const watTekst = w => w.munten ? `${w.munten} munten` : (info(w.k) || {}).naam || 'iets';
  const watPic = w => w.munten ? `<span class="rl-munt">${Art.icons.munt}<b>${w.munten}</b></span>` : pic(w.k);
  const okWat = w => w && typeof w === 'object' && (w.munten ? Number.isInteger(w.munten) && w.munten > 0 && w.munten <= MAXM : !!info(w.k));
  const muntOver = p => Math.max(0, Math.min(MAXM - R(p).munten, p.coins));

  /* ---------- het verlanglijstje ---------- */
  const wens = p => R(p).wens.filter(info);
  function wensZet(k, aanZet) {
    const p = Store.profile, r = R(p);
    r.wens = r.wens.filter(x => x !== k);
    if (aanZet) { if (r.wens.length >= MAXW) { toast(`Je verlanglijstje is vol (${MAXW} dingen). Haal eerst iets weg.`); return false; } r.wens.unshift(k); }
    Store.save(); deelWens(); return true;
  }
  const deelWens = () => V.friends().forEach(f => V.send(f.code, { t: '_wens', list: wens(Store.profile) }));
  /* het hartje in de winkels (kleding en meubels) */
  const hart = k => `<span class="rl-hart ${R().wens.includes(k) ? 'on' : ''}" role="button" tabindex="0" data-k="${esc(k)}" aria-label="Op mijn verlanglijstje">${Ico.mini('hart')}</span>`;
  document.addEventListener('click', e => {
    const h = e.target.closest && e.target.closest('.rl-hart'); if (!h) return;
    e.stopPropagation(); e.preventDefault();
    if (!aan()) { toast('Het verlanglijstje staat uit.'); return; }
    const on = !h.classList.contains('on');
    if (!wensZet(h.dataset.k, on)) return;
    $$(`.rl-hart[data-k="${h.dataset.k}"]`).forEach(x => x.classList.toggle('on', on));
    Sound.click(); toast(on ? 'Op je verlanglijstje gezet. Je vrienden kunnen het nu zien.' : 'Van je verlanglijstje gehaald.');
  }, true);
  HK.fcard = f => aan() ? hart('f:' + f) : '';
  const _shop = App.vShop;
  App.vShop = function (m, tab) {
    const r = _shop.apply(this, arguments);
    if (aan() && Store.profile) $$('.shop-item[data-id]:not(.dance-item):not(.owned)', m).forEach(b => {
      const cat = b.dataset.cat || tab; if (!CATS.includes(cat)) return;
      b.insertAdjacentHTML('beforeend', hart(cat + ':' + b.dataset.id));
    });
    return r;
  };

  /* ---------- cadeautjes ---------- */
  function stuurUit(code) {
    const r = R(); r.uit.filter(u => u.naar === code).forEach(u => V.send(code, { t: '_cd', id: u.id, wat: u.wat, tekst: u.tekst }));
  }
  function geef(fr, wat, tekst, koop) {
    const p = Store.profile, r = R(p);
    if (r.cadeaus >= MAXC) return 'Je hebt vandaag al ' + MAXC + ' cadeautjes gegeven. Morgen kan het weer.';
    if (r.uit.length >= MAXUIT) return 'Er zijn al veel cadeautjes onderweg. Wacht tot je vrienden ze hebben gekregen.';
    if (wat.munten) {
      if (wat.munten > muntOver(p)) return 'Zoveel munten kun je vandaag niet meer geven.';
      p.coins -= wat.munten; r.munten += wat.munten;
    } else if (koop) {
      const it = info(wat.k); if (!it || p.coins < it.prijs) return 'Je hebt niet genoeg munten.';
      if ((r.koop || 0) + it.prijs > MAXKOOP) return `Je kunt per dag voor hooguit ${MAXKOOP} munten iets kopen voor een vriend.`;
      p.coins -= it.prijs; r.koop = (r.koop || 0) + it.prijs;
    } else if (!weg(p, wat.k)) return 'Dat heb je niet meer.';
    r.cadeaus++;
    const u = { id: uid(), naar: fr.code, naam: fr.name, wat, tekst: TEKST.includes(tekst) ? tekst : TEKST[0], koop: !!koop, op: Date.now() };
    r.uit.push(u); logboek(p, `Cadeautje aan ${fr.name}: ${watTekst(wat)}`);
    Store.save(); try { App.updateTop(); } catch (e) { }
    stuurUit(fr.code);
    return null;
  }
  /* terugnemen kan zolang het cadeautje nog onderweg is */
  function terug(id) {
    const p = Store.profile, r = R(p), u = r.uit.find(x => x.id === id); if (!u) return;
    r.uit = r.uit.filter(x => x !== u);
    if (u.wat.munten) { p.coins += u.wat.munten; r.munten = Math.max(0, r.munten - u.wat.munten); }
    else if (u.koop) { const pr = (info(u.wat.k) || {}).prijs || 0; p.coins += pr; r.koop = Math.max(0, (r.koop || 0) - pr); }
    else erbij(p, u.wat.k);
    r.cadeaus = Math.max(0, r.cadeaus - 1);
    if (V.online(u.naar)) V.send(u.naar, { t: '_cdweg', id });
    logboek(p, `Cadeautje teruggenomen: ${watTekst(u.wat)}`);
    Store.save(); try { App.updateTop(); } catch (e) { }
  }
  function openCadeau(id) {
    const p = Store.profile, r = R(p), c = r.inbox.find(x => x.id === id); if (!c) return;
    r.inbox = r.inbox.filter(x => x !== c);
    let extra = '';
    if (c.wat.munten) p.coins += c.wat.munten;
    else { const res = erbij(p, c.wat.k); if (res.munten) extra = `Dit had je al, dus je krijgt <b>${res.munten} munten</b>.`; }
    logboek(p, `Cadeautje van ${c.naam}: ${watTekst(c.wat)}`);
    Store.save(); try { App.updateTop(); } catch (e) { }
    const it = info(c.wat.k), b = V.modal(`<div class="rl-open"><div class="rl-doos">${Ico.cadeau}</div>
      <div class="rl-inhoud"><span class="rl-pic big">${watPic(c.wat)}</span></div>
      <h2>${esc(c.wat.munten ? c.wat.munten + ' munten' : it ? it.naam : 'Een cadeautje')}</h2>
      <p class="muted">Van <b>${esc(c.naam)}</b>: "${esc(c.tekst)}"</p>${extra ? `<p class="rl-extra">${extra}</p>` : ''}
      <p class="muted">${c.wat.munten ? 'De munten staan bij jouw munten.' : it && it.cat === 'f' ? 'Het staat in je opslag. Zet het neer in je huis!' : 'Je kunt het aandoen bij Mijn figuur.'}</p>
      <div class="sh-askb"><button class="btn play" data-dank>${Ico.mini('hart')}Zeg dankjewel</button></div></div>`, 'rl-box');
    Sound.win();
    confetti(1800, { at: $('.rl-inhoud', b) });
    $('[data-dank]', b).onclick = () => {
      Sound.click();
      const ok = V.send(c.van, { t: '_dank', id: c.id });
      if (!ok) { const r2 = R(); r2.dank = (r2.dank || []).concat([{ naar: c.van, id: c.id }]).slice(-20); Store.save(); }
      toast(ok ? `Je hebt ${c.naam} bedankt!` : `${c.naam} is nu niet online. Het dankjewel komt later aan.`); b.remove(); paint();
    };
    paint();
  }

  /* ---------- berichten van vrienden ---------- */
  HK.hi.push(code => {
    if (!Store.profile) return;
    V.send(code, { t: '_wens', list: aan() ? wens(Store.profile) : [] });
    if (!aan()) return;
    stuurUit(code);
    const r = R(), d = (r.dank || []).filter(x => x.naar === code);
    if (d.length) { d.forEach(x => V.send(code, { t: '_dank', id: x.id })); r.dank = r.dank.filter(x => x.naar !== code); Store.save(); }
  });
  HK.msg.push((code, d, fr) => {
    const p = Store.profile; if (!p) return;
    if (d.t === '_wens') { fr.wens = Array.isArray(d.list) ? d.list.filter(k => typeof k === 'string' && info(k)).slice(0, MAXW) : []; Store.save(); return; }
    if (!aan()) { if (d.t === '_rq') V.send(code, { t: '_rnee', why: 'uit' }); return; }
    const r = R(p);
    if (d.t === '_cd' && typeof d.id === 'string' && d.id.length < 40 && okWat(d.wat)) {
      if (!r.gekregen.includes(d.id)) {
        r.gekregen = r.gekregen.concat([d.id]).slice(-150);
        r.inbox.push({ id: d.id, van: code, naam: fr.name, wat: d.wat.munten ? { munten: d.wat.munten } : { k: d.wat.k }, tekst: TEKST.includes(d.tekst) ? d.tekst : TEKST[0], op: Date.now() });
        Store.save(); Sound.good(); toast(`${Ico.mini('cadeau')} ${esc(fr.name)} heeft je een cadeautje gestuurd! Kijk in het Speelhuis.`, 4500); paint();
      }
      V.send(code, { t: '_cdok', id: d.id }); return;
    }
    if (d.t === '_cdweg') { const i = r.inbox.findIndex(x => x.id === d.id && x.van === code); if (i >= 0) { r.inbox.splice(i, 1); Store.save(); paint(); } return; }
    if (d.t === '_cdok') {
      const u = r.uit.find(x => x.id === d.id && x.naar === code); if (!u) return;
      r.uit = r.uit.filter(x => x !== u); Store.save();
      toast(`${esc(fr.name)} heeft je cadeautje gekregen!`); paint(); return;
    }
    if (d.t === '_dank') { Sound.good(); toast(`${Ico.mini('cadeau')} ${esc(fr.name)} zegt dankjewel voor je cadeautje!`, 4000); return; }
    ruilBericht(code, d, fr);
  });
  /* nog niet bezorgd? probeer het af en toe opnieuw */
  setInterval(() => { if (!Store.profile || !aan()) return; const r = R(); [...new Set(r.uit.map(u => u.naar))].forEach(c => { if (V.online(c)) stuurUit(c); }); }, 30000);

  /* ---------- ruilen (allebei online) ---------- */
  let T = null;
  const bod = o => ({ items: (o.items || []).slice(0, 3), munten: o.munten || 0 });
  const okBod = o => o && Array.isArray(o.items) && o.items.length <= 3 && o.items.every(k => typeof k === 'string' && info(k)) && Number.isInteger(o.munten || 0) && (o.munten || 0) >= 0 && (o.munten || 0) <= MAXM;
  function ruilVraag(fr) {
    const p = Store.profile;
    if (T) return toast('Je bent al aan het ruilen.');
    if (R(p).ruilen >= MAXR) return toast(`Je hebt vandaag al ${MAXR} keer geruild. Morgen kan het weer.`);
    if (!V.online(fr.code)) return toast(`${fr.name} is niet online. Ruilen kan alleen als jullie allebei online zijn.`);
    V.send(fr.code, { t: '_rq' }); Sound.click();
    T = { code: fr.code, naam: fr.name, wacht: true };
    toast(`Je vraagt ${fr.name} om te ruilen...`);
    T.tm = setTimeout(() => { if (T && T.wacht) { T = null; toast(`${fr.name} geeft geen antwoord.`); } }, 45000);
  }
  function ruilBericht(code, d, fr) {
    const p = Store.profile;
    if (d.t === '_rq') {
      if (T || R(p).ruilen >= MAXR) return V.send(code, { t: '_rnee', why: T ? 'bezig' : 'op' });
      T = { code, naam: fr.name, vraag: true };
      Sound.good();
      V.choose(`<b>${esc(fr.name)}</b> wil met je ruilen. Doe je mee?`, fr.look, 'Ja, ruilen!', 'Nee').then(ja => {
        if (!T || T.code !== code) return;
        if (!ja) { T = null; V.send(code, { t: '_rnee' }); return; }
        V.send(code, { t: '_rja' }); ruilOpen(code, fr.name);
      });
      return;
    }
    if (!T || T.code !== code) return;
    if (d.t === '_rnee') { clearTimeout(T.tm); T = null; toast(d.why === 'uit' ? `${fr.name} kan nu niet ruilen.` : d.why === 'op' ? `${fr.name} heeft vandaag al genoeg geruild.` : d.why === 'bezig' ? `${fr.name} is al aan het ruilen.` : `${fr.name} wil nu niet ruilen.`); return; }
    if (d.t === '_rja' && T.wacht) { clearTimeout(T.tm); ruilOpen(code, fr.name); return; }
    if (!T.box) return;
    if (d.t === '_ro' && okBod(d) && Number.isInteger(d.v)) { T.zij = bod(d); T.zv = d.v; T.mijnOk = null; T.zijOk = null; ruilTeken(); return; }
    if (d.t === '_rok') { T.zijOk = { mv: d.mv, tv: d.tv }; ruilKlaar(); ruilTeken(); return; }
    if (d.t === '_rnok') { T.zijOk = null; ruilTeken(); return; }
    if (d.t === '_rstop') { ruilDicht(`${fr.name} is gestopt met ruilen.`); }
  }
  function ruilOpen(code, naam) {
    const p = Store.profile;
    T = { code, naam, mijn: { items: [], munten: 0 }, zij: { items: [], munten: 0 }, v: 0, zv: 0, mijnOk: null, zijOk: null };
    const fr = V.friendOf(code);
    T.box = V.modal(`<h2>${Ico.mini('herhaal')}Ruilen met ${esc(naam)}</h2>
      <div class="rl-ruil"><div class="rl-kant mijn"><b>Jij geeft</b><div class="rl-bod" id="rlmijn"></div></div>
        <div class="rl-pijl">${Ico.herhaal}</div>
        <div class="rl-kant zij">${V.headOf(fr && fr.look, 40)}<b>${esc(naam)} geeft</b><div class="rl-bod" id="rlzij"></div></div></div>
      <p class="rl-status" id="rlst"></p>
      <h3 class="rl-h">Kies wat jij wilt geven <small>(hooguit 3 dingen)</small></h3>
      <div class="rl-grid" id="rlkies"></div>
      <div class="rl-muntrij" id="rlmunt"></div>
      <div class="sh-askb"><button class="btn" id="rlstop">Stoppen</button><button class="btn play" id="rlok">${Ico.mini('check')}Ruilen!</button></div>`, 'rl-box rl-ruilbox');
    const x = $('.kl-x', T.box); x.onclick = () => ruilDicht(null, true);
    const box = T.box; box.onclick = e => { if (e.target === box) ruilDicht(null, true); };
    $('#rlstop', T.box).onclick = () => ruilDicht(null, true);
    $('#rlok', T.box).onclick = () => {
      if (!T) return;
      if (!T.mijn.items.length && !T.mijn.munten && !T.zij.items.length && !T.zij.munten) return toast('Leg eerst iets neer om te ruilen.');
      if (T.mijnOk) { T.mijnOk = null; V.send(T.code, { t: '_rnok' }); return ruilTeken(); }
      T.mijnOk = { mv: T.v, tv: T.zv }; V.send(T.code, { t: '_rok', mv: T.v, tv: T.zv }); Sound.click();
      ruilKlaar(); ruilTeken();
    };
    T.iv = setInterval(() => { if (T && !V.online(T.code)) ruilDicht(`${naam} is niet meer online. Er is niets geruild.`); }, 2500);
    ruilTeken();
  }
  const wijzig = () => { T.v++; T.mijnOk = null; T.zijOk = null; V.send(T.code, { t: '_ro', v: T.v, ...T.mijn }); Sound.click(); ruilTeken(); };
  function ruilTeken() {
    if (!T || !T.box) return;
    const p = Store.profile, b = T.box;
    const vak = (o, mijn) => `${o.items.map(k => `<button class="rl-ding" ${mijn ? `data-uit="${esc(k)}"` : 'disabled'}><span class="rl-pic">${pic(k)}</span><small>${esc((info(k) || {}).naam || '')}</small></button>`).join('')}
      ${o.munten ? `<button class="rl-ding" ${mijn ? 'data-muntuit' : 'disabled'}><span class="rl-pic">${watPic({ munten: o.munten })}</span><small>munten</small></button>` : ''}
      ${!o.items.length && !o.munten ? `<span class="rl-leeg">${mijn ? 'Tik hieronder op iets' : 'Nog niets'}</span>` : ''}`;
    $('#rlmijn', b).innerHTML = vak(T.mijn, true); $('#rlzij', b).innerHTML = vak(T.zij, false);
    const lijst = mijnSpullen(p).filter(k => !T.mijn.items.includes(k));
    $('#rlkies', b).innerHTML = lijst.length ? lijst.map(k => `<button class="rl-ding" data-in="${esc(k)}"><span class="rl-pic">${pic(k)}</span><small>${esc(info(k).naam)}</small></button>`).join('') : '<p class="muted">Je hebt nog geen spullen om te ruilen. Koop iets in de winkel of leg munten neer.</p>';
    const mo = Math.min(muntOver(p), MAXM);
    $('#rlmunt', b).innerHTML = mo >= 5 ? `<span>Munten erbij:</span>${[0, 5, 10, 20, 50].filter(n => n <= mo).map(n => `<button class="chipbtn ${T.mijn.munten === n ? 'on' : ''}" data-m="${n}">${n}</button>`).join('')}` : '';
    const st = $('#rlst', b), ok = $('#rlok', b);
    st.textContent = T.mijnOk && T.zijOk ? 'Ruilen...' : T.mijnOk ? `Wachten tot ${T.naam} ook op Ruilen tikt...` : T.zijOk ? `${T.naam} wil ruilen! Tik ook op Ruilen als je het goed vindt.` : 'Als jullie allebei op Ruilen tikken, wordt er geruild.';
    st.classList.toggle('klaar', !!T.zijOk);
    ok.innerHTML = T.mijnOk ? 'Toch nog niet' : `${Ico.mini('check')}Ruilen!`;
    $$('[data-in]', b).forEach(x => x.onclick = () => { if (T.mijn.items.length >= 3) return toast('Je kunt hooguit 3 dingen neerleggen.'); T.mijn.items.push(x.dataset.in); wijzig(); });
    $$('[data-uit]', b).forEach(x => x.onclick = () => { T.mijn.items = T.mijn.items.filter(k => k !== x.dataset.uit); wijzig(); });
    $$('[data-muntuit]', b).forEach(x => x.onclick = () => { T.mijn.munten = 0; wijzig(); });
    $$('[data-m]', b).forEach(x => x.onclick = () => { T.mijn.munten = +x.dataset.m; wijzig(); });
  }
  /* ruilen gaat pas door als we allebei "ja" hebben gezegd tegen precies hetzelfde */
  function ruilKlaar() {
    if (!T || !T.mijnOk || !T.zijOk) return;
    if (T.mijnOk.mv !== T.v || T.mijnOk.tv !== T.zv || T.zijOk.mv !== T.zv || T.zijOk.tv !== T.v) return;
    const p = Store.profile, r = R(p), m = T.mijn, z = T.zij;
    if (!m.items.every(k => heeft(p, k)) || m.munten > p.coins) { V.send(T.code, { t: '_rstop' }); return ruilDicht('Er klopt iets niet. Er is niets geruild.'); }
    m.items.forEach(k => weg(p, k)); p.coins -= m.munten; r.munten += m.munten;
    let dubbel = 0; z.items.forEach(k => { dubbel += erbij(p, k).munten || 0; }); p.coins += z.munten;
    r.ruilen++;
    const t = x => [...x.items.map(k => (info(k) || {}).naam), x.munten ? x.munten + ' munten' : ''].filter(Boolean).join(', ') || 'niets';
    logboek(p, `Geruild met ${T.naam}: ${t(m)} voor ${t(z)}`);
    Store.save(); try { App.updateTop(); } catch (e) { }
    const naam = T.naam; ruilDicht(null);
    Sound.win();
    V.modal(`<div class="rl-open"><div class="rl-doos">${Ico.herhaal}</div><h2>Geruild!</h2><p class="muted">Je hebt geruild met <b>${esc(naam)}</b>.</p>
      <div class="rl-grid">${z.items.map(k => `<div class="rl-ding"><span class="rl-pic">${pic(k)}</span><small>${esc(info(k).naam)}</small></div>`).join('')}${z.munten ? `<div class="rl-ding"><span class="rl-pic">${watPic({ munten: z.munten })}</span><small>munten</small></div>` : ''}</div>
      ${dubbel ? `<p class="rl-extra">Iets had je al, dus je krijgt <b>${dubbel} munten</b>.</p>` : ''}</div>`, 'rl-box');
    paint();
  }
  function ruilDicht(why, zelf) {
    if (!T) return;
    if (zelf) V.send(T.code, { t: '_rstop' });
    clearInterval(T.iv); clearTimeout(T.tm);
    if (T.box) T.box.remove();
    T = null; if (why) toast(why, 3500);
  }

  /* ---------- het cadeau-venster ---------- */
  function cadeauVenster(fr) {
    const p = Store.profile, r = R(p);
    if (r.cadeaus >= MAXC) return toast(`Je hebt vandaag al ${MAXC} cadeautjes gegeven. Morgen kan het weer.`);
    let keuze = null, tekst = TEKST[0];
    const b = V.modal(`<h2>${Ico.mini('cadeau')}Cadeautje voor ${esc(fr.name)}</h2><div id="rlc"></div>`, 'rl-box rl-cbox');
    const teken = () => {
      const c = $('#rlc', b), wl = (fr.wens || []).filter(info), mijn = mijnSpullen(p), mo = muntOver(p);
      if (!keuze) {
        c.innerHTML = `<p class="muted">Je kunt vandaag nog <b>${MAXC - r.cadeaus}</b> ${MAXC - r.cadeaus === 1 ? 'cadeautje' : 'cadeautjes'} geven.${V.online(fr.code) ? '' : ` ${esc(fr.name)} is nu niet online: het cadeautje komt aan zodra jullie allebei online zijn.`}</p>
          ${wl.length ? `<h3 class="rl-h">${Ico.mini('hart')}Op het verlanglijstje van ${esc(fr.name)}</h3><div class="rl-grid">${wl.map(k => { const it = info(k), have = heeft(p, k), kan = have || (p.coins >= it.prijs && (r.koop || 0) + it.prijs <= MAXKOOP);
            return `<button class="rl-ding ${kan ? '' : 'arm'}" data-w="${esc(k)}"><span class="rl-pic">${pic(k)}</span><small>${esc(it.naam)}</small><em>${have ? 'Heb je!' : `<i>${Art.icons.munt}</i>${it.prijs}`}</em></button>`; }).join('')}</div>`
          : `<p class="muted rl-tip">${esc(fr.name)} heeft nog niets op het verlanglijstje gezet${V.online(fr.code) ? '' : ' (of is lang niet online geweest)'}.</p>`}
          <h3 class="rl-h">Uit jouw spullen</h3>${mijn.length ? `<div class="rl-grid">${mijn.map(k => `<button class="rl-ding" data-s="${esc(k)}"><span class="rl-pic">${pic(k)}</span><small>${esc(info(k).naam)}</small>${draagt(p, k) ? '<em>Draag je nu</em>' : k.startsWith('f:') && V.inv(p)[k.slice(2)] > 1 ? `<em>${V.inv(p)[k.slice(2)]}x</em>` : ''}</button>`).join('')}</div>` : '<p class="muted">Je hebt nog geen spullen om weg te geven.</p>'}
          <h3 class="rl-h">Munten</h3>${mo >= 5 ? `<div class="rl-muntrij">${[5, 10, 20, 50].filter(n => n <= mo).map(n => `<button class="chipbtn" data-m="${n}"><i>${Art.icons.munt}</i>${n}</button>`).join('')}</div>` : `<p class="muted">${p.coins < 5 ? 'Je hebt niet genoeg munten.' : 'Je hebt vandaag al genoeg munten gegeven.'}</p>`}`;
        $$('[data-w]', c).forEach(x => x.onclick = () => { const k = x.dataset.w, it = info(k); if (heeft(p, k)) keuze = { wat: { k } }; else if ((r.koop || 0) + it.prijs > MAXKOOP) return toast(`Dit is te duur om te kopen als cadeautje. Per dag kun je voor hooguit ${MAXKOOP} munten iets kopen voor een vriend.`); else if (p.coins >= it.prijs) keuze = { wat: { k }, koop: true }; else return toast(`Je hebt ${it.prijs} munten nodig.`); Sound.click(); teken(); });
        $$('[data-s]', c).forEach(x => x.onclick = () => { keuze = { wat: { k: x.dataset.s } }; Sound.click(); teken(); });
        $$('[data-m]', c).forEach(x => x.onclick = () => { keuze = { wat: { munten: +x.dataset.m } }; Sound.click(); teken(); });
        return;
      }
      const it = info(keuze.wat.k);
      c.innerHTML = `<div class="rl-gekozen"><span class="rl-pic big">${watPic(keuze.wat)}</span><b>${esc(watTekst(keuze.wat))}</b>
          <small class="muted">${keuze.koop ? `Je koopt dit voor ${it.prijs} munten en geeft het aan ${esc(fr.name)}.` : keuze.wat.munten ? `Deze munten gaan van jou naar ${esc(fr.name)}.` : draagt(p, keuze.wat.k) ? 'Je draagt dit nu. Als je het weggeeft, heb je het zelf niet meer.' : 'Als je het weggeeft, heb je het zelf niet meer.'}</small></div>
        <h3 class="rl-h">Kies een kaartje</h3><div class="rl-kaartjes">${TEKST.map(t => `<button class="chipbtn ${t === tekst ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <div class="sh-askb"><button class="btn" data-terug>Iets anders</button><button class="btn play" data-geef>${Ico.mini('cadeau')}Geven</button></div>`;
      $$('[data-t]', c).forEach(x => x.onclick = () => { tekst = x.dataset.t; Sound.click(); teken(); });
      $('[data-terug]', c).onclick = () => { keuze = null; Sound.click(); teken(); };
      $('[data-geef]', c).onclick = () => {
        const fout = geef(fr, keuze.wat, tekst, keuze.koop);
        if (fout) { Sound.bad(); return toast(fout); }
        Sound.good(); b.remove();
        toast(V.online(fr.code) ? `Je cadeautje gaat naar ${fr.name}!` : `Je cadeautje is onderweg. ${fr.name} krijgt het als jullie allebei online zijn.`, 4000);
        paint();
      };
    };
    teken();
  }

  /* ---------- in de vriendenlijst: knoppen ---------- */
  HK.row.push((f, s, mode) => !aan() || mode !== 'start' ? '' :
    `<button class="rl-fbtn" data-rlc="${f.code}" aria-label="Cadeautje geven aan ${esc(f.name)}">${Ico.cadeau}</button>${s ? `<button class="rl-fbtn" data-rlr="${f.code}" aria-label="Ruilen met ${esc(f.name)}">${Ico.herhaal}</button>` : ''}`);
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-rlc],[data-rlr],[data-rlopen],[data-rlterug],[data-rlwensuit]'); if (!t) return;
    if (t.dataset.rlopen) { Sound.click(); return openCadeau(t.dataset.rlopen); }
    if (t.dataset.rlterug) { (async () => { if (!await ask('Dit cadeautje terugnemen? Dan krijg je het weer terug.', 'Terugnemen', 'Nee')) return; terug(t.dataset.rlterug); paint(); })(); return; }
    if (t.dataset.rlwensuit) { wensZet(t.dataset.rlwensuit, false); Sound.click(); return paint(); }
    const fr = V.friendOf(t.dataset.rlc || t.dataset.rlr); if (!fr) return;
    Sound.click();
    if (t.dataset.rlc) cadeauVenster(fr); else ruilVraag(fr);
  });

  /* ---------- het Speelhuis: cadeautjes, onderweg en verlanglijstje ---------- */
  function paneel(p) {
    const r = R(p), wl = wens(p);
    return `${r.inbox.length ? `<div class="panel rl-inbox"><h3>${Ico.mini('cadeau')}${r.inbox.length === 1 ? 'Er is een cadeautje voor jou!' : `Er zijn ${r.inbox.length} cadeautjes voor jou!`}</h3>
        <div class="rl-dozen">${r.inbox.map(c => `<button class="rl-doosbtn" data-rlopen="${esc(c.id)}"><span class="rl-doos klein">${Ico.cadeau}</span><b>Van ${esc(c.naam)}</b><small>Tik om open te maken</small></button>`).join('')}</div></div>` : ''}
      ${r.uit.length ? `<div class="panel rl-uit"><h3>${Ico.mini('klok')}Onderweg</h3><p class="muted">Deze cadeautjes komen aan zodra jij en je vriend allebei online zijn.</p>
        ${r.uit.map(u => `<div class="rl-rij"><span class="rl-pic">${watPic(u.wat)}</span><span><b>${esc(watTekst(u.wat))}</b><small>voor ${esc(u.naam)}</small></span><button class="btn small" data-rlterug="${esc(u.id)}">Terugnemen</button></div>`).join('')}</div>` : ''}
      <div class="panel rl-wens"><h3>${Ico.mini('hart')}Mijn verlanglijstje <small>${wl.length}/${MAXW}</small></h3>
        <p class="muted">Tik in de winkel op het hartje bij iets wat je graag wilt. Je vrienden zien dit lijstje als ze je een cadeautje willen geven.</p>
        ${wl.length ? `<div class="rl-grid">${wl.map(k => `<div class="rl-ding"><span class="rl-pic">${pic(k)}</span><small>${esc(info(k).naam)}</small><button class="rl-x" data-rlwensuit="${esc(k)}" aria-label="Weghalen">${Art.icons.kruis}</button></div>`).join('')}</div>` : ''}
        <div class="rl-naar"><a class="btn small" href="#/shop">${Ico.mini('tas')}Kleding en huisdieren</a><button class="btn small" data-rlmeubel>${Ico.mini('meubel')}Meubels</button></div>
        <p class="muted rl-regels">Cadeautjes en ruilen kan alleen met vrienden. Per dag hooguit ${MAXC} cadeautjes, ${MAXR} keer ruilen, ${MAXM} munten geven en voor ${MAXKOOP} munten iets kopen voor een vriend. Geef nooit iets omdat iemand je dwingt: vertel het dan aan je papa, mama of juf.</p></div>`;
  }
  let lobby = null;
  function paint() {
    if (!lobby || !lobby.isConnected || !Store.profile) return;
    lobby.innerHTML = paneel(Store.profile);
    const mb = $('[data-rlmeubel]', lobby); if (mb) mb.onclick = () => { Sound.click(); const s = $('#shfshop'); if (s) s.click(); };
    V.paintFriends();
  }
  HK.lobby.push((m, p) => {
    if (!aan()) return;
    const fr = $('.sh-friends', m); if (!fr) return;
    lobby = document.createElement('div'); lobby.className = 'rl-lobby';
    fr.insertAdjacentElement('afterend', lobby); paint();
  });

  return { info, heeft, geef, terug, openCadeau, wensZet, R, TEKST, get ruil() { return T; } };
})();

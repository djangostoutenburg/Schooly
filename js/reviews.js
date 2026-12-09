/* Slimzy – reviews van ouders en leerkrachten.
   Alleen echte gebruikers met een Slimzy-account kunnen een review schrijven (één per account).
   Een review komt eerst binnen als 'niet goedgekeurd'. De beheerder zet in de Firebase-console
   bij reviews/<uid> het veld approved op true; pas dan verschijnt hij op de landingspagina. */
const Reviews = (() => {
  const ROLES = [['ouder', 'Ouder'], ['opa-oma', 'Opa of oma'], ['leerkracht', 'Juf of meester'], ['anders', 'Anders']];
  const roleName = id => (ROLES.find(r => r[0] === id) || ROLES[0])[1];
  const STAR = (on, s = 22) => `<svg class="rv-star ${on ? 'on' : ''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="M12 2.6 L14.8 8.6 L21.3 9.3 L16.4 13.7 L17.8 20.2 L12 16.9 L6.2 20.2 L7.6 13.7 L2.7 9.3 L9.2 8.6Z" stroke="#2d2550" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const stars = (n, s) => [1, 2, 3, 4, 5].map(k => STAR(k <= Math.round(n), s)).join('');
  const KEY = 'slimzy-reviews';
  let cache = null;

  const ready = async () => {
    for (let k = 0; k < 40 && typeof Cloud !== 'undefined' && !Cloud.ready; k++) await new Promise(r => setTimeout(r, 250));
    return typeof Cloud !== 'undefined' && Cloud.on && Cloud.db && window.SlimzyFirebase && SlimzyFirebase.query ? SlimzyFirebase : null;
  };

  /* goedgekeurde reviews ophalen (nieuwste eerst) */
  async function fetchAll() {
    if (cache) return cache;
    try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && Date.now() - s.t < 6e5) return (cache = s.list); } catch (e) { }
    const F = await ready(); if (!F) return [];
    const snap = await F.getDocs(F.query(F.collection(Cloud.db, 'reviews'), F.where('approved', '==', true), F.limit(40)));
    const list = snap.docs.map(d => d.data()).filter(r => r && r.text && r.stars).sort((a, b) => (b.when || 0) - (a.when || 0));
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), list })); } catch (e) { }
    return (cache = list);
  }

  const card = r => `<article class="rv-card"><div class="rv-stars" aria-label="${r.stars} van de 5 sterren">${stars(r.stars, 20)}</div>
    <p>${esc(r.text)}</p><footer><span class="rv-av">${esc((r.name || '?').trim().charAt(0).toUpperCase())}</span><b>${esc(r.name)}</b><small>${roleName(r.role)}</small></footer></article>`;

  /* het stukje op de landingspagina */
  function section() {
    return `<section class="ln-blk ln-reviews" id="lnrev"><div class="ln-in"><h2>Wat ouders en leerkrachten zeggen</h2>
      <div class="rv-sum" id="rvsum"></div>
      <div class="rv-list" id="rvlist"><p class="rv-empty muted">Reviews laden...</p></div>
      <div class="rv-cta"><button class="btn play big" id="rvwrite">${Ico.mini('ster')}Schrijf een review</button>
      <small class="muted">Alleen echte gebruikers met een Slimzy-account kunnen een review schrijven. We controleren elke review voordat hij hier komt, plaatsen ook minder positieve reviews en betalen of belonen niemand voor een review.</small></div></div></section>`;
  }
  async function mount(root) {
    const list = $('#rvlist', root), sum = $('#rvsum', root); if (!list) return;
    $('#rvwrite', root).onclick = () => { Sound.click(); write(); };
    let all = [];
    try { all = await fetchAll(); } catch (e) { all = []; }
    if (!list.isConnected) return;
    if (!all.length) {
      sum.innerHTML = '';
      list.innerHTML = `<div class="rv-none"><span class="rv-none-owl">${Art.owl('cheer', 96)}</span><div class="rv-none-t">
        <div class="rv-stars">${stars(0, 30)}</div><b>Wees de eerste!</b><p>Slimzy is nieuw. Gebruik je Slimzy al met je kind of in de klas? Vertel andere ouders wat je ervan vindt.</p></div></div>`;
      return;
    }
    const avg = all.reduce((s, r) => s + r.stars, 0) / all.length;
    sum.innerHTML = `<div class="rv-stars big">${stars(avg, 30)}</div><b>${avg.toFixed(1).replace('.', ',')}</b><span class="muted">gemiddeld uit ${all.length} ${all.length === 1 ? 'review' : 'reviews'}</span>`;
    let n = 6;
    const draw = () => {
      list.innerHTML = all.slice(0, n).map(card).join('') + (all.length > n ? `<button class="btn rv-more" id="rvmore">Meer reviews</button>` : '');
      const mo = $('#rvmore', list); if (mo) mo.onclick = () => { n += 6; draw(); };
    };
    draw();
  }

  /* venster om een review te schrijven */
  async function write() {
    const box = document.createElement('div'); box.className = 'kl-modal rv-modal';
    const close = () => box.remove();
    const shell = inner => `<div class="kl-modal-in panel pop-in"><button class="round-btn kl-x" aria-label="Sluiten">${Art.icons.kruis}</button>${inner}</div>`;
    document.body.appendChild(box);
    box.onclick = e => { if (e.target === box) close(); };
    const bindX = () => $('.kl-x', box).onclick = close;
    if (typeof Cloud === 'undefined' || !Cloud.on) {
      box.innerHTML = shell(`<span class="rv-mowl">${Art.owl('think', 80)}</span><h2>Review schrijven</h2><p class="muted">Reviews schrijven kan alleen met een Slimzy-account, en dat werkt hier nu niet.</p><button class="btn" id="rvok">Oké</button>`);
      bindX(); $('#rvok', box).onclick = close; return;
    }
    if (!Cloud.user) {
      box.innerHTML = shell(`<span class="rv-mowl">${Art.owl('happy', 80)}</span><h2>Review schrijven</h2>
        <p class="muted">Om nepreviews tegen te gaan, kan alleen iemand met een Slimzy-account een review schrijven. Log in of maak gratis een account aan. Daarna vind je de knop ook in het ouderportaal.</p>
        <div class="row center"><a class="btn play" href="#/inloggen">Inloggen</a><a class="btn" href="#/aanmelden">Account aanmaken</a></div>`);
      bindX(); $$('a', box).forEach(a => a.addEventListener('click', close)); return;
    }
    box.innerHTML = shell(`<p class="rv-empty muted">Even laden...</p>`); bindX();
    const F = await ready();
    let mine = null;
    try { const s = await F.getDoc(F.doc(Cloud.db, 'reviews', Cloud.user.uid)); if (s.exists()) mine = s.data(); } catch (e) { }
    if (!box.isConnected) return;
    const st = { stars: mine ? mine.stars : 0, role: mine ? mine.role : 'ouder' };
    box.innerHTML = shell(`<h2>${mine ? 'Je review aanpassen' : 'Schrijf een review'}</h2>
      ${mine ? `<p class="muted rv-status">${mine.approved ? 'Je review staat op de website. Pas je hem aan, dan controleren we hem opnieuw.' : 'We controleren je review nog. Daarna verschijnt hij op de website.'}</p>` : '<p class="muted">Vertel andere ouders eerlijk wat je van Slimzy vindt.</p>'}
      <form id="rvf" autocomplete="off">
        <label class="lbl">Hoeveel sterren geef je?</label>
        <div class="rv-pick" id="rvstars" role="radiogroup" aria-label="Sterren">${[1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" data-s="${k}" aria-label="${k} ${k === 1 ? 'ster' : 'sterren'}">${STAR(false, 40)}</button>`).join('')}</div>
        <label class="lbl">Jouw voornaam<input class="field" id="rvname" maxlength="30" placeholder="Bijvoorbeeld Sanne" value="${esc(mine ? mine.name : '')}"></label>
        <label class="lbl">Wie ben je?</label>
        <div class="chips" id="rvrole">${ROLES.map(([id, t]) => `<button type="button" class="chipbtn" data-r="${id}">${t}</button>`).join('')}</div>
        <label class="lbl">Je review<textarea class="field rv-text" id="rvtext" maxlength="400" rows="4" placeholder="Wat vindt je kind ervan? Wat vind jij ervan?">${esc(mine ? mine.text : '')}</textarea></label>
        <small class="rv-count muted" id="rvcount"></small>
        <button class="btn play big block" id="rvsend">${mine ? 'Opslaan' : 'Versturen'}</button><small class="kl-err" id="rverr" aria-live="polite"></small>
        <p class="muted rv-note">We tonen alleen je voornaam en wie je bent. Je e-mailadres blijft geheim.</p></form>`);
    bindX();
    const drawStars = () => $$('#rvstars button', box).forEach(b => { const k = +b.dataset.s; b.innerHTML = STAR(k <= st.stars, 40); b.setAttribute('aria-checked', k === st.stars); });
    const drawRole = () => $$('#rvrole button', box).forEach(b => b.classList.toggle('on', b.dataset.r === st.role));
    const count = () => { $('#rvcount', box).textContent = `${$('#rvtext', box).value.trim().length} van 400 tekens`; };
    $$('#rvstars button', box).forEach(b => b.onclick = () => { st.stars = +b.dataset.s; Sound.click(); drawStars(); });
    $$('#rvrole button', box).forEach(b => b.onclick = () => { st.role = b.dataset.r; Sound.click(); drawRole(); });
    $('#rvtext', box).oninput = count;
    drawStars(); drawRole(); count();
    $('#rvf', box).onsubmit = async e => {
      e.preventDefault();
      const err = $('#rverr', box), name = $('#rvname', box).value.trim(), text = $('#rvtext', box).value.trim();
      if (!st.stars) { err.textContent = 'Kies hoeveel sterren je geeft.'; return; }
      if (name.length < 2) { err.textContent = 'Vul je voornaam in.'; return; }
      if (text.length < 15) { err.textContent = 'Schrijf iets meer, minstens een zin.'; return; }
      const btn = $('#rvsend', box); btn.disabled = true; err.textContent = '';
      try {
        await F.setDoc(F.doc(Cloud.db, 'reviews', Cloud.user.uid), { name: name.slice(0, 30), role: st.role, stars: st.stars, text: text.slice(0, 400), when: Date.now(), approved: false });
        Sound.good(); close(); toast('Bedankt voor je review! We controleren hem en zetten hem daarna op de website.', 4200);
      } catch (x) { btn.disabled = false; err.textContent = 'Versturen lukt nu niet. Controleer je internet en probeer het nog eens.'; }
    };
  }

  return { section, mount, write, stars };
})();

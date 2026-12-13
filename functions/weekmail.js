/* Slimzy – weekrapport per e-mail voor ouders.
   Elke zondag om 18.00 uur krijgen ouders die het hebben aangezet (ouderportaal > Afspraken) een mail
   met per kind: hoeveel en hoe goed er geoefend is, per vak, sterke punten, werkpunten en een opmerking van Olli.
   Verstuurd via Resend vanaf je eigen maildomein (zie LEESMIJ.md: "Weekrapport per e-mail"). */
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret, defineString } = require('firebase-functions/params');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const crypto = require('crypto');
const WIJ = require('./onderwerpen.json');

const REGIO = 'europe-west1';
const MAIL_KEY = defineSecret('MAIL_KEY');
const MAIL_VAN = defineString('MAIL_VAN', { default: 'Slimzy <onboarding@resend.dev>', description: 'Afzender van het weekrapport. Zonder eigen domein: Slimzy <onboarding@resend.dev> (alleen om te testen). Met eigen domein: bijvoorbeeld Slimzy <weekrapport@mail.jouwdomein.nl>' });
const APP_URL = defineString('APP_URL', { default: 'https://djangostoutenburg.github.io/Schooly/', description: 'Adres van de app (voor de knop in de mail)' });

/* ---------- hulpjes ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayNo = (t = Date.now()) => Math.floor(t / 864e5);
const dateOf = n => new Date(n * 864e5).toISOString().slice(0, 10);
const pc = (r, n) => n ? Math.round(r / n * 100) : null;
const grp = g => g <= 2 ? 'kleuters' : `groep ${g}`;
const vak = id => WIJ.vakken.find(v => v.id === id) || { id, naam: id, kleur: '#6c4ef2' };
const ond = id => { const o = WIJ.onderwerpen[id]; return o ? { naam: o[0], s: o[1] } : null; };
const nlDatum = d => new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' });
const wacht = ms => new Promise(r => setTimeout(r, ms));

async function geheim() {
  const ref = getFirestore().doc('geheim/weekmail'), d = await ref.get();
  if (d.exists && d.data().k) return d.data().k;
  const k = crypto.randomBytes(32).toString('hex'); await ref.set({ k }); return k;
}
const teken = (k, uid) => crypto.createHmac('sha256', k).update('uit:' + uid).digest('hex').slice(0, 32);
const uitUrl = (uid, k) => `https://${REGIO}-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/weekmailUit?u=${encodeURIComponent(uid)}&t=${teken(k, uid)}`;

/* ---------- de cijfers van één kind over 7 dagen ---------- */
function week(p) {
  const nu = dayNo(), dit = Array.from({ length: 7 }, (_, i) => dateOf(nu - 6 + i)), vorig = Array.from({ length: 7 }, (_, i) => dateOf(nu - 13 + i));
  const som = ds => {
    const a = { q: 0, r: 0, t: 0, act: 0, tp: {} };
    ds.forEach(d => {
      const x = (p.days || {})[d]; if (!x) return;
      a.q += x.q || 0; a.r += x.r || 0; a.t += x.t || 0; if (x.q || x.t) a.act++;
      Object.entries(x.tp || {}).forEach(([t, v]) => { if (!Array.isArray(v)) return; const s = a.tp[t] || (a.tp[t] = [0, 0]); s[0] += v[0] || 0; s[1] += v[1] || 0; });
    });
    return a;
  };
  const A = som(dit), B = som(vorig);
  const rij = Object.entries(A.tp).map(([t, [r, w]]) => ({ o: ond(t), q: r + w, acc: pc(r, r + w) })).filter(x => x.o && x.q >= 6);
  const sterk = rij.filter(x => x.acc >= 80).sort((a, b) => b.acc - a.acc || b.q - a.q).slice(0, 3);
  const zwak = rij.filter(x => x.acc < 65).sort((a, b) => a.acc - b.acc).slice(0, 3);
  const vakken = WIJ.vakken.map(v => {
    let r = 0, w = 0, br = 0, bw = 0;
    Object.entries(A.tp).forEach(([t, x]) => { const o = ond(t); if (o && o.s === v.id) { r += x[0]; w += x[1]; } });
    Object.entries(B.tp).forEach(([t, x]) => { const o = ond(t); if (o && o.s === v.id) { br += x[0]; bw += x[1]; } });
    return { v, q: r + w, acc: pc(r, r + w), prev: br + bw >= 5 ? pc(br, br + bw) : null };
  }).filter(x => x.q);
  const open = (p.mistakes || []).filter(m => m && m.q).length;
  const toets = (p.toetsen || []).filter(x => x.d >= dit[0]);
  const streak = p.streak && (p.streak.last === dateOf(nu) || p.streak.last === dateOf(nu - 1)) ? p.streak.count || 0 : 0;
  return { A, B, sterk, zwak, vakken, open, toets, streak, van: dit[0], tot: dit[6] };
}
const oordeel = (soort, w) => {
  const V = { top: ['Uitstekend', '#0f7a3d', '#dcf8e6'], goed: ['Goed', '#1f6fd1', '#e2efff'], vold: ['Voldoende', '#a86400', '#fff1cf'], matig: ['Aandacht', '#c63434', '#ffe5e5'], none: ['Geen oordeel', '#8a87a8', '#f3f2f8'] };
  let k;
  if (soort === 'inzet') k = !w.A.act ? 'none' : w.A.act >= 5 ? 'top' : w.A.act >= 3 ? 'goed' : w.A.act >= 2 ? 'vold' : 'matig';
  else { const a = pc(w.A.r, w.A.q); k = w.A.q < 20 ? 'none' : a >= 85 ? 'top' : a >= 72 ? 'goed' : a >= 58 ? 'vold' : 'matig'; }
  return V[k];
};
function olli(naam, w) {
  if (!w.A.q) return `${naam} heeft deze week niet geoefend. Een kwartiertje per dag is al genoeg om bij te blijven.`;
  const z = [w.A.act >= 5 ? `${naam} heeft deze week heel trouw geoefend.` : w.A.act >= 3 ? `${naam} oefent regelmatig. Fijn om te zien!` : `${naam} heeft deze week af en toe geoefend. Vaker een korte ronde helpt meer dan af en toe een lange.`];
  const best = w.vakken.filter(x => x.q >= 10).sort((a, b) => b.acc - a.acc)[0];
  if (best) z.push(`${best.v.naam} ging het best${w.sterk[0] && w.sterk[0].o.s === best.v.id ? `, met als uitschieter ${w.sterk[0].o.naam} (${w.sterk[0].acc}% goed)` : ''}.`);
  z.push(w.zwak[0] ? `Bij ${w.zwak[0].o.naam} (${vak(w.zwak[0].o.s).naam}) ging nog veel mis. Samen een paar keer oefenen maakt echt verschil.` : 'Er zijn geen onderwerpen die achterblijven.');
  return z.join(' ');
}

/* ---------- de mail ---------- */
const F = "font-family:'Fredoka','Trebuchet MS',Arial,sans-serif;";
function vergelijk(a, b, eenheid = '') {
  if (a == null || b == null) return '';
  const d = a - b; if (!d) return `<div style="${F}font-size:12px;color:#8a87a8;">gelijk</div>`;
  return `<div style="${F}font-size:12px;font-weight:700;color:${d > 0 ? '#15964a' : '#d63b3b'};">${d > 0 ? '+' : '&minus;'}${Math.abs(d)}${eenheid}</div>`;
}
function kindBlok(p) {
  const w = week(p), naam = esc(p.name || 'Je kind'), acc = pc(w.A.r, w.A.q), bAcc = w.B.q >= 20 ? pc(w.B.r, w.B.q) : null;
  const cel = (v, l, extra) => `<td width="25%" align="center" style="padding:12px 4px;border-left:2px dashed #ebe8f6;"><div style="${F}font-size:24px;font-weight:700;color:#2d2550;line-height:1.1;">${v}</div><div style="${F}font-size:12px;color:#6b6a85;">${l}</div>${extra || ''}</td>`;
  const badge = (l, [w2, c, bg]) => `<td width="50%" align="center" style="padding:10px 4px;"><div style="${F}font-size:14px;font-weight:700;color:#2d2550;">${l}</div><span style="${F}display:inline-block;margin-top:4px;padding:3px 12px;border-radius:10px;border:2px solid ${c};background:${bg};color:${c};font-size:13px;font-weight:700;">${w2}</span></td>`;
  const vakRij = x => `<tr><td style="padding:8px 0;${F}font-size:15px;color:#2d2550;"><span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${x.v.kleur};border:2px solid #2d2550;margin-right:8px;"></span>${esc(x.v.naam)}</td>
      <td width="45%" style="padding:8px 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1eff8;border-radius:6px;"><tr><td width="${x.acc}%" style="background:${x.v.kleur};height:10px;border-radius:6px;font-size:0;line-height:0;">&nbsp;</td><td style="font-size:0;line-height:0;">&nbsp;</td></tr></table></td>
      <td align="right" style="padding:8px 0;${F}font-size:15px;font-weight:700;color:#2d2550;white-space:nowrap;">${x.acc}%${x.prev != null && x.prev !== x.acc ? ` <span style="font-size:12px;color:${x.acc > x.prev ? '#15964a' : '#d63b3b'};">${x.acc > x.prev ? '+' : '&minus;'}${Math.abs(x.acc - x.prev)}</span>` : ''}</td></tr>`;
  const lijst = (titel, items, kleur) => `<td width="50%" valign="top" style="padding:0 6px;"><div style="${F}font-size:14px;font-weight:700;color:#2d2550;margin:0 0 6px;">${titel}</div>${items.length ? items.map(x => `<div style="${F}font-size:14px;color:#2b2a4a;padding:5px 0;border-bottom:2px dashed #f0eef8;">${esc(x.o.naam)} <b style="color:${kleur};float:right;">${x.acc}%</b></div>`).join('') : `<div style="${F}font-size:13px;color:#6b6a85;">Niets bijzonders.</div>`}</td>`;
  return `
  <tr><td style="padding:0 0 18px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:3px solid #2d2550;border-radius:22px;">
      <tr><td style="padding:18px 20px 6px;"><div style="${F}font-size:22px;font-weight:700;color:#2d2550;">${naam}</div><div style="${F}font-size:13px;color:#6b6a85;">${grp(p.group)} &middot; ${w.streak ? `${w.streak} ${w.streak === 1 ? 'dag' : 'dagen'} op rij` : 'geen reeks op dit moment'}</div></td></tr>
      <tr><td style="padding:4px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        ${cel(w.A.q, 'vragen', vergelijk(w.A.q, w.B.q)).replace('border-left:2px dashed #ebe8f6;', '')}
        ${cel(acc == null ? '&ndash;' : acc + '%', 'goed', acc != null && bAcc != null ? vergelijk(acc, bAcc, '%') : '')}
        ${cel(Math.round(w.A.t / 60), 'minuten', '')}
        ${cel(w.A.act + '/7', 'dagen', '')}
      </tr></table>${w.B.q ? `<div style="${F}font-size:11px;color:#8a87a8;text-align:center;padding-top:2px;">De kleine getallen vergelijken met vorige week.</div>` : ''}</td></tr>
      <tr><td style="padding:6px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf9ff;border-radius:16px;"><tr>${badge('Inzet', oordeel('inzet', w))}${badge('Resultaat', oordeel('res', w))}</tr></table></td></tr>
      ${w.vakken.length ? `<tr><td style="padding:12px 20px 0;"><div style="${F}font-size:16px;font-weight:700;color:#2d2550;">Per vak</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${w.vakken.map(vakRij).join('')}</table></td></tr>` : ''}
      ${w.A.q ? `<tr><td style="padding:14px 14px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${lijst('Sterke punten', w.sterk, '#15964a')}${lijst('Werkpunten', w.zwak, '#d63b3b')}</tr></table></td></tr>` : ''}
      <tr><td style="padding:16px 20px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff8dc;border:2px solid #2d2550;border-radius:16px;"><tr><td style="padding:12px 14px;"><div style="${F}font-size:12px;font-weight:700;color:#a86400;">Olli zegt</div><div style="${F}font-size:15px;line-height:1.5;color:#2b2a4a;">${esc(olli(p.name || 'Je kind', w))}</div></td></tr></table></td></tr>
      <tr><td style="padding:10px 20px 18px;${F}font-size:13px;color:#6b6a85;">${w.open ? `${w.open} ${w.open === 1 ? 'fout staat' : 'fouten staan'} klaar om te herhalen.` : 'Er staan geen fouten klaar om te herhalen.'}${w.toets.length ? ` Deze week ${w.toets.length === 1 ? 'een toetstraining' : w.toets.length + ' toetstrainingen'} gemaakt: ${w.toets.map(x => `${x.r} van de ${x.n} goed`).join(', ')}.` : ''}</td></tr>
    </table></td></tr>`;
}
function tekstKind(p) {
  const w = week(p), acc = pc(w.A.r, w.A.q);
  return `${p.name || 'Je kind'} (${grp(p.group)})\n${w.A.q} vragen, ${acc == null ? '-' : acc + '%'} goed, ${Math.round(w.A.t / 60)} minuten, ${w.A.act} van de 7 dagen geoefend.\n`
    + (w.vakken.length ? w.vakken.map(x => `- ${x.v.naam}: ${x.acc}% goed (${x.q} vragen)`).join('\n') + '\n' : '')
    + `Olli zegt: ${olli(p.name || 'Je kind', w)}\n`;
}
function maakMail(data, uid, k) {
  const kids = (data.profiles || []).filter(p => p && p.name);
  const app = APP_URL.value(), uit = uitUrl(uid, k), w0 = week(kids[0] || {});
  const periode = `${nlDatum(w0.van)} t/m ${nlDatum(w0.tot)}`;
  const namen = kids.map(p => p.name).join(' en ');
  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Weekrapport</title>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#bfeaff;">
<div style="display:none;max-height:0;overflow:hidden;">Hoe ging het oefenen deze week? ${esc(periode)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#bfeaff;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
  <tr><td style="padding:0 0 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#6c4ef2;border:3px solid #2d2550;border-radius:22px;"><tr>
    <td width="72" style="padding:16px 0 16px 18px;"><img src="${app}icons/icon-192.png" width="60" height="60" alt="Slimzy" style="display:block;border-radius:16px;border:3px solid #2d2550;"></td>
    <td style="padding:16px 18px;"><div style="${F}font-size:12px;font-weight:700;letter-spacing:2px;color:#ffffff;opacity:.85;">WEEKRAPPORT</div><div style="${F}font-size:24px;font-weight:700;color:#ffffff;line-height:1.15;">${esc(namen || 'Slimzy')}</div><div style="${F}font-size:13px;color:#ffffff;">${esc(periode)}</div></td>
  </tr></table></td></tr>
  ${kids.length ? kids.map(kindBlok).join('') : `<tr><td style="${F}padding:20px;background:#fff;border-radius:22px;">Er staan nog geen kinderen in je account.</td></tr>`}
  <tr><td align="center" style="padding:4px 0 22px;"><a href="${app}#/parents" style="${F}display:inline-block;background:#6c4ef2;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 26px;border-radius:18px;border:3px solid #2d2550;">Bekijk het volledige rapport</a></td></tr>
  <tr><td align="center" style="${F}font-size:12px;line-height:1.5;color:#4a4670;padding:0 20px 10px;">Je krijgt deze mail omdat je het weekrapport hebt aangezet in het ouderportaal van Slimzy.<br><a href="${uit}" style="color:#4a4670;">Afmelden voor het weekrapport</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `Weekrapport Slimzy, ${periode}\n\n${kids.map(tekstKind).join('\n')}\nBekijk het volledige rapport: ${app}#/parents\nAfmelden: ${uit}\n`;
  return { html, text, subject: `Weekrapport van ${namen || 'Slimzy'}: ${periode}`, uit };
}
async function verstuur(to, m) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + MAIL_KEY.value(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_VAN.value(), to: [to], subject: m.subject, html: m.html, text: m.text, headers: { 'List-Unsubscribe': `<${m.uit}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } })
  });
  if (!r.ok) throw new Error('mail ' + r.status + ': ' + (await r.text()).slice(0, 200));
}
async function magMail(db, uid) {
  if ((await db.doc('admins/' + uid).get()).exists) return true;
  const a = (await db.doc('accounts/' + uid).get()).data(); if (!a) return false;
  const nu = Date.now(), t = x => x && x.toMillis ? x.toMillis() : 0;
  return t(a.trialEndsAt) > nu || t(a.paidUntil) > nu;
}

/* elke zondag om 18.00 uur */
exports.weekmail = onSchedule({ schedule: 'every sunday 18:00', timeZone: 'Europe/Amsterdam', region: REGIO, secrets: [MAIL_KEY], timeoutSeconds: 540, memory: '512MiB' }, async () => {
  const db = getFirestore(), k = await geheim();
  let laatste = null, n = 0, fout = 0;
  for (;;) {
    let q = db.collection('app_data').orderBy('__name__').limit(200); if (laatste) q = q.startAfter(laatste);
    const snap = await q.get(); if (snap.empty) break; laatste = snap.docs[snap.docs.length - 1];
    for (const d of snap.docs) {
      try {
        const x = d.data(), data = JSON.parse(x.data || 'null'), wm = data && data.settings && data.settings.weekmail;
        if (!wm || !wm.aan || !x.email || !(data.profiles || []).length) continue;
        const uit = await db.doc('weekmail_uit/' + d.id).get();
        if (uit.exists && (uit.data().op || 0) >= (wm.sinds || 0)) continue;
        if (!(await magMail(db, d.id))) continue;
        await verstuur(x.email, maakMail(data, d.id, k)); n++;
        await wacht(600); /* Resend: niet meer dan 2 per seconde */
      } catch (e) { fout++; console.error('weekmail', d.id, e.message); }
    }
  }
  await db.doc('geheim/weekmail_log').set({ laatst: FieldValue.serverTimestamp(), verstuurd: n, fouten: fout }, { merge: true });
});

/* proefmail vanuit het ouderportaal, naar het e-mailadres van het account zelf */
exports.weekmailTest = onCall({ region: REGIO, secrets: [MAIL_KEY] }, async (req) => {
  const uid = req.auth && req.auth.uid, to = req.auth && req.auth.token && req.auth.token.email;
  if (!uid || !to) throw new HttpsError('unauthenticated', 'Log eerst in');
  const db = getFirestore(), log = db.doc('weekmail_test/' + uid), l = await log.get();
  if (l.exists && Date.now() - (l.data().op || 0) < 60e3) throw new HttpsError('resource-exhausted', 'Wacht een minuut');
  const snap = await db.doc('app_data/' + uid).get(), data = snap.exists ? JSON.parse(snap.data().data || 'null') : null;
  if (!data) throw new HttpsError('failed-precondition', 'Nog geen gegevens opgeslagen');
  await log.set({ op: Date.now() });
  if (!MAIL_KEY.value()) throw new HttpsError('failed-precondition', 'De Resend-sleutel (MAIL_KEY) ontbreekt');
  try { await verstuur(to, maakMail(data, uid, await geheim())); }
  catch (e) { console.error('weekmailTest', e.message); throw new HttpsError('internal', 'Resend weigert de mail: ' + String(e.message || e).slice(0, 160)); }
  return { ok: true, to };
});

/* afmelden met één klik (link in de mail, en de afmeldknop van Gmail en Apple Mail) */
exports.weekmailUit = onRequest({ region: REGIO }, async (req, res) => {
  const uid = String(req.query.u || ''), t = String(req.query.t || ''), k = await geheim();
  const ok = uid && t.length === 32 && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(teken(k, uid)));
  if (ok) await getFirestore().doc('weekmail_uit/' + uid).set({ op: Date.now() });
  res.set('Content-Type', 'text/html; charset=utf-8').status(ok ? 200 : 400).send(`<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Weekrapport</title>
    <body style="margin:0;background:#bfeaff;font-family:'Trebuchet MS',Arial,sans-serif;color:#2d2550;"><div style="max-width:420px;margin:60px auto;background:#fff;border:3px solid #2d2550;border-radius:22px;padding:26px;text-align:center;">
    <h2 style="margin:0 0 8px;">${ok ? 'Je bent afgemeld' : 'Deze link werkt niet'}</h2><p style="margin:0;color:#6b6a85;">${ok ? 'Je krijgt het weekrapport niet meer. Je kunt het altijd weer aanzetten in het ouderportaal, bij Afspraken.' : 'Zet het weekrapport uit in het ouderportaal, bij Afspraken.'}</p></div></body></html>`);
});

/* om de mail te bekijken zonder te versturen (bijvoorbeeld in een test) */
module.exports._maakMail = maakMail;

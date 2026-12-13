/* Slimzy – serverfunctie: wist de login (Firebase Authentication) van een account dat de beheerder heeft verwijderd.
   De beheerpagina zet een document in verwijderd/<uid>; deze functie wist dan de login en zet auth op 'gewist'.
   Installeren: zie LEESMIJ.md in deze map. */
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { FieldValue } = require('firebase-admin/firestore');

initializeApp();

/* regio: kies dezelfde regio als je Firestore-database (eur3 of europe-west* -> europe-west1) */
exports.wisLogin = onDocumentCreated({ document: 'verwijderd/{uid}', region: 'europe-west1' }, async (event) => {
  const uid = event.params.uid, ref = event.data && event.data.ref;
  if (!ref) return;
  try {
    await getAuth().deleteUser(uid);
    await ref.update({ auth: 'gewist', authWhen: FieldValue.serverTimestamp() });
  } catch (e) {
    if (e && e.code === 'auth/user-not-found') await ref.update({ auth: 'gewist', authWhen: FieldValue.serverTimestamp() });
    else await ref.update({ auth: 'fout', authFout: String((e && e.message) || e).slice(0, 200) });
  }
});

/* ---------- pushberichten voor de beheerder ----------
   De beheer-app zet per apparaat een push-abonnement in push/<id>. Deze functies sturen een bericht
   als er iets nieuws binnenkomt. De sleutels (VAPID) maakt de functie zelf aan, de eerste keer, en bewaart ze in geheim/vapid
   (de regels laten niemand anders daar bij). */
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const webpush = require('web-push');

/* beheerders: dezelfde gebruikers-ID's als in js/config.js en firestore.rules */
const BEHEER = ['i6TNu1fQwRX7PJsQmBssmQitkE62'];
const REGIO = 'europe-west1';
/* de titel zegt wat er gebeurd is; de iPhone zet zelf "from Slimzy (Beheer)" eronder */
const euro = n => '€' + Number(n || 0).toFixed(2).replace('.', ',');

async function sleutels() {
  const ref = getFirestore().doc('geheim/vapid'), d = await ref.get();
  if (d.exists) return d.data();
  const k = webpush.generateVAPIDKeys();
  await ref.set(k);
  return k;
}
async function isBeheer(uid) {
  if (!uid) return false;
  if (BEHEER.includes(uid)) return true;
  return (await getFirestore().doc('admins/' + uid).get()).exists;
}
async function stuur(soort, title, body, tab) {
  const k = await sleutels(), db = getFirestore();
  webpush.setVapidDetails('mailto:beheer@slimzy.nl', k.publicKey, k.privateKey);
  const snap = await db.collection('push').get();
  await Promise.all(snap.docs.map(async d => {
    const x = d.data();
    if (soort !== 'test' && x.soorten && x.soorten[soort] === false) return;
    try { await webpush.sendNotification(x.sub, JSON.stringify({ title, body, tab, tag: soort + '-' + Date.now() })); }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await d.ref.delete(); }
  }));
}

/* de beheer-app vraagt de openbare sleutel op (en kan een testbericht laten sturen) */
exports.pushSleutel = onCall({ region: REGIO }, async (req) => {
  if (!(await isBeheer(req.auth && req.auth.uid))) throw new HttpsError('permission-denied', 'Alleen voor beheer');
  const k = await sleutels();
  if (req.data && req.data.test) await stuur('test', 'Testbericht van de server', 'Het werkt! Je krijgt voortaan een bericht als er iets gebeurt.', 'overzicht');
  return { key: k.publicKey };
});

exports.pushAccount = onDocumentCreated({ document: 'accounts/{uid}', region: REGIO }, async (e) => {
  if (BEHEER.includes(e.params.uid)) return;
  await stuur('account', 'Nieuw account', 'Er is net een account aangemaakt. De proefperiode is begonnen.', 'accounts');
});
exports.pushMelding = onDocumentCreated({ document: 'meldingen/{id}', region: REGIO }, async (e) => {
  const d = (e.data && e.data.data()) || {};
  await stuur('melding', 'Melding: ' + (d.reden || 'Speelhuis'), `${d.door || 'Een kind'} meldt ${d.over || 'een speler'}.`, 'meldingen');
});
exports.pushOpzegging = onDocumentCreated({ document: 'opzeggingen/{uid}', region: REGIO }, async (e) => {
  const d = (e.data && e.data.data()) || {};
  await stuur('opzegging', 'Opzegging', `${d.email || 'Iemand'} heeft opgezegd${d.reden ? ': ' + String(d.reden).slice(0, 80) : '.'}`, 'opzeggingen');
});
exports.pushReview = onDocumentCreated({ document: 'reviews/{uid}', region: REGIO }, async (e) => {
  const d = (e.data && e.data.data()) || {};
  await stuur('review', `Nieuwe review: ${d.stars || '?'} sterren`, `${d.name || 'Iemand'}: ${String(d.text || '').slice(0, 90)}`, 'reviews');
});
exports.pushBetaling = onDocumentCreated({ document: 'facturen/{nr}', region: REGIO }, async (e) => {
  const d = (e.data && e.data.data()) || {};
  await stuur('betaling', `Betaling ontvangen: ${euro(d.bedrag)}`, `${d.email || 'Een klant'} · factuur ${d.nummer || e.params.nr}`, 'facturen');
});

/* ---------- weekrapport per e-mail voor ouders (zie weekmail.js) ---------- */
const wm = require('./weekmail');
exports.weekmail = wm.weekmail;
exports.weekmailTest = wm.weekmailTest;
exports.weekmailUit = wm.weekmailUit;

/* pushberichten voor spelers en ouders (alleen met toestemming, zie herinnering.js) */
const hr = require('./herinnering')(sleutels);
exports.pushSleutelApp = hr.pushSleutelApp;
exports.pushTestApp = hr.pushTestApp;
exports.herinnering = hr.herinnering;

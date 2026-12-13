/* Slimzy – pushberichten voor spelers en ouders.
   De app vraagt eerst toestemming en zet de keuze in het account: app_data/<uid> -> data.settings.push
   = { keuze: 'ja' | 'nee', apparaten: [{ id, sub }] }. Alleen bij keuze 'ja' sturen we iets.
   - pushSleutelApp: de openbare sleutel (VAPID) voor een ingelogde gebruiker.
   - pushTestApp:    een proefbericht naar de eigen apparaten.
   - herinnering:    elke dag om 17.00 uur een seintje als er die dag nog niet geoefend is. */
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const webpush = require('web-push');

const REGIO = 'europe-west1';

module.exports = function (sleutels) {
  const lees = raw => { try { return JSON.parse(raw || 'null'); } catch (e) { return null; } };
  const vandaag = () => new Date().toISOString().slice(0, 10);

  /* stuur naar alle apparaten in één account; apparaten die niet meer bestaan halen we uit het account */
  async function stuurAccount(ref, apparaten, bericht) {
    const k = await sleutels();
    webpush.setVapidDetails('mailto:info@slimzy.nl', k.publicKey, k.privateKey);
    let ok = 0; const weg = [];
    await Promise.all(apparaten.map(async a => {
      try { await webpush.sendNotification(a.sub, JSON.stringify(bericht), { TTL: 6 * 3600 }); ok++; }
      catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) weg.push(a.id); }
    }));
    if (weg.length) {
      await getFirestore().runTransaction(async t => {
        const s = await t.get(ref); if (!s.exists) return;
        const data = lees(s.data().data), p = data && data.settings && data.settings.push;
        if (!p || !Array.isArray(p.apparaten)) return;
        p.apparaten = p.apparaten.filter(a => !weg.includes(a.id));
        t.update(ref, { data: JSON.stringify(data) });
      }).catch(() => { });
    }
    return ok;
  }

  const pushSleutelApp = onCall({ region: REGIO }, async req => {
    if (!req.auth) throw new HttpsError('unauthenticated', 'Log eerst in');
    return { key: (await sleutels()).publicKey };
  });

  const pushTestApp = onCall({ region: REGIO }, async req => {
    if (!req.auth) throw new HttpsError('unauthenticated', 'Log eerst in');
    const ref = getFirestore().doc('app_data/' + req.auth.uid), s = await ref.get();
    const data = s.exists ? lees(s.data().data) : null, p = (data && data.settings && data.settings.push) || {};
    if (p.keuze !== 'ja') throw new HttpsError('failed-precondition', 'Pushberichten staan uit in dit account');
    const ap = (p.apparaten || []).filter(a => a && a.sub && (!req.data || !req.data.id || a.id === req.data.id));
    const verstuurd = await stuurAccount(ref, ap, { title: 'Proefbericht van Slimzy', body: 'Het werkt! Zo ziet een seintje van Slimzy eruit.', url: './#/home', tag: 'slimzy-test' });
    return { verstuurd };
  });

  const herinnering = onSchedule({ schedule: '0 17 * * *', timeZone: 'Europe/Amsterdam', region: REGIO }, async () => {
    const db = getFirestore(), dag = vandaag();
    let laatste = null;
    for (;;) {
      let q = db.collection('app_data').orderBy('__name__').limit(200); if (laatste) q = q.startAfter(laatste);
      const snap = await q.get(); if (snap.empty) break;
      for (const d of snap.docs) {
        const data = lees(d.data().data), p = data && data.settings && data.settings.push;
        if (!p || p.keuze !== 'ja' || !Array.isArray(p.apparaten) || !p.apparaten.length) continue;
        const kids = (data.profiles || []).filter(k => k && k.name);
        if (!kids.length) continue;
        const nog = kids.filter(k => !((k.days || {})[dag] || {}).q);
        if (!nog.length) continue; /* iedereen heeft vandaag al geoefend: geen bericht */
        const namen = nog.map(k => k.name), wie = namen.length === 1 ? namen[0] : namen.slice(0, -1).join(', ') + ' en ' + namen[namen.length - 1];
        await stuurAccount(d.ref, p.apparaten.filter(a => a && a.sub), {
          title: 'Olli wacht op je!',
          body: `${wie}, oefen je vandaag nog even? Een paar minuutjes is al genoeg.`,
          url: './#/home', tag: 'slimzy-herinnering'
        });
      }
      laatste = snap.docs[snap.docs.length - 1];
      if (snap.size < 200) break;
    }
  });

  return { pushSleutelApp, pushTestApp, herinnering };
};

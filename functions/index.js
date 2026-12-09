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

/* Slimzy – koppeling met Firebase (accounts met e-mail en opslag van de voortgang).
   Dit zijn de gegevens van de web-app uit de Firebase-console (Projectinstellingen > Algemeen > Jouw apps).
   De apiKey mag openbaar in de app staan: de beveiligingsregels van Firestore (firestore.rules) beschermen de gegevens.
   Laat je firebase leeg, dan werkt Slimzy zoals eerst: alles alleen op dit apparaat, zonder e-mailaccount. */
window.SLIMZY_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyCbviD-P2nvTmSPhPBF6qpVvSnGTwdjfXk',
    authDomain: 'slimzy-6313e.firebaseapp.com',
    projectId: 'slimzy-6313e',
    storageBucket: 'slimzy-6313e.firebasestorage.app',
    messagingSenderId: '1086527219500',
    appId: '1:1086527219500:web:548043ff9f3e1da45dae89'
  },
  trialDays: 14,
  /* klasmodus: juf of meester geeft les, leerlingen doen mee met een QR-code. Zet op false om hem overal uit te zetten. */
  klas: true,
  /* het openbare adres van Slimzy: hier wijst de QR-code van de klas naartoe */
  publicUrl: 'https://djangostoutenburg.github.io/Schooly/',
  price: '4,99'
};

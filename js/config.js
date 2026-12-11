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
  trialDays: 7,
  /* hoeveel kinderen (spelers) er op één account mogen */
  maxKinderen: 3,
  /* klasmodus: juf of meester geeft les, leerlingen doen mee met een QR-code. Zet op false om hem overal uit te zetten. */
  klas: true,
  /* het openbare adres van Slimzy: hier wijst de QR-code van de klas naartoe */
  publicUrl: 'https://djangostoutenburg.github.io/Schooly/',
  price: '4,99',
  /* jaarabonnement: je betaalt dit aantal maanden en krijgt een heel jaar (10 = 2 maanden gratis) */
  jaarMaanden: 10,
  /* false: de prijs hierboven is zonder btw; op de factuur komt de btw erbovenop (4,99 + 21% = 6,04) */
  prijsInclBtw: false,
  /* beheeraccounts (gebruikers-ID uit Firebase Authentication): zij openen #/beheer. Zet hetzelfde ID ook in firestore.rules bij isAdmin(). */
  beheer: ['i6TNu1fQwRX7PJsQmBssmQitkE62'],
  /* bedrijfsgegevens voor de voorwaarden, privacyverklaring en contactpagina (#/welkom/voorwaarden enz.).
     Vul ze in; zolang een veld leeg is staat er op de website [invullen]. */
  bedrijf: {
    naam: '',     /* bijv. de handelsnaam of je eigen naam met "h.o.d.n. Slimzy" */
    kvk: '',      /* KvK-nummer */
    btw: '',      /* btw-identificatienummer */
    adres: '',    /* straat, huisnummer, postcode en plaats */
    email: '',    /* e-mailadres voor vragen, opzeggen en privacyverzoeken */
    betaal: '',   /* naam van de betaaldienst, bijv. Mollie of Stripe */
    iban: '',     /* rekeningnummer, staat op de facturen */
    btwPct: 21    /* btw-tarief op de facturen */
  }
};
/* de prijs met en zonder btw (voor de website, de voorwaarden en het beheer) */
(function (c) {
  const n = parseFloat(String(c.price || '4,99').replace(',', '.')), pct = (c.bedrijf && c.bedrijf.btwPct) || 21;
  const incl = c.prijsInclBtw === false ? Math.round(n * (1 + pct / 100) * 100) / 100 : n, ex = c.prijsInclBtw === false ? n : Math.round(n / (1 + pct / 100) * 100) / 100;
  const f = x => x.toFixed(2).replace('.', ',');
  c.prijs = { incl: f(incl), ex: f(ex), btw: pct };
  /* jaarprijs: per jaar, en omgerekend per maand */
  const jm = c.jaarMaanden || 10, jex = Math.round(ex * jm * 100) / 100, jin = Math.round(jex * (1 + pct / 100) * 100) / 100;
  c.prijsJaar = { ex: f(jex), incl: f(jin), maandEx: f(Math.floor(jex / 12 * 100) / 100), gratis: 12 - jm, korting: Math.round((1 - jm / 12) * 100) };
})(window.SLIMZY_CONFIG);

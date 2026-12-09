# Serverfunctie: login wissen bij verwijderen

Verwijder je in het beheer een account, dan worden alle gegevens meteen gewist en kan diegene niet meer inloggen.
Alleen de login zelf (e-mailadres in Firebase Authentication) kan de app niet wissen: dat mag alleen de server.
Deze functie doet dat automatisch.

## Eenmalig installeren (op een computer)

1. Zet je Firebase-project op het **Blaze-abonnement** (betalen naar gebruik). Voor Slimzy blijft dit
   vrijwel zeker binnen de gratis hoeveelheid, maar Google vraagt er een betaalkaart voor.
   Firebase-console > tandwiel > Gebruik en facturering > Abonnement wijzigen.
2. Installeer Node.js (nodejs.org, versie 20) en daarna in een terminal:
   `npm install -g firebase-tools`
3. Ga in de terminal naar de map van Slimzy en log in: `firebase login`
4. Installeer de onderdelen: `cd functions && npm install && cd ..`
5. Zet de functie en de regels online: `firebase deploy --only functions,firestore:rules`

Daarna staat bij verwijderde accounts in het beheer "Helemaal gewist".

## Zonder deze functie

Dan wis je de login met de hand: Firebase-console > Authentication > Gebruikers > zoek het e-mailadres > drie puntjes > Account verwijderen.
Tip: met `firebase deploy --only firestore:rules` zet je ook de regels online zonder te kopiëren en plakken.

# Accounts in Slimzy (Firebase)

Ouders maken een account met hun e-mailadres en een wachtwoord. Daarna maken ze een figuur voor elk kind.
De voortgang wordt in het account bewaard, zodat je op elk apparaat verder kunt. Een nieuw account krijgt 7 dagen gratis.

De koppeling staat in `js/config.js` (project `slimzy-6313e`). Laat je `firebase` daar leeg, dan werkt Slimzy zoals eerst: alles alleen op het apparaat.

## Eenmalig instellen in de Firebase-console (https://console.firebase.google.com)

1. **Inloggen met e-mail aanzetten**
   Ga naar **Build → Authentication → Aan de slag**. Kies bij **Sign-in method** de methode **E-mail/wachtwoord**, zet de eerste schakelaar aan en klik op **Opslaan**.
2. **Website toestaan**
   Ga in Authentication naar **Settings → Authorized domains** en voeg `djangostoutenburg.github.io` en `slimzy.web.app` toe.
3. **Database maken**
   Ga naar **Build → Firestore Database → Database maken**. Kies een locatie in Europa (bijvoorbeeld `eur3` of `europe-west4`) en start in **productiemodus**.
4. **Regels plaatsen**
   Open in Firestore het tabblad **Regels**, plak de hele inhoud van `firestore.rules` en klik op **Publiceren**.
5. **Mails in het Nederlands** (optioneel)
   Ga in Authentication naar **Templates** en zet de taal op Nederlands. Daar kun je ook de afzendernaam aanpassen.

## Hoe het werkt

- `accounts/<uid>` bewaart `trialEndsAt` (einde proefperiode). Wil je iemand langer toegang geven, voeg dan in de console het veld `paidUntil` (type timestamp) toe.
- `app_data/<uid>` bewaart alle voortgang als één tekstveld `data`.
- Wachtwoord vergeten: Firebase stuurt een mail met een link naar een eigen pagina van Firebase, waar je een nieuw wachtwoord kiest.
- Zonder internet werkt de app gewoon door; de voortgang wordt bewaard zodra er weer verbinding is.

## Klas en huiswerk

- Is de juf of meester ingelogd, dan staan het klaargezette huiswerk, de lesuitslagen en de laatste keuzes in het account (`app_data`, onder `klas`).
- Huiswerk van een ingelogde juf krijgt een document `huiswerk/<code>`. Leerlingen (zonder account) zetten hun uitslag in `huiswerk/<code>/uitslagen`. Alleen de juf kan die lezen; leerlingen kunnen alleen iets toevoegen.
- Zonder account gaat het zoals eerst: rechtstreeks naar het apparaat van de juf, of met de uitslagcode van 4 tekens.
- Na een wijziging in `firestore.rules`: plak de hele inhoud opnieuw in Firestore > Regels en klik op Publiceren.

## Docentenportaal (#/docent)

- Alleen op een tablet of computer (vanaf 768 pixels breed), en alleen met een account.
- Sets met eigen opgaven staan in het account (`app_data`, onder `klas` → `slimzy-klas-sets`).
- Geef je een set als huiswerk, dan komen de opgaven in `opgaven/<code>` (code begint met Z, 12 tekens). Iedereen met de code kan ze ophalen, niemand kan de lijst van alle opgaven opvragen.

## Slimzy op slimzy.web.app (Firebase Hosting)

Bij elke push zet GitHub de app automatisch op https://slimzy.web.app (`.github/workflows/firebase-hosting.yml`).
Daarvoor is eenmalig een sleutel nodig:

1. Firebase-console > tandwiel > **Projectinstellingen** > **Serviceaccounts** > **Nieuwe privésleutel genereren**. Er wordt een JSON-bestand gedownload.
2. GitHub > de repository **Schooly** > **Settings** > **Secrets and variables** > **Actions** > **New repository secret**.
   Naam: `FIREBASE_SERVICE_ACCOUNT`. Waarde: de hele inhoud van het JSON-bestand. Opslaan. Gooi het bestand daarna weg.
3. GitHub > **Actions** > **Firebase Hosting** > **Run workflow** (of push iets). Na 1 à 2 minuten staat de app op slimzy.web.app.
4. Firebase-console > **Authentication** > **Settings** > **Authorized domains**: zorg dat `slimzy.web.app` erbij staat, anders werkt inloggen daar niet.

Verhuizing: zodra slimzy.web.app online staat (het bestand `verhuis-ok.json` is daar te vinden), stuurt het oude adres
(djangostoutenburg.github.io/Schooly) iedereen automatisch door (`js/verhuis.js`). De voortgang van spelers zonder account
gaat daarbij mee. Met een account staat alles toch al online. GitHub Pages moet daarom aan blijven staan: het doet alleen nog het doorsturen.

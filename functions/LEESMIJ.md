# Serverfunctie: login wissen bij verwijderen

Verwijder je in het beheer een account, dan worden alle gegevens meteen gewist en kan diegene niet meer inloggen.
Alleen de login zelf (e-mailadres in Firebase Authentication) kan de app niet wissen: dat mag alleen de server.
Deze functie doet dat automatisch.

## Eenmalig installeren (op een computer)

1. Zet je Firebase-project op het **Blaze-abonnement** (betalen naar gebruik). Voor Slimzy blijft dit
   vrijwel zeker binnen de gratis hoeveelheid, maar Google vraagt er een betaalkaart voor.
   Firebase-console > tandwiel > Gebruik en facturering > Abonnement wijzigen.
2. Installeer Node.js (nodejs.org, versie 22) en daarna in een terminal:
   `npm install -g firebase-tools`
3. Ga in de terminal naar de map van Slimzy en log in: `firebase login`
4. Installeer de onderdelen: `cd functions && npm install && cd ..`
5. Zet de functie en de regels online: `firebase deploy --only functions,firestore:rules`

Daarna staat bij verwijderde accounts in het beheer "Helemaal gewist".

## Zonder deze functie

Dan wis je de login met de hand: Firebase-console > Authentication > Gebruikers > zoek het e-mailadres > drie puntjes > Account verwijderen.
Tip: met `firebase deploy --only firestore:rules` zet je ook de regels online zonder te kopiëren en plakken.

# Pushberichten voor de beheerder

In dezelfde map staan ook de functies voor pushberichten (`pushSleutel`, `pushAccount`, `pushMelding`,
`pushOpzegging`, `pushReview`, `pushBetaling`). Ze worden met dezelfde stap 5 hierboven mee geïnstalleerd.
De sleutels voor de pushberichten maakt de functie zelf aan; je hoeft niets in te vullen.

Daarna:
1. Open op je iPhone **Slimzy Beheer** vanaf het beginscherm (in Safari zelf werkt het niet).
2. Ga naar **Pushberichten** en tik op **Pushberichten aanzetten**. Geef toestemming.
3. Tik op **Test via de server**. Je krijgt meteen een bericht.

Je krijgt dan een bericht bij een nieuwe betaling (factuur), een nieuw account, een melding, een opzegging en een review.
Per apparaat kies je zelf welke.

# Weekrapport per e-mail (vanaf je eigen maildomein)

Ouders kunnen in het ouderportaal (tabblad **Afspraken**) het weekrapport aanzetten. Elke zondag om 18.00 uur
stuurt de functie `weekmail` dan per account één mail met een samenvatting van de week voor elk kind.
Ouders kunnen zich met één klik afmelden (link onderaan de mail, en de afmeldknop van Gmail en Apple Mail).
De mail gaat alleen naar het e-mailadres van het account, en alleen als de proefperiode loopt of er betaald is.

De mail wordt verstuurd via **Resend** (resend.com), vanaf je eigen domein. Gratis tot 3.000 mails per maand.

## Nog geen eigen domein? Eerst testen

Zonder eigen domein kun je het al uitproberen: Resend mag dan versturen vanaf `onboarding@resend.dev`,
maar **alleen naar het e-mailadres waarmee je het Resend-account hebt gemaakt**. Echte ouders krijgen dan nog niets.
Doe dan alleen stap 2 (zonder domein toe te voegen), 4 (sleutel zonder domein), 5, 6 en 7 hieronder, en kies bij `MAIL_VAN` het voorstel
`Slimzy <onboarding@resend.dev>`. Log in de app in met hetzelfde e-mailadres als bij Resend en stuur een proefmail.
Heb je later een domein, zet dan `MAIL_VAN` in `functions/.env.<project>` op je eigen adres en deploy opnieuw.

## Eenmalig instellen (met eigen domein)

1. **Kies een apart subdomein voor mail**, bijvoorbeeld `mail.slimzy.nl`. Zo blijft je gewone mail (bijvoorbeeld
   info@slimzy.nl) los van de automatische mails: gaat er ooit iets mis met de rapportmails, dan heeft je gewone mail daar geen last van.
2. Maak een account op **resend.com** > **Domains** > **Add domain** > vul `mail.slimzy.nl` in en kies regio **Ireland (eu-west-1)**.
3. Resend laat een paar **DNS-records** zien (een MX- en TXT-record voor SPF en een TXT-record voor DKIM).
   Zet die bij je domeinbeheerder (bijvoorbeeld TransIP, Antagonist of Strato) onder DNS-instellingen. Voeg ook dit record toe:
   - Type `TXT`, naam `_dmarc.mail`, waarde `v=DMARC1; p=none; rua=mailto:jouw-adres@slimzy.nl`
   Na een paar minuten tot een paar uur staat het domein in Resend op **Verified**.
4. Resend > **API Keys** > **Create API key** (rechten: *Sending access*, domein: `mail.slimzy.nl`). Kopieer de sleutel.
5. Zet de sleutel als geheim in Firebase (in een terminal, in de map van Slimzy):
   `firebase functions:secrets:set MAIL_KEY` en plak de sleutel.
6. Installeer de onderdelen en zet alles online: `cd functions && npm install && cd ..` en daarna
   `firebase deploy --only functions`
   De eerste keer vraagt Firebase om twee instellingen:
   - `MAIL_VAN`: de afzender, bijvoorbeeld `Slimzy <weekrapport@mail.slimzy.nl>` (het domein moet in Resend op Verified staan);
   - `APP_URL`: het adres van de app, bijvoorbeeld `https://slimzy.web.app/` (met / aan het eind).
   Die worden bewaard in `functions/.env.<project>`; later aanpassen kan daar.
7. Test het: open het ouderportaal met je eigen account > **Afspraken** > **Stuur nu een proefmail**.

Tip: wordt een domein later gewijzigd, pas dan `MAIL_VAN` aan en deploy opnieuw.
Hoeveel mails er de laatste zondag zijn verstuurd, staat in Firestore in `geheim/weekmail_log`.

## Nieuwe onderwerpen

De mail gebruikt `functions/onderwerpen.json` voor de namen van onderwerpen en vakken.
Komen er onderwerpen bij in de app, maak dit bestand dan opnieuw (vraag Claude: "werk functions/onderwerpen.json bij").
Een onderwerp dat er nog niet in staat, wordt in de mail overgeslagen.

## Pushberichten voor spelers en ouders (herinnering.js)
De app vraagt eerst aan het kind (op het beginscherm, na de eerste keer oefenen) of Slimzy een seintje mag sturen.
De keuze staat in het account: `app_data/<uid>` -> `settings.push = { keuze: 'ja' | 'nee', apparaten: [...] }`.
Bij `nee` sturen we nooit iets en vraagt de app het ook niet opnieuw. Ouders kunnen het aan- en uitzetten bij Ouderportaal > Afspraken.

- `pushSleutelApp`: geeft de openbare sleutel (dezelfde VAPID-sleutels als de beheer-pushberichten).
- `pushTestApp`: stuurt een proefbericht naar de eigen apparaten.
- `herinnering`: elke dag om 17.00 uur (Europe/Amsterdam) een seintje, alleen als een kind die dag nog niet heeft geoefend.

Installeren: `firebase deploy --only functions`. Op de iPhone/iPad werken pushberichten alleen als Slimzy op het beginscherm staat (iOS 16.4 of nieuwer).

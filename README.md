# 🦉 Schooly – spelend leren voor de basisschool

Een uitgebreide oefen- en leerapp voor **groep 3 t/m 8**, met vragen die zich aanpassen aan het niveau van het kind en veel leerspellen. Volledig in het Nederlands, werkt in elke browser, offline en op tablet/telefoon (installeerbaar als app).

## Starten
Geen installatie of build nodig:
- Open `index.html` direct in de browser, **of**
- start een lokale server (nodig voor offline/installeren): `python3 -m http.server` en ga naar http://localhost:8000

## Hoe het eruitziet
- **Eilandenkaart:** elk vak is een eiland op een getekende wereldkaart; een bootje met je eigen figuur vaart erheen.
- **Eigen figuur:** kies huidskleur, haar en shirt; koop met munten petjes, kronen, brillen, capes en huisdieren.
- **Olli de uil** vertelt welk moment van de dag het is (ochtend/middag/avond/nacht, met de tijd in woorden), helpt, juicht bij goede antwoorden en troost bij fouten.
- **Levelpad per eiland** met sterren per onderwerp, **gekleurde A/B/C/D-knoppen**, voortgangsbolletjes en een **schatkist** met munten aan het eind.
- **Echt app-gevoel:** opstartscherm, schuivende schermovergangen (vooruit/terug/omhoog), vaste tabbalk met meebewegend bolletje en rode meldingsstipjes, vegen vanaf de linkerrand = terug, vragen als bottom sheet, trillen bij tikken (telefoon), installeerbaar op het beginscherm.
- Alle plaatjes zijn eigen SVG-tekeningen (`js/art.js`), lettertype Fredoka.

## Wat zit erin?
**5 vakken, 60+ onderwerpen** – vragen worden steeds opnieuw gegenereerd, dus nooit hetzelfde rijtje:

| Vak | Onderwerpen (o.a.) |
|---|---|
| 🔢 Rekenen | tellen, splitsen, plussen/minnen tot 20/100/1000, tafels, delen (met rest), klokkijken (analoog, digitaal, 24-uur), geld & wisselgeld, getallenrijen, breuken (met cirkel/strook-plaatjes), kommagetallen, procenten, meten & omrekenen, omtrek/oppervlakte/inhoud, verhaaltjessommen, afronden, Romeinse cijfers, negatieve getallen, grote getallen, volgorde van bewerkingen |
| 📖 Taal | woord bij plaatje, eerste letter, missende letter, rijmen, meervoud, verkleinwoorden, de/het, tegenstellingen, synoniemen, alfabetisch ordenen, woordsoorten, persoonsvorm & onderwerp, spreekwoorden, begrijpend lezen |
| ✏️ Spelling | lange/korte klanken, ei/ij, au/ou, ch/g, hoofdletters, d/t-werkwoorden (met regel-uitleg), lastige leenwoorden, **dictee met voorleesstem** |
| 🇬🇧 Engels | kleuren, getallen, dieren, eten, familie, lichaam, school, kleding, werkwoorden, dagen & maanden, zinnetjes, luisteroefening, grammatica – met Engelse uitspraak |
| 🌍 Wereld | provincies & hoofdsteden, Europa, werelddelen, rivieren, de 10 tijdvakken, geschiedenis, natuur & techniek, dieren, verkeer, kalender & feestdagen |

**10 leerspellen:** Tafelrace 🏎️, Ballonnen knallen 🎈, Memory 🃏, Woordzoeker 🔎, Woord raden 🎈, Rekenslang 🐍, Vangbal 🧺, Zinnenbouwer 🧱, Klokzetter ⏰ en Flitsquiz ⚡ – allemaal afgestemd op de groep.

**Motivatie & beloning:** munten, XP en levels, 1–3 sterren per onderwerp, 19 badges, dagstreak 🔥, dagdoel, dagopdracht met bonus, 'Mijn figuur' met hoedjes, brillen, shirts en huisdieren, 50/50-joker.

**Slim leren:** adaptief niveau (3 goed op rij = moeilijker, 2 fout = makkelijker), uitleg bij fouten, "Fouten oefenen" herhaalt gemiste vragen, voorleesknop 🔊: de luidspreker bovenin en bij elke vraag leest de vraag en de antwoorden voor met een Nederlandse stem. Heeft het apparaat geen (werkende) voorleesstem, dan schakelt Schooly automatisch over op de ingebouwde Schooly-stem. Standaard is dat de **natuurlijke stem** (Piper, neuraal, stem 'Pim'), die helemaal op het apparaat draait; de eerste keer wordt hij eenmalig gedownload (±77 MB) met een voortgangsbalk. Voor Engelse tekst en als reserve is er de eSpeak-stem, die altijd en offline werkt. Keuze in het ouderportaal, met een geluidstest.

**Ouderportaal** (beveiligd met een pincode, standaard 0000, te wijzigen in de instellingen): activiteit per dag, score per vak en onderwerp, automatische aandachtspunten, groep/naam aanpassen, export van voortgang. Meerdere kinderprofielen per apparaat.

Privacy: alle gegevens blijven lokaal op het apparaat (localStorage); er wordt niets verstuurd.

## Structuur
```
index.html          app-shell
css/style.css       vormgeving
js/util.js          hulpfuncties, geluid (WebAudio), spraak, opslag, plaatjes (klok, breuken, munten)
js/content.js       woordenlijsten, teksten en feiten
js/art.js           tekeningen: uil, figuur, eilandenkaart, iconen, schatkist
js/topics.js        vakken + vraaggeneratoren per onderwerp (groep & niveau)
js/quiz.js          oefen-engine (adaptief, feedback, beloningen)
js/games.js         de 10 leerspellen
js/app.js           schermen, winkel, badges, ouderportaal
js/piper-voice.js     natuurlijke voorleesstem (Piper via onnxruntime-web), laadt js/vendor/piper/ pas als nodig
js/vendor/piper/      Piper-bestanden: onnxruntime-web (MIT), piper-phonemize (MIT, met espeak-ng-data GPL-3), stemmodel nl_NL-pim-medium (CC0), zie LICENTIES.txt
js/vendor/mespeak.js  ingebouwde voorleesstem (meSpeak/eSpeak met 4 eigen stemmen: vrolijk, juf, meester, kind; GPL – zie js/vendor/MESPEAK-LICENTIE.txt), alleen geladen als nodig
sw.js, manifest.json  offline & installeerbaar (PWA)
```
Nieuw onderwerp toevoegen? Voeg een object toe aan `TOPICS` in `js/topics.js` met een `gen(groep, niveau)`-functie.

## Licentie van onderdelen
De ingebouwde voorleesstem (`js/vendor/mespeak.js`) is meSpeak/eSpeak en valt onder de GNU GPL. Wie Schooly met dit bestand verspreidt, moet de broncode beschikbaar maken onder dezelfde licentie. Zie `js/vendor/MESPEAK-LICENTIE.txt`. De natuurlijke stem gebruikt onnxruntime-web (MIT), piper-phonemize (MIT) met espeak-ng-data (GPL-3) en een Piper-stemmodel (CC0); zie `js/vendor/piper/LICENTIES.txt`. Een andere stem kiezen: vervang `stem*.wasm` en `stem.json` door een ander Piper-model uit rhasspy/piper-voices (opgesplitst in delen kleiner dan 30 MB en verpakt als WebAssembly-datamodule, zie de bouwscripts).

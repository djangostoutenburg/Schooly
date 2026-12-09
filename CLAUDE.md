# Slimzy – afspraken voor wie aan de code werkt

## Iconen: nooit emoji
- Gebruik in de app **nooit emoji** (ook niet in teksten, meldingen, prijzen of plaatjes).
- Alle iconen zijn eigen SVG-tekeningen in de Slimzy-stijl: dikke donkere lijn (#2d2550), felle kleuren, glimlichtje en vaak een gezichtje.
  - `Ico.naam` voor knoppen, prijzen, meldingen en dagdelen; `Ico.mini('naam')` voor een klein icoon in een tekst of melding.
  - `Pic('woord')` voor plaatjes bij woorden (groep 3).
  - `Art.topic`, `Art.game`, `Art.icons` en `Ill` voor onderwerpen, spellen en de rest van de app.
- Nieuw icoon nodig? Teken het in `js/icons.js` (in `ICO` of `PIC`) met de helpers daar.
- Controleer voor elke commit: `python3 tools/check-icons.py` moet "Geen emoji gevonden." geven.

## Opstarten
- Zet geen inline `<style>` en geen `onload`-attributen in `index.html`: dat breekt het laden in de Claude-app op iOS. Alleen gewone `<script src>`-regels toevoegen.
- Nieuw JS-bestand: voeg het toe aan `index.html` én `beheer.html` (de beheer-app, zelfde scripts) en aan `FILES` in `sw.js`, en verhoog de cacheversie in `sw.js`.
  - Uitzondering: `js/stem-worker.js` is een Web Worker (rekent de stem uit). Die staat alleen in `FILES`, niet als `<script>` in `index.html`.

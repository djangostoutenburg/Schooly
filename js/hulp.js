/* Slimzy – Olli helpt bij de opdrachten: per opdracht een korte uitleg ("zo werkt het") en een tip.
   Voor Engels- en Wereld-opdrachten zonder eigen tekst is er een uitleg per vak. */
const HULP = {
  tellen: ['Bij Tellen tel je hoeveel dingen er zijn, of welk getal er hierna komt.', 'Wijs elk ding één keer aan terwijl je telt. Zo tel je niets dubbel.'],
  splitsen: ['Bij Splitsen haal je een getal uit elkaar in twee stukjes. Samen zijn ze weer het hele getal.', 'Weet je dat 4 en 6 samen 10 zijn? Dan weet je ook dat 10 min 4 gelijk is aan 6.'],
  plusmin20: ['Hier maak je plus- en minsommen tot 20.', 'Ga eerst naar 10 en dan verder. Bij 8 plus 5 doe je 8 plus 2 is 10, en dan nog 3 erbij: 13.'],
  vergelijken: ['Bij Groter of kleiner kies je het goede teken: kleiner dan, groter dan of is gelijk.', 'De open kant van het teken wijst altijd naar het grootste getal, net als een hongerige krokodil.'],
  getallenrij: ['In een getallenrij volgen de getallen een regel. Jij zoekt welk getal er op de plek van het vraagteken hoort.', 'Kijk hoeveel erbij komt of eraf gaat van het ene getal naar het volgende.'],
  tot100: ['Hier reken je plus en min met getallen tot 100.', 'Reken eerst met de tientallen en daarna met de eenheden. 34 plus 25: 30 plus 20 is 50, 4 plus 5 is 9, samen 59.'],
  tafels: ['Bij Tafels oefen je keersommen en deelsommen.', 'Ken je een som niet? Gebruik een som die je wel weet. 6 keer 7 is 5 keer 7, plus nog één keer 7.'],
  delen: ['Bij Delen verdeel je een getal in gelijke groepjes.', 'Denk aan de tafel: 24 gedeeld door 6 is 4, want 4 keer 6 is 24. Blijft er iets over, dan is dat de rest.'],
  klok: ['Bij Klokkijken lees je hoe laat het is op de klok.', 'De korte wijzer wijst het uur aan, de lange wijzer de minuten. Staat de lange wijzer op de 6, dan is het half.'],
  geld: ['Hier reken je met euro\'s en centen.', 'Reken eerst de hele euro\'s en dan de centen. 100 cent is 1 euro.'],
  tot1000: ['Hier reken je plus en min met getallen tot 1000.', 'Splits de getallen in honderdtallen, tientallen en eenheden, en reken die apart uit.'],
  keersommen: ['Hier maak je grote keersommen.', 'Haal het grote getal uit elkaar. 23 keer 4 is 20 keer 4 plus 3 keer 4: 80 plus 12 is 92.'],
  breuken: ['Bij Breuken reken je met delen van iets, zoals een half of drie kwart.', 'Het getal onder de streep zegt in hoeveel stukken je iets verdeelt. Het getal boven de streep zegt hoeveel stukken je neemt.'],
  komma: ['Hier reken je met kommagetallen.', 'Zet de komma\'s netjes onder elkaar. Achter de komma staan de tienden en de honderdsten.'],
  procenten: ['Bij Procenten reken je uit hoeveel een deel van 100 is.', 'Reken eerst 10 procent uit: deel door 10. 1 procent is delen door 100. Daarmee kun je alles maken.'],
  meten: ['Hier reken je om tussen maten, zoals meter en centimeter of liter en milliliter.', 'Gebruik de trap: kilo, hecto, deca, meter, deci, centi, milli. Elke stap naar beneden is keer 10.'],
  oppervlakte: ['Bij Omtrek en oppervlakte reken je de rand of de binnenkant van een figuur uit.', 'Omtrek is de rand: alle zijden bij elkaar opgeteld. Oppervlakte is de binnenkant: lengte keer breedte.'],
  verhaal: ['Bij Verhaaltjessommen staat de som verstopt in een verhaaltje.', 'Lees het verhaal twee keer. Zoek de getallen en bedenk dan: moet ik plus, min, keer of delen?'],
  afronden: ['Bij Afronden en schatten maak je een getal makkelijker, zodat je snel kunt rekenen.', 'Kijk naar het cijfer rechts van de plek waarop je afrondt. Is het 5 of meer, dan rond je naar boven af.'],
  romeins: ['Hier lees en schrijf je Romeinse cijfers.', 'I is 1, V is 5, X is 10, L is 50 en C is 100. Staat een kleiner teken links van een groter, dan haal je het eraf: IV is 4.'],
  negatief: ['Hier reken je met getallen onder nul, zoals op een thermometer.', 'Denk aan een getallenlijn. Plus is naar rechts, min is naar links. Onder de 0 worden de getallen negatief.'],
  grotegetallen: ['Hier werk je met hele grote getallen, zoals duizenden en miljoenen.', 'Zet om de drie cijfers een puntje, van rechts naar links. Dan lees je het getal veel makkelijker.'],
  bewerkingen: ['Hier leer je in welke volgorde je een som uitrekent.', 'Eerst haakjes, dan keer en delen, en als laatste plus en min. Van links naar rechts.'],
  plaatjes: ['Bij Woord bij plaatje kies je het woord dat bij het plaatje hoort.', 'Kijk goed naar het plaatje en zeg het woord zachtjes hardop. Welke letters hoor je?'],
  beginletter: ['Hier zoek je met welke letter het woord begint.', 'Zeg het woord langzaam. Welke klank hoor je als eerste?'],
  missendeletter: ['Bij Welke letter mist zoek je de letter die uit het woord is weggevallen.', 'Zeg het woord langzaam en luister naar elke klank. Welke klank hoor je, maar zie je niet?'],
  rijmen: ['Bij Rijmen zoek je woorden die hetzelfde eindigen, zoals boom en droom.', 'Zeg de woorden hardop en luister naar het einde. Klinkt het einde hetzelfde? Dan rijmt het.'],
  meervoud: ['Bij Meervoud maak je van één ding er meer.', 'De meeste woorden krijgen -en of -s erachter. Een boom wordt bomen, een tafel wordt tafels.'],
  verkleinwoord: ['Bij Verkleinwoorden maak je een woord klein, zoals huis en huisje.', 'Er komt -je, -tje, -pje of -etje achter. Zeg het woord hardop, dan hoor je vaak wat goed klinkt.'],
  dehet: ['Bij De of het kies je het goede lidwoord.', 'Verkleinwoorden zijn altijd het: het huisje. Meervouden zijn altijd de: de huizen.'],
  tegenstelling: ['Bij Tegenstellingen zoek je het woord dat precies het omgekeerde betekent.', 'Bedenk wat het tegenovergestelde is: groot en klein, warm en koud, vrolijk en verdrietig.'],
  synoniem: ['Hier zoek je een woord dat bijna hetzelfde betekent.', 'Zet het andere woord in een zin. Klopt de zin nog en betekent hij hetzelfde? Dan heb je het goede woord.'],
  alfabet: ['Bij Alfabetisch ordenen zet je woorden in de volgorde van het alfabet.', 'Kijk naar de eerste letter. Is die hetzelfde? Kijk dan naar de tweede letter.'],
  woordsoort: ['Bij Woordsoorten bepaal je wat voor soort woord iets is, zoals een zelfstandig naamwoord of een werkwoord.', 'Kun je er de of het voor zetten? Dan is het een zelfstandig naamwoord. Kun je het doen? Dan is het een werkwoord.'],
  zinsdelen: ['Hier zoek je de persoonsvorm en het onderwerp in een zin.', 'Maak de zin een vraag: het woord dat vooraan komt is de persoonsvorm. Vraag dan: wie of wat doet het? Dat is het onderwerp.'],
  spreekwoorden: ['Bij Spreekwoorden en gezegdes leer je wat bekende uitdrukkingen betekenen.', 'Een spreekwoord betekent bijna nooit precies wat er staat. Bedenk wat er eigenlijk bedoeld wordt.'],
  lezen: ['Bij Begrijpend lezen lees je een tekst en beantwoord je vragen erover.', 'Lees eerst de vraag, dan de tekst. Zoek in de tekst het stukje waar het antwoord staat.'],
  klanken: ['Hier oefen je lange en korte klanken, zoals in maan en man.', 'Een korte klank aan het einde van een stukje? Dan schrijf je de medeklinker dubbel: bakken. Een lange klank schrijf je met één klinker: bomen.'],
  eiij: ['Hier kies je tussen ei en ij. Die klinken hetzelfde.', 'Er is geen regel: je moet het woord leren. Denk aan een woord dat je kent, zoals ijs of geit.'],
  auou: ['Hier kies je tussen au en ou. Die klinken hetzelfde.', 'Aan het eind van een woord staat vaak au: blauw, grauw. Leer de woorden die je lastig vindt.'],
  chg: ['Hier kies je tussen ch en g. Die klinken bijna hetzelfde.', 'Ch staat vaak na een korte klank, zoals in lachen en licht. Twijfel je? Denk aan een woord dat erop lijkt.'],
  hoofdletters: ['Bij Hoofdletters bepaal je waar een hoofdletter moet.', 'Een hoofdletter staat aan het begin van een zin en bij namen van mensen, plaatsen en landen.'],
  dt: ['Hier oefen je werkwoorden met d of t.', 'Vervang het werkwoord door lopen: hoor je loopt, dan komt er een t bij. Hij word-t, want hij loop-t.'],
  moeilijk: ['Bij Lastige woorden kies je hoe een moeilijk woord goed geschreven wordt.', 'Lees elk woord langzaam en kijk naar elke letter. Welk woord heb je zo al eens gezien?'],
  dictee: ['Bij Dictee luister je naar een woord en typ je het.', 'Tik op de luidspreker om het nog een keer te horen. Zeg het woord daarna zelf zachtjes in stukjes.'],
  provincies: ['Hier oefen je de 12 provincies van Nederland en hun hoofdsteden.', 'Begin bij de provincies die je kent, zoals de jouwe. Kijk eens op de kaart waar ze liggen.'],
  europa: ['Hier oefen je landen en hoofdsteden van Europa.', 'Denk aan vakanties of voetbal: veel landen ken je daar al van.'],
  werelddelen: ['Hier oefen je de werelddelen en de oceanen.', 'Er zijn zeven werelddelen. Afrika, Azië, Europa, Noord-Amerika, Zuid-Amerika, Oceanië en Antarctica.'],
  rivieren: ['Hier oefen je de grote rivieren van Nederland.', 'De Rijn, de Maas en de Schelde komen uit het buitenland en stromen naar de zee.'],
  tijdvakken: ['Hier oefen je de 10 tijdvakken van de geschiedenis.', 'Leer de volgorde: jagers en boeren, Grieken en Romeinen, monniken en ridders, steden en staten, en zo verder.']
};
const HULP_VAK = {
  engels: ['Bij Engels leer je Engelse woordjes en zinnetjes.', 'Tik op de luidspreker om te horen hoe je het uitspreekt. Hardop nazeggen helpt om het te onthouden.'],
  wereld: ['Hier leer je van alles over de wereld om je heen.', 'Lees de vraag goed. Weet je het niet? Kies het antwoord dat het meest logisch klinkt.'],
  rekenen: ['Bij deze opdracht ga je rekenen.', 'Gebruik kladpapier als het lastig wordt, en reken in kleine stapjes.'],
  taal: ['Bij deze opdracht werk je met taal.', 'Lees de vraag rustig. Zeg het woord of de zin zachtjes hardop.'],
  spelling: ['Bij deze opdracht oefen je spelling.', 'Zeg het woord langzaam in stukjes en kijk goed naar elke letter.']
};
const hulpFor = tid => {
  const t = TOPIC[tid]; if (!t) return null;
  if (HULP[tid]) return HULP[tid];
  const v = HULP_VAK[t.s]; return v ? [`Deze opdracht heet <b>${t.name}</b>. ${v[0]}`, v[1]] : null;
};

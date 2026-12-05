/* Slimzy – leerinhoud (woordenlijsten, feiten, teksten) */
const C = {};

/* ---------- TAAL ---------- */
C.plaatjes = [
  ['appel','appel'],['hond','hond'],['kat','kat'],['huis','huis'],['boom','boom'],['zon','zon'],['maan','maan'],
  ['vis','vis'],['fiets','fiets'],['auto','auto'],['boek','boek'],['muis','muis'],['koe','koe'],['eend','eend'],
  ['banaan','banaan'],['aardbei','aardbei'],['ei','ei'],['bal','bal'],['taart','taart'],['bij','bij'],['roos','roos'],
  ['kikker','kikker'],['leeuw','leeuw'],['olifant','olifant'],['schaap','schaap'],['varken','varken'],['paard','paard'],
  ['brood','brood'],['kaas','kaas'],['melk','melk'],['ster','ster'],['regenboog','regenboog'],['trein','trein'],
  ['vliegtuig','vliegtuig'],['boot','boot'],['sleutel','sleutel'],['ballon','ballon'],['vlinder','vlinder'],['slak','slak'],
  ['schildpad','schildpad'],['kroon','kroon'],['spin','spin'],['peer','peer'],['wortel','wortel'],['citroen','citroen'],
  ['beer','beer'],['vos','vos'],['konijn','konijn'],['vogel','vogel'],['tulp','tulp'],['slang','slang'],['uil','uil'],
  ['druif','druif'],['sok','sok'],['cadeau','cadeau'],['bel','bel'],['stoel','stoel'],['bed','bed'],['lieveheersbeestje','lieveheersbeestje']
];

C.rijm = [
  ['kat','rat','mat','vat'],['huis','muis','buis','kruis'],['maan','baan','kraan','zwaan'],
  ['bal','stal','wal','val'],['boom','droom','stroom','room'],['bed','pet','net','met'],
  ['beer','meer','veer','keer'],['hond','mond','grond','rond'],['koe','moe','doe','toe'],
  ['zon','ton','bon','kon'],['roos','doos','boos','poos'],['hek','nek','bek','gek'],
  ['mug','rug','brug','terug'],['tak','dak','zak','pak'],['bos','vos','mos','los'],
  ['wiel','ziel','kiel','viel'],['pop','kop','top','sop'],['raam','naam','kraam','zaam']
];

C.dehet = [['huis','het'],['boom','de'],['fiets','de'],['boek','het'],['kind','het'],['tafel','de'],
  ['stoel','de'],['raam','het'],['deur','de'],['meisje','het'],['jongen','de'],['paard','het'],['koe','de'],
  ['schaap','het'],['varken','het'],['hond','de'],['kat','de'],['water','het'],['brood','het'],['kaas','de'],
  ['melk','de'],['ei','het'],['appel','de'],['bed','het'],['school','de'],['klas','de'],['potlood','het'],
  ['schrift','het'],['auto','de'],['vliegtuig','het'],['zon','de'],['maan','de'],['weer','het'],['strand','het'],
  ['zee','de'],['bos','het'],['dier','het'],['vogel','de'],['mes','het'],['vork','de'],['lepel','de'],
  ['bord','het'],['glas','het'],['spel','het'],['feest','het'],['cadeau','het'],['taart','de'],['hoofd','het'],
  ['been','het'],['arm','de'],['oog','het'],['oor','het'],['neus','de'],['mond','de'],['hart','het'],
  ['land','het'],['stad','de'],['dorp','het'],['kasteel','het'],['bal','de'],['lied','het'],['verhaal','het'],
  ['jaar','het'],['dag','de'],['nacht','de'],['uur','het'],['week','de']];

C.meervoud = [['boek','boeken'],['kat','katten'],['huis','huizen'],['boom','bomen'],['kind','kinderen'],
  ['ei','eieren'],['stad','steden'],['schip','schepen'],['dag','dagen'],['weg','wegen'],['brief','brieven'],
  ['tafel','tafels'],['auto',"auto's"],['oma',"oma's"],['appel','appels'],['meisje','meisjes'],
  ['jongen','jongens'],['vis','vissen'],['bal','ballen'],['paard','paarden'],['koe','koeien'],
  ['blad','bladeren'],['lam','lammeren'],['glas','glazen'],['muis','muizen'],['hand','handen'],
  ['voet','voeten'],['bed','bedden'],['pen','pennen'],['raam','ramen'],['been','benen'],['vogel','vogels'],
  ['foto',"foto's"],['baby',"baby's"],['lied','liederen'],['koning','koningen'],['school','scholen'],
  ['slot','sloten'],['dak','daken'],['gat','gaten'],['pad','paden']];

C.verklein = [['huis','huisje'],['boom','boompje'],['bal','balletje'],['kat','katje'],['vis','visje'],
  ['raam','raampje'],['bloem','bloemetje'],['ring','ringetje'],['koning','koninkje'],['tafel','tafeltje'],
  ['stoel','stoeltje'],['auto','autootje'],['oma','omaatje'],['ei','eitje'],['kar','karretje'],
  ['pen','pennetje'],['man','mannetje'],['boek','boekje'],['hand','handje'],['dorp','dorpje'],
  ['zon','zonnetje'],['weg','weggetje'],['deur','deurtje'],['blad','blaadje'],['schip','scheepje'],
  ['glas','glaasje'],['bord','bordje'],['kop','kopje'],['film','filmpje'],['arm','armpje']];

C.tegen = [['groot','klein'],['warm','koud'],['lang','kort'],['dik','dun'],['snel','langzaam'],
  ['hoog','laag'],['licht','donker'],['nat','droog'],['vol','leeg'],['open','dicht'],['boven','onder'],
  ['binnen','buiten'],['dag','nacht'],['blij','verdrietig'],['sterk','zwak'],['vroeg','laat'],
  ['rijk','arm'],['hard','zacht'],['wit','zwart'],['begin','einde'],['vriend','vijand'],
  ['winnen','verliezen'],['geven','nemen'],['lachen','huilen'],['duur','goedkoop'],['schoon','vies'],
  ['links','rechts'],['voor','achter'],['veel','weinig'],['oud','nieuw']];

C.synoniem = [['blij','vrolijk'],['mooi','prachtig'],['groot','enorm'],['snel','vlug'],['eng','griezelig'],
  ['beginnen','starten'],['praten','spreken'],['slim','intelligent'],['moe','vermoeid'],['boos','kwaad'],
  ['bang','angstig'],['dokter','arts'],['cadeau','geschenk'],['fiets','rijwiel'],['huis','woning'],
  ['raar','vreemd'],['gemakkelijk','eenvoudig'],['moeilijk','lastig'],['leraar','meester'],
  ['verdrietig','droevig'],['plotseling','opeens'],['eindigen','stoppen'],['gooien','werpen'],
  ['kopen','aanschaffen'],['tevreden','voldaan']];

C.woordsoort = [
  ['De <u>hond</u> blaft hard.','zelfstandig naamwoord'],['De hond <u>blaft</u> hard.','werkwoord'],
  ['Ik heb een <u>rode</u> fiets.','bijvoeglijk naamwoord'],['<u>De</u> kat slaapt.','lidwoord'],
  ['Het boek ligt <u>op</u> tafel.','voorzetsel'],['<u>Wij</u> gaan naar school.','persoonlijk voornaamwoord'],
  ['Mijn moeder <u>fietst</u> naar haar werk.','werkwoord'],['Het <u>grote</u> huis staat leeg.','bijvoeglijk naamwoord'],
  ['Ze zit <u>naast</u> haar vriendin.','voorzetsel'],['<u>Hij</u> speelt voetbal.','persoonlijk voornaamwoord'],
  ['De <u>leraar</u> legt het uit.','zelfstandig naamwoord'],['Ik eet <u>een</u> appel.','lidwoord'],
  ['De kinderen <u>zingen</u> een lied.','werkwoord'],['Wat een <u>mooie</u> bloem!','bijvoeglijk naamwoord'],
  ['We lopen <u>door</u> het park.','voorzetsel'],['<u>Jullie</u> mogen buiten spelen.','persoonlijk voornaamwoord'],
  ['De <u>fiets</u> staat in de schuur.','zelfstandig naamwoord'],['<u>Het</u> paard rent weg.','lidwoord'],
  ['Wat een <u>koude</u> wind!','bijvoeglijk naamwoord'],['De vogel vliegt <u>over</u> het huis.','voorzetsel']];

C.zinsdelen = [
  ['De kat slaapt op de bank.','slaapt','De kat',['op de bank','de bank','slaapt op']],
  ['Morgen gaan wij naar het strand.','gaan','wij',['Morgen','het strand','naar het strand']],
  ['Mijn broer speelt elke zaterdag voetbal.','speelt','Mijn broer',['voetbal','elke zaterdag','zaterdag']],
  ['Heb jij je huiswerk al gemaakt?','Heb','jij',['je huiswerk','al','gemaakt']],
  ['In de zomer eten we vaak ijs.','eten','we',['ijs','In de zomer','de zomer']],
  ['De juf leest een spannend verhaal voor.','leest','De juf',['een spannend verhaal','verhaal','voor']],
  ['Gisteren fietste Sara naar haar oma.','fietste','Sara',['haar oma','Gisteren','naar haar oma']],
  ['Het kleine meisje lacht.','lacht','Het kleine meisje',['kleine','Het','meisje lacht']],
  ['Waar woont jouw opa?','woont','jouw opa',['Waar','opa woont','jouw']],
  ['De kinderen hebben een hut gebouwd.','hebben','De kinderen',['een hut','gebouwd','hut']],
  ['Na school drinkt Tim limonade.','drinkt','Tim',['limonade','Na school','school']],
  ['Op het plein spelen de kleuters.','spelen','de kleuters',['het plein','Op het plein','kleuters spelen']]];

C.spreekwoord = [
  ['De kat uit de boom kijken','Eerst afwachten hoe iets loopt'],
  ['Met de deur in huis vallen','Meteen zeggen waar het om gaat'],
  ['Iemand een hart onder de riem steken','Iemand moed inspreken'],
  ['Door de mand vallen','Betrapt worden en de waarheid moeten vertellen'],
  ['Twee vliegen in één klap slaan','Twee dingen tegelijk bereiken'],
  ['Het ijzer smeden als het heet is','Een kans meteen benutten'],
  ['Wie niet waagt, wie niet wint','Je moet iets durven om iets te bereiken'],
  ['De appel valt niet ver van de boom','Kinderen lijken op hun ouders'],
  ['Oost west, thuis best','Thuis is het het fijnst'],
  ['Ergens geen kaas van gegeten hebben','Ergens niets van weten'],
  ['Iets uit je duim zuigen','Iets verzinnen'],
  ['Een kat in de zak kopen','Iets kopen dat tegenvalt'],
  ['Voor spek en bonen meedoen','Meedoen zonder dat het meetelt'],
  ['De koe bij de hoorns vatten','Een probleem direct aanpakken'],
  ['Boter op je hoofd hebben','Zelf doen waar je een ander op aanspreekt'],
  ['Je beste beentje voorzetten','Heel erg je best doen'],
  ['Ergens een nachtje over slapen','Rustig nadenken voordat je beslist'],
  ['Hoge bomen vangen veel wind','Bekende mensen krijgen veel kritiek'],
  ['Al doende leert men','Door iets te doen leer je het'],
  ['Als twee honden vechten om een been, gaat de derde ermee heen','Als twee mensen ruziën, profiteert een ander']];

/* Begrijpend lezen */
C.teksten = [
  {g:[3,4], titel:'Pim de kat', tekst:'Pim is een rode kat. Hij woont bij Lotte. Elke ochtend krijgt Pim een bakje vis. Daarna gaat hij in de zon liggen. Pim is bang voor de hond van de buren. Die hond heet Bram.',
   v:[['Welke kleur heeft Pim?','rood',['zwart','wit','grijs']],['Wat eet Pim elke ochtend?','vis',['kaas','brood','vlees']],['Waar is Pim bang voor?','de hond van de buren',['de zon','Lotte','een muis']],['Hoe heet de hond?','Bram',['Pim','Lotte','Max']]]},
  {g:[4,5], titel:'De verjaardag van Noor', tekst:'Vandaag wordt Noor acht jaar. Ze trakteert op school op fruitspiesjes. Na school komen vijf vriendinnen spelen. Ze gaan samen naar de speeltuin. Daarna eten ze pannenkoeken. Noor krijgt van haar opa een nieuwe fiets.',
   v:[['Hoe oud wordt Noor?','acht jaar',['zeven jaar','negen jaar','tien jaar']],['Waar trakteert Noor op?','fruitspiesjes',['taart','snoep','chips']],['Hoeveel vriendinnen komen spelen?','vijf',['drie','vier','zes']],['Wat krijgt Noor van opa?','een fiets',['een boek','een pop','een spel']]]},
  {g:[5,6], titel:'Bijen', tekst:'Bijen zijn heel belangrijk voor de natuur. Ze vliegen van bloem naar bloem om nectar te verzamelen. Daarbij nemen ze stuifmeel mee. Zo helpen ze planten om vruchten en zaden te maken. Van de nectar maken bijen honing. In een bijenvolk is één koningin. Zij legt alle eitjes. De meeste andere bijen zijn werksters.',
   v:[['Waarom zijn bijen belangrijk?','Ze helpen planten vruchten en zaden te maken',['Ze eten schadelijke insecten','Ze maken de grond vruchtbaar','Ze jagen muggen weg']],['Waar maken bijen honing van?','nectar',['stuifmeel','water','bladeren']],['Wie legt de eitjes?','de koningin',['de werksters','alle bijen','de imker']],['Wat voor tekst is dit?','een informatieve tekst',['een sprookje','een gedicht','een recept']]]},
  {g:[6,7], titel:'De Afsluitdijk', tekst:'De Afsluitdijk is een dijk van ruim 32 kilometer lang. Hij ligt tussen Noord-Holland en Friesland. De dijk werd in 1932 klaar. Vroeger was de Zuiderzee een gevaarlijke zee die vaak overstroomde. Door de dijk werd de Zuiderzee een meer: het IJsselmeer. Over de dijk loopt een snelweg, zodat je snel van Noord-Holland naar Friesland kunt rijden.',
   v:[['Hoe lang is de Afsluitdijk ongeveer?','32 kilometer',['12 kilometer','3 kilometer','100 kilometer']],['Welke provincies verbindt de dijk?','Noord-Holland en Friesland',['Zeeland en Zuid-Holland','Groningen en Drenthe','Utrecht en Gelderland']],['Hoe heet het meer dat ontstond?','IJsselmeer',['Markermeer','Waddenzee','Noordzee']],['Waarom werd de dijk gebouwd?','Om overstromingen te voorkomen',['Om vis te vangen','Om er huizen op te bouwen','Om een haven te maken']]]},
  {g:[7,8], titel:'Plastic soep', tekst:'Elk jaar komt er veel plastic in zee terecht. Een deel van dat afval drijft samen in enorme draaikolken: de plastic soep. Plastic vergaat bijna niet. Het valt wel uiteen in heel kleine stukjes, microplastics. Vissen en vogels zien die stukjes aan voor voedsel. Zo kan plastic uiteindelijk ook in ons eten komen. Gelukkig kun je zelf helpen: gebruik minder plastic, scheid je afval en gooi nooit iets in de natuur.',
   v:[['Wat zijn microplastics?','heel kleine stukjes plastic',['nieuwe soorten plastic','plastic flessen','plastic dat snel vergaat']],['Waarom is plastic gevaarlijk voor dieren?','Ze zien het aan voor voedsel',['Het is heel zwaar','Het maakt het water warm','Het trekt haaien aan']],['Wat is het doel van de schrijver?','informeren en de lezer aansporen om te helpen',['de lezer laten lachen','een spannend verhaal vertellen','reclame maken voor plastic']],['Welk advies staat NIET in de tekst?','Ga vaker vissen',['Gebruik minder plastic','Scheid je afval','Gooi niets in de natuur']]]},
  {g:[7,8], titel:'Anne Frank', tekst:'Anne Frank was een Joods meisje dat in Amsterdam woonde. Tijdens de Tweede Wereldoorlog moest haar familie onderduiken, omdat Joden vervolgd werden. Ze verstopten zich ruim twee jaar in het Achterhuis, achter het bedrijf van haar vader. Anne schreef er een dagboek. In 1944 werden de onderduikers verraden en opgepakt. Anne overleed in 1945 in kamp Bergen-Belsen. Haar vader Otto overleefde de oorlog en liet het dagboek uitgeven.',
   v:[['Waar dook de familie Frank onder?','in het Achterhuis',['in een kasteel','bij de buren','in een boerderij']],['Hoe lang zaten ze ondergedoken?','ruim twee jaar',['een paar weken','zes maanden','tien jaar']],['Wie liet het dagboek uitgeven?','Otto Frank, haar vader',['Anne zelf','haar zus Margot','de buren']],['In welke oorlog speelt dit verhaal?','de Tweede Wereldoorlog',['de Eerste Wereldoorlog','de Tachtigjarige Oorlog','de Koude Oorlog']]]}
];

/* Zinnen voor zinnenbouwer */
C.zinnen = {
  laag: ['De kat zit op de mat','Ik ga naar school','Mama leest een boek','De zon is geel','Wij spelen met de bal','De hond rent in het bos','Opa eet een appel','Ik heb een rode fiets'],
  midden: ['Na school gaan we naar de speeltuin','Mijn zus heeft een nieuwe tas gekregen','In de winter is het vaak koud buiten','De juf leest elke dag een verhaal voor','Morgen gaan wij met de trein naar Utrecht','Het konijn eet een grote wortel op'],
  hoog: ['Omdat het hard regende bleven we de hele middag binnen','De leerlingen van groep acht gaan op schoolkamp naar Texel','Gisteren heeft mijn broer zijn eerste doelpunt gescoord','Als je goed oefent word je steeds beter in rekenen','Tijdens de pauze speelden de kinderen verstoppertje op het plein'],
  engels: ['I like to play football','My sister has a black cat','We go to school by bike','The weather is nice today','Can you help me with my homework','My favourite colour is blue']
};

/* ---------- SPELLING ---------- */
C.ei = ['trein','plein','klein','geit','reis','meisje','eiland','weide','eigen','zeil','steil','eik','klei','prei','brein','teil','beitel','heide','sein','leiden'];
C.ij = ['ijs','fijn','tijd','wijn','pijl','rijk','schrijven','blij','lijn','bijl','kijken','mijn','prijs','spijker','ijzer','dijk','vrij','strijd','lijm','wijk'];
C.au = ['auto','pauze','saus','blauw','flauw','pauw','klauw','kauwgom','augustus','paus','sauna','nauw','gauw','rauw','dauw','lauw'];
C.ou = ['oud','koud','goud','hout','zout','fout','touw','vrouw','trouwen','bouwen','schouder','mouw','kous','houden','vouwen','jou'];
C.chg_ch = ['lucht','licht','nacht','acht','echt','zacht','recht','wacht','pracht','tocht','vlucht','kachel','lachen','zucht'];
C.chg_g = ['berg','zorg','dag','weg','vlag','oog','hoog','vlieg','brug','zeg','terug','graag','deeg','ploeg'];
C.klank = [['bomen','boomen'],['ramen','raamen'],['benen','beenen'],['muren','muuren'],['katten','katen'],
  ['tassen','tasen'],['poten','pooten'],['bellen','belen'],['dozen','doozen'],['lopen','loopen'],['eten','eeten'],
  ['manen','maanen'],['vissen','visen'],['petten','peten'],['kopen','koopen'],['koken','kooken'],
  ['slapen','slaapen'],['zitten','ziten'],['pakken','paken'],['buren','buuren'],['sloten','slooten']];
C.hoofdletter = [
  ['Ik woon in Amsterdam.',['ik woon in Amsterdam.','Ik woon in amsterdam.']],
  ['Mijn vriend heet Daan.',['mijn vriend heet Daan.','Mijn vriend heet daan.']],
  ['Op maandag gaan we zwemmen.',['op maandag gaan we zwemmen.','Op Maandag gaan we zwemmen.']],
  ['Lisa en Tom gaan naar Frankrijk.',['lisa en Tom gaan naar Frankrijk.','Lisa en Tom gaan naar frankrijk.']],
  ['De Rijn is een rivier.',['de Rijn is een rivier.','De rijn is een rivier.']],
  ['In april is het Koningsdag.',['In April is het Koningsdag.','in april is het koningsdag.']],
  ['Waar woont oma Ans?',['waar woont oma Ans?','Waar woont oma ans?']],
  ['We spreken Nederlands en Engels.',['We spreken nederlands en engels.','we spreken Nederlands en Engels.']],
  ['Sinterklaas komt uit Spanje.',['sinterklaas komt uit Spanje.','Sinterklaas komt uit spanje.']],
  ['Mijn hond Max is heel lief.',['mijn hond Max is heel lief.','Mijn hond max is heel lief.']]];
C.dt = [
  ['Hij ___ elke dag naar school. (fietsen)','fietst',['fiets','fietsd'],'Hij = stam + t: fiets + t.'],
  ['___ jij morgen ook? (komen)','Kom',['Komt','Komd'],'Staat jij achter het werkwoord? Dan géén t.'],
  ['Zij ___ een mooie tekening. (maken)','maakt',['maak','maakd'],'Zij = stam + t.'],
  ['Hij ___ later dokter. (worden)','wordt',['word','wort'],'Hij = stam (word) + t.'],
  ['Ik ___ morgen twaalf jaar. (worden)','word',['wordt','wort'],'Ik = alleen de stam.'],
  ['___ jij later ook juf? (worden)','Word',['Wordt','Wort'],'Jij achter het werkwoord: geen t.'],
  ['Jij ___ steeds beter. (worden)','wordt',['word','wort'],'Jij vóór het werkwoord: stam + t.'],
  ['Het ___ al donker. (worden)','wordt',['word','wort'],'Het = stam + t.'],
  ['Gisteren ___ ik naar oma. (fietsen)','fietste',['fietsde','fietsten'],'Verleden tijd: s zit in \'t kofschip → -te.'],
  ['Vorige week ___ wij buiten. (spelen)','speelden',['speelde','speelten'],'Wij (meervoud) → -den. l zit niet in \'t kofschip.'],
  ['Hij ___ meteen. (antwoorden)','antwoordt',['antwoord','antwoordd'],'Stam antwoord + t.'],
  ['Ik ___ meteen. (antwoorden)','antwoord',['antwoordt','antwoordd'],'Ik = stam.'],
  ['Het meisje ___ haar sleutel. (vinden)','vindt',['vind','vint'],'Het meisje (= zij) → stam + t.'],
  ['Ik ___ dat leuk. (vinden)','vind',['vindt','vint'],'Ik = stam.'],
  ['___ jij dat ook leuk? (vinden)','Vind',['Vindt','Vint'],'Jij achter het werkwoord: geen t.'],
  ['Zij heeft de deur ge___ . (verven)','verfd',['verft','verfdt'],'Stam verf, f zit niet in \'t kofschip (want verven met v) → d.'],
  ['Ik heb de hele dag ge___ . (werken)','werkt',['werkd','werk'],'k zit in \'t kofschip → t.'],
  ['De hond heeft ge___ . (blaffen)','blaft',['blafd','blaf'],'f zit in \'t kofschip → t.'],
  ['We hebben ge___ . (dansen)','danst',['dansd','dans'],'s zit in \'t kofschip → t.'],
  ['De vogel ___ op het dak. (landen)','landt',['land','lant'],'De vogel (= hij) → stam + t.'],
  ['Wie ___ er mee? (rijden)','rijdt',['rijd','rijt'],'Wie = hij → stam + t.'],
  ['Hij ___ van pizza. (houden)','houdt',['houd','hout'],'Hij = stam + t.'],
  ['Gisteren ___ ik op de bus. (wachten)','wachtte',['wachte','wachtten'],'t zit in \'t kofschip → -te (wacht + te).'],
  ['Vorig jaar ___ wij. (verhuizen)','verhuisden',['verhuisten','verhuisde'],'Hele werkwoord met z → -de(n).'],
  ['Hij ___ de vraag. (beantwoorden)','beantwoordt',['beantwoord','beantwoordd'],'Hij = stam + t.']];
C.moeilijk = [['cadeau',['kadoo','cadoo']],['bureau',['buro','burau']],['chauffeur',['sjoffeur','chaufeur']],
  ['restaurant',['restorant','restaurand']],['politie',['polietsie','polisie']],['bibliotheek',['bibleotheek','bibliotheik']],
  ['enthousiast',['entoesiast','enthousiasd']],['interessant',['interresant','intressant']],['eigenlijk',['eigelijk','eigenluk']],
  ['natuurlijk',['natuurluk','naturlijk']],['trottoir',['trottoar','trotoir']],['horloge',['horlosje','orloge']],
  ['paraplu',['parapluu','paraplue']],['pyjama',['pijama','pyama']],['garage',['garaasje','garasje']],
  ['computer',['kompjoeter','computter']],['douche',['doesj','douce']],['tegenwoordig',['tegewoordig','tegenwoordich']]];

C.dictee = {
  3: ['kat','vis','boom','maan','bal','pop','zon','huis','roos','mes','bus','pen','vuur','muur','bed','kip','neus','duim','beer','geit'],
  4: ['trein','ijs','blauw','koud','vrouw','schip','straat','fiets','stoel','spin','plank','slang','tijd','draak','sterk','vlieg'],
  5: ['vliegtuig','schildpad','verjaardag','paraplu','olifant','eekhoorn','vlinder','juffrouw','pannenkoek','bloemetje','sneeuwpop','kikker'],
  6: ['bibliotheek','vakantie','politie','cadeau','gezellig','eigenlijk','natuurlijk','tegenwoordig','vriendelijk','zwembad'],
  7: ['enthousiast','interessant','restaurant','chauffeur','bureau','trottoir','horloge','douche','jongleren','temperatuur'],
  8: ['onmiddellijk','waarschijnlijk','commissie','apotheek','fysiotherapeut','ingewikkeld','geïnteresseerd','tegelijkertijd','privé','idee']
};

/* ---------- ENGELS ---------- */
C.en = {
  kleuren: [['red','rood'],['blue','blauw'],['green','groen'],['yellow','geel'],['orange','oranje'],['purple','paars'],['pink','roze'],['black','zwart'],['white','wit'],['brown','bruin'],['grey','grijs']],
  getallen: [['one','een'],['two','twee'],['three','drie'],['four','vier'],['five','vijf'],['six','zes'],['seven','zeven'],['eight','acht'],['nine','negen'],['ten','tien'],['eleven','elf'],['twelve','twaalf'],['thirteen','dertien'],['fifteen','vijftien'],['twenty','twintig'],['thirty','dertig'],['fifty','vijftig'],['hundred','honderd']],
  dieren: [['dog','hond'],['cat','kat'],['horse','paard'],['cow','koe'],['pig','varken'],['sheep','schaap'],['bird','vogel'],['fish','vis'],['mouse','muis'],['rabbit','konijn'],['chicken','kip'],['duck','eend'],['elephant','olifant'],['monkey','aap'],['lion','leeuw'],['bear','beer'],['frog','kikker'],['snake','slang'],['butterfly','vlinder'],['spider','spin']],
  eten: [['bread','brood'],['cheese','kaas'],['apple','appel'],['banana','banaan'],['milk','melk'],['egg','ei'],['potato','aardappel'],['carrot','wortel'],['meat','vlees'],['soup','soep'],['cake','taart'],['ice cream','ijs'],['juice','sap'],['sugar','suiker'],['strawberry','aardbei'],['pear','peer'],['butter','boter'],['rice','rijst']],
  familie: [['mother','moeder'],['father','vader'],['sister','zus'],['brother','broer'],['grandmother','oma'],['grandfather','opa'],['aunt','tante'],['uncle','oom'],['son','zoon'],['daughter','dochter'],['parents','ouders'],['family','familie']],
  lichaam: [['head','hoofd'],['foot','voet'],['leg','been'],['eye','oog'],['ear','oor'],['nose','neus'],['mouth','mond'],['hair','haar'],['tooth','tand'],['knee','knie'],['shoulder','schouder'],['stomach','buik'],['back','rug'],['neck','nek'],['toe','teen']],
  school: [['book','boek'],['pencil','potlood'],['teacher','leraar'],['classroom','klaslokaal'],['ruler','liniaal'],['eraser','gum'],['bag','tas'],['chair','stoel'],['lesson','les'],['homework','huiswerk'],['scissors','schaar'],['glue','lijm'],['friend','vriend'],['break','pauze'],['playground','schoolplein']],
  kleding: [['shirt','overhemd'],['trousers','broek'],['dress','jurk'],['skirt','rok'],['shoes','schoenen'],['socks','sokken'],['coat','jas'],['hat','hoed'],['scarf','sjaal'],['gloves','handschoenen'],['sweater','trui'],['boots','laarzen'],['cap','pet']],
  werkwoorden: [['to walk','lopen'],['to run','rennen'],['to swim','zwemmen'],['to eat','eten'],['to drink','drinken'],['to sleep','slapen'],['to read','lezen'],['to write','schrijven'],['to sing','zingen'],['to play','spelen'],['to jump','springen'],['to listen','luisteren'],['to speak','spreken'],['to buy','kopen'],['to cook','koken'],['to dance','dansen'],['to think','denken'],['to give','geven'],['to see','zien'],['to help','helpen']],
  dagen: [['Monday','maandag'],['Tuesday','dinsdag'],['Wednesday','woensdag'],['Thursday','donderdag'],['Friday','vrijdag'],['Saturday','zaterdag'],['Sunday','zondag'],['January','januari'],['February','februari'],['March','maart'],['April','april'],['May','mei'],['June','juni'],['July','juli'],['August','augustus'],['September','september'],['October','oktober'],['November','november'],['December','december']],
  zinnetjes: [['Good morning','Goedemorgen'],['How are you?','Hoe gaat het?'],['Thank you','Dank je wel'],['See you later','Tot later'],['What time is it?','Hoe laat is het?'],['I am hungry','Ik heb honger'],['Nice to meet you','Leuk je te ontmoeten'],['Excuse me','Pardon'],['Happy birthday','Gefeliciteerd met je verjaardag'],["I don't know",'Ik weet het niet'],['Where do you live?','Waar woon je?'],['My name is ...','Ik heet ...'],['Can I help you?','Kan ik je helpen?'],['Good night','Welterusten']]
};
C.enGram = [
  ['I ___ ten years old.','am',['is','are']],['She ___ a sister.','has',['have','haves']],
  ['They ___ playing football.','are',['is','am']],['He ___ to school every day.','goes',['go','going']],
  ['We ___ to the beach yesterday.','went',['go','goed']],['There ___ three cats in the garden.','are',['is','be']],
  ['Do you like pizza? Yes, I ___.','do',['does','am']],['My dog ___ not like cats.','does',['do','is']],
  ['___ is your name?','What',['Where','Who']],['___ do you live? In Amsterdam.','Where',['What','When']],
  ['I have ___ apple.','an',['a','many']],['This is ___ umbrella.','an',['a','two']],
  ['Yesterday I ___ a film.','watched',['watch','watches']],['How ___ are you? I\'m eleven.','old',['many','much']],
  ['Can you ___ me?','help',['helps','helping']],['She is ___ than her brother.','taller',['tall','tallest']],
  ['This is the ___ day of my life!','best',['good','better']],['I ___ my homework every evening.','do',['does','doing']],
  ['Look! It ___ raining.','is',['are','am']],['We ___ got a big house.','have',['has','is']]];

/* ---------- WERELDORIËNTATIE (feiten: q, antwoord, foute opties, [minGroep,maxGroep]) ---------- */
C.provincies = [['Groningen','Groningen'],['Friesland','Leeuwarden'],['Drenthe','Assen'],['Overijssel','Zwolle'],
  ['Flevoland','Lelystad'],['Gelderland','Arnhem'],['Utrecht','Utrecht'],['Noord-Holland','Haarlem'],
  ['Zuid-Holland','Den Haag'],['Zeeland','Middelburg'],['Noord-Brabant',"'s-Hertogenbosch"],['Limburg','Maastricht']];
C.europa = [['België','Brussel'],['Duitsland','Berlijn'],['Frankrijk','Parijs'],['Spanje','Madrid'],['Italië','Rome'],
  ['Portugal','Lissabon'],['Verenigd Koninkrijk','Londen'],['Ierland','Dublin'],['Denemarken','Kopenhagen'],
  ['Noorwegen','Oslo'],['Zweden','Stockholm'],['Finland','Helsinki'],['Polen','Warschau'],['Oostenrijk','Wenen'],
  ['Zwitserland','Bern'],['Griekenland','Athene'],['Tsjechië','Praag'],['Hongarije','Boedapest'],
  ['IJsland','Reykjavik'],['Kroatië','Zagreb'],['Roemenië','Boekarest'],['Nederland','Amsterdam']];
C.werelddelen = [['Brazilië','Zuid-Amerika'],['Egypte','Afrika'],['China','Azië'],['Australië','Oceanië'],
  ['Canada','Noord-Amerika'],['Kenia','Afrika'],['India','Azië'],['Mexico','Noord-Amerika'],['Argentinië','Zuid-Amerika'],
  ['Japan','Azië'],['Nigeria','Afrika'],['Frankrijk','Europa'],['Nieuw-Zeeland','Oceanië'],['Peru','Zuid-Amerika'],
  ['Marokko','Afrika'],['Verenigde Staten','Noord-Amerika'],['Indonesië','Azië'],['Suriname','Zuid-Amerika'],
  ['Zuid-Afrika','Afrika'],['Noorwegen','Europa'],['Thailand','Azië'],['Chili','Zuid-Amerika']];
C.rivieren = [['Arnhem','Rijn'],['Nijmegen','Waal'],['Maastricht','Maas'],['Deventer','IJssel'],['Zutphen','IJssel'],
  ['Venlo','Maas'],['Roermond','Maas'],['Kampen','IJssel'],['Rotterdam','Nieuwe Maas'],['Amsterdam','Amstel']];
C.tijdvakken = ['Jagers en boeren','Grieken en Romeinen','Monniken en ridders','Steden en staten','Ontdekkers en hervormers',
  'Regenten en vorsten','Pruiken en revoluties','Burgers en stoommachines','Wereldoorlogen','Televisie en computer'];
C.tijdvakFeiten = [['Hunebedden bouwen',0],['De Romeinen bouwen de Limes langs de Rijn',1],['Karel de Grote wordt keizer',2],
  ['Ridders wonen in kastelen en monniken in kloosters',2],['Steden krijgen stadsrechten en bouwen muren',3],
  ['Columbus komt in Amerika aan (1492)',4],['De Tachtigjarige Oorlog begint',4],['Willem van Oranje leidt de opstand',4],
  ['De VOC wordt opgericht (1602)',5],['Rembrandt schildert De Nachtwacht',5],['De Gouden Eeuw',5],
  ['Pruiken zijn in de mode en de Franse Revolutie begint',6],['De eerste trein in Nederland (1839)',7],
  ['De slavernij wordt afgeschaft (1863)',7],['De Tweede Wereldoorlog (1940-1945)',8],['De Eerste Wereldoorlog (1914-1918)',8],
  ['De eerste mens op de maan (1969)',9],['De watersnoodramp (1953)',9],['Internet en smartphones',9],['De euro wordt ingevoerd (2002)',9]];

C.feiten = {
  geschiedenis: [
    ['In welk jaar landde de mens voor het eerst op de maan?','1969',['1959','1979','1989'],[5,8]],
    ['Hoe heette het meisje dat in de oorlog een beroemd dagboek schreef?','Anne Frank',['Annie M.G. Schmidt','Marie Curie','Kenau'],[5,8]],
    ['Welke schilder maakte De Nachtwacht?','Rembrandt',['Vincent van Gogh','Piet Mondriaan','Johannes Vermeer'],[5,8]],
    ['Welke schilder maakte De Zonnebloemen?','Vincent van Gogh',['Rembrandt','Karel Appel','Jan Steen'],[5,8]],
    ['Wat was de VOC?','een handelscompagnie',['een voetbalclub','een koningshuis','een leger'],[6,8]],
    ['In welk jaar was de watersnoodramp in Zeeland?','1953',['1903','1945','1999'],[6,8]],
    ['Wie vond in Europa de boekdrukkunst uit?','Gutenberg',['Columbus','Napoleon','Galileo'],[6,8]],
    ['Wie wordt de Vader des Vaderlands genoemd?','Willem van Oranje',['Karel de Grote','Michiel de Ruyter','Napoleon'],[5,8]],
    ['Wanneer is het Bevrijdingsdag?','5 mei',['4 mei','27 april','31 december'],[4,8]],
    ['Wanneer werd de euro onze munt?','2002',['1990','2010','1975'],[6,8]],
    ['Wie is nu de koning van Nederland?','Willem-Alexander',['Willem van Oranje','Beatrix','Juliana'],[3,8]],
    ['Wie zette als eerste mens een voet op de maan?','Neil Armstrong',['Yuri Gagarin','André Kuipers','Buzz Lightyear'],[6,8]],
    ['Wie was Michiel de Ruyter?','een beroemde admiraal',['een schilder','een koning','een uitvinder'],[6,8]],
    ['Wie ontdekte met zijn microscoop kleine diertjes in water?','Antoni van Leeuwenhoek',['Christiaan Huygens','Rembrandt','Erasmus'],[7,8]],
    ['Welke eeuw noemen we de Gouden Eeuw?','de 17e eeuw',['de 15e eeuw','de 19e eeuw','de 20e eeuw'],[6,8]],
    ['Waar bouwden de mensen in de steentijd hunebedden van?','grote zwerfkeien',['bakstenen','hout','beton'],[5,8]]],
  natuur: [
    ['Hoeveel poten heeft een insect?','6',['4','8','10'],[4,8]],
    ['Hoeveel poten heeft een spin?','8',['6','4','10'],[3,8]],
    ['Welke planeet staat het dichtst bij de zon?','Mercurius',['Mars','Aarde','Venus'],[5,8]],
    ['Wat is de grootste planeet?','Jupiter',['Saturnus','Aarde','Mars'],[5,8]],
    ['Bij hoeveel graden bevriest water?','0 °C',['10 °C','-10 °C','100 °C'],[4,8]],
    ['Bij hoeveel graden kookt water?','100 °C',['50 °C','200 °C','80 °C'],[5,8]],
    ['Welk orgaan pompt het bloed door je lichaam?','hart',['longen','maag','lever'],[4,8]],
    ['Hoeveel botten heeft een volwassen mens ongeveer?','206',['50','120','500'],[6,8]],
    ['Een walvis is een ...','zoogdier',['vis','amfibie','reptiel'],[5,8]],
    ['Een kikker is een ...','amfibie',['zoogdier','reptiel','vis'],[6,8]],
    ['Wat maken planten met zonlicht?','suiker en zuurstof',['stroom','regen','koolstof en zand'],[6,8]],
    ['Hoe heet het als een rups een vlinder wordt?','gedaanteverwisseling',['vervelling','winterslaap','bestuiving'],[5,8]],
    ['Welke kracht zorgt dat dingen naar beneden vallen?','zwaartekracht',['magnetisme','wrijving','windkracht'],[5,8]],
    ['Welk materiaal geleidt stroom goed?','koper',['plastic','hout','rubber'],[6,8]],
    ['Welke kleur krijg je als je blauw en geel mengt?','groen',['paars','oranje','bruin'],[3,6]],
    ['Hoe noem je dieren die alleen planten eten?','planteneters',['vleeseters','alleseters','aaseters'],[4,8]],
    ['Welk seizoen begint op 21 juni?','zomer',['lente','herfst','winter'],[4,8]],
    ['Welke planeet heet ook wel de rode planeet?','Mars',['Venus','Jupiter','Neptunus'],[5,8]],
    ['Hoeveel planeten heeft ons zonnestelsel?','8',['7','9','12'],[5,8]],
    ['Waarmee ademt een vis?','kieuwen',['longen','vinnen','schubben'],[4,8]],
    ['Wat is de maan?','een satelliet van de aarde',['een ster','een planeet','een komeet'],[5,8]],
    ['Welke tand komt als eerste door bij een kind van 6?','een blijvende kies',['een melktand','een hoektand','een verstandskies'],[6,8]]],
  dieren: [
    ['Hoe heet een jong van een koe?','kalf',['veulen','lam','big'],[3,6]],
    ['Hoe heet een jong van een paard?','veulen',['kalf','pup','kuiken'],[3,6]],
    ['Hoe heet een jong van een schaap?','lam',['kalf','big','veulen'],[3,6]],
    ['Hoe heet een jong van een hond?','pup',['kitten','lam','kuiken'],[3,6]],
    ['Hoe heet een jong van een kip?','kuiken',['eendje','pup','big'],[3,6]],
    ['Hoe heet een jong van een varken?','big',['kalf','veulen','lam'],[3,6]],
    ['Wat eet een konijn graag?','wortels',['vlees','vis','insecten'],[3,5]],
    ['Welk dier geeft melk?','koe',['kip','varken','eend'],[3,5]],
    ['Welk dier legt eieren?','kip',['koe','paard','hond'],[3,5]],
    ['Welk dier houdt een winterslaap?','egel',['koe','paard','mus'],[3,6]],
    ['Welk dier is het grootste dier op aarde?','blauwe vinvis',['olifant','giraf','haai'],[4,8]],
    ['Wat is het snelste landdier?','jachtluipaard',['leeuw','paard','struisvogel'],[4,8]],
    ['Waar woont een ijsbeer?','op de Noordpool',['op de Zuidpool','in de jungle','in de woestijn'],[4,8]],
    ['Welk dier heeft een slurf?','olifant',['neushoorn','giraf','nijlpaard'],[3,5]]],
  verkeer: [
    ['Aan welke kant van de weg fiets je in Nederland?','rechts',['links','in het midden','maakt niet uit'],[4,8]],
    ['Hoe geef je aan dat je linksaf gaat op de fiets?','linkerarm uitsteken',['rechterarm uitsteken','bellen','hard trappen'],[4,8]],
    ['Welke kleur heeft het achterlicht van een fiets?','rood',['wit','geel','blauw'],[4,8]],
    ['Wat betekenen haaientanden op de weg?','voorrang verlenen',['je hebt voorrang','parkeerplaats','fietspad'],[5,8]],
    ['Wat is een zebrapad?','een oversteekplaats voor voetgangers',['een fietspad','een busbaan','een parkeerplaats'],[4,8]],
    ['Wat doe je als er een ambulance met sirene aankomt?','ruimte maken',['harder rijden','stoppen midden op de weg','zwaaien'],[4,8]],
    ['Wie gaat voor op een kruispunt zonder borden?','verkeer van rechts',['verkeer van links','de snelste','de grootste auto'],[5,8]],
    ['Wat betekent oranje bij een verkeerslicht?','stoppen als dat veilig kan',['extra snel doorrijden','je mag altijd door','toeteren'],[4,8]],
    ['Welke vorm heeft een stopbord?','achthoek',['driehoek','cirkel','vierkant'],[5,8]],
    ['Wat betekent een rond rood bord met een witte streep?','verboden in te rijden',['parkeren','eenrichtingsweg in','fietspad'],[6,8]]],
  jaar: [
    ['Hoeveel dagen heeft een week?','7',['5','6','10'],[3,4]],
    ['Hoeveel maanden heeft een jaar?','12',['10','11','13'],[3,5]],
    ['Welke dag komt na maandag?','dinsdag',['woensdag','zondag','vrijdag'],[3,4]],
    ['Wanneer is het Koningsdag?','27 april',['5 mei','30 april','5 december'],[3,8]],
    ['Wanneer is het Sinterklaasavond?','5 december',['25 december','6 januari','11 november'],[3,6]],
    ['Wanneer is het Eerste Kerstdag?','25 december',['24 december','1 januari','5 december'],[3,6]],
    ['In welk seizoen vallen de bladeren van de bomen?','herfst',['lente','zomer','winter'],[3,5]],
    ['Welke maand komt na april?','mei',['maart','juni','juli'],[3,5]],
    ['Hoeveel dagen heeft een jaar (geen schrikkeljaar)?','365',['300','366','400'],[4,8]],
    ['Wanneer is het Sint-Maarten?','11 november',['11 oktober','5 december','1 april'],[3,6]],
    ['Welk seizoen komt na de winter?','lente',['zomer','herfst','winter'],[3,4]]],
  wereld: [
    ['Wat is de grootste oceaan?','Grote Oceaan',['Atlantische Oceaan','Indische Oceaan','Noordzee'],[6,8]],
    ['Wat is de hoogste berg ter wereld?','Mount Everest',['Mont Blanc','Kilimanjaro','Vaalserberg'],[5,8]],
    ['Wat is de langste rivier van Afrika?','Nijl',['Rijn','Amazone','Donau'],[6,8]],
    ['Wat is het grootste land ter wereld?','Rusland',['China','Canada','Brazilië'],[6,8]],
    ['Wat is de grootste hete woestijn?','Sahara',['Gobi','Kalahari','Veluwe'],[6,8]],
    ['Wat is het hoogste punt van Nederland (Europees deel)?','Vaalserberg',['Mount Everest','Veluwe','Pietersberg'],[5,8]],
    ['In welk land staan de piramides van Gizeh?','Egypte',['Mexico','Griekenland','India'],[5,8]],
    ['Wat is de hoofdstad van Nederland?','Amsterdam',['Den Haag','Rotterdam','Utrecht'],[4,8]],
    ['Waar zetelt de Nederlandse regering?','Den Haag',['Amsterdam','Utrecht','Brussel'],[6,8]],
    ['Welke zee ligt ten westen van Nederland?','Noordzee',['Oostzee','Middellandse Zee','Rode Zee'],[5,8]],
    ['Welk Waddeneiland is het grootst?','Texel',['Vlieland','Ameland','Schiermonnikoog'],[6,8]]]
};

/* Slimzy – grote vragenbank
   Meer woorden, zinnen en feiten voor taal, spelling, Engels en wereld, plus vraagvormen die zelf
   nieuwe zinnen bouwen (d/t, hoofdletters, persoonsvorm & onderwerp, woordsoorten, provincies).
   Zo zijn er per groep veel meer verschillende vragen, en Fresh (slim.js) kiest steeds een vraag
   die de speler nog niet gehad heeft. Wordt geladen direct na topics.js. */
(function () {
  /* voeg toe zonder dubbelen (op het eerste veld bij lijstjes) */
  const add = (arr, items, key = x => Array.isArray(x) ? String(x[0]).toLowerCase() : String(x).toLowerCase()) => {
    const have = new Set(arr.map(key));
    items.forEach(x => { const k = key(x); if (!have.has(k)) { have.add(k); arr.push(x); } });
  };

  /* ================= TAAL ================= */
  add(C.dehet, [
    ['auto','de'],['bus','de'],['trein','de'],['boot','de'],['schip','het'],['wiel','het'],['stuur','het'],['zadel','het'],
    ['jas','de'],['broek','de'],['hemd','het'],['shirt','het'],['jurk','de'],['muts','de'],['sjaal','de'],['pak','het'],
    ['keuken','de'],['kamer','de'],['dak','het'],['muur','de'],['vloer','de'],['plafond','het'],['trap','de'],['tuin','de'],
    ['hek','het'],['gras','het'],['blad','het'],['bloem','de'],['plant','de'],['zaad','het'],['fruit','het'],['groente','de'],
    ['soep','de'],['vlees','het'],['ijs','het'],['snoep','het'],['koekje','het'],['suiker','de'],['zout','het'],['meel','het'],
    ['geld','het'],['munt','de'],['portemonnee','de'],['winkel','de'],['markt','de'],['station','het'],['ziekenhuis','het'],['museum','het'],
    ['zwembad','het'],['park','het'],['plein','het'],['straat','de'],['brug','de'],['kanaal','het'],['eiland','het'],['meer','het'],
    ['rivier','de'],['berg','de'],['heuvel','de'],['veld','het'],['weiland','het'],['boerderij','de'],['stal','de'],['hok','het'],
    ['konijn','het'],['kalf','het'],['lam','het'],['veulen','het'],['eend','de'],['gans','de'],['kip','de'],['kuiken','het'],
    ['muis','de'],['rat','de'],['olifant','de'],['nijlpaard','het'],['zebra','de'],['hert','het'],['vos','de'],
    ['insect','het'],['beest','het'],['vlinder','de'],['bij','de'],['mier','de'],['spin','de'],['web','het'],['nest','het'],
    ['telefoon','de'],['computer','de'],['scherm','het'],['spelletje','het'],['potje','het'],['doosje','het'],['lampje','het'],['huisje','het'],
    ['lamp','de'],['licht','het'],['vuur','het'],['rook','de'],['regen','de'],['sneeuw','de'],['ijspegel','de'],['onweer','het'],
    ['weekend','het'],['seizoen','het'],['voorjaar','het'],['najaar','het'],['moment','het'],['begin','het'],['einde','het'],['idee','het'],
    ['antwoord','het'],['vraag','de'],['woord','het'],['zin','de'],['letter','de'],['cijfer','het'],['getal','het'],['rapport','het'],
    ['lokaal','het'],['bord','het'],['krijt','het'],['etui','het'],['schaar','de'],['papier','het'],
    ['team','het'],['doel','het'],['spelregel','de'],['wedstrijd','de'],['scheidsrechter','de'],['fluitje','het'],['medaille','de'],['beker','de'],
    ['gezicht','het'],['haar','het'],['vinger','de'],['teen','de'],['knie','de'],['buik','de'],['rug','de'],['lichaam','het'],
    ['familie','de'],['gezin','het'],['broer','de'],['zus','de'],['baby','de'],['opa','de'],['oma','de'],['buurman','de'],
    ['verjaardag','de'],['vakantie','de'],['reis','de'],['koffer','de'],['tent','de'],['kamp','het'],['hotel','het'],['vliegveld','het']
  ]);
  add(C.meervoud, [
    ['auto','auto\'s'],['oma','oma\'s'],['opa','opa\'s'],['foto','foto\'s'],['baby','baby\'s'],['menu','menu\'s'],
    ['tafel','tafels'],['stoel','stoelen'],['jongen','jongens'],['meisje','meisjes'],['appel','appels'],['vogel','vogels'],
    ['bal','ballen'],['pen','pennen'],['bus','bussen'],['vis','vissen'],['bed','bedden'],['pop','poppen'],['kip','kippen'],
    ['boot','boten'],['maan','manen'],['raam','ramen'],['been','benen'],['muur','muren'],['vuur','vuren'],['schaap','schapen'],
    ['brief','brieven'],['duif','duiven'],['wolf','wolven'],['golf','golven'],['huis','huizen'],['muis','muizen'],['roos','rozen'],['neus','neuzen'],
    ['blad','bladeren'],['ei','eieren'],['lam','lammeren'],['kalf','kalveren'],['lied','liederen'],['rund','runderen'],
    ['dag','dagen'],['weg','wegen'],['slot','sloten'],['schip','schepen'],['stad','steden'],['smid','smeden'],['gat','gaten'],['glas','glazen'],
    ['koning','koningen'],['leraar','leraren'],['bakker','bakkers'],['moeder','moeders'],['vader','vaders'],['zuster','zusters'],
    ['tante','tantes'],['oom','ooms'],['broer','broers'],['zoon','zonen'],['dochter','dochters'],['kind','kinderen'],
    ['fiets','fietsen'],['trein','treinen'],['spin','spinnen'],['bloem','bloemen'],['boom','bomen'],['deur','deuren'],
    ['pet','petten'],['tas','tassen'],['mes','messen'],['vork','vorken'],['lepel','lepels'],['bord','borden'],
    ['koekje','koekjes'],['taart','taarten'],['ballon','ballonnen'],['kaars','kaarsen'],['cadeau','cadeaus'],['feest','feesten'],
    ['olifant','olifanten'],['paard','paarden'],['koe','koeien'],['vlo','vlooien'],['knie','knieën'],['zee','zeeën'],
    ['museum','musea'],['school','scholen'],['les','lessen'],['klas','klassen'],['boek','boeken'],['schrift','schriften']
  ]);
  add(C.verklein, [
    ['boek','boekje'],['hond','hondje'],['pop','popje'],['bed','bedje'],['kip','kippetje'],['pen','pennetje'],
    ['ring','ringetje'],['bloem','bloemetje'],['raam','raampje'],['film','filmpje'],['arm','armpje'],['worm','wormpje'],
    ['stoel','stoeltje'],['tafel','tafeltje'],['deur','deurtje'],['muur','muurtje'],['vogel','vogeltje'],['appel','appeltje'],
    ['auto','autootje'],['oma','omaatje'],['foto','fotootje'],['radio','radiootje'],['baby','baby\'tje'],
    ['koning','koninkje'],['ketting','kettinkje'],['woning','woninkje'],['paard','paardje'],['kaart','kaartje'],['taart','taartje'],
    ['koe','koetje'],['zee','zeetje'],['ei','eitje'],['trein','treintje'],['schoen','schoentje'],['boot','bootje'],
    ['mes','mesje'],['bus','busje'],['tas','tasje'],['vis','visje'],['muis','muisje'],['kast','kastje'],
    ['bal','balletje'],['pet','petje'],['kom','kommetje'],['zon','zonnetje'],['bel','belletje'],['ster','sterretje'],
    ['vriend','vriendje'],['lamp','lampje'],['lied','liedje'],['brood','broodje'],['hoed','hoedje'],['slak','slakje']
  ]);
  add(C.tegen, [
    ['hoog','laag'],['nat','droog'],['licht','donker'],['vol','leeg'],['open','dicht'],['oud','jong'],['oud','nieuw'],
    ['hard','zacht'],['boven','onder'],['binnen','buiten'],['voor','achter'],['links','rechts'],
    ['dag','nacht'],['begin','einde'],['vroeg','laat'],['arm','rijk'],['ziek','gezond'],['sterk','zwak'],['schoon','vies'],
    ['blij','verdrietig'],['lief','stout'],['moedig','bang'],['vriend','vijand'],['winnen','verliezen'],['geven','nemen'],
    ['lachen','huilen'],['komen','gaan'],['openen','sluiten'],['kopen','verkopen'],['vragen','antwoorden'],['beginnen','stoppen'],
    ['zoet','zuur'],['duur','goedkoop'],['breed','smal'],['diep','ondiep'],['ver','dichtbij'],['veel','weinig'],
    ['altijd','nooit'],['alles','niets'],['iemand','niemand'],['eerste','laatste'],['ja','nee'],['aan','uit'],
    ['scherp','bot'],['stil','luid'],['makkelijk','moeilijk'],['goed','fout'],
    ['zomer','winter'],['noord','zuid'],['oost','west'],['heuvel','dal'],['vloed','eb'],['optellen','aftrekken']
  ]);
  add(C.synoniem, [
    ['beginnen','starten'],['stoppen','ophouden'],['praten','spreken'],['kijken','zien'],['rennen','hollen'],['huilen','janken'],
    ['boos','kwaad'],['bang','angstig'],['moe','uitgeput'],['slim','verstandig'],['dom','onnozel'],['raar','vreemd'],
    ['klein','nietig'],['heel','compleet'],['snel','rap'],['stil','rustig'],['vies','smerig'],['lekker','heerlijk'],
    ['dapper','moedig'],['aardig','vriendelijk'],['gek','dwaas'],['verdrietig','droevig'],
    ['ruzie','onenigheid'],['cadeau','geschenk'],['dokter','arts'],['auto','wagen'],['fiets','rijwiel'],['huis','woning'],
    ['eten','voedsel'],['woord','term'],['kans','mogelijkheid'],['fout','vergissing'],['taak','opdracht'],['plek','plaats'],
    ['gooien','werpen'],['krijgen','ontvangen'],['helpen','bijstaan'],['bekijken','bestuderen'],
    ['meteen','direct'],['soms','af en toe'],['altijd','steeds'],['bijna','haast'],['genoeg','voldoende'],
    ['vaak','dikwijls'],['misschien','wellicht'],['later','straks'],['snappen','begrijpen'],['oefenen','trainen']
  ]);
  add(C.spreekwoord, [
    ['Twee vliegen in één klap slaan','Met één actie twee dingen tegelijk bereiken'],
    ['Een appeltje voor de dorst bewaren','Iets (geld) opsparen voor later'],
    ['De kogel is door de kerk','Er is eindelijk een besluit genomen'],
    ['Iemand een hart onder de riem steken','Iemand moed inspreken'],
    ['Door de mand vallen','Betrapt worden; laten zien hoe het echt zit'],
    ['Op hete kolen zitten','Heel ongeduldig zijn'],
    ['Er geen kaas van gegeten hebben','Er niets van weten'],
    ['Het hoofd koel houden','Rustig blijven'],
    ['Water naar de zee dragen','Iets nutteloos doen'],
    ['Zo vrolijk als een vogeltje','Heel blij'],
    ['Iets onder de knie hebben','Iets goed kunnen'],
    ['De draad kwijt zijn','Niet meer weten waar je was'],
    ['Een oogje in het zeil houden','Opletten'],
    ['Met de handen in het haar zitten','Niet meer weten wat je moet doen'],
    ['Een gat in de lucht springen','Heel blij zijn'],
    ['Iemand de les lezen','Iemand streng toespreken'],
    ['Over koetjes en kalfjes praten','Over gewone, onbelangrijke dingen praten'],
    ['In de wolken zijn','Heel blij zijn'],
    ['Uit je vel springen','Heel boos of heel blij zijn'],
    ['Iets in je oor knopen','Iets goed onthouden'],
    ['Op je tenen lopen','Je uiterste best doen; heel voorzichtig zijn'],
    ['Wie niet waagt, die niet wint','Als je niets durft, bereik je ook niets'],
    ['Oefening baart kunst','Door veel te oefenen word je goed'],
    ['Na regen komt zonneschijn','Na een moeilijke tijd komt er weer een fijne tijd'],
    ['Haastige spoed is zelden goed','Als je te snel werkt, gaat het vaak mis'],
    ['Beter laat dan nooit','Het is goed dat het toch nog gebeurt'],
    ['Wie het laatst lacht, lacht het best','Pas aan het eind weet je wie gewonnen heeft'],
    ['Al doende leert men','Door iets te doen, leer je het'],
    ['Eind goed, al goed','Als het slot goed is, is alles goed'],
    ['Geen nieuws, goed nieuws','Als je niets hoort, is er waarschijnlijk niets ergs'],
    ['Iemand in de maling nemen','Iemand voor de gek houden'],
    ['Ergens een punthoofd van krijgen','Ergens heel moe of gek van worden'],
    ['De koe bij de horens vatten','Een probleem moedig aanpakken'],
    ['Een kat in de zak kopen','Iets kopen dat tegenvalt'],
    ['Het ijzer smeden als het heet is','Een goede kans meteen gebruiken'],
    ['Zo ziek als een hond','Heel erg ziek'],
    ['Als een kip zonder kop','Zonder na te denken'],
    ['Je beste beentje voorzetten','Je zo goed mogelijk gedragen'],
    ['Iemand een poets bakken','Iemand een streek leveren'],
    ['Met je neus in de boter vallen','Toevallig veel geluk hebben']
  ]);
  add(C.rijm, [
    ['zon','ton','won','bon'],['pen','ren','ben','hen'],['vis','mis','dis','bis'],['bus','kus','dus','mus'],
    ['dak','tak','zak','vak'],['kip','lip','tip','schip'],['pot','rot','bot','slot'],['tas','das','jas','was'],
    ['raam','naam','kraam','saam'],['steen','been','geen','heen'],['brood','rood','dood','boot'],['vuur','muur','zuur','buur'],
    ['bloem','zoem','roem','boem'],['hoed','goed','moed','voet'],['ring','ding','zing','spring'],['stok','rok','klok','blok']
  ], x => x.join('|'));
  /* woordsoorten: zinnen waarin elk woord gelabeld is; elke zin geeft meerdere vragen */
  const WS = { zn: 'zelfstandig naamwoord', ww: 'werkwoord', bn: 'bijvoeglijk naamwoord', lw: 'lidwoord', vz: 'voorzetsel', pv: 'persoonlijk voornaamwoord' };
  const WZ = [
    'De/lw oude/bn man/zn loopt/ww naar/vz de/lw winkel/zn', 'Wij/pv eten/ww een/lw grote/bn pizza/zn', 'Het/lw kleine/bn konijn/zn springt/ww over/vz het/lw hek/zn',
    'Zij/pv leest/ww een/lw spannend/bn boek/zn', 'Hij/pv fietst/ww door/vz het/lw donkere/bn bos/zn', 'De/lw juf/zn schrijft/ww op/vz het/lw bord/zn',
    'Ik/pv drink/ww koude/bn melk/zn', 'Een/lw blauwe/bn vogel/zn zit/ww in/vz de/lw boom/zn', 'Jullie/pv spelen/ww met/vz een/lw rode/bn bal/zn',
    'De/lw boer/zn melkt/ww de/lw bruine/bn koe/zn', 'Wij/pv zwemmen/ww in/vz het/lw warme/bn water/zn', 'Mijn/_ zus/zn danst/ww op/vz het/lw podium/zn',
    'Het/lw vliegtuig/zn vliegt/ww boven/vz de/lw wolken/zn', 'Zij/pv bakken/ww een/lw lekkere/bn taart/zn', 'De/lw slimme/bn kat/zn vangt/ww een/lw muis/zn',
    'Ik/pv zoek/ww mijn/_ nieuwe/bn jas/zn', 'De/lw kinderen/zn lachen/ww om/vz de/lw grappige/bn clown/zn', 'Hij/pv verstopt/ww zich/_ achter/vz de/lw dikke/bn boom/zn',
    'Een/lw hoge/bn golf/zn spoelt/ww over/vz het/lw strand/zn', 'Wij/pv wachten/ww bij/vz de/lw bushalte/zn', 'Opa/zn vertelt/ww een/lw mooi/bn verhaal/zn',
    'De/lw wind/zn waait/ww door/vz de/lw open/bn deur/zn', 'Zij/pv draagt/ww een/lw gele/bn regenjas/zn', 'Het/lw paard/zn rent/ww naar/vz de/lw stal/zn',
    'Ik/pv teken/ww een/lw vrolijke/bn zon/zn', 'De/lw bakker/zn verkoopt/ww vers/bn brood/zn', 'Jij/pv zingt/ww een/lw nieuw/bn lied/zn',
    'Een/lw kleine/bn eend/zn zwemt/ww onder/vz de/lw brug/zn', 'Hij/pv pakt/ww de/lw zware/bn tas/zn', 'De/lw trein/zn stopt/ww bij/vz het/lw station/zn',
    'Wij/pv kijken/ww naar/vz een/lw leuke/bn film/zn', 'Het/lw meisje/zn plukt/ww mooie/bn bloemen/zn', 'De/lw hond/zn slaapt/ww naast/vz de/lw warme/bn kachel/zn',
    'Zij/pv maken/ww een/lw lange/bn wandeling/zn', 'Ik/pv leg/ww het/lw boek/zn op/vz de/lw tafel/zn', 'De/lw dokter/zn helpt/ww een/lw zieke/bn jongen/zn'
  ].map(s => s.split(' ').map(w => w.split('/')));
  /* persoonsvorm en onderwerp: zinnen bouwen uit stukjes */
  const ONDW = [['Ik', 0], ['Jij', 1], ['Hij', 1], ['Zij', 1], ['Mijn zus', 1], ['Onze juf', 1], ['De buurman', 1], ['Opa', 1], ['Mijn vriend Sem', 1],
    ['Wij', 2], ['Jullie', 2], ['De kinderen', 2], ['Mijn ouders', 2], ['Tim en Noor', 2], ['De leerlingen van groep 6', 2]];
  const WWZ = [['fiets', 'fietst', 'fietsen', 'naar school'], ['speel', 'speelt', 'spelen', 'voetbal op het plein'], ['lees', 'leest', 'lezen', 'een spannend boek'],
    ['eet', 'eet', 'eten', 'een broodje kaas'], ['zwem', 'zwemt', 'zwemmen', 'in het meer'], ['werk', 'werkt', 'werken', 'in de tuin'], ['bak', 'bakt', 'bakken', 'pannenkoeken'],
    ['loop', 'loopt', 'lopen', 'naar de bakker'], ['maak', 'maakt', 'maken', 'een tekening'], ['kijk', 'kijkt', 'kijken', 'naar de sterren'], ['bouw', 'bouwt', 'bouwen', 'een hut in het bos'],
    ['zing', 'zingt', 'zingen', 'een liedje'], ['help', 'helpt', 'helpen', 'de buurvrouw'], ['schrijf', 'schrijft', 'schrijven', 'een brief'], ['koop', 'koopt', 'kopen', 'een ijsje']];
  const TIJD = ['Morgen', 'Vandaag', 'Elke zaterdag', 'Na school', 'Vanavond', 'In de vakantie', 'Op woensdag', 'Straks'];
  const zinsdeelQ = () => {
    const [ow, f] = pick(ONDW), v = pick(WWZ), inv = Math.random() < .5, t = pick(TIJD);
    /* achter de persoonsvorm: "fiets jij" (zonder t) en een kleine letter, behalve bij namen */
    const pv = inv && ow === 'Jij' ? v[0] : v[f];
    const owIn = inv && !/^(Opa|Tim)/.test(ow) ? ow.charAt(0).toLowerCase() + ow.slice(1) : ow;
    const z = inv ? `${t} ${pv} ${owIn} ${v[3]}.` : `${ow} ${pv} ${v[3]}.`;
    const words = z.replace(/[.]/g, '').split(' ');
    if (Math.random() < .5) return MC(`Wat is de persoonsvorm?<div class="sentence">${z}</div>`, pv, words.filter(w => w !== pv), { explain: 'Maak de zin vragend of verander de tijd: het woord dat verandert is de persoonsvorm.' });
    return MC(`Wat is het onderwerp?<div class="sentence">${z}</div>`, owIn, [v[3], inv ? t : v[3].split(' ').slice(-2).join(' '), pv, v[3].split(' ').slice(-1)[0]], { explain: `Vraag: wie of wat ${pv}? Dat is het onderwerp.` });
  };
  const woordsoortQ = () => {
    const z = pick(WZ), idx = z.map((w, i) => WS[w[1]] ? i : -1).filter(i => i >= 0), i = pick(idx);
    const s = z.map((w, j) => j === i ? `<u>${w[0]}</u>` : w[0]).join(' ') + '.';
    return MC(`Wat voor woord is het onderstreepte woord?<div class="sentence">${s}</div>`, WS[z[i][1]], Object.values(WS), { explain: 'Zelfstandig naamwoord: je kunt er de of het voor zetten. Werkwoord: iets wat je doet. Bijvoeglijk naamwoord: zegt iets over een zelfstandig naamwoord.' });
  };

  /* ================= SPELLING ================= */
  add(C.ei, ['ei','eind','einde','fontein','kleintje','pleister','reiger','zeil','weiland','eiwit','beide','leiding','geit','feit','bereiken','peinzen','verleiden','seizoen','kei','keizer','geheim','arbeid','waarheid','gezondheid','eigenaar','heilig','reinigen','dweilen','weigeren','eikel','meisje','sein','pleisteren','eisen']);
  add(C.ij, ['prijzen','tijger','krijt','vijf','vijver','gordijn','azijn','konijn','schijf','glijbaan','kijker','rijden','blijven','vrijdag','pijn','lijst','wijzer','stijl','ijzel','ijsbeer','bijzonder','wijsvinger','lijf','kwijt','schrijver','tijdschrift','vijand','bijna','fijnste','prijs','gijzelaar']);
  add(C.au, ['augurk','automaat','auteur','autobus','kauwen','klauwen','lauwwarm','rauwkost','nauwkeurig','flauwekul','applaus','restaurant','cadeau','dinosaurus','pauwenveer','saucijs','kabeljauw','miauw']);
  add(C.ou, ['bout','jouw','kou','oudste','kabouter','schouwburg','gouden','trouw','schoudertas','vrouwen','bouwvakker','vertrouwen','nou','zouteloos','oudtante','gebouw','hou','kousen','bouwplaats']);
  add(C.chg_ch, ['bocht','gracht','kracht','plicht','zicht','dicht','gedicht','vocht','zocht','dacht','bracht','lichter','zachter','vrucht','gerecht','knecht','vecht','slecht','specht','tochtje','nichtje','lachje']);
  add(C.chg_g, ['krijg','leg','lig','vraag','draag','buig','kraag','maag','zaag','kreeg','vroeg','genoeg','oorlog','vlag','berg','deeg','ruig','zuig']);
  add(C.klank, [['bonen','boonen'],['vazen','vaazen'],['wegen','weegen'],['lezen','leezen'],['geven','geeven'],['tenen','teenen'],['zomer','zoomer'],['jaren','jaaren'],['huren','huuren'],['vuren','vuuren'],['ogen','oogen'],['rollen','rolen'],['mussen','musen'],['bussen','busen'],['wekker','weker'],['kikker','kiker'],['lepel','leppel'],['tafel','taffel'],['jassen','jasen'],['pennen','penen'],['kippen','kipen'],['spelen','speelen'],['wonen','woonen'],['zagen','zaagen'],['stoppen','stopen']]);
  add(C.moeilijk, [
    ['vrachtwagen',['vragtwagen','vrachtwaagen']],['eventjes',['evetjes','eefjes']],['onmiddellijk',['onmidelijk','onmiddelijk']],['tegenwoordig',['tegewoordig','tegenwoordug']],
    ['plotseling',['plotsling','plotselings']],['meteen',['meeteen','metteen']],['misschien',['misschein','mischien']],['helemaal',['heelemaal','hellemaal']],
    ['iedereen',['iederen','iedereeen']],['familie',['famielie','familje']],['camping',['kemping','camphing']],['bureau',['buraau','bureo']],
    ['tomaat',['tommaat','tomaad']],['paraplu',['parapluu','paraplue']],['ballon',['balon','ballonn']],['douche',['doesje','douse']],
    ['garage',['garaasje','garasje']],['portemonnee',['portemonee','portomonnee']],['computer',['compjoeter','komputer']],['thee',['tee','teh']],
    ['agenda',['ajenda','agende']],['etalage',['etalaasje','ettalage']],['scheidsrechter',['scheidsregter','sgeidsrechter']],['jongleren',['jongleeren','jonglere']],
    ['gymnastiek',['gimnastiek','gymnastik']],['bibliothecaris',['bibliotecaris','bibliotheekaris']],['ambulance',['ambulanse','embulance']],['menu',['menuu','menue']],
    ['centimeter',['sentimeter','centimetre']],['kilometer',['kielometer','kilomether']],['temperatuur',['temparatuur','temperatuure']],['ingenieur',['injenieur','ingenieuer']]
  ]);
  const DIC = {
    3: ['raam','been','buik','teen','vos','dak','zak','hek','kam','lamp','koek','soep','deur','hoed','tas','sok','muis','kus','zeep','ring','boek','kaas','jas','pet'],
    4: ['schoen','plein','zout','hout','paus','kraai','bloem','fluit','vlag','straat','schaar','spring','kleur','sneeuw','nacht','licht','blauw','hoofd','graaf','bijl','zwaan','vriend'],
    5: ['dinsdag','vrachtauto','kabouter','pinguïn','regenboog','brandweer','winkelkar','tandarts','sleutelbos','ijsbeer','kampvuur','zandkasteel','speeltuin','vuurtoren','pannenkoeken'],
    6: ['bureau','gezondheid','eigenaar','duizend','avontuur','tentoonstelling','verschrikkelijk','vrijwilliger','handschoen','afspraak','misschien','helemaal','iedereen'],
    7: ['agenda','gymnastiek','paraplu','portemonnee','garage','computer','scheidsrechter','ambulance','etalage','centimeter','kilometer','familie','vrachtwagen'],
    8: ['bibliothecaris','ingenieur','enthousiasme','onvoorstelbaar','verantwoordelijk','gedisciplineerd','hypotheek','psycholoog','ritme','efficiënt','abonnement','accommodatie','parallel']
  };
  Object.keys(DIC).forEach(g => add(C.dictee[g], DIC[g]));
  /* hoofdletters: zinnen bouwen met namen, plaatsen, landen, talen, dagen en maanden */
  const NAMEN = ['Sara', 'Daan', 'Emma', 'Noah', 'Lotte', 'Sem', 'Julia', 'Liam', 'Mila', 'Finn', 'Yara', 'Lucas', 'Fatima', 'Jesse', 'Noor', 'Bram'];
  const STEDEN = ['Utrecht', 'Groningen', 'Zwolle', 'Haarlem', 'Leiden', 'Breda', 'Tilburg', 'Arnhem', 'Den Haag', 'Delft', 'Alkmaar', 'Deventer', 'Assen', 'Middelburg'];
  const LANDEN = [['Spanje', 'Spaans'], ['Frankrijk', 'Frans'], ['Duitsland', 'Duits'], ['Italië', 'Italiaans'], ['Engeland', 'Engels'], ['Turkije', 'Turks'], ['Polen', 'Pools'], ['Griekenland', 'Grieks']];
  const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
  const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const lc = s => s.charAt(0).toLowerCase() + s.slice(1), uc = s => s.charAt(0).toUpperCase() + s.slice(1);
  const hoofdQ = () => {
    const n = pick(NAMEN), st = pick(STEDEN), [land, taal] = pick(LANDEN), d = pick(DAGEN), mnd = pick(MAANDEN), dn = rnd(1, 28);
    const T = [
      () => [`${n} gaat op ${d} naar ${st}.`, [`${lc(n)} gaat op ${d} naar ${st}.`, `${n} gaat op ${uc(d)} naar ${st}.`, `${n} gaat op ${d} naar ${lc(st)}.`]],
      () => [`In ${mnd} gaan we naar ${land}.`, [`In ${uc(mnd)} gaan we naar ${land}.`, `in ${mnd} gaan we naar ${land}.`, `In ${mnd} gaan we naar ${lc(land)}.`]],
      () => [`${n} spreekt ${taal} en Nederlands.`, [`${n} spreekt ${lc(taal)} en Nederlands.`, `${n} spreekt ${taal} en nederlands.`, `${lc(n)} spreekt ${taal} en Nederlands.`]],
      () => [`Op ${d} ${dn} ${mnd} is ${n} jarig.`, [`Op ${uc(d)} ${dn} ${mnd} is ${n} jarig.`, `Op ${d} ${dn} ${uc(mnd)} is ${n} jarig.`, `op ${d} ${dn} ${mnd} is ${n} jarig.`]],
      () => [`Mijn oom woont in ${st} en werkt in ${land}.`, [`mijn oom woont in ${st} en werkt in ${land}.`, `Mijn oom woont in ${lc(st)} en werkt in ${land}.`, `Mijn Oom woont in ${st} en werkt in ${land}.`]],
      () => [`Heb jij ${n} gezien in ${st}?`, [`heb jij ${n} gezien in ${st}?`, `Heb jij ${lc(n)} gezien in ${st}?`, `Heb Jij ${n} gezien in ${st}?`]]
    ];
    const [good, bad] = pick(T)();
    const b = bad.filter(x => x !== good);
    return MC('Welke zin is goed geschreven?', good, b, { n: 3, explain: 'Een hoofdletter aan het begin van een zin en bij namen van mensen, plaatsen, landen en talen. Dagen en maanden krijgen géén hoofdletter.' });
  };
  /* d/t: zinnen bouwen met veel werkwoorden, tegenwoordige en verleden tijd */
  const WW = [ // infinitief, stam, verleden tijd (enkelvoud), stukje zin
    ['worden', 'word', 'werd', 'heel boos'], ['vinden', 'vind', 'vond', 'de verloren sleutel'], ['houden', 'houd', 'hield', 'van spinazie'], ['rijden', 'rijd', 'reed', 'op een pony'],
    ['antwoorden', 'antwoord', 'antwoordde', 'heel snel'], ['branden', 'brand', 'brandde', 'een kaarsje'], ['melden', 'meld', 'meldde', 'het bij de juf'], ['landen', 'land', 'landde', 'op Schiphol'],
    ['bieden', 'bied', 'bood', 'hulp aan'], ['wachten', 'wacht', 'wachtte', 'op de bus'], ['zetten', 'zet', 'zette', 'de beker op tafel'], ['praten', 'praat', 'praatte', 'met de buurvrouw'],
    ['fietsen', 'fiets', 'fietste', 'naar het strand'], ['werken', 'werk', 'werkte', 'in de tuin'], ['dansen', 'dans', 'danste', 'op het feest'], ['lachen', 'lach', 'lachte', 'om de grap'],
    ['bouwen', 'bouw', 'bouwde', 'een hut'], ['spelen', 'speel', 'speelde', 'met de hond'], ['leren', 'leer', 'leerde', 'voor de toets'], ['horen', 'hoor', 'hoorde', 'een vreemd geluid'],
    ['zorgen', 'zorg', 'zorgde', 'voor de konijnen'], ['verhuizen', 'verhuis', 'verhuisde', 'naar een ander dorp'], ['beloven', 'beloof', 'beloofde', 'het aan oma'], ['durven', 'durf', 'durfde', 'het niet'],
    ['raden', 'raad', 'raadde', 'het goede antwoord'], ['laden', 'laad', 'laadde', 'de telefoon op'], ['baden', 'baad', 'baadde', 'in het zonlicht'], ['redden', 'red', 'redde', 'een vogeltje'],
    ['wedden', 'wed', 'wedde', 'om een snoepje'], ['schudden', 'schud', 'schudde', 'de fles'], ['laten', 'laat', 'liet', 'de hond uit'], ['bijten', 'bijt', 'beet', 'in een appel'],
    ['zitten', 'zit', 'zat', 'op de bank'], ['eten', 'eet', 'at', 'een boterham'], ['vergeten', 'vergeet', 'vergat', 'de gymtas'], ['bidden', 'bid', 'bad', 'voor het eten'],
    ['snijden', 'snijd', 'sneed', 'het brood'], ['glijden', 'glijd', 'gleed', 'van de glijbaan'], ['lijden', 'lijd', 'leed', 'aan hooikoorts'], ['luiden', 'luid', 'luidde', 'de bel']
  ];
  const vt2 = vt => vt.endsWith('de') || vt.endsWith('te') ? vt + 'n' : vt + 'en';
  const dtQ = () => {
    const [inf, stam, vt, rest] = pick(WW), weak = /(de|te)$/.test(vt), r0 = rnd(0, 6), r = r0 === 6 && !weak ? 5 : r0, hij = pick(['Hij', 'Zij', 'Mijn broer', 'Onze juf', 'Opa', 'De buurman', 'Mijn zus']);
    const stT = stam.endsWith('t') ? stam : stam + 't';
    const variants = a => uniq(stam.endsWith('d') ? [stam, stam + 't', stam.slice(0, -1) + 't'] : stam.endsWith('t') ? [stam, stam + 't', stam.slice(0, -1) + 'd'] : [stam, stam + 't', stam + 'd', stam + 'dt']).filter(x => x !== a);
    let z, a, w, tip;
    if (r === 0) { z = `Ik ___ ${rest}. (${inf})`; a = stam; tip = `Ik = alleen de stam: ${stam}.`; }
    else if (r === 1) { z = `${hij} ___ ${rest}. (${inf})`; a = stT; tip = `${hij} = stam + t: ${stam} + t${stam.endsWith('t') ? ', maar de stam eindigt al op een t' : ''}.`; }
    else if (r === 2) { z = `Jij ___ ${rest}. (${inf})`; a = stT; tip = `Jij vóór het werkwoord = stam + t.`; }
    else if (r === 3) { z = `___ jij ${rest}? (${inf})`; a = uc(stam); tip = `Staat jij achter het werkwoord? Dan géén t: ${stam}.`; w = variants(stam).map(uc); }
    else if (r === 4) { z = `Wij ___ ${rest}. (${inf})`; a = inf; tip = `Wij, jullie en zij (meer mensen) = het hele werkwoord: ${inf}.`; w = [stam, stT, inf.replace(/en$/, 'e')]; }
    else if (r === 5) { z = `Gisteren ___ ${hij === 'Opa' ? hij : lc(hij)} ${rest}. (${inf})`; a = vt; tip = vt.endsWith('de') || vt.endsWith('te') ? `Verleden tijd: stam + te of de. Zit de laatste letter van de stam in 't kofschip? Dan te, anders de: ${vt}.` : `${inf} is een sterk werkwoord: de verleden tijd is ${vt}.`;
      w = vt.endsWith('te') ? [vt.replace(/te$/, 'de'), stam + 't', vt.slice(0, -1)] : vt.endsWith('de') ? [vt.replace(/de$/, 'te'), stam + 't', vt.slice(0, -1)] : [vt + 't', vt.endsWith('d') ? vt.slice(0, -1) + 't' : vt + 'd', stT]; }
    else { z = `Vorige week ___ wij ${rest}. (${inf})`; a = vt2(vt); tip = `Wij in de verleden tijd: ${a}.`; w = vt.endsWith('te') ? [vt2(vt.replace(/te$/, 'de')), vt, inf] : [vt2(vt.replace(/de$/, 'te')), vt, inf]; }
    w = (w || variants(a)).filter(x => x !== a);
    return MC(`Vul het juiste werkwoord in:<div class="sentence">${z.replace('___', '<b class="hole">…</b>')}</div>`, a, w, { n: 3, explain: tip });
  };

  /* ================= ENGELS ================= */
  const EN = {
    kleuren: [['gold','goud'],['silver','zilver'],['dark blue','donkerblauw'],['light green','lichtgroen'],['beige','beige'],['turquoise','turkoois']],
    getallen: [['thirteen','dertien'],['fourteen','veertien'],['fifteen','vijftien'],['sixteen','zestien'],['seventeen','zeventien'],['eighteen','achttien'],['nineteen','negentien'],
      ['twenty','twintig'],['thirty','dertig'],['forty','veertig'],['fifty','vijftig'],['sixty','zestig'],['seventy','zeventig'],['eighty','tachtig'],['ninety','negentig'],['a hundred','honderd'],['a thousand','duizend'],
      ['first','eerste'],['second','tweede'],['third','derde']],
    dieren: [['elephant','olifant'],['lion','leeuw'],['tiger','tijger'],['monkey','aap'],['bear','beer'],['wolf','wolf'],['fox','vos'],['duck','eend'],['goose','gans'],['frog','kikker'],
      ['snake','slang'],['turtle','schildpad'],['butterfly','vlinder'],['bee','bij'],['spider','spin'],['ant','mier'],['owl','uil'],['whale','walvis'],['shark','haai'],['dolphin','dolfijn'],
      ['giraffe','giraf'],['zebra','zebra'],['squirrel','eekhoorn'],['hedgehog','egel'],['deer','hert'],['goat','geit'],['donkey','ezel'],['parrot','papegaai'],['penguin','pinguïn'],['crab','krab']],
    eten: [['rice'],['pasta','pasta'],['butter','boter'],['sugar','suiker'],['salt','zout'],['pepper','peper'],['orange','sinaasappel'],['strawberry','aardbei'],['grapes','druiven'],['pear','peer'],
      ['cherry','kers'],['lemon','citroen'],['tomato','tomaat'],['onion','ui'],['cucumber','komkommer'],['lettuce','sla'],['chicken','kip'],['fish','vis'],['sandwich','boterham'],['pancake','pannenkoek'],
      ['ice cream','ijs'],['juice','sap'],['water','water'],['tea','thee'],['coffee','koffie'],['chocolate','chocolade'],['biscuit','koekje'],['breakfast','ontbijt'],['lunch','lunch'],['dinner','avondeten']],
    familie: [['parents','ouders'],['grandparents','grootouders'],['cousin','neef of nicht'],['nephew','neef'],['niece','nicht'],['baby','baby'],['twins','tweeling'],['husband','man (echtgenoot)'],['wife','vrouw (echtgenote)'],['family','familie'],['child','kind'],['children','kinderen']],
    lichaam: [['hand','hand'],['finger','vinger'],['toe','teen'],['arm','arm'],['back','rug'],['belly','buik'],['neck','nek'],['face','gezicht'],['lip','lip'],['tongue','tong'],['elbow','elleboog'],['heart','hart'],['skin','huid'],['thumb','duim'],['chin','kin'],['cheek','wang']],
    school: [['pen','pen'],['paper','papier'],['scissors','schaar'],['glue','lijm'],['notebook','schrift'],['desk','tafel (lessenaar)'],['board','bord'],['map','kaart'],['playground','schoolplein'],['break','pauze'],
      ['test','toets'],['answer','antwoord'],['question','vraag'],['student','leerling'],['class','klas'],['computer','computer'],['dictionary','woordenboek'],['sharpener','puntenslijper'],['calculator','rekenmachine'],['pencil case','etui']],
    kleding: [['jacket','jasje'],['sweater','trui'],['jeans','spijkerbroek'],['T-shirt','T-shirt'],['shorts','korte broek'],['boots','laarzen'],['cap','pet'],['belt','riem'],['pyjamas','pyjama'],['swimsuit','badpak'],
      ['sandals','sandalen'],['raincoat','regenjas'],['tie','stropdas'],['glasses','bril'],['watch','horloge'],['umbrella','paraplu']],
    werkwoorden: [['to jump','springen'],['to climb','klimmen'],['to cook','koken'],['to listen','luisteren'],['to talk','praten'],['to play','spelen'],['to work','werken'],
      ['to buy','kopen'],['to sell','verkopen'],['to open','openen'],['to close','sluiten'],['to laugh','lachen'],['to cry','huilen'],['to help','helpen'],['to learn','leren'],['to think','denken'],
      ['to fly','vliegen'],['to drive','rijden (auto)'],['to wash','wassen'],['to build','bouwen'],['to draw','tekenen'],['to dance','dansen'],['to find','vinden'],['to give','geven'],['to take','nemen']],
    dagen: [['spring','lente'],['summer','zomer'],['autumn','herfst'],['winter','winter'],['today','vandaag'],['tomorrow','morgen'],['yesterday','gisteren'],['week','week'],['month','maand'],['year','jaar'],
      ['morning','ochtend'],['afternoon','middag'],['evening','avond'],['night','nacht'],['weekend','weekend'],['birthday','verjaardag'],['Christmas','Kerstmis'],['holiday','vakantie']],
    zinnetjes: [['Good night','Welterusten'],['Excuse me','Pardon'],['I am sorry','Het spijt me'],['My name is ...','Ik heet ...'],['How old are you?','Hoe oud ben je?'],['I am ten years old','Ik ben tien jaar'],
      ['Where do you live?','Waar woon je?'],['Can I help you?','Kan ik je helpen?'],['I don\'t know','Ik weet het niet'],['Have a nice day','Een fijne dag'],['Happy birthday','Gefeliciteerd met je verjaardag'],
      ['What is your name?','Hoe heet je?'],['I like it','Ik vind het leuk'],['Let\'s go!','Laten we gaan!'],['Well done!','Goed gedaan!'],['Watch out!','Pas op!'],['I am tired','Ik ben moe'],['I am thirsty','Ik heb dorst'],
      ['Where is the toilet?','Waar is de wc?'],['How much is it?','Hoeveel kost het?'],['Nice to meet you','Leuk je te ontmoeten'],['Can you repeat that?','Kun je dat herhalen?']]
  };
  Object.keys(EN).forEach(k => { const L = C.en[k]; if (!L) return; const en = new Set(L.map(x => x[0].toLowerCase())), nl = new Set(L.map(x => x[1].toLowerCase())); EN[k].forEach(x => { if (!en.has(x[0].toLowerCase()) && !nl.has(x[1].toLowerCase())) { en.add(x[0].toLowerCase()); nl.add(x[1].toLowerCase()); L.push(x); } }); });
  add(C.enGram, [
    ['We ___ in a big house.','live',['lives','living']],['My dog ___ very fast.','runs',['run','running']],['I ___ like spiders.','don\'t',['doesn\'t','not']],
    ['She ___ like broccoli.','doesn\'t',['don\'t','isn\'t']],['___ you like pizza?','Do',['Does','Are']],['___ he play tennis?','Does',['Do','Is']],
    ['Yesterday I ___ to the zoo.','went',['go','goed']],['Last week we ___ a film.','saw',['see','seed']],['He ___ his homework yesterday.','did',['does','done']],
    ['There ___ two cats in the garden.','are',['is','am']],['There ___ a bird on the roof.','is',['are','be']],['This is ___ apple.','an',['a','the a']],
    ['That is ___ banana.','a',['an','two']],['I have two ___.','children',['childs','child']],['Three ___ are in the field.','sheep',['sheeps','sheepes']],
    ['My feet are cold, so I put on my ___.','socks',['sock','sockes']],['The book is ___ the table.','on',['in','at']],['I was born ___ 2015.','in',['on','at']],
    ['We meet ___ Monday.','on',['in','at']],['School starts ___ eight o\'clock.','at',['on','in']],['She is ___ than her brother.','taller',['more tall','tallest']],
    ['This is the ___ day of my life!','best',['good','better']],['I can ___ very well.','swim',['swims','swimming']],['They ___ playing outside now.','are',['is','be']],
    ['Look! It ___ raining.','is',['are','am']],['Whose bag is this? It is ___.','mine',['my','me']],['This is ___ bike.','my',['mine','me']],
    ['___ is your birthday? In May.','When',['Who','What']],['___ is that man? He is my uncle.','Who',['What','Where']],['___ do you live? In Utrecht.','Where',['When','Who']]
  ]);

  /* ================= WERELD ================= */
  add(C.europa, [['Portugal','Lissabon'],['Oostenrijk','Wenen'],['Zwitserland','Bern'],['Polen','Warschau'],['Tsjechië','Praag'],['Hongarije','Boedapest'],
    ['Griekenland','Athene'],['Zweden','Stockholm'],['Noorwegen','Oslo'],['Denemarken','Kopenhagen'],['Finland','Helsinki'],['Ierland','Dublin'],
    ['Verenigd Koninkrijk','Londen'],['Luxemburg','Luxemburg'],['IJsland','Reykjavik'],['Roemenië','Boekarest'],['Bulgarije','Sofia'],['Kroatië','Zagreb'],
    ['Slowakije','Bratislava'],['Slovenië','Ljubljana'],['Estland','Tallinn'],['Letland','Riga'],['Litouwen','Vilnius'],['Oekraïne','Kyiv'],['Servië','Belgrado'],['Nederland','Amsterdam']]);
  add(C.werelddelen, [['Kenia','Afrika'],['Marokko','Afrika'],['Nigeria','Afrika'],['Zuid-Afrika','Afrika'],['Ghana','Afrika'],['Ethiopië','Afrika'],
    ['Japan','Azië'],['India','Azië'],['Indonesië','Azië'],['Thailand','Azië'],['Vietnam','Azië'],['Pakistan','Azië'],['Saoedi-Arabië','Azië'],
    ['Canada','Noord-Amerika'],['Mexico','Noord-Amerika'],['Verenigde Staten','Noord-Amerika'],['Cuba','Noord-Amerika'],
    ['Argentinië','Zuid-Amerika'],['Chili','Zuid-Amerika'],['Peru','Zuid-Amerika'],['Colombia','Zuid-Amerika'],['Suriname','Zuid-Amerika'],['Venezuela','Zuid-Amerika'],
    ['Nieuw-Zeeland','Oceanië'],['Fiji','Oceanië'],['Papoea-Nieuw-Guinea','Oceanië'],
    ['Noorwegen','Europa'],['Polen','Europa'],['Portugal','Europa'],['Ierland','Europa'],['Griekenland','Europa'],['Zweden','Europa']]);
  add(C.rivieren, [['Rotterdam','Nieuwe Maas'],['Kampen','IJssel'],['Doesburg','IJssel'],['Venlo','Maas'],['Roermond','Maas'],['Zaltbommel','Waal'],
    ['Tiel','Waal'],['Wageningen','Rijn'],['Rhenen','Rijn'],['Amsterdam','Amstel'],['Vlissingen','Schelde']]);
  add(C.tijdvakFeiten, [
    ['Mensen trekken rond en jagen op dieren',0],['De eerste boeren gaan op één plek wonen',0],['Mensen maken werktuigen van vuursteen',0],
    ['De Romeinen bouwen wegen en badhuizen',1],['Grieken bedenken de Olympische Spelen',1],['Romeinse soldaten bewaken de grens bij de Rijn',1],
    ['Willibrord brengt het christendom naar ons land',2],['De Vikingen vallen dorpen aan',2],['Boeren werken voor een heer op een domein',2],
    ['Gilden bepalen wie een ambacht mag uitoefenen',3],['De Hanzesteden handelen met elkaar',3],['Er worden grote kathedralen gebouwd',3],
    ['Columbus zeilt naar Amerika',4],['De boekdrukkunst maakt boeken goedkoper',4],['De beeldenstorm vernielt beelden in kerken',4],['Willem van Oranje leidt de opstand tegen Spanje',4],
    ['De VOC vaart naar Azië voor specerijen',5],['Rembrandt schildert De Nachtwacht',5],['Michiel de Ruyter is een beroemde admiraal',5],['Er komt een Republiek met stadhouders',5],
    ['Mensen vinden dat iedereen gelijke rechten moet hebben',6],['De Franse Revolutie begint',6],['Napoleon wordt keizer van Frankrijk',6],
    ['De eerste trein rijdt van Amsterdam naar Haarlem',7],['De stoommachine verandert het werk in fabrieken',7],['De slavernij wordt afgeschaft',7],['Kinderarbeid wordt verboden',7],
    ['De Tweede Wereldoorlog begint',8],['Anne Frank schrijft haar dagboek',8],['Vrouwen krijgen stemrecht',8],['De Eerste Wereldoorlog vindt plaats',8],
    ['De Berlijnse Muur valt',9],['Iedereen krijgt een mobiele telefoon',9],['De euro wordt ons geld',9],['Mensen gebruiken internet',9],['De Deltawerken worden gebouwd na de watersnoodramp',9]
  ]);
  const F = C.feiten;
  add(F.geschiedenis, [
    ['Wie was de eerste koning van Nederland?','Willem I',['Willem van Oranje','Willem-Alexander','Lodewijk Napoleon'],[6,8]],
    ['Wie wordt de Vader des Vaderlands genoemd?','Willem van Oranje',['Napoleon','Karel de Grote','Michiel de Ruyter'],[5,8]],
    ['In welk jaar eindigde de Tweede Wereldoorlog in Nederland?','1945',['1918','1940','1950'],[5,8]],
    ['Wat was de VOC?','Een handelsbedrijf dat naar Azië voer',['Een voetbalclub','Een kasteel','Een soort munt'],[6,8]],
    ['Wat bouwden mensen in Drenthe van grote stenen?','Hunebedden',['Piramides','Kastelen','Molens'],[5,8]],
    ['Welk volk bouwde de Limes, een grens langs de Rijn?','De Romeinen',['De Vikingen','De Grieken','De Fransen'],[5,8]],
    ['Wat gebeurde er in 1953 in Zeeland?','De watersnoodramp',['Een aardbeving','Een vulkaanuitbarsting','Een grote brand'],[6,8]],
    ['Wie is nu de koning van Nederland?','Willem-Alexander',['Willem I','Beatrix','Juliana'],[5,8]],
    ['Wat vieren we op 5 mei?','Bevrijdingsdag',['Koningsdag','Sinterklaas','Dodenherdenking'],[5,8]],
    ['Wat doen we op 4 mei om 20.00 uur?','Twee minuten stil zijn',['Vuurwerk afsteken','Zingen','Feestvieren'],[5,8]],
    ['Waarmee schreven monniken vroeger boeken over?','Met de hand',['Met een printer','Met een typemachine','Met een drukpers'],[5,8]],
    ['Welke uitvinding van rond 1450 maakte boeken goedkoper?','De boekdrukkunst',['De stoommachine','De computer','De telefoon'],[6,8]],
    ['Wie schilderde De Zonnebloemen?','Vincent van Gogh',['Rembrandt','Mondriaan','Vermeer'],[5,8]],
    ['Wat was een gilde?','Een vereniging van mensen met hetzelfde beroep',['Een soort ridder','Een schip','Een kerk'],[7,8]],
    ['Welke admiraal is een zeeheld uit de Gouden Eeuw?','Michiel de Ruyter',['Willem Barentsz','Napoleon','Karel de Grote'],[6,8]]
  ]);
  add(F.natuur, [
    ['Wat hebben planten nodig om te groeien?','Licht, water en lucht',['Alleen zand','Alleen suiker','Niets'],[4,8]],
    ['Bij welke temperatuur bevriest water?','0 graden',['10 graden','100 graden','-50 graden'],[4,8]],
    ['Bij welke temperatuur kookt water?','100 graden',['50 graden','0 graden','200 graden'],[5,8]],
    ['Welke planeet staat het dichtst bij de zon?','Mercurius',['Mars','Aarde','Jupiter'],[6,8]],
    ['Wat is de grootste planeet van ons zonnestelsel?','Jupiter',['Aarde','Mars','Venus'],[6,8]],
    ['Hoe noem je een dier dat alleen planten eet?','Planteneter',['Vleeseter','Alleseter','Insecteneter'],[4,8]],
    ['Wat maakt een rups van zichzelf voordat hij een vlinder wordt?','Een cocon of pop',['Een nest','Een web','Een ei'],[4,8]],
    ['Welk gas ademen wij in om te leven?','Zuurstof',['Koolstofdioxide','Helium','Stikstof'],[6,8]],
    ['Wat doet een magneet?','Hij trekt ijzer aan',['Hij maakt licht','Hij maakt water warm','Hij trekt hout aan'],[4,8]],
    ['Waar komt regen vandaan?','Uit wolken',['Uit de zon','Uit de maan','Uit de wind'],[4,6]],
    ['Hoeveel poten heeft een insect?','6',['4','8','10'],[4,8]],
    ['Hoeveel poten heeft een spin?','8',['6','4','10'],[4,8]],
    ['Welk orgaan pompt je bloed rond?','Het hart',['De longen','De maag','De hersenen'],[5,8]],
    ['Waarmee adem je?','Met je longen',['Met je maag','Met je hart','Met je lever'],[4,8]],
    ['Wat is een energiebron die nooit opraakt?','Zonne-energie',['Aardgas','Steenkool','Olie'],[6,8]],
    ['Waarom draait een windmolen?','Door de wind',['Door de zon','Door water','Door een motor'],[4,6]],
    ['Wat gebeurt er met ijs als het warm wordt?','Het smelt',['Het wordt groter','Het wordt harder','Er gebeurt niets'],[4,6]],
    ['Welke boom houdt in de winter zijn naalden?','Den',['Eik','Beuk','Berk'],[5,8]]
  ]);
  add(F.dieren, [
    ['Hoe heet een jong van een schaap?','lam',['kalf','veulen','big'],[3,6]],['Hoe heet een jong van een varken?','big',['lam','kalf','kuiken'],[3,6]],
    ['Hoe heet een jong van een hond?','pup',['kitten','veulen','kalf'],[3,6]],['Hoe heet een jong van een kip?','kuiken',['big','lam','pup'],[3,6]],
    ['Hoe heet een jong van een kat?','kitten',['pup','veulen','lam'],[3,6]],['Hoe heet een jong van een geit?','geitje',['kalf','big','veulen'],[3,6]],
    ['Welk dier geeft melk?','koe',['kip','varken','eend'],[3,5]],['Welk dier legt eieren?','kip',['koe','paard','hond'],[3,5]],
    ['Waar woont een vos?','in een hol',['in een nest','in een stal','in een hok'],[3,6]],['Waar woont een vogel?','in een nest',['in een hol','in een stal','in een kooi'],[3,5]],
    ['Welk dier houdt een winterslaap?','egel',['koe','paard','kip'],[3,6]],['Welk dier heeft een slurf?','olifant',['giraf','neushoorn','nijlpaard'],[3,5]],
    ['Welk dier heeft de langste nek?','giraf',['olifant','paard','zebra'],[3,5]],['Welk dier heeft strepen?','zebra',['olifant','leeuw','beer'],[3,5]],
    ['Wat eet een konijn graag?','wortels',['vlees','vis','brood met kaas'],[3,5]],['Welk dier kan heel goed in het donker zien?','uil',['kip','koe','eend'],[3,6]],
    ['Wat zit er op de rug van een slak?','een huisje',['vleugels','stekels','veren'],[3,5]],['Welk dier heeft stekels?','egel',['konijn','muis','kat'],[3,5]]
  ]);
  add(F.verkeer, [
    ['Wat betekent een rood verkeerslicht?','Stoppen',['Doorrijden','Harder gaan','Toeteren'],[4,8]],
    ['Wat betekent een oranje verkeerslicht?','Stoppen als dat nog veilig kan',['Snel doorrijden','Toeteren','Omkeren'],[4,8]],
    ['Waar steek je de weg het veiligst over?','Bij een zebrapad',['Tussen geparkeerde auto\'s','In een bocht','Achter een bus'],[4,8]],
    ['Wat moet je doen voordat je oversteekt?','Links, rechts en weer links kijken',['Je ogen dichtdoen','Rennen','Alleen naar rechts kijken'],[4,6]],
    ['Welke kleur heeft het achterlicht van een fiets?','rood',['wit','geel','blauw'],[4,8]],
    ['Welke kleur heeft het voorlicht van een fiets?','wit',['rood','groen','oranje'],[4,8]],
    ['Wat draag je om goed gezien te worden in het donker?','Iets met reflectie of een hesje',['Een zwarte jas','Een zonnebril','Niets bijzonders'],[4,8]],
    ['Wat betekent een rond bord met een rode rand?','Een verbod',['Een tip','Een parkeerplaats','Een speeltuin'],[5,8]],
    ['Wat betekent een blauw rond bord met een fiets?','Fietspad',['Verboden te fietsen','Fietsenwinkel','Fietsen parkeren'],[5,8]],
    ['Wie gaat voor op een kruispunt zonder borden?','Verkeer van rechts',['Verkeer van links','De snelste','Wie het eerst toetert'],[6,8]],
    ['Mag je met je telefoon in je hand fietsen?','Nee',['Ja','Alleen overdag','Alleen op het fietspad'],[5,8]],
    ['Wat is een voetgangersgebied?','Een plek waar je alleen mag lopen',['Een snelweg','Een fietspad','Een parkeerplaats'],[5,8]]
  ]);
  add(F.jaar, [
    ['Hoeveel dagen heeft een jaar (geen schrikkeljaar)?','365',['300','360','400'],[4,6]],
    ['Welke maand komt na april?','mei',['maart','juni','juli'],[3,5]],['Welke maand komt voor december?','november',['oktober','januari','september'],[3,5]],
    ['Welke dag komt na woensdag?','donderdag',['dinsdag','vrijdag','maandag'],[3,4]],['Welke dag komt voor zondag?','zaterdag',['maandag','vrijdag','donderdag'],[3,4]],
    ['In welk seizoen vallen de bladeren van de bomen?','herfst',['lente','zomer','winter'],[3,5]],['In welk seizoen is het meestal het warmst?','zomer',['winter','herfst','lente'],[3,4]],
    ['Wanneer is Koningsdag?','27 april',['5 mei','5 december','1 januari'],[4,6]],['Op welke datum is het Nieuwjaarsdag?','1 januari',['31 december','1 maart','25 december'],[3,6]],
    ['Hoeveel dagen heeft februari meestal?','28',['30','31','27'],[4,6]],['Welke maand heeft 31 dagen?','juli',['april','juni','september'],[5,6]],
    ['Hoeveel uren heeft een dag?','24',['12','20','60'],[3,6]],['Hoeveel minuten heeft een uur?','60',['100','30','24'],[3,6]],
    ['Wat is de eerste dag van het weekend?','zaterdag',['vrijdag','zondag','maandag'],[3,4]],['Wanneer begint de lente?','in maart',['in juni','in september','in december'],[4,6]]
  ]);
  if (F.wereld) add(F.wereld, [
    ['Wat is het grootste land ter wereld?','Rusland',['China','Canada','Brazilië'],[6,8]],['Wat is de grootste woestijn van Afrika?','Sahara',['Gobi','Kalahari','Atacama'],[6,8]],
    ['Op welk werelddeel liggen de piramides van Gizeh?','Afrika',['Azië','Europa','Zuid-Amerika'],[5,8]],['Wat is de hoofdstad van de Verenigde Staten?','Washington',['New York','Los Angeles','Chicago'],[6,8]],
    ['Welke zee ligt aan de westkust van Nederland?','Noordzee',['Middellandse Zee','Oostzee','Zwarte Zee'],[5,8]],['Hoe heet het hoogste punt van Nederland?','Vaalserberg',['Mont Blanc','Veluwe','Kilimanjaro'],[5,8]],
    ['Welke rivier stroomt door Parijs?','Seine',['Theems','Donau','Rijn'],[7,8]],['Welke rivier stroomt door Londen?','Theems',['Seine','Donau','Rijn'],[7,8]],
    ['Welk land heeft de vorm van een laars?','Italië',['Spanje','Griekenland','Frankrijk'],[5,8]],
    ['Waar wonen de meeste mensen ter wereld?','In Azië',['In Europa','In Oceanië','In Afrika'],[7,8]],['Welke lijn verdeelt de aarde in een noord- en zuidhelft?','De evenaar',['De nulmeridiaan','De datumgrens','De poolcirkel'],[7,8]]
  ]);
  /* begrijpend lezen: extra teksten */
  add(C.teksten, [
    { g: [3, 4], titel: 'Sam en de sneeuw', tekst: 'Het heeft de hele nacht gesneeuwd. Sam kijkt uit het raam. Alles is wit! Hij trekt zijn laarzen en zijn muts aan. Samen met zijn zus maakt hij een grote sneeuwpop. De sneeuwpop krijgt een wortel als neus.',
      v: [['Wat is er in de nacht gebeurd?', 'Het heeft gesneeuwd', ['Het heeft geregend', 'Het was heel warm', 'Er was onweer']], ['Wat maakt Sam?', 'een sneeuwpop', ['een zandkasteel', 'een tekening', 'een taart']], ['Wat krijgt de sneeuwpop als neus?', 'een wortel', ['een knoop', 'een appel', 'een steen']], ['Met wie speelt Sam?', 'met zijn zus', ['met zijn opa', 'met de juf', 'alleen']]] },
    { g: [4, 5], titel: 'De moestuin', tekst: 'Groep 4 heeft een moestuin achter de school. Elke week gaan de kinderen kijken. Ze geven de plantjes water en halen het onkruid weg. In juni zijn de aardbeien rijp. Iedereen mag er twee proeven. Meester Joris zegt dat ze in september pompoenen kunnen oogsten.',
      v: [['Waar ligt de moestuin?', 'achter de school', ['bij de juf thuis', 'in het park', 'naast de supermarkt']], ['Wanneer zijn de aardbeien rijp?', 'in juni', ['in september', 'in december', 'in maart']], ['Hoeveel aardbeien mag iedereen proeven?', 'twee', ['één', 'vijf', 'tien']], ['Wat oogsten ze in september?', 'pompoenen', ['aardbeien', 'appels', 'tomaten']]] },
    { g: [5, 6], titel: 'De verdwenen fiets', tekst: 'Toen Yara uit de bibliotheek kwam, was haar fiets weg. Ze schrok. Had ze hem wel op slot gezet? Ze liep een rondje om het gebouw. Achter de container stond hij: haar broertje had hem verstopt voor een grap. Yara moest er uiteindelijk zelf ook om lachen.',
      v: [['Waar kwam Yara vandaan?', 'uit de bibliotheek', ['uit school', 'uit het zwembad', 'uit de winkel']], ['Waar stond de fiets?', 'achter de container', ['bij de bakker', 'op het schoolplein', 'in de schuur']], ['Wie had de fiets verstopt?', 'haar broertje', ['een dief', 'haar vriendin', 'de bibliothecaris']], ['Hoe voelde Yara zich aan het eind?', 'Ze moest lachen', ['Ze bleef boos', 'Ze moest huilen', 'Ze was bang']]] },
    { g: [6, 7], titel: 'Bijen in de stad', tekst: 'Steeds meer mensen houden bijen in de stad. Op daken en in parken staan bijenkasten. Bijen zijn belangrijk, omdat ze bloemen bestuiven. Zonder bestuiving groeien er geen appels, peren of kersen. In de stad vinden bijen vaak meer verschillende bloemen dan op het platteland, waar grote velden met maar één soort gewas staan.',
      v: [['Waarom zijn bijen belangrijk?', 'Ze bestuiven bloemen', ['Ze maken lawaai', 'Ze eten bladeren', 'Ze jagen op muggen']], ['Wat groeit er niet zonder bestuiving?', 'appels, peren en kersen', ['gras', 'paddenstoelen', 'mos']], ['Waar staan bijenkasten in de stad?', 'op daken en in parken', ['in winkels', 'op de snelweg', 'in de kelder']], ['Waarom vinden bijen in de stad vaak meer soorten bloemen?', 'Op het platteland staan grote velden met één gewas', ['In de stad is het kouder', 'Op het platteland zijn geen bloemen', 'In de stad regent het minder']]] },
    { g: [7, 8], titel: 'De uitvinding van het internet', tekst: 'Het internet begon in de jaren zestig als een klein netwerk van computers in de Verenigde Staten. Wetenschappers wilden informatie delen, ook als een deel van het netwerk kapotging. In 1989 bedacht Tim Berners-Lee het World Wide Web, waardoor iedereen met een paar klikken pagina\'s kon bekijken. Tegenwoordig gebruiken miljarden mensen het internet elke dag.',
      v: [['Waar begon het internet?', 'in de Verenigde Staten', ['in Nederland', 'in China', 'in Engeland']], ['Waarom wilden wetenschappers een netwerk?', 'om informatie te delen', ['om spelletjes te spelen', 'om geld te verdienen', 'om te bellen']], ['Wie bedacht het World Wide Web?', 'Tim Berners-Lee', ['Bill Gates', 'Steve Jobs', 'Albert Einstein']], ['In welk jaar werd het World Wide Web bedacht?', '1989', ['1969', '2000', '1979']]] },
    { g: [7, 8], titel: 'Plastic soep', tekst: 'In de oceanen drijft enorm veel plastic. Stromingen verzamelen het afval op een paar plekken. Daar ontstaat zogenoemde plastic soep. Vissen en vogels denken soms dat het plastic eten is. Het beste is om minder plastic te gebruiken en afval goed te scheiden, zodat het niet in zee belandt.',
      v: [['Wat verzamelt het plastic op een paar plekken?', 'stromingen', ['vissen', 'schepen', 'de wind']], ['Wat denken vissen en vogels soms?', 'dat plastic eten is', ['dat plastic een nest is', 'dat plastic gevaarlijk is', 'dat plastic speelgoed is']], ['Wat is volgens de tekst het beste om te doen?', 'minder plastic gebruiken en afval scheiden', ['meer vis eten', 'naar zee gaan', 'plastic verbranden']]] }
  ], x => x.titel);

  /* ================= REKENEN: extra vormen bij kleine onderwerpen ================= */
  const tafelQ = (g, l) => {
    const max = g <= 4 ? 5 : 10, a = rnd(1, max), b = rnd(1, 10), r = a * b, v = rnd(0, 3);
    if (v === 0) return MC(`Hoeveel is ${b} keer ${a}?`, r, [r + a, r - a, r + b, r - 1, r + 1].filter(x => x > 0));
    if (v === 1) return MC(`${a} × … = ${r}`, b, [b + 1, b - 1, b + 2, a].filter(x => x > 0 && x !== b));
    if (v === 2) return MC(`Welke som is ${r}?`, `${a} × ${b}`, [[a, b + 1, '×'], [a + 1, b, '×'], [a, b, '+'], [a - 1, b, '×'], [a, b - 1, '×']].filter(([x, y, o]) => x > 0 && y > 0 && (o === '+' ? x + y : x * y) !== r).map(([x, y, o]) => `${x} ${o} ${y}`));
    return MC(`Er zijn ${b} zakjes met elk ${a} snoepjes. Hoeveel snoepjes zijn het samen?`, r, [r + a, r - a, a + b, r + 1].filter(x => x > 0));
  };

  /* ================= nieuwe vormen inhaken ================= */
  const mix = (id, fn, p) => { const t = TOPIC[id]; if (!t) return; const old = t.gen; t.gen = function (g, l) { const q = Math.random() < p ? fn(g, l) : null; return q || old.call(this, g, l); }; };
  mix('woordsoort', woordsoortQ, .7);
  mix('zinsdelen', zinsdeelQ, .7);
  mix('hoofdletters', hoofdQ, .75);
  mix('dt', dtQ, .75);
  mix('tafels', tafelQ, .35);
  /* provincies: ook "in welke provincie ligt deze stad?" */
  const PLAATS = [['Groningen','Delfzijl'],['Groningen','Winschoten'],['Groningen','Veendam'],['Friesland','Sneek'],['Friesland','Heerenveen'],['Friesland','Harlingen'],['Friesland','Drachten'],
    ['Drenthe','Emmen'],['Drenthe','Meppel'],['Drenthe','Hoogeveen'],['Overijssel','Enschede'],['Overijssel','Deventer'],['Overijssel','Hengelo'],['Overijssel','Kampen'],['Overijssel','Almelo'],
    ['Flevoland','Almere'],['Flevoland','Emmeloord'],['Flevoland','Dronten'],['Gelderland','Nijmegen'],['Gelderland','Apeldoorn'],['Gelderland','Ede'],['Gelderland','Zutphen'],['Gelderland','Harderwijk'],
    ['Utrecht','Amersfoort'],['Utrecht','Veenendaal'],['Utrecht','Zeist'],['Noord-Holland','Amsterdam'],['Noord-Holland','Alkmaar'],['Noord-Holland','Den Helder'],['Noord-Holland','Hilversum'],['Noord-Holland','Zaandam'],
    ['Zuid-Holland','Rotterdam'],['Zuid-Holland','Leiden'],['Zuid-Holland','Delft'],['Zuid-Holland','Dordrecht'],['Zuid-Holland','Gouda'],['Zeeland','Vlissingen'],['Zeeland','Goes'],['Zeeland','Terneuzen'],
    ['Noord-Brabant','Eindhoven'],['Noord-Brabant','Tilburg'],['Noord-Brabant','Breda'],['Noord-Brabant','Helmond'],['Limburg','Venlo'],['Limburg','Heerlen'],['Limburg','Roermond'],['Limburg','Sittard'],
    ['Groningen','Stadskanaal'],['Groningen','Appingedam'],['Friesland','Dokkum'],['Friesland','Franeker'],['Friesland','Bolsward'],['Drenthe','Coevorden'],['Drenthe','Roden'],['Drenthe','Beilen'],
    ['Overijssel','Oldenzaal'],['Overijssel','Raalte'],['Overijssel','Steenwijk'],['Overijssel','Hardenberg'],['Flevoland','Lelystad'],['Flevoland','Urk'],['Flevoland','Zeewolde'],
    ['Gelderland','Doetinchem'],['Gelderland','Tiel'],['Gelderland','Wageningen'],['Gelderland','Culemborg'],['Gelderland','Winterswijk'],['Utrecht','Nieuwegein'],['Utrecht','Houten'],['Utrecht','Woerden'],['Utrecht','Soest'],
    ['Noord-Holland','Haarlem'],['Noord-Holland','Hoorn'],['Noord-Holland','Enkhuizen'],['Noord-Holland','Purmerend'],['Noord-Holland','Volendam'],['Zuid-Holland','Den Haag'],['Zuid-Holland','Schiedam'],['Zuid-Holland','Zoetermeer'],['Zuid-Holland','Katwijk'],
    ['Zeeland','Middelburg'],['Zeeland','Zierikzee'],['Zeeland','Hulst'],['Zeeland','Domburg'],['Noord-Brabant','Den Bosch'],['Noord-Brabant','Oss'],['Noord-Brabant','Roosendaal'],['Noord-Brabant','Bergen op Zoom'],['Noord-Brabant','Waalwijk'],
    ['Limburg','Maastricht'],['Limburg','Weert'],['Limburg','Kerkrade'],['Limburg','Valkenburg']];
  const PROV = uniq(PLAATS.map(x => x[0]));
  mix('provincies', () => { const [p, s] = pick(PLAATS); return MC(`In welke provincie ligt <b>${s}</b>?`, p, PROV, {}); }, .5);
  /* Europa: ook "in welk land ligt deze hoofdstad?" en buurlanden */
  const BUREN = [['Nederland',['België','Duitsland']],['België',['Nederland','Frankrijk','Duitsland','Luxemburg']],['Frankrijk',['België','Spanje','Duitsland','Italië','Zwitserland']],
    ['Spanje',['Portugal','Frankrijk']],['Duitsland',['Nederland','Polen','Denemarken','Oostenrijk','Frankrijk']],['Italië',['Frankrijk','Zwitserland','Oostenrijk']],['Polen',['Duitsland','Tsjechië']],['Zweden',['Noorwegen','Finland']]];
  const LAND = uniq(C.europa.map(x => x[0]));
  mix('europa', () => { const [l, b] = pick(BUREN); const ans = pick(b); return MC(`Welk land grenst aan <b>${l}</b>?`, ans, LAND.filter(x => x !== l && !b.includes(x)), {}); }, .2);
  /* Engels: ook "welk woord hoort er niet bij?" */
  Object.keys(C.en).filter(k => k !== 'zinnetjes').forEach(k => mix('en-' + k, (g, l) => {
    const list = C.en[k], keys = Object.keys(C.en).filter(x => x !== k && x !== 'zinnetjes' && x !== 'getallen');
    const three = sample(list, 3).map(x => x[0]), odd = pick(C.en[pick(keys)])[0];
    if (three.includes(odd) || list.some(x => x[0] === odd)) return null;
    return MC('Which word does not belong? (Welk woord hoort er niet bij?)', odd, three, { n: 4, lang: 'en-GB' });
  }, .15));
  /* werelddelen: ook "welk land ligt in ...?" */
  const WD = ['Europa', 'Azië', 'Afrika', 'Noord-Amerika', 'Zuid-Amerika', 'Oceanië'];
  mix('werelddelen', () => {
    const wd = pick(WD), ja = C.werelddelen.filter(x => x[1] === wd), nee = C.werelddelen.filter(x => x[1] !== wd);
    if (!ja.length) return null;
    return MC(`Welk land ligt in <b>${wd}</b>?`, pick(ja)[0], sample(nee, 6).map(x => x[0]), {});
  }, .35);
  /* rivieren: ook "welke stad ligt aan de ...?" */
  mix('rivieren', () => {
    const [stad, riv] = pick(C.rivieren), nee = uniq(C.rivieren.filter(x => x[1] !== riv).map(x => x[0]));
    return MC(`Welke stad ligt aan de <b>${riv}</b>?`, stad, nee, {});
  }, .4);
  /* geschiedenis en tijdvakken: wat gebeurde eerder? */
  const eerderQ = () => {
    const a = pick(C.tijdvakFeiten), b = pick(C.tijdvakFeiten.filter(x => Math.abs(x[1] - a[1]) >= 2));
    if (!b) return null;
    const [vroeg, laat] = a[1] < b[1] ? [a, b] : [b, a];
    return MC(`Wat gebeurde er <b>eerder</b>?`, vroeg[0], [laat[0]], { n: 2, explain: `${vroeg[0]}: tijdvak ${vroeg[1] + 1} (${C.tijdvakken[vroeg[1]]}).<br>${laat[0]}: tijdvak ${laat[1] + 1} (${C.tijdvakken[laat[1]]}).` });
  };
  mix('w-geschiedenis', eerderQ, .45);
  mix('tijdvakken', eerderQ, .25);
  /* kalender: rekenen met dagen en maanden */
  const DAGL = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  mix('w-jaar', (g) => {
    const v = rnd(0, g <= 3 ? 1 : 4);
    if (v === 0) { const i = rnd(0, 6), n = rnd(1, g <= 3 ? 1 : 3), a = DAGEN[(i + n) % 7]; return MC(`Welke dag komt ${n === 1 ? '' : n + ' dagen '}na <b>${DAGEN[i]}</b>?`, a, DAGEN, {}); }
    if (v === 1) { const i = rnd(0, 6), a = DAGEN[(i + 6) % 7]; return MC(`Welke dag komt vóór <b>${DAGEN[i]}</b>?`, a, DAGEN, {}); }
    if (v === 2) { const i = rnd(0, 11), n = rnd(1, 4), a = MAANDEN[(i + n) % 12]; return MC(`Welke maand komt ${n === 1 ? '' : n + ' maanden '}na <b>${MAANDEN[i]}</b>?`, a, MAANDEN, {}); }
    if (v === 3) { const i = rnd(0, 11); return MC(`Hoeveel dagen heeft <b>${MAANDEN[i]}</b>${i === 1 ? ' (geen schrikkeljaar)' : ''}?`, DAGL[i], [28, 29, 30, 31], {}); }
    const i = rnd(0, 11), s = ['winter', 'winter', 'lente', 'lente', 'lente', 'zomer', 'zomer', 'zomer', 'herfst', 'herfst', 'herfst', 'winter'][i];
    return MC(`Bij welk seizoen hoort de maand <b>${MAANDEN[i]}</b>?`, s, ['lente', 'zomer', 'herfst', 'winter'], { n: 4 });
  }, .5);
  /* dieren: jong, woonplek, geluid en eten uit een tabel */
  const DIER = [ // dier, jong, woont in, geluid, eet
    ['koe', 'kalf', 'stal', 'loeien', 'gras'], ['paard', 'veulen', 'stal', 'hinniken', 'hooi'], ['schaap', 'lam', 'weiland', 'blaten', 'gras'], ['varken', 'big', 'varkensstal', 'knorren', 'bijna alles'],
    ['kip', 'kuiken', 'kippenhok', 'tokken', 'graan'], ['hond', 'pup', 'mand', 'blaffen', 'vlees en brokken'], ['kat', 'kitten', 'mand', 'miauwen', 'vis en vlees'], ['eend', 'eendenkuiken', 'vijver', 'kwaken', 'waterplantjes'],
    ['geit', 'geitje', 'stal', 'mekkeren', 'gras en blaadjes'], ['vos', 'welp', 'hol', 'blaffen', 'muizen'], ['bij', 'larve', 'bijenkast', 'zoemen', 'nectar'], ['uil', 'uilskuiken', 'boomholte', 'roepen', 'muizen'],
    ['kikker', 'kikkervisje', 'sloot', 'kwaken', 'insecten'], ['leeuw', 'welp', 'savanne', 'brullen', 'vlees'], ['olifant', 'kalf', 'savanne', 'trompetteren', 'planten']];
  mix('w-dieren', () => {
    const d = pick(DIER), v = rnd(0, 2), col = [1, 3, 4][v], q = [`Hoe heet een jong van een <b>${d[0]}</b>?`, `Welk geluid maakt een <b>${d[0]}</b>?`, `Wat eet een <b>${d[0]}</b> vooral?`][v];
    const opts = uniq(DIER.filter(x => x[col] !== d[col]).map(x => x[col]));
    return MC(q, d[col], opts, {});
  }, .45);
  /* natuur: planeten en water */
  const PLANEET = ['Mercurius', 'Venus', 'Aarde', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus'];
  mix('w-natuur', (g) => {
    if (g >= 6 && Math.random() < .5) { const i = rnd(0, 6); return MC(`Welke planeet komt (vanaf de zon gezien) direct na <b>${PLANEET[i]}</b>?`, PLANEET[i + 1], PLANEET, {}); }
    const S = [['ijs', 'vast'], ['water', 'vloeibaar'], ['waterdamp', 'gas'], ['steen', 'vast'], ['melk', 'vloeibaar'], ['lucht', 'gas'], ['hout', 'vast'], ['olie', 'vloeibaar'], ['stoom', 'gas'], ['zand', 'vast']];
    const [stof, f] = pick(S);
    return MC(`Is <b>${stof}</b> vast, vloeibaar of een gas?`, f, ['vast', 'vloeibaar', 'gas'], { n: 3 });
  }, .35);
  /* begrijpend lezen: korte verhaaltjes die elke keer anders zijn */
  const VERVOER = [['de fiets', 'fietst'], ['de bus', 'gaat met de bus'], ['de trein', 'gaat met de trein'], ['de auto', 'gaat met de auto'], ['de step', 'stept']];
  const PLEK = [['het zwembad', 'zwemt', 'de handdoek'], ['de bibliotheek', 'leest een boek over dino\'s', 'de bibliotheekpas'], ['het park', 'voert de eendjes', 'het brood'], ['de dierentuin', 'kijkt naar de apen', 'het fototoestel'],
    ['het strand', 'bouwt een zandkasteel', 'de schep'], ['de markt', 'koopt verse aardbeien', 'de portemonnee'], ['de speeltuin', 'glijdt van de glijbaan', 'het flesje water'], ['oma', 'bakt koekjes', 'het schort']];
  const WEER = ['zonnig', 'regenachtig', 'koud', 'winderig', 'warm'];
  const MET = ['opa', 'oma', 'papa', 'mama', 'de buurvrouw', 'de juf', 'een vriendje', 'tante Els'];
  const verhaalQ = (g) => {
    const n = pick(NAMEN), d = pick(DAGEN), [vv, vvz] = pick(VERVOER), [plek, doet, ding] = pick(PLEK), weer = pick(WEER), met = pick(MET);
    const tekst = `Op ${d} gaat ${n} met ${met} naar ${plek}. Het is ${weer}. ${n} ${vvz === 'fietst' || vvz === 'stept' ? vvz + ' erheen' : vvz}. Daar ${[doet.split(' ')[0], n, ...doet.split(' ').slice(1)].join(' ')}. ${n} was bijna ${ding} vergeten, maar ${met} had eraan gedacht.`;
    const Q = [
      [`Op welke dag gaat ${n} naar ${plek}?`, d, DAGEN],
      [`Met wie gaat ${n}?`, met, MET],
      [`Hoe is het weer?`, weer, WEER],
      [`Waar gaat ${n} naartoe?`, plek, PLEK.map(x => x[0])],
      [`Wat was ${n} bijna vergeten?`, ding, PLEK.map(x => x[2])],
      [`Hoe gaat ${n} erheen?`, `met ${vv}`, VERVOER.map(x => 'met ' + x[0])]
    ];
    const [q, a, w] = pick(Q);
    return MC(q, a, w, { visual: `<div class="reading"><h4>Een dagje uit</h4><p>${tekst}</p></div>`, speak: tekst });
  };
  mix('lezen', (g) => g <= 6 ? verhaalQ(g) : null, .45);
  /* verkeer: extra vragen over borden en regels */
  add(F.verkeer, [
    ['Wat betekent een driehoekig bord met een rode rand?','Waarschuwing: let op',['Je moet stoppen','Fietspad','Verboden te parkeren'],[5,8]],
    ['Wat moet je doen bij een stopbord?','Helemaal stoppen en voorrang geven',['Toeteren','Harder rijden','Alleen kijken'],[5,8]],
    ['Wat is een fietsstraat?','Een straat waar auto\'s te gast zijn',['Een straat zonder fietsers','Een snelweg','Een parkeerplaats'],[6,8]],
    ['Waar loop je als er geen stoep is?','Aan de linkerkant van de weg',['In het midden van de weg','Aan de rechterkant','Op het fietspad'],[5,8]],
    ['Wat doe je als je een ambulance met sirene hoort?','Aan de kant gaan',['Harder fietsen','Stoppen in het midden','Er achteraan gaan'],[4,8]],
    ['Hoe noem je de witte strepen waar je mag oversteken?','Zebrapad',['Fietspad','Stoplicht','Rotonde'],[4,6]],
    ['Wat moet er altijd aan je fiets zitten?','Een bel en goede remmen',['Een radio','Een mandje','Een zijtas'],[4,8]]
  ]);
})();

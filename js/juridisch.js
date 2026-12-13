/* Slimzy – juridische pagina's van de website: algemene voorwaarden, bedenktijd, privacy, cookies en contact.
   Te vinden onder #/welkom/voorwaarden, /bedenktijd, /privacy, /cookies en /contact (links in de onderbalk).
   Bedrijfsgegevens komen uit SLIMZY_CONFIG.bedrijf in js/config.js; zolang die leeg zijn staat er [invullen]. */
const Legal = (() => {
  const CFG = (window.SLIMZY_CONFIG || {}), B = CFG.bedrijf || {};
  const PRICE = (CFG.prijs || {}).incl || CFG.price || '4,99', PEX = (CFG.prijs || {}).ex || '', TRIAL = CFG.trialDays || 7;
  const DATE = '9 december 2026';
  const f = (k, label) => B[k] ? esc(B[k]) : `<mark class="lg-todo">[${label}]</mark>`;
  const MAIL = () => B.email ? `<a href="mailto:${esc(B.email)}">${esc(B.email)}</a>` : f('email', 'e-mailadres');
  const NAME = () => f('naam', 'bedrijfsnaam');
  const LIST = [
    ['voorwaarden', 'Algemene voorwaarden', 'boek'],
    ['bedenktijd', 'Bedenktijd en opzeggen', 'kalender'],
    ['privacy', 'Privacyverklaring', 'slot'],
    ['cookies', 'Cookies en opslag', 'check'],
    ['contact', 'Contact en colofon', 'bericht']
  ];
  const link = k => `#/welkom/${k}`;
  const art = (n, t, body) => `<section class="lg-art"><h2><span>${n}</span>${t}</h2>${body}</section>`;
  const ul = items => `<ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;

  const PAGES = {
    voorwaarden: {
      intro: `Deze voorwaarden gelden voor het gebruik van Slimzy en voor elk abonnement. Ze zijn in gewone taal geschreven. Lees ze rustig door voordat je een account aanmaakt.`,
      body: () => [
        art(1, 'Wie zijn wij', `<p>Slimzy is een leerapp voor kinderen van groep 3 tot en met groep 8. Slimzy wordt aangeboden door ${NAME()}, ingeschreven bij de Kamer van Koophandel onder nummer ${f('kvk', 'KvK-nummer')}, gevestigd aan ${f('adres', 'adres')}. In deze voorwaarden heet dat "wij". Contact: ${MAIL()}.</p>`),
        art(2, 'Begrippen', ul([
          `<b>Account</b>: het account dat een ouder of verzorger met een e-mailadres aanmaakt.`,
          `<b>Gebruiker</b>: de ouder of verzorger die het account beheert (hierna: "jij").`,
          `<b>Kind</b>: een kind dat met een profiel binnen jouw account oefent.`,
          `<b>Abonnement</b>: de overeenkomst waarmee je na de proefperiode tegen betaling toegang houdt tot Slimzy.`,
          `<b>Proefperiode</b>: de eerste ${TRIAL} dagen na het aanmaken van een account.`
        ])),
        art(3, 'Account en leeftijd', `<p>Een account wordt aangemaakt door een ouder of verzorger van 18 jaar of ouder. Kinderen maken zelf geen account aan; zij oefenen met een profiel binnen het account van hun ouder. Jij zorgt dat de gegevens kloppen en dat je wachtwoord geheim blijft. Wat er met jouw account gebeurt, valt onder jouw verantwoordelijkheid.</p>`),
        art(4, 'Gratis proefperiode', `<p>Je kunt Slimzy ${TRIAL} dagen gratis gebruiken. Daarvoor vul je geen betaalgegevens in. Na de proefperiode stopt de toegang vanzelf. Er wordt niets afgeschreven en er ontstaat geen abonnement, tenzij je daar zelf actief voor kiest.</p>`),
        art(5, 'Abonnement en prijs', `<p>Het abonnement kost ${PEX ? `€${PEX} per maand exclusief btw, dat is €${PRICE} per maand inclusief btw` : `€${PRICE} per maand, inclusief btw`}. Met één abonnement kunnen maximaal ${(CFG.maxKinderen || 3)} kinderen oefenen, elk met een eigen figuur. Het abonnement start op het moment dat je het afsluit en de eerste betaling is gedaan. Je kiest zelf of je per maand of per jaar betaalt. Een maandabonnement loopt per maand en wordt elke maand verlengd totdat je opzegt; je betaalt vooraf per maand. ${(CFG.prijsJaar || {}).ex ? `Een jaarabonnement kost €${(CFG.prijsJaar || {}).ex} per jaar exclusief btw (€${(CFG.prijsJaar || {}).incl} inclusief btw), dat is ${(CFG.prijsJaar || {}).gratis} maanden gratis ten opzichte van per maand. Je betaalt het jaar vooraf. Na het eerste jaar loopt het abonnement door als maandabonnement tegen de dan geldende maandprijs, tenzij je opzegt; vanaf dat moment kun je dus elke maand opzeggen.` : ''} Een prijswijziging laten we je minstens 30 dagen van tevoren weten; ben je het er niet mee eens, dan kun je kosteloos opzeggen voordat de nieuwe prijs ingaat.</p><p><b>Cadeaubon.</b> Je kunt Slimzy ook cadeau geven met een cadeaubon voor 3, 6 of 12 maanden. Een cadeaubon is geen abonnement: na het verzilveren loopt het account het aantal maanden van de bon langer, en daarna stopt het vanzelf zonder dat er iets wordt afgeschreven. Loopt er al een betaalde periode, dan komen de maanden erachter. De code is één keer te gebruiken, blijft geldig tot hij gebruikt is en kan niet worden ingewisseld voor geld. Is de code nog niet gebruikt, dan krijg je binnen 14 dagen na betaling je geld terug als je de bestelling herroept.</p>`),
        art(6, 'Bedenktijd', `<p>Na het afsluiten van een betaald abonnement heb je 14 dagen bedenktijd. Je krijgt dan je volledige betaling terug, ook als je Slimzy in die dagen al gebruikt hebt. Hoe dat werkt lees je op de pagina <a href="${link('bedenktijd')}">Bedenktijd en opzeggen</a>.</p>`),
        art(7, 'Opzeggen', `<p>Je kunt je abonnement op elk moment opzeggen, zonder opzegtermijn. Je houdt toegang tot het einde van de periode waarvoor je al betaald hebt (de maand, of bij een jaarabonnement het jaar); daarna wordt er niets meer afgeschreven. Opzeggen kan net zo makkelijk als aanmelden: zie <a href="${link('bedenktijd')}">Bedenktijd en opzeggen</a>.</p>`),
        art(8, 'Gebruik van Slimzy', `<p>Slimzy is bedoeld voor persoonlijk en niet-commercieel gebruik binnen het gezin, en voor gebruik in de klas door leerkrachten. Het is niet toegestaan om:</p>${ul([
          'Slimzy of de inhoud ervan te kopiëren, te verkopen of openbaar te maken;',
          'de app te misbruiken, te hacken of de beveiliging te omzeilen;',
          'in het Speelhuis of in de klas anderen te pesten, uit te schelden of persoonlijke gegevens zoals een adres of telefoonnummer te delen.'
        ])}`),
        art(9, 'Samen spelen en chatten', `<p>In het Speelhuis en bij samen spelen kunnen kinderen met andere spelers praten via korte berichten. Die berichten gaan rechtstreeks tussen de apparaten en worden niet door ons bewaard. Slimzy filtert scheldwoorden en persoonlijke gegevens zoals telefoonnummers, en spelers die zich niet aan de regels houden kunnen worden verwijderd of geblokkeerd. Geen filter is perfect: wij raden ouders aan om met hun kind af te spreken hoe ze online met anderen omgaan.</p>`),
        art(10, 'Beschikbaarheid', `<p>Wij doen ons best om Slimzy altijd goed te laten werken, maar kunnen niet garanderen dat de app zonder onderbrekingen of fouten werkt. Voor onderhoud of verbeteringen kan Slimzy soms kort niet beschikbaar zijn. Lessen, spellen en inhoud kunnen we aanpassen, uitbreiden of vervangen om de app beter te maken.</p>`),
        art(11, 'Munten en spullen in de app', `<p>Kinderen verdienen in Slimzy munten door te oefenen. Daarmee kopen ze spullen zoals kleding, kamers en meubels. Deze munten zijn geen echt geld, kunnen niet met geld worden gekocht en niet worden ingewisseld. Er zitten geen aankopen met echt geld in de app en geen reclame.</p>`),
        art(12, 'Aansprakelijkheid', `<p>Slimzy is een hulpmiddel om te oefenen en vervangt geen onderwijs of professioneel advies. De niveau-indicaties en adviezen zijn een inschatting. Wij zijn niet aansprakelijk voor schade door het gebruik van Slimzy, behalve als die is ontstaan door opzet of grove nalatigheid van onze kant. Onze aansprakelijkheid is in alle gevallen beperkt tot het bedrag dat je in de laatste 12 maanden voor je abonnement hebt betaald. Dit doet niets af aan je wettelijke rechten als consument.</p>`),
        art(13, 'Intellectueel eigendom', `<p>Alle teksten, tekeningen, spellen, geluiden en software van Slimzy zijn van ons of van onze licentiegevers. Je krijgt een persoonlijk recht om Slimzy te gebruiken zolang je account of abonnement loopt. Dat recht kun je niet overdragen.</p>`),
        art(14, 'Beëindiging door ons', `<p>Bij ernstig of herhaald misbruik mogen wij een account tijdelijk of definitief blokkeren. Al betaalde maanden die je daardoor niet meer kunt gebruiken, betalen we naar verhouding terug, behalve bij fraude.</p>`),
        art(15, 'Klachten', `<p>Ben je ergens niet tevreden over? Mail ons via ${MAIL()}. We bevestigen je klacht binnen 3 werkdagen en geven binnen 14 dagen een inhoudelijke reactie. Komen we er samen niet uit, dan kun je het geschil voorleggen aan de bevoegde rechter.</p>`),
        art(16, 'Wijzigen van deze voorwaarden', `<p>We kunnen deze voorwaarden aanpassen. Belangrijke wijzigingen laten we je minstens 30 dagen van tevoren weten. Ben je het er niet mee eens, dan kun je je abonnement kosteloos opzeggen voordat de wijziging ingaat.</p>`),
        art(17, 'Toepasselijk recht', `<p>Op deze voorwaarden en op elk abonnement is Nederlands recht van toepassing. Woon je in een ander land van de Europese Unie, dan behoud je de bescherming die het recht van dat land je als consument geeft.</p>`)
      ].join('')
    },
    bedenktijd: {
      intro: `Je zit bij Slimzy nergens aan vast. Hier lees je hoe de proefperiode, de bedenktijd en het opzeggen werken, en hoe je je geld terugkrijgt.`,
      body: () => `<div class="lg-cards">
          <div class="lg-card"><i>${Ico.kalender}</i><b>${TRIAL} dagen gratis</b><p>Geen betaalgegevens nodig. Na de proefperiode stopt je account vanzelf. Er wordt niets afgeschreven.</p></div>
          <div class="lg-card"><i>${Ico.check}</i><b>14 dagen bedenktijd</b><p>Na het afsluiten van een abonnement krijg je binnen 14 dagen je volledige betaling terug, zonder dat je een reden hoeft te geven.</p></div>
          <div class="lg-card"><i>${Ico.klok}</i><b>Per maand of per jaar</b><p>Opzeggen kan altijd, zonder opzegtermijn. Je houdt toegang tot het einde van de betaalde maand of het betaalde jaar.</p></div></div>
        ${art(1, 'Je herroepingsrecht (bedenktijd)', `<p>Sluit je online een betaald abonnement af, dan heb je volgens de wet 14 dagen bedenktijd. Die termijn begint op de dag dat je het abonnement afsluit. Binnen die 14 dagen kun je het abonnement ontbinden zonder een reden te geven.</p>
          <p>Bij een digitale dienst mag een aanbieder een deel van het bedrag houden als je de dienst al gebruikt hebt. Dat doen wij niet: herroep je binnen 14 dagen, dan krijg je <b>het volledige bedrag</b> terug, ook als je kind al met Slimzy geoefend heeft.</p>`)}
        ${art(2, 'Zo gebruik je je bedenktijd', `<p>Laat ons binnen 14 dagen weten dat je het abonnement wilt herroepen. Dat kan op twee manieren:</p>${ul([
          `stuur een e-mail naar ${MAIL()} met je naam en het e-mailadres van je account; of`,
          'vul het modelformulier hieronder in en stuur het ons. Dat hoeft niet, een gewone e-mail is genoeg.'
        ])}<p>Je bent op tijd als je je bericht verstuurt voordat de 14 dagen voorbij zijn. We bevestigen je herroeping per e-mail.</p>`)}
        ${art(3, 'Terugbetaling', `<p>We betalen alles wat je voor het abonnement hebt betaald binnen 14 dagen terug nadat we je herroeping hebben ontvangen. Dat doen we via dezelfde betaalmethode die je gebruikte, tenzij je met iets anders instemt. Je betaalt daarvoor geen kosten.</p>`)}
        ${art(4, 'Opzeggen na de bedenktijd', `<p>Ook na de bedenktijd kun je op elk moment opzeggen:</p>${ul([
          `stuur een e-mail naar ${MAIL()}, of gebruik de knop hieronder;`,
          'er is geen opzegtermijn: de opzegging gaat in aan het einde van de maand waarvoor je al betaald hebt;',
          'je ontvangt binnen 2 werkdagen een bevestiging van je opzegging, met de datum waarop het abonnement stopt.'
        ])}<p><a class="lg-btn" href="${mailto('Opzeggen abonnement Slimzy', 'Ik zeg mijn Slimzy-abonnement op.\n\nNaam:\nE-mailadres van het account:\n')}">${Ico.mini('bericht')}Abonnement opzeggen</a></p>`)}
        ${art(5, 'Wat gebeurt er met de voortgang?', `<p>Na het einde van je proefperiode of abonnement blijft de voortgang van je kinderen nog een tijd bewaard, zodat je later verder kunt. Wil je dat we alles meteen wissen? Laat het ons weten. Hoe lang we gegevens bewaren lees je in de <a href="${link('privacy')}">privacyverklaring</a>.</p>`)}
        ${art(6, 'Modelformulier voor herroeping', `<p class="lg-small">Vul dit formulier alleen in als je het abonnement binnen de bedenktijd wilt herroepen.</p>
          <div class="lg-form">
            <p>Aan: ${NAME()}, ${f('adres', 'adres')}, ${MAIL()}</p>
            <p>Ik deel u hierbij mede dat ik onze overeenkomst betreffende de levering van de volgende dienst herroep: <b>abonnement op Slimzy</b>.</p>
            <p>Afgesloten op: ________________________</p>
            <p>Naam: ________________________</p>
            <p>E-mailadres van het account: ________________________</p>
            <p>Datum: ________________________</p>
            <p>Handtekening (alleen als je dit formulier op papier stuurt): ________________________</p>
          </div>
          <p><a class="lg-btn" href="${mailto('Herroeping abonnement Slimzy', 'Ik deel u hierbij mede dat ik onze overeenkomst betreffende de levering van de volgende dienst herroep: abonnement op Slimzy.\n\nAfgesloten op:\nNaam:\nE-mailadres van het account:\nDatum:\n')}">${Ico.mini('bericht')}Herroeping per e-mail sturen</a></p>`)}`
    },
    privacy: {
      intro: `Slimzy wordt gebruikt door kinderen. Daarom gaan we extra zuinig om met gegevens: we verzamelen zo weinig mogelijk, tonen geen reclame en verkopen nooit iets door.`,
      body: () => [
        art(1, 'Wie is verantwoordelijk', `<p>${NAME()} (KvK ${f('kvk', 'KvK-nummer')}, ${f('adres', 'adres')}) is verantwoordelijk voor de verwerking van persoonsgegevens in Slimzy, zoals bedoeld in de Algemene verordening gegevensbescherming (AVG). Vragen over privacy stel je via ${MAIL()}.</p>`),
        art(2, 'Welke gegevens we gebruiken', `<p><b>Van de ouder of verzorger</b></p>${ul([
          'e-mailadres en wachtwoord (het wachtwoord wordt versleuteld opgeslagen; wij kunnen het niet lezen);',
          'de datum waarop het account is aangemaakt en tot wanneer de proefperiode of het abonnement loopt;',
          'betaalgegevens, alleen als je een abonnement afsluit (die worden verwerkt door de betaaldienst).'
        ])}<p><b>Van het kind</b></p>${ul([
          'een voornaam of bijnaam (een echte naam is niet nodig), de groep en het zelfgemaakte figuurtje;',
          'de oefenvoortgang: welke opdrachten goed of fout gingen, munten, spullen en instellingen;',
          'een optionele inlogcode van 4 cijfers.'
        ])}<p>We vragen geen adres, geboortedatum, school, foto's of telefoonnummer. Kinderen hoeven geen e-mailadres op te geven.</p>`),
        art(3, 'Waarvoor we de gegevens gebruiken', ul([
          '<b>Om Slimzy te laten werken</b>: inloggen, de voortgang bewaren en op al je apparaten tonen, en oefeningen aanpassen aan het niveau. Grondslag: uitvoering van de overeenkomst.',
          '<b>Voor het ouderportaal</b>: zodat jij ziet waar je kind mee oefent en wat nog lastig is. Grondslag: uitvoering van de overeenkomst.',
          '<b>Voor het weekrapport per e-mail</b>: alleen als je dit zelf aanzet in het ouderportaal, sturen we elke zondag een samenvatting van de voortgang van je kinderen naar het e-mailadres van je account. Grondslag: toestemming. Afmelden kan altijd, in het ouderportaal of met de link in de mail.',
          '<b>Voor pushberichten</b>: alleen als jij of je kind daar ja op zegt, bewaren we in je account een adres van het apparaat (een push-abonnement) om een korte herinnering te sturen. Zeg je nee, dan sturen we niets. Grondslag: toestemming. Uitzetten kan altijd in het ouderportaal of bij de instellingen van je telefoon.',
          '<b>Voor beoordelingen</b>: als je zelf een beoordeling schrijft, tonen we je naam, rol, sterren en tekst op de website, pas nadat we die hebben goedgekeurd. Grondslag: toestemming. Je kunt je beoordeling altijd laten verwijderen.',
          '<b>Voor veiligheid en misbruik</b>: om de app te beveiligen en misbruik te voorkomen. Grondslag: gerechtvaardigd belang.'
        ]) + `<p>Wij maken geen reclameprofielen, gebruiken de gegevens niet voor reclame en verkopen ze nooit door. Er vindt geen geautomatiseerde besluitvorming plaats met rechtsgevolgen.</p>`),
        art(4, 'Kinderen', `<p>Het account wordt aangemaakt en beheerd door een ouder of verzorger. Daarmee geeft de ouder toestemming voor het gebruik van de gegevens van het kind, zoals de AVG vraagt voor kinderen onder de 16 jaar. De ouder kan de gegevens van het kind altijd inzien, aanpassen of verwijderen in het ouderportaal.</p>`),
        art(5, 'Samen spelen, Speelhuis en de klas', `<p>Bij samen spelen, in het Speelhuis en in de klasmodus maken apparaten rechtstreeks verbinding met elkaar (peer-to-peer). Daarbij worden alleen de bijnaam, het figuurtje en spelgegevens gedeeld met de andere spelers of met de leerkracht. Chatberichten gaan rechtstreeks van apparaat naar apparaat en worden niet door ons opgeslagen. Om apparaten elkaar te laten vinden, gebruikt Slimzy een verbindingsserver van PeerJS. Die ziet het IP-adres van het apparaat en een tijdelijke spelcode, maar niet wat er gezegd of gespeeld wordt.</p>
          <p>Deelt een leerkracht huiswerk, dan bewaren we de opdracht, de naam van de leerkracht en de klas, zodat leerlingen het huiswerk met een code kunnen openen.</p>`),
        art(6, 'Spraak en camera', `<p>Kinderen kunnen soms een antwoord inspreken. Dat gebeurt alleen nadat ze zelf op de microfoon tikken. De spraakherkenning is van de browser of het apparaat zelf (bijvoorbeeld van Apple of Google), die het geluid kan verwerken om het om te zetten in tekst. Wij ontvangen of bewaren zelf geen geluidsopnames. De voorleesstem van Slimzy wordt op het apparaat zelf gemaakt.</p>
          <p>De camera wordt alleen gebruikt om de QR-code van de klas te scannen. Er worden geen beelden opgeslagen of verstuurd.</p>`),
        art(7, 'Wie de gegevens nog meer verwerkt', `<p>We werken met een paar dienstverleners (verwerkers). Met hen zijn afspraken gemaakt over beveiliging en geheimhouding.</p>${ul([
          '<b>Google Firebase</b> (Google Ireland Ltd.): inloggen en het opslaan van de voortgang. De gegevens staan op servers in de Europese Unie.',
          '<b>GitHub Pages</b> (GitHub Inc.): het hosten van de website en de app-bestanden. Daarbij wordt het IP-adres van de bezoeker verwerkt.',
          '<b>Resend</b> (Resend Inc.): het versturen van het weekrapport per e-mail, alleen als je dat hebt aangezet.',
          '<b>PeerJS</b>: de verbindingsserver voor samen spelen (zie hierboven).',
          `<b>De betaaldienst</b> ${f('betaal', 'naam betaaldienst')}: alleen als je een abonnement afsluit.`
        ])}<p>Sommige van deze partijen zijn (onderdeel van) bedrijven uit de Verenigde Staten. Als gegevens buiten de Europese Unie worden verwerkt, gebeurt dat op basis van het EU-VS Data Privacy Framework of de standaardcontractbepalingen van de Europese Commissie.</p>`),
        art(8, 'Hoe lang we gegevens bewaren', ul([
          'Zolang je account bestaat, bewaren we de voortgang zodat je kind verder kan.',
          'Loopt je proefperiode of abonnement af en log je daarna niet meer in, dan verwijderen we het account en alle voortgang uiterlijk 12 maanden later.',
          'Vraag je ons om je account te verwijderen, dan doen we dat binnen 30 dagen.',
          'Betaalgegevens en facturen bewaren we 7 jaar, omdat de belastingwet dat verplicht.'
        ])),
        art(9, 'Beveiliging', `<p>De verbinding met Slimzy is altijd versleuteld (https). Alleen jij kunt met je account bij de voortgang van je kinderen. Het ouderportaal zit achter een pincode, zodat kinderen er niet zomaar in kunnen. Merken we toch een datalek, dan melden we dat volgens de wet aan de Autoriteit Persoonsgegevens en, als dat nodig is, aan jou.</p>`),
        art(10, 'Jouw rechten', `<p>Je hebt het recht om je gegevens en die van je kind in te zien, te laten verbeteren of te laten verwijderen. Je mag ook vragen om een kopie in een gangbaar bestandsformaat, bezwaar maken of de verwerking laten beperken, en een gegeven toestemming weer intrekken. Stuur je verzoek naar ${MAIL()}. We reageren binnen een maand. Een profiel of de voortgang van een kind kun je ook zelf wissen in het ouderportaal.</p>
          <p>Ben je niet tevreden over hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener">Autoriteit Persoonsgegevens</a>.</p>`),
        art(11, 'Wijzigingen', `<p>We kunnen deze privacyverklaring aanpassen, bijvoorbeeld als Slimzy nieuwe functies krijgt. Bij belangrijke wijzigingen laten we het je vooraf weten.</p>`)
      ].join('')
    },
    cookies: {
      intro: `Slimzy gebruikt geen tracking- of reclamecookies en geen analyse van derden. Daarom zie je bij ons ook geen cookiemelding.`,
      body: () => [
        art(1, 'Wat we wel opslaan', `<p>Om de app te laten werken, slaat Slimzy een paar dingen op in de opslag van je eigen browser of apparaat (local storage en IndexedDB). Dat werkt net als een cookie, maar blijft op het apparaat. Het gaat om:</p>${ul([
          '<b>Inloggen</b>: zodat je ingelogd blijft (van Google Firebase).',
          '<b>Voortgang en instellingen</b>: profielen, munten, spullen, geluid en voorleesstem, zodat de app ook zonder internet werkt.',
          '<b>Offline gebruik</b>: de bestanden van de app worden bewaard, zodat Slimzy snel opent en ook offline werkt.',
          '<b>Klas en samen spelen</b>: de laatst gebruikte keuzes en een willekeurige spelcode.'
        ])}`),
        art(2, 'Geen toestemming nodig', `<p>Dit zijn functionele gegevens die strikt nodig zijn om Slimzy te laten werken. Daarvoor is volgens de Telecommunicatiewet geen toestemming nodig. Wij gebruiken deze opslag niet om je te volgen of om profielen te maken, en delen hem niet met anderen.</p>`),
        art(3, 'Zelf verwijderen', `<p>Je kunt de opgeslagen gegevens altijd verwijderen via de instellingen van je browser (bij "websitegegevens" of "cookies en sitegegevens"). Let op: heb je geen account, dan wis je daarmee ook de voortgang op dit apparaat. Met een account staat de voortgang veilig online en komt die terug zodra je weer inlogt.</p>`)
      ].join('')
    },
    contact: {
      intro: `Vragen, tips of een probleem? We horen het graag. Hieronder vind je onze gegevens en een paar belangrijke punten over het gebruik van deze website.`,
      body: () => [
        art(1, 'Contact', `<div class="lg-form lg-contact">
            <p><b>${NAME()}</b></p>
            <p>${f('adres', 'adres')}</p>
            <p>E-mail: ${MAIL()}</p>
            <p>KvK-nummer: ${f('kvk', 'KvK-nummer')}</p>
            <p>Btw-nummer: ${f('btw', 'btw-nummer')}</p></div>
          <p>We beantwoorden e-mails binnen 2 werkdagen.</p>`),
        art(2, 'Disclaimer', `<p>We zorgen ervoor dat de informatie op deze website en in de app zo goed en actueel mogelijk is. Toch kan er iets niet kloppen. Aan de inhoud kun je geen rechten ontlenen, behalve aan wat in de <a href="${link('voorwaarden')}">algemene voorwaarden</a> staat. Niveau-indicaties en adviezen in Slimzy zijn een inschatting en geen officiële toetsuitslag. Voor de inhoud van websites waarnaar we verwijzen, zijn wij niet verantwoordelijk.</p>`),
        art(3, 'Auteursrecht', `<p>Alle teksten, tekeningen, spellen, geluiden en software op deze website en in de app zijn eigendom van ${NAME()}, tenzij anders vermeld. Je mag ze niet zonder toestemming kopiëren of gebruiken.</p>`),
        art(4, 'Melden van misbruik', `<p>Zie je in het Speelhuis, bij samen spelen of in een beoordeling iets wat niet hoort, zoals pesten of ongepaste taal? Meld het ons via ${MAIL()}. We kijken er zo snel mogelijk naar.</p>`),
        art(5, 'Klachten en geschillen', `<p>Een klacht kun je mailen naar ${MAIL()}. We bevestigen hem binnen 3 werkdagen en geven binnen 14 dagen een inhoudelijke reactie. Komen we er samen niet uit, dan kun je naar de bevoegde rechter. Op onze diensten is Nederlands recht van toepassing.</p>`)
      ].join('')
    }
  };

  function mailto(subject, body) { return `mailto:${encodeURIComponent(B.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; }

  /* de juridische links voor in de onderbalk */
  const foot = () => `<nav class="ln-legal" aria-label="Juridisch">${LIST.map(([k, t]) => `<a href="${link(k)}">${t}</a>`).join('')}</nav>`;

  function page(app, m, key, NEW, LOGIN) {
    const P = PAGES[key], [, title] = LIST.find(x => x[0] === key);
    m.innerHTML = `<div class="ln ln-gp lg">
      <header class="ln-top"><div class="ln-in">
        <a class="ln-brand" href="#/welkom">${Art.owl('happy', 40)}<b>Slimzy<small>spelend leren</small></b></a>
        <a class="ln-yel" href="${LOGIN}">Inloggen</a></div></header>
      <section class="lg-hero"><div class="ln-in">
        <a class="gp-back lg-back" href="#/welkom">Terug naar Slimzy</a>
        <h1>${title}</h1><p>${P.intro}</p><small>Laatst bijgewerkt: ${DATE}</small></div></section>
      <div class="ln-in lg-wrap">
        <nav class="lg-tabs" aria-label="Juridische pagina's">${LIST.map(([k, t, ic]) => `<a href="${link(k)}" class="${k === key ? 'on' : ''}"${k === key ? ' aria-current="page"' : ''}><i>${Ico.mini(ic)}</i>${t}</a>`).join('')}</nav>
        <article class="lg-doc">${P.body()}</article></div>
      <footer class="ln-foot"><div class="ln-in"><div class="ln-brand">${Art.owl('happy', 34)}<b>Slimzy<small>spelend leren</small></b></div>
        <nav><a href="#/welkom">Home</a><a href="${LOGIN}">Inloggen</a><a href="${NEW}">Account aanmaken</a></nav>
        ${foot()}
        <small>Voor groep 1 t/m 8 · ${PEX ? `€${PEX} per maand excl. btw (€${PRICE} incl. btw)` : `€${PRICE} per maand incl. btw`}, de eerste ${TRIAL} dagen gratis · Zonder reclame</small></div></footer></div>`;
    if (!Cloud.on) $$('.ln-foot a[href="' + NEW + '"]', m).forEach(a => a.onclick = e => { e.preventDefault(); app.quickStart(5); });
    const on = $('.lg-tabs .on', m); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    Scroller.to(0);
    const top = $('.ln-top', m), onScroll = () => top.classList.toggle('sc', Scroller.y > 8), off = Scroller.on(onScroll); onScroll();
    app.cleanup = off;
  }

  /* ---------- in het ouderportaal: abonnement opzeggen en account verwijderen ---------- */
  const longDate = d => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  function portal() {
    if (typeof Cloud === 'undefined' || !Cloud.user || (Cloud.beheer && Cloud.beheer())) return '';
    if (Cloud.lifetime && Cloud.lifetime()) return `<div class="set-sec"><h4>${Ico.mini('kalender')} Abonnement</h4><p class="lg-done">${Ico.mini('check')}Je hebt een lifetime-abonnement. Je hoeft nooit meer te betalen.</p>
        <p class="lg-plinks"><a href="#/welkom/voorwaarden">Voorwaarden</a><a href="#/welkom/privacy">Privacy</a></p></div>
      <div class="set-sec danger-zone"><h4>Account verwijderen</h4><p class="muted">Hiermee verwijder je je account, alle kinderen met hun voortgang en je review. Dit kun je niet ongedaan maken.</p>
        <button class="btn danger" id="lgdel">Account verwijderen</button></div>`;
    const st = Store.data.settings || {}, paid = Cloud.paid(), until = Cloud.status && Cloud.status.paid_until;
    const sub = !paid ? `<p class="muted">Je zit in de gratis proefperiode. Je hoeft niets op te zeggen: de proefperiode stopt vanzelf en er wordt niets afgeschreven.</p>`
      : st.opgezegd ? `<p class="lg-done">${Ico.mini('check')}Opgezegd op ${longDate(st.opgezegd)}. Je abonnement stopt${until ? ` op ${longDate(until)}` : ' aan het einde van de betaalde maand'}. Er wordt daarna niets meer afgeschreven.</p>`
      : `<p class="muted">Opzeggen kan altijd, zonder opzegtermijn. Je houdt Slimzy tot het einde van de maand waarvoor je al betaald hebt${until ? ` (${longDate(until)})` : ''}.</p><button class="btn" id="lgcancel">Abonnement opzeggen</button>`;
    return `<div class="set-sec"><h4>${Ico.mini('kalender')} Abonnement</h4>${sub}
        <p class="lg-plinks"><a href="#/welkom/voorwaarden">Voorwaarden</a><a href="#/welkom/bedenktijd">Bedenktijd en opzeggen</a><a href="#/welkom/privacy">Privacy</a></p></div>
      <div class="set-sec danger-zone"><h4>Account verwijderen</h4><p class="muted">Hiermee verwijder je je account, alle kinderen met hun voortgang en je review. Dit kun je niet ongedaan maken.${paid && !st.opgezegd ? ' Je abonnement wordt dan ook opgezegd.' : ''}</p>
        <button class="btn danger" id="lgdel">Account verwijderen</button></div>`;
  }
  /* klein venster in de stijl van de app */
  function sheet(html) {
    const ov = h(`<div class="code-ov lg-ov"><div class="panel center pop-in narrow lg-sheet">${html}</div></div>`);
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = e => { if (e.target === ov) close(); };
    $$('[data-x]', ov).forEach(b => b.onclick = close);
    return { ov, close };
  }
  function bindPortal(m, app) {
    const c = $('#lgcancel', m), d = $('#lgdel', m);
    if (c) c.onclick = () => {
      Sound.click();
      const { ov, close } = sheet(`${Art.owl('think', 86)}<h2>Abonnement opzeggen</h2>
        <p class="muted">Jammer dat je gaat! Je houdt Slimzy tot het einde van de betaalde maand. Daarna wordt er niets meer afgeschreven.</p>
        <label class="lbl" for="lgreden">Waarom zeg je op? (mag je leeg laten)</label>
        <textarea class="field lg-ta" id="lgreden" maxlength="300" rows="3"></textarea>
        <p class="kl-err" id="lgerr"></p>
        <div class="btn-grid"><button class="btn" data-x>Toch niet</button><button class="btn danger" id="lgok">Opzeggen bevestigen</button></div>`);
      $('#lgok', ov).onclick = async e => {
        const b = e.currentTarget; b.disabled = true; $('#lgerr', ov).textContent = 'Even bezig...';
        try {
          const tot = await Cloud.cancelSub($('#lgreden', ov).value.trim());
          Store.data.settings.opgezegd = new Date().toISOString(); Store.save();
          close(); Sound.good();
          /* alleen het blok ververst, zodat je op dezelfde plek in het ouderportaal blijft */
          const s1 = c.closest('.set-sec'), s2 = d && d.closest('.set-sec'), t = document.createElement('template'); t.innerHTML = portal().trim();
          const [n1, n2] = [...t.content.children]; if (s1 && n1) s1.replaceWith(n1); if (s2 && n2) s2.replaceWith(n2); bindPortal(m, app);
          sheet(`${Art.owl('happy', 86)}<h2>Je abonnement is opgezegd</h2>
            <p>Opgezegd op <b>${longDate(Date.now())}</b>.${tot ? ` Je kunt Slimzy nog gebruiken tot en met <b>${longDate(new Date(tot) - 1)}</b>.` : ''} Daarna wordt er niets meer afgeschreven.</p>
            <p class="muted">Je krijgt ook een bevestiging per e-mail. Bedenk je je? Dan kun je later gewoon opnieuw een abonnement nemen.</p>
            <button class="btn primary" data-x>Oké</button>`);
        } catch (x) { b.disabled = false; $('#lgerr', ov).textContent = 'Dat lukte niet. Controleer je internet en probeer het opnieuw.'; Sound.bad(); }
      };
    };
    if (d) d.onclick = () => {
      Sound.click();
      const paidOpen = Cloud.paid() && !(Store.data.settings || {}).opgezegd, n = Store.data.profiles.length;
      const { ov, close } = sheet(`${Art.owl('sad', 86)}<h2>Account verwijderen?</h2>
        <p class="muted">Alles wordt gewist: je account (${esc(Cloud.user.email || '')}), ${n === 1 ? 'je kind' : n ? `alle ${n} kinderen` : 'de kinderen'} met alle voortgang, munten en spullen, en je review.</p>
        <label class="lbl" for="lgpw">Typ je wachtwoord om te bevestigen</label>
        <input class="field" id="lgpw" type="password" autocomplete="current-password">
        <p class="kl-err" id="lgerr"></p>
        <div class="btn-grid"><button class="btn" data-x>Annuleren</button><button class="btn danger" id="lgok">Definitief verwijderen</button></div>`);
      setTimeout(() => { const i = $('#lgpw', ov); if (i) i.focus(); }, 60);
      $('#lgok', ov).onclick = async e => {
        const b = e.currentTarget, pw = $('#lgpw', ov).value, err = $('#lgerr', ov);
        if (!pw) { err.textContent = 'Typ eerst je wachtwoord.'; return; }
        b.disabled = true; err.textContent = 'Bezig met verwijderen...';
        try {
          if (paidOpen) { try { await Cloud.cancelSub('Account verwijderd'); } catch (x) { } }
          await Cloud.deleteAccount(pw);
          close(); app.parentOk = false; Sound.good();
          toast('Je account en alle gegevens zijn verwijderd.', 4000);
          app.go('#/welkom');
        } catch (x) {
          b.disabled = false; Sound.bad();
          const code = (x && x.code) || '';
          err.textContent = /wrong-password|invalid-credential|invalid-login/.test(code) ? 'Dat wachtwoord klopt niet.'
            : /too-many-requests/.test(code) ? 'Te vaak geprobeerd. Wacht even en probeer het opnieuw.'
            : /network/.test(code) ? 'Geen internet. Probeer het opnieuw als je online bent.'
            : 'Dat lukte niet. Probeer het opnieuw, of mail ons, dan verwijderen wij het.';
        }
      };
    };
  }

  return { PAGES, LIST, page, foot, has: k => !!PAGES[k], portal, bindPortal };
})();

# Accounts, opslag en proefperiode instellen

Schooly kan werken met e-mailaccounts voor ouders. De gegevens van de kinderen staan dan veilig op een server. Elk nieuw account krijgt een proefperiode van 14 dagen. Daarna kan het account niet meer inloggen, totdat er een betaald abonnement is (dat koppelen we later).

Hiervoor gebruikt Schooly **Supabase**. Een project aanmaken is gratis. Zolang je de koppeling niet invult, werkt Schooly zoals eerst: alles staat dan alleen op het apparaat en er zijn geen e-mailaccounts.

## 1. Maak een Supabase-project

1. Ga naar https://supabase.com en maak een account.
2. Klik op **New project**.
3. Kies als regio **Central EU (Frankfurt)**. Dan blijven de gegevens in de EU.
4. Bedenk een databasewachtwoord en bewaar het goed.

## 2. Zet de database klaar

1. Open in je project **SQL Editor** en klik op **New query**.
2. Plak de hele inhoud van `supabase/schema.sql` in het venster.
3. Klik op **Run**.

Dit maakt het volgende aan:

- **De tabel `accounts`**: één rij per ouder, met de datum waarop de proefperiode eindigt.
- **De tabel `app_data`**: alle kinderen, hun voortgang en de instellingen van het account.
- **Regels in de database**:
  - Iedereen kan alleen zijn eigen gegevens zien.
  - Niemand kan zijn proefperiode zelf verlengen.
  - Na 14 dagen kan een account niets meer lezen of opslaan.

Je kunt het bestand later opnieuw uitvoeren. Bestaande gegevens blijven dan staan.

## 3. Stel het inloggen in

Ga naar **Authentication**:

- **Sign In / Providers → Email**: laat **Confirm email** aan. Ouders bevestigen dan eerst hun e-mailadres.
- **URL Configuration → Site URL**: vul het adres van je website in, bijvoorbeeld `https://schooly.nl`. Zet hetzelfde adres ook onder **Redirect URLs**. De links in de bevestigingsmail en in de mail voor "Wachtwoord vergeten" gaan naar dit adres.
- **Emails**: pas eventueel de teksten van de mails aan naar het Nederlands.

Tip: Supabase verstuurt standaard maar een paar mails per uur. Koppel voor echt gebruik een eigen mailprovider onder **Authentication → Emails → SMTP Settings**, bijvoorbeeld Brevo, Postmark of Resend.

## 4. Vul de koppeling in

1. Ga in Supabase naar **Project Settings → API** (of **API Keys**).
2. Kopieer de **Project URL** en de **anon public**-sleutel.
3. Zet ze in `js/config.js`:

```js
window.SCHOOLY_CONFIG = {
  supabaseUrl: 'https://jouwproject.supabase.co',
  supabaseKey: 'eyJhbGciOi...',   // de anon public-sleutel
  trialDays: 14,
  price: '4,99'
};
```

De anon-sleutel mag gewoon in de app staan, omdat de regels in de database de gegevens beschermen.

Gebruik nooit de **service_role**-sleutel in de app.

## 5. Zet Schooly online

Accounts werken niet in het voorbeeld op claude.ai. Daar kan de app geen verbinding maken met andere servers. Zet de map daarom op een eigen website. Dat kan gratis, bijvoorbeeld zo:

- **Netlify**: sleep de hele map naar https://app.netlify.com/drop.
- **Cloudflare Pages** of **GitHub Pages**.

Een build-stap is niet nodig; het zijn gewone bestanden.

Gebruik daarna dat adres als **Site URL** in stap 3.

## Hoe het werkt

- **Aanmelden**:
  1. De ouder maakt een account met een e-mailadres en een wachtwoord en bevestigt het e-mailadres.
  2. Daarna maakt de ouder voor elk kind een figuur.
- **Opslaan**:
  - Alles wordt een moment na elke wijziging naar de server gestuurd.
  - Zonder internet bewaart de app het op het apparaat en stuurt het zodra er weer verbinding is.
  - Ouders kunnen op elk apparaat inloggen.
  - Gebruiken twee apparaten tegelijk hetzelfde account, dan wint de laatste opslag.
- **Proefperiode**:
  - De proefperiode begint bij het aanmelden en duurt 14 dagen.
  - Het aantal dagen dat over is, staat bij het kiezen van een kind en in het ouderportaal.
  - Na afloop weigert de app het inloggen, met de melding dat de proefperiode voorbij is.
  - Ook de database geeft dan geen gegevens meer. Een handige gebruiker kan de app dus niet omzeilen.
- **Spelers van vóór de accounts**: staan er al spelers op het apparaat, dan vraagt de app bij de eerste keer inloggen of ze in het account moeten.

## Later: betalen koppelen

De kolom `paid_until` in de tabel `accounts` is al klaar. Zolang `paid_until` in de toekomst ligt, heeft een account toegang, ook na de proefperiode. Een betaalkoppeling met Mollie of Stripe hoeft alleen die datum bij te werken na elke geslaagde betaling. Dat gebeurt via een webhook in een Supabase Edge Function.

Tot die tijd kun je een account met de hand toegang geven:

```sql
update public.accounts set paid_until = now() + interval '1 month' where email = 'ouder@voorbeeld.nl';
```

## Voordat je live gaat

Omdat het om gegevens van kinderen gaat en je geld gaat vragen, heb je nog nodig:

- een **privacyverklaring** (AVG): welke gegevens je bewaart en waarom;
- **algemene voorwaarden**, met de prijs en hoe opzeggen werkt;
- een inschrijving bij de **KvK** zodra je gaat factureren.

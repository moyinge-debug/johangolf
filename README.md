# Johans Golfapp

En norsk, responsiv treningsdagbok for golf. Appen lagrer data lokalt i nettleseren og trenger ingen konto.

## Kom i gang

Krever Node.js 20.19+ eller 22.12+.

```sh
npm install
npm run dev
```

Bygg produksjonsversjonen med `npm run build`, og forhåndsvis den med `npm run preview`.

## Installer på iPhone

Appen er en PWA (Progressive Web App). Publiser produksjonsbygget på en HTTPS-adresse, åpne adressen i Safari på iPhone, og velg **Del → Legg til på Hjem-skjerm → Legg til**. Hvis Safari viser valget **Åpne som nettapp**, slå det på. Appen får da eget ikon og åpnes uten Safari-verktøylinjene.

Lokal utvikling på `localhost` er ikke tilgjengelig som installasjon på telefonen. Appen må først publiseres på en HTTPS-adresse, for eksempel på Vercel, Netlify eller en annen statisk webvert. Standardbygget forventer at appen publiseres på domenets rotsti; GitHub Pages-prosjektsider under en undermappe trenger en tilpasset Vite-base før publisering. Den installerte appen kan åpnes uten nett etter at den er lastet inn, men oppdateringer og synkronisering mellom enheter krever nett. Treningsdata lagres lokalt på enheten.

## Funksjoner

- Dashboard med dagens økter, ukesprogresjon, neste turnering, siste test og nøkkeltall.
- Redigerbare sesongplaner. Vinterplanen og testbiblioteket fylles inn første gang appen åpnes.
- Ukeplan med kategorier, ukeskift, avhuking og rask treningslogg.
- Tester med flere måleverdier per test, personlige rekorder og utviklingsgrafer.
- Læringsmodul med temaer, status og egne notater.
- Turneringskalender, registrering av totalscore og rundeanalyse.
- Spillerprofil med valgfri alder og nivåtilpasning.
- Eksport av alle appdata til JSON.
- Installerbar iPhone-app med startskjermikon og støtte for frakoblet oppstart.

## Struktur

```text
src/
  components/       # Gjenbrukbare UI-komponenter
  data/             # Forhåndsutfylte vinterplaner og tester
  features/          # Dashboard, trening, tester, læring, turneringer, statistikk
  lib/               # Dato- og statistikkberegninger
  storage/           # IndexedDB-skjema, oppstart og dataeksport
  types.ts           # Delte datamodeller
```

React og TypeScript er pakket med Vite. Dexie bruker IndexedDB for lokal lagring; Recharts tegner utviklingsgrafer. Appen har ikke server eller synkronisering i denne MVP-en. Data blir liggende i nettleseren på enheten, så bruk «Eksporter data» jevnlig for sikkerhetskopi. Sletting av nettleserdata kan fjerne appdata.

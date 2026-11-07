# Rulletekst 🎬 — Student Filmklubb Website

**Rulletekst** er et minimalistisk, responsivt nettsted for en studentfilmklubb, bygget med **Next.js 15 (App Router)**, **TypeScript** og **Payload CMS v3**.

Prosjektet er levert som en komplett lokal arkivmappe med ferdig oppsett, databasestrukturer og tilpasset Palace Skateboards-estetikk (helt på norsk).

---

## 📁 Prosjektstruktur

```text
rulletekst/
├── docker-compose.yml       # Docker-oppsett for lokal MongoDB
├── payload.config.ts        # Hovedkonfigurasjon for Payload CMS
├── src/
│   ├── app/
│   │   ├── (frontend)/      # Offentlig nettsted (UI)
│   │   └── (payload)/       # Admin Panel (/admin)
│   ├── collections/         # Databasestrukturer (Users, Media, Reviews, Events)
│   │   ├── Users.ts
│   │   ├── Media.ts
│   │   ├── Reviews.ts
│   │   └── Events.ts
│   └── styles/
│       └── globals.css      # CSS reset, variabler og Palace-estetikk
└── .env                     # Standard miljøvariabler for lokal kjøring
```

🚀 Slik kjører du prosjektet fra arkivet (For Sensor)
Pakke ut arkivet:
Pakk ut den innsendte ZIP-mappen på din lokale maskin.

Åpne terminalen i mappen:
Naviger til mappen rulletekst/ i terminalen din.

Installer avhengigheter (om nødvendig):

npm install

Start database og server:

Sørg for at Docker Desktop kjører, og start databasen:

docker compose up -d

Start deretter utviklerserveren:

npm run dev

Åpne i nettleseren:

Nettside (Frontend): http://localhost:3000

CMS Admin Panel: http://localhost:3000/admin (Første gang opprettes egen admin-bruker direkte igrensesnittet).

🏛 CMS Samlinger (Collections)
Prosjektet inneholder ferdigdefinerte skjemaer for:

Users: Brukere og forfattere med roller (admin / author) og avatarstøtte.

Media: Bildehåndtering og opplasting.

Reviews: Filmanmeldelser med integrert Faktaboks (tittel, regissør, årstall, terningkast 1–6).

Events: Visningskalender med tid, sted og arrangementsplakat.

# Rulletekst

Et norskspråklig nettsted for studentfilmklubben Rulletekst. Appen bruker Next.js App Router, TypeScript, Payload CMS og MongoDB. Kodeidentifikatorer og CSS-variabler er på engelsk; brukergrensesnittet og redaktørfeltene er på norsk.

## Kom i gang

1. Installer Node.js-versjonen som er angitt i `package.json`, og kjør `npm install`.
2. Kopier `.env.example` til `.env`. Sett `PAYLOAD_SECRET` til en lang, tilfeldig hemmelighet, og kontroller `DATABASE_URI`.
3. Start MongoDB lokalt eller med `docker compose up -d mongo`.
4. Start utviklerserveren med `npm run dev`.
5. Åpne `http://localhost:3000`. Payload-redaktørpanelet finnes på `/admin`.

## Verifisering

- `npm run lint` kjører ESLint.
- `npm run typecheck` kontrollerer TypeScript.
- `npm run test:int` kjører integrasjonstestene (krever MongoDB).
- `npm run test:e2e` kjører Playwright-testene (krever MongoDB for admin-testene).
- `npm run build` lager produksjonsbygget.

## Struktur

- `src/app/(frontend)/` inneholder offentlige sider for forsiden, anmeldelser, artikler, visninger og «Om oss».
- `src/components/` inneholder den delte layouten, navigasjonen og gjenbrukbare innholdsblokker.
- `src/collections/`, `src/globals/` og `src/blocks/` definerer Payload CMS-modellen.
- `src/styles/global.css` inneholder grunnstiler og felles designtokens.
- `src/app/(frontend)/styles.css` er ikke en del av appen; frontend-layouten importerer `src/styles/global.css`.

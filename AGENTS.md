# AGENTS.md

## What this is
"Nómina Bomberos": a Spanish-language payroll calculator / shift calendar for firefighters (Cartagena). The whole UI
is one hand-written, minified-style HTML file, `public/index.html`, originally built as a Claude artifact. It is served
statically (no build step). A Netlify Server provides a tiny sync API so every device sharing a sync code sees the same data.

## Layout
- `public/index.html` – the app. Script blocks: `engine` (payroll math), `seed` (default state `SEED`),
  `ui` (state `S`, persistence/sync, rendering), `ui2` (event handlers, export/import), `pwa` (registers `public/sw.js`), `navfix` (raises the fixed mobile tab bar above Netlify's floating badge iframe via
  the `--navB` CSS var), `bgpick` (per-device theme).
- `public/sw.js` – minimal network-first service worker (navigations only, never `/api`) required for Chrome "Install app"; the manifest `<link>` and meta tags MUST stay inside `<head>` or Chrome ignores the manifest and only offers a shortcut.
- `public/manifest.webmanifest`, `public/icons/` – PWA metadata and icons (white background, generated from the logo embedded in the header; separate `maskable` icons with extra padding; bump the `?v=` query when regenerating).
- `netlify/server/index.ts` – Netlify Server, `path: /api/*`. Only route: `/api/state` (GET / PUT).
- `db/schema.ts`, `db/index.ts`, `drizzle.config.ts` – Drizzle + Netlify Database. Migrations in `netlify/database/migrations/`.

## Sync model (non-obvious decisions)
- No accounts. Each device stores a random 20-char sync code in localStorage (`nominaSyncKey`) and sends it in the
  `x-sync-key` header. The server stores only `sha256("nomina-bomberos:" + normalizedKey)` as the row id.
- The whole state `S` is stored as one JSON text in `sync_states.data` with an integer `version`.
- Optimistic concurrency: PUT sends `{json, base}`; the update only succeeds when `version = base`. Otherwise the server
  returns 409 with the current state and the client adopts it (the rejected local copy is kept in localStorage under
  `nominaBomberosConflicto`). `base: 0` means "create".
- Clients poll `GET /api/state?v=<version>` every 4 s while visible (204 when unchanged), and on focus/online.
  Polling is skipped while a save is pending or an input in `#app` was edited in the last 15 s, so typing isn't interrupted.
- Joining a code (`#sync=CODE` link, QR, or typed) only switches if the code already has data on the server; the
  previous local state is kept in localStorage under `nominaBomberosAnterior`.
- The background theme (`nominaFondo`) is intentionally per-device and not synced.
- Calendar colors are user-customizable and synced: `S.colores = {gd,red,loc,ev,vac,cur: "#rrggbb"}` (added in migrate tv 9).
  `applyCols()` (called from `render()`) injects a `<style id="calCols">` that overrides the `--c-*` vars in both themes and
  sets a contrasting text color per type; types without a custom color keep the light/dark theme defaults.
- The QR code uses `qrcode-generator` loaded lazily from jsDelivr when the sync dialog opens; link/code work without it.

## Conventions
- Keep the app dependency-free and in one file; match the existing compact ES5-style code and Spanish UI copy.
- Any change to the shape of `S` must go through `migrate()` (bump `tv`) so old saved states keep working.
- Schema changes: edit `db/schema.ts`, then `npx drizzle-kit generate --name <snake_case>`; never apply migrations manually.

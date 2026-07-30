# Process Manual

A personal tool for building step-by-step process manuals (categories → processes → steps),
each step with a screenshot and click-to-highlight annotations. Deployed on Netlify.

## Structure

- `netlify/functions/api.ts` — the API, wrapped for Netlify Functions.
- `src/` — shared backend code: Express routes, the Netlify Blobs data layer, and the
  print/PDF HTML template.
- `client/` — React frontend: sidebar tree (categories/processes), step editor with
  drag-to-highlight annotations, print/export buttons.

Data (the whole manual tree, plus uploaded screenshots) is stored in **Netlify Blobs**, which
is provisioned automatically for your site — no separate database to set up.

## First-time setup

```bash
npm run install:all      # installs root + client dependencies
```

## Running locally

```bash
npm run dev
```

This runs `netlify dev`, which starts the React frontend and the API function together behind
one local URL (shown in the terminal, typically `http://localhost:8888`). Open that URL in a
browser.

> First time using the Netlify CLI on this machine? Run `netlify login` once beforehand.

## Deploying

1. `netlify link` (or connect this repo from the Netlify dashboard: **Add new site → Import an
   existing project**, pick this repo/branch). Netlify reads `netlify.toml` automatically, so no
   manual build settings are needed.
2. Push to the connected branch, or run `netlify deploy --prod` to deploy directly from your
   machine.
3. That's it — Netlify Blobs is available to the site automatically once deployed, so data and
   uploaded screenshots persist across deploys with no extra configuration.

## Exporting to PDF

There's no server-generated PDF — instead, each export button opens a print-styled page:

- **Export process to PDF** — the currently open process only.
- **PDF** button next to a category — that whole category.
- **Export entire manual** — every category/process/step, with a cover page and table of
  contents.

On that page, click **Print / Save as PDF** (or Ctrl/Cmd+P) and choose "Save as PDF" in the
print dialog. This was a deliberate choice over generating PDFs on the server: running a
headless browser inside a serverless function is slow to start and fragile to keep working, so
the print dialog is the more reliable path for a personal tool like this.

## Backups

Netlify Blobs is durable storage tied to your site, but it's still worth occasionally using
**Export entire manual** to keep a PDF copy somewhere of your own (e.g. a synced folder), in
case you ever need the content outside of Netlify.

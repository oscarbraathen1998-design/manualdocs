# Process Manual

An internal tool for building step-by-step process manuals (categories → processes → steps),
each step with a screenshot and click-to-highlight annotations, exportable to a professionally
styled PDF.

## Structure

- `server/` — Express + TypeScript API, SQLite storage (`server/data/manualdocs.sqlite3`),
  uploaded screenshots (`server/uploads/`), and PDF export (Playwright/Chromium).
- `client/` — React + Vite frontend: sidebar tree (categories/processes), step editor with
  drag-to-highlight annotations, PDF export buttons.

## First-time setup

```bash
npm run install:all           # installs server + client dependencies
npx playwright install chromium --prefix server   # downloads the browser used for PDF export
```

## Running locally

```bash
npm run dev
```

This starts the API on `http://localhost:4000` and the frontend on `http://localhost:5173`
(the frontend dev server proxies `/api` and `/uploads` to the API). Open
`http://localhost:5173` in a browser.

## Data & backups

Everything you enter is stored in `server/data/manualdocs.sqlite3` plus the image files in
`server/uploads/`. Back up both folders together (they're excluded from git via `.gitignore`
since they're runtime data, not source code).

## Exporting

- **Export process to PDF** — the currently open process only.
- **PDF** button next to a category — that whole category.
- **Export entire manual** — every category/process/step, with a cover page and table of
  contents.

## Deploying beyond your own machine

This currently runs as a plain Node app with no login — fine for a single machine on a trusted
network. If you want it reachable by others (e.g. deployed to a server), it needs an auth layer
added in front of it first; ask your development contact for that before exposing it publicly.

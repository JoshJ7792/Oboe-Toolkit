# Oboe toolkit

A reference site for oboists: orchestral excerpts, solo repertoire, audition lists, a deadline calendar and an oboe repair page. Built with [Next.js](https://nextjs.org) and TypeScript.

## Run it

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Before you push, run `npm run lint`, `npm run typecheck` and `npm run build`.

## Where things are

- `app/` has one folder per section. `app/deadlines.ics/` is the calendar feed people subscribe to, made from the audition data at build time.
- `components/` has the pieces that several pages share.
- `lib/` loads the data (`data.ts`), handles dates and calendar files (`calendar.ts`) and keeps the practice list (`practice-list.ts`).
- `data/` holds the content: `excerpts.json`, `repertoire.json` and `audition-packets.json`. `data/SCHEMA.md` lists every field.

Every page is made at build time, so new content appears after the next deploy. `npm run build` checks the data first and stops if something is wrong.

`node scripts/import-content.mjs <folder>` copies newly gathered content into `data/`.

## What stays out of this repository

The repository is public, so it holds no sheet music images and no audition packet PDFs. Pages link to the sites that host them. Images can go in `public/sheet/` once the edition and rights of each one are confirmed. `.gitignore` keeps that folder and all PDFs out until then.

# Oboe toolkit

A reference site for oboists: orchestral excerpts, solo repertoire, audition lists, a deadline calendar and an oboe repair page. Built with [Next.js](https://nextjs.org) and TypeScript.

## Run it

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Before you push, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.

## Where things are

- `app/` has one folder per section. `app/deadlines.ics/` is the calendar feed people subscribe to, made from the audition data at build time.
- `components/` has the pieces that several pages share.
- `lib/` loads the data (`data.ts`), handles dates and calendar files (`calendar.ts`) and keeps the practice list (`practice-list.ts`).
- The random buttons on the excerpts and repertoire pages play anything whose `recordings` include a YouTube video or a Spotify track.
- `images/oboe.webp` is [Yamaha’s photo of its YOB-831](https://commons.wikimedia.org/wiki/File:Yamaha_Oboe_YOB-831.tif) with the background removed. Photo and cut-out are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), so keep the credit on the home page.
- `data/` holds the content: `excerpts.json`, `repertoire.json` and `audition-packets.json`. `data/SCHEMA.md` lists every field.

Every page is made at build time, so new content appears after the next deploy. `npm run build` checks the data first and stops if something is wrong.

`node scripts/import-content.mjs <folder>` copies newly gathered content into `data/`.

## Add solo repertoire from a list

Put the list in a text file. Any of these work, and headings such as `Concertos` or `Sonatas` set the type:

```
Concertos
Mozart: Oboe Concerto in C major, K. 314
Strauss, Richard - Oboe Concerto (1945)

Telemann:
 - Fantasia No. 1 in A major
```

Two columns pasted from a spreadsheet, composer then title, work too.

1. `npm run add-repertoire -- list.txt` shows which pieces are new, already here, possibly here under another name, or unreadable. It changes nothing.
2. Add `--save` to keep the new pieces as drafts in `data/repertoire-drafts.json`. The site doesn't show drafts.
3. Fill in each draft. It needs a composer, title, `category`, `period` and at least one source that was actually opened. If it has `maybeSameAs`, compare the two pieces, then delete that line or the draft.
4. `npm run add-repertoire -- --publish` moves the finished drafts to `data/repertoire.json` and says what the rest still need.

## What stays out of this repository

The repository is public, so audition packet PDFs stay out, and `.gitignore` blocks them. Pages link to the sites that host them.

A sheet music image can go in `public/sheet/` only once its edition is identified and its rights are confirmed. Its entry in `excerpts.json` then has `"imageCleared": true`. The import script skips every other image, and the build fails if one gets in. An excerpt can have several images: those from the same edition show together, in the order they are listed.

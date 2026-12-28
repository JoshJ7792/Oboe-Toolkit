# Oboe toolkit

A reference site for oboists: orchestral excerpts, solo repertoire, audition lists, a deadline calendar and a 3D oboe with fingerings and adjustment screws. Built with [Next.js](https://nextjs.org) and TypeScript.

## Run it

You need Node.js 20.9 or later, or 22.18 or later to run the tests.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Before you push, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.

## Where things are

- `app/` has one folder per section. `app/deadlines.ics/` is the calendar feed people subscribe to, made from the audition data at build time.
- `components/` has the pieces that several pages share.
- `lib/` loads the data (`data.ts`), handles dates and calendar files (`calendar.ts`) and keeps the practice list (`practice-list.ts`).
- `components/player-dock.tsx` is the player in the corner. It keeps going between pages, and starts at the solo when the recording has a start time. Visitors can shrink it and drag it to another corner (`lib/player-place.ts`, `lib/use-drag-to-corner.ts`). YouTube requires it to stay visible, uncovered and at least 200 by 200 pixels, and Spotify's player can't be covered either, so the small version still shows them.
- `app/auditions/mock/` is the mock audition. `lib/mock-audition.ts` makes the long list, draws each round from it and decides where the panel stops the player. The address holds the list and the draw, so the same address gives the same audition.
- The random buttons on the excerpts and repertoire pages play anything whose `recordings` include a YouTube video or a Spotify track.
- `images/oboe.webp` is [Yamaha’s photo of its YOB-831](https://commons.wikimedia.org/wiki/File:Yamaha_Oboe_YOB-831.tif) with the background removed. Photo and cut-out are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), so keep the credit on the home page.
- `public/oboe/` is the 3D oboe on the page called The Oboe (`/repair`), a [model by WarderiiK](https://sketchfab.com/3d-models/oboe-howarth-conservatoire-s20c-instrument-bfa1bb7fd7ef4f7c9d3c843f481a38c8) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), so keep the credit on that page. `app/repair/spots.ts` says where each screw sits on it, `app/repair/keys.ts` where each key is, and `app/repair/fingerings.ts` which keys each note uses.
- `data/` holds the content: `excerpts.json`, `repertoire.json` and `audition-packets.json`. `data/SCHEMA.md` lists every field.

Every page is made at build time, so new content appears after the next deploy. `npm run build` checks the data first and stops if something is wrong.

`node scripts/import-content.mjs <folder>` copies newly gathered content into `data/`.

## Score library

`/scores` lists complete parts and scores, and the same files appear on their excerpt and repertoire pages. `data/scores.json` describes them. The PDFs, about 640 MB, are too big for this repository, so they live in file storage with a public address.

- Set `SCORES_URL` on the host to that address, such as `https://scores.example.com`, then redeploy. Until then, the pages link to IMSLP.
- To see them on your own computer, put the PDFs in `public/scores/` (Git ignores them) and run `SCORES_URL=/scores npm run dev`.
- `node scripts/check-scores.mjs <folder or address>` checks that every file is there and complete. Run it after each upload.

A file belongs here only when someone has opened it, its edition is known, and it is in the public domain in the United States or its license allows a site that earns money to host it.

## Lessons

`/lessons` lists the teachers in `data/teachers.json`, and each has a page with a request form. A teacher with `"draft": true` shows only in `npm run dev`, or in a build made with `SHOW_DRAFTS=1`. A draft's form sends nothing: it shows the email the teacher would get. While every teacher is a draft, the public site has no Lessons link.

The form emails the teacher through [Resend](https://resend.com), and the reply goes straight to the person who asked. The site doesn't store requests. Set these on the host, never in the repository, then redeploy:

- `RESEND_API_KEY`
- `LESSONS_FROM`, an address on a domain verified in Resend, such as `Oboe toolkit <lessons@example.com>`
- `LESSONS_TO_` and the teacher's id in capitals with underscores, such as `LESSONS_TO_KYLE_CHO`: where that teacher's requests go

Until all three are set, a published teacher's page says requests aren't open yet.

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

## Confirm where the solos start

`npm run confirm-starts` opens a page on your own computer, at http://localhost:4321. It isn't part of the site.

1. It plays each recording from the best guess so far, least certain first. Press **The oboe enters** (or the letter O) when the solo starts. It saves 2 seconds before that and goes on to the next one.
2. Sign in to Spotify in the same browser first, or Spotify only plays short clips.
3. Stop whenever you like. The browser remembers your answers. **Copy my times** gives one block of text with a line for each: the piece, `youtube` or `spotify`, the recording's id and the seconds.

The times go in `youtubeStart` and `spotifyStart`, with `"confirmed"` as the status. `data/SCHEMA.md` has the details.

## What stays out of this repository

The repository is public, so audition packet PDFs stay out, and `.gitignore` blocks them. Pages link to the sites that host them.

A sheet music image can go in `public/sheet/` only once its edition is identified and its rights are confirmed. Its entry in `excerpts.json` then has `"imageCleared": true`. The import script skips every other image, and the build fails if one gets in. An excerpt can have several images: those from the same edition show together, in the order they are listed.

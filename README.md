# BeyondOboe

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
- `app/festivals/` lists summer festivals and camps, the oboists who teach at them (`/festivals/teachers`) and a member's saved list (`/festivals/plan`). `lib/festival-plan.ts` sets the saved list out as one document, which people paste into Google Docs or download for Word. `data/festivals.json` holds teachers, dates and costs, and `data/festival-teachers.json` the teachers' names. Deadlines and repertoire stay in `audition-packets.json`, so they are kept in one place.
- `lib/logo.ts` has the logo and the site's name. The header, footer, home screen icon and shared-link picture are drawn from it; `app/icon.svg` is the browser tab's icon.
- `components/player-dock.tsx` is the player in the corner. It keeps going between pages, and starts at the solo when the recording has a start time. Visitors can shrink it and drag it to another corner (`lib/player-place.ts`, `lib/use-drag-to-corner.ts`). It plays YouTube only (`lib/youtube.ts`), which requires it to stay visible, uncovered and at least 200 by 200 pixels, so the small version still shows the video. Spotify gives short clips to anyone who isn't signed in to it, so Spotify recordings are links. `lib/playback.ts` tells the rest of the page what is playing and at what time.
- `app/auditions/mock/` is the mock audition. `lib/mock-audition.ts` makes the long list, draws each round from it and decides where the panel stops the player. The address holds the list and the draw, so the same address gives the same audition. The sheet music comes from the cleared images in `excerpts.json`: an oboe part if there is one, then a full score, then a reduction. A new part image shows up here by itself. Start its label with "Oboe 1 part", "Oboe 2 part" or "English horn part", so each player gets their own page. `part` in `excerpts.json` decides which list an excerpt is in. When a list leaves English horn up to the player, the page asks first.
- The random buttons on the excerpts and repertoire pages play anything whose `recordings` include a YouTube video.
- `images/oboe.webp` is [Yamaha’s photo of its YOB-831](https://commons.wikimedia.org/wiki/File:Yamaha_Oboe_YOB-831.tif) with the background removed. Photo and cut-out are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), so keep the credit on the home page.
- `public/oboe/` is the 3D oboe on the page called The Oboe (`/repair`), a [model by WarderiiK](https://sketchfab.com/3d-models/oboe-howarth-conservatoire-s20c-instrument-bfa1bb7fd7ef4f7c9d3c843f481a38c8) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), so keep the credit on that page. `app/repair/spots.ts` says where each screw sits on it, `app/repair/keys.ts` where each key is, and `app/repair/fingerings.ts` which keys each note uses.
- `components/stand.tsx` is the full-screen reader for sheet music, with pages that turn by swipe, tap, arrow keys or a page-turn pedal. `lib/stand-layout.ts` decides which scans share a page and whether two pages fit side by side, and keeps them clear of the player. It opens scans from `public/sheet/` and, through [PDF.js](https://mozilla.github.io/pdf.js/) (`lib/pdf.ts`), any PDF this site can reach. `scripts/copy-pdfjs.mjs` copies the files PDF.js needs to `public/pdfjs/`.
- `data/` holds the content: `excerpts.json`, `repertoire.json` and `audition-packets.json`. `data/SCHEMA.md` lists every field.

Every page is made at build time, so new content appears after the next deploy. `npm run build` checks the data first and stops if something is wrong.

`node scripts/import-content.mjs <folder>` copies newly gathered content into `data/`.

## Score library

`/scores` lists complete parts and scores, and the same files appear on their excerpt and repertoire pages. `data/scores.json` describes them. All the PDFs together, about 640 MB, are too big for this repository. The complete parts, 48 files and 71 MB, are in `public/scores/` and open on the site. The full scores, and the parts of Albinoni’s Op. 7 (130 MB), link to IMSLP until there is file storage with a public address.

- Set `SCORES_URL` on the host to that address, such as `https://scores.example.com`, then redeploy. All files then open from there, the parts too, so upload everything.
- The storage has to let the site read the files, or they only open in a new tab: allow `GET` requests from the site's address with the `Range` header (a CORS rule), and expose `Content-Range`, `Content-Length` and `Accept-Ranges`.
- On your own computer, `npm run dev` finds the PDFs in `Downloads/IMSLP`, copies them to `public/scores/` (Git ignores it) and opens them from there. Files it can't find link to IMSLP. For another folder, run `node scripts/find-scores.mjs <folder>` first.
- `node scripts/check-scores.mjs <folder or address>` checks that every file is there and complete. Run it after each upload.

Git ignores PDFs, so that none is published by accident. To add a cleared part, use `git add -f public/scores/<file>`. Files stay in the history of a public repository for good, so keep it to small ones that won’t change.

A file belongs here only when someone has opened it, its edition is known, and it is in the public domain in the United States or its license allows a site that earns money to host it.

## The site's address

The site is at https://www.beyondoboe.com. Vercel tells each build which domain the project has (`lib/site.ts`), so after adding or changing the domain in Vercel, redeploy. Link previews, `/sitemap.xml` and the address search engines see then follow. `beyondoboe.com` redirects to `www.beyondoboe.com`.

## Lessons

`/lessons` asks a few questions and suggests teachers from `data/teachers.json` (`lib/match-teachers.ts` has the rules). Each teacher has a page with a request form, which starts with those answers. A teacher with `"draft": true` shows only in `npm run dev`, or in a build made with `SHOW_DRAFTS=1`. A draft's form sends nothing: it shows the email the teacher would get. While every teacher is a draft, the public site has no Lessons link.

The form emails the teacher through [Resend](https://resend.com), and the reply goes straight to the person who asked. The site doesn't store requests. Set these on the host, never in the repository, then redeploy:

- `RESEND_API_KEY`
- `LESSONS_FROM`, an address on a domain verified in Resend, such as `BeyondOboe <lessons@example.com>`
- `LESSONS_TO_` and the teacher's id in capitals with underscores, such as `LESSONS_TO_KYLE_CHO`: where that teacher's requests go

Until all three are set, and the privacy page and terms are public, a published teacher's page says requests aren't open yet.

To try real sending before any of that, use a free Resend account of your own. Add these lines to `.env.local` in this folder, which Git ignores, then run `npm run dev` and send a request from http://localhost:3000/lessons:

```
RESEND_API_KEY=your key
LESSONS_TEST_TO=the address you signed up to Resend with
```

While they are set, every request goes to that address and none goes to a teacher. This works only in `npm run dev`; a built site ignores `LESSONS_TEST_TO`. If a test fails, the terminal shows Resend's reason.

Each visitor can send 3 requests an hour, and each teacher gets at most 20 an hour (`lib/request-limit.ts`). The counts are kept in the server's memory, so they are looser on a host that runs several copies of the site. Before the form opens, also add a rate limit rule for `POST` requests to `/lessons/` in the host's firewall. If the host isn't Vercel, check that it sets `x-real-ip` or `x-forwarded-for` itself, or a visitor can fake an address.

## Accounts

People can sign in through [Clerk](https://clerk.com). Without Clerk's keys the site works as before, with no sign-in button and nothing loaded from Clerk.

To try it on your computer, make a test app. It needs no Clerk account:

1. In an empty folder outside this repository, run `npx clerk@latest init --accountless --starter --framework next --name oboe-test`.
2. Copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the new project's `.env.local` into an `.env.local` file here. Git ignores that file. The secret key must never be committed.
3. Run `npm run dev`. To sign up without a real mailbox, use an address such as `me+clerk_test@example.com` and the code `424242`.

Running `clerk init` in this repository would overwrite our own set-up, which is why it goes in another folder.

- `lib/accounts.ts` decides whether accounts are open. They need the keys, and like the lesson form they wait until the privacy page and terms are public.
- `lib/age.ts` holds the lowest age, 16. [Clerk's terms](https://clerk.com/legal/standard-terms) don't allow details of anyone younger without proof that a parent agreed. The sign-up page asks for a month and year of birth and saves neither. The sign-in page can't create accounts, so it doesn't skip the question.
- `proxy.ts` lets server code ask who is signed in. It doesn't protect any page by itself.

Before real people sign up:

1. Host the site on a domain you own. Clerk's live keys [need one](https://clerk.com/docs/guides/development/deployment/production).
2. Make a Clerk account, claim or create the app there, and set its live keys on the host. For "Continue with Google", add Google credentials of your own.
3. In Clerk's dashboard, turn on [consent to the terms and privacy page](https://clerk.com/docs/guides/secure/legal-compliance), and keep "Allow users to delete their accounts" on.
4. Clerk also hosts its own sign-up page, which doesn't ask for an age. Point its sign-up path to ours in the dashboard's Paths settings.

## Membership

`/membership` says what members get, and `/auditions/prep` holds it: a day-by-day plan, their own lists and a record of their mock rounds. `/festivals/plan` holds their festival list and its document. Until accounts are open, the festival pages show no list. Mock auditions, the festival pages, scores, parts and recordings stay free. YouTube and Spotify don't allow charging for recordings.

- `lib/membership.ts` has the plan's key (`member`), its price and the length of its free trial. Clerk's dashboard decides what people pay, so change both together.
- `lib/prep.ts` has every change a member can make, and `app/auditions/prep/saved/route.ts` checks on the server that the person is a member before saving one. `lib/prep-plan.ts` sets out the days.
- What members save is kept in their private metadata at Clerk, which holds 8 KB for each person. That saves running a database, but old rounds are dropped when it fills up. To move to a database later, change where that route reads and writes.
- To give one person a free membership with no end, set `{"member": true}` as their public metadata in Clerk's dashboard.
- To give testers a free membership, set `PROMO_CODES` on the host, such as `EXAMPLE-CODE=60, OTHER-CODE=365`: each code, then how many days it gives. People type theirs on `/membership`. It needs no card, no Stripe account and no Clerk Billing. A code has 6 to 30 letters, numbers and hyphens, and each person can use it once. Take a code out and redeploy to stop new people using it: those who have used it keep their days. Never put a real code in this public repository. Who used which one is in their public metadata at Clerk.
- Clerk has [promo codes](https://clerk.com/docs/guides/billing/discounts) of its own, for money off at checkout. Those go in the checkout's own box and, on the live site, need the Stripe account.

To try paying with test cards, Clerk needs an account that owns the test app:

1. Run `npx clerk@latest auth login` in the test app's folder, or open its claim link.
2. In Clerk's dashboard, turn on [Billing](https://clerk.com/docs/nextjs/guides/billing/for-b2c), use the shared test gateway, and add a plan for users with the key `member` at $4.99 a month and a 3-day free trial.
3. Add `CLERK_BILLING=1` to `.env.local` and restart.

Real payments also need a Stripe account in the owner's legal name, a refund rule in the terms, and the steps under Accounts.

## Newsletter

`/newsletter` has one button to get the newsletter and to stop it, and the sign-up page has a box for it that starts empty. Both need accounts, so the page is hidden until those are open. **Nothing sends it yet.** The site only records who asked.

- The choice is kept with each account at Clerk, as `newsletter` in the person's unsafe metadata: the time they asked, or nothing. `lib/newsletter.ts` reads and writes it. "Unsafe" means people can change their own from the browser.
- To make the mailing list, go through the app's users with Clerk's backend API and keep those for whom `wantsNewsletter(user.unsafeMetadata)` is true and whose main address is verified. Make it afresh for each issue, so nobody who left gets one.

Before the first issue:

1. Verify a domain you own with the company that sends it, such as Resend, and name that company on the privacy page.
2. Put a link in every issue that stops it in one step without signing in, and have it clear `newsletter` at Clerk too. The privacy page promises this, and [US law](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) requires a working way out.
3. Put a postal address in every issue, which the same law requires. A PO box counts.
4. Turn off tracking of opens and clicks, or describe it on the privacy page.

## Privacy page and terms

`/privacy` and `/terms` are drafts, so only `npm run dev` or a build made with `SHOW_DRAFTS=1` shows them. YouTube and Spotify both require them of a site that uses their players, so finish them before the site goes public:

1. Have a lawyer read both, and update the text. It has to stay true: change it whenever the site starts to collect, send or keep something new.
2. Set `SITE_OWNER` (the legal name of whoever runs the site), `SITE_CONTACT_EMAIL` and `SITE_STATE` (whose law applies) on the host, never in the repository.
3. In `lib/legal.ts`, set `DRAFT` to `false` and `EFFECTIVE` to the date, then redeploy.

`RIGHTS.md` records where every image, model and font came from and why the site may use it.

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

## The highlighted line in full scores

`data/oboe-staves.json` says where the player's own line is on each full score page, by image file name, so that the excerpt pages and the full-screen reader can colour it. Each line of music is `[left, right, top at the left end, top at the right end, height]`, in thousandths of the page's width and height, since many scans lean a little. The marks belong to one exact crop: if an image is cropped again, mark it again. `npm run check-data` lists the score pages that have no marks yet; they show without colour. Piano reductions have no oboe line, so they are left out.

## The bar that follows a recording

While a timed recording plays, a bar moves over the printed music, in the page and in the full-screen reader, which also turns the page or scrolls. Two lists in `data/follow.json` meet at the bar numbers: `lines` says where each beat is printed, by image file name, and `excerpts` says when each beat is heard, by recording. A recording is named by its YouTube id or by the address of its sound file. `lib/follow.ts` explains the shape, and `npm run check-data` checks it. Like the highlight, `lines` belongs to one exact crop of an image.

- `public/follow/` holds sound files of our own. The repository is public, so only recordings that are free of copyright belong there. The first ones are Musopen's, by the Czech National Symphony Orchestra.
- Their times were measured by a program that compares the notes in the score with the sound. Nobody has checked them by ear yet.
- YouTube's sound can't be measured this way, so those recordings are timed by hand. Open `/timing/<excerpt id>` (nothing links to it), play a recording and tap each bar line. The same page corrects times that are already there. Times stay in that browser until someone presses "Copy the times", saves the copied line in a file, and runs `npm run add-bar-times -- times.txt`.
- An excerpt appears on `/timing` once its pages are in `lines`.

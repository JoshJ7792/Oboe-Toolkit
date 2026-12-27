# Oboe toolkit

A reference site for oboists: orchestral excerpts, solo repertoire and audition packets.

It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it, including GitHub Pages.

- `data/` holds the content: `excerpts.json`, `repertoire.json`, `audition-packets.json`
- `js/repair.js` and `css/repair.css` are the oboe repair page
- `js/site.js` draws the pages, `css/site.css` styles them
- `data/SCHEMA.md` lists every content field

Run it locally with `python3 -m http.server` and open http://localhost:8000.
`deadlines.ics` is a calendar people can subscribe to. Rebuild it after changing auditions with `node scripts/build-calendar.mjs`.
Check the content after editing it with `node scripts/check-data.mjs`.

## What stays out of this repository

The repository is public, so it holds no sheet music images and no audition packet PDFs. Pages link to the sites that host them. Images can go in `data/sheet/` once the edition and rights of each one are confirmed. `.gitignore` keeps that folder and all PDFs out until then.

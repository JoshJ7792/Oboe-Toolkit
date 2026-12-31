# Content fields the website reads

Each file is one JSON array. Leave out any field you can't verify: the site hides missing fields, so never guess to fill one.
`id` is lowercase letters, digits and hyphens, unique, and never changes once used. It becomes the page address.
Every URL should be one you opened. Links go to the page that hosts the file (for example the IMSLP work page) unless the direct file is stable.

## excerpts.json  (one record per excerpt, not per work)
- id*, composer* ("Johannes Brahms"), work* ("Violin Concerto in D major, Op. 77"), movement ("II. Adagio"), year (number)
- name: short nickname if a work has several ("Opening solo")
- instrument*: "oboe" | "english horn" | "oboe d'amore"
- part: "Oboe 1"
- location: "mm. 3-32" or "Rehearsal A to B"
- tempo: "Adagio, eighth = 72", key: "F major", meter: "2/4"
- frequency: "core" | "common" | "occasional"
- skills: short lowercase tags, reused across records: "legato line", "long phrases", "articulation", "low register", "high register", "intonation", "rhythm", "finger technique", "soft dynamics", "endurance", "colour"
- context: 1-3 sentences: what is happening in the music and the orchestra around the solo
- focus: array of short strings, what a panel listens for or how to practise it
- music: array of {kind*: "part" | "score" | "reduction", label*, url, image, imageAlt, source, rights}
    image = path of a PNG/JPEG/WebP under content/, e.g. "sheet/brahms-violin-concerto.png". Public domain scans only; say so in `rights`.
    imageCleared = true only once the edition is identified and its rights are confirmed. The public site leaves out every other image.
- recordings: array of {performers* ("Berlin Philharmonic / Karajan"), oboist, year, url, start ("9:14"), note (why it is worth hearing),
    spotifyUrl (open.spotify.com track or album, shown as a link only), spotifyUnconfirmed (true if it may be another edition),
    linkOnly (true if YouTube's player refuses the video outside YouTube, so the site links to it)}
    The site plays YouTube only. Every excerpt and piece needs a video that holds the whole movement or piece where there is one.
    Check its length and that it plays on other sites in YouTube's own player before adding it.
    youtubeStart, spotifyStart: whole seconds where the solo starts, or the first passage if there are several. 0 is valid. Leave out if unknown.
    youtubeStartStatus, spotifyStartStatus: "confirmed" (someone heard it), "published" (a source states it) or "estimated" (the site says so)
    youtubeStartFrom, spotifyStartFrom: a short sentence on where the time came from, shown only in the confirming tool. `start` is the older form of youtubeStart.
- strategies: array of {point*, who*, sourceTitle*, url*, time or page}   <- exercises from published sources, shown as "How to practice it"
- pitfalls: same fields   <- teachers' advice, shown as "Advice from teachers", grouped by person, so keep each person's points together
    time is a moment in a video ("9:07"), page is printed page numbers ("p. 33"). Every point needs a real, named source: never Claude's own ideas.
- listCount: number of the 16 surveyed audition lists that ask for it
- unverified: array of short notes on details not confirmed; checked: date
- music items may also have fileUrl (direct PDF) and imslp (file number)
- sources: array of {title*, url*}

## follow.json  (where bars are printed, and when they are heard)
- lines: by image file name, a list of lines of music: top, bottom (thousandths of the page's height), from (first bar number), bars (for each bar, the place of each beat in thousandths of the page's width), end
- excerpts: by excerpt id
  - recordings: our own sound files, each a recording as in excerpts.json plus audio (its address, "/follow/...mp3") and passage (the bars it plays)
  - timings: by YouTube video id or sound file address, a list of stretches: from, bars (for each bar, the second each beat is heard), end. A repeat or a cut starts another stretch. An upbeat is bar 0.
- Tapped times come from /timing/<excerpt id> and go in with `npm run add-bar-times`.

## repertoire.json  (one record per piece)
- id*, composer*, dates ("1756-1791"), title*, year (number) or yearText ("c. 1715")
- category*: "concerto" | "sonata" | "solo" | "with piano" | "chamber" | "english horn"
- period*: "baroque" | "classical" | "romantic" | "20th century" | "contemporary"
- forces: "oboe and strings", key, movements (array of strings), minutes (number)
- level: "intermediate" | "advanced" | "professional"
- note: one or two sentences, why it matters or what it asks of the player
- unverified: array of short strings naming details not yet confirmed ("composer dates")
- scoreUrl, scoreSource ("IMSLP"), recordings (same shape as above), sources
    in repertoire.json, `url` may also be a Spotify album (when no single track link was found), and `unconfirmed`: true means the performers or the piece need checking

## scores.json  (one record per PDF in the score library)
- Made from score-library.json by scripts/import-content.mjs: only files that arrived, were opened and may be hosted
- imslp* (file number), file* ("brahms-symphony-1-oboe-1.pdf"), kind*: "part" | "score", label* ("Oboe 1"), pages*, bytes*
- for*: ids of the excerpts or the piece it holds, all from one work
- edition* ("N. Simrock, 1877" or "modern edition by Yoshio Sakurai"), url* (its IMSLP page)
- license: address of the Creative Commons license. Needed for every modern edition, and only BY, BY-SA and CC0 are allowed

## teachers.json  (one record per teacher)
- id*, name*, draft (true until the teacher has approved the page; the public site leaves drafts out)
- online (true if they teach online), areas (array of where they teach in person: "Maryland", "New York City"). At least one of the two.
    An area only, never an address. Spell it the same way for every teacher, because the page groups by it
- Needed before `draft` can go: headline (one line), about (array of paragraphs), photo (path in public/, "teachers/kyle-cho.jpg"), photoAlt,
    levels (array, any of "Beginner", "Intermediate", "Advanced", "Pre-professional", "Professional"), availability ("Weekday evenings, Eastern time"), price ("$60 for 60 minutes")
- sellsReeds (true or false, only once the teacher has said)
- summary (one sentence on the lessons), teaching (array of paragraphs, in the teacher's own words), areaNote ("In person near Juilliard")
- background (array of short strings: training, positions, prizes), helpsWith (array), firstLesson (any offer on the first lesson), clipUrl, clipTitle
- Only what the teacher sent. No email address or phone number: the build stops if it finds one

## audition-packets.json  (one record per audition or festival per year)
- id*, organization*, kind*: "orchestra" | "festival" | "youth orchestra" | "school"
- position ("Second Oboe / English Horn"), year* (number), season ("2026-27"), date ("2027-03-14"), deadline ("2027-01-20")
- endDate: last day of an audition that starts on `date`
- deadlineTime ("23:59"), deadlineZone ("America/New_York", only when the organization states one)
- moreDates: array of {type*: "deadline" | "recording" | "audition", date*, endDate, label, time, zone}
- missingDates: array of strings for dates not posted yet ("Audition date"); datesUrl: page where the dates were read
- place ("Victoria, BC, Canada"), pageUrl, packetUrl (the PDF), 
- repertoire: array of {composer, work*, detail ("II, opening to m. 32"), type: "solo" | "excerpt", (excerptIds, relatedIds and repertoireId are added by site/scripts/import-content.mjs)}
- separateLists: true when the oboe and the English horn are separate auditions with their own lists. A piece counts as optional when its detail says "(optional)" or "Optional". The site asks before it includes either.
- a detail starts with the part when the list names one: "Oboe 1: ", "Oboe 2: ", "English horn: " or "English horn (optional): "
- notes, checked ("2026-12-27")

## festivals.json  (one record per summer festival or camp per year)
- id*, name*, place*, pageUrl*, checked*
- entry*: "open" (no audition) | "application" (references or an application, a recording only if asked) | "audition"
- start, end ("2027-06-11"): the days it runs. datesNote: anything those two can't say, such as "Mid-May to June 13"
- missing: array of strings for what isn't posted yet ("Dates"), so the site can say so
- cost*: one short line for lists. Say what it includes ("$780 with room and meals"), and never carry over an older year without saying which
- costs: array of [name, amount], costNote, costUrl
- tuitionFree: true only when the festival says tuition is covered or none is charged
- ages, under18 (true if it takes players under 18), about
- teachers: array of {id* (from festival-teachers.json), season (the year their page names, left out if it gives none), note ("Co-director")}
- teachersNote, teachersUrl: where the teachers are listed
- auditionIds: records in audition-packets.json that hold its deadlines and repertoire. Dates and lists live there, never here as well
- dates (same shape as moreDates), apply (how to get in): for festivals without an audition record

## festival-teachers.json  (one record per person who teaches at a festival)
- id*, name*, role ("Principal Oboe, The Cleveland Orchestra"): only as a page you opened gives it. Not the same people as teachers.json, who give lessons through this site

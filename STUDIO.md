# The Studio

The Studio is this site's editor: one place to write the
toolbox and the site's own pages, with a GitBook-style interface and
nothing in between you and the published site. It was made for
neoflix.care, whose pages are the examples here; where this guide names a
page your site doesn't have, skip it.

- **Online:** your site's address with `/studio/` behind it — sign in with Google (no
  GitHub account needed) or with GitHub.
- **On a computer with this repository:** `cd website && npm run studio`
  (no sign-in; saves go straight into your local copy).

It knows the site: which words stand on which page, where each paper's
citation lives, and how the toolbox's markdown is written — so an edit in
the Studio produces the same small change a careful person would have made
by hand.

---

## How working in the Studio feels

| | |
|---|---|
| **Live** | What the site shows now. The green **Live** pill in the top bar means you are looking at it. |
| **Change request** | A set of edits waiting for review. Start editing anything while on Live and the first save opens one automatically (you can also start one from the pill). Nothing in a change request is public until it is merged. The Studio names it and describes it for you from what changed — “Toolbox: edit “Obtain consent”; Publications: reorder the page”, then a short list per area (pages added, moved or renamed, words added and removed, headings, which section's title went from what to what) — and keeps that list up to date with every save. Give it a title of your own and the Studio stops renaming it; anything you write in the description stays above the list. |
| **Saving** | Edits are kept in your browser the moment you type (they survive a closed tab), and saved every few seconds — or press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>S</kbd>. Every save is one entry in the page's history. |
| **Merging** | **Merge** publishes a change request. Netlify rebuilds the site; it is live a minute or two later. |
| **The same words, twice** | If someone published a change to words you changed too, the Studio shows both versions and you choose which stays, or both where they don't touch. The rest is put together by itself. You can go on editing afterwards; nothing is live until you merge. |
| **Two people on one page** | If a colleague saved the page you are typing in, your save keeps both: what each of you changed elsewhere on the page goes in together, and you see their words appear. Only where you both changed the same sentence does the Studio ask: theirs, yours, or both where they don't touch. |
| **Preview** | Two, plus the change request's own. The **eye** button puts the page **beside the editor, on the site itself**: the real site in a frame, showing your working version as you type — the toolbox without its side navigation (the Studio's page tree is that), the homepage, /neoflix and /publications with their videos as still frames. Draw it as a laptop, a tablet or a phone (each at its real size, shrunk to fit — the line breaks are a reader's), or, for the toolbox, at full size in the pane. A link clicked in it opens that page in the Studio. The **window** button opens the same thing **in a browser tab**: the real address, the navbar, the navigation, search, previous/next, playing videos — and the phone layout if you narrow the window. Drag the line between the editor and the frame to make either wider (double-click it for half and half); the Studio remembers the width. The fold button beside the close button tucks the frame into a slim strip on the right, still loaded, and a click on the strip brings it back at once; after closing it, a small tab on the right edge (or the eye in the top bar, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>⇧</kbd> <kbd>P</kbd>) opens it again. Both follow you: type and they change, open another page and they turn to it. Nothing is published by them — the tab says so in its corner — and they only work in the browser the Studio is open in. And every change request gets a complete preview copy of the site from Netlify, which is the one to send to someone else; **Open preview** appears on the change request when it is ready. |
| **A Word file** | *From a Word file*, under the toolbox's **+**, in a page's menu and in the palette: a `.docx` becomes a page, or a page for each chapter under a first one. Headings, lists (step numbers go on after an interruption), tables, links, notes, pictures and captions come along; numbers typed before headings don't, as the site counts. Raised and lowered figures become characters (10⁶, SpO₂). Text hidden in Word, deleted text and comments stay out. What can't come along is marked on the page and listed before anything is made. The file is read in the browser and goes nowhere (`core/wordFile.js`, `components/WordDialog.jsx`; the reader is `mammoth`, loaded when someone opens the dialog) |
| **To Word** | *Save as a Word file*, in a page's menu and in the palette: the page as it stands now, unsaved words included, for a colleague who reads and corrects in Word. Real headings, lists and tables, its pictures, links to the site, the page's address and the day at the top, and *track changes* on. A map, a film or a file to download becomes a line that says so. Made in the browser (`core/toWord.js`, `lib/asWord.js`, the `docx` package). |
| **Corrections from Word** | In a page's menu and in the palette: the file as it came back. Every change shows passage by passage with a tick, and the ticked ones go on the page as an unsaved change, with an Undo; comments in the margin are shown beside where they stand. Only the changed words are replaced, so links, colours and pictures on the page stay. The file holds the page's path and a short number per passage, which is how the Studio knows which page it is and doesn't take the editor's own later changes for the colleague's. What can't be put back (a new row in a table, a picture, an order, bold) is named. `core/corrections.js`; `test/corrections.test.mjs` |
| **A reader without the Studio** | *Let someone read it first*, on a change request: a message for a colleague or supervisor with a link to each changed page in that preview copy, and under which headings it changed. On those pages the changed passages are marked in yellow and the page opens at the first; the link carries a short number for each, never the words, and it does nothing on the live site (`pages/toolbox/changedWords.js`). Words on the homepage and the other built pages aren't marked. Copy it, or open it in your own mail program; the Studio sends nothing (`core/readFirst.js`, `components/ReadFirst.jsx`). They need no account. Whoever has the link can open it |
| **Page thumbnails** | Rest the mouse on a page in the sidebar (or move to it with Tab) and a small copy of it appears beside the pointer, drawn the way the toolbox draws it (your working version), with its sections and reading time under it — and **Unsaved changes** if it holds any. The site pages get one too: Home, Neoflix and Publications show the page as it is live now (your unsaved changes aren't on it, and the line under it says so when you have some), Search & sharing shows the homepage as Google lists it and as a shared link shows it. Click the thumbnail to open the page. The toolbox does the same for its readers. Switch it off under **Settings → Editor → Page thumbnails**. |
| **Someone else edited the same page** | The Studio notices before saving. If they changed other files it simply saves on top; if they changed yours, it stops, shows what keeping yours would change in theirs, and lets you choose — nothing of theirs is overwritten without that choice. In local mode an uncommitted edit to the file on disk counts too. |
| **Undoing** | Every page has a history (clock icon). Pick any earlier version to see what changed and restore it. A line that is code in the file (a callout, a picture, a row of cards) is said in words there, as it is in a change request (`studio/core/blockWords.js`). |

To publish without review, switch **Settings → Saving & publishing** to
“Publish directly”. Change requests are the recommended default.

Rest the mouse on things and the Studio explains them. Words with a dashed
underline (*change request*, *merge*) open a short
explanation while the rest of the screen blurs; the save state in the top
bar lists exactly which pages are waiting to be saved; a link in the text
shows where it goes. Menus and explanations go away by themselves once the
mouse moves well away from them. If the blur and movement are too much,
**Settings → Appearance → Effects → Calm** keeps plain fades.

**Signing in and out (with Google).** The front door is one button. Once
you have signed in on a device it knows you: it says *Welcome back* with
your name and picture, and *Continue as …* takes you in without Google
asking which account. The first time, the Studio says hello and offers a
one-minute tour; the tour is always under your name at the bottom left
(*Show me around*), next to light/dark and signing out. If your sign-in
runs out while you are writing, nothing reloads and nothing is lost: the
Studio asks you to sign in again, your unsaved edits stay on the device,
and you come back to the same page. Signing out with unsaved edits keeps
them for the next time you sign in.

---

## What you can edit

### The toolbox (`/toolbox`)

The page tree on the left is the toolbox's table of contents, and it is the
course itself: **levels**, the **phases** of a level, chapters, pages.
Drag pages to reorder or nest them; hover for **+** (add a sub-page) and
**⋯** (rename, icon, duplicate, make it a level or a phase, change its address,
copy link, open on the site, history, delete).

**Numbers are counted, never typed.** The tree shows each page's number
beside its title — Level 2, chapter 5, page 5.1 — and the site shows the
same ones. Move a chapter and every number after it follows; add a level
(**+** → *New level*) and it is numbered. Write titles without a number
(“Preparation and Consent”); Site health points out one that has slipped
in.

**A page's web address** comes from where its file sits, and that follows
the course too: `/toolbox/in-action/record/recording-equipment/mobile-cameras`,
no numbers. A new page is filed under the page it is made in, named after
its title: the Studio asks for the name first and shows the address it gives. After that the address stays put: renaming a page or dragging
it elsewhere changes its title and its number, never its link, so nothing
anyone has printed or shared breaks. (The addresses GitBook gave the
pages — `/toolbox/level-2-in-action/6.-recording-equipment/6.2-mobile-cameras`
— all redirect to the new ones; `pages/toolbox/movedPages.js`.)

**⋯** → *Change address…* gives a page another one: she types the last
part, the rest is where the page stands in the tree now, and both addresses
are shown before anything happens. The pages under it move along, links
between pages follow, comments stay with their page, and the old addresses
lead to the new ones. **A deleted page's address** leads to the page above
it. The Studio writes the redirects itself and goes over them before every
save (`core/addresses.js`), because the build refuses to deploy a redirect
to a page that isn't there. *Page history* goes on under the names a page
had before, and an older version's links lead to where those pages are now,
so it can be restored (`pastOf`, `movedSince`).

**A heading's address** is made of its words, so a heading that gets others
gets another address. The links to it go along when she saves, on that page and
on every other (`core/headings.js`, `followHeadings` in `state/workspace.js`),
and she is told how many. Links on pages that someone else looks after stay as
they are, and she is told that too. Links on other websites can't follow: they
open the page at its top.

Pages are edited as blocks. Type <kbd>/</kbd> for the block menu, select
text for formatting and links, and use the handle at the left of any block
to drag it, duplicate it or turn it into something else.

| GitBook | In the Studio |
|---|---|
| Page tree, groups, drag & drop | ✓ Nesting and drag & drop; groups became real levels and phases — see *Beyond GitBook* |
| Page icon, cover image, description | ✓ Above the title |
| Slash menu, markdown shortcuts | ✓ `/`, `#`, `-`, `1.`, `>`, ```` ``` ````, `---` |
| Hints (info, success, warning, danger) | ✓ |
| Tabs, Expandable, Stepper | ✓ |
| Columns, Cards (with covers and links) | ✓ Plus colours and Do / Don’t — see *Beyond GitBook* |
| Tables | ✓ Add/remove rows and columns, header row |
| Code blocks with language and title | ✓ With syntax highlighting |
| Images with captions, files, embeds | ✓ Upload or pick from the media library |
| Buttons, page links, inline colours | ✓ |
| — | *Pages under this one* (`{% pages %}`): a card for each page under the page it stands on, with its cover, name and description; nobody keeps the list |
| The Neoflix world map | ✓ Pick the city |
| HTML / GitBook-only syntax | Kept exactly as written; editable as source |
| Change requests, review, merge | ✓ Backed by GitHub pull requests |
| Comments on selected text | ✓ Threads with replies and resolve |
| Page history, restore | ✓ Every save, with a readable diff |
| Search (<kbd>⌘</kbd>/<kbd>Ctrl</kbd> <kbd>K</kbd>) | ✓ Full-text, headings, and every action |
| Dark mode | ✓ |

### Beyond GitBook

Four things the Studio and the toolbox do that GitBook does not:

- **A course, not a list.** GitBook's table of contents knew groups and
  pages, so a level was a group plus a first page repeating its name, a
  phase was a page titled in capitals, and every number was typed by hand
  (26 page headings carried a number from an older order). Here a level
  *is* its page, a phase *is* its page, chapters sit inside them, and the
  numbering is done for you.

- **Coloured cards.** The dot in a card's corner gives it a meaning —
  **Do** (green ✓), **Don’t** (red ✗), **Careful** (orange ⚠), **Note**
  (blue ⓘ) — or just one of six colours (green, red, orange, yellow, blue,
  purple). `/do` in the block menu inserts a Do card beside a Don’t card.
  A meaning always carries its mark as well as its colour, so it also
  reaches readers who can't tell red from green and survives a
  black-and-white print. Text coloured green, red or blue with the inline
  colour tool shows in the same palette.
- **Checklists readers can tick.** A task list is a real checklist on the
  site: readers tick it off as they go, the page counts how far they are,
  and their ticks are still there next time on the same device (they are
  kept in that browser and never sent anywhere — no account, no tracking).
  *Start over* clears a page's ticks.
- **Print as a handout.** *Print* under a checklist — or the browser's own
  print on any toolbox page — gives a clean page: no navigation, no
  backdrop, expandable sections opened, the checklist as it stands.
- **The whole toolbox on paper.** *Print or save the toolbox*, under the
  toolbox's navigation, opens it as one document: a cover with the day and
  how to refer to it, the contents, every page in order, with tabs and
  expandable sections written out. A reader can leave levels out, and saves
  it as a PDF from the print window. It is made from the published pages
  each time, so there is nothing to keep up to date.

The course is written in `docs-content/SUMMARY.md` as one nested list,
with `Level:` or `Phase:` in front of a link (`core/summary.js`); GitBook's
own table of contents has neither, nor titles without numbers. That is one
reason nothing is taken over from GitBook any more.

Coloured cards are written into the page in a way GitBook does not know
(`<tr data-color="green" data-mark="check">` on a card's row). GitBook
ignores it, and a sync from GitBook would write the page back without it
— another.

### The site's own pages

Under **Site pages**, at the top of the sidebar (the toolbox's page tree is
below it):

- **Homepage** — every sentence once, with a laptop, an upright tablet and
  a phone mock-up side by side. The laptop and phone versions are separate
  in the site's code; the Studio shows both, warns when they disagree, and
  can copy the laptop wording to the phone in one click. Tablets show the
  laptop's words in their own arrangement (on an upright tablet a story
  section is one screen: heading, video, its three sentences), so the
  tablet is drawn but has no fields of its own. The mock-ups are drawn
  from the real layouts — `LaptopStoryPreview` and `TabletStoryPreview` in
  `site/fields.jsx` copy `StoryDesktopLayout.jsx` and `StoryTabletLayout.jsx`
  (proportions, and how each splits a heading into lines; the two differ):
  change a layout and its mock-up together. Chapter headings are written once and fill
  in all three.
- **Neoflix page** — section titles, text (with a “link to a toolbox page”
  button that checks the link exists) and where each video sits. Drag a
  section in the list on the left (or Alt + an arrow key) to move it on
  the page; the numbers follow. Contact stays last.
- **Publications** — the page's heading and the sentence under it. Then each paper, which has its own page on the
  site, in three tabs. *Summary*: its short name and the summary in plain words.
  *Citation*: every fact a citation is made of (type, title, authors,
  journal, volume, issue, pages, dates, DOI, licence, keywords,
  abstract), with **Check against Crossref**, which compares them with
  what the publisher registered for the DOI and offers each difference
  to accept — handy when an online-first paper gets its volume and
  pages. Vancouver, APA, BibTeX, RIS and the Google Scholar tags are all
  generated from these. *PDF*: drop in a new version of the paper (up to
  4 MB); it keeps its address, and the site's page count and size are
  read from the file.

  **Add a paper** starts from its DOI, or the address of the paper at its
  publisher. What the publisher registered is filled in, to read over; a
  paper Crossref doesn't have yet is typed in. It gets a short name, and its
  address follows from that (`/publications/parents-perspective`) and stays.
  It comes last in the order. An abstract is only copied when the licence is
  open. Then come the summary, the PDF (the Studio says when the licence
  lets you share it) and the rest of the citation. Until it is live it can be
  taken off again; after that it stays, because its address may be in use.

  The papers are headed by a row of their own (*The papers*): the
  heading over the list of papers and the sentence under it. That row leads the papers
  and doesn't move by itself; drag the heading or preface past it.

  The list on the left is the page in order, and it can be dragged (or
  Alt + an arrow key): the page heading and the preface go before,
  between or after the papers, and a paper moves among the papers — its
  number on the site, on its own page and in the list is its place in
  that order. A part dropped in the middle of the papers goes to the
  nearer end of them. (The order of the parts is `PUBLICATIONS_PARTS` in
  `content.js`; the papers' is `publicationOrder` in `records.js`.)
- **Site details** (admins only) — the site's name, its contact address, the
  organisation behind it, and the few sentences AI assistants find at
  `/llms.txt`. Changed once, they change everywhere: titles, footer, contact
  and privacy pages, search data, and the Studio's own name. A name can't be
  left empty and an address has to be one: until it is right the site keeps
  the last good one. The web address and the repository aren't here; those
  move with the hosting (`MOVING-OUT.md`). The preview beside the editor
  doesn't show these, the change request's own preview does. A site made from
  the starter also has its language here, English or Dutch: that is what the
  buttons, forms, dates, privacy page and ready-made mails are written in
  (`website/shared/say.js`). The example texts the site started with can go along
  with one click, as long as nobody changed them (`core/exampleWords.js`).
  What somebody wrote stays as it is, and the Studio is in English.
- **Search & sharing** — each page's title and description, with live
  previews of the Google result and the shared-link card.

Beside the homepage, /neoflix and /publications editors stands the page
itself, in a frame, with her words in it as she types (the eye button in
the top bar hides it; ⌘⇧P too). The mock-ups above are quick sketches;
the frame is the page a reader gets, on a laptop, a tablet or a phone,
with still frames for the videos.

### Pages you add yourself

The **+** beside *Site pages* makes a page outside the toolbox, such as *About
us* at `/about-us`. It is written with the same editor and the same blocks as
a toolbox page, and it stands under *Site pages*. Everything a toolbox page can
do it can too: sub-pages, comments, history, another address with a redirect
from the old one. When it is deleted, its old address opens the homepage.

*Show it in the bar at the top* gives it a place in the navigation. On a phone it
is under three dots in the bar at the bottom; at the top, too, such pages go
under *More* together when their names don't fit. Without it, visitors get
there by a link on another page. Someone who looks after certain toolbox pages
only can't make one.

Addresses the site uses itself (`/studio`, `/publications`) can't be taken: the
page gets a number after its name, and the Studio shows the address before it is
made. Nor can an old address that leads to a page that moved. One that a deleted
page left behind is free: *About us*, deleted and made again, is `/about-us` again.

### The papers on a new site

On a site made from the starter, `/publications` is a part an admin switches
on under *Site details*. Before that, *Publications* in the sidebar is there to
get it ready: the heading, the preface, and *Add a paper* by its DOI. Switched
on, the site has the list, a page per paper (abstract, summary, PDF, how to
cite it) and the tags Google Scholar reads. Switched off again, all of that is
gone from the site and everything stays in the Studio.

### What visitors send in

A site can let visitors send something in: a lesson, a story. Each kind is
described in `website/site.contributions.js`, and is off until it is switched
on: by an admin, with a switch under *Site details*, where the site offers it
(a `switch` field in `site.pages.js`), else in `website/site.parts.js`. It goes
live like every change. *Get its words ready first*, under the switch, opens the
page's editor before that. Then the kind has a page with a form, and the Studio a page
**Sent in**, with the number that waits in the sidebar.

- **Put it on the page** adds it to that page, as an unsaved edit. Read it
  over, correct what needs correcting, and publish it like anything else.
  Someone whose work an admin publishes asks for that as always.
- **Write to them** is there when the sender left an address. The address is
  for the editors only and never goes on the site.
- **Turn down** deletes it for good.
- A date, a long number or an e-mail address in the text is pointed out: it
  could lead to a patient. It is a hint. It doesn't know a name when it sees one.

A kind can have **answers** (`answers` in `site.contributions.js`), such as another
hospital that tried the same. They are switched on apart from it, the button and the
form stand under each one on the page, and an answer waits under *Sent in* like
everything else. Whoever removes what was answered removes the answers with it.

Whoever sends something can tick **Write to me when it is on the site** (*and
when someone answers it*, where there are answers). Once it is, or an answer goes
live, *Sent in* shows them under **Write back**. *Write to them* opens the message,
with the link in it, in your own mail program: the Studio sends no mail. *I've
written* takes it off the list. Under that is everyone who asked, so that an address
can go the moment they say stop.

Some things aren't for the site but for whoever wrote what they are about, such as a
request to join a hospital's session (`passedOn` in `site.contributions.js`). *Sent
in* has **Pass it on** for those: the message to that hospital, ready in your own
mail program, with the sender's name and address. *I've passed it on* then deletes
the request. The hospital's address is kept for this until two weeks after the day of
the session (`until`), after which the session is off the page by itself.

**Remarks from readers** (`remarks`, switched on apart) are about a page of the
toolbox: under each one a line, *Something unclear, missing or not right?*, opens a form
with one question and an address if they want an answer. A remark waits under *Sent in* and
stands above that page in the editor, also after the page got another address. It
never goes on the site: put the page right, write back if there is an address, and
*Done* deletes the remark with the address. Someone who keeps certain pages doesn't see them, as with
everything sent in.

What waits is kept in Netlify Blobs (`server/contributions.js`), readable by
the editors alone. Once it is on the live site, or turned down, the waiting copy is
deleted; after a year without an answer as well. Only the address of someone who
asked to be written to stays, for at most a year after it went live. Nothing is kept about the
sender's browser or IP address. Five a minute from one address is the limit,
counted by Netlify; forty a day in all.

Switched off again, the page and its form are gone and the server takes nothing.
What was on the page stays in its file. What still waited can be read, answered
and turned down under *Sent in*, which stays until nothing waits. The privacy
page's date follows the switch.

### Also

- **Files & media** — every image and file the toolbox uses, where each one
  is used, and which are unused. Upload, replace or delete. A picture or film is
  made ready first, here and on a page alike (`app/lib/ready.js`): what the camera
  wrote in it is out, and a picture is at most 2000 pixels wide or high.
- **What else is in a document**: before a PowerPoint, Word, Excel or PDF file goes on
  the site, the Studio shows what it holds besides what you see: notes, comments,
  hidden slides or sheets, deleted text, the part of a picture that was cropped away, the
  sheet behind a chart. She adds it or she doesn't; nothing is taken out for her but the
  place in its photos. For a file that is there already: the button in Files & media
  (`core/insideFile.js`, `InsideDialog.jsx`).
- **Whose a file is, and who is in it**: two questions at every file in Files & media:
  whose it is, and whether the people in it (patients too) agreed. *To write down*
  goes through the files without an answer and saves the list as a spreadsheet, for
  whoever answers for privacy; Site health names those on a page. Kept in
  `docs-content/.gitbook/files.json` (`core/whose.js`), which the build ignores and anyone
  who can read the repository can read: no names in it. Replace a file and the question
  is open again. An editor with certain pages only isn't asked.
- **QR code…** in a page's menu, beside the title of the site's own pages, and in
  the palette: the page's address as a code for paper, with or without its title,
  as a PNG or an SVG (`core/qr.js`). It leads straight to the site, through
  nobody else's. When the page isn't live yet it says so.
- **Change a word** (`#/words`) — a name, a role or a term that has to become another one on every
  page. Search for the word and pick *Change “…” on every page*, or look for "replace". Each place is
  listed with the words around it and a tick. Capitals follow. Links, file names, code, the papers and
  the site's details are left alone; a changed title goes to the menu too, and the page keeps its
  address. What it writes are unsaved changes like any other, and *Undo* puts them back
  (`core/replace.js` looks, `app/lib/replaceWords.js` writes). Not for someone who keeps only certain pages.
- **What someone types is kept in their browser** as they type: after a pause, and
  at the latest two seconds after a letter (`app/lib/steady.js`), and to the last key when
  the tab is closed, reloaded or put away (`pagehide` and friends in
  `state/workspace.js`). An editor that holds text for a moment registers with
  `onBeforeSave`, or that moment is lost. A save that didn't work always says so
  (`notSaved`), in the words of `core/saveError.js`.
- **The Studio in two tabs** — a tab that opens takes the unsaved edits of this browser along. The tab
  that saves first tells the others (`savedElsewhere` in `state/workspace.js`), and they go on in the
  same change request without what is saved already.
- **A page someone else moved** while she writes in it: her words go to where the page is now
  (`goAlongWithMoves`), and an old link in the Studio opens it there.
- **Discard changes** puts back the page as it was last saved, its title in the menu included. An
  address she gave it since stays. A page that was never saved doesn't have the button.
- **Is it on the site yet?** Publishing puts a change on the live branch;
  visitors see it once the host has built the site. The build writes which version it
  made in `/studio/version.json`, and the Studio compares that with the newest one
  published (`core/goneLive.js`, `app/lib/goneLive.js`). The top bar says *Going live…*
  meanwhile, and a notice says when it is there. A build that failed, or one not there after
  ten minutes, gets a card on the overview. It works with any host and needs no
  account there. Why a build failed is only known where GitHub runs the build too
  (`.github/workflows/build.yml`); elsewhere it is late after ten minutes. On a
  preview, and on a computer, it says nothing.
- **Pictures in pasted text.** A web page, Google Docs and Word copy only the
  address of a picture, and the site shows no picture from another website
  (`img-src 'self'`). Until 2026-12-22 such pictures vanished without a word. Now
  one that is inside the paste, as in many mails, is added to the library and put
  where it stood; so is one copied from this site. Any other leaves an empty picture
  block: visitors see nothing there, *Site health* lists it, and a picture
  pasted onto it fills it. The address it came from is not kept: it can hold a key to
  someone's document, and the repository can be public. In a table there is no
  room for such a block, so there it is only said (`core/pastedPictures.js`).
- **A copy of the site** (*Settings*): one download with everything written on
  it. `Open this.html` holds every text in order, opens in any browser without
  a connection and prints as a book. `files/` beside it holds the pages as
  they are kept, with the pictures, videos and PDFs they use, under the paths
  of the repository. It is the site as the Studio has it, unsaved changes included. Not in
  it: history, comments, visitor numbers, who may edit, and pictures no page
  uses. Every editor of the whole site can take one; someone with certain pages can't.
  The words of a page built in code (`/privacy`) aren't in it either. Made in the
  browser (`app/lib/takeCopy.js`, `core/siteCopy.js`): nothing is sent anywhere.
- **Site health** — broken links, missing images, images without alt text,
  pages without descriptions, notes left on a page (“???”, TODO, a gap in
  square brackets, a text in Dutch on an English site or the reverse), links to
  a heading that is gone or to a part of the site that is switched off, also on
  the homepage and the site's other own pages (`core/siteRefs.js`), typos (`core/spelling.js`), and similar housekeeping, each linked to the
  page that needs it. At the top, **the watch**: a short list of what
  needs her, ranked *Now / Soon / Later / Good news*, each with a link to
  where it's fixed and a *Why* that shows the reasoning. It combines the
  checks with what nothing else in the Studio knows:
  - what Google is actually shown for each page (the build's own
    `toolboxRouteMeta`), and which titles and descriptions get cut off
  - which pages people read: a flaw on a much-read page comes first
  - addresses visitors reach that don't exist, with the page they probably
    meant
  - visits stopping or falling sharply, and new sites sending visitors
  - papers missing an abstract, keywords, licence, PDF or final citation
  - heavy images and videos, files stored twice
  - unsaved edits left for days, and change requests nobody reviewed

  It is rules, not AI: one small decision tree per subject
  (`app/lib/watch.js`, tested in `test/watch.test.mjs`), fed from her
  working copy by `app/lib/watchRun.js`. It runs in the background while
  the Studio is open, and the sidebar badge counts urgent findings she
  hasn't seen. *Set aside* hides a finding for a month, unless it changes.
  What she has seen and set aside is kept in her browser only.

  It explains itself to a beginner: the first time she opens it, a short
  *How the watch works* says what it reads, what each level means and
  what *Why*, *Set aside* and the badge do (the **?** in its header brings
  it back). A line under the header says what it just read and what the
  visitor numbers allow — none here (a local copy), none yet, too few days
  to judge a drop, or six weeks — so she knows when the ranking is by
  readers and when it can't be. A finding meant for the developer (dead
  ends) has *Copy for your developer*, which copies the addresses with the
  page each probably meant. Keep its words plain: say what happens to a
  reader or in Google, not the name of the mechanism.

  Beside *Set aside*, three quiet icons hand a finding to an AI assistant:
  copy it as a prompt, save that prompt as a Markdown file, or copy just
  its facts as JSON. The prompt is written by `app/lib/watchPrompt.js`,
  not by an AI: what is wrong, why (the watch's own reasoning), the real
  files, the steps, the CLAUDE.md rules that apply, what stays the
  editor's call (her words: descriptions and titles are proposed, not
  written), and when it is done (the test that raised it, the build, a
  pull request for her to review). Only findings an assistant can fix in
  the repository offer it; a new rule that can be fixed gets a recipe
  there and a case in `test/watchPrompt.test.mjs`.

  Under the watch, **the diary**: every problem the watch has found on the
  live site, the day it was spotted, whether it got worse or better, and
  the day it was gone — so what has been put right is on record, not just
  what is still wrong. *Open* lists what is still there, longest-waiting
  first; *Fixed* what was put right, most recent first, with how long it
  took; *Day by day* reads it as a diary. A problem that returns is marked
  *Came back*. It is written only when the watch looks at the live version
  with nothing unsaved (what it says about a draft isn't the site), on
  Amsterdam days, so every editor's entries line up. The bookkeeping is one
  pure function (`core/diary.js`, tested in `test/diary.test.mjs`); on the
  live Studio the diary is kept once for everyone in Netlify Blobs
  (`server/diary.js`, `/studio-api/diary` in `gate.js`, editors only); a
  local copy of the Studio keeps its own in the browser and says so. It is
  bounded: a problem keeps its first and latest 39 events, and one fixed
  more than 400 days ago is forgotten.
- **Visitors** — how many people visit the site, over the last 7, 30 or 90
  days or a year: visits, pages viewed and papers downloaded, visits per day
  (per week over a year, with a table view), and ranked lists of the pages
  read, where visitors came from, devices, countries, papers downloaded and
  links followed out. Counted by the site itself without cookies (see
  *Privacy and security*), and shown only on the live site, to editors.
  The counter remembers the day it began (`since`); days before it are
  drawn as *not measured* (hatched, and so in the table), never as zero,
  so a month in which counting began yesterday shows one measured day and
  the rest not measured. The totals say "since counting began" while that
  is so, and the watch judges a drop only from measured days.
  *By year* shows a calendar year, per month, also one of long ago: the days
  are gone after 400 days, but added up in their year first. *Save as a
  spreadsheet* gives what is on the page as an Excel file, with every row of
  the lists and a line on how it was counted, for a report or to keep.

- **Who holds what** — for admins: per part of the site (domain,
  repository, hosting, Google sign-in, GitHub App or token, admins, updates)
  who holds it, how that is known, and what moving it to the owner takes.
  *Checked* was asked of GitHub or the server just now, a token's end date
  included; *Written down* comes from `website/holders.config.js`; the rest
  is *Not known*. The server's part is `server/holders.js`
  (`/studio-api/holders` in `gate.js`): it says which settings are filled
  in, never what is in them. `MOVING-OUT.md` is the guide to moving it all.

- **New version of the Studio** — for admins, on the overview and in
  Settings, on a site that takes its updates from elsewhere: what the
  newest Studio brings that this one hasn't, and the way to the button at
  GitHub that fetches it (*Get the newest Studio*). It comes from
  `studio/news.json`, which travels with the Studio; the server reads the
  newest one once an hour (`server/news.js`). *Not now* puts it away until
  something newer comes.

### Still done by a developer (or by asking the AI assistant)

The order of the navigation and its fixed entries, the footer's links to pages and its developer's credit, the 404 page, the showcase video, replacing videos
(see CLAUDE.md rule 7), the picture of a paper's page at its publisher, a paper PDF over 4 MB, and
a page with a layout of its own. `CONTENT.md` says where each of those lives on Neoflix; on other sites, `website/RULES.md` does.

---

## Setting up sign-in (once, by a developer)

The online Studio can sign editors in two ways; set up either or both.

- **With Google**, for editors without a GitHub account: they click
  *Continue with Google*, pick their account, and are in. The site's one
  server-side piece checks the address against a list and does the GitHub
  work for them.
- **With GitHub**, for editors who have an account with write access to
  the repository.

### Sign in with Google

Nothing to install: three free accounts' settings pages and a redeploy.

**The Studio guides you through it.** While signing in isn't set up, the
door at `/studio/` shows these steps with this site's own values to copy
and GitHub's form already filled in. The server tries out each part
(`server/setup.js`): whether Google accepts the client and its secret,
whether GitHub accepts the App's key, whether the App is installed on the
repository and may do enough there. A part that works is ticked off, and
one that doesn't says why. Anybody can open that page, so it never says
what is filled in. When a sign-in fails because of one of these, the door
has a link to the same list. The steps in full:

1. **A Google sign-in client** — at console.cloud.google.com create a
   project (say *Our Studio*), then under *Google Auth Platform*:
   - *Branding*: app name *Our Studio*, your support address.
   - *Audience*: **External**, then **Publish app**. With only the basic
     sign-in scopes (name and email) Google asks for no review; left in
     *Testing*, only addresses listed as test users can sign in.
   - *Clients* → *Create client* → **Web application**, with the
     authorized redirect URI
     `https://YOUR-SITE.org/studio-api/google/callback`.
     It must be the address the site is actually served from: `www.`
     redirects to the bare domain before the Studio's server sees the
     request, so a `www.` redirect URI is never used. A deploy preview
     needs its own entry
     (`https://deploy-preview-<n>--<site>.netlify.app/studio-api/google/callback`).

   Keep the **Client ID** and **Client secret**.
2. **Something to do the GitHub work** — preferably a GitHub App:
   github.com → Settings → Developer settings → GitHub Apps → *New GitHub
   App*:
   - name *Our Studio* (any free name), homepage
     `https://YOUR-SITE.org/studio/`; untick **Webhook → Active**;
   - repository permissions: **Contents**, **Pull requests**, **Issues**:
     read and write; **Commit statuses** and **Checks**: read-only (for the
     preview link); installable *only on this account*.

   Create it, note the **App ID**, *Generate a private key* (a `.pem`
   file downloads), then *Install App* → only this site's repository.

   The two-minute alternative is a fine-grained personal access token for
   the repository with the same permissions. It works the same in the
   Studio, but on GitHub her pull requests and comments then show your
   account, and the token expires.
3. **Netlify** → Site configuration → Environment variables (mark the
   secret ones as secret; they only need the *Functions* scope):

   | Variable | Value |
   |---|---|
   | `STUDIO_GOOGLE_CLIENT_ID` | from step 1 |
   | `STUDIO_GOOGLE_CLIENT_SECRET` | from step 1 (secret) |
   | `STUDIO_EDITORS` | the **admins**: the Google addresses allowed in, comma-separated, who may also invite moderators; optionally with the name to use: `Jane Smith <jane@example.com>` |
   | `STUDIO_SESSION_SECRET` | 32+ random characters, e.g. `openssl rand -base64 48` (secret) |
   | `STUDIO_GITHUB_APP_ID` | from step 2 |
   | `STUDIO_GITHUB_APP_PRIVATE_KEY` | the whole `.pem` file (secret) |
   | `STUDIO_GITHUB_TOKEN` | *instead of the two above*, the token (secret) |

   Then *Deploys → Trigger deploy*. Optional: `STUDIO_COMMIT_EMAIL` (the
   address on her commits, default `noreply@` and the site's address),
   `STUDIO_GITHUB_APP_INSTALLATION_ID` (looked up when absent),
   `STUDIO_INVITES` (`off` locks out every invited moderator and stops
   invitations; see *Admins and moderators*).
4. **Check**: the door at `/studio/` says everything works, or what
   doesn't yet. Opened anew it offers *Continue with Google*: sign in there.

**When sign-in fails.** If Google or its answer lets the sign-in down, the
door says so with Google's own error code in brackets, and the
`studio-gate` function log on Netlify has one line naming the step, e.g.
`[studio-gate] Google sign-in failed at the token exchange: invalid_client
(HTTP 401, Unauthorized)`. The usual ones: `invalid_client` — the client
secret on Netlify isn't the Google client's (copy it again, redeploy);
`redirect_uri_mismatch` — the address being used isn't among the client's
redirect URIs (each deploy preview has its own); `invalid_grant` — the
attempt was already used or took too long (try again); `access_denied`
style codes from Google's page — the account isn't a test user while the
app is in *Testing*. The log never contains the one-time code, a token,
the secret or anyone's address.

**Who can sign in**: the admins in `STUDIO_EDITORS`, and the moderators
they invite from the Studio (below). Add or remove an admin in Netlify and
**redeploy** (a function only sees new values after a deploy); someone
removed is then refused on their next click. While the Google client's
consent screen is in *Testing*, Google itself also only lets in the
accounts listed under its *Test users*, so an invited moderator would be
turned away by Google before the Studio sees them: put the consent screen
*In production* (the Studio asks only for name and address, which needs no
review by Google), so that an admin's invitation is all it takes. Changing
`STUDIO_SESSION_SECRET` (and redeploying) signs everyone out. A sign-in
lasts 30 days from the last visit on that device when *Stay signed in* is
ticked (the default), otherwise until the tab closes; either way she is
asked to pick her Google account again 90 days after she last did
(Settings → Account shows the date).

**What she is called.** By default her name is the one on her Google
account with titles taken off (`Dr. Jane Smith, PhD` → `Jane Smith`); the
Studio greets her by first name and signs her work with the full one. To
decide it yourself, write the entry as `Jane Smith <jane@example.com>` in
`STUDIO_EDITORS` — that name is used exactly as written.

**Admins and moderators.** Admins (`STUDIO_EDITORS`) can invite people
from *Settings → People*; whoever they invite is a **moderator**, who can
edit like an admin except for *Site details*, but can never invite or
remove anyone or see that list, and nothing in the Studio can make one an admin — no code
writes `STUDIO_EDITORS`. The rules are the server's (`server/accounts.js`,
`gate.js`; `test/accounts.test.mjs`), so they hold whatever a browser sends.
They are built for an admin's Google account falling into the wrong hands:

- **Who puts their work live.** For each moderator an admin chooses:
  *Publishes their own work* (the default), or *An admin puts it live*.
  With the second, their *Merge* is *Ask to publish*, and saving on live
  always starts a change request. Asking puts it under *Waiting for you to
  publish* on every admin's overview, and in the sidebar. An admin merges it,
  or answers *Not yet…* with a note, which the writer finds on their own
  overview; then they change it and ask again. The Studio sends no mail, so
  for a hurry there is a message with the link to copy. It is all kept in the
  change request itself (`core/asking.js`), and who asked or answered is
  filled in by the server. The server refuses any call
  of theirs that would change the live branch, so it isn't only a hidden
  button. Taking it back works at once, in a Studio that is already open too;
  letting someone publish needs a fresh sign-in, as inviting does.
- **What they may change.** The whole site (the default), or *certain pages*
  of the toolbox: a hospital's own page, one co-author's chapter. A page that
  fronts a folder brings the pages in it along. Their Studio then shows
  those pages, their own change requests and Settings, and an admin always puts
  their work live. The rule is `core/grants.js`; the gate holds them to it by
  what their change request would make of the live site. They can change those
  pages and add pictures, but not add, remove, move or rename a page, and they
  can't read what visitors sent in. Giving someone more needs a fresh sign-in;
  taking away works at once. When such a page gets another address, it stays
  theirs (`server/movedGrants.js`): the gate looks for the change on the live
  site that moved it, when they or an admin open the Studio. A deleted
  page isn't followed to the page above it, and where it can't be told, an admin
  ticks it again.
- **A fresh sign-in to invite.** An invitation needs a Google sign-in
  from the last 15 minutes (the Studio offers *Confirm it's you*), so a
  stolen session alone lets nobody in.
- **Caps.** Five invitations a day per admin, 25 moderators in all.
- **A log.** Every invitation, removal and change of who publishes or of their pages is kept
  with who did it and when, under *Show what the admins changed*; nothing in the Studio
  edits it.
- **Removal is immediate.** Any admin can remove any moderator; within a
  minute their open Studio stops working and they can't sign back in.
- **Off switch.** `STUDIO_INVITES=off` in Netlify (and a redeploy) locks
  every moderator out at once and stops invitations; admins carry on.
  After a takeover: set it, change `STUDIO_SESSION_SECRET` (signs
  everyone out), let the admin secure her Google account, read the log,
  remove what doesn't belong, and switch invitations back on.

The moderators' addresses are kept in Netlify Blobs (`studio-accounts`),
never in the public repository. Signed in with GitHub, anyone who can push
to the repository counts as an admin here.

**Treat that list like the repository's collaborator list.** Whoever can
sign in can publish (unless an admin chose otherwise for them), and what the Studio publishes includes the site's JS
content modules, which the build and every visitor's browser run. The
server narrows a session to what the Studio does (files under
`docs-content/` and those content modules, a paper's PDF directly under
`website/public/papers/`, branches under `studio/`, no forced overwrites), which limits accidents and casual misuse; it cannot
make a stolen session harmless.

**What GitHub sees.** Her saves are commits with her name as author and
`STUDIO_COMMIT_EMAIL` as the address; her change requests, comments and
merges are made by the app's account, with her name in each one's hidden
`studio:` header and a `Studio-Editor:` line on merges. The Studio reads
those back, so it shows her name everywhere. **Her Google address is never
written into the repository**, which is public.

**Limits.** Netlify caps a function request at 6 MB, so an upload of a
file over about 4 MB fails for Google-signed-in editors (use a smaller
image). The PDF tab refuses a paper over 4 MB up front for the same
reason; a bigger one goes in by a developer. "Check against Crossref"
goes through `/studio-api/crossref/`, a plain proxy in `netlify.toml`,
because the site's CSP lets the page talk only to its own origin. Netlify Functions also allow only 4 KB of environment variables
in total; the private key takes about 1.7 KB, so if Netlify complains,
take unrelated variables out of the *Functions* scope.

### Sign in with GitHub

Anyone with **write access to this site's repository** can edit this way; add
an editor under the repository's **Settings → Collaborators** (they need a
free GitHub account).

1. **Create a GitHub OAuth App** — github.com → Settings → Developer
   settings → OAuth Apps → *New OAuth App*:
   - Application name: `Our Studio`
   - Homepage URL: `https://YOUR-SITE.org/studio/`
   - Authorization callback URL: `https://YOUR-SITE.org/studio/`
     (required by the form; device sign-in doesn't use it)
   - Tick **Enable Device Flow**.

   Copy the **Client ID**. No client secret is needed — don't generate one.
2. **Give it to Netlify** — Site configuration → Environment variables →
   add `VITE_STUDIO_GITHUB_CLIENT_ID` = the Client ID, then trigger a
   deploy. (Vite writes it into the Studio at build time; it is public by
   design — it identifies the app, it grants nothing.)
3. **Sign in** at `/studio/`: *Sign in with GitHub* shows a short code;
   enter it on github.com/login/device and approve. The Studio asks for the
   `public_repo` scope (the repository is public). If the repository ever
   becomes private, change `STUDIO.github.scope` in
   `website/studio/app/config.js` to `repo`.

Without step 2 the sign-in screen offers a **personal access token** instead:
a fine-grained token for this site's repository with read & write access to
*Contents*, *Pull requests* and *Issues*.

**Comments** are stored as GitHub issues labelled `studio-comment`. If
comments don't appear after the first one is posted, create that label once
under the repository's Issues → Labels.

**Deploy previews** come from Netlify's GitHub integration (on by default for
pull requests). The Studio reads the preview address from the status Netlify
posts on each commit.

### Privacy and security

- The GitHub token stays in the browser that signed in (for the tab only,
  unless “Stay signed in” is ticked) and is only ever sent to GitHub.
- Google sign-in uses no cookies either: the session is a signed token kept
  the same way, sent only to the site's own `/studio-api/gate`. It never
  appears in an address: the return trip from Google carries a two-minute
  ticket that only the tab that started the sign-in can exchange for it.
  The one server-side piece (`website/studio/server/gate.js`, a Netlify
  Function) stores nothing; it lets through only the GitHub calls the
  Studio makes, on this repository, on the files the Studio edits, and
  never a forced overwrite of a branch.
- **Words, never code.** The site's words live in JavaScript files, and the
  build runs some of them. So before a branch moves, the server compares
  every file as it was and as it would be: only files the Studio edits, all
  of them ordinary files, and in the content modules only the values the
  Studio shows as fields (`core/onlyWords.js`). It looks at the outcome, not
  at what was sent: a change request is held against the live site it stands
  on, at every save and again when it goes live. Only the Studio's own change
  requests can be merged.
  In the toolbox's folder only pages, pictures, video, sound and documents
  are taken. *Restore this version* follows the same rule: it brings back
  the words and leaves the code as it is now. Someone who signs in with
  GitHub works with their own rights there, and none of this applies.
- With the session the server hands the browser a small profile: her
  name, her Google picture and Google's opaque number for the account.
  The picture is fetched once by the server and handed over as data, so
  her browser never contacts Google's image hosts (the CSP stays
  `'self'`). The profile lives only in that browser, where the session
  lives, and outlives signing out — that is what makes coming back one
  click (the number lets Google skip its account chooser). Her address is
  not in it. *Not you? Use a different account* on the front door forgets
  it; with *Stay signed in* off, closing the tab does.
- The Studio reaches GitHub through same-origin paths
  (`/studio-api/…`, see `netlify.toml`), so the site's strict
  Content-Security-Policy is unchanged: no page may talk to any other host.
- `/studio/` is `noindex`, excluded in `robots.txt`, never framed and never
  cached. The public pages don't load any Studio code — `build.sh`'s smoke
  checks fail the deploy if they ever do.
- No cookies and no third-party services. Every edit is an ordinary,
  attributed commit in the repository.
- The visitor numbers are counts, not records. The site's beacon
  (`website/lib/visits.js`) says which page was shown, and on the first
  page of a visit which site linked to it (host only) and whether a laptop,
  tablet or phone layout was drawn; Netlify adds a country.
  `server/visits.js` adds that to the day's totals in Netlify Blobs and
  keeps nothing else — no cookie, no browser storage, no identifier, no
  address, no user agent — so no two page views can be tied together.
  Robots, frames, the preview tab, automated browsers and visitors who ask
  not to be tracked (Do Not Track, Global Privacy Control) aren't counted.
  A day older than 400 days is added to the total of its year and deleted: the
  first visit of a day does that. Only editors can read them: a Google
  session on the editor list, or a GitHub sign-in that can push to the
  repository (`/studio-api/visits` in `gate.js`). Site health's diary is
  kept the same way and to the same people (`/studio-api/diary`); it is
  about the site, not about visitors.

---

## For developers

```bash
cd website
npm run studio               # Studio on the dev server, editing THIS checkout
npm run test:studio          # the Studio's tests (node --test), a few seconds
FUZZ_SEED=7 FUZZ_CASES=60 node --test studio/test/gitbook-fuzz.test.mjs   # dig deeper
STUDIO_REPO_ROOT=/path/to/other/clone npm run studio   # edit a scratch clone
```

Local mode commits to the branch you have checked out (and makes `studio/*`
branches for change requests); it keeps change requests and comments in
`.studio/` (gitignored). The local API exists only under `vite serve` and
refuses cross-origin requests; don't expose the dev server to a network you
don't trust (`--host`).

| Path | What it is |
|---|---|
| `website/studio/index.html` | The Studio's page — a second Vite entry, emitted as `dist/studio/index.html` |
| `website/studio/app/` | The React app: views, components, state, the editor UI, the site-copy editors (`site/`) |
| `website/studio/editor/` | The editor schema shared by the app and the tests |
| `website/studio/core/gitbook/` | GitBook markdown ⟷ editor document, **source-preserving**: untouched blocks are written back byte-for-byte |
| `website/studio/core/jsfields.js` | Reads and edits single values in the site's JS content modules by source range — never reformats a file |
| `website/studio/core/backends/` | Storage: `local.js` (dev server → git CLI) and `github.js` (REST, device-flow sign-in); same contract (`contract.js`) |
| `website/studio/server/` | The dev-server plugin and local git API (`devApi.js`, `localApi.js`); `gate.js`: Google sign-in, the GitHub gate, the visitor numbers and Site health's diary for editors, and who may sign in; `visits.js`: the cookieless visitor counter; `diary.js`: where the diary is kept. Both are deployed as Netlify Functions from `server/functions/` — the site's only server-side code |
| `website/studio/app/lib/watch.js`, `watchRun.js`, `watchPrompt.js`, `state/watch.js`, `components/WatchPanel.jsx` | The watch: the rules (pure, one decision tree per subject; a new rule is a tree plus a test), the gathering of facts from her working copy, the brief for an AI assistant, the background runs and what she has seen, the panel on Site health |
| `website/studio/server/accounts.js`, `app/components/PeoplePanel.jsx` | Admins and moderators: the invited accounts and their log in Netlify Blobs (the gate decides who may change them), and *Settings → People* |
| `website/studio/core/diary.js`, `server/diary.js`, `app/state/diary.js`, `app/components/DiaryPanel.jsx` | Site health's diary: the bookkeeping (pure, shared by server and browser), keeping it in Netlify Blobs with conditional writes, reading and writing it from the Studio (only when looking at live), the panel |
| `website/studio/app/views/Visitors.jsx` | The *Visitors* page: reads `/studio-api/visits` through the backend (`github.js` `visitorNumbers`); in local mode there is nothing to read and it says so. The site's half is `website/lib/visits.js` |
| `website/studio/app/components/Stage.jsx`, `SignIn.jsx`, `Reauth.jsx`, `Welcome.jsx`, `account.jsx` | Arriving and leaving: the front door on the site's backdrop, the arrival, signing in again mid-session, the first-visit welcome and tour, the account menu (styles in `app/styles/door.css`; what the door remembers in `app/lib/profile.js`) |
| `website/studio/app/components/overlay.jsx` | How things float: exit animations, margin-based dismissal, the one shared tooltip, hover cards, the spotlight, flick-to-dismiss (styles in `app/styles/overlays.css`; hover and press response in `app/styles/feel.css`) |
| `website/studio/test/` | Round-trip tests over all 74 real toolbox pages, every content-module field, both backends; a seeded fuzz of random edits on every page (`gitbook-fuzz`); data-safety scenarios run against the real workspace and a fake GitHub (`workspace/`, via `workspace-safety`) |
| `website/scripts/lib/compile-docs.mjs` | The toolbox compiler, shared by the build and the Studio's previews |
| `website/scripts/lib/assemble-toolbox.mjs` | The whole toolbox from a folder of markdown (manifest + every compiled page). The build writes its result to `generated/`; the Studio runs the same function in the browser for the preview tab |
| `website/studio/app/lib/tabPreview.js` | The Studio's half of the previews (the browser tab and the frames beside the editors): opens the tab, compiles the working toolbox, reads the site's words, sends what changed, opens a page a frame asks for. The site's half is `pages/toolbox/draftPreview.js` (and `pages/draftContent.js` for the words); the messages are written down in `pages/toolbox/previewChannel.js` |
| `website/studio/core/combine.js`, `combining.js` | A change request and live that changed the same lines, where GitHub gives up: what is taken, what there is to choose. Text by line, content modules by their words in live's code, a page one side moved followed to its new file. The choice becomes one commit with live as its second parent, and the gate judges it by what it makes of the live site (`partedFromLive`). `CombineDialog.jsx` asks; `test/combine.test.mjs` |
| `website/studio/core/changeSummary.js` | The title and the *What changed* list of a change request (and the commit message of a save), worked out from the changed files by category: toolbox pages, the contents, each site value the Studio edits, uploads. Pure; `test/change-summary.test.mjs`. The list sits in the pull request's body after a `<!-- studio-summary:{…} -->` marker, below her own description; `workspace.js` (`refreshSummary`) rewrites it after each save and keeps the title only while it is still the one the Studio wrote |
| `website/studio/app/components/PreviewDock.jsx` | Where the frame beside an editor sits: open (with the handle that sets its width), folded to a strip, or closed to a tab on the right edge. Settings `preview`/`sitePreview` (`'split'`, `'min'`, `'off'`) and `previewWidth`/`sitePreviewWidth` |
| `website/studio/app/components/SiteFrame.jsx` | The real site in a frame beside an editor, at a laptop's, tablet's or phone's size; `Preview.jsx` (toolbox pages) and `views/SitePage.jsx` (homepage, /neoflix, /publications) use it |
| `website/studio/app/components/TreePeek.jsx` | The thumbnail of a page in the tree: her working copy, compiled on the spot, handed to the site's own `pages/toolbox/PagePeek.jsx` |
| `website/studio/app/components/SitePeek.jsx` | The thumbnail of a site page: the live page in a sandboxed same-origin frame at a laptop's width, shrunk (hence `frame-src 'self'` in `netlify.toml`); for Search & sharing, the homepage's Google and share-card previews. The three live pages are loaded once, in the background a few seconds after the Studio opens, and kept (`SiteFrames`): laid over the thumbnail's window while their page is in it, videos paused otherwise, reloaded when put away after ten minutes. A frame made on hover took up to two seconds to appear. Until a frame is there, the window shows a snapshot baked into the Studio (`studio/app/assets/site-peeks/`, made by `npm run bake:site-peeks`), and the live page fades in over it |
| `website/shared/cardTones.js` | The card palette and marks, and the four meanings that pair them — one list for the compiler, the Studio's reader/writer and the colour picker (Node-safe) |
| `website/pages/toolbox/blocks/Checklist.jsx`, `checklistKeys.js` | Tickable task lists on the public toolbox: the provider, the checkbox, the progress bar; what a tick is remembered by |

Traps:

- **A draft remembers the version it was edited from** (`baseSha`; null for
  a file that shouldn't exist yet), and every save checks those against the
  branch right before committing (`workspace.js`, `changedUnderneath`).
  Anything that writes a file must say what it's based on: editors pass
  `readVersion()`'s sha back to `writeText`, page creation passes
  `{ baseSha: null }`. Defaulting to "whatever the branch has now" is how a
  stale tab silently overwrites a colleague.
- **A new value the Studio edits goes in its page's `names` in `website/site.pages.js`**, or its change
  shows in change requests as “outside the words the Studio edits”. How the
  change is worded is `SAY` in `changeSummary.js`; a file without an entry
  there is worded from its page's description (next point), or plainly.
- **An ordinary page needs no editor of its own.** Its `edit` in
  `website/site.pages.js` says which fields it has, and
  `app/site/DescribedEditor.jsx` draws them: single values, and lists whose
  items can be dragged, added and removed. The format is explained at the
  top of `site.pages.js`; the logic is `core/describedPage.js`, and
  `site-pages.test.mjs` says in words what is wrong with a description.
  /neoflix is described this way (`NeoflixEditor.jsx` only adds the line
  about the homepage under a section). A page that names a folder for them
  (`pictures`) can have pictures: `app/site/PictureField.jsx` makes an
  upload at most 2000 pixels wide or high and drops what the camera wrote
  into it, `core/pictures.js` says what a picture may be called, and the
  gate lets those names into that folder and nothing else. No SVG: it can
  carry a script. Home, Publications and Search &
  sharing have editors of their own (`app/site/editors.js`).
- **Load a view on demand with `lazyView`, never bare `React.lazy`** (`lib/staleChunk.js`).
  Every deploy replaces the Studio's hashed files, and merging a change request
  starts one, so a tab opened earlier asks for files that are gone. `lazyView`
  reloads the tab onto the new deploy once what she typed is in IndexedDB
  (`{ quiet: true }` for things drawn on hover: they just don't appear). Only
  something she opened may reload the tab: what the Studio loads on its own fails
  quietly, or she loses the tab while writing. Anything
  else that breaks while drawing lands in `components/ErrorBoundary.jsx`, which
  keeps the sidebar and clears when she goes to another page. Before both, one
  missing file blanked the whole Studio and Back couldn't bring it back.
- **Never regenerate a file from an AST.** Both engines edit text by source
  range so diffs stay reviewable; their tests assert exact round trips.
- **Homepage pairing is by identity**, not position: laptop headline
  `sectionTarget` ⟷ phone panel `target`; chapter header ⟷ phone panel
  `id` (`site/homeModel.js`). Renaming one side breaks the pair — the
  Studio's sync badges will show it.
- `shared/{routeMeta,pageMeta}.js` and `pages/publications/{records,paper,citations,pdfPages}.js`
  stay Node-safe (CLAUDE.md); the Studio imports helpers from them.
- **Floating UI goes through the kit** rather than a hand-rolled portal
  (the command palette and the editor's slash menu are the exceptions,
  styled by the same classes): `Popover`/`Menu`/`Dialog` from `ui.jsx`, `HoverCard`/`FloatingCard`/
  `Tooltip` from `overlay.jsx`. That is what gives every overlay its exit
  animation, its place in the layer stack (a popover inside a popover
  doesn't close its parent) and the safe area — opened with the mouse, it
  closes once the pointer is a margin outside the hull of trigger and
  overlay (`safeArea.js`; 40px for menus, 20px for cards), never while a
  button is held, never once something was typed into it, never when it
  was opened from the keyboard. A dialog that a parent mounts
  conditionally (`{x && <Dialog open …/>}`) gets its exit only inside
  `<Presence when={x}>`.
- **A plain `title=` is enough for a tooltip.** `overlay.jsx` turns every
  `title` into the Studio's tip while hovered (and puts the attribute
  back after); a title that repeats the element's own text only unfolds
  the label in place when it is actually cut off. Use `<Tooltip>` (or
  `IconButton`'s `label`) when there is a shortcut to show.
- **Jargon gets a `<Term k="…">`** (`glossary.jsx`). Never inside a
  `<label>` or a button: a click on the term would also toggle the control.
- **A new GitHub call needs a gate route.** Google-signed-in editors reach
  GitHub only through `server/gate.js`, which refuses any endpoint not in
  its `ROUTES`; GitHub-signed-in editors don't pass through it, so the
  breakage would only show for her. `gate.test.mjs` fails when `github.js`
  calls something the gate doesn't list (so give `#repoPath()` a literal
  path). The same goes for **a new file a site editor writes**: add it to
  its page in `website/site.pages.js`, which the gate reads too, or her
  save is refused. The gate also signs her work — keep the `studio:` header
  format in step with `github.js`.
- **A refused session is not a sign-out.** A 401 from the gate goes to
  `lostSignIn` (`workspace.js`): the Studio stays mounted, saving and
  refreshing pause while `ws.reauth` is set, and `signInAgain` flushes
  drafts and remembers the route before leaving for Google. Don't add a
  code path that calls `signOut()` or reloads on an auth error — that is
  how an editor loses the paragraph she was in.
- **The tour finds its stops by `data-tour`** (`tree`, `search`, `site`,
  `version`, `account`; `STOPS` in `Welcome.jsx`). A stop whose element
  isn't on screen is skipped, silently — move or rename one and check the
  tour still has five steps.
- **Never show or store a title for an editor.** `plainName` in `gate.js`
  strips them from Google's name and `callName` in `profile.js` never
  greets with one; test fixtures are named accordingly.
- **Browser storage the sign-in uses** (no cookies): `neoflix-studio-token`
  (the session), `neoflix-studio-profile` (name, picture, Google's number),
  `neoflix-studio-welcomed` (who has seen the welcome on this device),
  `neoflix-studio-google` (whether the server offers Google, so the door
  draws right on the first frame), and for the trip to Google and back
  `neoflix-studio-return` (the page to come back to) and
  `neoflix-studio-reauth` (so the return is greeted as a return);
  `neoflix-studio-stage` is only which backdrop loop this tab drew.
- **A card's colour is a closed list.** `shared/cardTones.js` names the
  colours and marks; the compiler and the Studio's reader both drop any
  value not on it, `docs.css` (`--tone-*`) and `studio.css` (`--st-tone`)
  paint them. A new colour is one entry there plus one line in each sheet,
  and its ink must keep 4.5:1 on its tint. Don't offer a meaning without a
  mark: colour alone is not allowed to carry it.
- **Cards are read by their header.** The compiler takes the link from the
  column marked `data-card-target` and the picture from `data-card-cover`,
  and shows every other column. Tables without those marks (older GitBook
  exports) fall back to “a last cell holding only a link is the target”.
  The earlier rule — the last cell is always the link — emptied every card
  whose words sat in the last column. `toolbox-cards.test.mjs` compiles
  every card in the toolbox and fails on an empty one.
- **GitBook writes a card table's attributes in either order.** Thirteen
  of the toolbox's twenty-three were `<table data-card-size="large"
  data-view="cards">`; the compiler only knew the other order, so they
  reached readers as bare tables. It takes both now, large cards sit two
  to a row, and a card written entirely in green or red text (how the
  Do/Don't pairs were made before cards had colours) is shown as a green ✓
  or red ✗ card — unless she gave it a colour herself, which always wins.
  Tested in `toolbox-cards.test.mjs`.
- **The preview tab is the site, told what to draw.** The Studio opens
  the site in a tab named `neoflix-studio-preview`; the site's
  `main.jsx` sees that name and only then loads `draftPreview.js`, which
  asks for the toolbox over a `BroadcastChannel`. The Studio answers with
  what `assembleToolbox` makes of her working files, and `docsIndex.js`
  swaps it in (`showDraft`). A channel reaches same-origin tabs of the same
  browser and nothing else, so no visitor can be shown a draft and nothing
  is uploaded; pictures come through the Studio's own proxy or as `data:`
  URLs, which is what the site's CSP allows. An ordinary tab never loads
  any of it. Checked by hand with two tabs: the edit arrives in about half
  a second, the tab follows the Studio from page to page without
  reloading, a reload asks again, and closing the Studio says so in the
  badge.
- **The preview beside the editor is that tab, in a frame**
  (`components/SiteFrame.jsx`). An iframe of the site named
  `neoflix-studio-side-<n>` (`SIDE_WINDOW`) runs the same code on the
  same channel, so it is exactly the site; the name changes three things:
  `docs.css` hides the toolbox's navigation (`html[data-studio-side]`),
  `reducedMedia.js` gives stills instead of video, and `draftPreview.js`
  shows no badge, replaces history instead of adding to it (a frame's
  history is the Studio tab's), and turns a click on a site link into an
  `open` message the Studio answers by opening that page. A name with
  `-touch` in it (the tablet and phone sizes) counts as a touch screen in
  `useTabletLayout`/`useViewport`, because the site picks its tablet
  layout by touch. The frame sits beside the editor, not inside it
  (`.st-panes`): the editor is remade per page, and the site shouldn't
  reload each time; moving to another page is a `replaceState` inside the
  frame. Its laptop/tablet/phone sizes are real (1440×900, 768×1024,
  390×844) and scaled to fit; *fill* never goes under 720 pixels, so a
  half-width pane doesn't flip the toolbox to its phone layout. The
  frame shows the deployed site's code with her words: a change to the
  site's code shows only once it is deployed.
- **The site's own words in the preview** come over the same channel
  (`{ type: 'content', files }`, before the toolbox). The Studio reads each
  file `website/site.pages.js` lists from her working copy
  with jsfields and sends the named values; `pages/draftContent.js`, loaded
  only in a preview, merges them into the live modules — `TAGLINE` is an
  `export let` with a setter for this, `WORDS` and `MOBILE_PANELS` are
  exported for it — keeping the identity of everything unchanged, and
  calls `bumpContent()`. The components that draw those words call
  `useContentVersion()` (`lib/contentVersion.js`, a few bytes for every
  visitor; the number never moves outside a preview). Values jsfields
  can't read as data (a `$ref`, JSX, a template string with `${…}`) keep
  what the site has. Adding a name the Studio edits means adding it to
  its page in `site.pages.js` and to `PUT` in `draftWords.js`; a new component
  that draws one of them calls `useContentVersion()`. Tested over the real
  files in `draft-content.test.mjs`.
- **The tree's page thumbnail draws the site's article** (`TreePeek.jsx`).
  It imports `pages/toolbox/docs.css`; the site tokens that sheet needs
  (`--paper`, `--edge-*`, `--cool-*`) are restated in `studio.css`. Don't
  style `.docs-*` classes from `studio.css` — a stale rule there once put
  the body in a second card inside the first.
- **Reader ticks live in `neoflix-toolbox-ticks`** (localStorage on the
  public site): `{ pageSlug: [taskKey…] }`, written only when it differs
  from what the page ticks by default, and never sent anywhere — which is
  why it needs no consent and CLAUDE.md rule 8 stands. A task's key is a
  hash of its own words (`checklistKeys.js`), not its position.
- **Toolbox lists get their bullets from a class** (`docs-list`, set in
  `DocsNode.jsx`), not from `.docs-body ul`: Tailwind's reset strips list
  markers, and a bare-element rule to put them back would also reach the
  lists inside the Framer world map (CLAUDE.md rule 10).
- **The toolbox prints from `@media print` in `docs.css`**, which takes the
  fixed stage apart (`:has(.docs-scroll)` keeps it off the other pages).
  A new fixed or clipping ancestor of the article has to be released there
  too, or the print is one screenful again.
- **Props to `<DragHandle>` must keep their identity between renders.**
  The library re-registers its plugin when `computePositionConfig` is a
  new object, and re-registering any plugin rebuilds every plugin view —
  which closed the “/” menu the moment it opened. Same family: anything
  called while a transaction is applied (the placeholder text) sees
  `editor.state` from *before* it, so positions from the new document
  must not be resolved in it.
- The save card names files with `lib/describePath.js`, which knows the
  site files from `website/site.pages.js`; `overlay-geometry.test.mjs` fails when a
  site editor starts writing a file that list doesn't know.

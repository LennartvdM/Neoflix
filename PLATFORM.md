# The Studio beyond Neoflix

The Studio was made for one site, neoflix.care. This file is the plan and
the log for making it serve other sites too, and for letting any site made
with it move entirely into its owner's hands. Working branch: `claude/studio-platform-1797898101`.

**Neoflix is the reference and keeps benefiting.** What gets built here is
what was made for Neoflix, made general. So the shared code is developed
in this repository, on the real site; there is no separate fork that
Neoflix would fall behind. A change that serves other sites but makes
Neoflix worse is not done.

## Where a site can stand

Four ways to run a site. They differ only in who holds what, so a site
can move one step at a time, either way, and stop anywhere.

| | Together | On call | In your name | On your own |
|---|---|---|---|---|
| Words and pages | owner, with help | owner | owner | owner |
| Publishing | developer looks first | owner | owner | owner |
| Domain | owner | owner | owner | owner |
| Repository | developer | developer | **owner** | owner |
| Hosting | developer | developer | **owner** | owner |
| Google sign-in client, GitHub App | developer | developer | **owner** | owner |
| Who may sign in (admins) | developer | owner, asks developer | **owner** | owner |
| Updates to the Studio | developer | developer | developer, invited | **owner, or whoever they ask** |
| Developer's access | everything | everything | as a guest | **none** |

The domain and the words are the owner's from the first day. The last
column has to work with nobody left to ask: the site must build, publish
and sign people in without any account, key or service of the developer's.

## The review (2026-12-22)

What already carries over to another site as it is: the block editor and
the markdown round trip, drafts and change requests, comments, history,
the page tree with its levels and phases, media, search, Site health and
its diary, Visitors, Google sign-in with admins and moderators, previews.
That is most of the Studio's 29,000 lines.

What ties it to Neoflix, largest first:

1. ~~The site's own pages are wired in by hand.~~ Done, see the log. One
   editable page was described in eleven places, among them `PAGES` (SitePage), the sidebar, the
   command palette, `SITE_FILES` (changeSummary), `PREVIEW_CONTENT`,
   `PUT` (draftContent), `EDITABLE_FILES` (gate), `SITE_LABELS`
   (watchRun). An ordinary page's editor is drawn from a
   description now; one line in `draftWords.js` is still by hand.
2. ~~Nothing starts from empty.~~ Done: `starter/`, see the log.
3. **Setting up is a developer's afternoon**: Google client, GitHub App,
   Netlify variables, from a page of instructions. That is also the list a
   departing owner has to go through, and nothing checks it for them.
4. ~~A new editor gets a short welcome, not a guided start on a site that
   is still blank.~~ Done: `site.start.js`, see the log.
5. **No licence.** The repository is public without one, so nobody, the
   client included, formally has the right to keep running the code.
6. ~~Updates have no route to a second site.~~ Done: `update.mjs`, see the log.
7. ~~The site's name, address and repository were typed in some thirty
   places.~~ Done, see the log.

## Open, most valuable first

- [x] Visitors can send something in, an editor puts it on its page. Off
      until a site switches it on. See the log.
- [x] Switch such a kind on in the Studio, instead of in the code. A new site
      comes with a page for stories, off. See the log.
- [x] Its words before it is live. See the log.
- [x] Pages kept by someone who can change those and nothing else, such as
      a hospital's own page. The gate holds them to it. See the log.
- [x] Somewhere for the hospitals' own pages to stand: a chapter of the
      toolbox, whose front page lists them by itself (`{% pages %}`).
- [x] Someone's page that moves to another address stays theirs. See the log.
- [x] Answers to what someone sent in, read by an editor first. See the log.
- [x] Subjects that gather what was sent in and who works on it. See the log.
- [x] An overview of a chapter's pages that shows what is new on each: a line
      its keeper writes, and the newest thing they sent in. See the log.
- [x] Someone who sent something in hears that it is on the site, and that it was
      answered: an editor writes to them, with the message ready. See the log.
- [x] Watching together: a hospital opens a session, others ask to join, an editor
      passes that on. See the log.
- [ ] A worksheet to fill in, print and keep, for any site with a guide. Neoflix
      has one of its own (`pages/session/`); make it shared when a second site
      wants one, not before.
- [ ] Accounts for contributors, following, direct conversation: that needs
      sign-up, a database and someone who moderates. A part of its own, if it comes.
- [x] Two people who changed the same sentence: she sees both and chooses.
- [x] An editor that builds itself from a description of the page's
      fields, so an ordinary page needs no code in the Studio at all.
- [x] A field for a picture, chosen or uploaded in the editor.
- [ ] Pictures nothing shows any more stay in the page's folder. Site
      health could list them.
- [x] *Who holds what*, in the Studio (`#/holders`), and a move-out guide
      with a script that checks the steps (`MOVING-OUT.md`,
      `scripts/moving-out.mjs`). See the log for what isn't proven.
- [x] A copy of the whole site to take home, for someone without a GitHub
      account. See the log.
- [x] Pictures in pasted text no longer vanish without a word. See the log.
- [x] After publishing: it is on the site, or it didn't get there. See the log.
- [x] Nothing an editor writes can stop the site from being built. See the log.
- [x] The day this goes live, rehearsed with two editors in the middle of
      something. See the log.
- [x] The site passes the automatic accessibility rules a public institution goes by. See
      the log.
- [x] Words an editor typed are not lost when a tab, a browser or the internet stops. See
      the log.
- [ ] Rehearse the move with a throwaway site and two accounts.
- [x] A starter site: a homepage, a toolbox of one page, privacy, and the
      Studio. Built in CI, so it can't rot.
- [x] A new toolbox page is filed under its name, not as `untitled`.
- [x] Change a page's address from the Studio, with the redirect written
      for her.
- [x] A moved page's history goes on under the names it had.
- [x] The papers (`/publications`) as a part a site can switch on.
- [ ] The editors of Neoflix's homepage and /neoflix still travel with the
      Studio to every site, unused.
- [x] A guided start for a blank site: from the first headline to live.
- [x] A page of the site's own, such as *About us*, made in the Studio and put
      in the bar. See the log.
- [x] A page that was deleted and is made again gets its old address back.
- [x] Setting up signing in, step by step at the Studio's own door.
- [x] The same for the start before that: from a repository to a site that is up,
  without a terminal. See the log. What is left is a repository to start
  from; see *For the owner*.
- [x] What an editor sends is checked for being words, on the server.
- [x] The site's name, contact and organisation, set from the Studio by its
      admins.
- [x] A second pair of eyes before publishing, chosen for each person and
      kept by the server.
- [ ] How much the Studio explains, as one setting she turns down.
- [x] An admin sees that something waits for them, and can answer "not yet".
- [ ] The same by mail, for an admin who seldom opens the Studio. It needs a
      mail service, and with it another account for the owner to hold.
- [x] A way for other sites to take updates, and to decline them:
      `scripts/update.mjs`.
- [x] Updates without a terminal: *Get the newest Studio*, a button at
      GitHub.
- [x] An admin sees in the Studio that there is a new version, with the way to
      that button.
- [x] A `CLAUDE.md` for new sites, and the shared rules it points to
      (`website/RULES.md`).
- [x] Site health names what someone left behind on a page, and links to a
      heading that is gone. See the log.
- [x] A heading that is renamed takes the links to it along. See the log.
- [x] Whoever writes on while the Studio saves keeps the cursor and every word.
      See the log.
- [x] The same when a colleague saves meanwhile. See the log.
- [x] Two people who changed different parts of one page aren't asked anything any more. See the log.
- [x] A page says when it was last checked, and is brought up again after a year. See the log.
- [x] Site health finds typos on all pages at once, and corrects them with a click. See the log.
- [ ] Typos in the words outside the toolbox (homepage, papers), and in other languages than English.
- [x] A reader can say under a toolbox page that something isn't right; it stands beside that page in the Studio. See the log.
- [x] The visitor numbers of a year stay, and can be saved as a spreadsheet. See the log.
- [x] A word or name can be changed on every page at once. See the log.
- [x] What holds and saves an editor's words, read again by someone who hadn't written it. See the log.
- [x] A new site, made and filled by someone who had never seen it. See the log.
- [x] A site in Dutch: the bar, buttons, forms, dates, the privacy page and the mails to senders. See the log.
- [x] The starter's own example texts in Dutch as well, for as long as nobody has changed them. See the log.
- [x] A QR code for every page, made in the Studio. See the log.
- [x] A colleague without the Studio can read a change before it is live. See the log.
- [x] In that preview, the changed passages marked for the reader. See the log.
- [ ] The same on the homepage, /neoflix and the publications, and for a changed picture or caption.
- [x] A page, or one for each chapter, from a Word file somebody has already. See the log.
- [x] A page as a Word file, for whoever reads and corrects there. See the log.
- [x] What a colleague changed in that file, back onto its page: shown passage by passage, for the editor to take or leave. See the log.
- [ ] A new row in a table and a new picture from such a file, put on the page as well; now the editor does those.
- [x] A photo or film no longer says where and when it was made. See the log.
- [x] Documents to download may hold more than you see: an editor is shown what, before it is stored. See the log.
- [ ] Site health could name the documents that hold comments or cropped pictures, for sites with many.
- [x] For each file: whose it is, and whether the people in it agreed. See the log.
- [ ] The same for the pictures and films of the homepage and the other pages of the site, which aren't in Files & media.
- [ ] Several Word files at once, and a Word file into a page that exists.
- [ ] A site from before 23 December 2026 gets the choice of a language only when its developer adds it.
- [ ] The PDFs of papers stay in the build while the papers' page is switched off.
- [ ] Three traces of Neoflix the trial below still finds: the retired
      GitBook space's addresses (`legacyGitbookUrls.js`,
      `renderMarkdown.js`), the developer's credit in the footer, and
      the contact section's own words (those are content, and right).

## For the owner of the platform

- **Putting this branch live.** Rehearsed on 2026-12-22 and 23 (see the log). Best at a moment nobody
  is writing in the Studio, and ask editors to reload it afterwards: the version that is live
  now can reload itself while someone types, shortly after any publish, and loses what is typed
  as the first save starts a change request. Change requests,
  unsaved words, sign-ins and invited people all come through. No new setting is needed.
- **Accessibility, for a public institution.** The automatic rules pass (see the log), but they
  find only part of it. If the hospital counts this site as one of its own, it will want an
  audit by a person and a statement on the site. That is its call; no statement is on the site.

Decisions that aren't the code's to take. Until they are taken, the
default applies.

- **Remarks from readers on Neoflix.** `remarks` on in `website/site.parts.js` puts one line under
  each toolbox page. It asks for less than Lessons and shows nothing of anyone on the site, so it is the
  easiest to start with. Somebody has to read them. Default: off.
- **When someone withdraws their consent.** Taking a picture away in the Studio takes it off the site. It
  stays in the repository's older versions, which are public, until whoever has the rights there rewrites
  them. The Studio says so when such a file is deleted. Who does that, and how soon, is worth agreeing on beforehand.
- **Lessons on Neoflix.** `on: true` in `website/site.parts.js` opens the
  page and its form, and `lessonAnswers` the answers under each lesson; the Studio doesn't offer the switch here yet. The questions and what a sender confirms are a
  proposal. Default: off.
- **The subjects of the lessons.** `LESSON_SUBJECTS` in
  `website/pages/lessons/content.js` holds five as a proposal, with nobody
  listed as working on them. Default: they wait with the page, which is off.
- **Watching together on Neoflix.** `openSessions` in `website/site.parts.js` opens
  `/watch-together`. Someone from another hospital then sees a recording of a
  patient, so a privacy officer has to say first whether the parents'
  permission, as hospitals ask it now, covers that. The form asks the hospital
  to confirm that it does. Default: off.
- **The canonical address points at a redirect.** `SITE_URL` says
  `https://www.neoflix.care`, and that host answers with a 301 to
  `https://neoflix.care`. Search engines are told that the real page is
  one that redirects. It is now one line in `site.config.js`; it changes
  every page's canonical, so it is a change of its own. Default: left as
  it was.
- **The licence.** Wording needs a decision and a lawyer. Default: none
  in force, no licence file added.
- **Who holds what on Neoflix.** `website/holders.config.js` takes the
  owner's GitHub account and, for the domain, hosting, Google project and
  updates, `owner` or `other` with a date. The file is public. Default:
  empty, and then the Studio's sidebar doesn't list the page.
- **A rehearsal of the move** needs two GitHub accounts, two Netlify teams
  and a throwaway site. Worth doing before anyone relies on steps 7 and 8.
- **A repository to start from.** A new site can start in the browser once
  `new-site.mjs`, run with only `--to`, has filled a repository that is marked
  as a *template* at GitHub. Whoever may see it presses *Use this template* and
  has their own. It can be private, and then only people who were let in can
  use it. The licence comes first: this hands the code to someone. Default: no
  such repository.
- **An old key.** The retired GitBook workflow could write to this
  repository. If its token or deploy key still exists, delete it.
- **Where the shared code lives** once a second site exists: here, or in
  a repository of its own that both sites take from. Default: here.

## Log

**2026-12-22, whose site this is.** Expected: the name is spread thin, so
one file could hold it. Built `website/site.config.js`; the site, the
Studio, the build and the Netlify gate all read it, and
`site-identity.test.mjs` fails when a name, address or repository is typed
elsewhere. Proof one: every HTML, sitemap, robots and llms file is the
same as main's, apart from the hashes in script names. Proof two: a trial
build with a made-up name, address and repository came out as that site's,
Studio included, with the four traces listed above. Learnt: the smoke
check that keeps Studio code off the public pages looked for the words
"Neoflix Studio", which no longer stand in the built files once the name
is put together from the config. It would have passed forever without
checking anything. It now looks for a storage key, and fails if it can't
find that key in the Studio itself.

*Left alone on purpose:* the `neoflix-studio-…` keys in the browser's
storage. They are never seen, and renaming them would sign editors out
and lose their unsaved drafts.

**2026-12-22, one description per page.** Expected: eight lists could
become one without the Studio looking any different. There were eleven,
and it could. `website/site.pages.js` names each page, its address, its
files and the values edited in them; the sidebar, palette, page screens,
thumbnails, preview, change requests, Site health and the gate read it.
The gate's list of writable files comes from it as well, and a test keeps
that list to content modules, so an editor can't widen it from the
Studio. A page nobody wrote wording for still gets a readable change
request ("About: edit “Sections”"). Still by hand for a new page: its
editor, and one line in `draftContent.js` for the preview.

**2026-12-22, who holds what, and moving out** (done in a session of its
own). The page says for seven parts who holds them and how that is known:
checked just now, written down by someone, or not known. A statement is
never shown as a check. The guide has ten steps, each with a way back until
the old keys go. *Proven:* who gets an answer from the server and that it
holds no value, id or address (tests); the page with the real gate before
a stand-in for GitHub; the script against this site and against a copy with
a made-up owner. *Not proven:* the endpoint on Netlify, a real GitHub App,
and the move itself. *Learnt:* the hosting has to move before the keys,
because the keys are settings there. The owner's GitHub App has to work
before the repository moves, or saving breaks. Netlify and Google don't
show a secret again, so the old one must be kept as the way back.
Netlify's documentation doesn't say whether visitor numbers, the diary and
the moderators survive a transfer, so the guide copies them first. Mail
forwarding and the homepage film sit in two more accounts; they are in the
guide, not on the page.

**2026-12-22, an editor drawn from a description.** *Expected:* one general
editor can draw /neoflix exactly as it was, and a new page without code in
the Studio. A page's `edit` in `site.pages.js` lists its fields and lists.
*Proven:* the /neoflix editor is drawn from its description now, and its
HTML is the same as before on a laptop and a phone, apart from the anchors'
names. In a copy of the site, a made-up About page (a heading, a text, two
lists) could be edited, added to, reordered and removed from, and the
preview followed. Its changes are worded with the names on its fields.
*Learnt:* the preview lost the empty list of an item that was new, and a
page that reads that list then crashed. Nothing on Neoflix could be added,
so it had never shown; fixed in `draftContent.js`. *Missing:* a field for a
picture.

**2026-12-22, pictures.** *Expected:* a described page can have pictures
without the sign-in gate opening more than that page's folder. *Proven,* in
the copy with the made-up About page: a 12-megapixel photo with a location
in it was stored upright, at 1500 by 2000 pixels, without the location; the
preview showed it before it was saved; the same picture could be used
twice; an upload that was replaced before saving wasn't saved. The gate
takes only webp, jpg and png with a plain name, in a folder a page names
(tests). Neoflix names none, so nothing opened there. *Not proven:* Safari,
which may not write WebP; it then stores a JPG. *Learnt:* a new picture
has to clear the old one's description, or a screen reader describes a
picture that is gone.

**2026-12-22, a starter site.** *Expected:* a new site is the shared code
plus a small folder of its own files, if the shared code stops importing
Neoflix's. It did so in eight places. Data and code were taken apart there
(`records.js`/`paper.js`, `routeMeta.js`/`pageMeta.js`, `draftWords.js`,
`site.nav.js`, `privacy/ours.js`), and what was left of Neoflix in the
Studio's own wording comes from the site's settings now. `new-site.mjs`
makes a site of 246 shared files and 28 of its own. *Proven:* a made-up
site was made, built and tested; its homepage was edited in its Studio
with the preview following, a toolbox page added, both saved, and the
result built again. Neoflix came out the same: every HTML file apart from
script names, and on eight pages at two widths the bar, the dock and the
text. *Not proven:* a new site on Netlify, with sign-in. *Learnt:* using
the Studio on an empty site showed two old faults. The first save of every
new change request described edited words as "added", because opening the
change request forgot the old text; fixed, with a test that fails on the
old code. New pages keep the address `untitled`; that is next. The privacy
page is shared on purpose: it says what the code does, so an update to the
code brings its text along.

**2026-12-22, a page gets its name before its address.** *Expected:*
moving the file once the page has a title. *Dropped before building:* the
editor is made afresh for each file, so a move while she types would cost
her the cursor and the undo history. *Kept:* the Studio asks for the name
first and shows the address under it as she types (new page, sub-page,
copy, level). An address carries no typed number, no dot, no "and" for
"&", and a name that differs from another only by capitals gets `-2`.
*Proven* in a trial site's Studio: made, cancelled, copied, saved. *Learnt
on the way:* "new page" typed in the palette opened any page holding those
words before the action of that name; an action typed out in full comes
first now. And a change request that added a page was titled "add “X”,
reorder contents"; only a real reordering says so now.

**2026-12-22, taking an update.** *Expected:* if a site remembers which
version of each shared file it was given, an update can tell what the site
changed from what is new, without a fork or a shared git history. Built
`update.mjs` and the record `website/shared-code.json`. Untouched files get
the new version; a file both changed is put together when the changes are
in different lines; otherwise the site's stays and is named, now and at the
next update. Declining is not running it. It never commits or publishes, and
asks for committed work first, so it can be undone. *Proven:* a site was
made from the code as it was a round ago, one word of its Studio was
changed, and the last round was taken as an update: nine shared files came
in, the changed word stayed, and the site built and passed its tests.
*Not proven:* an update from GitHub's main, which needs this branch merged.
*Learnt:* the CI job that builds a site from `starter/` was handed to every
new site, where it could only fail. It has a workflow of its own now, that
stays here.

**2026-12-22, the first steps.** *Expected:* a new owner needs one next
thing to do, not an explanation of everything. The overview of a new site
lists five steps, with help and a button at the one she is at. Nobody
ticks them off: a step is done when the site no longer says what it said on
the first day, and the last one when visitors can read any of it. The list
is a file of the site's own (`site.start.js`), so a developer can add a
step; Neoflix's is empty and its overview is as it was. She can hide it, and
Settings brings it back. *Proven:* a blank site walked from the first
headline to merged, on a laptop, with the list on a phone in dark mode.
*Learnt:* "done" first meant "a change request was merged", which would
never come true for someone who saves straight to live; what the live site
says is the better question. A test holds the steps against the starter's
words, or a changed sentence there would tick a step by itself. The walk
also showed two clumsy lines in change summaries ("the under the headline",
"edit /"), fixed for every site.

**2026-12-22, a second pair of eyes.** *Expected:* people let go of each
other in steps, so "may edit" and "may publish" have to be two things. An
admin now chooses for each moderator who puts their work live. The gate holds
it: a call that can change the live branch is refused for someone whose work
waits for an admin, whatever their browser sends. Everyone invited before
this publishes as they did. *Proven:* the built Studio with the real gate
against an imitation GitHub: invited, edited, asked, a merge sent by hand
refused, merged by the admin. *Not proven:* on Netlify with a real Google
sign-in. *Limit:* it holds for people who sign in with Google. Whoever signs
in with GitHub has GitHub's own rights, and a protected branch there is the
way to say the same.

**2026-12-22, addresses.** *Expected:* the last thing about a page she
couldn't do herself. A page's menu now changes its address: files, links,
comments and redirects follow. *Found on the way, and worse:* deleting a
page in the Studio left the redirects that led to it pointing at nothing,
and the build refuses that, so one deleted page would have stopped every
later change from going live. That held for every page Neoflix has.
Now a deleted page's addresses lead to the page above it, and the Studio
goes over both redirect tables before each save, so a change taken back
leaves nothing behind either. *Proven:* every page of the real toolbox moved
once and deleted once, on paper; a chapter moved and a page deleted by
clicking through the real gate, merged in an imitation GitHub, and the result
built, with all old addresses answered. The same deletion as it was before
stops the build. *Not proven:* two people moving the same page at once.
*Learnt:* a rule the build enforces needs somebody who keeps it for the
editor; else it is a trap that only springs after she has pressed Merge.

**2026-12-22, words and nothing else.** *Expected:* opening the site's name
to editors, by letting the gate into `site.config.js`. *Did something else
first:* the gate knew which files an editor may write and not what was in
them, and the words live in files that are code. An invited editor should
not have to be trusted with more than words. Now the server compares before
and after at every place where a branch can move. *Proven:* a test that
tries some fifteen ways round it, on real git objects; every text and number in
every content module changed and let through; all four pages edited in the
real Studio behind the gate, saved and merged; the one edit to these files
made from the Studio so far passes as well. *Found on the way:* restoring an
old version of a site page would have put the old code back too. It brings
back the words now. *Costs:* three to five extra questions to GitHub a save.
*Not proven:* how long that takes on the real thing; the imitation answers
at once. *Learnt:* check what comes out, not what goes in. The first plan
was to look at the files as they are sent, and there is more than one way to
make a commit.

**2026-12-22, site details.** *Expected:* one more described page would do
it, now that the gate can tell words from code. It did: a list entry, a field
that checks itself, and a mark for "admins only" that the gate holds
moderators to. *Proven:* renamed in the real Studio behind the gate to a name
with an ampersand, quotes and plus signs, merged, and the site built from
the result: titles, search data, footer address, manifest and the Studio's own
name all follow, and every test passes under the new name. *Found:* the
Visitors page put the site's name in a pattern unescaped, and a name with
brackets would have broken it. *Learnt:* a name being retyped is empty for a
moment, and autosave doesn't wait. What isn't right yet stays in the box and
doesn't reach the file.

**2026-12-22, rules for whoever comes after us.** *Expected:* an assistant on
a new site goes wrong without the rules, since shared code points to them
in some thirty places and the file wasn't there. *Tried:* two fresh sites and
two assistants with the same request (a page she can edit, a new address for
the toolbox's front page, "how many people come back?"), one with the rules
and one without. *Result:* hardly any difference. Both made the page editable
in every place it has to be, kept the old address working and left the
visitor count alone because of what the privacy page promises. The notes in the
files themselves had done the work. One request, one run each: that says the
site can be handed over, not that rules never matter. They stay, because the
code and Site health point to them. *What the trial was worth instead:* both
had to change shared code for a dock icon, and for the front page's address
(now said: that one stays `/toolbox`). And one of them looked at 768 pixels
and found a fault we had missed on Neoflix itself: between 600 and 768 pixels
the site's bar lay over the toolbox's own, so an upright iPad Mini had no menu
and no search. Fixed. *Learnt:* let somebody new do a real task now and then;
it finds more than reading our own rules again.

Checking that repair turned up another: a link to a heading
(`/toolbox/…#some-heading`) opened at the top of the page, at every width,
because the jump came before the text did. It now jumps when the text
arrives.

**2026-12-22, updates without a terminal.** *Expected:* the updater is
enough; it only needs somebody to press something. Every new site now has a
workflow at GitHub that runs only when asked. It takes the new version, builds
the site with it and runs its tests, and only then puts it on a branch and
gives a link to look at it. *Chosen:* not from the Studio's server, which lets
through words and nothing else; a door for code there would undo that. The job
that runs the new code can't write, and the job that writes runs none of it. It
ends at a link and not at a pull request, because GitHub doesn't let a
workflow open one by default, and one that a person opens gets its checks and
preview by itself. *Proven:* its steps, run as written against a stand-in
repository with four kinds of news: a good version came on a branch with the
site's own headline untouched, a broken one changed nothing and said so, and
twice there was nothing to take. *Not proven:* a run at GitHub itself; that needs
a second site. *Left out:* the workflow files, named in the report as something
to do by hand.

**2026-12-22, asking and answering.** *Expected:* a writer's question can live
in the change request itself, in the line that already says who opened it, so
it needs no mail service, no storage and no new right for the server. It could:
*Ask to publish* puts it at the top of the admins' overview, an admin merges it
or answers *Not yet…* with a note, and the writer finds that at the top of
theirs. *Proven:* two people in the real Studio behind the gate, asking,
answering, improving, asking again and publishing; a writer who sent an admin's
answer by hand was ignored, and an answer with code in it came out as plain
text. *Left out:* mail, for now. The message to copy stays, for a hurry.
*Learnt:* an answer matters as much as the question; without "not yet" the
question would have stood on the admins' screen until they published.

**2026-12-22, is this branch safe to merge?** *Expected:* visitors see no
difference but the two faults mended in the toolbox. *Proven:* main and this
branch built side by side. The HTML of all 86 pages is the same but for the
order scripts load in; nine addresses on four devices, 36 pairs of pictures,
differ only on a small upright tablet, where the toolbox now has its menu. The
site's scripts grew by 0.7 KB, the Studio's by 8. Then the Studio: five
edits begun in the version that is live, some saved in a change request and
some not, with this branch merged under them while the tab stood open. All five
arrived on live, one line changed in each file and nothing else. *Learnt:* the
imitation GitHub the tests use called it a conflict whenever both sides had
touched a file, and real git doesn't; it now lets git do the merging. The
rehearsal also showed what is left when two people change the same sentence:
nothing. That is the top of the list. *Not proven:* the deploy itself, at Netlify.

**2026-12-22, the same words, twice.** *Expected:* GitHub gives up on a file as
soon as both sides changed the same lines, but nearly all of it needs no
person: only the sentence does. So the Studio works out the rest and asks about
that, with both versions side by side. *Proven:* two people changed one
paragraph and the tagline. Merging asked two questions, offered both edits to
the paragraph as one, and live got what was chosen, an edit elsewhere in the
same change request, and what the other had published. 400 random texts: nothing
one side alone changed was lost. *Changed on the server:* it accepts a commit
that brings live in, judged by what it makes of the live site. An older live is
refused, or old code could come back in by that door. *Learnt:* after *Bring in
live changes* on a change request that wasn't open for editing, the Studio
went on asking GitHub to merge the version before it, until its next look at
the list up to two minutes later. By the code it did so before this too; only a
rehearsal that went on to merge showed it. *Not covered:*
two people who move the same page to different places choose by file, and may
have to put the page tree right by hand.

**2026-12-22, the first hour of a new site.** *Expected:* the hardest part of a
new site isn't the Studio but getting into it: three services, seven settings,
and a door that showed a field for a GitHub token and no word about what was
missing. A list of steps alone wouldn't do; it has to say whether each one
works. *Built:* the door is the guide, with the site's own values to copy and
GitHub's form filled in. The server tries every part by using it. *Proven:* a
new site taken through it in a real browser against imitations of Google and
GitHub, with a wrong secret, an App not installed and an App allowed too little on the
way; each said what it was, and the next step opened by itself. Google itself
was asked once with a made-up client, and answers as the check expects. Nothing
that is filled in can be read from it (a test looks). On a site that works
nothing changes: the guide isn't asked for. *Learnt:* a setting that is present
says little; the old check called a wrong secret "enabled". *Not proven:* with
real accounts. That needs the rehearsal further up.

**2026-12-22, hearing of a new version.** *Expected:* counting commits would
nag about things nobody notices, in words nobody outside this repository
understands. So the news is a short list written for people (`studio/news.json`)
that travels with the Studio; what is in it at the source and not on the site
is what a new version brings. *Proven:* in a real browser behind the gate: an
admin of a site that takes updates sees it on the overview with the way to the
button, puts it away until something newer comes, and finds it in
Settings. A moderator sees nothing, and neither does Neoflix, which has nowhere to
take updates from. *Learnt:* a test with odd input found that an entry without
an id got through, because JavaScript reads "nothing" as the word `undefined`.
*Left out:* pressing the button from the Studio. The server would need the right
to run workflows, and with it more than words. *Not proven:* whether the App of
one site may read the public list of another at GitHub; if not, the server asks
again without its credential.

**2026-12-22, visitors send something in.** *Expected:* a site where others
share what they learned needs no accounts and no database to begin with: a
form, a list to read, and the way of publishing that already exists. So what
is sent waits in Netlify Blobs, and putting it on its page is an ordinary edit
of that page's file. Nothing new may publish anything, and an owner who moves
out has every published lesson in the repository. A site says in one file
(`site.contributions.js`) what can be sent in; the page, the check, the
Studio's list and the privacy text follow from it. *Proven:* in a real browser
behind the gate, with the part on: sent from a laptop and a phone, counted in
the sidebar, one turned down, one put on the page, read over, published, and its
waiting copy gone once it was live. A date, a long number or an address in the
text is pointed out to the sender and to the editor. With the part off, the
build has no such page and the server takes nothing. *Learnt:* the first item in
an empty list was told in a change request as "the whole list changed"; now as
one item, for every list. *Not proven:* the form on Netlify itself, with its
store and its limit of five a minute per address. *Neoflix:* described and
switched off (`/lessons`), so nothing on the site or in its Studio changes.

**2026-12-22, someone who keeps certain pages.** *Expected:* a hospital that
keeps its own page needs no new kind of account, only a list of pages on the
one it has, and one rule in the gate that looks at the outcome: everything
their change request makes of the live site has to be in those pages. *Proven:*
in tests against a fake GitHub with real branches: another page, the page tree,
the homepage, a new page, a deleted page and another's picture are each refused,
on a branch of their own and as a next step on one; somebody else's change
request can't be added to, renamed, closed or deleted. In a real browser behind the
gate: invited for one chapter, they see that chapter's pages and nothing else,
edit, save and ask; an admin publishes, and later gives them another page.
*Learnt:* to GitHub a change request is an issue too, so the call that settles a
comment could have closed anyone's; and judging each step instead of the outcome
would have let them add to somebody else's work. *Chosen:* they never publish,
since merging puts live whatever else is in there, and they don't see what
visitors sent in, which has addresses in it. They can't add, move or rename
pages: an admin makes the page, they fill it. *Neoflix:* an admin finds one more
choice under *Settings → People*; for everyone there now nothing changes.

**2026-12-22, an overview that keeps itself.** *Expected:* a page that lists
the hospitals, switched on per site like the lessons. *Chosen instead:* a block,
*Pages under this one*, for any page of the toolbox: a card for each page
under it, with its name and description. The hospitals are then a chapter like
any other, an admin adds one by adding a page, and there is no second list, no
switch and no new kind of page. *Proven:* in a real browser behind the gate:
put in with `/`, the same cards in the editor, in the preview and on the built
site (laptop, tablet, phone); a page that is renamed is renamed on its card; a
page with nothing under it says so to the editor and shows visitors nothing.
*Dead end:* a page of its own at `/hospitals`: it needed its own route, words,
search entry and editor, and a list of names somebody had to keep. *Neoflix:*
one more block in the `/` menu; no page uses it, so the site is the same.

**2026-12-22, a made-up hospital tried the blocks.** *Expected:* a rich page of
a hospital's own needs nothing new. *Found, by making one with pictures, steps,
tabs, cards and a list to tick:* two gaps. The cards of *Pages under this one*
didn't show the page's cover, though a page can have one; now they do, and the
file is kept in the build. And an admin who read what a hospital had changed saw
`{% hint style="success" %}`; now it says *Green callout*
(`studio/core/blockWords.js`), also in a page's history. A line that isn't known
there is shown as it is, and so is a change the words would hide, such as a
picture's width. *Proven:* in tests, and by clicking through the real editor
and the real before-and-after view at three sizes. *Neoflix:* no page has a
cover or uses the block, so the site is the same; what changed reads easier.

**2026-12-22, a part switched on in the Studio.** *Expected:* one yes or no in a
file the Studio may write, and everything else follows, since it already follows
from the list of kinds. *Built:* `site.parts.js`, a `switch` field for any page
described in `site.pages.js`, and a page for stories in every new site, off.
*Proven:* a new site made from the starter; an admin behind the real gate
switches it on and publishes; the site rebuilt from exactly that has the page,
the entry in the bar, the form and the paragraph on the privacy page; a visitor
sends a story; switched off, all of it is gone. *Learnt:* off is harder than on.
A story that still waited would have become invisible and never been deleted,
against what the privacy page promises, so *Sent in* stays until nothing waits.
The privacy page's date had to be set by hand; now it follows the day of the
switch, and trying the switch out and back leaves no trace. *Neoflix:* the file is
there, Lessons is off, and the Studio shows no switch, so nothing changes.

**2026-12-22, the footer and the introduction on phones.** *Expected:* the last
sentences on Neoflix that sat in the code instead of in the words become as
editable as the rest, without changing how the pages look. *Built:* `FOOTER` with
the homepage's words and `PHONE_INTRO` with the Neoflix page's; the first is a
section of the homepage's editor, the second only a description in
`site.pages.js`. *Learnt:* the description was enough for the second, preview and
gate included; an editor of its own costs more each time. A copyright year is not
a word but a fact about today, so only the first year is asked. And the homepage's editor
travels to every site though only Neoflix uses it: what it took from Neoflix's
words broke a new site's build until it moved to `lib/`. *Neoflix:* the
pages read the same as before; the Studio has the new fields.

**2026-12-22, a page that moves stays with whoever keeps it.** *Expected:* follow
the table of old addresses and be done. *Dead end:* a deleted page has a row in
it too, to the page above, so following the table would hand a whole chapter to
someone who kept one page of it. *Built:* the row only names a candidate, and
the commit that took the old file away has to show the new one arriving in it,
in the same shape and from that page alone (`server/movedGrants.js`). In doubt,
nothing, and an admin chooses. *Proven:* on the 66 pages Neoflix once moved: 60
found, none wrong, and the other six had become chapters, which is more than was
given; one of them asked of GitHub itself; and in the Studio, an admin moving a
page and its keeper going on with it. *Left:* a page moved out of a chapter
someone keeps is no longer theirs, since they were given the chapter.

**2026-12-22, the words of a page before it is live.** *Expected:* a page that is
off stays in the list the Studio reads, marked as off, instead of being left out.
*Built:* that, a link under the switch, and a note above its editor that says why
there is nothing to see yet. In the sidebar it only appears once the switch is
on in her version, so a part nobody uses doesn't lie in the way. *Proven:* on a
new site an admin wrote the title first, switched the page on, and both went
live in one change request. *Learnt:* between publishing and the new build the
Studio still thinks the page is off; it says that the page is on its way.
*Neoflix:* its list still leaves Lessons out while that is off, so the Studio
looks the same.

**2026-12-22, answers.** *Expected:* an answer is one more kind of thing visitors
send in, so the form, the server, *Sent in* and the privacy page need little new.
*Built:* that. A kind can say what it `answers`; it has no page of its own, and
carries the id of the one it belongs to. The form opens under that one, and so
does the answer once an editor has put it there. It has a switch of its own,
apart from the page's. *Proven:* on a new site a visitor answers a story, on a
laptop and on a phone, an editor reads it, puts it under the story and publishes
it. *Learnt:* removing a story would have left the answers to it in the file,
unseen on the site but public in its source. So a list can now stand `under`
another: whoever removes the one is told how many go with it. *Not done:* the
one who is answered hears nothing of it; that takes mail or an account.
*Neoflix:* Lessons and its answers are both off, so nothing changes.

**2026-12-22, something to work with.** *Asked:* what is missing. *Found, by
reading the toolbox as the chair of a session:* it explains the work in about ten
pages and has nothing to fill in. The published study measured what that costs
(two to three hours to prepare one session), and the thesis names the challenge:
to make it ordinary care instead of something that depends on a few dedicated
people. *Built:* `/session`, a worksheet: consent, what the people in the
recording said, which pieces to show, the programme by the clock, a feedback form
on paper, and what came up, with who takes it further. What is still open goes
along to the next session, the step of the method that is easiest to forget.
*Chosen:* nothing is sent or kept in the browser, because hospital computers are
shared; who wants to keep it saves a file. While a consent is missing, the
printed sheet says so first. *Proven:* tests, and filled in, printed, saved,
opened and carried over in a real browser at three sizes. *Not proven:* that it
saves a chair any time; only a chair can say. *Neoflix:* the page is off. What
does change: twelve links in the toolbox ended at GitBook's sign-in page and now
go to the papers' own pages, and Site health finds such links.

**2026-12-22, permission to start.** *Found:* the toolbox has a sample protocol to
get permission, as one block of text, and what four places arranged stands on four
pages. A unit has to put its own answers together from that, before anyone may
press record. *Built:* `/proposal`: the plan, the hours, what a privacy officer asks
with what each of the four does under it, and who has to agree. It prints a
proposal, a page for the privacy officer and a comparison. *Chosen:* an empty
answer is printed as something to decide together, so a half-filled form is a good
start for a talk. Nothing in it says what the law is. *Taught:* a second worksheet
showed what was shared, so saving, opening and printing are now
`pages/worksheet/`; the words stayed with each page. *Proven:* tests, and filled in,
saved and printed in a real browser at three sizes. *Not proven:* whether a privacy
officer finds it enough; one should read it. *Neoflix:* the page is off, nothing
changes. *Seen, left alone:* the toolbox's sample protocol says patient consent is
"not mandatory for quality improvement (GDPR guidelines followed)". That is one
hospital's answer, and a reader elsewhere can take it for a rule.

**2026-12-22, in the language of the ward.** *Found:* everything on the site is in
English, and so were the invitation and the feedback form that a chair hands to
colleagues who speak Dutch all day. *Built:* `/session` in English and Dutch: the
form, the printed sheets, the invitation, the message for the team. It can be
switched halfway without losing anything, the saved file remembers it, and
`/session?lang=nl` opens in Dutch. *Chosen:* the Dutch stands beside each English
text in the same file (`text`, `textNl`), so whoever changes one sees the other, and
the Studio shows both; a test fails when a text has no Dutch. The terms are those
of the thesis's Dutch summary. *Taught:* this is a small form of a second
language. For whole pages it would double every editor; that needs something
else when a site asks for it. *Not proven:* the Dutch hasn't been read by someone
from the ward. *Neoflix:* the page is still off.

**2026-12-22, a leaflet for parents.** *Found:* the site speaks to staff only. The
thesis leaves open how parents can take part, and quotes research in which parents
who watched the recording held staff less responsible for mistakes. The toolbox
advises openness and has nothing to hand out. *Built:* `/parents`: a unit chooses,
for six questions a parent has, the sentence that is true there, and prints a
leaflet in English, Dutch or both. *Chosen:* whole sentences instead of fields to
fill in, because then both languages are always right and the unit reads exactly
what it promises. Nothing is chosen beforehand; while something is open, the
leaflet says that it is a draft. *Proven:* tests, and made, saved and printed in a
real browser at three sizes. *Not proven:* no parent has read it, and that is the
only test that counts here. *Neoflix:* the page is off, nothing changes.

**2026-12-22, subjects.** *Expected:* lessons in order of date are fine for
five and useless for fifty, and a hospital that is only starting on something
finds nobody, because a lesson comes afterwards. *Built:* a kind of contribution
can name a list of subjects (`subjects` in `site.contributions.js`). The page
gets a row of them; each has an address (`?about=<id>`), says what it is about
and who works on it now, and gathers what was sent in. The form asks for one and
starts with the one being read. The Studio got a field `choice`, one item of
another list on the page. *Chosen:* one page with an address per subject instead
of a page each, because a new subject then needs no route and no redirect. Who
works on it is typed by an editor after a mail, not a form of its own: it says
something about a hospital, and it is rare. *Found on the way:* the title of a
change request counted a story and a subject as "2 subjects"; two lists in one
editor had no headings. Both fixed. *Proven:* tests, and a rehearsal on a new
site from the form to live. *Not proven:* whether five subjects are the right
ones; that takes the people of the ward. *Neoflix:* the page is off, nothing
changes there. In its Studio, a title that adds different kinds of things names
them.

**2026-12-22, what is new at each.** *Expected:* the hospitals' chapter says
who takes part, not that anything happens there, and nobody comes back to a
list that never changes. *Built:* a page that stands on a list of pages
(`{% pages %}`) has a line *What's new?* in the Studio, which its own keeper can
write. The list shows it with the month, and beside it the newest thing the
people of that page sent in; with either of them the cards become rows. *Chosen:*
the line lives in the page's own header, so a keeper who may change one page can
write it. It is left out after a year, so an old line never has to be cleared
away. What was sent in gets its page from the name the sender gave, and the
editor sees it and can correct it: matching by name on the site itself would go
wrong without anyone noticing. *Found on the way:* the trial site's build failed
on an import that only Neoflix's own file could answer; that is what the trial
is for. *Proven:* tests, and a rehearsal on a new site with a keeper, an admin
and a visitor, at three sizes. *Not proven:* whether hospitals keep the line
up. *Neoflix:* no page has that list yet, so nothing changes.

**2026-12-22, a paper added from the Studio.** *Expected:* everything about a
paper could be edited except that there is a new one, so the first time the
site needed its maintainer would be the day the next paper comes out. *Built:*
*Add a paper*: paste the DOI, read over what the publisher registered, give it
a short name. The Studio writes its record, its address, its place in the
order and a place for the summary as one change; the PDF can follow. *Chosen:*
nothing is added until the page, the citations and the Scholar tags can all be
made from it, because the build stops on a paper without them. A paper that
isn't live can be taken off again; a live one can't, since its address may
stand in someone's reference list. An abstract is only copied under an open
licence. *Found on the way:* with the preview open the list of sections is a
row, and a button at its end is out of sight; it now stays at the edge. *Proven:*
on a copy of the site, with a real paper from Crossref: added, taken off, added
again, published, built, and looked at on three sizes. *Not done:* the picture of the
paper's page at its publisher (those sites turn robots away) and the PubMed
number, which stays a field to fill in. *Neoflix:* new in the editor; the
live pages are the same.

**2026-12-22, writing back.** *Expected:* people send something once, and never
again if they don't hear what came of it. The address went the moment a lesson was
live, so nobody could tell its writer about an answer. *Built:* a box to tick on
the form; the server then keeps the address, with nothing but the id of what it
is about; *Sent in* shows who has news, with the message written and the link in it.
*Chosen:* the editor sends it from their own mail. A mail service would be one more
account to hold and hand over, and a message from a person gets an answer. Off
unless ticked, gone after a year, or when they say stop. For that there is a list
of everyone who asked, also when there is no news: without it "delete my address"
could not be done. *Found on the way:* a link to one lesson (`/lessons#…`), as on the
overview of hospitals, opened the page at the top, because the browser looks for it
before the page is drawn. It now goes to the lesson. *Proven:* on a copy, from the
form to the second message. *Not done:* an editor has to look in the Studio to see it; the
number in the sidebar is the only signal. *Neoflix:* nothing changes while Lessons
is off.

**2026-12-22, watching together.** *Expected:* the fastest way to learn how a review
session goes is to sit in on one, and nobody outside knows when there is one.
*Built:* `/watch-together`: a hospital says what it will look at, when and where; a
colleague asks to join; an editor passes that on, and the two settle it between
them. It is a kind of contribution like a lesson, with three new properties any site
can use: a day after which it is over, an address that is needed, and an answer
that is passed on instead of shown. *Chosen:* no video, no link to a call and no
address on the page, because what is on it is public and stays in the history of
the source. The hospital says that the parents gave permission for
others to watch, the guest that nothing is recorded; neither can be sent without.
An editor stands in between, so that nobody has to put an address on the site to be
reached. *Found on the way:* the day stood in the grey line under the title with
everything else, and it is what people look for first; it has a line of its own.
*Proven:* on a copy, from opening a session to the message that passes a
request on, on a laptop, tablet and phone. *Not done:* a day that is changed in the Studio
doesn't change how long the hospital's address is kept. *Neoflix:* off.

**2026-12-22, a new site without a terminal.** *Expected:* a repository made from a
template and an account at Netlify are enough, if nobody has to type the address
and the repository into a file first. Netlify tells every build both.
*Built:* `scripts/fill-in.mjs` puts them in place of the starter's stand-ins, for
that build only. The file in the repository keeps the stand-ins, so a site that gets
a domain of its own, or moves to another account, follows with the next deploy. What
a site wrote down is never touched. The Studio's first step asks for the name
and the contact address, and the starter's README says how to put it online.
*Found on the way:* the guide for signing in proposed the site's name for its App at
GitHub, where no two Apps may have the same one. Every new site is called "New
site", so only the first would have got through; it is named after the
repository until the site has a name. *Proven:* a site made with nothing filled in, built
with Netlify's variables set, had its own address in its pages and sitemap and
its own repository in the guide, and the first step ticked itself off. *Not
proven:* at Netlify itself. There the functions have to be put together after
the build has run, as they are for Neoflix today. *Neoflix:* the same; its values are written
down.

**2026-12-22, a page of the site's own.** *Expected:* the most ordinary thing a
client asks for after the site is up is an *About us*, and it was the one thing
that still needed a developer. *Built:* the **+** beside *Site pages*. The page is a
file in `docs-content/pages/` and stands at the top of the site (`/about-us`),
written with the toolbox's editor and blocks. A switch puts it in the bar, and on a phone
under three dots. *Chosen:* the same files, tree and gate as the toolbox, so that
sub-pages, comments, history, change requests, another address with its redirect,
and Site health came along without being built again. One file says which
address a page has, and which ones nobody can take. No choice of layouts: a page
that needs its own is still a developer's. *Found on the way, on the live site:* a
link in a toolbox text was followed twice, so Back had to be pressed twice; and
between 768 and 805 pixels (an iPad Mini upright) the bar was too wide and the logo
was squeezed to nothing. Both are put right. The bar now takes the
size that fits. *Proven:* on a copy, through the real gate with a stand-in for GitHub:
made, published, given a sub-page and another address, deleted, and the site built
after each; looked at on five screens. *Not done:* the order of such pages in the bar is
their order in the list, always before the dark button; the fixed entries stay
where the site's code has them. *Neoflix:* a new **+** in the Studio for its editors; the
live pages change only in the two repairs.

**2026-12-22, an address given back.** *Expected:* whoever tries out the new **+**
deletes a page and makes it again, and `/about-us-2` looks like a fault. *Built:* an
address left by a deleted page is free; the one of a page that moved is not. The
table of redirects tells them apart by itself: a deleted page's row leads to the
page above it. *One case it can't tell:* a page that moved to the address right
above its own looks like a deleted one. A new page of the same name in the same
place would then take its old address. *Neoflix:* none of its redirects is of that kind.

**2026-12-22, a copy to take home.** *Expected:* a site is only someone's own if they
can carry it out of the door without asking. An editor who signs in with Google has no
account at GitHub, so until now they couldn't. *Built:* *Download a copy* under
Settings: one page with every text, and a folder with the files. *Chosen:* a
page to read as well as the files, because a folder of markdown is of no use to the
person it belongs to. The page doubles as a handbook to print. It says itself
what is not in it. Made in the browser, from what the Studio already has; no
new call in the gate. *Proven:* on a copy of Neoflix, through the real gate with a
stand-in for GitHub: 128 MB in about 4 seconds from a server on the same machine, so
longer over a real line. Opened without a connection: every page there, no dead
link, one picture missing. *That picture:* a toolbox page asks for it at another
website. The copy now lists such pictures by name. (Visitors don't see it either; see the
next entry.) *Not done:* the words of a page
built in code, such as `/privacy`. *On the way:* the line about staying signed in
ran out of its box in Settings; it wraps now. *Neoflix:* a new panel in the Studio's
settings; the site itself is the same.

**2026-12-22, pictures in pasted text.** *Found:* the picture the copy missed is one
no visitor sees. The site's own rules (`img-src 'self'`) refuse pictures from another
website, and have since August; Site health called it a suggestion and said the
picture loads. *Expected:* that pasting makes more of them. *It was worse:* pasted
from a web page, Google Docs, Word or a mail, the text came and every picture vanished
without a word. *Built:* a picture that is inside the paste is added and put where
it stood. Any other leaves an empty picture block to fill, and a notice. *Chosen:* the server
doesn't fetch the picture for her. That would let anyone with an account send the server to
any address, and whether she may use someone's picture is hers to judge. Nor is the
address kept: Google's holds a key to the document. *Also:* text from Excel or Word that
comes with a picture of itself is now pasted as text. *Proven:* seven kinds of
paste in a browser, through the real gate with a stand-in for GitHub. *Not proven:* with
Word, Excel and Google Docs themselves; what they put on the clipboard is imitated here.
*Neoflix:* editors notice it when they paste, and Site health shows one error more. The
website is the same.

**2026-12-22, is it on the site yet?** *Expected:* someone on their own has to notice a
build that failed, or a host that is paused. The Studio said "live in a minute or two"
after publishing and never looked again. *Built:* each build writes its version in a small file, and
the Studio compares that with the newest version published. *Chosen:* asking the
site itself, not the host. It needs no key, goes along when a site moves to another
account, and also notices what the host wouldn't report, such as a paused
account. *Proven:* a publish that arrived, one whose build failed and one that was
late, on a copy with a stand-in for GitHub and for the site. *Learned there:* a
computer whose clock is off would call its own publish late at once; that is timed
from the click now. *Not proven:* at Netlify itself. It starts with the first build that
has the file; until then the Studio says nothing. *Neoflix:* editors see it when they
publish. The website gets one small file more.

**2026-12-22, can an editor's words stop the build?** *Expected:* yes, somewhere: the
build has a lot of checks, and with one that fails nothing goes live, for a reason an editor can't
see. *Tried:* a copy of the site with all 297 of its editable words emptied, then full of
odd characters, then 400 words longer each, with every list emptied, and with 21 toolbox pages damaged in
different ways; each built and opened on a laptop and a phone. *Found and
fixed:* a paper whose DOI was emptied stopped everything; so did a PDF its publisher
locked, which the Studio also refused, with a reason that wasn't true; and a title with
`$'` in it put pieces of the page into itself (all 297 at once ran out of memory).
The code that writes a page's head is a file of its own now, with a
test. *Held:* the toolbox, whatever was in its files, and every page, also at phone width.
*Chosen:* what is wrong with one paper is for Site health to say, not a reason to
stop the whole site. *Left:* a file that isn't a PDF at all still stops it; the
Studio refuses those. Emptying the site's own name leaves titles empty. *Neoflix:* its
87 pages are the same as before but for the names of the scripts.

**2026-12-22, the day this goes live.** *Expected:* after this many rounds, something in
the step from the live version to this one goes wrong. *Tried:* every public page of
both versions side by side at three sizes, and a rehearsal in which one editor has a change request
and unsaved words, another was invited by the old server and has an old tab open, and
then the new version goes live. *Found on the site:* the same on a laptop and a phone, all
85 pages, with the same addresses. Different on an upright tablet, where the live site hides the
toolbox's menu behind the bar; that was put right in an earlier round. The first
page is 8 KB more to download. *Found in the Studio:* everything came through, but a
tab reloaded itself while someone was typing, and what was typed was lost. It isn't new, and
not about this day: it can happen after every deploy, so after every publish. A check
the Studio does on its own asked for a file the deploy had replaced, and a listener
answered any missing file with a reload. *Built:* only something the editor opened reloads the
tab, and first everything typed is stored, to the last key. *Proven:* thirty words
typed through a deploy, with pauses: all lost before, none after, three times each. *Not
proven:* on Netlify itself. *Neoflix:* its editors stop losing words after a publish.

**2026-12-22, can someone's words get lost?** *Expected:* after the reload of the last
round, in more ways. *Tried:* closing and reloading the tab at once, a tab that
crashes, one put away on a phone, no internet, a server that fails at four places
in a save, a sign-in that ends, two tabs on one page, leaving the page, typing during a save.
*Found:* the editor waited for a pause before keeping anything, and every
letter started that wait again: whoever wrote on without a pause had nothing kept, and a
crash took all of it (0 of 40 words). Closing at once lost the last half second. And
a first save without internet failed without a word. *Built:* kept at the latest after
two seconds, and to the last key on closing; every failed save says so, in plain
words. *Proven:* 38 of 40 words after a crash, in a page and in a field; 48 of 48 times closed at
once; ninety words typed in a field without a letter out of place. *Learned:* to keep an edit the
Studio first asked GitHub for the page's old text; a tab that is closing doesn't
get that answer. Keep first, ask after. *Not proven:* in Safari and
Firefox; only Chromium was at hand. *Neoflix:* all of its editors have this.

**2026-12-22, can everybody use the site?** *Expected:* a hospital's checks would find a lot.
*Measured:* all 84 pages, as a laptop and as a phone, against the automatic rules of WCAG 2.2 at A
and AA; the keyboard alone; 400% zoom. *Good already:* zoom, the keyboard, the reading
pages. *Found and fixed:* films nobody could stop (now a small button, for everything that moves
by itself); the bar's active name, the Neoflix page's contents and small print on the
papers, too faint by up to a third; dots of 8 pixels to hit; links on the map without a
name, and pictures on the homepage that called themselves a link without one; two "main"
parts on a page. *Proven:* none of those rules fails any more; the button
stops and restarts everything on a laptop, a phone and an iPad both ways up. *Looks
different:* the teal behind the active name is darker, and the button. *Mine:*
one hook in the wrong place took down /neoflix, and the build passed all the same: it opens
no page. So now a check does, on every pull request; with the bug put back it fails. *Left:*
headings that skip a level (17 pages) are an editor's words, and Site health names them
already; whether white text over a moving film is readable, a machine can't tell. *Not proven:* with a screen reader,
or by someone who needs one; and the check has yet to run at GitHub itself.

**2026-12-23, can the toolbox leave the site?** *Expected:* a hospital that wants to start needs it on
paper, for a protocol, a committee or a course, and could print only one page at a time. *Built:* a
link under the navigation, "Print or save the toolbox": one document with a cover that gives the day and
how to refer to it, the contents, and every page in order. A reader can leave levels out. The browser makes
the PDF, from the same pages as the toolbox, so nobody keeps it up to date. *Proven:* 74 of 74
pages in it, no link in it that leads nowhere, tabs and folded parts written out; it opens on a laptop, a phone and an
iPad; as a PDF 111 sheets of A4 with links that work, and about 20 MB, nearly all of it pictures.
*Learned:* reading it as a book shows what stands unnoticed on a page: a placeholder, notes to
oneself. *Left:* the PDF came from Chromium; Safari and Firefox print it their own way, and may leave out the page
numbers.

**2026-12-23, does the Studio see what a reader trips over?** *Expected:* the leftovers of the last round
can be found by rules. *Built:* two checks in Site health: notes left on a page (question marks in a
row, TODO, a gap in square brackets, a text in another language than the site), and links to a
heading that is gone. *Measured:* on the 74 real pages five findings, all five right, no false
alarm; "[name]" in a sample letter and "[1]" are left alone, and so is a page in two languages. *Found on the way:*
nobody could repair the second kind: the Studio had no way to choose a heading, and the pencil
on a link did nothing at all, on the live Studio too. *Built as well:* the pencil works, and
offers the headings of the page a link goes to. *Proven:* as an editor, from the list to a repaired
link, after which it is off the list. *Learned:* walk the way from a finding to its repair before showing
the finding. *Left:* only English and Dutch are told apart. *Neoflix:* has the checks and the pencil; its
five findings are its editors' to settle.

**2026-12-23, which buttons do nothing?** *Expected:* after the dead pencil of the last round, more like
it. *Done:* a script pressed every control in the Studio it could reach, about 1,000 at laptop width and
700 on a phone, and noted where nothing changed on the screen. With the old pencil put back it found that. *Result:* no dead
button and no error; what it named was a choice already made, or a list the script can't open. *Learned:*
a button that works says nothing about what happens around it. The faults below came from typing on
while something ran. *Left:* it was an admin who pressed; it takes half an hour, so it isn't among the checks.

**2026-12-23, a heading gets other words.** *Expected:* the links to it can follow by themselves. *Built:* at a
save the Studio sees which heading became which, and changes the links on every page the editor may change. She is told
how many went along, and how many stand on pages somebody else looks after. *Found on the way, all three on the live
Studio too:* the first save of a new edit, by itself after half a minute, built the editor anew: the cursor was gone, and what she typed next
landed nowhere. Ctrl+S right after the first letters did nothing. And a letter typed at the moment a save finished
led to the question which version to keep, hers or "someone else's", who was herself. *Repaired:* all three.
*Proven:* in a browser, 150 words typed through 27 saves: every word on the screen and in the file, the editor never
made anew, no question asked; a save that really was someone else's still is asked about. With the version from before, the words after
the first save were gone. *Learned:* typing a line, stopping and then saving is not how people write; test with the
keys going down during the save. *Left:* a heading that is removed and another put in its place counts as renamed. Tried
in Chromium only.

**2026-12-23, typing while something else happens.** *Expected:* more of what the round before found, at other moments. *Tried,*
on a slow connection: a title, a field of a site page, another page opened during a save, publishing, a colleague who saves another
page, and one who saves the same. The first five were right (publishing keeps its window open until it is done). The last was
not, on the live Studio either. In the text the page was swapped in the middle of a word and the next letters landed nowhere. In a field
of a site page it was worse: one to three letters at that moment undid what the colleague had saved, and nobody was
asked. *Built:* what isn't kept yet goes first, as an edit of the text she had, so the save sees two versions and asks. When she only sits
with her cursor in the text, the colleague's version comes in and the cursor stays at its place. *Proven:* eight timings in the text and eight
in a field, no letter lost and nothing undone; with the version from before, all eight in the field lost one or the other.
*Learned:* the Studio looks for a colleague's work every two minutes and whenever its tab comes to the front, so this is rare, and nobody
would have known why a sentence was gone. *Left:* no lasting test, for it takes a browser; Chromium only.

**2026-12-23, two people on one page.** *Expected:* a save can put two people's work together as a change request does with
live, and then hardly ever needs to ask. *Built:* `commitWithRebase` compares both with the version they came from (read by its own
sha, which the gate already allowed) through `core/combining.js`. Different paragraphs, or different fields of a site page, go in
together and a line says so. The same sentence is a question about that sentence, in the form change requests already had, where it was the
whole page or nothing. *Proven:* `test/workspace/both-changed.mjs`, and in a browser on a slow connection: she typed on
all through it, and every word of both was on the site and on her screen. *Learned:* right after it, her next words clashed with her own: they
were compared with the version before both. What she typed on is remembered for that (`typedOn`). *Left:* a page a colleague moved
or deleted, and pictures both replaced, are still asked whole; on a checkout on one's own computer (`npm run studio`) every clash is.

**2026-12-23, a page's past goes along.** *Expected:* a page's history stopped where its file got another name, and that is nearly
every page here: 66 of the 74 moved in December. *Built:* the redirects say which names led to a page, and the save that ended the one
file and began the other proves that it was the same page (a deleted page's address leads to the page above it, and that page's past isn't
this one's). An older version is shown and restored with its links going where those pages are now. *Proven:* on the real history of this
repository, all 66 got their older versions back and none of the 173 links in them is dead; in a browser, a moved page put back to its first
version and saved. *Left:* a restored text from before December brings back a number typed in its title, which Site health points out;
a page that moved before anyone could see it left no redirect, so its past starts at the move.

**2026-12-23, the papers on every site.** *Expected:* most of it is shared already; what lacks is two pages and a switch.
*Built:* `pages/papers/`: a list and a page per paper, plain, in the look of the other shared pages. A new site has them behind the
switch *Publications*; Neoflix keeps its own design. What puts words, record and PDF together went out of Neoflix's `content.js` into shared
`sections.js`, so a site's `content.js` holds words only. *Proven:* on a site from the starter, in the browser: an admin adds a paper by
its DOI while the page is off, publishes, switches it on, publishes; then the list, the paper's page, the Scholar tags, `llms.txt` and the
sitemap have it. With the switch off and papers in the file, none of them does. Neoflix's own pages came out of the build the same but for one
sentence in `llms.txt`, which said "the method" and is now true of any site. *Found on the way:* with three authors or fewer, a short citation had no full stop
after the names; no paper of Neoflix has so few. *Left:* a site made before this
gets the pages with an update and still builds (tried), but the switch, the address and the bar are in its own files, which an update never
touches: somebody has to add them. The list has no filter or search; a handful of papers doesn't need one, a
department with eighty would.

**2026-12-23, the server read again.** *Expected:* the server had grown by some 830 lines since its last review, so something would be
there. *Done:* a reviewer that hadn't seen the reasoning took the gate; the rest was read here. *Built:* a change request is judged by what it makes of the
live site (it was judged step by step), once more when it goes live, and what goes live is the version that was judged. What an editor writes
becomes HTML through one cleaner, `shared/cleanHtml.js`. The address in the editor's mail to a sender can only be an address. *Proven:* tests that
fail without each of these; the real toolbox and the site's pages come out the same but for one empty comment; the gate let both change requests this
site's editors really made through, reading GitHub and writing nothing. *Learned:* the GitHub our tests talk to was more lenient than the real one in
which commit two branches share; it follows git now. *Held:* sign-in, sessions, the list of admins, paths, invitations, what visitors
send in. *Left:* someone can fill a day's forty places in the form for visitors. A change request that holds a developer's code can't be put
live from the Studio any more, only at GitHub.

**2026-12-23, is this page still right?** *Expected:* a guide people act on at a bedside must say how old its word is, and none of the
74 pages did; nor did anything bring a page up again. *Built:* under the text, where someone has just read it, the Studio asks. *Still right* puts the day
in the page's header, visitors see it at the foot of the page and on paper, and the Studio leads on to the next page nobody checked. A change request names the
pages that were only read. After a year Site health and the sidebar name the page. *Kept small on purpose:* nobody's name is shown (the history
has it), a page without a date says nothing and isn't counted against anyone, and changing a word doesn't change the day, for changing isn't checking. *Proven:* in a
browser: an old date renewed, undone, renewed, on to the next two, saved as one request "check 3 pages". *Found on the way:* a day typed by hand that
doesn't exist, such as month 13, would have stopped a page from being drawn; the line of news had that too. *Left:* the year is fixed. A site that must
check every six months, or some pages more often, needs a setting; wait until one asks.

**2026-12-23, typos on every page at once.** *Expected:* a browser underlines words on the page someone types in, and nobody opens 75 pages to look; a
dictionary alone would name every surname. It did: 104 unknown words on this toolbox, and a handful of them wrong. *Built:* a word is named only when it stands on the site
once, is close to a word that exists (first of all one this site writes often) and isn't made of words that do. That leaves six lines here, all six mistakes. *Correct it*
changes that one word in the page's source, as an unsaved change like any other; *It's right* puts it away. British and American are both right. The dictionaries are
400 KB and only come along when Site health is opened. *Learned:* "deintified" is close to "identified", which is the opposite of what was
meant. A suggestion that would drop or add a *de-*, *un-*, *non-* or swap *hypo-* and *hyper-* is never offered; the word is only pointed at. And
nspell's own way to add a second dictionary makes it call every word right, without a word of warning: there are two side by side. *Left:* a mistake made
twice in the same way is taken for a word; a mistake in a heading or title is shown but corrected on its page, because links depend on it; the list of words that are right is kept in the browser of whoever said so.

**2026-12-23, what a reader noticed.** *Looked at first and dropped:* checking whether links to other sites still work. This toolbox has eleven, and nearly every journal
refuses a program that asks (403), so the check would cry wolf about links that are fine. *Expected:* the people who find what is unclear in a protocol are the ones using it, in
other hospitals, and a contact page is too far away for one sentence. *Built:* a line under each toolbox page, off by default, that opens a form with one question. It is one more kind of
thing sent in (`onPages`), so the server's limits, the year it is kept and the privacy page came with it. The remark stands above that page in the Studio, because that is where someone can do
something about it. *Proved:* a remark sent from a laptop and one from a phone, read and dealt with in the Studio; nothing left on the server, no address either. *Learned:*
the other forms ask to confirm things because what is sent can appear on the site. This can't, so there is nothing to tick: one question and *Send*. *Left:* the
remarks count towards the same forty a day as the rest; several remarks on one page aren't put together.

**2026-12-23, how was the site used in 2027?** *Found:* the days are deleted after 400 days, as the privacy page promises, and with them went the only answer to
a question every hospital and funder asks a few years on. Nobody would have noticed until then. *Built:* a day that gets too old is added to the total of its year first, and *Visitors* shows any calendar
year, per month. What is on the page can be saved as an Excel file with its lists whole and a sentence on how it was counted, "not a number of people" included. *Proved:* 830
days of made-up visits, in the Studio: three years, whose sums add up to every visit there was. A day is counted once, also when deleting fails halfway or two do it at the same time.
*Learned:* old days were only deleted when an editor happened to open *Visitors*, and then one time in twenty. On a site nobody looks after, they would have stayed, while the
privacy page says they go. The first visit of a day now does it. *Left:* a year keeps its names, not its days; a comma-separated file was tried on paper and
dropped, because Excel splits those differently in every language. *For visitors:* the privacy page says this now, with a new date.

**2026-12-23, another word for it, everywhere.** *Expected:* a hospital merges, a role gets another name, and someone has to open 75 pages and will miss a few. The Studio could find a word but not
change it. *Built:* *Change a word*: every place in the toolbox and in the site's own words, with a tick each, and one *Undo*. Whoever searches for a word gets the offer under the results. A place where
"a" may have to become "an" is marked, not guessed. *Proved:* fourteen words, common letters included, changed on every real page: 993 changed pages, all with the same structure, links and pictures as before. In a browser: "video"
in 465 places on 72 files and put back again, a title that reached the menu, one change request. *Learned:* plurals matter: "provider" stands on the site 47 times and "providers" more than twice as often, so the
form says how many more there are inside longer words. *Left alone on purpose:* papers, which are quoted as they were published, and the site's details. *Left:* the names of groups in the menu; the summary of a change request names the
pages, not the word.

**2026-12-23, read by someone else.** *Expected:* this branch has grown so much that its riskiest day is the one it goes live, and whoever wrote it doesn't see what is wrong with it. *Done:* a reviewer that hadn't seen
the reasoning took the code that holds, combines and saves an editor's words; the Studio in two tabs was tried here. *Found:* nine faults, each repeated with a script first. The worst belonged to the day
itself: an edit to the homepage or /neoflix, kept unsaved or in an open change request, would have been dropped on the first save with the new version, with the message that both changes were in. The rehearsal
of the 22nd missed it, because the words it kept waiting were in the toolbox. *The others:* two tabs saved the same words into two change requests; *Discard changes* on a page that had just got another address deleted the page; an autosave during a switch took
edits to the wrong change request; a colleague's renamed heading lost its links; a new address overwrote what a colleague had added; a page moved by a colleague became two; a new page could miss the contents; a discarded title
stayed in the menu. *Built:* all nine put right. *Proved:* tests that fail on the version of this morning; the moved page, the discarded title and the two tabs also in a browser. *Learned:* where the code met something it had no answer for, it
chose one side in silence. It asks now. *Left:* the same page open in two tabs and both closed within half a minute, without a save: the tab that typed last wins.

**2026-12-23, what a person types.** *Expected:* the rest of the Studio (papers, pictures, history, the site's own pages) holds faults of the kind this morning's reading found. *Done:* a second reader went through it as an editor
who types what people type. *Found:* eight, all repeated with a script, and nearly all older than this branch. The worst is ordinary punctuation: a straight quote in the title of a tab stopped the site from being built,
and in a caption it made the picture vanish without a word. *Built:* one way to write and read such a value in the compiler, so quotes, `&` and `>` survive everywhere; two files whose names come out the same on the site
get two names; a paper's date and DOI are checked while typed, and a strange date no longer breaks the page; the PDF tab looks up what is on the site before it takes a mention away; a title given to a change request isn't
overwritten by the summary; addresses typed without https:// work; restoring an older version takes the title in the menu along. *Proved:* the 74 pages compile to exactly what they did; odd words in eight kinds of block are a test now; the rest
in a browser with the reader's own scripts. *Learned:* the build checks what we wrote, not what someone may write. A test that types odd things into everything finds more than one that repeats the pages we have.

**2026-12-23, a site by a stranger.** *Expected:* whoever built the starter knows too much to see where it leaves someone alone. *Done:* a reader who knew nothing of it made a site for a
hospital ward from the starter, filled it, switched parts on and off, and brought an old version up to date. *Found:* it works from beginning to end, but the manual sent people to Neoflix's own addresses; "Your site is up" came after typing
a name; a link to a part that was switched off stayed dead and Site health called it well; a small PDF stopped the build; the privacy page kept silent about counted downloads when the papers were switched on; the Studio still spoke of
GitBook. *Built:* all of those put right. Site health reads the homepage and the other pages of the site's own now, not only the toolbox; names stand where file names stood; the retired sync is gone from the code. *Proved:*
in a new site's Studio in a browser. *Broken and mended on the way:* the window to put something live with, by a name nobody had declared; build and tests were
silent. A test compares the names in every file now. *Learned:* a list of traces doesn't find a sentence that is true for one site and wrong for the next; someone reading along does. *Left:* a site that isn't in English is half translated. That is the next round.

**2026-12-23, a site in Dutch.** *Expected:* some two hundred sentences live in the shared code, and one file with their translations is less trouble than sentences in two places. *Built:* the code keeps its English and says it with
`say()`; `shared/languages/nl.js` has the Dutch under that same sentence; one that is missing stays English. An admin chooses the language under *Site details*, `new-site.mjs` takes `--lang nl`. Bar, dock, search, checklists, forms, faults, dates,
privacy page, print page, papers, 404 and the ready-made mails to senders follow it, and the page names its language to browsers and screen readers. *Proved:* every page of Neoflix and of a new site, on a laptop and a phone,
says word for word what it said before; no Dutch is downloaded on an English site; a Dutch site was built, read page by page, and passes its own tests. *Found on the way:* five tests expected English sentences, so a Dutch site would
have failed its own check from the first day. *Learned:* run the tests in the site the feature is for, not only in the one it was made in. *Kept English:* the Studio, and how a paper or the toolbox is cited (Vancouver style). *Not checked:* the Dutch of
the privacy page by a lawyer or a privacy officer; it says what the English says. *Left:* the starter's example texts are still English until the owner replaces them. That is the next round.

**2026-12-23, the example texts in Dutch.** *Expected:* a Dutch site whose first page says "Say here who this site is for" feels half done, and the texts belong to the owner, so nothing may change them unasked. *Built:* under the choice of a
language the Studio counts the example texts nobody has changed and offers to put them in that language, with an undo; `new-site.mjs --lang nl` starts with them. A text counts as untouched when it is still the example, letter for letter. *Proved:* in a new site's Studio
in a browser: 39 texts in seven files, there and back with nothing left to save, a headline written before that stays, the first steps still ask for what is only an example, saved as one change request; a site made in Dutch builds and passes its tests. A test names an example
without a translation. *Learned:* what tells whether a step is done compares with the English first day, so a translation alone would have ticked everything off.

**2026-12-23, QR codes.** *Expected:* the toolbox's addresses are on printed QR codes and are kept alive for that reason, yet to make one an editor needed somebody else's website. Such codes often lead through that website, which counts who scans and can stop. *Built:* *QR code…* in a page's menu, in the
palette and on the site's own pages: the code with its title and address, as a picture or as an SVG for a printer. It holds the page's own address and nothing else. It is drawn in the browser, and says so when the page isn't on the site yet. *Proved:* another program's decoder reads the code of all 74 pages
and the homepage, the downloaded picture, the SVG and a screenshot of the window; the warning came for a page that was only just made, and for no other. *Learned:* the rule that an address is for ever was written for paper; now the paper can be made where the rule is kept. *Not tried:* a printed one with a real phone.

**2026-12-23, the day it goes live, once more.** *Expected:* the rehearsal of the 22nd is seventy versions old, and it kept words waiting in the toolbox alone. *Tried:* today's live version with two editors, both with words waiting on the homepage, the publications page,
in the titles for search engines and in the toolbox, one of them in a change request; then this branch goes live under their open tabs. *Found:* after loading the Studio again, everything was saved and published, and the site built with it. One way went wrong. The tab of before asks an editor whether to
keep "their" files; whoever says yes had their old files kept on top of the new ones, and from then on no save went through, not in the new version either. The site itself was never at risk: the server refuses such a file. *Built:* the save looks up the version
those words were written on and puts only the words into today's file, or asks where both changed the same ones. The refusal says what to do, also in the old tab. *Proved:* the same steps in a browser, stuck before and saved after, with only the editor's three sentences changed; a test that fails without it.
*Learned:* the first repair would have dropped new words that stood beside the editor's; the test found it. *Not covered:* Netlify itself.

**2026-12-23, someone else reads it first.** *Expected:* in a hospital a text about care is often agreed on by somebody who will never open the Studio. Each change request had a copy of the site for that, but its button opened the homepage, said nothing about what had changed, and wasn't there while the copy was
being made. *Built:* *Let someone read it first*: a message with a link to each changed page in that copy and the headings under which it changed, in the site's language, to copy or to open in one's own mail program. It asks to save first, and waits for the copy by itself. *Proved:* in a browser, with an edited page,
a new page and the homepage; the message came once the copy was reported ready. The host does ask search engines to leave such copies out, checked on a real one. *Left:* the reader sees where it changed, not which words. Their answer comes by mail, and the editor puts it with the change. *Not tried:* the link in a message from a real save.

**2026-12-23, what changed is marked.** *Expected:* someone asked to agree to a text shouldn't have to look for what is different in it. *Built:* the link in the message says which passages are new or different, as a short number for each; the page finds the passages with those numbers, marks them and opens at the first. The build needs to know nothing about the live version for this, and no words
stand in an address. A fold-out or a tab with a change in it is open. What was taken out can't be marked, so the message says that something was. *Proved:* on a laptop, a phone and a tablet, with changes in a paragraph, a list, a fold-out, a card and far down a long page; under the live address the same link marks nothing. *Learned:* whole passages read
calmer than single words, and still match after another passage was edited again. *Left:* the pages that aren't in the toolbox's format, pictures, captions and the title of a fold-out. A page with more than 24 changed passages isn't marked.

**2026-12-23, the texts somebody has already.** *Found:* a new owner starts with a stack of Word files, and the Studio only offered copy and paste. *Expected:* a ready-made reader (`mammoth`) does most of it. *It did, and three things it does without a word are dangerous in a protocol:* text that is hidden in Word came out as ordinary text, on a public page; a formula vanished from the
middle of a sentence ("Dose: per kg"); and steps 4 to 6 after a remark became 1 to 3 again. A page has no raised text either, so 10⁶ would have read 106. *Built:* the file is made ready before that reader sees it and tidied after; everything that can't come along leaves a mark, and is listed before a page is made. *Proved:* fifty of the toolbox's own pages to Word and back, 10,981 words,
none missing; Word files from three other programs and the reader's own examples; through the Studio in a browser and on a phone, saved, and built into a site. *Not tried:* a file made in Word itself, which this machine doesn't have. *Left:* lists with letters get numbers, and merged cells are split; it says so.

**2026-12-23, a page to Word.** *Expected:* last round brought Word files in; the other way may matter more. A supervisor, a committee or a protocol system asks for a Word file, and copying a page into Word by hand loses its lists and tables. *Built:* *Save as a Word file* in a page's menu: Word's own headings, lists and tables, the pictures, the page's
address and the day at the top, and *track changes* on, so that what a colleague changes can be seen. What only a website can show becomes a line that says so. *Proved:* all 74 pages, 23,273 words, written to Word and read back with none missing; an ordinary page came back the same to the letter; all 74 files pass a check against the published rules of the format;
three saved from the Studio in a browser and looked at, one with an unsaved sentence in it. *Found by looking:* a picture came out as a thin strip, because the lines of text around it had a fixed height; no test would have said so. *Not tried:* opened in Word itself; LibreOffice drew the pages. *Left:* the corrections don't come back by themselves. As a page survives the trip unchanged, that can be built: whatever differs is what the colleague did.

**2026-12-23, corrections back from Word.** *Expected:* a page survives the trip to Word unchanged, so whatever differs in the file that comes back is what the colleague did. *Built:* *Corrections from Word*: each change with a tick, the comments from the margin, and a list of what the editor has to do by hand. The page is made into a Word file once more, in memory, and compared
with the one that came back, so whatever Word does to a page is done to both. The file also holds a short number for each passage it had; without that, the editor's own later changes would have looked like the colleague undoing them. *Proved:* all 74 pages, sent and saved again by another program: no false change. Some 3,000 copies with random changes: every one came back right, after
one fault was found and mended (a second paragraph in a list item ran into the first). A real one: corrected in LibreOffice with its changes tracked and a comment, put on the page in a browser on a laptop and a phone, undone again, with the editor's own new words left alone. *Found on the way:* a link to a heading came back broken when a program writes it as a field, and *From a Word file* had
that fault too. *Not tried:* Word itself, and Google Docs, which may take the numbers out; the window then says that later changes of one's own are in the list. *Left:* new rows and pictures.

**2026-12-23, what a camera writes in a file.** *Found:* a picture on one of the site's own pages was made ready before it was stored, a picture or film on a toolbox page went in as it came: with the place, the minute and the phone, into a public repository, from people who film in a hospital. Small PNG and WebP files kept it on the other pages too. *Expected:* taking it out is easy for a
picture, and hard for a film, which can't be made again in a browser. *Built:* one function that keeps only the parts of a file that draw it. A film keeps its length and has those parts blanked, an action camera's track with the place of every second included. The Studio uses it before anything is stored and says when there was a place; the build uses it for the copy on the site, which also covers
files from before. Large photos become smaller on the way, as they already did elsewhere. *Proved:* on all 68 pictures and films here, picture and sound are the same to the last bit; photos and films made with a place in them, added, pasted and put in place of another file in a browser: nothing left, the right way up, small letters still sharp. *Learned:* a promise in a comment ("what the
camera wrote is gone") held for most files and not for all; only a file made for the purpose showed it. *Not tried:* a file straight from an iPhone or an action camera; the shapes come from their descriptions. *Left:* WebM films and documents.

**2026-12-23, what else is in a document.** *Expected:* the names of authors, and now and then a comment. *Found:* the one presentation on the site has twelve cropped pictures, each still whole in the file, and notes under three slides; nothing in them that matters, but nobody could have known that. *Built:* before a PowerPoint, Word, Excel or PDF file goes on the site, the
Studio shows what it holds besides what you see: whole pictures with the part cut away in red, notes, comments, hidden slides, sheets, rows and words, deleted text, attachments, and the sheet behind a chart or pivot table, each with how to take it out. She chooses; the Studio takes nothing out itself, as notes are often meant to be there. Only the place in a document's photos goes, as in
any photo. The same look is a button at a file that is there already, and a paper's PDF passes it too. *Proved:* on files made by five other programs, resaved by LibreOffice among them; the six papers raise nothing. *Learned:* a clean file must pass without a word, or nobody reads the dialog when it counts: an author's name alone doesn't open it. In a PDF the author is often who set
the type, so it isn't mentioned. *Dead end:* pictures by address stayed blank under the Studio's own security rules; they are drawn on a canvas, and the rules stay as they are. *Not tried:* files saved by Microsoft Office itself other than that presentation. *Left:* OpenDocument, Keynote and the old .doc and .ppt: the Studio says it can't look inside.

**2026-12-23, whose picture it is, and whether they agreed.** *Expected:* an organisation that shows patients and staff has to be able to say for each picture that it may. Nothing on the site or in the Studio did, on a site that is itself about consent. *Built:* two questions for each file, answered with a choice, and a remark for where the permission is kept. One goes from file to
file; the list can be saved as a spreadsheet with the pages each file is on. Site health names what is open or isn't settled, for files on a page only. *Proved:* the eleven files of the toolbox in a browser, the sheet read back, two people who write at once put together without a question. *Learned:* "can you recognise anyone" was the wrong question: a patient nobody could recognise is
still a patient. And deleting is less than it seems: older versions keep the file, so the Studio now says that when people are in it. *Kept out on purpose:* names, and the permission itself; the repository is public. *Left:* the homepage's films and pictures.

**2026-12-23, somebody else read the day's work.** *Expected:* a reviewer who didn't write the Word and file features finds what their writer walked past. *Found:* twelve things, nearly all shown by running them. The worst: "2.5 mg/kg caffeine" as a heading in a Word file lost its dose, because it began like "2.1 Who"; a corrected dose in a table could empty a cell when the same number stood next to it; and 106 corrected to
10⁶ counted as no change. *Built:* typed numbers go only when they follow on from another heading's, and she is told which; a table is compared cell by cell in its own place; powers, ticks and captions count. A moving picture keeps moving, a see-through one gets a white ground instead of a black one, a long flowchart stays readable, two uploads at once no longer take each other's
name, a film with stray letters behind it is cleaned too, and files inside a document are named. *Proved:* 275 random tables with one or two corrected cells, all as the colleague left them (91 before); 300 with a row more or less, all right; the toolbox's 74 pages there and back; the pictures in a browser. *Learned:* random tables with few different values found in a minute what tidy
examples hid, because in a real table the same dose stands in many cells. *Left:* files from Microsoft Office itself, Safari and Firefox.

**2026-12-23, somebody else read the morning's work too.** *Expected:* the same as with the Word files, now for the Dutch site, the QR codes and letting someone read a change first. *Found:* a changed dose got no mark when its new number already stood in another cell, and neither did a changed column
heading or words between a < and a >, while the message said that what changed is marked. A colleague would have agreed to a dose they weren't shown. *Built:* the same comparing as for a corrected Word file, cell by cell, from the version the change request began with instead of what is live now; and the message says when something was taken out, has no mark
or is too much to mark. A QR code for a page that isn't live yet says to print it afterwards, since its address can still change. *Proved:* 400 random tables, and 400 with a row less: exactly the changed cells have a mark. The day the platform goes live was rehearsed again with unsaved words waiting: they came through. *Learned:* a
helper that says "this is all that changed" has to be tested on that sentence, not on its marks. *Left:* the marks on a real preview at Netlify, and a mail program that cuts a long message off.

**2026-12-23, a stop.** What is still on the open list is small, or waits until people use what is there: accounts, a second site, a real move, the marks on a real preview. More features on a branch that isn't live make the day it goes live harder, and nobody has worked with the last ones yet. So the half-hourly rounds are off. What would help
now: this branch live, one change made with it by its editor from start to end, and a Word file corrected by a colleague in Word itself. What goes wrong there is the next list.

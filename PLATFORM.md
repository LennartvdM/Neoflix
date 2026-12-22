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
   (watchRun). What is left of it: each page still needs an editor
   written for it.
2. **Nothing starts from empty.** There is no site without Neoflix's
   pages, videos and world map to begin from.
3. **Setting up is a developer's afternoon**: Google client, GitHub App,
   Netlify variables, from a page of instructions. That is also the list a
   departing owner has to go through, and nothing checks it for them.
4. **First steps for a new editor** are a short welcome, not a guided
   start on a site that is still blank.
5. **No licence.** The repository is public without one, so nobody, the
   client included, formally has the right to keep running the code.
6. **Updates have no route** to a second site.
7. ~~The site's name, address and repository were typed in some thirty
   places.~~ Done, see the log.

## Open, most valuable first

- [ ] An editor that builds itself from a description of the page's
      fields, so an ordinary page needs no code in the Studio at all.
- [ ] (under way, branch `claude/studio-handover-1797898101`)
      *Who holds what*, in the Studio: the table above for this very site,
      with what can be checked checked (who owns the repository, whether
      sign-in runs on the owner's client, when the token expires).
- [ ] (under way, same branch) A move-out guide that is run, not just read: each step says what to
      do, then a script or the Studio confirms it.
- [ ] A starter site: a homepage, a toolbox of one page, privacy, and the
      Studio. Built in CI, so it can't rot.
- [ ] A guided start for a blank site: name, first page, first publish.
- [ ] Hand-holding as a setting: how much the Studio explains, and whether
      publishing asks for a second pair of eyes. The owner turns it down.
- [ ] A way for other sites to take updates, and to decline them.
- [ ] Four traces of Neoflix the trial below still finds: the retired
      GitBook space's addresses (`legacyGitbookUrls.js`,
      `renderMarkdown.js`), the retired mirror's repository
      (`studio/app/config.js`), the developer's credit in the footer, and
      the contact section's own words (those are content, and right).

## For the owner of the platform

Decisions that aren't the code's to take. Until they are taken, the
default applies.

- **The canonical address points at a redirect.** `SITE_URL` says
  `https://www.neoflix.care`, and that host answers with a 301 to
  `https://neoflix.care`. Search engines are told that the real page is
  one that redirects. It is now one line in `site.config.js`; it changes
  every page's canonical, so it is a change of its own. Default: left as
  it was.
- **The licence.** Wording needs a decision and a lawyer. Default: none
  in force, no licence file added.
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

# Neoflix Studio

**Neoflix Studio** is the editor for neoflix.care: one place to write the
toolbox and the site's own pages, with a GitBook-style interface and
nothing in between you and the published site.

- **Online:** https://www.neoflix.care/studio/ — sign in with GitHub.
- **On a computer with this repository:** `cd website && npm run studio`
  (no sign-in; saves go straight into your local copy).

It is built for this site only. It knows that the homepage is drawn twice
(laptop and phone), that the Neoflix page's sections are what the homepage
sentences open, where each paper's citation lives, and how GitBook writes
its markdown — so an edit in the Studio produces the same small change a
careful person would have made by hand.

---

## How working in the Studio feels

| | |
|---|---|
| **Live** | What the site shows now. The green **Live** pill in the top bar means you are looking at it. |
| **Change request** | A set of edits waiting for review. Start editing anything while on Live and the first save opens one automatically (you can also start one from the pill). Nothing in a change request is public until it is merged. |
| **Saving** | Edits are kept in your browser the moment you type (they survive a closed tab), and saved every few seconds — or press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>S</kbd>. Every save is one entry in the page's history. |
| **Merging** | **Merge** publishes a change request. Netlify rebuilds the site; it is live a minute or two later. |
| **Preview** | Every change request gets a complete preview copy of the site from Netlify; **Open preview** appears on the change request when it is ready. Inside the editor, the eye button shows the page exactly as the toolbox renders it (the same components, not an imitation). |
| **Someone else edited the same page** | The Studio notices before saving. If they changed other files it simply saves on top; if they changed yours, it stops, shows what keeping yours would change in theirs, and lets you choose — nothing of theirs is overwritten without that choice. In local mode an uncommitted edit to the file on disk counts too. |
| **Undoing** | Every page has a history (clock icon). Pick any earlier version to see what changed and restore it. |

To publish without review, switch **Settings → Saving & publishing** to
“Publish directly”. Change requests are the recommended default.

Rest the mouse on things and the Studio explains them. Words with a dashed
underline (*change request*, *merge*, *the GitBook sync*) open a short
explanation while the rest of the screen blurs; the save state in the top
bar lists exactly which pages are waiting to be saved; a link in the text
shows where it goes. Menus and explanations go away by themselves once the
mouse moves well away from them. If the blur and movement are too much,
**Settings → Appearance → Effects → Calm** keeps plain fades.

---

## What you can edit

### The toolbox (`/toolbox`)

The page tree on the left is the toolbox's table of contents. Drag pages to
reorder or nest them; hover for **+** (add a sub-page) and **⋯** (rename,
icon, duplicate, copy link, open on the site, history, delete).

Pages are edited as blocks. Type <kbd>/</kbd> for the block menu, select
text for formatting and links, and use the handle at the left of any block
to drag it, duplicate it or turn it into something else.

| GitBook | In the Studio |
|---|---|
| Page tree, groups, drag & drop | ✓ Same, including nesting and group headings |
| Page icon, cover image, description | ✓ Above the title |
| Slash menu, markdown shortcuts | ✓ `/`, `#`, `-`, `1.`, `>`, ```` ``` ````, `---` |
| Hints (info, success, warning, danger) | ✓ |
| Tabs, Expandable, Stepper | ✓ |
| Columns, Cards (with covers and links) | ✓ |
| Tables | ✓ Add/remove rows and columns, header row |
| Code blocks with language and title | ✓ With syntax highlighting |
| Images with captions, files, embeds | ✓ Upload or pick from the media library |
| Buttons, page links, inline colours | ✓ |
| The Neoflix world map | ✓ Pick the city |
| HTML / GitBook-only syntax | Kept exactly as written; editable as source |
| Change requests, review, merge | ✓ Backed by GitHub pull requests |
| Comments on selected text | ✓ Threads with replies and resolve |
| Page history, restore | ✓ Every save, with a readable diff |
| Search (<kbd>⌘</kbd>/<kbd>Ctrl</kbd> <kbd>K</kbd>) | ✓ Full-text, headings, and every action |
| Dark mode | ✓ |

### The site's own pages

Under **Site pages** in the sidebar:

- **Homepage** — every sentence once, with a laptop and a phone mock-up
  side by side. The laptop and phone versions are separate in the site's
  code; the Studio shows both, warns when they disagree, and can copy the
  laptop wording to the phone in one click. Chapter headings are written
  once and fill in both.
- **Neoflix page** — section titles, text (with a “link to a toolbox page”
  button that checks the link exists) and where each video sits.
- **Publications** — each paper's text, its full citation (authors,
  journal, DOI, licence, abstract) and its PDF details.
- **Search & sharing** — each page's title and description, with live
  previews of the Google result and the shared-link card.

### Also

- **Files & media** — every image and file the toolbox uses, where each one
  is used, and which are unused. Upload, replace or delete.
- **Site health** — broken links, missing images, images without alt text,
  pages without descriptions, and similar housekeeping, each linked to the
  page that needs it.

### Still done by a developer (or by asking the AI assistant)

The footer and navigation, the phone-only introductions on the Neoflix and
Publications pages, the 404 page, the showcase video, replacing videos or
paper PDFs (see CLAUDE.md rule 7 for video), and adding new pages to the
site outside the toolbox. `CONTENT.md` says where each of those lives.

---

## Setting up sign-in (once, by a developer)

The online Studio signs people in with GitHub. Anyone with **write access to
`LennartvdM/Neoflix`** can edit; add an editor under the repository's
**Settings → Collaborators** (they need a free GitHub account).

1. **Create a GitHub OAuth App** — github.com → Settings → Developer
   settings → OAuth Apps → *New OAuth App*:
   - Application name: `Neoflix Studio`
   - Homepage URL: `https://www.neoflix.care/studio/`
   - Authorization callback URL: `https://www.neoflix.care/studio/`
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
a fine-grained token for `LennartvdM/Neoflix` with read & write access to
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
- The Studio reaches GitHub through four same-origin paths
  (`/studio-api/…`, see `netlify.toml`), so the site's strict
  Content-Security-Policy is unchanged: no page may talk to any other host.
- `/studio/` is `noindex`, excluded in `robots.txt`, never framed and never
  cached. The public pages don't load any Studio code — `build.sh`'s smoke
  checks fail the deploy if they ever do.
- No cookies, no analytics, no third-party services. Every edit is an
  ordinary, attributed commit in the repository.

---

## The GitBook mirror

`docs-content/` is still **copied in from GitBook** by a GitHub Action in
`LennartvdM/NFLX-nieuwe-structuur`. Until that copy is switched off, toolbox
edits made in the Studio can be overwritten by the next GitBook sync — the
Studio says so in a banner on every toolbox page. The site's own pages
(homepage, Neoflix, Publications, Search & sharing) are not affected.

Keep editing the toolbox in **one** place. AUDIT.md §7.1 records the
current decision (keep GitBook); if that changes, retire the mirror:

### Retiring the GitBook mirror

1. **Make sure GitBook and this repository agree.** Check that the last
   mirror run succeeded (`NFLX-nieuwe-structuur` → Actions) and that
   `docs-content/` on `main` matches what GitBook shows.
2. **Switch the sync off.** In `NFLX-nieuwe-structuur`, disable the mirror
   workflow (Actions → the mirror workflow → ⋯ → *Disable workflow*), or
   delete `.github/workflows/mirror.yml`. Also disconnect GitBook's GitHub
   sync for that space so GitBook stops writing to the mirror repository.
3. **Tell the Studio.** Set `mirror.active` to `false` in
   `website/studio/app/config.js`; the warning banner disappears.
4. **Update the rulebook.** In `CLAUDE.md`, replace hard rule 1 with
   “`docs-content/` is canonical: edit it here (or in the Studio)”, update
   the `docs-content/` rows in `README.md` and `CONTENT.md`, and record the
   decision under AUDIT.md §7.1.
5. Optionally archive the GitBook space (read-only) as a fallback.

Nothing in the build changes: it already treats `docs-content/` as plain
files.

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
| `website/studio/server/` | The dev-server plugin and local git API |
| `website/studio/app/components/overlay.jsx` | How things float: exit animations, margin-based dismissal, the one shared tooltip, hover cards, the spotlight, flick-to-dismiss (styles in `app/styles/overlays.css`; hover and press response in `app/styles/feel.css`) |
| `website/studio/test/` | Round-trip tests over all 74 real toolbox pages, every content-module field, both backends; a seeded fuzz of random edits on every page (`gitbook-fuzz`); data-safety scenarios run against the real workspace and a fake GitHub (`workspace/`, via `workspace-safety`) |
| `website/scripts/lib/compile-docs.mjs` | The toolbox compiler, shared by the build and the Studio's preview |

Traps:

- **A draft remembers the version it was edited from** (`baseSha`; null for
  a file that shouldn't exist yet), and every save checks those against the
  branch right before committing (`workspace.js`, `changedUnderneath`).
  Anything that writes a file must say what it's based on: editors pass
  `readVersion()`'s sha back to `writeText`, page creation passes
  `{ baseSha: null }`. Defaulting to "whatever the branch has now" is how a
  stale tab silently overwrites a colleague.
- **Never regenerate a file from an AST.** Both engines edit text by source
  range so diffs stay reviewable; their tests assert exact round trips.
- **Homepage pairing is by identity**, not position: laptop headline
  `sectionTarget` ⟷ phone panel `target`; chapter header ⟷ phone panel
  `id` (`site/homeModel.js`). Renaming one side breaks the pair — the
  Studio's sync badges will show it.
- `shared/routeMeta.js` and `pages/publications/records.js` stay Node-safe
  (CLAUDE.md); the Studio imports helpers from both.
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
- The save card names files with `lib/describePath.js`, which lists the
  site files the editors write; `overlay-geometry.test.mjs` fails when a
  site editor starts writing a file that list doesn't know.

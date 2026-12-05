# website/studio/

**Neoflix Studio**, the site's editor, served at `/studio/`. How to use it,
set up sign-in and retire the GitBook mirror: `../../STUDIO.md`.

| | |
|---|---|
| `index.html` | The Studio's page — a second Vite entry (`vite.config.js`), emitted as `dist/studio/index.html` |
| `app/` | The React app. `views/` (one per route), `components/` (shell, dialogs, pickers), `state/` (workspace, settings, page index), `editor/` (block editor UI), `site/` (homepage / Neoflix / Publications / SEO editors), `styles/` |
| `editor/schema.js` | The block schema, shared by the app and the tests |
| `core/gitbook/` | GitBook markdown ⟷ editor document. Source-preserving: a block nobody touched is written back byte-for-byte |
| `core/jsfields.js` | Reads and edits single values inside the site's JS content modules by source range |
| `core/backends/` | Where files are read and saved: `local.js` (dev server → git) and `github.js` (GitHub REST). One contract: `contract.js` |
| `server/` | The `vite serve` plugin behind `npm run studio`'s local mode. Never part of a build |
| `test/` | `npm run test:studio` — round trips over every real toolbox page and content field, both backends |

Traps:

- **Edit text by range, never regenerate files.** That is what keeps a
  Studio edit's diff as small as a hand edit; the tests assert exact round
  trips, so a "harmless" reformat fails them.
- **The content modules' shapes are an API** (CLAUDE.md rule 13): `site/`
  addresses values by name, and pairs homepage sentences laptop ⟷ phone by
  `sectionTarget` ⟷ `target`.
- **Nothing here may reach the public pages' bundle.** `smoke-check.mjs`
  fails the build if the site's entry chunks contain Studio code. The
  other direction is fine and intended: the Studio imports the site's
  toolbox components (`pages/toolbox/`) for its previews and thumbnails,
  so what she sees is drawn by the code a reader gets.
- The Studio only ever talks to its own origin (`/__studio/*` in dev,
  `/studio-api/*` → GitHub in production, see `netlify.toml`), so the
  site-wide CSP stays `connect-src 'self'`.

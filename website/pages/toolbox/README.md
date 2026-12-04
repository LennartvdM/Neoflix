# website/pages/toolbox/

The reader for `/toolbox`. **The text of those pages isn't here** — it's
markdown in `docs-content/` at the repository root, mirrored automatically
from GitBook. Edit the words in GitBook (or in the Studio once the mirror is
retired — `STUDIO.md`); edit how they look here. The Studio's preview
renders with `DocsNode.jsx` and `docs.css` from this folder, so a change
here shows up there too.

| | |
|---|---|
| `ToolboxPage.jsx` | The page: sidebar, article, contents rail |
| `DocsSidebar.jsx` | The navigation tree, including the tab that marks the current page |
| `DocsNode.jsx` | Turns the compiled markdown into React |
| `blocks/` | GitBook's own block types: callouts, tabs, expandables, steppers, columns, cards, buttons, page links, file downloads, the world map embed — and two things GitBook doesn't do: cards with a colour and a mark (`Cards.jsx`; palette in `shared/cardTones.js` and `--tone-*` in `docs.css`), and task lists a reader can tick (`Checklist.jsx`, `checklistKeys.js`) |
| `docsIndex.js` | The navigation tree and the page loader |
| `docs.css` | Everything the reader looks like |
| `legacySlugMap.js`, `legacyGitbookUrls.js` | Redirects from two earlier generations of Toolbox URLs, so old links still work. Not content — don't add rows. |

Two rules from `CLAUDE.md` apply here in particular: the whole toolbox loads
as **one** bundle (rule 12 — splitting it per page makes it visibly reload on
every click), and bare-element CSS under `.docs-body` can leak into the
embedded world map (rule 10) — which is why lists get their bullets from a
class (`docs-list`) instead of a `.docs-body ul` rule.

The page prints as a handout from the `@media print` block at the end of
`docs.css`. Reader ticks are kept in the reader's own browser
(`neoflix-toolbox-ticks`) and go nowhere else.

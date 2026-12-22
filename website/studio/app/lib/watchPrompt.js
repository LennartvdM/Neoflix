/**
 * watchPrompt.js — turns a finding of the watch (lib/watch.js) into a
 * brief an AI assistant can work from: what is wrong, why it matters,
 * where in the repository, what to do, which of CLAUDE.md's rules apply,
 * what to leave to the editor, and how to know it is done. Plus the raw
 * facts as JSON.
 *
 * No AI writes it: every word comes from the finding and the recipes
 * below. A recipe exists only for findings an assistant can actually fix
 * in the repository; there is none for the visit pulse, new sources,
 * unsaved edits (they live in the editor's browser) or change requests.
 *
 * Pure, and free of Studio config (config.js reads import.meta.env), so
 * the test can run it in Node: the repository's paths come in as `ctx`.
 */
import { TITLE_FITS, DESCRIPTION_FITS } from './watch.js';
import { TOOLBOX_NAME } from '../../../site.config.js';

/** What each level means, in one sentence. The panel shows the same words. */
export const LEVEL_MEANS = {
  now: { label: 'Now', means: 'Broken for readers today.' },
  soon: { label: 'Soon', means: 'Costs you readers, or a place in Google.' },
  later: { label: 'Later', means: 'Worth doing when there’s time.' },
  good: { label: 'Good news', means: 'Nothing to do; just so you know.' },
};

const SAYS_ENOUGH = 80;
const SITE_SAYS_ENOUGH = 70;
const ROUTES = 'website/shared/routeMeta.js';
const RECORDS = 'website/pages/publications/records.js';
const MOVED = 'website/pages/toolbox/movedPages.js';
const LEGACY = 'website/pages/toolbox/legacySlugMap.js';

const CHECKS = '`bash build.sh` passes (it ends with “[smoke-check] all good”), and so does `cd website && npm run test:studio`.';
const REVIEW = 'The work is on a new branch with a pull request for the editor to review; nothing is pushed to `main`.';
const q = (s) => (s ? `“${s}”` : 'none');
const code = (s) => `\`${s}\``;
const MB = (b) => `${(b / 1e6).toFixed(1)} MB`;

// --- recipes ----------------------------------------------------------------
//
// Each: where(subject, ctx) → one line per subject; steps, rules, done:
// lines; editor: what stays the editor's call (or null); wrong: what's
// wrong, when the panel's words (spoken to the editor) don't suit. A recipe may
// make any of them a function of (finding, ctx).

const page = (x, ctx) =>
  `${code(`${ctx.docsRoot}/${x.file}`)}: “${x.page}” (${x.address || 'the toolbox'})${x.views ? `, read ${x.views} times in six weeks` : ''}. Description now: ${q(x.description)}.`;

const DESCRIBE_AIM = {
  'desc-none': 'Give each page a description of its own.',
  'desc-top': 'Give the page a description of its own.',
  'desc-generic': 'Give each page a description: their first paragraph is too short for Google to use instead.',
  'desc-thin': `Lengthen each description to ${SAYS_ENOUGH}–${DESCRIPTION_FITS} characters, so it says what a reader gets from the page.`,
  'desc-long': `Shorten each description to ${DESCRIPTION_FITS} characters or fewer, the key point first.`,
  'same-snippet': 'Give each page a description of its own, so search results tell them apart.',
};
const describe = {
  where: page,
  steps: (f) => [
    DESCRIBE_AIM[kindOf(f)],
    'Read each page in full first. The toolbox is a practical guide to video review in clinical care; its readers are clinicians and researchers.',
    `Draft two or three descriptions per page, ${SAYS_ENOUGH}–${DESCRIPTION_FITS} characters each, that say what the reader will get from the page.`,
    'Once the editor has chosen, write it as `description:` in the page’s front matter (the block between `---` lines at the top; add the block if the page has none, as other pages do).',
  ],
  rules: [
    'Change only the `description:` line. The page’s text, title and file name stay as they are: a page’s address is its file path, and addresses are printed on QR codes (CLAUDE.md rule 14).',
    'No numbers for the page’s place in the course (“Chapter 5 …”): the site counts them itself (rule 14).',
    '`docs-content/` is edited here, by hand or through the Studio; never in `generated/` or `public/docs-assets/` (rules 1 and 2).',
  ],
  editor: 'The descriptions are the editor’s words, in the site’s voice. Propose, and let the editor choose or rewrite, before anything is written.',
  done: [`Every page listed has a description of ${SAYS_ENOUGH}–${DESCRIPTION_FITS} characters, and no two pages in the toolbox share one.`, 'The Studio’s Site health no longer lists these pages.'],
};

const RECIPES = {
  broken: {
    where: (x, ctx) =>
      [page(x, ctx), ...(x.problems || []).map((p) => `  - ${p.link ? `the link ${q(p.link)}: ` : ''}${p.problem || 'broken'}`)].join('\n'),
    steps: [
      'For each broken link, find the page it was meant to reach. Look up the old address in `' + MOVED + '` and `' + LEGACY + '` (where pages used to live), then search `docs-content/` for a page with a matching title.',
      'Link to it the way the other links in the toolbox do (a relative path to the `.md` file).',
      'For a missing file, look in the files folder for a renamed copy. If there is none, ask the editor for the file rather than removing the image.',
    ],
    rules: [
      'A page’s address is its file path: never move or rename a page’s file to make a link work. A file that must move needs a row in `' + MOVED + '` (rule 14).',
      '`docs-content/` is edited here; `generated/` and `public/docs-assets/` are build output and never edited (rules 1 and 2).',
    ],
    editor: 'If it isn’t clear which page a link meant, ask the editor instead of guessing.',
    done: ['The page has no broken link or missing file left: the Studio’s Site health no longer lists it.'],
  },
  'desc-none': describe,
  'desc-top': describe,
  'desc-generic': describe,
  'desc-thin': describe,
  'desc-long': describe,
  'same-snippet': describe,
  'title-long': {
    where: (x, ctx) => `${code(`${ctx.docsRoot}/${x.file}`)}: “${x.page}”. In search results: ${q(x.searchTitle)} (${(x.searchTitle || '').length} characters).`,
    steps: [
      `Propose two or three shorter titles per page, so that the title in search results fits in ${TITLE_FITS} characters (the site adds “| ${TOOLBOX_NAME}” to it). Put the key words first.`,
      'Once the editor has chosen, change the title in both places it lives, in the same words: the page’s entry in `docs-content/SUMMARY.md` and the page’s `# Heading` (a test compares them).',
    ],
    rules: [
      'Don’t rename or move the page’s file: its address is its file path and is printed on QR codes. A title is not an address (rule 14).',
      'No numbers in a title (“5. Preparation and Consent”): the site counts them itself (rule 14).',
    ],
    editor: 'Titles are the editor’s words. Propose, and let the editor choose, before changing anything.',
    done: [`Each page’s title in search results is ${TITLE_FITS} characters or fewer.`, 'SUMMARY.md and the page’s heading say the same words.'],
  },
  site: {
    where: (x) => `${code(ROUTES)}: ${code(`ROUTE_META['${x.route}']`)}. Title now: ${q(x.title)}. Description now: ${q(x.description)}.`,
    steps: (f) => [
      kindOf(f) === 'site-title-long'
        ? `Propose shorter titles that fit in ${TITLE_FITS} characters once \`\${SITE_NAME}\` is filled in.`
        : `Propose two or three descriptions of ${SITE_SAYS_ENOUGH}–${DESCRIPTION_FITS} characters that say what a visitor finds on the page.`,
      'Once the editor has chosen, change only that string in `ROUTE_META`.',
    ],
    rules: [
      'The Studio edits `ROUTE_META` by name, so keep its shape: change the string’s value, nothing around it (rule 13).',
      '`routeMeta.js` is read by the build in Node: no `import.meta.env` and no Vite-only imports (CLAUDE.md, “SEO surface”).',
    ],
    editor: 'These are the editor’s words. Propose, and let the editor choose, before changing anything.',
    done: (f) => [
      kindOf(f) === 'site-title-long'
        ? `Each title is ${TITLE_FITS} characters or fewer.`
        : `Each description is ${SITE_SAYS_ENOUGH}–${DESCRIPTION_FITS} characters.`,
    ],
  },
  'dead-ends': {
    wrong: 'Visitors reach these addresses, but the site has no page there, so they get “page not found”. Something out there links to them: an old bookmark, a post, a printed QR code.',
    where: (x) => `${code(x.address)}: reached ${x.visits} times${x.probablyMeant ? `; probably meant ${code(x.probablyMeant)}` : '; no obvious match'}.`,
    steps: [
      'For each address, check whether the suggested page really is what it meant: compare the words, and look in `' + MOVED + '` and `' + LEGACY + '` for its history.',
      'For an address under `/toolbox/`, add a row to `MOVED_PAGES` in `' + MOVED + '`: the old slug → the page’s current slug, both without `/toolbox/`, as the rows already there are written. The build turns each row into a 301.',
      'For any other address, add a `[[redirects]]` block with `status = 301` to `netlify.toml`.',
    ],
    rules: [
      'Every row points straight at today’s address; rows are never removed (rule 14). The build fails on a redirect that points at nothing or sits on a live page.',
      'There is deliberately no catch-all redirect: an address that matches no page stays a 404 (rule 9).',
    ],
    editor: 'If no page is a clear match for an address, leave it as a 404 and say so in the pull request.',
    done: ['Each address that clearly meant a page answers with a 301 to that page.'],
  },
  paper: {
    where: (x) => `${code(RECORDS)}: ${code(`publicationRecords['${x.paper}']`)}, “${x.title}”${x.doi ? `, DOI ${x.doi}` : ''}.`,
    steps: (f) => [PAPER_STEP[kindOf(f)], 'Write each value into the paper’s record, in the same form the other records in the file use.'],
    rules: [
      'Never invent a bibliographic fact. Every value comes from the publisher’s page, Crossref (`https://api.crossref.org/works/<DOI>`) or PubMed, and the pull request says where each came from.',
      'The Studio edits `publicationRecords.<id>.<field>` by name, so keep the record’s shape: set values, don’t restructure (rule 13).',
      '`records.js` is read by the build in Node (it writes each paper’s page and its Google Scholar tags): plain data, no `import.meta.env`.',
    ],
    editor: 'If a source disagrees with what is recorded, or a value can’t be found, ask the editor instead of filling something in.',
    done: (f) => [`Every paper listed has its ${PAPER_FIELD[kindOf(f)]} recorded, from a named source.`],
  },
  'heavy-images': {
    wrong: 'Each of these images is over 1 MB, so the page it is on loads slowly on a phone.',
    where: (x, ctx) => `${code(`${ctx.assetsDir}/${x.file}`)}: ${MB(x.bytes)}${x.usedOn?.length ? `, used on ${x.usedOn.map((r) => code(`${ctx.docsRoot}/${r}`)).join(', ')}` : ''}.`,
    steps: [
      'Look at each image. Photographs become JPEG (quality about 82); screenshots and diagrams become WebP, which keeps text sharp.',
      'Scale to at most 1600 pixels wide (never enlarge). Aim for under 500 KB.',
      'Save it next to the original under the same name with the new extension, change every reference on the pages listed, then delete the original once nothing uses it.',
    ],
    rules: [
      'Change the copy in `' + 'docs-content/.gitbook/assets/' + '`: `public/docs-assets/` is build output (rule 2).',
      'Keep each image’s alt text as it is.',
    ],
    editor: null,
    done: ['Each image is under about 500 KB and at most 1600 pixels wide, and text in it is as readable as before.', 'No page refers to the old file names; Site health shows no missing file.'],
  },
  'heavy-videos': {
    where: (x, ctx) => `${code(`${ctx.assetsDir}/${x.file}`)}: ${MB(x.bytes)}${x.usedOn?.length ? `, used on ${x.usedOn.map((r) => code(`${ctx.docsRoot}/${r}`)).join(', ')}` : ''}.`,
    steps: [
      'Measure before re-encoding (CLAUDE.md rule 7 explains how and why). Try H.264 with `-preset veryslow -crf 23`, scaled to the size the page shows it at, with `-movflags +faststart`, and compare the two by eye.',
      'If it can’t get under 20 MB without visible loss, say so: the alternative is Vimeo, which the site already uses.',
    ],
    rules: [
      'Never blur a clip with real detail in it to save bytes; the blur trick in rule 7 is only for the homepage’s blurred backdrops.',
      'A Vimeo embed keeps `dnt=1` in its address (rule 7).',
    ],
    editor: 'Moving a video to Vimeo is the editor’s decision (whose account, which privacy settings). Ask before uploading anything anywhere.',
    done: ['Each video is under 20 MB and looks the same, or the editor has decided on Vimeo.'],
  },
  'duplicate-files': {
    wrong: 'The same file is stored twice under different names, so the site carries both.',
    where: (x, ctx) =>
      `${code(`${ctx.assetsDir}/${x.file}`)} is the same file as ${code(`${ctx.assetsDir}/${x.sameAs}`)}. Used on: ${(x.usedOn || []).map((r) => code(`${ctx.docsRoot}/${r}`)).join(', ') || 'no page'}; the other on: ${(x.originalUsedOn || []).map((r) => code(`${ctx.docsRoot}/${r}`)).join(', ') || 'no page'}.`,
    steps: ['Keep the copy with the clearer name. Point every page that uses the other copy at it, then delete the other copy.'],
    rules: ['Change the files in `docs-content/.gitbook/assets/`: `public/docs-assets/` is build output (rule 2).'],
    editor: null,
    done: ['One copy of each file remains, and no page refers to a deleted name; Site health shows no missing file.'],
  },
};
for (const k of ['site-desc-none', 'site-desc-long', 'site-desc-short', 'site-title-long']) RECIPES[k] = RECIPES.site;
for (const k of ['paper-abstract', 'paper-keywords', 'paper-doi', 'paper-licence', 'paper-final', 'paper-inpress', 'paper-pdf']) RECIPES[k] = RECIPES.paper;

const PAPER_STEP = {
  'paper-abstract': 'Find each paper’s abstract on the publisher’s page or in Crossref and copy it word for word into `abstract`.',
  'paper-keywords': 'Take each paper’s keywords as the authors published them (the publisher’s page or PubMed) into `keywords`.',
  'paper-doi': 'Find each paper’s DOI on the publisher’s page or in Crossref and record it in `doi`, without “https://doi.org/”.',
  'paper-licence': 'Find each paper’s licence on the publisher’s page (for example “CC BY 4.0”, or that it isn’t open) and record it in `licence`.',
  'paper-final': 'Fill in each paper’s volume, issue and pages from Crossref.',
  'paper-inpress': 'Check whether each paper has been published. If it has, fill in the date it was published, the volume and the pages from Crossref.',
  'paper-pdf': 'Download each paper’s PDF from the publisher (its licence allows sharing it), save it in `website/public/papers/` named like the PDFs already there, and set `pdf` to its address as the other records do.',
};
const PAPER_FIELD = {
  'paper-abstract': 'abstract',
  'paper-keywords': 'keywords',
  'paper-doi': 'DOI',
  'paper-licence': 'licence',
  'paper-final': 'volume and pages',
  'paper-inpress': 'publication date, volume and pages (or is confirmed still in press)',
  'paper-pdf': 'PDF on the site',
};

// --- assembling -------------------------------------------------------------

export const kindOf = (f) => String(f.id).split(':')[0];

/** Can this finding be handed to an AI assistant? */
export const canPrompt = (f) => !!RECIPES[kindOf(f)] && subjectsOf(f).length > 0;

function subjectsOf(f) {
  if (f.items?.length) return f.items.map((it) => it.facts).filter(Boolean);
  return f.facts ? [f.facts] : [];
}

const val = (v, f, ctx) => (typeof v === 'function' ? v(f, ctx) : v);
const list = (xs) => xs.map((x) => `- ${x}`).join('\n');
const numbered = (xs) => xs.map((x, i) => `${i + 1}. ${x}`).join('\n');
const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

/**
 * finding → { markdown, data, filename }, or null when there is nothing an
 * assistant could do with it. ctx: { repo: 'owner/name', siteUrl, docsRoot,
 * assetsDir, date: 'YYYY-MM-DD' }.
 */
export function promptFor(f, ctx) {
  const r = RECIPES[kindOf(f)];
  const subjects = subjectsOf(f);
  if (!r || !subjects.length) return null;
  const L = LEVEL_MEANS[f.level] || LEVEL_MEANS.later;
  const editor = val(r.editor, f, ctx);
  const data = { finding: f.id, level: f.level, date: ctx.date, subjects };

  const md = [
    `# ${f.title}`,
    `A task for an AI assistant working in the GitHub repository \`${ctx.repo}\`, the source of ${ctx.siteUrl}. Written by the Studio’s watch on ${ctx.date} from the site as it was then; check that it still applies before changing anything.`,
    'Read `CLAUDE.md` at the repository’s root first. It is the rulebook; the rules named below are from it.',
    '## What’s wrong',
    val(r.wrong, f, ctx) || f.detail || f.title,
    '## Why it matters',
    `Urgency: **${L.label}**. ${L.means}`,
    'How the watch decided:',
    list((f.path || []).map((s) => `${s.yes ? 'Yes' : 'No'}: ${s.q}`)),
    '## Where',
    list(subjects.map((x) => r.where(x, ctx))),
    '## What to do',
    numbered(val(r.steps, f, ctx)),
    '## Rules that apply',
    list(val(r.rules, f, ctx)),
    ...(editor ? ['## Leave to the editor', editor] : []),
    '## Done when',
    list([...val(r.done, f, ctx), CHECKS, REVIEW]),
    '## The facts, as data',
    '```json\n' + JSON.stringify(data, null, 2) + '\n```',
  ].join('\n\n');

  return { markdown: md + '\n', data, filename: `${slug(f.title)}.md` };
}

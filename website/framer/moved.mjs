/**
 * moved.mjs — where an address of the site from before goes now: writes framer/moved.html, out of the one list there is of it (wider/content/from-toolbox.js) and the papers.
 *
 *   node framer/moved.mjs            writes it
 *   node framer/moved.mjs --check    is it up to date, and does every old page get somewhere that is there (build.sh)
 *
 * It stands in Framer by hand (Site Settings, Custom Code, "Old addresses", on /404 only): who changes it here has to put it there as well, at a release.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { NOW } from '../wider/content/from-toolbox.js';
import { PLACES } from '../wider/content/places.js';
import { publicationSlugs } from '../pages/publications/records.js';
import { FAQ } from '../wider/content/faq.js';

/** What isn't in the toolbox. A paper's file goes to its page, which has the file, or the journal where we may not hand it out. */
const OTHERS = { neoflix: FAQ, privacy: FAQ, contact: FAQ, publications: '', papers: '' };
const FILES = { narrative: 'narrative-review', providers: 'providers-perspective', recordreflectrefine: 'record-reflect-refine', practicalguidance: 'practical-guidance', drivingresearch: 'driving-research', internationalcollab: 'international-collaboration' };
const byPage = {};
Object.entries(NOW).forEach(([old, page]) => { if (old && page) (byPage[page] ||= []).push(old); });

export const html = `<script>
/* The page "not found", first thing in its head: an address of the site from before (the papers, the old toolbox) goes on to its page here.
   In Framer: Site Settings, Custom Code, "Old addresses", on /404 only. Made by website/framer/moved.mjs: change it there. (Framer's own redirects aren't in the Basic plan.) */
(function () {
  var path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) { /* (as it stands) */ }
  path = path.toLowerCase().replace(/^\\/|\\/$/g, '').replace(/\\/readme$|\\.html$/, '');
  var first = path.split('/')[0];
  var to = null;
  var others = ${JSON.stringify(OTHERS)};
  var toolbox = ${JSON.stringify(byPage)};
  if (/^(previews|docs-assets)$/.test(first)) return void location.replace('https://neoflixduplicate.netlify.app' + location.pathname); // (pictures and files: they are only there)
  if (first === 'toolbox') {
    // Its own page, or else that of what it stood under.
    for (var rest = path.slice(8); rest && !to; rest = rest.split('/').slice(0, -1).join('/')) for (var page in toolbox) if (toolbox[page].indexOf(rest) >= 0) to = page;
    to = to || '';
  } else if (first === 'publications' || first === 'papers') {
    var paper = /^(?:publications|papers)\\/(${Object.values(FILES).join('|')})/.exec(path);
    to = paper ? paper[1] : '';
  } else if (Object.prototype.hasOwnProperty.call(others, first)) to = others[first];
  if (to === null) return;
  document.documentElement.style.visibility = 'hidden';
  location.replace('/questions' + (to ? '/' + to : ''));
})();
</script>
`;

const file = new URL('./moved.html', import.meta.url);
if (process.argv.includes('--check')) {
  const wrong = [];
  if (readFileSync(file, 'utf8') !== html) wrong.push('framer/moved.html is not what moved.mjs makes: run node framer/moved.mjs, and put it in Framer at the next release');
  const goes = (pathname) => {
    let to = null;
    vm.runInNewContext(html.replace(/<\/?script>/g, ''), { location: { pathname, replace: (x) => { to = x; } }, document: { documentElement: { style: {} } } });
    return to;
  };
  const must = (from, to) => { const got = goes(from); if (got !== to) wrong.push(`${from} goes to ${got}, not to ${to}`); };
  const at = (page) => `/questions${page ? `/${page}` : ''}`;
  for (const [old, page] of Object.entries(NOW)) { if (page && !PLACES[page]) wrong.push(`${old} goes to ${page}, which isn't there`); if (page || !old.includes('/')) { must(`/toolbox/${old}`, at(page)); must(`/toolbox/${old}/`, at(page)); } }
  for (const [id, slug] of Object.entries(publicationSlugs)) { if (FILES[id] !== slug) wrong.push(`the files of ${id} begin with another name`); must(`/publications/${slug}`, at(slug)); must(`/papers/${slug}-somewhere-2024.pdf`, at(slug)); }
  must('/publications', '/questions'); must('/privacy', at(FAQ)); must('/toolbox/level-9/nothing', '/questions'); must('/questions/nothing', null); must('/', null);
  if (wrong.length) { console.error(`[moved] ✗\n  ${wrong.join('\n  ')}`); process.exit(1); }
  console.log(`[moved] ${Object.keys(NOW).length} pages of the old toolbox and ${Object.keys(FILES).length} papers go to their page here`);
} else writeFileSync(file, html);

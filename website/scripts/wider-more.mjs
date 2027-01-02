/**
 * wider-more.mjs — wider/content/more.js: is every passage word for word in its source, does every source lead somewhere, is every drawing there, are the tables square,
 * and do its links go to pages that exist. In build.sh. It says nothing about what the words are, or how long.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES } from '../travelling/places.js';
import { LINKS, NAMES, PLACES, cut } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';
import { TOOLS } from '../wider/content/tools.js';
import { find } from '../wider/find.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SHORT, SHORTLY } from '../wider/content/in-short.js';
import { JOURNALS, PDF, isSource } from '../wider/content/sources.js';
import { STRETCHES, cueOf } from '../travelling/reel/moments.js';
import { signsWrong } from '../travelling/reel/signs.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const flat = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/&#x20;|<[^>]+>|\*\*/g, ' ').replace(/\s+/g, ' ');
/** (After join.mjs they stand in wider/sources.) */
const joined = existsSync(resolve(root, 'website/wider/sources'));
const from = joined ? 'website/wider/sources' : 'website/system/content';
/** Only what may be quoted: the two papers under a publisher's licence are not here. */
const paper = (id) => JSON.parse(read(`${from}/${joined ? '' : 'readings/'}${id}.json`)).sections.flatMap((s) => s.passages.map((p) => p.text)).join('\n');
const docs = (dir) => readdirSync(resolve(root, dir), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => read(`${dir}/${f}`)).join('\n');
const QUOTED = { 'Paper 1': () => paper('narrative'), 'Paper 4': () => paper('practicalguidance'), 'Paper 5': () => paper('drivingresearch'), 'Paper 6': () => paper('internationalcollab'), film: () => read(`${from}/session-film.js`), ...Object.fromEntries(JOURNALS.filter(({ id }) => PDF[id]).map(({ name, id }) => [name, () => paper(id)])) };
const KINDS = { table: ['name', 'heads', 'rows'], steps: ['name', 'steps'], list: ['name', 'lines'], number: ['figure', 'what'], passage: ['text', 'who'], history: ['name', 'text'], dialogue: ['name', 'lines'], text: ['name', 'text'], clip: ['name', 'clips'] };

const wrong = signsWrong(MORE);
let count = 0;
for (const [slug, more] of Object.entries(MORE)) {
  if (!PLACES[slug]) wrong.push(`${slug}: no such place`);
  for (const x of more) {
    count += 1;
    const at = `${slug}, ${x.name || x.figure || x.kind}`;
    const no = (what) => wrong.push(`${at}: ${what}`);
    if (!KINDS[x.kind]) { no(`no such kind: ${x.kind}`); continue; }
    for (const key of [...KINDS[x.kind], ...(x.own ? [] : ['from'])]) if (!x[key]?.length) no(`no ${key}`);
    for (const n of x.from || []) if (!NAMES[n] || !(LINKS[n] || SOURCES[n])) no(`the source ${n} has no name or leads nowhere`);
    for (const d of [x, ...(x.steps || [])].map((y) => y.draw).filter(Boolean)) if (!existsSync(resolve(root, `website/public/wider/${d}.webp`))) no(`no drawing ${d}`);
    if (x.kind === 'table') for (const row of x.rows) { if (row.length !== x.heads.length) no(`the row ${row[0]} has ${row.length} cells`); if (row[0].includes('](')) no(`the row ${row[0]} has a link in its first cell, where it isn't made one`); }
    // (A clip has its picture, which is what shows until it plays: public/travelling/clips/<name>.webp.)
    if (x.kind === 'clip') for (const c of x.clips) { if (!c.what || !c.alt) no(`a clip without words: ${c.src}`); if (!existsSync(resolve(root, 'website/public/travelling/clips', `${c.src.split('/').pop().replace(/\.\w+$/, '')}.webp`))) no(`no picture for ${c.src}`); }
    for (const l of (x.tells || []).flatMap((stop) => stop.said || [])) if (!flat(QUOTED.film()).includes(flat(l.text))) no(`“${l.text.slice(0, 40)}…” is not a subtitle`);
    if (x.kind === 'dialogue') for (const l of x.lines) if (!flat(QUOTED.film()).includes(flat(l.text))) no(`“${l.text.slice(0, 40)}…” is not a subtitle`);
    if (x.kind === 'passage') {
      const [from] = x.from;
      const source = from.startsWith('Toolbox') || ['units', 'Leiden', 'Vienna', 'Philadelphia', 'Melbourne', 'FAQ'].includes(from) ? docs('docs-content') : QUOTED[from]?.();
      if (!source) no(`${from} may not be quoted`);
      else if (!flat(source).includes(flat(x.text))) no('not word for word in its source');
    }
    for (const text of [x.gist, x.text, x.what, x.note, ...(x.lines || []).map((l) => l.text || l), ...(x.rows || []).flat(), ...(x.steps || []).map((s) => s.text), ...(x.tells || []).map((t) => t.text)].filter(Boolean)) {
      for (const { to } of cut(text).filter((b) => b.to)) {
        const [, kind, id] = to.split('#')[0].split('/');
        if ((kind === 'questions' && !PLACES[id]) || (kind === 'sheets' && !SHEETS[id])) no(`${to} is no page`);
      }
    }
  }
}
if (!count) wrong.push('there is nothing');
// The toolbox (tools.js): what it names is there. And looking something up (find.js) leads where somebody would expect it to, first or second.
for (const { name, of } of TOOLS) for (const { sheet, page, part } of of) if (sheet ? !SHEETS[sheet] : !MORE[page]?.some((x) => x.name === part)) wrong.push(`tools, ${name}: ${sheet || `${page}, ${part}`} isn't there`);
for (const [asked, ...where] of [['consent', 'the-staffs-say', 'the-familys-say'], ['GoPro', 'what-is-recorded'], ['what does it cost', 'what-it-costs'], ['psychological safety', 'the-room'], ['GDPR', 'the-familys-say'], ['chair', 'chair'], ['delete', 'kept-for'], ['debriefing', 'we-debrief'], ['evidence', 'does-it-work'], ['parents', 'the-familys-say', 'the-family-sees-it'], ['vocal cords', 'other-uses', 'driving-research'], ['usb', 'kept-for'], ['settings', 'what-is-recorded'],
  // As a visitor would ask it, in a whole sentence.
  ['can parents refuse', 'the-familys-say'], ['what if someone makes a mistake on video', 'a-mistake'], ["my colleagues don't want to be filmed", 'the-staffs-say', 'being-recorded'], ['who watches the video', 'kept-for', 'the-room'],
  ['how long do you keep the videos', 'kept-for'], ['template', 'agreement', 'proposal'], ['mortality', 'does-it-work'], ['residents', 'the-room', 'the-first-look', 'what-it-costs'], ['where do I start', 'how-to-begin'], ['Which camera do we need?', 'what-is-recorded'], ['proof', 'does-it-work'], ['cheap camera', 'what-it-costs', 'what-is-recorded'], ['low resource', 'like-ours'], ['simulation', 'elsewhere'], ['can I practise without a patient', 'elsewhere'], ['tunnel vision', 'we-debrief'], ['adult patients', 'elsewhere'], ['death of a baby', 'a-mistake'], ['stress after a bad outcome', 'a-mistake'], ['operating room', 'elsewhere'], ['my colleagues are not interested', 'how-to-begin'], ['new colleagues', 'other-uses'], ['another department', 'elsewhere'],
  ['who do I contact', 'like-ours'], ['small hospital', 'like-ours'], ['how do I convince my manager', 'proposal', 'to-decide'], ['Monash', 'other-uses', 'the-room', 'a-session', 'like-ours'],
  // What led nowhere, or to the wrong page, on 2026-12-29.
  ['is it GDPR proof', 'the-familys-say'], ['who owns the recording', 'kept-for'], ['do parents have to sign', 'the-familys-say'], ['does it save lives', 'does-it-work'], ['what if the baby dies', 'a-mistake'], ['how long is a session', 'a-session'], ['my boss says no', 'proposal', 'to-decide'],
  ['shame', 'being-recorded'], ['can I be punished', 'a-mistake', 'being-recorded'], ['hierarchy', 'the-room'], ['Hawthorne', 'does-it-work'], ['can I stop the recording', 'being-recorded'], ['can I withdraw consent', 'being-recorded', 'the-staffs-say'], ['lawsuit', 'a-mistake'], ['insurance', 'a-mistake'], ['what if I disagree', 'the-room'], ['anaesthesia', 'elsewhere'], ['failure', 'to-keep-going'], ['battery', 'what-is-recorded'], ['CPR', 'we-debrief', 'what-is-recorded', 'like-ours', 'elsewhere', 'does-it-work'],
  // The worries of a wary doctor, 2026-12-30.
  ['does it get in the way', 'being-recorded'], ['do I have to talk', 'being-recorded'], ['is it distracting', 'being-recorded'], ['how long does it take', 'what-it-costs'], ['subpoena', 'a-mistake'], ['can it be hacked', 'kept-for'], ['what if someone cries', 'a-mistake'], ['ICU', 'elsewhere'], ['complaint', 'a-mistake'], ['can it be used against me', 'a-mistake'],
  // In somebody else's words for it, 2026-12-31.
  ['AI', 'the-first-look'], ['chatgpt', 'the-first-look'], ['can I say no', 'being-recorded', 'the-staffs-say'], ['performance review', 'being-recorded'], ['IRB', 'the-familys-say'], ['whatsapp', 'kept-for'], ['sd card', 'kept-for'], ['encryption', 'kept-for'],
  ['tripod', 'what-is-recorded'], ['ipad', 'what-is-recorded', 'what-it-costs'], ['nobody has time', 'what-it-costs'], ['schedule', 'what-it-costs'], ['bad news', 'elsewhere'], ['physiotherapy', 'elsewhere'], ['psychologist', 'a-mistake'],
  // What somebody asks is answered by its own page, and the paper or the advice it rests on comes after (sources.js).
  ['microphone', 'what-is-recorded'], ['who chairs', 'chair', 'the-room'], ['vocal cords ultrasound', 'driving-research', 'other-uses'], ['Frontiers in Pediatrics', 'narrative-review'],
  // About Neoflix itself (faq.js).
  ['FAQ', 'about-neoflix'], ['is there a fee', 'about-neoflix'], ['is it free', 'about-neoflix'], ['who funds this', 'about-neoflix'], ['copyright', 'about-neoflix', 'kept-for'], ['cookies', 'about-neoflix'], ['feedback on the site', 'about-neoflix'], ['how do we join', 'about-neoflix']]) {
  const got = find(asked).slice(0, 2).map((x) => x.sheet || x.page);
  if (!where.some((w) => got.includes(w))) wrong.push(`looking up “${asked}” leads to ${got.join(' and ') || 'nothing'}`);
}
// A part one is sent to by name (find.js, PART_ABOUT) exists.
for (const [, page, part] of readFileSync(new URL('../wider/find.js', import.meta.url), 'utf8').matchAll(/'([\w-]+)\|([^']+)':/g)) if (!MORE[page]?.some((x) => x.name === part)) wrong.push(`find.js: “${part}” isn't on ${page}`);
if (!find('GDPR')[0].says.some(([w, found]) => found && w === 'GDPR')) wrong.push('looking up “GDPR”: the first hit doesn’t have the word itself');
// (How the site is made is of no use to a ward: only the FAQ mentions it.)
// The session film (travelling/reel/): what it is about, second by second, is on the page it says; and every quote has its second, so that one can hear it.
for (const { at, about } of STRETCHES) for (const { page, part } of about) if (!MORE[page]?.some((x) => x.name === part)) wrong.push(`the film at ${at}: “${part}” isn't on ${page}`);
for (const [slug, parts] of Object.entries(MORE)) for (const l of parts.flatMap((x) => [...(x.kind === 'dialogue' ? x.lines : []), ...(x.tells || []).flatMap((stop) => stop.said || [])])) if (!cueOf(l.text)) wrong.push(`${slug}: “${l.text.slice(0, 40)}…” has no place in the film`);
// Neoflix in short has every page, once.
const shortly = SHORTLY.flatMap((group) => Object.keys(group.lines));
for (const slug of Object.keys(PLACES)) if (slug !== SHORT && shortly.filter((one) => one === slug).length !== 1) wrong.push(`in-short.js: ${slug} is there ${shortly.filter((one) => one === slug).length} times`);
for (const slug of shortly) if (!PLACES[slug]) wrong.push(`in-short.js: ${slug} is no page`);
// No page is an island: each is mentioned in the words of at least two others, and leads on to at least two (what it says itself, not the buttons under it).
const speaksOf = Object.fromEntries(Object.keys(PLACES).filter((slug) => slug !== SHORT).map((slug) => [slug, new Set([...JSON.stringify([PLACES[slug], MORE[slug] || []]).matchAll(/\]\(\/questions\/([\w-]+)/g)].map(([, to]) => to).filter((to) => to !== slug))]));
for (const [slug, out] of Object.entries(speaksOf)) {
  for (const to of out) if (!PLACES[to]) wrong.push(`${slug}: /questions/${to} is no page`);
  // A link to a section, by its name: the page would open at its top without a word if the section weren't there.
  for (const [, to, part] of JSON.stringify([PLACES[slug], MORE[slug] || []]).matchAll(/\]\(\/questions\/([\w-]+)#([^)]+)\)/g)) if (!MORE[to]?.some((x) => x.name === part)) wrong.push(`${slug}: “${part}” isn't on ${to}`);
  // (To a page that is a source one comes by its name under a part: then that is what counts.)
  const leads = (names) => (names || []).some((name) => (LINKS[name] || SOURCES[name]?.to || '').split('#')[0] === `/questions/${slug}`);
  const by = isSource(slug) ? Object.keys(PLACES).filter((page) => page !== slug && (leads(PLACES[page].from) || (MORE[page] || []).some((x) => leads(x.from)))).length : Object.values(speaksOf).filter((o) => o.has(slug)).length;
  if (out.size < 2) wrong.push(`${slug} leads on to ${out.size} other pages in its text`);
  if (by < (slug === 'how-this-is-made' ? 1 : 2)) wrong.push(`${slug} is mentioned on ${by} other pages`);
}
if (wrong.length) { console.error(`[wider-more]\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[wider-more] ${count} things under the answers: all good`);

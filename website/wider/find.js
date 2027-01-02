/**
 * find.js — looking something up in all of the pages and the sheets: `find('consent parents')`. Node-safe, no index to build and nothing fetched:
 * it goes through the text itself (some 10,000 words), which takes a few milliseconds. Load it with the page, not with the app (more.js is in it).
 * It gives [{ page | sheet, part, title, says }], best first, at most one for each part: `part` is the name of a part of the page (more.js), or absent
 * when it is in the answer itself; `says` is the piece of text it was found in, as [words, found?] pairs.
 */
import { MORE } from './content/more.js';
import { PLACES, bare } from './content/places.js';
import { SHEETS } from './content/sheets.js';
import { SHORT } from './content/in-short.js';
import { isSource } from './content/sources.js';
import { SCRIPT } from '../travelling/reel/moments.js';

/** What people type, and what it's called here. Only words that a visitor uses and the pages don't, or not everywhere. */
const ALSO = [
  ['ai', 'artificial', 'intelligence', 'chatgpt', 'copilot'], ['film', 'video', 'recording', 'footage'], ['privacy', 'gdpr', 'confidential'], ['parent', 'family', 'families', 'mother', 'father'], ['cost', 'price', 'money', 'budget', 'cheap', 'expensive'],
  ['gopro', 'action camera'], ['tobii', 'eye-tracking', 'glasses'], ['lawyer', 'legal', 'court', 'lawsuit', 'sued', 'liability', 'liable', 'insurance', 'insurer'], ['error', 'mistake', 'incident', 'complication', 'blame'], ['permission', 'consent', 'sign', 'signature'],
  ['store', 'storage', 'server', 'kept', 'keep'], ['delete', 'erase'], ['sound', 'audio', 'microphone'], ['evidence', 'study', 'studies', 'proof', 'proven'], ['phone', 'smartphone', 'mobile'],
  ['facilitator', 'moderator', 'chair'], ['safe', 'safety'], ['teach', 'teaching', 'training', 'education'], ['questionnaire', 'form', 'forms', 'survey', 'evaluation'], ['surfactant', 'mist', 'lisa'], ['residents', 'fellows', 'trainees'], ['template', 'sheet', 'proposal', 'agreement'], ['overview', 'summary', 'flowchart', 'guideline', 'whole'],
  ['colleagues', 'staff'], ['refuse', 'objection', 'object'], ['mortality', 'survival', 'outcomes', 'lives'], ['monash', 'melbourne'], ['stillbirth', 'death', 'died', 'dies', 'die'], ['boss', 'manager', 'management', 'director', 'leadership'], ['shame', 'ashamed', 'embarrassed', 'embarrassing', 'awkward', 'uncomfortable', 'discomfort'], ['punished', 'punish', 'fired', 'disciplinary', 'blame', 'assess'], ['hierarchy', 'hierarchical', 'senior', 'authority'], ['hygiene', 'hygienic', 'sterile', 'infection'], ['cpr', 'resuscitation'], ['anaesthesia', 'anesthesia', 'anaesthetist', 'anesthesiologist', 'surgery'], ['withdraw', 'revoke'], ['anonymous', 'anonymised', 'unrecognisable', 'recognised'], ['failure', 'failed', 'stopped'], ['disagree', 'disagreement', 'criticism', 'feedback'], ['talk', 'talking', 'narrating', 'narrate', 'explaining', 'commentary'], ['distracting', 'distracts', 'distraction', 'interfere', 'interferes'], ['tripod', 'stand'], ['ipad', 'tablet'], ['irb', 'ethics'], ['dpo', 'privacy'], ['hololens', 'smartglasses', 'glasses'], ['encryption', 'encrypted'], ['whatsapp', 'signal', 'email'],
  ['belongs', 'owns', 'owner', 'ownership'],
];
/** What a page is about, where its title and its text don't say so in the words somebody would type. */
const ABOUT = {
  'we-debrief': 'debriefing', 'being-recorded': 'nervous refuse filmed colleagues withdraw sees shame embarrassed punished', 'a-mistake': 'legal court incident error complication lawyer punished consequences', 'does-it-work': 'evidence effect results outcomes research lives saves mortality patients',
  'what-it-costs': 'cost price money time hours budget long much', 'a-session': 'meeting film example session length minutes', 'two-units': 'vienna network multicentre', elsewhere: 'surgery trauma adults anaesthesia obstetrics other another specialties departments icu intensive',
  'like-ours': 'leiden vienna philadelphia melbourne compare tanzania africa low resource', 'what-is-recorded': 'camera equipment gopro glasses phone sound microphone settings', 'the-first-look': 'preview', 'the-room': 'safe safety feedback rules nurses doctors chair psychological hierarchy senior',
  'the-staffs-say': 'consent staff permission refuse withdraw filmed colleagues', 'the-familys-say': 'consent parents family patients permission privacy refuse sign', 'kept-for': 'store storage delete keep access server usb hacked hackers security secure leak leaked stolen watches video owns', 'the-family-sees-it': 'parents watch copy',
  'what-changed': 'improvement protocol results tips', 'how-to-begin': 'start begin steps first barriers obstacles', 'to-decide': 'management manager boss head', 'to-keep-going': 'continue sustain', 'other-uses': 'teaching research education study training',
  'about-neoflix': 'faq frequently asked questions neoflix',
  'how-this-is-made': 'framer website design designer developer code cartoon',
};
/** The same for one part of a page or a sheet: `page|part`, or the sheet's name. */
const PART_ABOUT = {
  'about-neoflix|Is there a fee?': 'fee fees free charge subscription licence buy pay price', 'about-neoflix|Who pays for it?': 'funding funded funds funder fund sponsor sponsored grant commercial company industry', 'about-neoflix|Do we have to sign up?': 'register registration join member membership network participate account login',
  'about-neoflix|Do our recordings go to Neoflix?': 'upload send share cloud', 'about-neoflix|What can we use and share?': 'copyright licence license reuse download permission slides material', 'about-neoflix|Does this site keep track of visitors?': 'cookies tracking analytics privacy statement website', 'about-neoflix|Where can we send questions or suggestions?': 'contact email mail address feedback suggestion correction',
  'about-neoflix|Is it only for neonatal units?': 'other department specialty',
  'a-mistake|If something goes wrong': 'complaint complaints against me claim police subpoena subpoenaed summons demand', 'a-mistake|If it ended badly': 'baby death died dies dying outcome emotional distress upsetting cry cries crying tears grief stress support psychologist burnout', 'how-to-begin|If you’re the only one so far': 'alone nobody colleagues resistance reluctant enthusiasm interested', 'elsewhere|A protocol that was acted out first': 'simulation simulate simulated rehearse practise without patient mannequin', 'elsewhere|If your patient can speak for themselves': 'adult patients consent operation surgery operating room theatre', 'elsewhere|In your own department': 'physiotherapy physiotherapist midwife dentist paramedic simulation practise without patient another other department ward specialty',
  'we-debrief|What people remember afterwards': 'tunnel vision memory recall stress', 'we-debrief|Even with a stopwatch': 'documentation charting notes accurate times duration', 'being-recorded|Does it get in the way?': 'distract distraction interfere talk talking narrate out loud wearing wear bothers way', 'being-recorded|What you could ask first': 'stop stopped halfway recording switch off appraisal performance review assessed judged used against hr', 'does-it-work|Knowing you’re recorded': 'hawthorne behaviour behavior differently observed', 'to-keep-going|Where it stopped': 'failure failed', 'what-is-recorded|What the units use': 'battery overheats breaks', 'kept-for|To arrange with IT': 'sd card memory card usb stick upload send sending share encryption password backup', 'the-staffs-say|If somebody says no': 'refuse refuses refused refusal objection',
  'kept-for|Who does it belong to?': 'owns owner ownership property rights copyright', 'other-uses|On your own ward': 'new colleagues newcomers introduction students', 'like-ours|If you write to one of them': 'contact email address ask visit',
  'what-it-costs|Finding a time': 'schedule scheduling date calendar diary roster planning plan afternoon handover shift invite invitation busy nobody has time too little time',
  'elsewhere|When it’s a conversation': 'communication communicate talking talk conversation bedside chat consultation appointment outpatient clinic gp bad news counselling parents patients',
  'like-ours|Which one looks like yours?': 'hospital like mine small choose', 'what-is-recorded|What you can’t tell from the picture': 'monitor vital signs parameters colour apgar saturation limits', 'what-changed|When once wasn’t enough': 'relapse again repeat persistent sustain stick oximeter diaphanoscope transillumination', 'other-uses|Introducing something new': 'implement implementation introduce device ventilator equipment change practice', 'the-first-look|Which recording to show': 'choose select selection pick case cases video suitable', 'the-first-look|Cutting and blurring': 'edit editing editor trim cut software program ai artificial intelligence chatgpt copilot automatic automatically anonymise anonymous blur face unrecognisable annotate', points: 'action list minutes notes follow-up write down form actions', team: 'announce announcement introduce inform message email handover presentation explain staff colleagues', proposal: 'manager management convince', 'two-units|On your own ward': 'another hospital compare guidelines',
};
const flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
const SMALL = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'is', 'are', 'do', 'does', 'we', 'i', 'you', 'it', 'and', 'or', 'for', 'how', 'what', 'who', 'when', 'can', 'my', 'our', 'with', 'if', 'be', 'no', 'not', 'say', 'says', 'there', 'they', 'them', 'this', 'that', 'should', 'have', 'has', 'get', 'which', 'where', 'why',
  'whether', 'happens', 'happen', 'someone', 'somebody', 'something', 'anyone', 'want', 'wants', 'need', 'needs', "don't", "doesn't", "won't", "can't", 'dont', 'make', 'makes', 'take', 'takes', 'much', 'many', 'long', 'use', 'used', 'will', 'would', 'did', 'was', 'were', 'at', 'by', 'from', 'about', 'any', 'their', 'your', 'me', 'us']);
/** Without its ending, so that “recordings” finds “recorded”; short words stay whole. */
const stem = (w) => {
  if (w === 'owns' || w === 'news') return w; // (not “own”, or “new”)
  const s = w.replace(/(ings?|ed|es|s)$/, '');
  return s.length >= 5 ? s : w.length > 3 ? w.replace(/s$/, '') : w;
};
/** What a part says, piece by piece; the small print last: of two pieces that are as good the first is shown. */
const rowsOf = (x) => [...(x.tells || []).map((t) => `${t.at}: ${t.text.replace(/\{[\w-]+: ([^}]+)\}/g, '$1')}`), x.gist, x.text, x.what, ...(x.lines || []).map((l) => l.text || l), ...(x.steps || []).map((s) => [s.title, s.text].filter(Boolean).join(': ')), ...(x.rows || []).map((r) => r.join(' · ')), ...(x.clips || []).map((c) => c.what), x.note].filter(Boolean).flatMap((t) => bare(t).split(/\n\s*\n/));
const ready = (x) => ({ ...x, called: flat(x.name), under: flat(x.title), about: flat(x.about || ''), low: x.rows.map(flat) });
const EVERY = [
  ...Object.entries(PLACES).filter(([page]) => page !== SHORT).flatMap(([page, x]) => [ // (Neoflix in short says nothing that isn't on the page it leads to)
    { page, title: x.title, name: x.title, about: ABOUT[page], rows: [...bare(x.text).split(/\n\s*\n/), ...(x.moments || []).map((m) => m.text)] },
    ...(MORE[page] || []).filter((m) => !m.uses).map((m) => ({ page, title: x.title, part: m.name, name: m.name || '', about: PART_ABOUT[`${page}|${m.name}`], rows: rowsOf(m) })),
  ]),
  ...Object.entries(SHEETS).map(([sheet, x]) => ({ sheet, title: x.title, name: x.title, about: PART_ABOUT[sheet], rows: [x.use, ...x.parts.flatMap((p) => p.lines || p.fill.map((f) => f.join(': '))), x.note].filter(Boolean) })),
].map(ready);

/** At the beginning of a word; a very short one (“AI”, “usb”) has to be the whole word. */
const starts = (text, w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[^a-z0-9 -]/g, '.')}${w.length < 4 ? '(?![a-z0-9])' : ''}`).test(text);
const SAID = SCRIPT.filter((x) => x.who && x.who !== 'Voice-over').map((x) => ready({ film: x.t, title: x.who, name: '', rows: [x.text] }));
/** The same in what people say in the session film (travelling/reel/): [{ film: its second, title: who says it, says }], in the order of the film. Every word has to be there. */
export const inFilm = (asked, most = 3) => find(asked, most, SAID).sort((a, b) => a.film - b.film);
export function find(asked, most = 12, every = EVERY) {
  const typed = flat(asked).replace(/\b(gdpr|privacy)[- ]proof\b/g, '$1').split(/[^a-z0-9'-]+/).filter(Boolean);
  let words = typed.filter((w) => !SMALL.has(w) && w.length > 1);
  // “How long does it take?” is nothing but small words, and a question all the same.
  if (!words.length) words = typed.filter((w) => ['long', 'much', 'take', 'takes'].includes(w));
  // “Can I say no?” is so too.
  if (!words.length && /\bsay no\b/.test(flat(asked))) words = ['refuse'];
  if (!words.length) return [];
  const ways = words.map((w) => {
    const s = stem(w);
    // A word that stands in one or two places only (“GDPR”) is what somebody is after: there it counts for most.
    const rare = every.filter((x) => !isSource(x.page) && x.low.some((row) => starts(row, s))).length <= 3;
    return [rare, s, ...ALSO.filter((all) => all.some((a) => a === w || stem(a) === s)).flat().map(stem).filter((a) => a !== s)];
  });
  const look = (missing) => every.map((x) => {
    let points = 0;
    let without = 0;
    const seen = x.low.map(() => 0);
    for (const [rare, own, ...others] of ways) {
      const at = (text, much) => (starts(text, own) ? much : others.some((o) => starts(text, o)) ? much * 0.6 : 0);
      let best = Math.max(at(x.called, 10), at(x.about, 9), at(x.under, 4));
      x.low.forEach((row, i) => { const p = rare && starts(row, own) ? 7 : at(row, 3); seen[i] += p; best = Math.max(best, p); });
      if (!best && (without += 1) > missing) return null;
      points += best + Math.min(2, x.low.filter((row) => at(row, 1)).length * 0.4);
    }
    if (!x.part && !x.sheet) points += 0.5; // (of two as good, the answer itself before a part of a page)
    if (isSource(x.page)) points *= 0.6; // (first the page that answers it, and then what that rests on)
    const i = seen.indexOf(Math.max(...seen));
    return { x, points, row: x.rows[i] || '' };
  }).filter(Boolean).sort((a, b) => b.points - a.points).slice(0, most);
  // Every word has to be there, in one form or another; if that gives nothing, all but one, and so on, down to half of them.
  let hits = look(0);
  for (let missing = 1; every === EVERY && !hits.length && missing <= ways.length / 2; missing += 1) hits = look(missing);
  return hits.map(({ x, row }) => ({ ...(x.film != null ? { film: x.film } : x.sheet ? { sheet: x.sheet } : { page: x.page }), ...(x.part ? { part: x.part } : {}), title: x.title, says: marked(row, ways.flatMap(([, ...all]) => all)) }));
}
/** A piece of `row` round the first word that was found, some 140 characters, with what was found apart. */
function marked(row, all) {
  const any = new RegExp(`(?<![a-z0-9])(?:${all.map((w) => w.replace(/[^a-z0-9 -]/g, '.') + (w.length < 4 ? '(?![a-z0-9])' : '')).sort((a, b) => b.length - a.length).join('|')})[a-z]*`, 'gi');
  const first = Math.max(0, row.search(any));
  let from = first < 60 ? 0 : row.lastIndexOf(' ', first - 40) + 1;
  let to = row.length - from <= 150 ? row.length : row.lastIndexOf(' ', from + 140);
  if (to <= first) { from = 0; to = row.length; }
  const piece = `${from ? '… ' : ''}${row.slice(from, to)}${to < row.length ? ' …' : ''}`;
  const out = [];
  let done = 0;
  for (const m of piece.matchAll(any)) { if (m.index > done) out.push([piece.slice(done, m.index), false]); out.push([m[0], true]); done = m.index + m[0].length; }
  if (done < piece.length) out.push([piece.slice(done), false]);
  return out;
}

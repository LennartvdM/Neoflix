/**
 * contributions.js — reading site.contributions.js, and what a contribution
 * has to be before it is taken. The form uses `checkSent` to say what is
 * missing, the server to decide: one check, so they never disagree. The
 * build reads this too: no browser, no Vite, no Node built-ins.
 */
import { CONTRIBUTIONS } from '../site.contributions.js';
import { PARTS } from '../site.parts.js';
import { say, sayCount, sayDay } from './say.js';

/** The kinds that are switched on. */
export const openKinds = (all = CONTRIBUTIONS) => all.filter((k) => k.on);

export const kindById = (id, all = CONTRIBUTIONS) => all.find((k) => k.id === id);

/** Is this kind switched on? */
export const takes = (id) => !!kindById(id)?.on;

/** The switched-on kind that is a remark about the page someone reads (`onPages`), or undefined. */
export const remarkKind = (all = CONTRIBUTIONS) => all.find((k) => k.on && k.onPages);

/** The kinds that are or were on: something may still wait to be read. */
export const usedKinds = (all = CONTRIBUTIONS) => all.filter((k) => k.on || k.since);

/** The later of `day` and the days a kind was last switched: the privacy page says what happens to what is sent, so then it changed. */
export const lastSwitched = (day, all = CONTRIBUTIONS) => all.reduce((d, k) => (k.since > d ? k.since : d), day);

/** The kind whose page this kind stands on: its own, or that of what it answers. */
export const pageKindOf = (kind) => kind.answers || kind.id;

/** The switched-on kind that answers the ones of kind `id`, or undefined. */
export const answersTo = (id, all = CONTRIBUTIONS) => all.find((k) => k.on && k.answers === id);

/**
 * What is new for the people who asked to hear about what they sent: → one
 * entry for each who has news, { ...asked, item, onSite, answers }. `asked`
 * is the server's list ({ id, kind, email, told: [ids they heard about] }),
 * `live` what is on the site per kind ({ lessons: [item, …] }). `onSite` is
 * true until they heard that theirs is there; `answers` are the ones they
 * haven't heard of.
 */
export function newsFor(asked, live, all = CONTRIBUTIONS) {
  return asked.flatMap((a) => {
    const item = live[a.kind]?.find((x) => x?.id === a.id);
    if (!item) return [];
    const heard = new Set(a.told);
    const kind = answersTo(a.kind, all);
    const answers = kind ? (live[kind.id] || []).filter((x) => x?.to === a.id && !heard.has(x.id)) : [];
    const onSite = !heard.has(a.id);
    return onSite || answers.length ? [{ ...a, item, onSite, answers }] : [];
  });
}

/** Does this look like the id of a subject (`subjects` in site.contributions.js)? */
const isId = (v) => typeof v === 'string' && /^[A-Za-z0-9][\w-]{0,63}$/.test(v);

/** Can this be the slug of a page of the toolbox? '' is its first. */
const isSlug = (v) => typeof v === 'string' && v.length <= 200 && /^[\p{L}\p{N}._/-]*$/u.test(v);

/** Is this the address of a kind, or of another part, that is switched off? Then the site has no such page. */
export const isClosed = (path) => [...CONTRIBUTIONS, ...Object.values(PARTS)].some((p) => !p.on && p.at === path);

/** Today, as the days in this file are written, where this runs. */
export const today = () => new Date().toLocaleDateString('sv-SE'); // 2026-12-22

/** '2027-01-14' → 'Thursday 14 January 2027', or null when it isn't a day. */
export function dayInWords(day) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T12:00:00Z`) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== day) return null; // no 31 February
  return sayDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
}

/** What stands under the title, a text per answer; `line` leaves only those of that line (`byline` in site.contributions.js). */
export const bylineOf = (kind, item, line) => kind.fields.filter((f) => (line ? f.byline === line : f.byline) && item[f.at]).map((f) => (f.type === 'day' && dayInWords(item[f.at])) || item[f.at]);

/** The ones a page shows: for a kind that is over after a day (`until`) those still to come, the nearest first. */
export const onPage = (kind, items, now = today()) => (kind.until ? items.filter((x) => x?.[kind.until] >= now).sort((a, b) => a[kind.until].localeCompare(b[kind.until])) : items);

/** What isn't right about a day someone filled in, or undefined. A day of leeway: it can still be yesterday where they are. */
function dayFault(day, now) {
  const t = new Date(`${now}T12:00:00Z`).getTime();
  const at = (n) => new Date(t + n * 86400000).toISOString().slice(0, 10);
  if (!dayInWords(day)) return say('This isn’t a day yet.');
  if (day < at(-1)) return say('This day has passed.');
  return day > at(366) ? say('This is more than a year away.') : undefined;
}

const MAX_LINKS = 2; // across all answers: more than that is nearly always advertising
const MAX_EMAIL = 200;

// Control characters, and the invisible ones that hide or turn text around.
// eslint-disable-next-line no-control-regex
const UNSEEN = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\uFEFF\uFFF9-\uFFFB]/g;

/** Plain text as typed, without what can't be seen. One line, or paragraphs with one blank line between them. */
export function tidy(value, long) {
  if (typeof value !== 'string') return '';
  const text = value.replace(/\r\n?/g, '\n').replace(UNSEEN, '').normalize('NFC');
  if (!long) return text.replace(/\s+/g, ' ').trim();
  return text.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** '1 character too long' */
export const tooLong = (n) => sayCount(n, '{n} character too long', '{n} characters too long');

const looksLikeEmail = (t) => t.length <= MAX_EMAIL && /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:.]{2,}$/.test(t);

/**
 * What someone filled in → { item, email, faults }. `item` holds the kind's
 * own fields and nothing else; `faults` a sentence per field that isn't
 * right yet ('email' and 'agree' beside the kind's own), and is empty when
 * it can be sent. An answer also has `to`, the id of what it answers. For a
 * kind with subjects, `item.about` is the id of the one that was chosen, if any.
 * `tell` is there, true, when they want to hear what becomes of it. For a kind
 * that needs an address (`reach`) they always do, unless it is passed on; for
 * a remark (`onPages`) never: it has `page` instead, the slug it is about.
 */
export function checkSent(kind, { item: given, email: from, agreed, to, page, tell: wants } = {}, now = today()) {
  const tell = kind.reach ? !kind.passedOn : wants === true && !kind.onPages;
  const item = {};
  const faults = {};
  for (const f of kind.fields) {
    const text = tidy(given?.[f.at], f.type === 'long');
    if (text) item[f.at] = text;
    if (!text && f.needed) faults[f.at] = say('This can’t be empty.');
    else if (text && f.type === 'day' && dayFault(text, now)) faults[f.at] = dayFault(text, now);
    else if (text.length > f.max) faults[f.at] = say('This is {much}.', { much: tooLong(text.length - f.max) });
  }
  if (kind.subjects && isId(given?.about)) item.about = given.about;
  const links = kind.fields.filter((f) => /https?:\/\/|www\./i.test(item[f.at] || ''));
  if (links.reduce((n, f) => n + item[f.at].match(/https?:\/\/|www\./gi).length, 0) > MAX_LINKS) faults[links.at(-1).at] ??= say('Use at most {n} web addresses in all.', { n: MAX_LINKS });
  const email = tidy(from);
  if (email && !looksLikeEmail(email)) faults.email = say('This isn’t an e-mail address yet.');
  if (!email && (tell || kind.reach)) faults.email = say('We need your address to write to you.');
  if (agreed !== true) faults.agree = say('Please confirm this first.');
  const more = tell ? { tell } : {};
  if (kind.onPages) {
    if (!isSlug(page)) faults.page = say('It isn’t clear which page this is about.');
    return { item, email, faults, page };
  }
  if (!kind.answers) return { item, email, faults, ...more };
  if (!isId(to)) faults.to = say('It isn’t clear what this answers.');
  return { item, email, faults, to, ...more };
}

const MONTH = '(?:jan|feb|mar|maart|apr|may|jun|jul|aug|sep|oct|nov|dec|mrt|mei|okt)[a-z]*';
const WORRIES = [
  { what: 'an exact date', re: new RegExp(`\\b\\d{1,2}[-/. ]\\d{1,2}[-/. ](?:19|20)?\\d{2}\\b|\\b(?:19|20)\\d{2}-\\d{2}-\\d{2}\\b|\\b\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONTH}\\b|\\b${MONTH} \\d{1,2}(?:st|nd|rd|th)?\\b(?!\\d)`, 'i') },
  { what: 'a long number', re: /\b\d(?:[ .-]?\d){6,}\b/ },
  { what: 'an e-mail address', re: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i },
];

/**
 * What in the text could point to a person: ['an exact date', …]. A hint for
 * whoever is reading, never a reason to refuse: it doesn't know what the
 * number stands for, and misses a name.
 */
export function worries(kind, item) {
  const text = kind.fields.filter((f) => f.type !== 'day').map((f) => (item?.[f.at] || '').replace(/https?:\/\/\S+/g, '')).join('\n');
  return WORRIES.filter((w) => w.re.test(text)).map((w) => w.what);
}

/** 'a, b and c' */
export const inWords = (list, and = 'and') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${and} ${list.at(-1)}`);

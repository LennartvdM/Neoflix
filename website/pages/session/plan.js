/**
 * plan.js — what is filled in on /session, and what follows from it. No
 * React and no browser in here: test/session.test.mjs runs it as it is.
 *
 * A plan is kept in the open tab and, when someone asks for it, in a file on
 * their own computer. `readPlan` takes such a file back, and takes nothing
 * from it but what a plan has.
 */
export const VIDEO_MAX = 15 * 60; // seconds of video in one session (Tasks of the chair)

const LINE = 200;
const LONG = 3000;
const ROWS = 40;
const STAFF = ['both', 'nursing', 'medical'];

let count = 0;
/** A new row's id: only has to differ from the others in the same plan. */
const newId = (rows) => {
  let id;
  do id = `r${(count += 1)}`;
  while (rows?.some((r) => r.id === id));
  return id;
};

const FRAGMENT = { from: '', to: '', look: '', ask: '' };
const POINT = { text: '', kind: '', staff: 'both', who: '', when: '' };

export const blankPlan = () => ({
  what: '',
  date: '',
  start: '',
  place: '',
  chair: '',
  goal: '',
  agreed: {},
  notes: {},
  printNotes: false,
  fragments: [{ id: newId(), ...FRAGMENT }],
  again: [],
  found: [],
});

export const addFragment = (plan) => ({ ...plan, fragments: [...plan.fragments, { id: newId(plan.fragments), ...FRAGMENT }] });
export const addPoint = (plan) => ({ ...plan, found: [...plan.found, { id: newId(plan.found), ...POINT }] });

/** '1:20' → 80; '1:02:20' → 3740; anything else → null. */
export function seconds(text) {
  const m = /^\s*(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)\s*$/.exec(text || '');
  if (!m || (m[1] && Number(m[2]) > 59)) return null;
  return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/** What is wrong with a fragment's times, as a sentence; or null. */
export function timesFault({ from, to }) {
  if (!from.trim() && !to.trim()) return null;
  const [a, b] = [seconds(from), seconds(to)];
  if ((from.trim() && a === null) || (to.trim() && b === null)) return 'Write minutes and seconds, such as 1:20.';
  if (a !== null && b !== null && b <= a) return 'It ends before it starts.';
  return null;
}

/** How much video there is to watch, in seconds. Fragments without both times don't count. */
export const videoLength = (fragments) =>
  fragments.reduce((sum, f) => (timesFault(f) || seconds(f.from) === null || seconds(f.to) === null ? sum : sum + seconds(f.to) - seconds(f.from)), 0);

/** 80 → '1:20' */
export const asMinutes = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The programme with the time each part starts, '' while the start isn't known. */
export function withTimes(programme, start) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(start || '');
  let at = m ? Number(m[1]) * 60 + Number(m[2]) : null;
  return programme.map((part) => {
    const time = at === null ? '' : `${String(Math.floor(at / 60) % 24).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
    if (at !== null) at += Number(part.minutes) || 0;
    return { ...part, time };
  });
}

/** The consents that aren't there yet. While there are any, the recording can't be shown. */
export const missingConsent = (plan, consents) => consents.filter((c) => plan.agreed[c.id] !== true);

const DAY = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
/** '2027-01-14' → 'Thursday 14 January 2027' */
export function sayDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return '';
  const day = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(day.getTime()) ? '' : new Intl.DateTimeFormat('en-GB', DAY).format(day).replace(',', '');
}

/** The invitation, with what isn't known yet left as a blank to fill in. */
export function invitationText(template, plan) {
  const known = { date: sayDate(plan.date), time: plan.start, what: plan.what.trim(), place: plan.place.trim() };
  return template.replace(/\{(\w+)\}/g, (whole, key) => (key in known ? known[key] || '…' : whole));
}

/** What to tell the team afterwards, or '' when nothing came up. No names of who takes it further: that is for the group itself. */
export function newsText(plan, kinds) {
  const points = plan.found.filter((p) => p.text.trim());
  if (!points.length) return '';
  const lines = [...kinds, { id: '', title: 'Also' }].flatMap((k) => {
    const here = points.filter((p) => (kinds.some((x) => x.id === p.kind) ? p.kind : '') === k.id);
    return here.length ? ['', k.title, ...here.map((p) => `- ${p.text.trim()}`)] : [];
  });
  const about = [plan.what.trim(), sayDate(plan.date)].filter(Boolean).join(', ');
  return [`What we learned from watching together${about ? ` (${about})` : ''}`, ...lines].join('\n');
}

/** The next session: the same place and time of day, and everything that is still open. */
export function nextPlan(plan) {
  const open = [...plan.again.filter((p) => !p.closed), ...plan.found.filter((p) => p.text.trim())];
  return { ...blankPlan(), start: plan.start, place: plan.place, again: open.map((p, i) => ({ ...point(p), id: `a${i + 1}`, closed: false })) };
}

/** 'video-review-2027-01-14.json' */
export const fileName = (plan) => `video-review${/^\d{4}-\d{2}-\d{2}$/.test(plan.date) ? `-${plan.date}` : ''}.json`;

const FILE_KIND = 'video-review-session';
export const writePlan = (plan) => `${JSON.stringify({ kind: FILE_KIND, version: 1, plan }, null, 2)}\n`;

const str = (v, max = LINE) => (typeof v === 'string' ? v.slice(0, max) : '');
const rows = (v, make) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object').slice(0, ROWS).map((r, i) => ({ id: `f${i + 1}`, ...make(r) }));
const picked = (v, make) => Object.fromEntries(Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {}).filter(([k]) => /^[a-z][\w-]{0,40}$/i.test(k)).slice(0, ROWS).map(([k, x]) => [k, make(x)]));
const point = (r) => ({ text: str(r.text, LONG), kind: str(r.kind, 40), staff: STAFF.includes(r.staff) ? r.staff : 'both', who: str(r.who), when: str(r.when) });

/** A saved file's text → its plan, or null when it isn't one. */
export function readPlan(text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    return null;
  }
  const p = file?.plan;
  if (file?.kind !== FILE_KIND || !p || typeof p !== 'object') return null;
  const fragments = rows(p.fragments, (r) => ({ from: str(r.from, 12), to: str(r.to, 12), look: str(r.look, LONG), ask: str(r.ask, LONG) }));
  return {
    ...blankPlan(),
    what: str(p.what),
    date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : '',
    start: /^\d{2}:\d{2}$/.test(p.start) ? p.start : '',
    place: str(p.place),
    chair: str(p.chair),
    goal: str(p.goal, LONG),
    agreed: picked(p.agreed, (v) => v === true),
    notes: picked(p.notes, (v) => str(v, LONG)),
    printNotes: p.printNotes === true,
    ...(fragments.length && { fragments }),
    again: rows(p.again, (r) => ({ ...point(r), closed: r.closed === true })),
    found: rows(p.found, point),
  };
}

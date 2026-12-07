/**
 * diary.js — Site health's diary: what the watch found wrong with the live
 * site, when, and whether (and when) it was put right.
 *
 * One pure function, `note(diary, findings, day)`, shared by the server
 * (server/diary.js keeps the diary in Netlify Blobs, so every editor reads
 * the same one) and by a Studio with no server (state/diary.js keeps it in
 * the browser). The Studio calls it after the watch has looked at the live
 * version with nothing unsaved; what the watch says about a draft is not
 * the site, and a diary that recorded typing would say nothing.
 *
 * A diary is { v, first, checked, problems: { id: Problem } }:
 *   first     the day it was started
 *   checked   the last day the watch looked
 *   Problem   { id, title, level, n, since, fixed, events: [Event] }
 *             since: the day it was spotted (or came back); fixed: the
 *             day it was gone, or null while it is open
 *   Event     { day, what, level, n, title, from? }
 *             what: 'spotted' | 'worse' | 'better' | 'fixed' | 'back';
 *             worse and better carry `from: { level, n }`
 *
 * A finding is the watch's (lib/watch.js): its `id` names one problem for
 * as long as it lasts (a check's group, or a check and its page), `n` is
 * how many places it is in. Days are the server's (Amsterdam) days, so all
 * editors' entries line up. Within one day, better and worse fold into one
 * event: what the day ended with is what the diary says.
 *
 * Bounded, because it is kept for good: titles and ids are cut short, a
 * problem keeps its first event and its latest ones, and a problem fixed
 * more than KEEP_DAYS ago is forgotten.
 */
export const DIARY_VERSION = 1;
export const LEVELS = ['later', 'soon', 'now']; // least to most urgent
export const KEEP_DAYS = 400;
const MAX_PROBLEMS = 400;
const MAX_EVENTS = 40;
const MAX_FINDINGS = 400;
const MAX_TEXT = 160;
// Not about the site: a draft can't be seen on the live version anyway.
const NOT_KEPT = new Set(['old-drafts']);

export const emptyDiary = () => ({ v: DIARY_VERSION, first: null, checked: null, problems: {} });
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const cut = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
const rank = (level) => LEVELS.indexOf(level);

/** The watch's findings as the diary keeps them; anything malformed is left out. */
export function forDiary(findings) {
  const out = new Map();
  for (const f of Array.isArray(findings) ? findings.slice(0, MAX_FINDINGS) : []) {
    if (!f || typeof f !== 'object') continue;
    const id = cut(f.id);
    if (!id || NOT_KEPT.has(id) || rank(f.level) < 0) continue;
    const n = Number.isInteger(f.n) ? f.n : Array.isArray(f.items) ? f.items.length : 1;
    out.set(id, { id, title: cut(f.title) || id, level: f.level, n: Math.max(1, Math.min(100000, n || 1)) });
  }
  return [...out.values()];
}

/** Better, worse or the same, by urgency first and then by how many places. */
function compare(a, b) {
  const r = rank(b.level) - rank(a.level);
  if (r) return r > 0 ? 'worse' : 'better';
  if (b.n !== a.n) return b.n > a.n ? 'worse' : 'better';
  return null;
}

function trim(events) {
  return events.length > MAX_EVENTS ? [events[0], ...events.slice(-(MAX_EVENTS - 1))] : events;
}

/**
 * The diary after the watch looked on `day` and found `findings`.
 * → { diary, changed }: `changed` is false when nothing worth keeping moved
 * (the same problems, the same day), so a caller can skip the write.
 */
export function note(prev, findings, day) {
  if (!isDay(day)) throw new Error(`diary: not a day: ${day}`);
  const base = prev && typeof prev === 'object' && prev.problems && typeof prev.problems === 'object' ? prev : emptyDiary();
  const problems = {};
  let changed = base.checked !== day || base.first == null;
  const seen = new Set();

  for (const f of forDiary(findings)) {
    seen.add(f.id);
    const p = base.problems[f.id];
    const now = { level: f.level, n: f.n, title: f.title };
    if (!p) {
      problems[f.id] = { id: f.id, ...now, since: day, fixed: null, events: [{ day, what: 'spotted', ...now }] };
      changed = true;
    } else if (p.fixed) {
      problems[f.id] = { ...p, ...now, since: day, fixed: null, events: trim([...p.events, { day, what: 'back', ...now }]) };
      changed = true;
    } else {
      const events = [...p.events];
      const last = events[events.length - 1];
      if (last && last.day === day && (last.what === 'spotted' || last.what === 'back')) {
        // Spotted today and changed today: today it was spotted like this.
        events[events.length - 1] = { ...last, ...now };
      } else if (last && last.day === day && (last.what === 'worse' || last.what === 'better')) {
        const what = compare(last.from, now);
        if (what) events[events.length - 1] = { day, what, ...now, from: last.from };
        else events.pop(); // back where the day began
      } else {
        const what = compare(p, now);
        if (what) events.push({ day, what, ...now, from: { level: p.level, n: p.n } });
      }
      const next = { ...p, ...now, events: trim(events) };
      if (JSON.stringify(next) !== JSON.stringify(p)) changed = true;
      problems[f.id] = next;
    }
  }

  const oldest = shiftDay(day, -KEEP_DAYS);
  for (const [id, p] of Object.entries(base.problems)) {
    if (seen.has(id) || !p || typeof p !== 'object') continue;
    if (p.fixed) {
      if (p.fixed >= oldest) problems[id] = p;
      else changed = true;
      continue;
    }
    problems[id] = { ...p, fixed: day, events: trim([...(p.events || []), { day, what: 'fixed', level: p.level, n: p.n, title: p.title }]) };
    changed = true;
  }

  // Too many to keep: forget the longest-fixed first.
  const ids = Object.keys(problems);
  if (ids.length > MAX_PROBLEMS) {
    const fixed = ids.filter((id) => problems[id].fixed).sort((a, b) => problems[a].fixed.localeCompare(problems[b].fixed));
    for (const id of fixed.slice(0, ids.length - MAX_PROBLEMS)) delete problems[id];
  }

  return { diary: { v: DIARY_VERSION, first: base.first || day, checked: day, problems }, changed };
}

/** YYYY-MM-DD plus or minus whole days. */
export function shiftDay(day, by) {
  const t = Date.parse(`${day}T12:00:00Z`) + by * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Whole days from one day to another. */
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

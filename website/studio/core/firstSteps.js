/**
 * firstSteps.js — how far a new site is, read from the site itself. The
 * steps are data in website/site.start.js; test/first-steps.test.mjs.
 */
import { alsoSaid } from './exampleWords.js';
import { getField } from './jsfields.js';

/** The files the steps look at. */
export const filesOf = (steps) => [...new Set(steps.flatMap((s) => (s.words || []).map((w) => w.file)))];

const tidy = (v) => String(v).replace(/\s+/g, ' ').trim();

/** Does this place no longer say what it said on the first day? Emptied isn't filled in; taken away is a choice. */
function changed({ file, at, is }, texts) {
  const text = texts[file];
  if (text == null) return true;
  // In another language it is still what it said on the first day.
  const first = [is, ...alsoSaid(is)].map(tidy);
  if (!at) return tidy(text) !== '' && !first.some((t) => tidy(text).includes(t));
  let value;
  try {
    value = getField(text, at);
  } catch {
    return false; // half a sentence of code: ask again later
  }
  return value === undefined || (tidy(value) !== '' && !first.includes(tidy(value)));
}

const written = (step, texts) => !!step.words?.length && step.words.every((w) => changed(w, texts));

/**
 * The steps with `done`, and `now` at the first one that isn't. Putting it
 * live is done when everything she wrote so far is there; a step that may be
 * filled in while the site is made (`given`) doesn't make it so by itself.
 * `texts` and `live`: path → text, as she has it and as the site has it.
 */
export function progress(steps, texts, live) {
  const mine = steps.filter((s) => written(s, texts));
  const up = mine.some((s) => !s.given) && mine.every((s) => written(s, live));
  const list = steps.map((step) => ({ ...step, done: step.live ? up : written(step, texts) }));
  const at = list.findIndex((s) => !s.done);
  return list.map((s, i) => ({ ...s, now: i === at }));
}

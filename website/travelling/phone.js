import { STORY } from './places.js';

/**
 * phone.js — the story as a phone tells it. (The owner, 2026-12-29: "Mobile site still feels quite hectic … It's not just about shortening the text, it needs
 * more space and beats, spacing it out"; and 2026-12-30, with the lines for all sixteen places: "On a phone: the same lines, dark first, then blue. No separate text.")
 *
 * A big window says a place's two lines at once, beside the picture. On a phone each is a beat of its own, alone, with room round it; a swipe brings the next
 * one, in the same scene; after the last the story walks on. Nobody arrives at words either: first there is the place, then what is said there (`BREATH`).
 * Node-safe (first.js).
 */
export const PHONE = Object.fromEntries(STORY.map(({ id, h, turn }) => [id, [h, turn]]));
/** The second one is the blue line. */
export const replies = (id, n) => n === PHONE[id].length - 1;
/** So many seconds after one has come somewhere the first beat is said. */
export const BREATH = 0.9;
/** What the film does at a beat, where it can: at `wider` each beat has its room, and that one opens. */
export const OPENS_AT = { wider: [null, 0] };

/**
 * A page's paragraph as a phone sets it: the same words, a thought or two at a time, with room between them. Sentence by sentence into pieces of about
 * `most` words; a last bit that would stand there alone stays with the one before it. Never for what is quoted word for word (Page.jsx, `passage`).
 */
export function paced(text, most = 26) {
  const count = (bit) => bit.replace(/\]\([^)]*\)/g, ']').split(/\s+/).length;
  const whole = (bit) => bit.split('[').length === bit.split(']').length && bit.split('(').length === bit.split(')').length;
  const says = [];
  text.split(/(?<=[.?!][”’)]?)\s+(?=[A-Z“‘[])/).forEach((bit) => (says.length && !whole(says.at(-1)) ? says.push(`${says.pop()} ${bit}`) : says.push(bit)));
  const out = [];
  says.forEach((bit, n) => {
    const was = out.at(-1);
    const alone = n === says.length - 1 && count(bit) < 6;
    if (was && (alone || count(was) + count(bit) <= most)) out[out.length - 1] = `${was} ${bit}`;
    else out.push(bit);
  });
  return out;
}

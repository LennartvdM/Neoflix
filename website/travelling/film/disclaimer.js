/**
 * disclaimer.js: what the lawyer reads out (the owner, SIXTEEN-SLIDES.md, slide 3; word for word, but for "your", put right by the owner on 2026-12-31: "you refers to the proverbial you and no specific person fictional or otherwise", and then what they put in films; and for "so", the same evening, after the owner's draft; and nothing about dying or about hair, "things that make people self-conscious"; a joke here is never on who reads it). The only text on the site that may be absurd.
 *
 * "Hover over '(not affiliated)', or tap it on a phone. A lawyer walks into the picture […] Everyone else freezes. His small print appears next to him as one grey block […]
 * The last line breaks off there, and two of the crew walk him out. […] Move away sooner, and he packs up and leaves. It should also open with the keyboard."
 * He himself: film/lawyer.js. The page has the letters (Words.jsx), and both go by the seconds here. Node-safe.
 */
import { STAGE } from '../world.js';

export const HOOK = '(not affiliated)';
/** `by`: how it was opened, 'hover', 'tap' or 'keys'. (With the keyboard nobody hovered; what the owner wrote for a finger is as true of a key.) */
export const printFor = (by) => [
  'Neoflix is not affiliated with, sponsored by or endorsed by GoPro, Inc. GoPro is a trademark of GoPro, Inc.',
  'For the purposes of this sentence, “forehead” means the area directly above the eyebrows, up to a reasonable point.',
  '“Your” refers to the proverbial you and to no specific person, real or fictional. Any resemblance between the proverbial you and the actual you is unintended and purely coincidental.',
  '“So” is intended as an interjection and not as a conjunction or adverb. No causality may be inferred from it.',
  'Neoflix accepts no liability for any damage or personal injury arising from the correct or incorrect application of a GoPro camera, or any camera, digital or analog, to the forehead.',
  'The persons shown are not to scale. Their heads are.',
  'Thought bubbles remain the property of whoever is thinking them.',
  'The floor is decorative.',
  `The undersigned did not come here voluntarily. He was ${by === 'hover' ? 'hovered over' : 'tapped'}.`,
  `This disclaimer remains in force until you ${by === 'hover' ? 'move your cursor' : 'tap somewhere else'}.`,
  'With regard to the name Neofl',
];
/** Which is which, in the owner's order; the one about injury they added on 2026-12-31. (The floor has been earlier for a while: "it should be later mentioned", for it is so contrived.) */
export const AT = { mark: 0, forehead: 1, your: 2, so: 3, injury: 4, persons: 5, bubbles: 6, floor: 7, why: 8, force: 9, name: 10 };
/**
 * It is typed, and goes on without a stop, a word at a time (the owner, 2026-12-31: "continuously typed animation but also paced per word burst"). And it is fast: "the text can flow faster, with fewer
 * interruptions, because part of the gag is the speed" (the owner, the same night). So hardly a breath between two paragraphs, and he goes faster and faster (`hurries`: how much slower than this he is at the first word, and at the last).
 * Nobody has to keep up: what was said stays in the pile, and all of it stays there when he has gone, for as long as somebody points at it. In seconds.
 */
const PACE = { letter: 0.014, word: 0.034, comma: 0.05, stop: 0.12, rests: 0.2, hurries: [1.25, 0.8] };
const [READ, ENDS] = (() => {
  let t = 0;
  const said = printFor('hover').join('').length;
  let done = 0;
  const all = printFor('hover').map((text, n) => {
    const from = t;
    let at = 0;
    const words = text.split(' ').map((word) => {
      const slow = PACE.hurries[0] + (PACE.hurries[1] - PACE.hurries[0]) * (done / said);
      done += word.length;
      const one = { n, at: t, from: at, letters: word.length, takes: PACE.letter * word.length * slow, stops: /[.!?]\W*$/.test(word) ? 2 : /,\W*$/.test(word) ? 1 : 0 };
      at += word.length + 1;
      t += one.takes + (PACE.word + (/[.!?]\W*$/.test(word) ? PACE.stop : /,\W*$/.test(word) ? PACE.comma : 0)) * slow;
      return one;
    });
    t += PACE.rests;
    return { from, words };
  });
  const last = all.at(-1).words.at(-1);
  return [all, last.at + last.takes];
})();
/** When he begins with each paragraph, in seconds from when he begins to read; and when it breaks off, in the middle of a word. */
export const STARTS = READ.map((one) => one.from);
export const BREAKS = ENDS + 0.12;
/** All of its words: { n: of which paragraph, from: at which letter of it, at, takes, letters, stops: 1 after a comma, 2 after a full stop }. He nods along with them (lawyer.js). */
export const WORDS = READ.flatMap((one) => one.words);
/** How many letters of paragraph `n` are there at second `t`. (How he was called changes a few of its words; he takes as long over it.) */
export const lettersAt = (n, t, by = 'hover') => {
  const text = printFor(by)[n];
  const words = by === 'hover' ? READ[n].words : text.split(' ').reduce((all, word) => [...all, { from: all.length ? all.at(-1).from + all.at(-1).letters + 1 : 0, letters: word.length, ...(({ at, takes }) => ({ at, takes }))(READ[n].words[Math.min(all.length, READ[n].words.length - 1)]) }], []);
  const now = words.findLast((one) => t >= one.at);
  return now ? Math.min(text.length, now.from + Math.ceil(now.letters * Math.min(1, (t - now.at) / now.takes))) : 0;
};
/**
 * Where he is in the picture: right before the lens, and at its right edge, half out of it ("he should be in your face, but if he goes further into the right side then the screen has more space for the
 * text", the owner, 2026-12-31). The middle of his head, in parts of the picture (x, y), and how much of its height goes into one of the room's units there (his head is
 * about as high as one). `beside`: his disclaimer stands beside him; otherwise there is no room for that, and it is above him. `foot`: where the
 * picture ends for him, if that is not at its bottom.
 */
export const spotIn = (w, h) => {
  // The words are under the picture there, and have to stay ("people forgot why there's a lawyer in their face"): he stands behind them, and what he says is under them.
  if (STAGE.phone) return { x: 0.67, y: 0.35, high: 0.345, foot: 0.61 };
  if (STAGE.upright) return { x: 0.68, y: 0.37, high: 0.31, foot: 0.62 };
  return w > 1.2 * h ? { x: 1 - (0.16 * h) / w, y: 0.5, high: 0.49, beside: true } : { x: 1 - (0.16 * h) / w, y: 0.68, high: 0.37, beside: false };
};
/** From the middle of his head to over its top, in those units. */
export const HEAD_HIGH = 0.54;

/**
 * smallprint.js: what the lawyer reads out (the owner, SIXTEEN-SLIDES.md, slide 3; word for word). The only text on the site that may be absurd.
 *
 * "Hover over '(not affiliated)', or tap it on a phone. A lawyer walks into the picture […] Everyone else freezes. His small print appears next to him as one grey block […]
 * The last line breaks off there, and two of the crew walk him out. […] Move away sooner, and he packs up and leaves. It should also open with the keyboard."
 * He himself: film/lawyer.js. The page has the letters (Words.jsx), and both go by the seconds here. Node-safe.
 */
export const HOOK = '(not affiliated)';
/** `by`: how it was opened, 'hover', 'tap' or 'keys'. (With the keyboard nobody hovered; what the owner wrote for a finger is as true of a key.) */
export const printFor = (by) => [
  'Neoflix is not affiliated with, sponsored by or endorsed by GoPro, Inc. GoPro is a trademark of GoPro, Inc.',
  'For the purposes of this sentence, “forehead” means the area between the eyebrows and the hairline or, where no hairline is present, the area between the eyebrows and a reasonable point.',
  '“Your” refers to you.',
  '“So” has no legal meaning and may be disregarded.',
  'The persons shown are not to scale. Their heads are.',
  'Thought bubbles remain the property of whoever is thinking them.',
  'The floor is decorative.',
  `The undersigned did not come here voluntarily. He was ${by === 'hover' ? 'hovered over' : 'tapped'}.`,
  `This disclaimer remains in force until you ${by === 'hover' ? 'move your cursor' : 'tap somewhere else'}.`,
  'With regard to the name Neofl',
];
/** When each paragraph is there, in seconds from when he begins to read: at the pace at which one reads it. The last one comes letter by letter. */
const PACE = { word: 0.19, rests: 0.4 };
export const [STARTS, BREAKS] = (() => {
  let t = 0;
  const all = printFor('hover');
  const starts = all.map((text) => {
    const at = t;
    t += PACE.rests + PACE.word * text.split(' ').length;
    return at;
  });
  return [starts, starts.at(-1) + 1.5]; // (and there it breaks off)
})();
/** How many letters of the last paragraph are there at second `t`. */
export const lettersAt = (t) => Math.round(Math.max(0, Math.min(1, (t - STARTS.at(-1)) / (BREAKS - STARTS.at(-1)))) * printFor('hover').at(-1).length);

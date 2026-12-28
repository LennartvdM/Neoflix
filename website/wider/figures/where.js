/**
 * where.js — which figure stands where. Plain data, node-safe (scripts/figures-check.mjs reads it too).
 *
 * By page, and there by the name of a part in wider/content/more.js (a part without a name: its figure or who says it); `top` is above all the parts.
 *   figure  its name in all.jsx
 *   how     'before' or 'after' the part, or 'instead': then the part's own words are folded under it (`words`: what that fold is called), and its
 *           note and its source stay. `whole`: the figure says every word of the part itself, so nothing is folded.
 *   foot    false: the figure says itself where it is from
 *   high    about how high it is in the owner's window: the place that is kept until it is here
 *   holds   the words of the page a figure is drawn after, exactly. If one of them changes on the page, the build says that the figure has to be looked at.
 */
const talk = (high) => ({ figure: 'talk', how: 'instead', whole: true, foot: false, high });

export const WHERE = {
  'the-room': {
    'When somebody is worried': talk(560),
    'Who comes, and how often': {
      figure: 'who-comes', how: 'instead', words: 'The same in a table', high: 520,
      holds: ['Fourteen medical staff and one nurse, on average', 'Three times a month', 'Seven medical staff, eight nurses, and a student or researcher, on average. The people in the recording are invited as well.', 'Every other week, for half an hour', 'Staff from more than one discipline', 'Part of the weekly routine', 'The whole unit, led by the fellows. Staff can also watch recordings on their own.', 'Six times a year', 'Mostly junior doctors (37 sessions), nurses separately (9), mixed groups (8), and one-to-one coaching (10)', '64 sessions in about four and a half years, up to January 2024', 'Eleven people from Leiden and five from Vienna on average, online', 'Five sessions in fifteen months, each 30 to 60 minutes'],
    },
    'What people said afterwards': { figure: 'afterwards', how: 'instead', whole: true, high: 260, holds: ['There were 297 attendances'] },
    '101 of 125': { figure: 'of-them', how: 'instead', whole: true, high: 150 },
  },
  'the-first-look': { 'Ruben looks back': talk(520) },
  'a-session': { 'About what was agreed': talk(330), 'About a bend in the catheter': talk(400), 'About what could be better': talk(230) },
  'what-is-recorded': { '80 of 125': { figure: 'of-them', how: 'instead', whole: true, high: 150 } },
};

export const keyOf = (part) => part.name || part.figure || part.who;
export function figureAt(slug, part) {
  return WHERE[slug]?.[part === 'top' ? 'top' : keyOf(part)];
}

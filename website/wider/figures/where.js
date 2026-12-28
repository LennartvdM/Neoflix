/**
 * where.js — which figure stands where. Plain data, node-safe (scripts/figures-check.mjs reads it too).
 *
 * By page, and there by the name of a part in wider/content/more.js (a part without a name: its figure or who says it); `top` is above all the parts.
 *   figure  its name in all.jsx
 *   how     'before' or 'after' the part; 'beside' it, in what is left free there (it costs no height, and where nothing is free it isn't there); or 'instead': then the part's own words are folded under it (`words`: what that fold is called), and its
 *           note and its source stay. `whole`: the figure says every word of the part itself, so nothing is folded.
 *   foot    false: the figure says itself where it is from
 *   high    about how high it is in the owner's window: the place that is kept until it is here
 *   holds   the words of the page a figure is drawn after, exactly. If one of them changes on the page, the build says that the figure has to be looked at.
 */
const talk = (high) => ({ figure: 'talk', how: 'instead', whole: true, foot: false, high });
const beside = (figure) => ({ figure, how: 'beside', high: 200 });

export const WHERE = {
  'the-room': {
    'When somebody is worried': talk(560),
    'Who comes, and how often': {
      figure: 'who-comes', how: 'instead', words: 'The same in a table', high: 520,
      holds: ['Fourteen medical staff and one nurse, on average', 'Three times a month', 'Seven medical staff, eight nurses, and a student or researcher, on average. The people in the recording are invited as well.', 'Every other week, for half an hour', 'Staff from more than one discipline', 'Part of the weekly routine', 'The whole unit, led by the fellows. Staff can also watch recordings on their own.', 'Six times a year', 'Mostly junior doctors (37 sessions), nurses separately (9), mixed groups (8), and one-to-one coaching (10)', '64 sessions in about four and a half years, up to January 2024', 'Eleven people from Leiden and five from Vienna on average, online', 'Five sessions in fifteen months, each 30 to 60 minutes'],
    },
    'What had to be adjusted': beside('chair'),
    'What staff in Melbourne said': beside('behind'),
    'What people said afterwards': { figure: 'afterwards', how: 'instead', whole: true, high: 260, holds: ['There were 297 attendances'] },
    '101 of 125': { figure: 'of-them', how: 'instead', whole: true, high: 150 },
  },
  'does-it-work': {
    'What the studies found': {
      figure: 'studies', how: 'instead', words: 'The nine studies in full, with what to bear in mind', high: 720,
      holds: ['Following the guideline, from 63 to 77 percent, and correct documentation, from 39 to 65', 'The recording equipment had changed in between', 'from 196 to 144 seconds, and following the guideline, from 77 to 89 percent', 'Skills training was introduced at the same time', 'The score for the guideline is from one of the two hospitals', 'There was no clear difference in how soon the heart rate came up, or in how many babies went to intensive care', 'Circulation returned in 41 percent of the patients, compared with 26 before', 'were introduced together with the review. Survival went from 3 to 7 percent, a difference small enough to be chance', 'Doing the time-out before a procedure, from 70 to 95 percent', 'One specific habit', 'the recordings were audited from a distance', 'though only one of them clearly', 'Following the guideline hardly changed, and for intubation the score went down', 'Three months of feedback without a recording had changed nothing', 'The teams with and without a recording weren’t the same ones', 'people rated the communication and the leadership higher', 'It’s what they thought of it themselves', 'Shorter interruptions for checking the pulse', 'It improved in the same period, which doesn’t show that it was because of the review', 'in most of eleven studies', 'Most studies had no group to compare with'],
    },
  },
  'how-to-begin': {
    'Before anything is recorded': beside('explain'),
    'A first recording': beside('phone'),
    'A first session': beside('row'),
    Afterwards: beside('form'),
    'How it grew in Leiden': { figure: 'grew', how: 'instead', whole: true, high: 230, holds: ['The baby and the hands, at birth', 'Weekly review, mostly with doctors', 'Also the whole room, with sound, and procedures on the unit', 'Neoflix: every other week, with doctors and nurses'] },
    'What holds other units back': { figure: 'holds-back', how: 'instead', whole: true, high: 440, holds: ['Of the 95 who were asked, 52 answered. Eight use video review, and these are the nine who would like to but can’t.', 'Of the 44 that don’t'] },
  },
  'kept-for': {
    'How long, where, and for whom': { figure: 'kept', how: 'instead', whole: true, high: 440, holds: ['28 days, longer with consent', '45 days, longer with consent', 'Seven years, because of the rules in Victoria', 'Until it has been used. During the study that meant until the end of the project.'] },
  },
  'the-first-look': {
    'From the recording to the session': beside('two'),
    'Ruben looks back': talk(520),
  },
  'a-session': { 'About what was agreed': talk(330), 'About a bend in the catheter': talk(400), 'About what could be better': talk(230) },
  'what-is-recorded': { '80 of 125': { figure: 'of-them', how: 'instead', whole: true, high: 150 } },
};

export const keyOf = (part) => part.name || part.figure || part.who;
export function figureAt(slug, part) {
  return WHERE[slug]?.[part === 'top' ? 'top' : keyOf(part)];
}

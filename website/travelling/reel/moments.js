/**
 * moments.js — what is said in the session film, when, and what on this site it is about. Node-safe, plain data. The lines and their seconds are system/content/session-film.js; what is here is ours:
 * the film in stretches, each with what it shows and the two or three parts of the site that go on about it. Beside the text it works both ways: while the film plays the column says what this is about
 * (`stretchAt`), and while one reads, where in the film one can see it (`seenIn`). scripts/wider-more.mjs fails when a part isn't there.
 */
import { LINES, SESSION_FILM } from '../../system/content/session-film.js';

export const LENGTH = SESSION_FILM.length;
export const clock = (at) => `${Math.floor(at / 60)}:${String(Math.floor(at % 60)).padStart(2, '0')}`;
const flat = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9%']+/g, ' ').trim();
const SAID = LINES.map((line) => ({ ...line, flat: flat(line.text) }));
/** When a quote is said: { t, end }, or null. One that begins halfway a line begins about as far into it. */
export function cueOf(text) {
  const asked = flat(text);
  const line = SAID.find((x) => x.flat.includes(asked));
  if (!line) return null;
  const [from, to] = [line.flat.indexOf(asked), line.flat.indexOf(asked) + asked.length].map((n) => line.t + (line.end - line.t) * (n / line.flat.length));
  return { t: from, end: to };
}

const LED = { vo: 'Voice-over', footage: 'On the recording', Facilitator: 'Chair', Participant: 'Colleague', Room: '' };
/** All that is said in it, with who says it as the pages call them. */
export const SCRIPT = LINES.map(({ t, end, who, text }) => ({ t, end, who: LED[who] ?? who, text: text.replace(/'/g, '’') }));

/** The second of a chapter's small picture: the first one (there is one for every four seconds) in which one sees somebody, and not a title. */
const titled = (t) => LINES.some((line) => line.who === 'vo' && t > line.t - 0.8 && t < line.end + 0.8);
const pictureOf = (from, to) => { for (let t = Math.ceil(from / 4) * 4; t < to; t += 4) if (!titled(t)) return t; return from + 2; };

/** [from second, what one sees, [page, part, what it says there]…] */
export const STRETCHES = [
  [0, 'Ruben switches his camera on', ['what-is-recorded', 'On the day', 'Say that it’s on'], ['what-is-recorded', 'In use', 'The cameras, being put on']],
  [9, 'What it’s for', ['we-debrief', 'What people remember afterwards', 'Under stress you see little more than your own task'], ['how-to-begin', 'Step by step', 'How you could begin']],
  [44, 'The morning after', ['the-first-look', 'From the recording to the session', 'The people in it see it first'], ['kept-for', 'How long, where, and for whom', 'Where a recording is kept']],
  [56.5, 'What does Ruben remember?', ['the-first-look', 'Ruben looks back', 'What he found difficult'], ['we-debrief', 'What people remember afterwards', 'What one remembers, and what one doesn’t']],
  [89.4, 'What he’d like to ask the others', ['the-first-look', 'Three more questions, and why', 'A question of their own'], ['the-first-look', 'Which recording to show', 'One that somebody has asked to discuss']],
  [110, 'The session begins with the rules', ['a-session', 'Half an hour, from beginning to end', 'The first minutes of a session'], ['the-room', 'What had to be adjusted', 'How the sessions changed along the way']],
  [135, 'What it was like that evening', ['what-is-recorded', 'What you can’t tell from the picture', 'So ask the people who were there'], ['we-debrief', 'What you get from each', 'The recording, and the people in it']],
  [161, 'First, what went well', ['being-recorded', 'What Leiden got out of it', 'They noticed how they act towards each other'], ['a-mistake', 'Two ways of looking', 'Not only at what went wrong']],
  [202, 'A senior nurse is worried', ['the-room', 'When somebody is worried', 'About what was done, and not about who did it'], ['the-room', 'What people said afterwards', 'Safe enough to voice an opinion'], ['a-mistake', 'Two ways of looking', 'How could it come about?']],
  [258.5, 'The bend in the catheter', ['two-units', 'Seven differences', 'What two units do differently'], ['what-changed', 'Where the 120 points went', 'Most of them became a tip']],
  [285, 'Who did what, and the baby’s comfort', ['what-changed', 'How much sedation is needed', 'The nurse knows the baby best'], ['two-units', 'Seven differences', 'Comfort, in Leiden and in Vienna']],
  [306, 'The exact dose', ['what-changed', 'One command, two meanings', 'Another thing that wasn’t clear to everybody'], ['what-changed', 'How a point is followed up', 'Who takes a point further']],
  [325, 'What comes out of it', ['what-changed', 'How a point is followed up', 'Who takes a point further'], ['what-changed', 'When once wasn’t enough', 'What had to be done twice']],
  [365, 'A few questions before they leave', ['to-keep-going', 'What you could keep count of', 'What people think of it'], ['the-room', 'What people said afterwards', 'What 179 forms say']],
  [390, 'And again next time', ['to-keep-going', 'Once in a while, together', 'What to ask yourselves now and then'], ['what-it-costs', 'Finding a time', 'Half an hour that suits everybody']],
].map(([at, says, ...about], n, rows) => ({ n, at, to: rows[n + 1]?.[0] ?? LENGTH, says, shows: pictureOf(at, rows[n + 1]?.[0] ?? LENGTH), about: about.map(([page, part, words]) => ({ page, part, says: words })) }));
export const stretchAt = (t) => STRETCHES.findLastIndex((x) => x.at <= t + 0.4);
/** Where in the film one sees what a part of a page is about: the stretch that names it first. */
export const seenIn = (page, part) => STRETCHES.find((x) => x.about[0].page === page && x.about[0].part === part) || STRETCHES.find((x) => x.about.some((stop) => stop.page === page && stop.part === part)) || null;

/** A picture for while it loads: the last of the stills we have from before that. */
const STILLS = [[0, 'working'], [57, 'first'], [114, 'rules'], [202, 'asks'], [270, 'bend'], [325, 'takeaway'], [340, 'form']];
/** The files all of these come from, for who packs the site up. */
export const PICTURES = STILLS.map(([, name]) => `videos/session/${name}.webp`);
export const stillAt = (t) => `videos/session/${STILLS.findLast(([at]) => at <= t + 0.5)[1]}.webp`;

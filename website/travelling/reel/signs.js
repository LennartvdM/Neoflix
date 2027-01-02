/**
 * signs.js — the small buttons in the film's picture, each a way to what this site has about what one sees or hears there (Signs.jsx). Node-safe, plain data.
 *
 * The owner, 2027-01-01: "subtle overlays on the video referring back to the site, the overlays are discrete subtle buttons but hovering shows the preview thumbnail".
 *
 * [from second, to second, what it is on, where it leads]. What it is on: [second, x, y], a thing in the picture, in hundredths of its width and height (the camera is in somebody's hand, so the button goes along with
 * the thing: signs-go.js, made by scripts/film-signs.py whenever something changes here); or null, for the titles: then it stands under the words. One at a time, four seconds at least, never on a face, and long stretches have none.
 */
import GO from './signs-go.js';
import { PLACES } from '../../wider/content/places.js';
import { SHEETS } from '../../wider/content/sheets.js';

export const ROWS = [
  [12.6, 18.9, null, '/questions/what-is-recorded#The equipment'], // "through point of view recordings"
  [25.4, 31.2, null, '/questions/what-is-recorded#In use'], // "from the caregiver's perspective"
  [34.6, 44.2, null, '/questions/how-to-begin#Step by step'], // "Record, Reflect, Refine"
  [51.4, 56.6, null, '/questions/the-first-look#From the recording to the session'], // "Ruben reviews his recording"
  [61.3, 66.2, null, '/sheets/first-look'], // (she has just asked the first of them)
  [85.4, 91.9, [88, 91, 46], '/questions/kept-for#Where it’s kept and for how long'], // the folder with all the recordings
  [92.5, 98.1, [95, 13, 45], '/questions/the-first-look#Which recording to show'], // the recordings, as small pictures
  [99.3, 104.6, null, '/questions/the-first-look#Three more questions, and why'], // "key points for peer discussion"
  [105.5, 109.4, [107.5, 60, 42], '/questions/a-session#How the half hour goes'], // what is going to be discussed, on the board
  [119.8, 125.2, [120.5, 66, 19], '/sheets/chair'], // the rules, on the screen
  [136.4, 143.8, [142, 79, 66], '/questions/the-room#Who comes and how often'], // an empty chair
  [144.8, 152.6, [142, 62, 24], '/questions/what-is-recorded#What you can’t tell from the picture'], // the recording, while Ruben tells what it was like
  [161.8, 168.7, [164, 42, 24], '/questions/being-recorded#What Leiden got out of it'], // "the nurse remained in the background"
  [170.4, 180, [172, 60, 58], '/questions/two-units#How they went about it'], // the camera on the table, for who isn't in the room
  [210, 217.1, [213, 57, 13], '/questions/the-room#When somebody is worried'], // the silence
  [231.8, 236, [233, 67, 13], '/questions/the-room#What had to be adjusted'], // the chair steps in
  [241.6, 253.8, [247, 64, 13], '/questions/a-mistake#Two ways of looking'], // the same, asked differently
  [274.4, 279, [275, 20, 13], '/questions/two-units#Seven differences'], // "Do you do that often?"
  [293.2, 302, [296.5, 62, 15], '/questions/what-changed#How much sedation is needed'], // "a dose of propofol was given"
  [307, 315.3, [313, 53, 46], '/questions/what-changed#When one command had two meanings'], // "more clarity about the exact dose"
  [326.2, 332.3, [329, 65, 51], '/questions/what-changed#How a point is followed up'], // "I'll definitely do that next time"
  [340.6, 351.6, [346, 65, 46], '/sheets/points'], // the notes, while the chair sums up
  [353, 364.7, [358, 50, 69], '/questions/what-changed#Where the 120 points went'],
  [372.6, 378, [375.2, 70, 20], '/sheets/afterwards'], // the QR code
  [379.4, 385.7, null, '/questions/the-room#What people said afterwards'], // "to share feedback"
  [391, 396, null, '/questions/to-keep-going#Looking back together now and then'], // "regular conversations"
];
const TITLE = [50, 70]; // under the words

/** [{ n, from, to, on, leads, says, page?, part?, sheet?, points: [[second, x, y]…] }] */
export const SIGNS = ROWS.map(([from, to, on, leads], n) => {
  const [, kind, name, part] = leads.match(/^\/(questions|sheets)\/([\w-]+)(?:#(.+))?$/);
  return { n, from, to, on, leads, ...(kind === 'sheets' ? { sheet: name, page: Object.keys(PLACES).find((page) => PLACES[page].sheets?.includes(name)), says: SHEETS[name].title } : { page: name, part, says: part }), points: on ? GO[from] : [[from, ...TITLE]] };
});
/** What isn't right with them, for the build (scripts/wider-more.mjs; it has MORE, which the story doesn't load). */
export function signsWrong(MORE) {
  const wrong = [];
  SIGNS.forEach(({ from, to, on, page, part, sheet, points, leads }, n) => {
    if (sheet ? !SHEETS[sheet] || !page : !MORE[page]?.some((x) => x.name === part)) wrong.push(`the sign at ${from} leads to ${leads}, which isn’t there`);
    if (to - from < 3.8 || (n && from < SIGNS[n - 1].to)) wrong.push(`the sign at ${from} is there too short, or with another`);
    if (on && (!points || points[0][0] > from + 0.3 || points.at(-1)[0] < to - 0.6)) wrong.push(`the sign at ${from} doesn’t know where to go: python3 scripts/film-signs.py <the film>`);
    else if (points.some(([, x, y]) => x < 3 || x > 97 || y < 5 || y > 82)) wrong.push(`the sign at ${from} leaves the picture, or comes where the subtitles are`);
  });
  return wrong;
}
/** Which one is there at second `t`: its number, or -1. */
export const signAt = (t) => SIGNS.findIndex(({ from, to }) => t >= from && t < to);
/** Where a sign is at second `t`: [x, y]. */
export function placeAt({ points }, t) {
  const n = points.findIndex(([at]) => at > t);
  if (n < 0) return points.at(-1).slice(1);
  if (!n) return points[0].slice(1);
  const [[a, x, y], [b, x2, y2]] = [points[n - 1], points[n]];
  const k = (t - a) / (b - a);
  return [x + (x2 - x) * k, y + (y2 - y) * k];
}

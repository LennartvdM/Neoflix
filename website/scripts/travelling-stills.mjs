/**
 * travelling-stills.mjs — one picture of every place of the story, out of the film itself (film-strip.mjs), for where the
 * story is told without the film playing: the contents of the one site (travelling/Page.jsx), where every place is a picture
 * and its pages stand beside it. Into public/travelling/places/<place>.webp, and <place>-pale.webp: the same with what is on film as pale as the rest (travelling/Picture.jsx).
 *
 *   node scripts/travelling-stills.mjs [place …]      (none: all of them)
 *
 * A moment is chosen by hand, once: where the place says what it is about, and no photograph of somebody real is in the
 * picture (those are for the film, once a visit). Make them again when a scene changes.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** place of the story (or a question's page) → [scene, the second]. */
export const MOMENTS = {
  moment: ['moment', 5.6],
  offer: ['offer', 6],
  rounds: ['rounds', 10],
  film: ['onfilm', 10],
  plan: ['plan', 6],
  together: ['together', 15],
  packet: ['packet', 15],
  wider: ['wider', 15],
  teach: ['teach', 15],
  units: ['units', 15],
  fork: ['fork', 15],
  yours: ['yours', 14.1],
  // The eight questions, each in Leiden's room, under their page's own name: for the way on at the foot of a page (travelling/Page.jsx, pictureOf).
  'what-is-recorded': ['recorded', 12],
  'the-first-look': ['firstlook', 12],
  'the-room': ['room', 18],
  'the-staffs-say': ['staff', 18],
  'the-familys-say': ['family', 6],
  'kept-for': ['kept', 6],
  'the-family-sees-it': ['shown', 12],
  'what-changed': ['changed', 12],
};
const [W, H] = [640, 412]; // (the film's own shape, 1.55)

const dir = resolve(site, 'public/travelling/places');
mkdirSync(dir, { recursive: true });
const wanted = process.argv.slice(2);
let wrong = 0;
for (const [place, [scene, at]] of Object.entries(MOMENTS)) {
  if (wanted.length && !wanted.includes(place)) continue;
  for (const pale of [false, true]) {
    const made = spawnSync('node', [resolve(site, 'scripts/film-strip.mjs'), resolve(dir, `${place}${pale ? '-pale' : ''}.webp`), scene, '--at', String(at), '--cols', '1', '--size', `${W}x${H}`, '--plain', ...(pale ? ['--pale'] : [])], { encoding: 'utf8' });
    if (made.status) { wrong += 1; console.log(`✗ ${place}: ${(made.stdout + made.stderr).trim().split('\n').slice(-3).join(' / ')}`); } else console.log(`${place}${pale ? ', pale' : ''}: ${scene} at ${at} s`);
  }
}
process.exit(wrong ? 1 : 0);

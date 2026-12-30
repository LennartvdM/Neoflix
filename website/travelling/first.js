/**
 * first.js — the first thing one reads on /travelling, in the page itself: there is something to read before any of its code has come
 * (over a slow line that was a white window for seconds). `scripts/build-route-html.mjs` puts it there. Node-safe.
 *
 * It is the sentence that doesn't fit (film/unfinished.js), exactly where it stands in the picture later: then the page takes over and nobody sees it
 * (`firstGoes`). So that goes by the picture's height here as well, as `arrange` works it out for the first place (captions.js): `--tall`. Upright `--k` is
 * one pixel of the stage. Who wants no motion never sees that sentence: they have the first line there on a phone, and the ground anywhere else.
 * Whether somebody comes in at the beginning is known by `public/travelling-start.js`: it says so on <html> (`trv-begins`). (No script in the page: the
 * site allows none, netlify.toml.)
 */
import { PHONE } from './phone.js';
import { UNFINISHED, letters, unfinishedIn } from './film/unfinished.js';

const html = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const at = unfinishedIn({ x: 0, y: 0, tall: 1 }, 0);
const by = (share) => `calc(var(--tall) * ${share.toFixed(4)})`;

export const FIRST = {
  head: `<style>
#trv-first { position: fixed; inset: 0; background: #cfd9e8; }
#trv-first-words { display: none; -webkit-font-smoothing: antialiased; }
#trv-first-words p { margin: 0; font-family: 'Space Grotesk', 'Inter', system-ui, sans-serif; color: #1c1c6e; }
#trv-first-words .said { display: none; }
@media (max-aspect-ratio: 19/20) {
  #trv-first { background: radial-gradient(120% 90% at 70% 8%, #eef3fb 0%, #dfe7f3 58%, #d3deed 100%); }
}
@media (prefers-reduced-motion: no-preference) and (min-height: 480px) {
  .trv-begins #trv-first-words { --w: calc(100vw - 32px); --h: calc(100dvh - 24px); --tall: min(0.9 * var(--h), 0.558 * var(--w)); --x: 50vw; --y: calc(50dvh - 0.01 * var(--h)); display: block; position: fixed; z-index: 1; left: calc(var(--x) + ${by(at.x)}); top: calc(var(--y) + ${by(at.y)}); translate: -50% -50%; pointer-events: none; }
  #trv-first-words .unfinished { font-weight: 500; font-size: ${by(letters(false))}; line-height: 1.12; letter-spacing: -0.02em; white-space: nowrap; text-align: center; padding: 0.42em 0.62em 0.5em; border-radius: 0.62em; background: rgba(255, 255, 255, 0.94); box-shadow: 0 0.22em 0.9em rgba(60, 80, 160, 0.16); }
  #trv-first-words .unfinished span { display: block; }
}
@media (prefers-reduced-motion: no-preference) and (min-height: 480px) and (max-aspect-ratio: 19/20) {
  .trv-begins #trv-first-words { --k: min(var(--w) / 700, var(--h) / 1180); --tall: min(0.6913 * var(--w), 0.624 * var(--h) - 66.56 * var(--k)); --x: calc(50vw - var(--tall) * 0.0268); --y: calc(50dvh - 0.2 * var(--h) + 32 * var(--k)); }
  #trv-first-words .unfinished { font-size: ${by(letters(true))}; }
}
@media (max-width: 479px), (max-width: 599px) and (pointer: coarse) {
  .trv-begins #trv-first-words { --w: 100vw !important; --h: 100dvh !important; }
}
@media (prefers-reduced-motion: reduce) and (max-width: 599px) and (max-aspect-ratio: 19/20) {
  .trv-begins #trv-first-words { --k: min(100vw / 700, 100dvh / 1180); display: block; position: fixed; z-index: 1; left: calc(44 * var(--k)); top: calc(60dvh + 18 * var(--k)); width: calc(100vw - 88 * var(--k)); pointer-events: none; }
  #trv-first-words .said { display: block; font-weight: 400; font-size: calc(42 * var(--k)); line-height: 1.32; letter-spacing: -0.01em; text-wrap: balance; }
  #trv-first-words .unfinished { display: none; }
  .trv-begins .trv-words .trv-words__h.on { animation: none; }
}
</style>`,
  ground: '<div id="trv-first"></div>',
  words: `<div id="trv-first-words"><p class="unfinished" aria-hidden="true">${UNFINISHED.map((line) => `<span>${html(line)}</span>`).join('')}</p><p class="said">${html(PHONE.moment[0])}</p></div>`,
};

/** Its own words are there (`there`), or nobody is at the beginning any more: from one picture to the next, and those do not come up once more (`trv-begins`). */
export function firstGoes(there) {
  document.getElementById('trv-first')?.remove();
  document.getElementById('trv-first-words')?.remove();
  if (!there) document.documentElement.classList.remove('trv-begins');
}

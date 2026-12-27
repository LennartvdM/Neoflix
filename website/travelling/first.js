/**
 * first.js — the first sentence of /travelling, in the page itself: there is something to read before any of its code has come
 * (over a slow line that was a white window for seconds). `scripts/build-route-html.mjs` puts it there. Node-safe.
 *
 * On a phone held upright only, and exactly where the sentence itself comes (captions.js, `upright`): `--k` is one pixel of the stage,
 * as `shapeStage` works it out. Then the page takes over and nobody sees it (`firstGoes`). Anywhere else there is only the ground.
 * Whether somebody comes in at the beginning is known by `public/travelling-start.js`: it says so on <html> (`trv-begins`). (No script in the page: the
 * site allows none, netlify.toml.)
 */
import { STORY } from './places.js';

const html = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const FIRST = {
  head: `<style>
#trv-first { position: fixed; inset: 0; background: #cfd9e8; }
#trv-first-words { display: none; }
@media (max-width: 479px) and (max-aspect-ratio: 19/20), (max-width: 599px) and (max-aspect-ratio: 19/20) and (pointer: coarse) {
  #trv-first { background: radial-gradient(120% 90% at 70% 8%, #eef3fb 0%, #dfe7f3 58%, #d3deed 100%); }
  .trv-begins #trv-first-words { --k: min(100vw / 700, 100dvh / 1180); display: block; position: fixed; z-index: 1; left: calc(44 * var(--k)); top: calc(60dvh + 18 * var(--k)); width: calc(100vw - 88 * var(--k)); pointer-events: none; -webkit-font-smoothing: antialiased; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
  #trv-first-words p { margin: 0; }
  .trv-begins .trv-words .trv-words__tag.on, .trv-begins .trv-words .trv-words__h.on { animation: none; }
  #trv-first-words p:first-child { font: 600 calc(21 * var(--k))/1.2 'Inter', system-ui, sans-serif; letter-spacing: 0.11em; text-transform: uppercase; color: #0c6a70; }
  #trv-first-words p:last-child { margin-top: calc(15 * var(--k)); font: 500 calc(50 * var(--k))/1.04 'Space Grotesk', 'Inter', system-ui, sans-serif; letter-spacing: -0.02em; text-wrap: balance; color: #1c1c6e; }
}
</style>`,
  ground: '<div id="trv-first"></div>',
  words: `<div id="trv-first-words"><p>${html(STORY[0].tag)}</p><p>${html(STORY[0].h)}</p></div>`,
};

/** Its own words are there (`there`), or nobody is at the beginning any more: from one picture to the next, and those do not come up once more (`trv-begins`). */
export function firstGoes(there) {
  document.getElementById('trv-first')?.remove();
  document.getElementById('trv-first-words')?.remove();
  if (!there) document.documentElement.classList.remove('trv-begins');
}

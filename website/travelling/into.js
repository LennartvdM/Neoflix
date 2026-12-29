/**
 * into.js — from the film into a page, and back (INTO-THE-TEXT.md; the owner, 2026-12-29): "it carefully (but swiftly) assembles … in deference to the movie that just made way for everything".
 *
 * One clock for all of it, in ms from the moment the page is there. The film is first and everything answers it: it goes to its place in one move that lands (`lands`, played by film/Film.jsx). In the room it leaves come,
 * each by what it is for: the paper, which is ground and doesn't move; what one came to read, from above to below, each up into its place; the film's own words, where the film now is; and last what is there to help.
 * Back it is the other way round, and shorter: what helped is gone first, the text sinks away, the ground clears, and the film's sentence takes over again.
 *
 *   const done = assembles(root, { film })     `film`: there is one, that has to make way first
 *   const done = clears(root)                  the page goes; until it is taken away it is out of sight
 */
export const INTO = {
  film: { waits: 0, lands: 480 }, // when it goes, and when it is there (a hair past it: it has weight)
  ground: { at: 110, takes: 240 },
  text: { at: 170, each: 55, most: 5, fades: 220, rises: 420, by: 32 }, // (`by`: px)
  said: { at: 260, takes: 260 },
  helps: { at: 370, takes: 260 },
};
export const BACK = {
  film: { waits: 70, lands: 480 },
  helps: { at: 0, takes: 110 },
  text: { at: 0, takes: 170, by: 18 },
  ground: { at: 50, takes: 210 },
  gone: 640, // the film's own words and buttons are back by then (into.css, `returns`)
};

const [SOFT, FAST] = [0.82, Math.PI / Math.sqrt(1 - 0.82 ** 2)]; // a spring that goes 1% past where it is going, once
/** How far it is, `k` of the way through its time (1: there, and a hair past it; at 1.7 it lies still). */
export const lands = (k) => {
  if (k <= 0) return 0;
  if (k >= 1.7) return 1;
  const swing = Math.PI * k;
  return 1 - Math.exp(-SOFT * FAST * k) * (Math.cos(swing) + (SOFT / Math.sqrt(1 - SOFT ** 2)) * Math.sin(swing));
};
export const LIES = 1.7;

const UP = 'cubic-bezier(0.16, 0.84, 0.3, 1)'; // the same landing, for what comes into view already on its way
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const there = (el) => !!el && el.getClientRects().length > 0;

/** How many px what `el` stands in is still under its place. Whoever measures where something is takes that off. */
export function lifted(el) {
  let by = 0;
  for (let x = el; x && !x.matches('.trv-pg__scroll'); x = x.parentElement) by += parseFloat(getComputedStyle(x).translate.split(' ')[1]) || 0;
  return by;
}

/** What one sees of the text, from above to below: the name, the answer, then the parts. (Opened at a part: what stands there.) */
function inSight(root) {
  const scroll = root.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
  const { top, bottom } = scroll.getBoundingClientRect();
  const sees = (el) => { const box = el.getBoundingClientRect(); return box.height > 0 && box.bottom > top && box.top < bottom; };
  const opens = (el) => (el.matches('article, .trv-pg__main, .trv-pg__story') ? [...el.children].filter(sees).flatMap(opens) : [el]);
  const at = (el) => el.getBoundingClientRect().top;
  return [...scroll.firstElementChild.children].filter(sees).flatMap(opens).filter((el) => !el.matches('.trv-pg__before')).sort((a, b) => at(a) - at(b));
}

const parts = (root) => {
  const all = (...names) => names.flatMap((name) => [...root.querySelectorAll(name)]).filter(there);
  const band = root.querySelector('.trv-pg__band');
  return {
    ground: [...all('.trv-pg__sheet-of-paper', '.trv-pg__back').map((el) => [el]), ...(band ? [[band, '::before'], [band, '::after']] : [])],
    said: all('.trv-pg__said'),
    helps: all('.trv-pg__crumb', '.trv-pg__leaf:not(.goes) .trv-pg__before', '.trv-pg__band > .trv-pg__film', '.trv-pg__band > em', '.trv-pg__marks', '.trv-col'),
  };
};

export function assembles(root, { film = true } = {}) {
  if (still()) return () => {};
  const all = [];
  const early = film ? 0 : INTO.ground.at; // (nobody has to make way)
  const comes = (el, from, at, takes, pseudoElement) => all.push(el.animate([from, {}], { delay: Math.max(0, at - early), duration: takes, easing: UP, fill: 'backwards', pseudoElement }));
  const { ground, said, helps } = parts(root);
  const text = inSight(root);
  root.dataset.enters = ''; // (into.css: the paper is where it has to be at once)
  ground.forEach(([el, part]) => comes(el, { opacity: 0 }, INTO.ground.at, INTO.ground.takes, part));
  text.forEach((el, n) => {
    const at = INTO.text.at + INTO.text.each * Math.min(n, INTO.text.most);
    comes(el, { opacity: 0 }, at, INTO.text.fades);
    comes(el, { translate: `0 ${INTO.text.by}px` }, at, INTO.text.rises);
  });
  said.forEach((el) => {
    el.getAnimations().forEach((own) => own.cancel()); // (it comes up by itself as well, when one walks on: page.css)
    comes(el, { opacity: 0 }, INTO.said.at, INTO.said.takes);
  });
  helps.forEach((el) => comes(el, { opacity: 0 }, INTO.helps.at, INTO.helps.takes));
  let live = true;
  const ends = () => {
    if (!live) return;
    live = false;
    delete root.dataset.enters;
    root.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll')?.dispatchEvent(new Event('scroll')); // (where everything is, is looked at again now that it is there)
  };
  Promise.allSettled(all.map((one) => one.finished)).then(ends);
  return () => { live = false; delete root.dataset.enters; };
}

export function clears(root) {
  const all = [];
  const goes = (el, to, { at, takes }, pseudoElement) => all.push(el.animate([{}, to], { delay: at, duration: takes, easing: 'ease-in-out', fill: 'forwards', pseudoElement })); // (from however far it had come)
  const { ground, said, helps } = parts(root);
  [...said, ...helps].forEach((el) => goes(el, { opacity: 0 }, BACK.helps));
  goes(root.querySelector('.trv-pg__leaves'), { opacity: 0, translate: `0 ${BACK.text.by}px` }, BACK.text);
  ground.forEach(([el, part]) => goes(el, { opacity: 0 }, BACK.ground, part));
  return () => all.forEach((one) => one.cancel());
}

/**
 * into.js — from the film into a page, and back (INTO-THE-TEXT.md; the owner, 2026-12-29): "it carefully (but swiftly) assembles … in deference to the movie that just made way for everything". And of the first
 * round: "I don't like the fade appearances for the assembly. Fading is allowed but it can't be what carries it." So nothing here fades: everything comes from behind an edge that is really there, and goes back behind it.
 *
 * One clock, in ms from the moment the page is there, and one way of moving: the film's (`lands`, played by film/Film.jsx). The film goes first. The paper is laid upwards from the foot of the window, just behind the film's feet; on it
 * the page's name, the answer, and part after part, each a little later, so that each comes to lie against the one above it. The same in the column, against the film. What frames it, the bar and the film's words, comes down from the top.
 * Back, the last part goes first and the paper sinks away; what the film says was lying under it.
 *
 *   const done = assembles(root, { film })     `film`: there is one, that has to make way first
 *   const done = clears(root)                  the page goes; until it is taken away it is out of sight
 */
export const INTO = {
  film: { waits: 0, lands: 480 }, // when it goes, and when it is there (a hair past it: it has weight)
  ground: { waits: 90, lands: 480 },
  text: { waits: 105, each: 50, most: 5, lands: 480 },
  column: { waits: 190, each: 50, lands: 430 },
  frames: { waits: 335, lands: 290 }, // the bar, the film's words
};
export const BACK = {
  film: { waits: 70, lands: 480 },
  frames: { waits: 0, lands: 260 },
  text: { waits: 0, each: 15, most: 3, lands: 480 }, // (`each`: so much earlier than the one above it)
  ground: { waits: 45, lands: 480 },
  gone: 640,
};

/** A spring, `k` of the way through its time: at 1 it is there. `soft`: how little it goes past that. */
const spring = (soft) => {
  const [rate, side] = [(soft * Math.PI) / Math.sqrt(1 - soft ** 2), soft / Math.sqrt(1 - soft ** 2)];
  return (k) => (k <= 0 ? 0 : k >= LIES ? 1 : 1 - Math.exp(-rate * k) * (Math.cos(Math.PI * k) + side * Math.sin(Math.PI * k)));
};
export const LIES = 1.7; // (then it lies still)
/** The film's: 1% past it, once. */
export const lands = spring(0.82);
/** What is flat has less weight: that goes no more than a hair past it (0.15%). As CSS has it; an old browser gets what is nearest. */
const settles = spring(0.9);
const ENDS = 1.4;
const CURVE = (() => {
  const own = `linear(${Array.from({ length: 41 }, (_, n) => (n === 40 ? 1 : settles((n / 40) * ENDS).toFixed(4))).join(',')})`;
  return typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', own) ? own : 'cubic-bezier(0.25, 0.6, 0.2, 1)';
})();

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const there = (el) => !!el && el.getClientRects().length > 0;

/** How many px what `el` stands in is still away from its place. Whoever measures where something is takes that off. */
export function lifted(el) {
  let by = 0;
  for (let x = el; x && !x.matches('.trv-pg__scroll'); x = x.parentElement) by += parseFloat(getComputedStyle(x).translate.split(' ')[1]) || 0;
  return by;
}
/** Where the top of `el` belongs in the window, also while it is on its way. */
export const topOf = (el) => el.getBoundingClientRect().top - lifted(el);

/** What one sees of the text, from above to below: the name, the answer, then the parts. (Opened at a part: what stands there.) */
function inSight(scroll) {
  const { top, bottom } = scroll.getBoundingClientRect();
  const sees = (el) => { const box = el.getBoundingClientRect(); const at = topOf(el); return box.height > 0 && at + box.height > top && at < bottom; };
  const opens = (el) => (el.matches('article, .trv-pg__main, .trv-pg__story') ? [...el.children].filter(sees).flatMap(opens) : [el]);
  return [...scroll.firstElementChild.children].filter(sees).flatMap(opens).filter((el) => !el.matches('.trv-pg__before')).sort((a, b) => topOf(a) - topOf(b));
}

/**
 * Everything that moves, by what it is: [el, how far from its place it is out of sight (px, down or up), pseudo-element, which in its row].
 */
function parts(root) {
  const foot = window.innerHeight;
  const all = (...names) => names.flatMap((name) => [...root.querySelectorAll(name)]).filter(there);
  const below = (el) => [el, foot - topOf(el) + 4];
  const above = (el, from = 0) => [el, Math.min(0, from - topOf(el) - el.offsetHeight)];
  const [paper, band, leaf] = [root.querySelector('.trv-pg__sheet-of-paper'), root.querySelector('.trv-pg__band'), root.querySelector('.trv-pg__leaf:not(.goes)')];
  const scroll = leaf.querySelector('.trv-pg__scroll');
  const top = scroll.getBoundingClientRect().top;
  const head = paper.getBoundingClientRect().top; // (the film above it: then the bar is the head of the paper, and comes with that)
  const bar = root.querySelector('.trv-pg__crumb');
  const before = all('.trv-pg__leaf:not(.goes) .trv-pg__before');
  const column = root.matches('.column');
  return {
    ground: [below(root.querySelector('.trv-pg__ground')), [leaf, foot - head + 4, '::before'], [leaf, 120, '::after'], ...(column ? [[band, foot - parseFloat(getComputedStyle(root).getPropertyValue('--foot')) + 34, '::after']] : []), ...(head > 1 ? [below(bar), ...before.map((el) => [el, foot - head + 4])] : [])],
    text: inSight(scroll).map((el) => [el, foot - Math.max(topOf(el), top) + 4]).map(([el, by], n) => [el, by, undefined, n]),
    column: [['.trv-pg__band > .trv-pg__film', '.trv-pg__band > em'], ['.trv-col'], ['.trv-pg__marks']].flatMap((row, n) => all(...row).map((el) => [...below(el), undefined, n])),
    frames: [...(head > 1 ? [] : [above(bar), ...before.map((el) => above(el, top))]), ...all('.trv-pg__said').map((el) => above(el)), ...(band ? [[band.querySelector('.trv-pg__back'), -200], [band, -200, '::before']] : [])],
  };
}

const moves = (el, frames, waits, lands_, pseudoElement, fill) => el.animate(frames, { delay: Math.max(0, waits), duration: lands_ * ENDS, easing: CURVE, fill, pseudoElement });

export function assembles(root, { film = true } = {}) {
  if (still()) return () => {};
  const all = [];
  const early = film ? 0 : INTO.ground.waits; // (nobody has to make way)
  const comes = ([el, from, part], { waits, lands: takes }, later = 0) => all.push(moves(el, [{ translate: `0 ${from}px` }, {}], waits + later - early, takes, part, 'backwards'));
  root.dataset.enters = ''; // (into.css: the paper is where it has to be at once)
  if (root.matches('.phone') && root.querySelector('.trv-pg__scroll').scrollTop > 24) root.classList.add('tucks'); // (opened at a part, on a phone: the paper goes over the film. Page.jsx says so as well, but only after this)
  const { ground, text, column, frames } = parts(root);
  ground.forEach((it) => comes(it, INTO.ground));
  // (All of a row as far as its first: what lies lower had less far to go, and came to lie over the end of what is above it.)
  const asFar = ([el, by, part, n], _, row) => [el, Math.max(by, row[0][1]), part, n];
  text.map(asFar).forEach((it) => comes(it, INTO.text, INTO.text.each * Math.min(it[3], INTO.text.most)));
  column.map(asFar).forEach((it) => comes(it, INTO.column, INTO.column.each * it[3]));
  frames.forEach((it) => comes(it, INTO.frames));
  root.querySelectorAll('.trv-pg__said, .trv-pg__crumb > .trv-pg__film, .trv-col, .trv-col *').forEach((el) => el.getAnimations().forEach((own) => own.animationName && own.cancel())); // (they come up by themselves as well, when one walks on: page.css)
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
  const goes = ([el, to, part], { waits, lands: takes }, sooner = 0) => all.push(moves(el, [{}, { translate: `0 ${to}px` }], waits - sooner, takes, part, 'forwards')); // (from however far it had come)
  const { ground, text, column, frames } = parts(root);
  const last = BACK.text.each * BACK.text.most;
  frames.forEach((it) => goes(it, BACK.frames));
  // (All of it as far: each only as far as the foot of the window, they came to lie over each other there.)
  const far = ([el, by, part]) => [el, Math.max(by, window.innerHeight), part];
  ground.forEach((it) => goes(far(it), BACK.ground));
  [...text, ...column].forEach((it) => goes(far(it), { ...BACK.text, waits: last }, BACK.text.each * Math.min(it[3], BACK.text.most)));
  return () => all.forEach((one) => one.cancel());
}

/**
 * tells.js — point at a picture, and after a moment it says what is in it (README.md; the owner, 2027-01-01: "The alt text has its own hover tooltip effect so non-lesser-abled people also get the access to the accessibility").
 *
 * One rule for every picture on a page, also for those that come later. What it says is the picture's own accessible name, read out of the page: so who hears it and who points at it get the same words, and nobody can forget to
 * keep the two alike. Where those words are written: wider/figures/alt.js, and with a clip or a small film its own `alt`.
 *
 *   const done = tells(root)          it listens on `root`, and its card lies in there (on Framer's own pages, where a drawing stands by itself: in `host`, on the page `about`: framer/engine/figure.jsx)
 *   tells.stops(true)                 the Tab key stops at every picture too (Page.jsx, a button that is only there for who uses the keys)
 */
const NAMED = '[role="img"][aria-label], img[alt]:not([alt=""]), video[aria-label], [data-tells]';
const NOT = '.trv-pg__back, .trv-pg__band, .nfg-walk__probe, [inert], .pk, .tl, input';
const LEAST = [64, 34]; // px: a mark smaller than this is part of its line
const TEXT = 'p, h1, h2, h3, h4, li, dt, dd, th, td, figcaption, summary, label, small, button, a';
const REST = 850; // ms: who only goes by sees nothing
const WARM = 320; // ms: one has just read one, and goes on to the next
const COOLS = 500; // ms after one went, the next has to be waited for again
const GAP = 160; // ms: to get from the picture to its words, which may be read at leisure there
const LEAVES = 150; // ms (tells.css, .goes)
const [AIR, EDGE] = [7, 12]; // px between the picture and its words; and to the edge of the window

let stopping = false;
const shown = (el) => { const r = el.getBoundingClientRect(); return r.width >= LEAST[0] && r.height >= LEAST[1] ? r : null; };
const wordsOf = (el) => (el.dataset.tells || el.getAttribute('aria-label') || el.alt || '').trim();

/** What is under here: { el: what was pointed at, words }. */
export function pictureAt(target, root) {
  if (!target?.closest || target.closest(NOT)) return null;
  const clip = target.closest('.trv-pg__clip, .trv-pg__draw');
  if (clip?.matches('.plays')) return null; // (it is saying it itself)
  let el = clip ? clip.querySelector(NAMED) : target.closest(NAMED);
  if (!el || !root.contains(el)) return null;
  // A figure may be several drawings with words between them: those words are not the picture.
  const drawing = target.closest('svg');
  if (el.matches('.nfg') && !drawing && !target.matches('.nfg')) { if (target.closest(TEXT)) return null; }
  const words = wordsOf(el);
  if (!words) return null;
  // (In a scrollytell the words belong to a stop, and the picture is beside it.)
  if (el.matches('.nfg-walk__told')) el = el.closest('.nfg-walk').querySelector('.nfg-walk__picture > div');
  el = el.pictureIs || el; // (and in a <dl> at the end of what belongs to it: Figure.jsx)
  const own = el.matches('.nfg') ? largest(el) : clip || el;
  return shown(own) ? { el: own, words } : null;
}
/** Of a figure that is more than its drawing, the drawing. */
const largest = (el) => [...el.querySelectorAll('svg')].map((svg) => [svg, svg.getBoundingClientRect()]).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0]?.[0] || el;

/** How wide its words are on the lines they have now. */
const natural = (card) => { const range = document.createRange(); range.selectNodeContents(card.querySelector('p')); return range.getBoundingClientRect().width + card.offsetWidth - card.querySelector('p').clientWidth + 1; };
const common = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const at = (x, y, w, h) => ({ left: x, top: y, right: x + w, bottom: y + h });

/** Where it goes, in px of the window: where it lies over the least that is there to read. `paper`: what it has to stay within. */
function spot(el, w, h, about) {
  const r = el.getBoundingClientRect();
  const sheet = (el.closest('.trv-pg__scroll') || about).getBoundingClientRect();
  const within = { left: Math.max(EDGE, sheet.left + 6), right: Math.min(window.innerWidth - EDGE, sheet.right - 6), top: Math.max(EDGE, sheet.top + 6), bottom: Math.min(window.innerHeight - EDGE, sheet.bottom - 6) };
  const see = { left: Math.max(r.left, within.left), right: Math.min(r.right, within.right), top: Math.max(r.top, within.top), bottom: Math.min(r.bottom, within.bottom) };
  const x = Math.max(within.left, Math.min((see.left + see.right) / 2 - w / 2, within.right - w));
  const y = Math.max(within.top, Math.min((see.top + see.bottom) / 2 - h / 2, within.bottom - h));
  const keeps = (v) => Math.max(within.left, Math.min(v, within.right - w));
  const sides = [[x, 0], [keeps(see.left), 120], [keeps(see.right - w), 120]]; // in the middle, or level with one of its sides (a title stands over the left one)
  const spots = [
    ...sides.flatMap(([x, more]) => [{ ...at(x, r.bottom + AIR, w, h), dy: -6, more }, { ...at(x, r.top - AIR - h, w, h), dy: 6, more: 400 + more }]),
    { ...at(r.right + AIR, y, w, h), dx: -6, more: 700 },
    { ...at(r.left - AIR - w, y, w, h), dx: 6, more: 700 },
    { ...at(x, see.bottom - h * 0.55, w, h), dy: 6, more: 900 }, // over its lower edge
    ...[x, keeps(see.left + 8), keeps(see.right - w - 8)].map((x) => ({ ...at(x, see.bottom - h - 8, w, h), dy: 6, more: 1000 })), // in it, at the foot, where it is emptiest
    { ...at(x, see.top + 8, w, h), dy: -6, more: 1100 },
  ].filter((it) => it.left >= within.left - 1 && it.right <= within.right + 1 && it.top >= within.top - 1 && it.bottom <= within.bottom + 1);
  if (!spots.length) return { left: x, top: Math.max(within.top, within.bottom - h), dy: 6 };
  // Everything there is to read near it, line by line.
  const lines = [];
  const near = { left: r.left - w - 40, right: r.right + w + 40, top: r.top - h - 40, bottom: r.bottom + h + 40 };
  const texts = document.createTreeWalker(about, NodeFilter.SHOW_TEXT); // (the letters themselves: of a list item the picture in it would count as well)
  while (texts.nextNode()) {
    const it = texts.currentNode.parentElement;
    if (!texts.currentNode.data.trim() || !common(it.getBoundingClientRect(), near) || it.closest('svg, .tl, .pk, [inert], .goes, .nfg-hear, .nfg-walk__probe') || getComputedStyle(it).opacity === '0') continue;
    const range = document.createRange(); range.selectNodeContents(texts.currentNode);
    for (const line of range.getClientRects()) lines.push(...(it.closest('h1, h2, h3, h4') ? [line, line] : [line])); // (a title counts double)
  }
  const svg = el.matches('svg') ? el : el.querySelector('svg');
  const marks = svg && !el.matches('.trv-pg__clip') ? [...svg.querySelectorAll('circle, ellipse, rect, path, text')].map((it) => it.getBoundingClientRect()).filter((m) => m.width > 3 && m.width < r.width * 0.8) : [r]; // (what is drawn, not the paper round it)
  const others = [...about.querySelectorAll('svg, img, video')].filter((o) => !el.contains(o) && !o.contains(el) && !o.parentElement.closest('svg, .tl, .pk') && o.getBoundingClientRect().width > 50).map((o) => o.getBoundingClientRect()).filter((o) => common(o, r) < r.width * r.height * 0.6);
  const cost = (it) => lines.reduce((sum, line) => sum + common(it, line), 0) * 4 + Math.min(marks.reduce((sum, m) => sum + common(it, m), 0), w * h) * 0.6 + others.reduce((sum, o) => sum + common(it, o), 0) * 0.6 + it.more;
  return spots.map((it) => [cost(it), it]).sort((a, b) => a[0] - b[0])[0][1];
}

export function tells(root, host = root, about = root) {
  if (!root) return () => {};
  const card = document.createElement('div');
  card.className = 'tl';
  card.hidden = true;
  card.setAttribute('aria-hidden', 'true'); // (who hears the page has heard these words already)
  card.innerHTML = '<div><p></p></div>';
  host.append(card);
  const it = { now: null, next: null, x: -1, y: -1, comes: 0, leaves: 0, out: 0, went: -Infinity, keys: false };
  const clear = (...names) => names.forEach((name) => { clearTimeout(it[name]); it[name] = 0; });

  const hides = () => {
    clear('comes', 'leaves'); it.next = null;
    if (!it.now) return;
    it.now = null; it.went = performance.now();
    card.classList.add('goes');
    it.out = setTimeout(() => { card.hidden = true; card.classList.remove('goes'); }, LEAVES);
  };
  const shows = (next) => {
    clear('comes', 'leaves', 'out');
    it.next = null;
    if (!next.el.isConnected) return;
    it.now = next;
    card.lastElementChild.lastElementChild.textContent = next.words;
    card.classList.remove('goes'); card.hidden = false;
    card.style.width = `${Math.round(Math.max(170, next.el.getBoundingClientRect().width))}px`; // (no wider than its picture, so it stays clear of what is beside it; and no wider than its words)
    card.style.width = `${Math.ceil(Math.min(card.offsetWidth, natural(card)))}px`;
    const own = host.getBoundingClientRect(); // (it lies in the page, which may itself be on its way: CLAUDE.md, rule 11)
    const { left, top, dx = 0, dy = 0 } = spot(next.el, card.offsetWidth, card.offsetHeight, about);
    Object.entries({ left: left - own.left, top: top - own.top, '--dx': dx, '--dy': dy }).forEach(([name, v]) => card.style.setProperty(name, `${Math.round(v)}px`));
    card.firstElementChild.getAnimations?.().forEach((a) => { a.cancel(); a.play(); });
  };
  const same = (a, b) => a && b && a.el === b.el && a.words === b.words;
  const arms = (next) => {
    clear('leaves');
    if (same(next, it.now) || same(next, it.next)) return;
    clear('comes');
    it.next = next;
    const warm = it.now || performance.now() - it.went < COOLS;
    it.comes = setTimeout(() => shows(next), warm ? WARM : REST);
  };
  const drops = () => {
    clear('comes'); it.next = null;
    if (it.now && !it.leaves) it.leaves = setTimeout(hides, GAP);
  };
  /** On its words, or on the way there: it takes no pointer (a click and the wheel go to what is under it), so this is by where it lies. */
  const onCard = (x, y) => { if (!it.now) return false; const r = card.getBoundingClientRect(); return x > r.left - 4 && x < r.right + 4 && y > r.top - AIR - 2 && y < r.bottom + AIR + 2; };

  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    if (event.clientX === it.x && event.clientY === it.y) return; // (what comes by under a pointer that rests isn't pointed at)
    [it.x, it.y] = [event.clientX, event.clientY];
    it.keys = false;
    if (onCard(it.x, it.y)) return void clear('leaves', 'comes');
    const next = pictureAt(event.target, root);
    if (next) arms(next); else drops();
  };
  const onLeave = (event) => { if (event.pointerType !== 'touch') drops(); };
  const onDown = (event) => { it.type = event.pointerType; if (event.pointerType !== 'touch') hides(); };
  const onTap = (event) => {
    if (it.type !== 'touch') return;
    const next = !event.target.closest('a, button, [data-is]') && pictureAt(event.target, root);
    const again = same(next, it.now);
    if (again || !next) hides(); else shows(next);
  };
  const onFocus = (event) => {
    const next = event.target.matches(':focus-visible') && event.target.matches(NAMED) && pictureAt(event.target, root);
    // (In a scrollytell its stop may still be on its way there.)
    if (next) { it.keys = true; clear('comes'); it.next = next; it.comes = setTimeout(() => shows(next), event.target.matches('.nfg-walk__told, .nfg-told') ? 500 : 60); } else if (it.keys) hides();
  };
  const onScroll = () => {
    if (it.keys && it.next) return;
    // (One had pointed at it while the page was still settling: then it waits for that, and looks again at what is under the pointer.)
    if (it.next && !it.now) { clearTimeout(it.comes); it.comes = setTimeout(() => { const next = pictureAt(document.elementFromPoint(it.x, it.y), root); it.next = null; if (next) shows(next); }, REST); return; }
    hides();
  };
  const onKey = (event) => {
    if (event.key === 'Tab' && stopping) root.querySelectorAll('[role="img"][aria-label], img[alt]:not([alt=""])').forEach((el) => { if (!el.closest(NOT) && !el.hasAttribute('tabindex')) { el.tabIndex = 0; el.dataset.stops = ''; } });
    if (event.key !== 'Escape' || !it.now) return;
    event.preventDefault();
    event.stopImmediatePropagation(); // (the page itself shuts on it: the next one is for that)
    hides();
  };
  const all = [[root, 'pointermove', onMove], [root, 'pointerleave', onLeave], [root, 'pointerdown', onDown], [root, 'click', onTap], [root, 'focusin', onFocus], [window, 'scroll', onScroll], [window, 'wheel', hides], [window, 'resize', hides], [window, 'blur', hides], [window, 'keydown', onKey]];
  all.forEach(([on, name, f]) => on.addEventListener(name, f, { capture: name !== 'pointerleave', passive: name !== 'keydown' }));
  return () => { clear('comes', 'leaves', 'out'); all.forEach(([on, name, f]) => on.removeEventListener(name, f, { capture: name !== 'pointerleave' })); card.remove(); };
}
tells.stops = (yes) => {
  if (yes === undefined) return stopping;
  stopping = yes;
  if (!yes) document.querySelectorAll('[data-stops]').forEach((el) => { el.removeAttribute('tabindex'); delete el.dataset.stops; });
  return yes;
};

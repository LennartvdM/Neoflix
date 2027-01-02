/**
 * What one points at takes a step forward (the owner, 2026-12-29: "a small upward position or scale (or both if balanced against each other) … just pure tactile"). One rule for every illustration on a page, also for those that come later: nothing has to be
 * said about it where a drawing is made.
 *
 * It grows from its foot, so up and larger are the same movement, and its lower edge never comes loose from the pointer (that would make it twitch there). The step is about as large for all of them in px, not in percent: a table of the week would jump
 * otherwise, and a face wouldn't move. What was filmed gets its own colours in the same movement (`[data-forward]`, figures.css), so there is one answer to pointing and not two.
 *
 *   const done = forward(root)
 *
 * Which piece: the drawing under the pointer; or the one that belongs to the line, the row or the link under it, if there is just one. If that is a card that cuts off what is outside it, the card. Only for a pointer that moves: what comes by under a resting one
 * while one scrolls stays where it is. A tap does it too, and the Tab key.
 */
const DRAWN = '.nfg svg, .trv-pg__draw svg, .trv-pic';
const ITEM = 'li, tr, dl > div, a, button';
const NOT = '.trv-pg__back, .nfg-walk__probe, [inert], .pk';
const STEP = { up: 9, wide: 20, most: 1.16 }; // px higher; px wider at most, and times as large at most
const UP = { duration: 260, easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)' }; // (a little past it and back)
const DOWN = { duration: 200, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' };
const SHADE = ['drop-shadow(0 0 0 rgba(40, 50, 130, 0))', 'drop-shadow(0 7px 7px rgba(40, 50, 130, 0.2))']; // (it comes loose from the paper)

const outermost = (el) => { let svg = el; while (svg.parentElement?.closest('svg')) svg = svg.parentElement.closest('svg'); return svg; };
const cuts = (el) => getComputedStyle(el).overflowX !== 'visible';

export function pieceAt(target, root) {
  if (!target?.closest || target.closest(NOT)) return null;
  let drawing = target.closest(DRAWN);
  if (drawing) drawing = outermost(drawing);
  else {
    const item = target.closest(ITEM);
    if (!item || !root.contains(item)) return null;
    const all = [...item.querySelectorAll(DRAWN)].filter((it) => outermost(it) === it && it.getClientRects().length);
    if (all.length !== 1) return null;
    [drawing] = all;
  }
  const card = drawing.parentElement.closest(ITEM);
  return card && root.contains(card) && cuts(card) ? card : drawing;
}

export function forward(root) {
  if (!root) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let [piece, x, y] = [null, -1, -1];

  const moves = (el, far, how) => {
    if (still.matches || !el.animate) return;
    const was = getComputedStyle(el);
    const k = 1 + (far - 1) * parseFloat(was.getPropertyValue('--forward') || 1); // (look.js: how far a step is)
    const from = was.scale === 'none' ? { scale: '1', translate: '0px 0px' } : { scale: was.scale, translate: was.translate };
    const over = cuts(el.parentElement) ? el.parentElement : null;
    const panel = over && el.getBoundingClientRect().bottom > over.getBoundingClientRect().bottom - 2 ? over : null; // (a scene that fills a panel grows from the foot of that, and there is no paper it could come loose from)
    if (!panel) from.filter = was.filter === 'none' ? SHADE[0] : was.filter;
    el.forward?.cancel();
    const [w, h] = panel ? [panel.clientWidth, panel.clientHeight] : [parseFloat(was.width), parseFloat(was.height)];
    const [ox, oy] = was.transformOrigin.split(' ').map(parseFloat);
    const to = k === 1 ? { scale: '1', translate: '0px 0px' } : { scale: `${k}`, translate: `${(w / 2 - ox) * (1 - k)}px ${(h - oy) * (1 - k)}px` };
    if (!panel) to.filter = SHADE[k === 1 ? 0 : 1];
    el.forward = el.animate([from, to], { ...how, fill: 'forwards' });
    if (k === 1) el.forward.onfinish = () => { el.forward.cancel(); el.forward = null; };
  };
  const holds = (next) => {
    if (next === piece) return;
    if (piece) { piece.removeAttribute('data-forward'); moves(piece, 1, DOWN); }
    piece = next;
    if (!piece) return;
    piece.setAttribute('data-forward', '');
    const { width, height } = piece.getBoundingClientRect();
    if (width && height) moves(piece, 1 + Math.min(STEP.up / height, STEP.wide / width, STEP.most - 1), UP);
  };

  const onOver = (event) => {
    if (event.pointerType === 'touch') return;
    const came = event.clientX !== x || event.clientY !== y;
    const next = pieceAt(event.target, root);
    if (came || next !== piece) holds(came ? next : null);
  };
  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    const rested = !piece && (event.clientX !== x || event.clientY !== y);
    [x, y] = [event.clientX, event.clientY];
    if (rested) holds(pieceAt(event.target, root));
  };
  const onLeave = (event) => { if (event.pointerType !== 'touch') holds(null); };
  const onTap = (event) => { if (event.pointerType === 'touch') holds(pieceAt(event.target, root)); };
  const onFocus = (event) => { if (event.target.matches(':focus-visible')) holds(pieceAt(event.target, root)); };

  const all = [['pointerover', onOver], ['pointermove', onMove], ['pointerleave', onLeave], ['click', onTap], ['focusin', onFocus]];
  all.forEach(([name, f]) => root.addEventListener(name, f, { passive: true }));
  return () => { holds(null); all.forEach(([name, f]) => root.removeEventListener(name, f)); };
}

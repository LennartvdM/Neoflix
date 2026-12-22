/**
 * The walk, kept while the reader is off reading a source on this site,
 * so that coming back finds the same station with the same depth, pile
 * and trail. In memory only: a reload starts from the address, as any
 * link does. Small on purpose: the whole site loads it (WalkCard.jsx),
 * not only the interface.
 */
let left = null;

/** `state` is the interface's own; `card` is what WalkCard shows: { tag, headline, to }. */
export function leaveWalk(state, card) {
  left = { state, card };
}
export const leftWalk = () => left;
export function endWalk() {
  left = null;
}

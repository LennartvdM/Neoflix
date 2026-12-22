/**
 * steady.js — when to put away what is being typed.
 *
 * Editors wait for a pause before they hand their text over. Waiting only
 * for a pause means that someone who writes on without one has nothing put
 * away at all, and a browser that stops takes all of it. So: after a pause,
 * and at the latest two seconds after the first letter not put away yet.
 */
const LONGEST = 2000;

/** Milliseconds to wait. `since`: when the first letter not put away was typed. */
export const waitFor = (pause, since, now = Date.now()) => Math.max(0, Math.min(pause, since + LONGEST - now));

/** The story's own order, and the picture of a page's place in it (travelling/site.js; the pictures: scripts/travelling-stills.mjs). */
import { QUESTIONS, STORY } from '../travelling/places.js';
export { homeOf, ORDER } from '../travelling/site.js';
export const placeAtHome = (home) => `travelling/places/${home.q != null ? QUESTIONS[home.q].slug : STORY[home.s].id}.webp`;

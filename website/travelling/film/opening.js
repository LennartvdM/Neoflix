/**
 * opening.js — the baked opening: what of the picture it is. (Opening.jsx plays it, scripts/travelling-opening.mjs makes it.)
 */
/** The part of the frame that is in it, from the middle, in heights of the frame (`tall`): everybody of the first scene, with their shadows. */
export const AREA = { left: -0.68, right: 0.82, top: -0.52, foot: 0.48 };
/** Seconds of the scene. If the film is not there by then it stands still until it is. */
export const LASTS = 16;
/** By this second everybody has come in. Until then nothing heavy is begun: a hitch shows most while they do. */
export const IN = 2.2;
/**
 * `tall`: how high the frame is in it, in px. `shown`: and how high it is on the screen, in px of the page (what is a px wide there, a drawn line, is as wide as the film
 * has it). `shadows`: the film's own on such a machine. More px than it is shown with, and packed closer: at the same number of bytes that is by far the cleaner edge,
 * for the colours of a video have only half its px (PERFORMANCE-LOG 21; the owner, 2026-12-27: "On page load the silhouette is grainy").
 */
export const SIZES = { phone: { tall: 720, crf: 38, shown: 266, shadows: 1024 }, wide: { tall: 1200, crf: 40, shown: 786, shadows: 2048 } };

/**
 * opening.js — the baked opening: what of the picture it is. (Opening.jsx plays it, scripts/travelling-opening.mjs makes it.)
 */
/** The part of the frame that is in it, from the middle, in heights of the frame (`tall`): everybody of the first scene, with their shadows. */
export const AREA = { left: -0.68, right: 0.82, top: -0.52, foot: 0.48 };
/** Seconds of the scene. If the film is not there by then it stands still until it is. */
export const LASTS = 16;
/** By this second everybody has come in. Until then nothing heavy is begun: a hitch shows most while they do. */
export const IN = 2.2;
/** `tall`: how high the frame is in it, in px. On a phone twice what it is there; a wide window is seldom slow, and gets one that is a little softer than the film. */
export const SIZES = { phone: { tall: 512, crf: 36 }, wide: { tall: 840, crf: 38 } };

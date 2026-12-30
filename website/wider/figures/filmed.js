/**
 * filmed.js — the colours of what is on a recording, in a drawing. The owner, 2026-12-29, of what was tried first (grey over it, then blue over it): "It looks like a colour blind mode rather than a muted
 * palette. If the hybrids are too difficult just do the muted parts in full site palette, that's less confusing." So at rest it is drawn in the colours all the rest of the site has, and it has its real ones
 * (travelling/film/palette.js) when one points at it: `--film`, 0 or 1 (figures.css, `.nfg-film`). Outside such a group it always has them.
 */
import { said } from '../../travelling/look.js';
import { PALE, REAL, edge as edgeOf, real as realOf } from '../../travelling/film/palette.js';

/** The line round it at rest. What isn't here: the ink all drawings have. */
const LINES = { doctor: '#5f76e6', nurse: '#1f9298', other: '#8b9ac2', guide: '#6c7aa8', learner: '#6f80d8', dark: '#66749f', fair: '#8292bd', gloves: '#1f9298', hat: '#1f9298', baby: '#8b9ac2', towel: '#8b9ac2', sheet: '#aebbdb', steel: '#8b9ac2', wood: '#7f90cf' };
const mixes = typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', 'color-mix(in srgb, red 50%, blue)');
const both = (warm, pale) => (mixes ? `color-mix(in srgb, ${warm} calc(var(--film, 1) * 100%), ${pale})` : warm);
const blend = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;

export const real = (name) => both(realOf(name), said(PALE[name]));
/** `k`: how much of its own colour is in the line (1: all of it). */
export const edge = (name, k = 0.64) => both(edgeOf(name, k), k <= 0.64 ? said(LINES[name] ?? '#8b9ac2') : blend(LINES[name] ?? '#8b9ac2', PALE[name], (k - 0.64) / 0.5));
export { REAL };

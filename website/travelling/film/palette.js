/**
 * palette.js — the colours of whatever is on film, for the film (footage.js) and for the figures on the pages alike.
 * Here, and nowhere else: of every thing what it is, and its colour in three degrees. `DEGREE` says which.
 *
 *   real('wall')     its colour, as it is on film
 */
/** 0 a little warmer, 1 warm and rich, 2 as far as it goes. */
export const DEGREE = 1;

export const REAL = {
  // ── who: the same people. The hue of their clothes is their own; it is cloth now, and they have a skin ──
  doctor: ['#7285d6', '#4c66b8', '#2f4c9e'],
  nurse: ['#62aaa8', '#2f8f86', '#137a6c'],
  other: ['#b9c2cf', '#a8b7bd', '#93a9ad'],
  guide: ['#8f8fb4', '#7b6f9e', '#69528c'],
  learner: ['#a3a9dc', '#8c8fc9', '#7a74b8'],
  family: ['#efe3d6', '#e2b184', '#d08a4e'],
  doctorSkin: ['#f3dccb', '#ecbf9d', '#e0a077'],
  nurseSkin: ['#e6cbb4', '#bf8b69', '#a96a42'],
  otherSkin: ['#f6e3d6', '#f2cdb0', '#eab38f'],
  guideSkin: ['#cfb09b', '#98674a', '#74462d'],
  learnerSkin: ['#eed3bd', '#dba981', '#c5895a'],
  familySkin: ['#f3dac8', '#e9b592', '#db9468'],
  dark: ['#6d5a5c', '#5b4038', '#4a2d22'],
  fair: ['#a08a76', '#80583c', '#6d4325'],
  grey: ['#c4c0bb', '#b9b0a6', '#aba094'],
  gown: ['#d3dfe2', '#b9d0d6', '#9fc1ca'], // of who is a patient there
  mask: ['#b4dade', '#a5d0d3', '#8cc4c6'],
  gloves: ['#74bccb', '#4fa6b8', '#2c91a8'],
  glovesThin: ['#e6e6dc', '#e2cdb0', '#dcb68c'], // drawn out: there is an arm in it
  // ── the child ──
  baby: ['#fbe3d9', '#f3bfa5', '#ee9f80'],
  towel: ['#f3e6c8', '#f2cf8d', '#eeb551'],
  hat: ['#a3c9b6', '#79b295', '#549a78'],
  heart: ['#fbe0a8', '#ffcf7a', '#ffba45'],
  // ── the room ──
  wall: ['#e2dcd6', '#e6d0ae', '#e8b77c'],
  low: ['#bdc0b8', '#93a487', '#718a62'],
  floor: ['#c9b9ac', '#ab815f', '#9f6136'],
  floorLit: ['#ddd0c6', '#cda681', '#c07c4e'], // where the floor is only what is behind everybody: no light of its own falls on it
  under: ['#f1ebe4', '#f7e8d3', '#f5dfbf'], // under words that stand in it: its floor, much lighter
  ceiling: ['#ece6de', '#f3dfbf', '#efcd9c'],
  white: ['#faf7f2', '#fdf3e2', '#fce9cb'],
  sheet: ['#f1ece4', '#f8ead0', '#f5ddb4'],
  wood: ['#c8a98e', '#b57a49', '#9a5a2a'],
  deepWood: ['#b0917a', '#965f38', '#7b431c'],
  steel: ['#c3bdb6', '#b8a996', '#a99178'],
  iron: ['#8b7f7c', '#75615a', '#60473c'],
  daylight: ['#f1ebe0', '#f4e7d0', '#f7dcae'],
  lamp: ['#fff6e6', '#ffefcd', '#ffe5b0'],
  sign: ['#f3d49b', '#ffc868', '#ffb537'],
  glass: ['#d3a06e', '#c98436', '#b9680f'], // brown jars, as there are at every chemist's
  leafLight: ['#a9e6c4', '#8fe3ae', '#74dc96'],
  leaf: ['#7fae92', '#4f8f68', '#2f7a4c'],
  berry: ['#cf8d86', '#c2604f', '#b23c2b'],
  straw: ['#ead7a6', '#e6bd64', '#dda630'],
  paper: ['#f7f2ea', '#fbf0dc', '#f9e4c0'],
  ink: ['#6b6580', '#54496b', '#463a5e'],
  rec: ['#e58a80', '#ee6a5a', '#f04a36'], // the light that says so
  screen: ['#557079', '#35535a', '#23424a'],
  shade: ['#8f7f86', '#7a5a52', '#6a4334'],
  // ── the light ──
  sun: ['#fff6ea', '#ffe9c8', '#ffdca8'],
  sky: ['#f6f3f2', '#fdeedd', '#ffe6c8'],
  ground: ['#bdb1ae', '#a88572', '#96684e'],
  cool: ['#dfe6f5', '#d3dcf2', '#c6d2ee'], // from the other side: what is warm is only warm beside something that is not
  air: ['#ece6e0', '#f3dfc4', '#efcfa4'], // what is far off
  line: ['#5b4a63', '#5a3a40', '#4c2a26'], // round things
};
export const real = (name) => REAL[name][DEGREE];
/** The line round it, where it is drawn flat (wider/figures): its own colour, a good deal deeper. */
export const edge = (name, k = 0.64) => `#${[1, 3, 5].map((i) => Math.round(parseInt(real(name).slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;

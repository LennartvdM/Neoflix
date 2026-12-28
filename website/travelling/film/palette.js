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
  family: ['#efe5dc', '#dcc0a6', '#cda582'],
  doctorSkin: ['#f7e4d8', '#f4d3bf', '#efc1a5'],
  nurseSkin: ['#f9e8df', '#f7dccd', '#f3ccb8'],
  otherSkin: ['#f7e5da', '#f5d6c1', '#f0c5a9'],
  guideSkin: ['#f6e2d4', '#f1cfb8', '#eabd9e'],
  colleagueSkin: ['#a5836f', '#7d5441', '#643e2d'], // one of them, and always the same one (footage.js)
  learnerSkin: ['#eed6c4', '#dfb394', '#cf9c78'],
  familySkin: ['#f6e1d3', '#f1ccb3', '#eab797'],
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
  wall: ['#e0dae2', '#cfc2d3', '#bba7c3'],
  low: ['#b5abbb', '#8c7896', '#6f5780'],
  floor: ['#c6b1a8', '#a87d66', '#965c42'],
  floorIn: ['#aaa8c2', '#807ea8', '#625f94'], // where they operate: the table is brown there, and brown on brown is nothing (the owner, 2026-12-28; and then: "floor should also be colder hue")
  floorLit: ['#d9cbc8', '#c39c89', '#b07a62'], // where the floor is only what is behind everybody: no light of its own falls on it
  under: ['#f5f1f5', '#f6eef3', '#f2e4ec'], // under words that stand in it: its floor, much lighter
  ceiling: ['#ebe6ec', '#e5dce8', '#dacbe0'],
  white: ['#faf8f6', '#fcf6ef', '#faeee1'],
  sheet: ['#f2ede8', '#f8eee0', '#f5e4cd'],
  wood: ['#c8a98e', '#b57a49', '#9a5a2a'],
  deepWood: ['#ab8f80', '#875a43', '#6e4029'],
  steel: ['#c1bbc4', '#b1a6b6', '#9d8da6'],
  iron: ['#857c89', '#695b72', '#554361'],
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
  shade: ['#8a7d92', '#675570', '#533e5f'],
  // ── the light ──
  sun: ['#fff8ef', '#fff0dc', '#ffe6c4'],
  sky: ['#f6f4f8', '#f5edf5', '#f1e2f0'],
  ground: ['#d3bfba', '#cfa898', '#bd8d78'], // what the brown floor gives back: with purple from below a face in the shade was grey
  cool: ['#dad9f2', '#c6c0e9', '#b0a5df'], // from the other side: what is warm is only warm beside something that is not
  air: ['#e8e3ea', '#dbcfdf', '#cab7d2'], // what is far off
  line: ['#574a66', '#4d3a5c', '#40294f'], // round things
};
export const real = (name) => REAL[name][DEGREE];
/** The line round it, where it is drawn flat (wider/figures): its own colour, a good deal deeper. */
export const edge = (name, k = 0.64) => `#${[1, 3, 5].map((i) => Math.round(parseInt(real(name).slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;

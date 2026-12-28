/** works.jsx — does it work: one study at a time, with what is weak about it (`tells` in wider/content/more.js, 'does-it-work'). A dot is one in a hundred, or one birth, or one recording; the text says which. */
import React from 'react';
import Walk from './Walk';
import { Bar, Bed, Dots, Paper, Says, Table, stage } from './stage';

const CAST = { bo: 'nurse', ada: 'doctor', you: 'other' };
/** `n` of a hundred, in ten by ten. */
const hundred = (is, x, n, says) => [[Dots, { key: `rest ${is} ${x} ${n}`, x, y: 82, n: 100 - n, from: n, wide: 10, pale: true }], [Dots, { is, key: `${is} ${x} ${n}`, x, y: 82, n, wide: 10, says }]];
const between = { you: [279, 'front', 'you', 0], ada: [524, 'front', 'with', -1] };
const Picture = stage(CAST, [
  { title: 'Leiden, in percent', who: between, things: [...hundred('before', 76, 63, 'before: 63 percent'), ...hundred('after', 322, 77, 'after: 77 percent')] },
  { title: 'The same study, birth by birth', who: { you: [106, 'front', 'you', 1], ada: [172, 'front', 'with', 1] }, things: [[Dots, { is: 'few', x: 60, y: 82, n: 42, wide: 10, says: 'before: 42 births' }], [Dots, { is: 'many', x: 256, y: 82, n: 170, wide: 17, says: 'after: 170 births' }]] },
  { title: 'Until they breathe well by themselves', who: { you: [500, 'front', 'you', -1], bo: [262, 'back', 'with', 0] }, things: [[Bar, { x: 40, y: 72, n: 196, most: 196, says: 'before: 196 seconds', pale: true }], [Bar, { is: 'sooner', x: 40, y: 124, n: 144, most: 196, says: 'after: 144 seconds' }], [Bed, { is: 'care', x: 230, y: 262, front: true }]] },
  { title: 'Nine months of weekly review', who: { you: [246, 'front', 'you', 0], ada: [312, 'front', 'with', 0] }, things: [[Dots, { is: 'first', x: 90, y: 112, n: 19, wide: 10, says: 'first half: 19' }], [Dots, { is: 'second', x: 318, y: 112, n: 19, wide: 10, says: 'second half: 19' }]] },
  { title: 'Adults with a cardiac arrest, in percent', who: between, things: [...hundred('was', 76, 26, 'before: 26 percent'), ...hundred('is', 322, 41, 'after: 41 percent')] },
  { title: 'And the babies?', who: { you: [160, 'back', 'you', 1], ada: [364, 'back', 'with', -1] }, things: [[Bed, { x: 262, y: 262, front: true }], [Says, { is: 'open', x: 262, y: 118 }]] },
  { title: 'Now, and after some months', who: { you: [118, 'front', 'you', 1], ada: [442, 'front', 'with', -1] }, things: [[Table, { x: 280, y: 300, wide: 236, front: true }], [Paper, { is: 'now', key: 'now', x: 234, y: 256, big: 1.9, front: true }], [Paper, { is: 'later', key: 'later', x: 326, y: 256, big: 1.9, front: true }]] },
]);
export const Works = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

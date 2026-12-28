/** mistake.jsx — something goes wrong while the camera is on: what happens then, for whoever is in the picture (`tells` in wider/content/more.js, 'a-mistake'). */
import React from 'react';
import Walk from './Walk';
import { Bed, Door, Dots, Paper, Phone, Says, Shows, Table, stage } from './stage';

const CAST = { court: 'office', legal: 'office', director: 'grey', t1: 'doctor', t2: 'nurse', t3: 'nurse', t4: 'doctor', bo: 'nurse', ada: 'doctor', you: 'other' };
const Picture = stage(CAST, [
  { title: 'The camera was on', who: { you: [206, 'back', 'you', 1], bo: [318, 'back', 'with', -1] }, things: [[Bed, { is: 'baby', x: 262, y: 262, front: true }], [Phone, { key: 'phone', x: 470, on: true }], [Table, { key: 'side', x: 88, y: 300, wide: 84, front: true }], [Paper, { is: 'report', x: 88, y: 264, big: 1.5, front: true }]] },
  { title: 'Who looks first', who: { you: [150, 'front', 'them', 1], bo: [214, 'front', 'them', 0.6], director: [470, 'front', 'director', -1] }, things: [[Shows, { x: 300, y: 128 }]] },
  { title: 'Somebody else', who: { you: [110, 'front', 'you', 1], court: [360, 'back', 'court', -0.4] }, things: [[Door, { x: 360, says: 'a court' }], [Says, { x: 294, y: 176 }]] },
  { title: 'Before anything is recorded', who: { you: [170, 'front', 'you', 1], legal: [360, 'back', 'legal', -0.4] }, things: [[Door, { x: 360, says: 'the legal department' }], [Paper, { is: 'four', x: 218, y: 286, big: 1.5, front: true }]] },
  { title: 'In the session', who: { ada: [70, 'front', 'chair', 1], you: [232, 'front', 'you', 0], bo: [298, 'front', 'team', 0], t1: [180, 'back', 'team', 0.4], t2: [246, 'back', 'team', 0.2], t3: [312, 'back', 'team', -0.2], t4: [378, 'back', 'team', -0.4] }, things: [[Shows, { x: 280, y: 104 }], [Says, { is: 'how', x: 108, y: 188 }]] },
  { title: '120 points in nine months', who: { you: [246, 'front', 'you', 0], bo: [314, 'front', 'with', 0] }, things: [[Dots, { is: 'most', x: 118, y: 78, n: 84 }], [Dots, { is: 'rest', x: 118, y: 78, n: 36, from: 84 }]] },
  { title: 'Your ward', who: { you: [110, 'front', 'you', 1], ada: [450, 'front', 'with', -1] }, things: [[Table, { key: 'table', x: 280, y: 300, wide: 236, front: true }], ...[['not', 208], ['told', 280], ['kept', 352]].map(([is, x]) => [Paper, { is, key: is, x, y: 256, big: 1.9, front: true }])] },
]);
export const Mistake = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

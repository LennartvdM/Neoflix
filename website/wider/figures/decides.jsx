/** decides.jsx — for a head of department: they come to you with a plan, and what is yours to do then (`tells` in wider/content/more.js, 'to-decide'). Here “you” are the head. */
import React from 'react';
import Walk from './Walk';
import { Bar, Clock, Door, Dots, Paper, Says, Table, stage } from './stage';

const CAST = { legal: 'office', it: 'office', t1: 'doctor', t2: 'nurse', t3: 'nurse', t4: 'doctor', cas: 'nurse', bo: 'nurse', ada: 'doctor', you: 'other' };
const Picture = stage(CAST, [
  { title: 'They come to you', who: { you: [420, 'front', 'you', -1], ada: [126, 'front', 'they', 1], bo: [192, 'front', 'they', 1], cas: [258, 'front', 'they', 1] }, things: [[Says, { is: 'plan', x: 232, y: 186, what: 'tells' }]] },
  { title: 'One session, in Leiden', who: { ada: [70, 'front', 'chairs', 1], you: [500, 'front', 'you', -1] }, things: [[Bar, { is: 'everybody', x: 40, y: 88, n: 8.5, most: 8.5, says: 'the seventeen who come, together: eight and a half hours' }], [Bar, { is: 'chair', x: 40, y: 148, n: 3, most: 8.5, says: 'the chair: two to three hours' }]] },
  { title: null, who: { you: [246, 'front', 'you', 0], ada: [312, 'front', 'with', 0] }, things: [[Dots, { says: '120 points in nine months', is: 'tips', x: 118, y: 78, n: 84 }], [Dots, { is: 'change', x: 118, y: 78, n: 10, from: 84 }], [Dots, { is: 'rest', x: 118, y: 78, n: 26, from: 94 }]] },
  { title: 'On paper', who: { you: [150, 'front', 'you', 1], ada: [410, 'front', 'with', -1], bo: [476, 'front', 'with', -1] }, things: [[Table, { key: 'table', x: 280, y: 300, wide: 150, front: true }], [Paper, { is: 'paper', x: 280, y: 256, big: 1.9, front: true }]] },
  { title: 'Doors that open sooner for you', who: { you: [96, 'front', 'you', 1], legal: [262, 'back', 'legal', -0.4], it: [410, 'back', 'it', -0.4] }, things: [[Door, { x: 262, says: 'legal and privacy' }], [Door, { x: 410, says: 'IT', key: 'door2' }]] },
  { title: 'In the roster', who: { you: [84, 'front', 'you', 1], t1: [220, 'back', 'team', 0], t2: [286, 'back', 'team', 0], t3: [352, 'back', 'team', 0], t4: [418, 'back', 'team', 0], ada: [220, 'front', 'team', 0], bo: [286, 'front', 'team', 0], cas: [352, 'front', 'team', 0] }, things: [[Clock, { is: 'time', half: true }], [Says, { is: 'say', x: 118, y: 188, what: 'tells' }]] },
  { title: 'After the trial', who: { you: [150, 'front', 'you', 1], ada: [410, 'front', 'they', -1], bo: [476, 'front', 'they', -1] }, things: [[Table, { key: 'table', x: 280, y: 300, wide: 150, front: true }], [Paper, { is: 'again', x: 280, y: 256, big: 1.9, front: true }]] },
]);
export const Decides = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

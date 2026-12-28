/** recorded.jsx — being recorded yourself, from the first question until the recording is gone (`tells` in wider/content/more.js, 'being-recorded'). “You” are in the picture. */
import React from 'react';
import Walk from './Walk';
import { Bed, Clock, Gone, Paper, Phone, Says, Shows, Table, stage } from './stage';

const CAST = { t1: 'doctor', t2: 'nurse', t3: 'nurse', t4: 'doctor', t5: 'nurse', bo: 'nurse', ada: 'doctor', you: 'other' };
const Picture = stage(CAST, [
  { title: 'Before the procedure', who: { ada: [196, 'front', 'asks', 1], you: [348, 'front', 'you', -1] }, things: [[Says, { is: 'question', x: 240, y: 186 }]] },
  { title: 'During the procedure', who: { you: [206, 'back', 'you', 1], bo: [318, 'back', 'with', -1] }, things: [[Bed, { x: 262, y: 262, front: true }], [Phone, { is: 'camera', x: 470, on: true }]] },
  { title: 'The first look', who: { you: [130, 'front', 'you', 1], bo: [196, 'back', 'others', 0.6], ada: [420, 'front', 'chair', -1] }, things: [[Shows, { x: 280, y: 286, small: true, front: true }]] },
  { title: 'Your answer', who: { you: [150, 'front', 'you', 1], bo: [410, 'front', 'others', -1], ada: [476, 'front', 'chair', -1] }, things: [[Shows, { is: 'shown', x: 280, y: 128 }]] },
  { title: 'In the session', who: { you: [150, 'front', 'you', 1], bo: [216, 'front', 'with', 0.5], ada: [70, 'front', 'chair', 1], t1: [196, 'back', 'team', 0.3], t2: [262, 'back', 'team', 0], t3: [328, 'back', 'team', -0.3], t4: [394, 'back', 'team', -0.4], t5: [344, 'front', 'team', -1] }, things: [[Shows, { x: 280, y: 104 }], [Clock, { half: true }], [Says, { is: 'tell', x: 120, y: 180, what: 'tells' }]] },
  { title: 'Afterwards', who: { you: [246, 'front', 'you', 0], ada: [312, 'front', 'with', 0] }, things: [[Gone, { is: 'gone', x: 280, y: 128 }]] },
  { title: 'If you’ve just been asked', who: { you: [150, 'front', 'you', 1], ada: [410, 'front', 'asks', -1] }, things: [[Table, { x: 280, y: 300, wide: 150, front: true }], [Paper, { is: 'list', x: 280, y: 256, big: 1.9, front: true }]] },
]);
export const Recorded = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

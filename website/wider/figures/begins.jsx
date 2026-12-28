/** begins.jsx — how to start, one step at a time: you, a few who go first, and then the others (`tells` in wider/content/more.js, 'how-to-begin'). */
import React from 'react';
import Walk from './Walk';
import { Bed, Clock, Cups, Door, Paper, Phone, Says, Shows, stage } from './stage';

const CAST = { head: 'office', privacy: 'office', it: 'office', t1: 'doctor', t2: 'nurse', t3: 'nurse', t4: 'doctor', t5: 'nurse', t6: 'doctor', cas: 'nurse', bo: 'nurse', ada: 'doctor', you: 'other' };
const bed = [Bed, { key: 'bed', is: 'procedure', x: 262, y: 262, front: true }];
const Picture = stage(CAST, [
  { title: 'A few who go first', who: { you: [150, 'front', 'you', 1], ada: [290, 'front', 'few', -1], bo: [366, 'front', 'few', -1], cas: [442, 'front', 'few', -1] }, things: [[Says, { is: 'ask', x: 196, y: 186 }]] },
  { title: 'The rest of the team', who: { you: [96, 'front', 'you', 1], ada: [180, 'front', 'few', 1], bo: [252, 'front', 'few', 1], cas: [324, 'front', 'few', 1], t1: [230, 'back', 'team', -1], t2: [296, 'back', 'team', -1], t3: [362, 'back', 'team', -1], t4: [428, 'back', 'team', -1], t5: [412, 'front', 'team', -1], t6: [484, 'front', 'team', -1] }, things: [[Says, { is: 'told', x: 130, y: 186, what: 'tells' }]] },
  { title: 'Outside the ward', who: { you: [60, 'front', 'you', 1], head: [150, 'back', 'head', 0], privacy: [290, 'back', 'privacy', 0], it: [430, 'back', 'it', 0] }, things: [[Door, { x: 150, says: 'management' }], [Door, { x: 290, says: 'privacy', key: 'door2' }], [Door, { x: 430, says: 'IT', key: 'door3' }]] },
  { title: 'Something ordinary', who: { ada: [206, 'back', 'team', 1], bo: [318, 'back', 'team', -1], you: [530, 'front', 'you', -1] }, things: [bed, [Phone, { key: 'phone', is: 'phone', x: 462 }]] },
  { title: 'The first recording', who: { ada: [206, 'back', 'them', 1], bo: [318, 'back', 'them', -1], cas: [120, 'front', 'them', 1], you: [530, 'front', 'you', -1] }, things: [bed, [Phone, { key: 'phone on', is: 'on', x: 462, on: true }]] },
  { title: 'The first look', who: { ada: [190, 'back', 'them', 0.4], bo: [360, 'back', 'them', -0.4], cas: [420, 'front', 'them', -1], you: [130, 'front', 'you', 1] }, things: [[Shows, { is: 'shown', x: 276, y: 286, small: true, front: true }]] },
  { title: 'The first session', who: { you: [70, 'front', 'you', 1], ada: [140, 'front', 'them', 1], bo: [206, 'front', 'them', 1], cas: [272, 'front', 'them', 0.4], t1: [120, 'back', 'team', 1], t2: [186, 'back', 'team', 1], t3: [374, 'back', 'team', -1], t4: [440, 'back', 'team', -1], t5: [340, 'front', 'team', -1], t6: [408, 'front', 'team', -1] }, things: [[Shows, { is: 'shown', x: 280, y: 104 }], [Clock, { is: 'time', half: true }]] },
  { title: 'Before they leave', who: { you: [84, 'front', 'you', 1], ada: [170, 'back', 'team', 0], t2: [250, 'back', 'team', 0], t1: [330, 'back', 'team', 0], t3: [410, 'back', 'team', 0], bo: [300, 'front', 'who', 0.6] }, things: [...[170, 250, 330, 410].map((x) => [Paper, { is: 'form', key: `form${x}`, x: x + 24, y: 216 }]), [Paper, { is: 'one', key: 'one', x: 338, y: 296, ticks: false, front: true }]] },
  { title: 'This week', who: { you: [206, 'front', 'you', 1], ada: [354, 'front', 'colleague', -1] }, things: [[Cups, { is: 'cups', x: 280, front: true }], [Says, { is: 'ask', x: 256, y: 190 }]] },
]);
export const Begins = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

/** takes.jsx — what a session takes, hour by hour, also the ones that aren't described (`tells` in wider/content/more.js, 'what-it-costs'). The bars all have one scale: eight and a half hours is the whole width. */
import React from 'react';
import { Head } from './people';
import Walk from './Walk';
import { Bar, Bed, Clock, Phone, Shows, stage } from './stage';

const CAST = { researcher: 'grey', t1: 'doctor', t2: 'nurse', t3: 'nurse', t4: 'doctor', t5: 'nurse', cas: 'nurse', bo: 'nurse', ada: 'doctor', you: 'other' };
/** Seventeen come to a session on average: eight in the room, and the other nine as heads behind them. */
const Behind = () => <>{Array.from({ length: 9 }, (_, n) => <Head key={n} x={130 + n * 41} y={152} k={0.6} as={n % 3 === 1 ? 'doctor' : n === 5 ? 'other' : 'nurse'} look={0} />)}</>;
const bar = (props) => [Bar, { x: 40, most: 8.5, ...props }];
const Picture = stage(CAST, [
  { title: 'For each session', who: { ada: [130, 'front', 'chair', 1], bo: [410, 'front', 'them', -1], cas: [476, 'front', 'them', -1] }, things: [bar({ is: 'hours', y: 88, n: 3, says: 'two to three hours' }), [Shows, { x: 280, y: 286, small: true, front: true }]] },
  { title: 'Every other week', who: { ada: [70, 'front', 'chair', 1], t1: [162, 'back', 'team', 0], t2: [228, 'back', 'team', 0], t3: [294, 'back', 'team', 0], t4: [360, 'back', 'team', 0], t5: [426, 'back', 'team', 0], you: [195, 'front', 'team', 0], bo: [261, 'front', 'team', 0], cas: [327, 'front', 'team', 0] }, things: [[Behind, { is: 'team' }], [Clock, { is: 'half', half: true }]] },
  { title: 'One session', who: { ada: [70, 'front', 'chair', 1], you: [500, 'front', 'you', -1] }, things: [bar({ is: 'together', y: 88, n: 8.5, says: 'seventeen times half an hour: eight and a half hours' }), bar({ is: 'alone', y: 148, n: 3, says: 'the chair: two to three hours' })] },
  { title: 'After the session', who: { ada: [150, 'front', 'group', 1], bo: [216, 'front', 'group', 0.6], t1: [282, 'front', 'group', -0.6], researcher: [450, 'front', 'researcher', -1] }, things: [bar({ is: 'unknown', y: 104, n: 5, says: 'how many hours isn’t described' })] },
  { title: 'To record with', who: { you: [500, 'front', 'you', -1], bo: [208, 'back', 'with', 0.4] }, things: [[Bed, { x: 160, y: 262, front: true }], [Phone, { is: 'phone', x: 430, on: true }]] },
  { title: 'While they’re in the session', who: { t3: [330, 'back', 'covers', -0.4] }, things: [[Bed, { is: 'beds', x: 150, y: 290, front: true }], [Bed, { is: 'beds', key: 'bed2', x: 330, y: 262, front: true }]] },
  { title: 'Six of you', who: { you: [130, 'front', 'few', 1], ada: [196, 'front', 'few', 0.6], bo: [262, 'front', 'few', 0.2], cas: [328, 'front', 'few', -0.2], t1: [394, 'front', 'few', -0.6], t2: [460, 'front', 'few', -1] }, things: [bar({ is: 'three', y: 88, n: 3, says: 'six times half an hour: three hours' }), bar({ is: 'alone', key: 'alone6', y: 148, n: 3, says: 'whoever chairs: two to three hours' })] },
]);
export const Takes = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Picture} />;

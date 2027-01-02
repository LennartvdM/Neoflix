/**
 * doodles.jsx — in the margin of the contents (/questions, content/in-short.js): what somebody would draw there while reading. The owner, 2027-01-02, about thirty scenes in thirty cards: "like giant buttons which clogs up the
 * structure, and they're interactive but not functional"; "more to the background, not faded, but poured into the concrete without fighting with the text [...] freed from any layout schemes"; and: "It should feel like doodles, but
 * I don't mean quality wise, more like the whimsical ways they're positioned".
 *
 * So: no frames, nothing to point at, no row and no size twice. They have the free strip beside the text to themselves and never come over it. One dotted line wanders through all of them, from the camera at the top to the pencil
 * that draws it, at the very end; it comes into every group and leaves it in the middle of the strip, so the groups can be as high as their text. What can be counted is a number of the page it is about.
 */
import React from 'react';
import { Child } from './child';
import { Bed, Hand, Lens, P, Says, Screen } from './glances';
import { Head, Person } from './people';
import { Back, LINE, Paper, Stroke } from './ranin';

const [BLUE, TEAL, SOFT, PALE] = ['var(--c-doctor)', 'var(--c-nurse)', 'var(--c-pen-soft)', 'var(--c-wash-light)'];
const Tick = ({ x, y, k = 1, c = TEAL }) => <Stroke d={`M${x - 5 * k} ${y} l${3.6 * k} ${3.8 * k} l${7 * k} ${-8 * k}`} w={2.7 * k} c={c} />;
/** A clock; `part`: how much of its hour is filled, in quarters. */
const Clock = ({ x, y, r = 9, part = 0, at = 90, c = BLUE }) => {
  const [a, b] = [Math.cos(((at - 90) * Math.PI) / 180), Math.sin(((at - 90) * Math.PI) / 180)];
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill="#fff" stroke={c} strokeWidth="1.7" />{part === 2 ? <path d={`M0 ${-r + 2.4} A${r - 2.4} ${r - 2.4} 0 0 1 0 ${r - 2.4} Z`} fill="var(--c-doctor-cap)" /> : <Stroke d={`M0 ${-r * 0.62} V0 L${a * r * 0.52} ${b * r * 0.52}`} w={1.7} c={c} />}</g>;
};
/** What somebody has in their head. */
const Thinks = ({ x, y, left, children }) => <g transform={`translate(${x} ${y})`}><rect x="-23" y="-16" width="46" height="31" rx="14" fill="#fff" stroke={LINE} strokeWidth="1.6" /><circle cx={left ? 13 : -13} cy="20" r="3" fill="#fff" stroke={LINE} strokeWidth="1.4" /><circle cx={left ? 18 : -18} cy="26.4" r="1.8" fill="#fff" stroke={LINE} strokeWidth="1.3" />{children}</g>;
/** A phone on a stand, that looks to the right (or the left: `d` -1). */
const Phone = ({ x, d = 1, y = 42 }) => <g><Stroke d={`M${x} ${y + 8} V74 M${x} 72 L${x - 11} 92 M${x} 72 L${x + 11} 92 M${x} 72 V90`} w={2.9} /><path d={`M${x + 4 * d} ${y} L${x + 40 * d} ${y - 9} V${y + 27} Z`} fill={BLUE} opacity="0.1" /><g transform={`translate(${x} ${y}) rotate(${6 * d})`}><rect x="-5.5" y="-13" width="11" height="26" rx="3" fill="var(--c-pen-dark)" /><circle cx={2.4 * d} cy="-8" r="1.9" fill="var(--c-nurse-light)" /></g></g>;
const Spot = ({ x, y, r, full, c = TEAL }) => <circle cx={x} cy={y} r={r} fill={full ? c : '#fff'} stroke={c} strokeWidth="1.3" />;
const grid = (many, across) => Array.from({ length: many }, (_, n) => [n % across, Math.floor(n / across), n]);

/** One of them: `x` in percent of the strip, `y` and `w` in pixels (smaller where the strip is narrow: `--doodle`, page.css), `r` how far it leans; `box`: what one sees of its drawing. */
const At = ({ x, y, w, r = 0, box, children }) => <svg className="nfg-doodle" viewBox={box.join(' ')} aria-hidden="true" style={{ left: `${x}%`, top: y, width: `calc(${w}px * var(--doodle, 1))`, rotate: `${r}deg` }}>{children}</svg>;
/** The line, in a field of 100 by 100 that is as large as the strip. In and out at (50, 0) and (50, 100). */
const Wanders = ({ d }) => <svg className="nfg-wanders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={d} fill="none" stroke="var(--c-pen-pale)" strokeWidth="2.4" strokeDasharray="0.1 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
const Note = ({ x, y, turn, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><Paper x={0} y={0} w={22} h={27} turn={turn} /></g>;

const DOODLES = {
  // It is recorded, looked at with others, and something is changed: and round again.
  top: (<>
    <Wanders d="M14 15 C40 2 96 6 88 30 C82 44 10 36 14 56 C18 70 92 60 84 78 C78 92 50 86 50 100" />
    <At x={0} y={18} w={74} r={-5} box={[6, 22, 76, 74]}><Phone x={24} /></At>
    <At x={34} y={66} w={232} r={3} box={[40, 20, 152, 78]}><Bed x={88} /><P x={142} as="nurse" look={-0.8} k={0.94} /></At>
    <At x={2} y={252} w={176} r={-4} box={[20, -2, 160, 122]}><Screen x={100} y={32} /><Back x={62} y={86} k={0.66} as="doctor" /><Back x={104} y={84} k={0.72} as="guide" /><Back x={146} y={87} k={0.62} as="nurse" /></At>
    <At x={56} y={452} w={150} r={6} box={[6, 10, 128, 86]}><P x={34} as="doctor" look={0.8} k={0.98} hands={[[-22.4, -18.7]]} /><Note x={82} y={46} turn={9} k={1.7} /><Tick x={82} y={54} k={1.3} /><Hand x={61} y={62} as="doctor" /></At>
  </>),
  'Before you begin': (<>
    <Wanders d="M50 0 C50 14 8 16 12 36 C16 58 96 40 90 66 C86 84 50 82 50 100" />
    <At x={4} y={30} w={118} r={-7} box={[4, 0, 86, 96]}><P x={34} as="doctor" look={0.7} k={0.84} /><Thinks x={64} y={20}><Clock x={0} y={-0.6} r={10.4} at={40} /></Thinks></At>
    <At x={60} y={66} w={104} r={8} box={[104, 0, 90, 96]}><P x={164} as="nurse" look={-0.7} k={0.8} /><Thinks left x={134} y={24}><Clock x={0} y={-0.6} r={10.4} at={230} c={TEAL} /></Thinks></At>
    <At x={18} y={196} w={226} r={0} box={[0, 0, 226, 78]}>{[[14, 62], [33, 63], [24, 46], [52, 64], [44, 47], [71, 63], [92, 60], [116, 63], [146, 52], [178, 60]].map(([x, y], n) => <Clock key={x} x={x} y={y} r={8.6} at={40 + n * 47} />)}</At>
  </>),
  Record: (<>
    <Wanders d="M50 0 C50 10 94 10 90 24 C84 42 6 30 10 50 C14 68 94 58 88 78 C84 92 50 88 50 100" />
    <At x={66} y={26} w={124} r={-9} box={[110, 0, 92, 96]}><P x={164} as="nurse" look={-0.8} k={1} /><Says left x={130} y={24} k={1.15} is="yes" /></At>
    <At x={10} y={196} w={148} r={-3} box={[4, 16, 108, 80]}><P x={34} as="parent" look={0.7} k={0.84} /><P x={74} as="partner" look={0.5} k={0.8} /><Note x={102} y={62} turn={-8} /></At>
    <At x={64} y={286} w={118} r={6} box={[0, 0, 96, 102]}><g transform="rotate(-24 34 22)"><Screen x={34} y={24} k={0.52} /></g><path d="M16 52 h44 l-5 40 h-34 z" fill={PALE} stroke={LINE} strokeWidth="2" strokeLinejoin="round" /><Stroke d="M27 60 l2 24 M38 60 v24 M49 60 l-2 24" w={2} c={SOFT} /><g transform="rotate(-66 72 78)"><Stroke d="M54 84 h42 M70 79 h10" w={2.8} /></g></At>
  </>),
  Reflect: (<>
    <Wanders d="M50 0 C50 12 6 10 10 28 C14 44 92 34 88 54 C84 72 12 64 20 82 C26 94 50 90 50 100" />
    <At x={22} y={10} w={196} r={4} box={[18, -2, 164, 112]}><Screen x={100} y={34} k={1.1} /><Back x={74} y={84} k={0.62} as="doctor" /><Back x={124} y={82} k={0.7} as="guide" /></At>
    <At x={2} y={186} w={60} r={-12} box={[-16, -16, 32, 32]}><Clock x={0} y={0} r={13} part={2} /></At>
    <At x={36} y={236} w={222} r={-3} box={[0, 26, 196, 70]}>{[['nurse', 26, 0.62, 0.6], ['doctor', 58, 0.8, 0.3], ['other', 94, 0.58, -0.4], ['nurse', 126, 0.86, -0.6], ['doctor', 164, 0.66, -0.8]].map(([as, x, k, look]) => <P key={x} x={x} as={as} k={k} look={look} hands={[]} />)}</At>
    <At x={4} y={404} w={122} r={7} box={[0, 6, 112, 90]}><P x={30} as="guide" look={0.8} k={0.98} /><text x="82" y="62" textAnchor="middle" fontFamily="var(--display)" fontSize="56" fontWeight="500" fill="var(--c-doctor-cap)">§</text></At>
  </>),
  // What one of them found goes round.
  Refine: (<>
    <Wanders d="M50 0 C50 10 8 8 8 26 C8 48 60 34 90 56 C100 68 90 84 70 86 C54 88 50 92 50 100" />
    <At x={0} y={14} w={112} r={-8} box={[6, 16, 66, 82]}><P x={34} as="doctor" look={0.8} k={1} hands={[[-22.4, -18.7], [25, -44]]} /></At>
    <At x={34} y={36} w={176} r={0} box={[0, 0, 176, 150]}><Note x={18} y={20} turn={-14} /><Note x={62} y={48} turn={12} k={1.16} /><Note x={96} y={28} turn={38} k={0.8} /><Note x={120} y={90} turn={-22} k={1.3} /><Note x={158} y={126} turn={16} /></At>
    <At x={58} y={196} w={138} r={5} box={[118, 8, 82, 90]}><P x={162} as="nurse" look={-0.8} k={1.06} hands={[[-25, -50], [22.4, -18.7]]} /></At>
    <At x={4} y={218} w={78} r={-10} box={[-30, -40, 60, 74]}><rect x="-27" y="-32" width="54" height="64" rx="5" fill={PALE} stroke={LINE} strokeWidth="1.9" /><path d="M-26 -17 V-27 Q-26 -31 -22 -31 H22 Q26 -31 26 -27 V-17 Z" fill="var(--c-doctor-pale)" /><Stroke d="M-13 -37 v9 M13 -37 v9" w={3} />{grid(12, 4).map(([i, j, n]) => <rect key={n} x={-20.5 + i * 11} y={-10 + j * 13} width="8" height="9" rx="2" fill={n < 7 ? 'var(--c-doctor-cap)' : 'var(--c-none)'} />)}</At>
  </>),
  'Your own unit': (<>
    <Wanders d="M50 0 C50 16 92 10 88 30 C84 50 8 40 14 62 C18 80 50 76 50 100" />
    <At x={26} y={16} w={210} r={-2} box={[6, 14, 172, 84]}><P x={30} as="doctor" look={0.7} k={0.76} /><P x={64} as="nurse" look={0.7} k={0.94} /><Phone x={104} y={38} d={1} /><P x={154} as="other" look={-0.7} k={0.86} /></At>
    <At x={2} y={190} w={190} r={-9} box={[38, 34, 124, 62]}><Stroke d="M66 76 V86 M138 76 V86" w={3.4} /><circle cx="66" cy="88" r="4" fill={PALE} stroke={LINE} strokeWidth="1.8" /><circle cx="138" cy="88" r="4" fill={PALE} stroke={LINE} strokeWidth="1.8" /><rect x="46" y="68" width="112" height="9" rx="4.5" fill={PALE} stroke={LINE} strokeWidth="1.6" /><path d="M78 68 Q80 52 96 52 H134 Q150 54 153 68 Z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" /><g transform="rotate(-82 66 54)"><Head x={66} y={54} k={0.56} as="parent" look={0.5} /></g></At>
    <At x={84} y={196} w={104} r={-24} box={[140, 12, 72, 84]}><P x={176} as="guide" look={-0.8} k={1} /></At>
  </>),
  // On top of everything that was known up to October 2021; under it the nineteen differences, of which seven led to something.
  'What it rests on': (<>
    <Wanders d="M50 0 C50 12 10 12 12 30 C14 46 90 36 88 56 C86 76 18 66 24 84 C28 94 50 92 50 100" />
    <At x={30} y={12} w={178} r={2} box={[20, -8, 160, 176]}>{[[96, 156, 2], [90, 142, -3], [100, 128, 4], [93, 114, -2], [98, 100, 3]].map(([x, y, turn]) => <g key={y} transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-52" y="-7" width="104" height="14" rx="3" fill={PALE} stroke={LINE} strokeWidth="1.7" /><Stroke d="M-44 -2 h60 M-44 3 h38" w={1.8} c={SOFT} /></g>)}<P x={84} y={92} as="other" look={0.8} k={1} hands={[[-22.4, -18.7]]} /><Stroke d="M112 62 L128 46" w={5} /><circle cx="141" cy="32" r="17" fill={PALE} stroke={LINE} strokeWidth="3.8" /><Hand x={110} y={64} as="other" /></At>
    <At x={10} y={300} w={206} r={-6} box={[0, 0, 170, 82]}>{grid(19, 19).map(([, , n]) => <Spot key={n} x={9 + n * 8.5} y={[64, 42, 60, 24, 50, 70, 34, 58, 72, 44, 66, 30, 54, 72, 40, 62, 48, 70, 56][n]} r={5} full={[1, 3, 6, 9, 11, 14, 16].includes(n)} />)}</At>
  </>),
  // Here the line ends, with whoever draws it. Half of them is there.
  'About this site': (<>
    <Wanders d="M50 0 C50 12 96 8 92 26 C88 42 62 38 68 56" />
    <At x={6} y={20} w={128} r={-3} box={[64, 2, 84, 96]}><svg x="58" y="0" width="42" height="96" viewBox="58 0 42 96"><Person x={100} y={90} k={1.12} as="nurse" look={0.4} hands={[[-22.4, -18.7]]} /></svg><svg x="100" y="0" width="46" height="96" viewBox="100 0 46 96"><g className="nfg-sh-lines"><Person x={100} y={90} k={1.12} as="nurse" look={0.4} /></g></svg></At>
    {/* (its point is where the line ends, in percent both, however high the group is) */}
    <At x={68} y="56%" w={54} box={[0, 0, 30, 1]}><g transform="rotate(38)"><path d="M0 0 L-4.6 -11 V-36 H4.6 V-11 Z" fill={PALE} stroke={LINE} strokeWidth="1.7" strokeLinejoin="round" /><path d="M0 0 L-2 -5 H2 Z" fill={BLUE} /><rect x="-4.6" y="-41" width="9.2" height="6" rx="2" fill="var(--c-doctor-cap)" stroke={LINE} strokeWidth="1.5" /></g></At>
  </>),
};
/** And what has strayed: beside the name of a group, or on the rule under the search. They stand on a line of the page, at the end of what is there. */
const STRAY = {
  rule: [[0, 20, 200, 77], 118, 0, <><P x={34} as="nurse" look={0.8} k={0.92} /><Bed x={104} /><P x={176} as="other" look={-0.2} k={0.66} /></>],
  'Before you begin': [[-11, -11, 22, 22], 24, 14, <Clock x={0} y={0} r={9.4} at={250} />],
  Record: [[-15, -12, 30, 24], 36, -11, <Lens x={0} y={0} />],
  Reflect: [[-27, -30, 74, 78], 50, -3, <><Back x={0} y={0} k={1} as="doctor" /><Back x={30} y={20} k={0.62} as="nurse" /></>],
  Refine: [[-15, -18, 30, 36], 27, 17, <Note x={0} y={0} turn={0} />],
  'What it rests on': [[-42, -21, 80, 34], 72, 0, <Child />],
};
export const Stray = ({ part }) => { const it = STRAY[part.name]; return it ? <svg viewBox={it[0].join(' ')} aria-hidden="true" style={{ width: it[1], rotate: `${it[2]}deg` }}>{it[3]}</svg> : null; };
export const Doodles = ({ part }) => DOODLES[part.name] || null;

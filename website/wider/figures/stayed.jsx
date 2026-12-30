/**
 * stayed.jsx — six things Leiden and Vienna do differently and went on doing (Watching together with another unit): what one would see in either room, side by side, with the table's own words under it.
 * No arrow, no tick and one colour for both: nobody is right here either.
 */
import React from 'react';

const [SKIN, INK, INDIGO, TEAL, PALE] = ['var(--c-wash-white)', 'var(--c-senior)', 'var(--c-doctor)', 'var(--c-nurse)', 'var(--c-none)'];
const Path = ({ d, w = 1.8, c = INK, f = 'none', ...more }) => <path d={d} fill={f} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...more} />;
/** A thick stroke with an outline: an arm, a tube, a finger. */
const Thick = ({ d, w, c = INK, f = SKIN }) => <><Path d={d} w={w + 3} c={c} /><Path d={d} w={w} c={f} /></>;

/** From close by: a cheek, the tube, and what holds it. */
const Cheek = ({ children }) => <><circle cx="52" cy="66" r="50" fill={SKIN} stroke={INK} strokeWidth="1.8" /><path d="M12 36 A50 50 0 0 1 92 36 Q52 14 12 36 Z" fill="var(--c-nurse-light)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><Thick d="M52 63 C62 60 78 58 114 44" w={5.6} c={TEAL} f="#fff" />{children}</>;
const Stitches = () => <Cheek><Path d="M61 50 L64 70 M69 48 L72 68" w={2} c={INDIGO} /><Path d="M64 70 q3 5 8 -2 M72 68 l6 5 M72 68 l1 7" w={1.6} c={INDIGO} /></Cheek>;
const Strips = () => <Cheek><g stroke={INDIGO} strokeWidth="1.5" fill="var(--c-doctor-pale)"><rect x="-19" y="-5" width="38" height="10" rx="2.5" transform="translate(59 61) rotate(58)" /><rect x="-19" y="-5" width="38" height="10" rx="2.5" transform="translate(74 58) rotate(82)" /></g></Cheek>;

const Syringe = ({ y, milk }) => (
  <g transform={`translate(0 ${y})`}>
    <Path d="M92 0 H108" w={2} /><path d="M84 -4 H92 V4 H84 Z" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <rect x="34" y="-9" width="50" height="18" rx="3" fill="#fff" stroke={INK} strokeWidth="1.8" /><rect x="48" y="-7.6" width="34.6" height="15.2" rx="2" fill={milk ? 'var(--c-rule)' : 'var(--c-nurse-pale)'} /><Path d="M56 -8 v5 M64 -8 v5 M72 -8 v5" w={1.4} />
    <Path d="M47 -7 V7" w={3.4} c={INDIGO} /><Path d="M47 0 H18 M18 -7 V7 M34 -13 V13" w={2.4} />
  </g>
);
/** A small arm that is lifted by a finger, and hangs. */
const Tone = ({ x = 0 }) => (
  <g transform={`translate(${x} 0)`}>
    <Thick d="M2 66 C10 48 18 36 30 32 C40 29 45 34 47 42" w={12} />
    {['M42 51 L40 60', 'M46.5 53 L46 64', 'M51 52 L52.4 62.6', 'M54.6 48 L58.6 55'].map((d) => <Thick key={d} d={d} w={3.4} />)}<ellipse cx="48" cy="46" rx="8" ry="8.6" fill={SKIN} stroke={INK} strokeWidth="1.6" /><path d="M41.4 38 Q46 34 52.6 40 L50 50 H43 Z" fill={SKIN} />
    <Thick d="M82 -6 L58 18" w={21} c={TEAL} f="var(--c-nurse-glove)" /><Thick d="M60 17 L36 41" w={10.5} c={TEAL} f="var(--c-nurse-light)" />
  </g>
);
const Foot = () => <g transform="translate(5 4)"><path d="M82 66 C78 52 77 42 80 34 C83 27 97 27 100 34 C104 44 100 56 100 66 Q91 73 82 66 Z" fill={SKIN} stroke={INK} strokeWidth="1.8" />{[[80, 27, 4.6], [87, 23.4, 3.5], [93, 23.6, 3.2], [98.4, 26, 2.9], [102.4, 30, 2.6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={SKIN} stroke={INK} strokeWidth="1.6" />)}<Path d="M91 60 C89 52 90 46 94 40" w={2} c={TEAL} strokeDasharray="1 4.4" /></g>;

const Stand = ({ bag }) => <><Path d="M60 12 V70 M46 72 H74 M60 12 H78 M78 12 v5" w={2.4} />{bag ? <><path d="M69 18 H87 L89 44 Q78 50 67 44 Z" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><path d="M68.3 29 H87.8 L89 44 Q78 50 67 44 Z" fill="var(--c-nurse-pale)" /><Path d="M78 48 V58 Q78 68 94 68 H114" w={1.8} c={TEAL} /></> : null}</>;

const Palm = () => <><Thick d="M4 48 H46" w={19} /><path d="M44 38 C54 34 66 36 68 46 C69 56 58 62 44 58 Z" fill={SKIN} stroke={INK} strokeWidth="1.8" />{['M65 41 L77 37', 'M67 46 L80 45', 'M66 51 L78 53', 'M62 56 L72 61', 'M54 38 L60 28'].map((d) => <Thick key={d} d={d} w={4.6} />)}<path d="M40 39.4 H50 V57 H40 Z" fill={SKIN} /></>;
const InField = () => <><path d="M26 18 H112 L116 72 H20 Z" fill="var(--c-nurse-pale)" stroke={TEAL} strokeWidth="1.5" strokeLinejoin="round" /><Palm /></>;
const InBag = () => <><path d="M22 18 H112 L116 72 H16 Z" fill={PALE} stroke="var(--c-pen-light)" strokeWidth="1.5" strokeLinejoin="round" /><Palm /><path d="M34 32 C54 22 92 20 98 34 C102 46 100 62 92 66 C76 72 50 70 34 64 Z" fill="var(--c-nurse-pale)" fillOpacity="0.5" stroke={TEAL} strokeWidth="1.8" /><Path d="M32 30 V66" w={4} c={TEAL} /><Path d="M58 29 q14 -3 28 1" w={2} c="#fff" /></>;

const Watch = ({ min }) => <><Path d="M60 8 V14 M53 7 H67 M83 20 l4 -4" w={3.4} /><circle cx="60" cy="43" r="28.5" fill="#fff" stroke={INK} strokeWidth="2" />{[0, 90, 180, 270].map((r) => <Path key={r} d="M60 18.5 v3.4" w={1.8} transform={`rotate(${r} 60 43)`} />)}<text x="60" y="52.4" textAnchor="middle">{min}</text></>;

const PAIRS = [
  [<Stitches />, <Strips />],
  [<Syringe y={39} milk />, <><Syringe y={24} /><Syringe y={55} /></>],
  [<g transform="translate(4 0)"><Tone /><Foot /></g>, <Tone x={26} />],
  [<Stand bag />, <Stand />],
  [<InField />, <InBag />],
  [<Watch min={3} />, <Watch min={2} />],
];
const Shot = ({ children }) => <svg viewBox="0 0 120 78" aria-hidden="true">{children}</svg>;
export const Stayed = ({ part, line }) => (
  <div className="nfg-stayed-of">
    <ol>
      {part.rows.map(([what, leiden, vienna], n) => (
        <li key={what}>
          <h3>{what}</h3>
          {[[part.heads[1], leiden], [part.heads[2], vienna]].map(([unit, does], k) => <div key={unit}><Shot>{PAIRS[n][k]}</Shot><b>{unit}</b><p>{line(does)}</p></div>)}
        </li>
      ))}
    </ol>
  </div>
);

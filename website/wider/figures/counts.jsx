/** counts.jsx — small counts beside a text that says them: a mark for each, and never more certain than the text. */
import React from 'react';

/** One row of dots: so many of them full. */
export const Dots = ({ many, of = many, as, columns = 11 }) => <svg aria-hidden="true" viewBox={`0 0 ${columns * 15} 15`} className={as}>{Array.from({ length: of }, (_, n) => <circle key={n} cx={7.5 + n * 15} cy="7.5" r="5" className={n < many ? 'full' : 'open'} />)}</svg>;
const Marks = ({ kinds, columns = 13, name, head }) => {
  let n = 0;
  return (
    <div className="nfg-count">
      <span role="img" aria-label={name} style={{ '--columns': columns }}>{kinds.flatMap(([kind, many]) => Array.from({ length: many }, () => { n += 1; return <i key={n} className={kind} style={{ '--n': n }} />; }))}</span>
      {head ? <p aria-hidden="true">{head}</p> : null}
      <ul aria-hidden="true">{kinds.filter(([, , says]) => says).map(([kind, , says]) => <li key={kind}><i className={kind} />{says}</li>)}</ul>
    </div>
  );
};
/** 139 mothers and 26 of the staff, a small head each: the mothers have their hair in a bun, the staff a cap with its ends. One of each wasn't comfortable with it; the last ones didn't answer, and of them there is only an outline.
 *  Holm-Hansen 2022, table 2: 26 + 100, 1 and 12 of 139; 10 + 14, 1 and 1 of 26. */
const Heads = ({ many, yes, cap }) => (
  <svg viewBox={`0 0 220 ${Math.ceil(many / 12) * 17.6 + 4}`} aria-hidden="true">
    {Array.from({ length: many }, (_, n) => {
      const [x, y, as] = [11 + (n % 12) * 18, 14 + Math.floor(n / 12) * 17.6, n === yes ? 'one' : 'hair'];
      return n > yes ? <circle key={n} cx={x} cy={y} r="6.4" fill="none" stroke="var(--c-pen-light)" strokeWidth="1.3" strokeDasharray="2 2.6" />
        : <g key={n} transform={`translate(${x} ${y})`}>{cap ? <path d="M-5 1 L-9 1.6 M-5 1 L-8.2 4.6" strokeWidth="2" strokeLinecap="round" className={`${as} end`} /> : <circle cx="2.4" cy="-6.6" r="2.7" className={as} />}<circle r="6.4" className={as} /><path d="M-5.6 -1.6 Q0 -3.4 5.2 -3 A6 6 0 0 1 -2.6 5.4 A6 6 0 0 1 -5.6 -1.6 Z" fill="#fff" /><circle r="6.4" className="round" /></g>;
    })}
  </svg>
);
const Asked = ({ who, many, yes, cap }) => (
  <>
    <p><b>{many}</b> {who}</p>
    <Heads many={many} yes={yes} cap={cap} />
    <ul><li><i className="hair" />{yes} comfortable</li><li><i className="one" />1 wasn’t</li><li><i className="none" />{many - yes - 1} didn’t answer</li></ul>
  </>
);
export const Pemba = () => (
  <div className="nfg-count nfg-mothers" role="img" aria-label="Of the 139 mothers who had agreed to it, 126 were comfortable with it, one wasn’t and twelve didn’t answer. Of the 26 staff, 24 were comfortable with it, one wasn’t and one didn’t answer.">
    <Asked who="mothers, on the camera" many={139} yes={126} />
    <Asked who="staff, on the camera" many={26} yes={24} cap />
  </div>
);
/** How much longer, from dark to light: counted in the table of the paper (Olson 2022, case report form vs. video review). At least a quarter longer in 27, the five of at least twice as long among them; longer in 44. */
export const Stopwatch = () => (
  <Marks columns={8} head="48 times: how long on the recording, against what was written down"
    name="48 times that were written down and also timed on the recording. In five it took at least twice as long on the recording, in 22 more at least a quarter longer, in 17 longer by less than that, and in four shorter."
    kinds={[['twice', 5, '5 at least twice as long'], ['yes', 22, '22 others at least a quarter longer'], ['bit', 17, '17 a little longer'], ['no', 4, '4 shorter']]} />
);
/** Ten centres in three rows, for the 221 of the survey (Ellis 1999, the summary: 20 percent recorded, 10 had given it up, 70 never had), and under each row what they ran into, or expected to. The percentages are the paper's own, and its summary doesn't say of whom: all the centres in that row, or only those with problems;
 *  a bar goes to the full width at 100. In front of the two stands a camera, in front of the one the camera that was given up, under a cloth with a plant on it. */
const Centre = () => <><path d="M-16 0 V-34 Q-16 -37 -13 -37 H13 Q16 -37 16 -34 V0 Z" fill="var(--c-wash-light)" stroke="var(--c-pen-light)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M-5 0 V-10 H5 V0" fill="#fff" stroke="var(--c-pen-light)" strokeWidth="1.4" strokeLinejoin="round" /><path d="M0 -31 V-21 M-5 -26 H5" stroke="var(--c-doctor-cap)" strokeWidth="2.6" strokeLinecap="round" /></>;
const Legs = () => <path d="M0 -20 L-6.5 0 M0 -20 L6.5 0 M0 -20 V-2" fill="none" stroke="var(--c-pen)" strokeWidth="1.8" strokeLinecap="round" />;
const Filming = () => <><Legs /><rect x="-9" y="-32" width="18" height="12" rx="3" fill="#fff" stroke="var(--c-pen)" strokeWidth="1.6" /><path d="M9 -28.5 L15 -31 V-21 L9 -23.5 Z" fill="var(--c-doctor-light)" stroke="var(--c-pen)" strokeWidth="1.4" strokeLinejoin="round" /><circle cx="-3" cy="-26" r="2.4" fill="var(--c-nurse)" /></>;
const Covered = () => (
  <g transform="scale(0.56)">
    <path d="M0 -36 L-11 0 M0 -36 L11 0 M0 -36 V-4" fill="none" stroke="var(--c-pen)" strokeWidth="3" strokeLinecap="round" />
    <path d="M-18 -60 Q0 -65 18 -60 L21 -22 Q16 -27 11 -21 Q5 -27 0 -21 Q-6 -27 -11 -21 Q-16 -27 -21 -22 Z" fill="var(--c-nurse-light)" stroke="var(--c-nurse)" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M-6 -72 H6 L4.4 -62 H-4.4 Z" fill="#fff" stroke="var(--c-pen)" strokeWidth="2" strokeLinejoin="round" /><path d="M0 -72 V-80 M0 -76 Q-8 -78 -8 -85 Q0 -85 0 -77 M0 -78 Q7 -81 7 -88 Q0 -87 0 -79" fill="var(--c-nurse-glove)" stroke="var(--c-nurse)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
  </g>
);
const CENTRES = [
  { many: 2, says: 'recorded', With: Filming, ran: [[40, 'too few people']] },
  { many: 1, says: 'had stopped', With: Covered, ran: [[33, 'too little support'], [24, 'too few people']] },
  { many: 7, says: 'never recorded', ran: [[34, 'expected legal problems']] },
];
export const Stopped = () => (
  <div className="nfg-centres" role="img" aria-label="Out of every ten trauma centres two recorded, one had stopped and seven never had. Among those that recorded, too few people came up (40 percent). Among those that had stopped, too little support from the staff (33 percent) and too few people (24 percent). Among those that never had, legal problems were expected (34 percent).">
    {CENTRES.map(({ many, says, With, ran }) => (
      <div key={says}>
        <svg viewBox="0 0 280 56" aria-hidden="true">{Array.from({ length: many }, (_, n) => <g key={n} transform={`translate(${18 + n * (With ? 94 : 40)} 53)`}><Centre />{With ? <g transform="translate(37 0)"><With /></g> : null}</g>)}</svg>
        <p><b>{many} in 10</b> {says}</p>
        {ran.map(([percent, what]) => <div key={what} className="ran"><i style={{ '--of': `${percent}%` }} /><span><b>{percent}%</b> {what}</span></div>)}
      </div>
    ))}
  </div>
);

/** Two times on a watch that goes round in a minute: the guideline stops half way, and the attempts go all the way round and past it. */
const Watch = ({ x, children }) => <g transform={`translate(${x} 60)`}><path d="M0 -50 V-43 M-7 -51 H7" stroke="var(--c-pen)" strokeWidth="4" strokeLinecap="round" /><circle r="42" fill="#fff" stroke="var(--c-pen)" strokeWidth="2" />{children}{[0, 90, 180, 270].map((r) => <path key={r} d="M0 -39 v5" transform={`rotate(${r})`} stroke="var(--c-pen)" strokeWidth="1.8" strokeLinecap="round" />)}</g>;
/** And under them the first attempt, without a video laryngoscope and with one: 67 percent of 15 and 22 percent of 9 (Hill 2025, table 1), which can only be ten and two. It is the first attempt with that kind, not the baby's first: 15 and 9 are 24, of twenty newborns, so some are in both rows (of all twenty the very first attempt worked in 45 percent). */
export const Attempt = () => (<>
  <svg viewBox="0 0 220 158" role="img" aria-label="An attempt took 65 seconds on average. The guideline there says 30.">
    <Watch x={54}><circle r="32" fill="var(--c-doctor-light)" /><path d="M0 0 L0 -32 A32 32 0 0 1 16.00 -27.71 Z" fill="var(--c-doctor)" /></Watch>
    <Watch x={166}><path d="M0 0 L0 -32 A32 32 0 0 1 0.00 32.00 Z" fill="var(--c-nurse-cap)" /></Watch>
    <text x="54" y="130" textAnchor="middle"><tspan>65</tspan> sec.</text><text x="54" y="150" textAnchor="middle">on average</text>
    <text x="166" y="130" textAnchor="middle"><tspan>30</tspan> sec.</text><text x="166" y="150" textAnchor="middle">guideline</text>
  </svg>
  <div className="nfg-counted" role="img" aria-label="The first attempt with a plain laryngoscope worked in ten of the fifteen newborns it was tried on, and the first with a video laryngoscope in two of nine. Some newborns are in both.">
    <p>Worked <b>the first time</b></p>
    <ul>
      <li><span><b>10</b> of 15, plain laryngoscope</span><Dots many={10} of={15} columns={15} as="doctors" /></li>
      <li><span><b>2</b> of 9, video laryngoscope</span><Dots many={2} of={9} columns={15} as="doctors" /></li>
    </ul>
    <p className="note">With some of the twenty babies, both were tried.</p>
  </div>
</>);
/** Of the programmes that use it and of those that don't: which have it somewhere else in the hospital. A square is a programme, as in What holds other units back. */
const Squares = ({ y, many, have, says }) => (
  <g transform={`translate(4 ${y})`}>
    <text y="0">{says}</text>
    {Array.from({ length: many }, (_, n) => <rect key={n} x={(n % 11) * 19.4} y={11 + Math.floor(n / 11) * 19.4} width="15" height="15" rx="3.5" fill={n < have ? 'var(--c-nurse)' : 'var(--c-rule)'} />)}
  </g>
);
export const Trauma = () => (
  <svg viewBox="0 0 220 234" role="img" aria-label="Video review elsewhere in the hospital: at four of the eight programmes that use it themselves, and at three of the 44 that don’t.">
    <text x="4" y="16" className="s">Used elsewhere</text><text x="4" y="35" className="s">in the hospital</text>
    <Squares y={74} many={8} have={4} says={<><tspan>4</tspan> of the 8 that use it</>} />
    <Squares y={138} many={44} have={3} says={<><tspan>3</tspan> of the 44 that don’t</>} />
  </svg>
);

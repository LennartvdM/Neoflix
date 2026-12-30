/**
 * together.jsx — steps with a scene at each, every word as it was. *How they went about it* (Can two units watch together?): the two units are the two colours, indigo and teal. *From a recording to a study*
 * (What else can you use it for?). It stands in place of the list, so it is the list: numbered, and the drawings are hidden.
 */
import React from 'react';
import { Child } from './child';
import { Head, TONES } from './people';
import { LINE, Screen, Stroke } from './ranin';

const [BLUE, TEAL, PALE] = ['var(--c-doctor)', 'var(--c-nurse)', 'var(--c-pen-soft)'];
const Paper = ({ x, y, c, turn = 0, children }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-15" y="-20" width="30" height="40" rx="3.5" fill="#fff" stroke={c} strokeWidth="1.8" />{children || <Stroke d="M-9 -11 h18 M-9 -3 h18 M-9 5 h11" w={2.6} c={PALE} />}</g>;
const Back = ({ x, y, k = 0.5, as }) => <g><path d={`M${x - 12} 78 q1 -13 12 -13 q11 0 12 13 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.4" /><Head x={x} y={y} k={k} as={as} turned /></g>;
const Ward = ({ x, c, fill }) => <g transform={`translate(${x} 0)`}><path d="M-25 33 L0 11 L25 33 V69 H-25 Z" fill={fill} fillOpacity="0.55" stroke={c} strokeWidth="1.9" strokeLinejoin="round" /><rect x="-12" y="31" width="24" height="31" rx="3" fill="#fff" stroke={c} strokeWidth="1.6" /><Stroke d="M-6.5 39 h13 M-6.5 46 h13 M-6.5 53 h7" w={2.4} c={PALE} /></g>;
const STEPS = {
  // the tube that goes in, and two who both know it
  'Choose a procedure': <><Head x={22} y={48} k={0.66} as="doctor" look={0.8} /><Head x={98} y={48} k={0.66} as="nurse" look={-0.8} /><path d="M47 18 q3 32 26 36" fill="none" stroke={LINE} strokeWidth="8" strokeLinecap="round" /><path d="M47 18 q3 32 26 36" fill="none" stroke="var(--c-nurse-wash)" strokeWidth="4.8" strokeLinecap="round" /><rect x="40.5" y="9" width="13" height="9" rx="2.4" fill="var(--c-doctor-pale)" stroke={BLUE} strokeWidth="1.6" /></>,
  'Find a recording on each side': <>{[[31, BLUE], [89, TEAL]].map(([x, c]) => <g key={x}><rect x={x - 26} y="16" width="52" height="38" rx="5" fill="#fff" stroke={c} strokeWidth="1.9" /><Child x={x} y={36} k={0.56} /></g>)}<Stroke d="M52 64 q4 -4.4 8 -1.4 q4 3 8 -1.4 M52 70.5 q4 -4.4 8 -1.4 q4 3 8 -1.4" w={2.6} c={LINE} /></>,
  'Make a checklist from both guidelines': <><Paper x={20} y={28} c={BLUE} turn={-5} /><Paper x={100} y={28} c={TEAL} turn={5} /><g transform="translate(60 44)"><rect x="-19" y="-27" width="38" height="54" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.9" />{[BLUE, TEAL, TEAL, BLUE].map((c, n) => <g key={n}><rect x="-13" y={-20 + n * 11.4} width="7.4" height="7.4" rx="2" fill="#fff" stroke={c} strokeWidth="1.7" /><Stroke d={`M-0.6 ${-16.3 + n * 11.4} h${n % 2 ? 8 : 12}`} w={2.6} c={PALE} /></g>)}</g></>,
  'Take out what identifies somebody': <><rect x="20" y="9" width="80" height="58" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Child x={62} y={48} k={0.74} /><rect x="27" y="16" width="34" height="8.6" rx="2" fill="var(--c-screen)" /><rect x="65" y="16" width="16" height="8.6" rx="2" fill="var(--c-screen)" /></>,
  'Watch both, with a chair from each unit': <><g className="nfg-film">{[34, 86].map((x) => <g key={x}><Screen x={x} y={25} k={0.32} /></g>)}</g>{[['doctor', 17], ['doctor', 43], ['nurse', 77], ['nurse', 103]].map(([as, x]) => <Back key={x} x={x} y={59} as={as} />)}</>,
  'Take it home': <><Ward x={28} c={BLUE} fill="var(--c-doctor-pale)" /><Ward x={92} c={TEAL} fill="var(--c-nurse-pale)" /></>,
};

/** The vocal cords from above, shut. */
const Shut = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round"><circle r="20" fill="var(--c-nurse-wash)" stroke={TEAL} strokeWidth="1.9" /><path d="M-1 -15 V15 C-10 9 -10 -9 -1 -15 Z M1 -15 V15 C10 9 10 -9 1 -15 Z" fill="#fff" stroke={TEAL} strokeWidth="1.7" /></g>;
/** From a recording to a study (What else can you use it for?): the same baby three times, a thought, ultrasound, how much of the time, and a recording once more. */
const STUDY = {
  'Something keeps coming back': <>{[0, 1, 2].map((n) => <g key={n} transform={`translate(${n * 13} ${n * 11})`}><rect x="16" y="5" width="62" height="44" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Child x={48} y={35} k={0.62} /><path d="M33.6 16 h6 v5 l5 7 h-16 l5 -7 z" fill="var(--c-doctor-wash)" stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" /></g>)}</>,
  'It becomes a question': <><Head x={30} y={52} k={0.86} as="doctor" look={0.8} /><circle cx="54" cy="36" r="2.4" fill="#fff" stroke={LINE} strokeWidth="1.5" /><circle cx="60" cy="29" r="3.4" fill="#fff" stroke={LINE} strokeWidth="1.5" /><rect x="66" y="4" width="50" height="50" rx="20" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Shut x={91} y={29} k={0.74} /><path d="M100 60 q1 -4.4 5 -4.4 q4.4 0 4.4 4 q0 3 -4.6 5.2" fill="none" stroke={BLUE} strokeWidth="2.6" strokeLinecap="round" /><circle cx="105" cy="71" r="1.8" fill={BLUE} /></>,
  'You look at it properly': <><Child x={42} y={54} k={0.86} /><Stroke d="M6 68 H76" w={5} c="var(--c-pen-pale)" /><path d="M36 14 h12 v16 l5 7 h-22 l5 -7 z" fill="var(--c-doctor-wash)" stroke={BLUE} strokeWidth="1.7" strokeLinejoin="round" /><path d="M42 14 q0 -9 14 -8 q14 1 20 12" fill="none" stroke={BLUE} strokeWidth="2" strokeLinecap="round" /><rect x="76" y="14" width="40" height="34" rx="5" fill="var(--c-screen)" /><path d="M96 20 L82 41 q14 6 28 0 Z" fill="var(--c-nurse-light)" opacity="0.55" /><Stroke d="M96 27 V40" w={2.4} c="#fff" /></>,
  // 0.93 of the way round
  'There’s an answer': <g transform="translate(60 39)"><circle r="33" fill="none" stroke="var(--c-none)" strokeWidth="7" /><circle r="33" fill="none" stroke={TEAL} strokeWidth="7" pathLength="100" strokeDasharray="93 100" transform="rotate(-90)" /><Shut x={0} y={0} /></g>,
  'And you can look again': <><rect x="14" y="14" width="68" height="48" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Child x={49} y={42} k={0.7} /><Stroke d="M112 38 a12 12 0 1 1 -4.4 -9.4 M108.4 20.6 v8 h-8" w={3} c={BLUE} /></>,
};
const Balloon = ({ x, y, c = BLUE, children }) => <g transform={`translate(${x} ${y})`}><path d="M-13 -10 h26 q5 0 5 5 v10 q0 5 -5 5 h-9 l-6 6 v-6 h-11 q-5 0 -5 -5 v-10 q0 -5 5 -5 z" fill="#fff" stroke={c} strokeWidth="1.8" strokeLinejoin="round" />{children}</g>;
/** Doing both (We already debrief): straight after, without a recording; whether it can be used; the few who were there and the chair; and everybody. */
const BOTH = {
  'Debrief as you always do': <><Balloon x={42} y={15}><Stroke d="M-9 -3 h18 M-9 3 h10" w={2.4} c="var(--c-doctor-light)" /></Balloon><Balloon x={84} y={18} c={TEAL}><Stroke d="M-9 -3 h18 M-9 3 h13" w={2.4} c="var(--c-nurse-cap)" /></Balloon><Head x={24} y={53} k={0.7} as="doctor" look={0.7} /><Head x={61} y={57} k={0.7} as="nurse" look={0.1} /><Head x={98} y={53} k={0.7} as="other" look={-0.7} /></>,
  'Ask whether the recording can be used': <><rect x="8" y="10" width="58" height="42" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Child x={39} y={34} k={0.6} /><Head x={92} y={54} k={0.8} as="nurse" look={-0.8} /><Balloon x={86} y={17} c={TEAL}><path d="M-3.4 -3 q0.6 -3.4 3.8 -3.4 q3.4 0 3.4 2.9 q0 1.9 -3.3 3.3" fill="none" stroke="var(--c-brand)" strokeWidth="2" strokeLinecap="round" /><circle cx="0.5" cy="4.6" r="1.3" fill="var(--c-brand)" /></Balloon></>,
  'Look at it together': <><g className="nfg-film"><Screen x={60} y={25} k={0.5} /></g>{[['doctor', 34], ['nurse', 60], ['guide', 86]].map(([as, x]) => <Back key={as} x={x} y={60} as={as} />)}</>,
  'Bring it to a session': <><g className="nfg-film"><Screen x={60} y={19} k={0.4} /></g>{[['other', 27], ['doctor', 49], ['nurse', 71], ['other', 93]].map(([as, x]) => <Head key={x} x={x} y={46} k={0.38} as={as} turned />)}{[['nurse', 16], ['doctor', 38], ['guide', 60], ['nurse', 82], ['doctor', 104]].map(([as, x]) => <Back key={x} x={x} y={62} k={0.44} as={as} />)}</>,
};
const Steps = ({ part, line, scenes, under = {} }) => (
  <ol className="nfg-card nfg-by-step">
    {part.steps.map((step, n) => <li key={step.title}><div className="pic"><svg viewBox="0 0 120 78" aria-hidden="true">{scenes[step.title]}</svg>{under[step.title] || null}</div><div><b><i aria-hidden="true">{n + 1}</i>{step.title}</b><p>{line(step.text)}</p></div></li>)}
  </ol>
);
export const Together = (props) => <Steps {...props} scenes={STEPS} />;
export const Both = (props) => <Steps {...props} scenes={BOTH} />;
/** The couples who had agreed, a dot each, and the twenty whose baby took part (the vocal cords, 2024, results: of the other 48, 30 were born after thirty weeks, 10 were in another study, and 8 times it couldn't be done). */
const Agreed = () => (
  <><svg className="agreed" viewBox="0 0 120 80" aria-hidden="true">{Array.from({ length: 68 }, (_, n) => <circle key={n} cx={7 + (n % 10) * 11.8} cy={7 + Math.floor(n / 10) * 11} r={n < 20 ? 4.4 : 3.6} className={n < 20 ? 'in' : undefined} />)}</svg><p className="agreed" aria-hidden="true">20 of the 68</p></>
);
export const Study = (props) => <Steps {...props} scenes={STUDY} under={{ 'You look at it properly': <Agreed /> }} />;

/**
 * faq.jsx — for the questions about Neoflix itself (content/faq.js): six scenes beside the answers (220 wide, on a floor at y = 200, as in own.jsx; what each shows is said in alt.js), and what one may
 * do with the material, by kind, in place of four paragraphs. The words of that one are shorter than the page's own, which are folded under it; the last line is the page's.
 */
import React from 'react';
import { FLOOR, Hand, LINE, Scene, Shade, Sheet } from './aside';
import { Child } from './child';
import { Head, Person } from './people';
import { Stroke } from './ranin';

const BLUE = 'var(--c-doctor)'; const TEAL = 'var(--c-nurse)'; const SOFT = 'var(--c-pen-soft)';
const Play = ({ x, y, k = 1 }) => <path transform={`translate(${x} ${y}) scale(${k})`} d="M-5 -8 L8 0 L-5 8 Z" fill={BLUE} />;

/** Is there a fee? A pile of sheets to take from, and the price that is on it. */
export const Free = () => (
  <Scene>
    <Shade x={52} /><Shade x={156} w={52} />
    <Stroke d="M118 166 V198 M194 166 V198" w={5} /><rect x="104" y="157" width="104" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" />
    {[0, 1, 2, 3].map((n) => <rect key={n} x={129 + (n % 2) * 2} y={149 - n * 7} width="54" height="7" rx="2" fill="#fff" stroke={LINE} strokeWidth="1.6" />)}
    <path d="M178 140 C190 128 188 112 182 100" fill="none" stroke={LINE} strokeWidth="1.8" /><g transform="translate(176 80) rotate(8)"><path d="M-22 -16 H14 L27 0 L14 16 H-22 q-5 0 -5 -5 V-11 q0 -5 5 -5 Z" fill="#fff" stroke={BLUE} strokeWidth="2" strokeLinejoin="round" /><circle cx="15" r="2.8" fill={BLUE} /><ellipse cx="-7" rx="6" ry="8.4" fill="none" stroke="var(--c-brand)" strokeWidth="3.2" /></g>
    <Person x={50} y={FLOOR} k={1.4} as="nurse" look={0.8} hands={[]} />
    <Sheet x={98} y={118} w={38} h={48} turn={-7} /><Hand x={80} y={130} as="nurse" r={8} /><Hand x={114} y={134} as="nurse" r={8} />
  </Scene>
);

/** Who pays for it? Two purses that have nothing to do with each other: one for the site, and one for five of the six papers. */
export const Pays = () => {
  const Fund = ({ y, c }) => <g transform={`translate(34 ${y})`}><path d="M-9 -12 C-28 4 -24 24 0 24 C24 24 28 4 9 -12 Z" fill="#fff" stroke={c} strokeWidth="2" strokeLinejoin="round" /><path d="M-13 -23 Q-6 -19 0 -23 Q6 -19 13 -23 L8 -12 H-8 Z" fill="#fff" stroke={c} strokeWidth="2" strokeLinejoin="round" /><Stroke d="M-10 -12 H10" w={3.4} c={c} /><circle cy="7" r="7" fill="none" stroke={c} strokeWidth="2.4" /></g>;
  return (
    <Scene>
      <Fund y={46} c={BLUE} /><Stroke d="M66 50 H108" w={3} c={BLUE} />
      <rect x="116" y="18" width="88" height="62" rx="7" fill="#fff" stroke={LINE} strokeWidth="2" /><path d="M116 32 H204" stroke={LINE} strokeWidth="1.8" /><circle cx="124" cy="25" r="2" fill={LINE} /><circle cx="131" cy="25" r="2" fill={LINE} /><rect x="125" y="40" width="32" height="30" rx="3" fill="var(--c-doctor-wash)" /><Play x={140} y={55} k={0.8} /><Stroke d="M166 45 h28 M166 54 h28 M166 63 h17" w={3} c={SOFT} />
      <Fund y={144} c={TEAL} /><Stroke d="M66 148 H90" w={3} c={TEAL} />
      <rect x="98" y="104" width="112" height="98" rx="10" fill="#fff" opacity="0.001" />
      {[0, 1, 2, 3, 4].map((n) => <g key={n}><Sheet x={114 + (n % 3) * 40} y={n < 3 ? 124 : 180} w={32} h={42} lines={3} /><rect x={98 + (n % 3) * 40} y={n < 3 ? 103 : 159} width="32" height="42" rx="3.5" fill="none" stroke={TEAL} strokeWidth="2" /></g>)}
      <Sheet x={194} y={180} w={32} h={42} lines={3} />
    </Scene>
  );
};

/** Do our recordings go to Neoflix? They stay in the hospital: one is on the screen, the others lie in a cabinet with a lock on it. */
export const Stays = () => (
  <Scene>
    <path d="M12 200 V54 H208 V200" fill="#fff" stroke={LINE} strokeWidth="2" strokeLinejoin="round" /><rect x="4" y="44" width="212" height="12" rx="4" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" />
    <path d="M94 44 V16 H126 V44" fill="var(--c-doctor-pale)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M110 23 v14 M103 30 h14" w={3} c={BLUE} />
    <Shade x={48} w={26} /><Shade x={92} w={26} /><Shade x={172} w={32} />
    <rect x="34" y="70" width="76" height="50" rx="6" fill="var(--c-colleague-skin)" stroke={LINE} strokeWidth="1.8" /><Child x={74} y={99} k={0.76} />
    <Person x={48} y={FLOOR} k={1.02} as="doctor" look={0.2} turned hands={[]} /><Person x={96} y={FLOOR} k={1.02} as="nurse" look={-0.2} turned hands={[]} />
    <rect x="142" y="94" width="58" height="105" rx="5" fill="var(--c-rule)" stroke={LINE} strokeWidth="1.9" />
    {[0, 1, 2].map((n) => <g key={n} transform={`translate(148 ${101 + n * 31})`}><rect width="46" height="26" rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.6" /><Play x={22} y={13} k={0.72} /></g>)}
    <g className="nfg-a-up"><g transform="translate(0 -11)"><path d="M165 88 V80 a6.5 6.5 0 0 1 13 0 V88" fill="none" stroke={BLUE} strokeWidth="3" /><rect x="159" y="86" width="25" height="19" rx="4" fill="#fff" stroke={BLUE} strokeWidth="2" /><circle cx="171.5" cy="95.5" r="2.6" fill={BLUE} /></g></g>
  </Scene>
);

/** Does this site keep track of visitors? The cookie tin is empty. */
export const Crumbs = () => (
  <Scene high={196}>
    <Shade x={64} /><Shade x={156} w={46} />
    <Stroke d="M126 172 V199 M188 172 V199" w={5} /><rect x="106" y="163" width="102" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" />
    <ellipse cx="158" cy="118" rx="32" ry="9" fill="var(--c-pen)" stroke={LINE} strokeWidth="1.8" /><ellipse cx="158" cy="120" rx="25" ry="5" fill="var(--c-pen-dark)" opacity="0.5" />
    <path d="M126 118 V152 Q126 163 158 163 Q190 163 190 152 V118 Q190 128 158 128 Q126 128 126 118 Z" fill="var(--c-doctor-pale)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="158" cy="145" r="10.5" fill="#fff" stroke={BLUE} strokeWidth="1.8" /><circle cx="154" cy="142" r="1.9" fill={BLUE} /><circle cx="161.5" cy="144" r="1.9" fill={BLUE} /><circle cx="156" cy="149.5" r="1.9" fill={BLUE} />
    <g transform="rotate(9 74 200)"><Person x={74} y={FLOOR} k={1.4} as="other" look={0.85} hands={[]} /></g>
    <g className="nfg-a-up"><g transform="translate(176 74) rotate(16)"><ellipse rx="33" ry="9" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><circle cy="-10" r="4.6" fill="#fff" stroke={LINE} strokeWidth="1.8" /></g><Hand x={146} y={70} as="other" r={8} /></g><Hand x={122} y={128} as="other" r={8} />
  </Scene>
);

/* What can we use and share? By kind. */
const Pic = ({ children }) => <svg viewBox="0 0 144 84" aria-hidden="true">{children}</svg>;
const Paper = ({ x, y, c = LINE, shut }) => <g transform={`translate(${x} ${y})`}><rect x="-15" y="-20" width="30" height="40" rx="3" fill="#fff" stroke={c} strokeWidth="1.8" /><path d="M-9 -12 h18" stroke={c} strokeWidth="3" strokeLinecap="round" /><path d="M-9 -4 h18 M-9 3 h18 M-9 10 h11" stroke={SOFT} strokeWidth="2.4" strokeLinecap="round" />{shut ? <g transform="translate(9 14)"><path d="M-4 -4 V-8 a4 4 0 0 1 8 0 V-4" fill="none" stroke={BLUE} strokeWidth="2" /><rect x="-7" y="-4.5" width="14" height="11" rx="2.5" fill="#fff" stroke={BLUE} strokeWidth="1.8" /></g> : null}</g>;
const KINDS = [
  ['The sheets', 'Print them, hand them out, and change what doesn’t fit your ward.',
    <Pic key="p"><Head x={22} y={56} k={0.78} as="nurse" look={0.7} /><Sheet x={70} y={42} w={46} h={60} lines={5} /><Stroke d="M54 38 h28" w={2} c="var(--c-brand)" /><Stroke d="M80 62 L100 34" w={5} c={BLUE} /><Hand x={86} y={56} as="nurse" /></Pic>],
  ['Four papers, open access', 'Pass them on and reuse them, with the authors’ names. The guideline from 2024 not for commercial purposes.',
    <Pic key="p">{[17, 53, 89, 125].map((x) => <Paper key={x} x={x} y={44} c={TEAL} />)}</Pic>],
  ['The other two papers', 'The interviews with staff and “Record, reflect and refine”. Better to send the link than the PDF.',
    <Pic key="p"><Paper x={18} y={44} shut /><Paper x={58} y={44} shut /><g transform="translate(106 44) rotate(-32)" fill="none" stroke={BLUE} strokeWidth="4"><rect x="-21" y="-7" width="24" height="14" rx="7" /><rect x="-3" y="-7" width="24" height="14" rx="7" /></g></Pic>],
  ['Texts, drawings and films on this site', 'Send colleagues the link. For material of your own, please [ask us](mailto:info@neoflix.care) first.',
    <Pic key="p"><rect x="3" y="12" width="70" height="56" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M3 24 H73" stroke={LINE} strokeWidth="1.6" /><rect x="10" y="31" width="26" height="28" rx="3" fill="var(--c-doctor-wash)" /><Play x={22} y={45} k={0.7} /><Stroke d="M43 35 h22 M43 44 h22 M43 53 h13" w={2.6} c={SOFT} /><g transform="translate(102 50)"><rect x="-17" y="-12" width="34" height="24" rx="4" fill="#fff" stroke={BLUE} strokeWidth="2" /><Stroke d="M-15 -9 L0 3 L15 -9" w={2.2} c={BLUE} /></g></Pic>],
];
const LAST = 'All of this is about our material.'; // (from there on; on a phone the page's paragraphs are cut shorter)
export const Share = ({ part, line: say }) => (
  <div className="nfg-card">
    <ul role="list">{KINDS.map(([what, may, pic]) => <li key={what}>{pic}<div><b>{what}</b><p>{say(may)}</p></div></li>)}</ul>
    <p className="nfg-share-foot">{say(part.text.slice(part.text.indexOf(LAST)).replaceAll('\n\n', ' '))}</p>
  </div>
);

/** Is it only for neonatal units? One camera, between a baby and a patient who is somewhat larger. */
export const Larger = () => (
  <Scene>
    <Shade x={42} w={34} /><Shade x={110} w={22} /><Shade x={178} w={40} />
    <Stroke d="M20 172 V198 M64 172 V198" w={4.4} /><rect x="8" y="163" width="68" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Child x={42} y={151} k={0.92} />
    <Stroke d="M110 128 L98 198 M110 128 L122 198 M110 128 V194" w={4} /><rect x="99" y="92" width="22" height="38" rx="5" fill="var(--c-pen-dark)" /><circle cx="106" cy="100" r="2.6" fill="var(--c-nurse-light)" />
    <Stroke d="M152 172 V198 M206 172 V198" w={4.4} /><rect x="140" y="163" width="76" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" />
    <path d="M168 163 Q172 134 196 140 Q214 145 215 163 Z" fill="#fff" stroke="var(--c-senior-body)" strokeWidth="1.8" strokeLinejoin="round" /><g transform="rotate(-72 158 142)"><Head x={158} y={142} k={0.82} as="partner" look={0.2} /></g>
  </Scene>
);

/** Do we have to sign up? There is a barrier, and it stands wide open: somebody walks through with what they need. */
export const Through = () => (
  <Scene>
    <Shade x={42} w={20} /><Shade x={140} w={34} />
    <rect x="30" y="140" width="24" height="58" rx="5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.9" /><circle cx="42" cy="152" r="5.4" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <g transform="rotate(-74 42 152)"><rect x="42" y="147" width="142" height="10" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" />{[62, 96, 130, 164].map((x) => <path key={x} d={`M${x} 148 h12 l-6 8 h-12 Z`} fill="var(--c-doctor-light)" />)}</g>
    <g className="nfg-a-pass"><g transform="rotate(4 140 200)"><Person x={140} y={FLOOR} k={1.4} as="nurse" look={0.85} hands={[[-22.4, -18.7]]} /><Sheet x={170} y={164} w={30} h={38} turn={10} /><Sheet x={164} y={162} w={30} h={38} turn={-4} /><Hand x={161} y={176} as="nurse" r={8} /></g></g>
  </Scene>
);

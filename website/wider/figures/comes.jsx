/**
 * comes.jsx — who comes, and how often: one room, and the people in it, who stay the same people from stop to stop. Whoever comes in, walks in from the
 * side of the text. Blue is medical staff and green a nurse; grey is somebody of whom we don't know which.
 */
import React from 'react';
import Walk from './Walk';
import { CAP, capTurn } from './people';

const W = 560;
const SPOTS = { back: 232, front: 322 }; // where feet stand
/** Everybody there ever is, and in which row: whoever is in front stays in front. */
const CAST = [...Array.from({ length: 8 }, (_, n) => ['back', n]), ...Array.from({ length: 8 }, (_, n) => ['front', n])].map(([row, n]) => ({ id: `${row}${n}`, row, n }));
const across = (n, of, from = 34, to = W - 34) => (of === 1 ? (from + to) / 2 : from + ((to - from) * n) / (of - 1));
const D = 'doctor'; const N = 'nurse'; const O = 'other'; const G = 'grey';
/** A row, left to right: what each is, `is`: what the text calls them. null: not there. */
const row = (name, them, from, to) => them.map((who, n) => ({ row: name, n, ...(who || { as: null }), x: across(n, them.length, from, to) }));
const d = { as: D, is: 'doctors' }; const n = { as: N, is: 'nurses' };
const one = { as: N, is: 'nurse' };
const l = { as: G, is: 'leiden' }; const v = { as: G, is: 'vienna' };

const both = [...row('back', [d, n, n, d, d, n, d, n]), ...row('front', [n, d, n, { as: O, is: 'other' }, n, d, n, d])];
/** Towards the edges they fade: how many there are isn't known. */
const fading = (p, of) => ({ ...p, o: Math.min(1, 0.22 + 0.5 * Math.min(p.n, of - 1 - p.n)) });

/** Who is where, stop by stop (the stops of `tells`, in wider/content/more.js). `year`: of the 52 weeks, how many have a session. */
const STOPS = [
  { title: 'Leiden, 2018', screen: 280, year: 36, people: [...row('back', [d, d, d, d, d, d, d, d]), ...row('front', [d, d, d, d, one, d, d], 66, W - 66)] },
  { title: 'Leiden, 2022', screen: 280, year: 26, people: both },
  { title: 'Leiden, 2022', screen: 280, clock: 'half', year: 26, people: both },
  {
    title: 'Melbourne', year: 14, walls: [204, 312, 442],
    piles: [[37, 'doctors', 28, 10], [9, 'nurses', 330, 5], [8, 'mixed', 222, 4], [10, 'single', 466, 5]],
    people: [...row('back', [d, d, d, { as: N, is: 'mixed' }, n, n, { as: D, is: 'single' }]).map((p, k) => ({ ...p, x: [44, 104, 164, 279, 350, 408, 526][k] })),
      ...row('front', [d, d, { as: D, is: 'mixed' }, n, { as: G, is: 'single' }]).map((p, k) => ({ ...p, x: [74, 134, 238, 379, 484][k] }))],
  },
  { title: 'Vienna', screen: 280, year: 52, people: [...row('back', [O, D, N, N, O, D, N].map((as) => ({ as, is: 'staff' })), 60, W - 60).map((p) => fading(p, 7)), ...row('front', [N, O, D, N, D, O].map((as) => ({ as, is: 'staff' })), 96, W - 96).map((p) => fading(p, 6))] },
  {
    title: 'Philadelphia, University hospital', screen: 280, year: 6, laptop: true,
    people: [...row('back', [G, G, G, G, G, G].map((as) => ({ as, is: 'unit' })), 130, W - 130).map((p) => fading(p, 6)),
      ...row('front', [{ as: D, is: 'fellow' }, ...[G, G, G, G].map((as) => ({ as, is: 'unit' })), { as: G, is: 'alone' }]).map((p, k) => ({ ...p, x: [58, 184, 246, 308, 370, 508][k] }))],
  },
  { title: 'Leiden and Vienna', walls: [374], links: [[187, 'Leiden'], [468, 'Vienna']], year: 4, people: [...row('back', [l, l, l, l, l, l, v, v]).map((p, k) => ({ ...p, x: k < 6 ? 34 + k * 61 : [436, 500][k - 6] })), ...row('front', [l, l, l, l, l, v, v, v]).map((p, k) => ({ ...p, x: k < 5 ? 65 + k * 61 : [408, 468, 528][k - 5] }))] },
  { title: 'Your ward', screen: 280, clock: 'time', people: [...row('back', [null, null, { as: N, is: 'invite' }, { as: D, is: 'few' }, { as: N, is: 'invite' }]).map((p, k) => ({ ...p, x: [0, 0, 190, 280, 370][k] })), ...row('front', [null, null, { as: D, is: 'few' }, { as: N, is: 'invite' }]).map((p, k) => ({ ...p, x: [0, 0, 235, 325][k] }))] },
];
const clampLook = (x) => Math.max(-1, Math.min(1, x));
/** What the text can point at that isn't people: then nobody steps back for it. */
const THINGS = ['often', 'half', 'time'];

function Somebody({ c, p, at, lit, k }) {
  const here = p?.as;
  const x = here ? p.x : -46; // (they come from where the text is, and go back there)
  const few = lit === 'few' && here; // (all of them, then)
  const away = lit && !few && !THINGS.includes(lit) && here && p.is !== lit;
  const looks = clampLook((W / 2 - x) / 260);
  return (
    <g className={`nfg-who ${here ? p.as : 'gone'}${away ? ' dim' : ''}${here && (few || lit === p.is) ? ' lit' : ''}`} data-is={p?.is} style={{ transform: `translate(${x}px, ${SPOTS[c.row]}px)`, '--k': k, '--from': c.n }}>
      {/* (another name at every stop: then they walk again) */}
      <g style={{ opacity: p?.o ?? 1 }}><g className={`nfg-who__walks ${at % 2 ? 'a' : 'b'}`}><g className="nfg-who__hops">
        <path d="M-10 -34 C-15 -28 -18 -14 -18 -5 Q-18 0 -12 0 H12 Q18 0 18 -5 C18 -14 15 -28 10 -34 Z" className="body" />
        <circle cy="-51" r="23" className="face" />
        <g transform="translate(0 -51)"><path d={CAP} className="cap" style={{ transform: `rotate(${capTurn(looks)}deg)` }} /></g>
        <path d="M-15 -64 A20 20 0 0 1 3 -70.5" className="shine" />
        <circle cx="-21" cy="-13" r="5.6" className="hand" /><circle cx="21" cy="-13" r="5.6" className="hand right" />
      </g></g></g>
    </g>
  );
}

/** What they are there for: somebody's hands, and a baby. */
const Screen = ({ x }) => <g transform={`translate(${x} 96)`}><rect x="-76" y="-44" width="152" height="88" rx="10" className="screen" /><path d="M-60 26 C-46 4 -30 2 -16 8 M60 26 C46 4 30 2 16 8" className="arms" /><circle cx="-16" cy="7" r="6" className="hands" /><circle cx="16" cy="7" r="6" className="hands" /><rect x="-20" y="12" width="40" height="15" rx="7.5" className="baby" /></g>;
const Clock = ({ is, lit }) => <g data-is={is} className={`clock${lit === is ? ' lit' : ''}`} transform="translate(502 92)"><circle r="33" className="screen" />{is === 'half' ? <path d="M0 0 V-27 A27 27 0 0 1 0 27 Z" className="half" /> : null}<path d={is === 'half' ? 'M0 0 V-21 M0 0 V21' : 'M0 0 V-21 M0 0 L13 9'} className="hands-of" /></g>;

function Room({ at, lit }) {
  const now = STOPS[at];
  const often = (w) => !!now.year && Math.floor(((w + 1) * now.year) / 52) > Math.floor((w * now.year) / 52);
  const aside = (is) => (lit && !THINGS.includes(lit) && lit !== is ? 'dim' : undefined);
  return (
    <svg viewBox={`0 0 ${W} 400`} className="nfg-room" aria-hidden="true">
      <rect x="0" y="0" width={W} height="400" rx="16" className="card" />
      <rect x="0" y="244" width={W} height="96" className="floor" />
      <text x="20" y="34" className="title">{now.title}</text>
      <g className={`nfg-room__set${now.screen ? ' on' : ''}`}><Screen x={280} /></g>
      {['half', 'time'].map((is) => <g key={is} className={`nfg-room__set${now.clock === is ? ' on' : ''}`}><Clock is={is} lit={lit} /></g>)}
      {STOPS.map((stop, s) => (stop.walls ? (
        <g key={stop.title} className={`nfg-room__set${s === at ? ' on' : ''}`}>
          {stop.walls.map((x) => <rect key={x} x={x} y="58" width="5" height="282" rx="2.5" className="wall" />)}
          {(stop.piles || []).map(([many, is, x, wide]) => <g key={is} data-is={is} className={aside(is)}>{Array.from({ length: many }, (_, q) => <rect key={q} x={x + (q % wide) * 15} y={122 - Math.floor(q / wide) * 15} width="12" height="12" rx="3" className={`session ${is}`} />)}<text x={x} y="152" className="many">{many}</text></g>)}
          {/* (On each side one sees the others.) */}
          {(stop.links || []).map(([x, name]) => <g key={name}><rect x={x - 50} y="74" width="100" height="62" rx="8" className="screen" />{[-26, 0, 26].map((a) => <circle key={a} cx={x + a} cy="107" r="10" className="far" />)}<text x={x} y="62" textAnchor="middle" className="many">{name}</text></g>)}
        </g>) : null))}
      {CAST.map((c, k) => <Somebody key={c.id} c={c} k={k} at={at} lit={lit} p={now.people.find((p) => p.row === c.row && p.n === c.n)} />)}
      <g className={`nfg-room__set${now.laptop ? ' on' : ''}`}><path d="M491 294 h34 l5 22 h-44 Z" className="screen" /></g>
      <g data-is="often" className={`nfg-room__set year${now.year ? ' on' : ''}${lit === 'often' ? ' lit' : ''}`}>
        <text x="20" y="364" className="many">In a year, week by week</text>
        {Array.from({ length: 52 }, (_, w) => <rect key={w} x={20 + w * 10.04} y="374" width="8" height="10" rx="2" className={often(w) ? 'on' : undefined} style={{ '--w': w }} />)}
      </g>
    </svg>
  );
}
export const Comes = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Room} />;

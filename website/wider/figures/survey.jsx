/** survey.jsx — the survey of training programmes in the United States: how 95 became 9, and what holds those nine back. */
import React from 'react';

/** One place in the flow: x, how many, where its top is. One scale for all of them: `H` is 95. */
export const ASKED = { asked: 95, answered: 52, use: 8, dont: 44, want: 9 };
const H = 124; const BAR = 10;
const high = (n) => (n / ASKED.asked) * H;
const flow = (x1, y1, x2, y2, h) => { const m = (x1 + x2) / 2; return `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2} V${y2 + h} C${m} ${y2 + h} ${m} ${y1 + h} ${x1} ${y1 + h} Z`; };

/** The same flow for the room there is (`is`): how wide, and where the four places stand. */
const FLOWS = [{ is: 'wide', W: 860, X: [0, 250, 480, 680] }, { is: 'small', W: 512, X: [0, 138, 268, 382] }];
function Flow({ is, W, X }) {
  const top = 22;
  const useAt = top; const dontAt = top + high(ASKED.use) + 44;
  return (
      <svg className={is} viewBox={`0 0 ${W} ${top + H + 8}`} role="img" aria-label="Of 95 programmes that were asked, 52 answered. Eight of those use video review and 44 don’t; nine of the 44 would like to but can’t.">
        <path className="f lost" d={flow(X[0] + BAR, top + high(ASKED.answered), X[0] + 96, top + high(ASKED.answered) + 5, H - high(ASKED.answered))} />
        <path className="f" d={flow(X[0] + BAR, top, X[1], top, high(ASKED.answered))} />
        <path className="f use" d={flow(X[1] + BAR, top, X[2], useAt, high(ASKED.use))} />
        <path className="f" d={flow(X[1] + BAR, top + high(ASKED.use), X[2], dontAt, high(ASKED.dont))} />
        <path className="f want" d={flow(X[2] + BAR, dontAt, X[3], dontAt, high(ASKED.want))} />
        {[[X[0], top, ASKED.asked, ''], [X[1], top, ASKED.answered, ''], [X[2], useAt, ASKED.use, 'use'], [X[2], dontAt, ASKED.dont, ''], [X[3], dontAt, ASKED.want, 'want']].map(([x, y, n, c]) => <rect key={`${x}${y}`} className={`n ${c}`} x={x} y={y} width={BAR} height={high(n)} rx="3" />)}
        {[[X[0], 'asked', 95], [X[1], 'answered', 52]].map(([x, what, n]) => <text key={what} x={x} y={14}><tspan>{n}</tspan> {what}</text>)}
        <text className="quiet" x={X[0] + 104} y={top + H - 14}>the others didn’t</text>
        <text x={X[2] + BAR + 10} y={useAt + 10}><tspan>8</tspan> use video review</text>
        <text x={X[2]} y={dontAt - 8}><tspan>44</tspan> don’t</text>
        <text x={X[3] + BAR + 10} y={dontAt + 1}><tspan>9</tspan> would like to</text>
        <text x={X[3] + BAR + 10} y={dontAt + 19}>but can’t</text>
      </svg>
  );
}

export function HoldsBack({ part }) {
  return (
    <div className="nfg-card nfg-survey">
      {FLOWS.map((it) => <Flow key={it.is} {...it} />)}
      <p className="nfg-ask">What stands in the way, for those nine</p>
      <dl>
        {part.rows.map(([what, cell]) => {
          const [n, all] = cell.match(/\d+/g).map(Number);
          return <div key={what}><dt>{what.replace(/^Support from/, 'Too little support from')}</dt><dd><span aria-hidden="true">{Array.from({ length: all }, (_, k) => <i key={k} className={k < n ? 'yes' : undefined} style={{ '--n': k }} />)}</span><b>{cell}</b></dd></div>;
        })}
      </dl>
    </div>
  );
}

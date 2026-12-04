import React from 'react';
import DocsNode from '../DocsNode';

// GitBook's stepper: {% stepper %}{% step %}…{% endstep %}{% endstepper %}.
// Numbered steps joined by a rail, the way GitBook draws them.
export default function Stepper({ steps }) {
  const list = (steps || []).filter((s) => s && s.type === 'step');
  if (!list.length) return null;
  return (
    <ol className="docs-stepper">
      {list.map((step, i) => (
        <li key={i} className="docs-step">
          <span className="docs-step-num" aria-hidden="true">{i + 1}</span>
          <div className="docs-step-body">
            {(step.children || []).map((c, j) => (
              <DocsNode key={j} node={c} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

import React, { useId, useRef, useState } from 'react';
import DocsNode from '../DocsNode';

// GitBook's tabs. A strip of tabs over one panel: arrow keys move along the
// strip (Home/End jump to its ends), and a strip too long for its column
// wraps onto a second row rather than hiding its last tabs.
export default function Tabs({ children }) {
  // children is the raw AST children array of the tabs node. Each item should
  // be a `tab` node; anything else is ignored.
  const tabs = (children || []).filter((c) => c && c.type === 'tab');
  const [active, setActive] = useState(() => Math.max(0, tabs.findIndex((t) => t.open))); // `open`: changedWords.js
  const strip = useRef(null);
  const id = useId();
  if (tabs.length === 0) return null;
  const current = Math.min(active, tabs.length - 1);

  const select = (i) => {
    setActive(i);
    strip.current?.children[i]?.focus();
  };
  const onKeyDown = (e) => {
    const last = tabs.length - 1;
    const to = { ArrowRight: current === last ? 0 : current + 1, ArrowLeft: current === 0 ? last : current - 1, Home: 0, End: last }[e.key];
    if (to == null) return;
    e.preventDefault();
    select(to);
  };

  return (
    <div className="docs-tabs">
      <div className="docs-tabs-strip" role="tablist" ref={strip} onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === current}
            aria-controls={`${id}-panel`}
            tabIndex={i === current ? 0 : -1}
            className="docs-tab"
            onClick={() => setActive(i)}
          >
            {tab.title || `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      <div className="docs-tabs-panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current}`} tabIndex={0}>
        {(tabs[current].children || []).map((c, i) => (
          <DocsNode key={i} node={c} />
        ))}
      </div>
    </div>
  );
}

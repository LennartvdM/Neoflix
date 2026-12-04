import React from 'react';
import DocsNode from '../DocsNode';

// GitBook's columns block: two (or more) columns side by side, stacking
// on narrow screens.
export default function Columns({ columns }) {
  const list = (columns || []).filter((c) => c && c.type === 'column');
  if (!list.length) return null;
  return (
    <div className="docs-columns" style={{ '--docs-columns': list.length }}>
      {list.map((col, i) => (
        <div key={i} className="docs-column">
          {(col.children || []).map((c, j) => (
            <DocsNode key={j} node={c} />
          ))}
        </div>
      ))}
    </div>
  );
}

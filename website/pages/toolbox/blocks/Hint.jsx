import React from 'react';
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from 'lucide-react';
import { say } from '../../../shared/say.js';

// GitBook's hint. Four kinds, each a tint from the same palette the cards
// use (docs.css) and an icon that says what the colour means.
const KINDS = {
  info: { icon: Info, says: say('Note') },
  success: { icon: CircleCheck, says: say('Tip') },
  warning: { icon: TriangleAlert, says: say('Careful') },
  danger: { icon: OctagonAlert, says: say('Warning') },
};

export default function Hint({ style = 'info', children }) {
  const kind = KINDS[style] ? style : 'info';
  const { icon: Icon, says } = KINDS[kind];
  return (
    <aside role="note" className="docs-hint" data-kind={kind}>
      <span className="docs-hint-icon">
        <Icon size={18} aria-hidden="true" />
        <span className="docs-sr">{says}: </span>
      </span>
      <div className="docs-hint-body">{children}</div>
    </aside>
  );
}

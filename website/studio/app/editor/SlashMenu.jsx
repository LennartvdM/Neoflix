/** SlashMenu.jsx — the list the "/" command shows (rendered by extensions.jsx). */
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const SlashMenu = forwardRef(function SlashMenu({ items, command, query }, ref) {
  const [active, setActive] = useState(0);
  const list = useRef(null);
  useEffect(() => setActive(0), [items]);
  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowDown') {
        setActive((a) => (a + 1) % Math.max(1, items.length));
        return true;
      }
      if (event.key === 'ArrowUp') {
        setActive((a) => (a - 1 + items.length) % Math.max(1, items.length));
        return true;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        if (items[active]) command(items[active]);
        return true;
      }
      return false;
    },
  }));
  if (!items.length) return <div className="st-slash-empty">No block called “{query}”</div>;
  let lastGroup = null;
  return (
    <div ref={list} role="listbox" aria-label="Insert a block">
      {items.map((b, i) => {
        const heading = b.group !== lastGroup ? b.group : null;
        lastGroup = b.group;
        const Icon = b.icon;
        return (
          <React.Fragment key={b.id}>
            {heading && !query && <div className="st-menu-heading">{heading}</div>}
            <button
              type="button"
              role="option"
              aria-selected={i === active}
              data-index={i}
              className="st-menu-item"
              data-active={i === active || undefined}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => command(b)}
            >
              <span className="st-slash-icon">
                <Icon size={16} />
              </span>
              <span className="st-menu-label">
                {b.title}
                <span className="st-menu-desc">{b.desc}</span>
              </span>
              {b.shortcut && <span className="st-small st-muted st-mono">{b.shortcut}</span>}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
});

export default SlashMenu;

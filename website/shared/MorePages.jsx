/**
 * MorePages.jsx — the pages an editor put in the bar (lib/hooks/useNavIndex.js),
 * under one button: always in the phone's dock, and in the bar at the top as
 * soon as their names don't fit. By name, because one small picture can't tell
 * them apart. `button` draws the button from { open, active, toggle }.
 */
import React, { useEffect, useRef, useState } from 'react';
import { isCovered } from '../lib/hooks/useNavIndex';
import './more-pages.css';

export default function MorePages({ pages, path, onGo, button, className = '' }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', away);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', away);
    };
  }, [open]);
  return (
    <div ref={box} className={className}>
      {button({ open, active: pages.some((p) => isCovered(p, path)), toggle: () => setOpen(!open) })}
      {open && (
        <ul className="more-pages">
          {pages.map((p) => (
            <li key={p.to}>
              <a
                href={p.to}
                aria-current={p.to === path ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  if (p.to !== path) onGo(p.to);
                }}
              >
                {p.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** door.jsx — the peeks of a page, for who points at something: until then nothing of it is loaded, and on a phone, where nobody points, nothing at all. `page`: a ref to the page; `slug`: which it is. */
import React, { useEffect, useState } from 'react';
import './peek.css';

let loaded = null;
export default function Peeks({ page, slug }) {
  const [Peek, setPeek] = useState(() => loaded);
  useEffect(() => {
    const root = page.current;
    if (Peek || !root) return undefined;
    const loads = (event) => {
      if (event.pointerType === 'touch' || (event.type === 'focusin' && !event.target.matches('a, button'))) return; // (the page itself takes the focus when it opens)
      off();
      import('./Peek.jsx').then((it) => { loaded = it.default; setPeek(() => loaded); }, () => {});
    };
    const names = ['pointermove', 'focusin'];
    const off = () => names.forEach((name) => root.removeEventListener(name, loads));
    names.forEach((name) => root.addEventListener(name, loads, { passive: true }));
    return off;
  }, [Peek]);
  return Peek && page.current ? <Peek root={page.current} slug={slug} /> : null;
}

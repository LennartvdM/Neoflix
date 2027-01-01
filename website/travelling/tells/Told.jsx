/**
 * Told.jsx — in the film: what is to be seen at this place, for whoever wants to read it (README.md). The words are those a screen reader gets (told.js).
 * There the pointer is over the picture all the time, so it doesn't come by itself: point at the button, and it is there; press it, and it stays, and goes along from place to place, like subtitles.
 */
import React, { useEffect, useRef, useState } from 'react';
import './tells.css';

export default function Told({ words, place, story }) {
  const [stays, setStays] = useState(false);
  const [near, setNear] = useState(false);
  const timer = useRef(0);
  const comes = (yes, after) => { clearTimeout(timer.current); timer.current = setTimeout(() => setNear(yes), after); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { clearTimeout(timer.current); setNear(false); }, [place]); // (one has gone on: only what was asked to stay goes along)
  const open = stays || near;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key !== 'Escape') return; event.stopImmediatePropagation(); setStays(false); setNear(false); };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);
  return (
    <div className={`trv-told${story ? ' story' : ''}`} onPointerEnter={(event) => event.pointerType !== 'touch' && comes(true, 180)} onPointerLeave={(event) => event.pointerType !== 'touch' && comes(false, 200)}>
      <button type="button" aria-label="What’s in the picture" aria-expanded={open} aria-pressed={stays} onClick={() => { clearTimeout(timer.current); setStays(!stays); setNear(false); }}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.6 10 C4.4 5.2 7.2 3.8 10 3.8 S15.6 5.2 18.4 10 C15.6 14.8 12.8 16.2 10 16.2 S4.4 14.8 1.6 10 Z" /><circle cx="10" cy="10" r="2.7" /></svg>
      </button>
      {open ? <div className="tl" key={place}><div><b>In the picture</b><p>{words}</p></div></div> : null}
    </div>
  );
}

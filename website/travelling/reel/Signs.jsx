/**
 * Signs.jsx — the small buttons in the film's picture (signs.js: which, when and on what). Point at one and its peek comes (peek/), and the film holds while one looks; press it and one is there, and the film waits.
 * Where nobody points, on a phone, the same button says where it leads, in the corner of the picture. Loaded with the first play (Reel.jsx).
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PLACES } from '../../wider/content/places.js';
import { pageAddress, partAddress } from '../site.js';
import { element, looks, useReel } from './reel.js';
import { SIGNS, placeAt, signAt } from './signs.js';

const RESTS = 200; // ms the pointer stays on one before the film holds: who only comes by doesn't stop it
const GOES = 300; // ms: reel.css has the same

function Sign({ n, goes, onPress }) {
  const sign = SIGNS[n];
  const ref = useRef(null);
  const waits = useRef(0);
  const held = useRef(false); // (under somebody's pointer it stands still, or it would slip away from it)
  // It goes along with what it is on, picture by picture.
  useLayoutEffect(() => {
    const film = element();
    let id = 0;
    const puts = (t) => { if (held.current) return; const [x, y] = placeAt(sign, t); ref.current.style.transform = `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%)`; };
    puts(film.currentTime);
    if (sign.points.length < 2) return undefined;
    const each = film.requestVideoFrameCallback ? (f) => film.requestVideoFrameCallback((_, { mediaTime }) => f(mediaTime)) : (f) => requestAnimationFrame(() => f(film.currentTime));
    const goesOn = (t) => { if (!ref.current) return; puts(t); id = each(goesOn); };
    id = each(goesOn);
    return () => (film.cancelVideoFrameCallback ? film.cancelVideoFrameCallback(id) : cancelAnimationFrame(id));
  }, [sign]);
  useEffect(() => () => clearTimeout(waits.current), []);
  const comes = (soon) => { held.current = true; clearTimeout(waits.current); waits.current = setTimeout(() => looks(true), soon ? 0 : RESTS); };
  const leaves = () => { held.current = false; clearTimeout(waits.current); looks(false); };
  return (
    <span ref={ref} className={`trv-reel__at${sign.on ? '' : ' under'}${goes ? ' goes' : ''}`} inert={goes ? '' : undefined}>
      <a href={sign.sheet ? `${pageAddress(sign.page)}#sheet-${sign.sheet}` : partAddress(sign.page, sign.part)} className="trv-reel__sign" data-peek={sign.leads} aria-label={`Read about this: ${sign.says}, in “${PLACES[sign.page].title}”`}
        onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); clearTimeout(waits.current); onPress(sign); }}
        onPointerEnter={(event) => event.pointerType !== 'touch' && comes()} onPointerLeave={leaves} onFocus={(event) => event.target.matches(':focus-visible') && comes(true)} onBlur={leaves}><i aria-hidden="true" /><span>{sign.says}</span></a>
    </span>
  );
}

/** `onPress`: a sign, { page, part } or { page, sheet }. */
export default function Signs({ onPress }) {
  const n = useReel((s) => signAt(s.t));
  const [went, setWent] = useState(-1); // (and a moment longer, while it fades)
  const was = useRef(n);
  useEffect(() => {
    if (was.current === n) return undefined;
    setWent(was.current);
    was.current = n;
    const id = setTimeout(() => setWent(-1), GOES);
    return () => clearTimeout(id);
  }, [n]);
  return <div className="trv-reel__signs">{[went === n ? -1 : went, n].map((one) => (one < 0 ? null : <Sign key={one} n={one} goes={one !== n} onPress={onPress} />))}</div>;
}

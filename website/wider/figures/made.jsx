/**
 * made.jsx — the third slide three times, side by side (content/made.js): as it is on this site, as it was made with Framer's own tools, and from parts. Pictures at first, for the slides themselves are
 * films and a video; “Play them” puts the real ones in their place, at the same moment. Each is a window of 1440 x 900 made smaller, so each has the room it was laid out for.
 * Where a page may not show another one (the preview), the pictures stay, and the links under them lead there.
 */
import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../lib/utils/assetUrl.js';
import { TWINS } from '../content/made.js';

const [WIDE, HIGH] = [1440, 900];
const THREE = [
  { id: 'ours', name: 'On this site', says: 'Drawn while you look', still: '/wider/made/ours.webp' },
  { id: 'copy', name: 'Without code', says: 'Framer’s own tools', still: '/wider/made/copy.webp' },
  { id: 'parts', name: 'From parts', says: 'With two tools of ours', still: '/wider/made/parts.webp' },
];

/** The story walks on when one scrolls over it. In here that would hold up the page, so its scrolling goes to the page (only possible where both are one site). */
function letGo(frame) {
  const page = frame.closest('.trv-pg__scroll') || document.scrollingElement;
  try {
    frame.contentWindow.addEventListener('wheel', (e) => { e.stopImmediatePropagation(); e.preventDefault(); page.scrollBy(0, e.deltaY); }, { capture: true, passive: false });
  } catch { /* Another site's: that one has nothing to scroll, and the browser gives it to the page by itself. */ }
}

function Slide({ it, plays, large, enlarge }) {
  const ref = useRef(null);
  const [k, setK] = useState(1 / 3);
  useEffect(() => {
    const looks = new ResizeObserver(([{ contentRect }]) => setK(contentRect.width / WIDE));
    looks.observe(ref.current);
    return () => looks.disconnect();
  }, []);
  return (
    <figure className={large ? 'large' : undefined}>
      <div ref={ref} className="nfg-made__window">
        <img src={assetUrl(it.still)} width={WIDE} height={HIGH} loading="lazy" alt="Four colleagues in a circle. The doctor in the middle has a small camera on their forehead. Beside them: So, a gopro to your forehead. And off you go!" />
        {plays ? <iframe title={`${it.name}: the third slide`} src={TWINS[it.id]} width={WIDE} height={HIGH} style={{ transform: `scale(${k})` }} onLoad={(e) => letGo(e.currentTarget)} /> : null}
      </div>
      <figcaption>
        <b>{it.name}</b> <span>{it.says}</span>
        <span className="nfg-made__ways">
          {plays ? <button type="button" aria-pressed={large} onClick={enlarge}>{large ? 'Smaller' : 'Larger'}</button> : null}
          <a href={TWINS[it.id]} target="_blank" rel="noopener">Open it by itself</a>
        </span>
      </figcaption>
    </figure>
  );
}

export function MadeThrice() {
  const [plays, setPlays] = useState(false);
  const [large, setLarge] = useState(null);
  const [may, setMay] = useState(true);
  useEffect(() => {
    if (!plays) return undefined;
    const no = (e) => { if (/frame|child/.test(e.effectiveDirective || e.violatedDirective)) { setMay(false); setPlays(false); } };
    document.addEventListener('securitypolicyviolation', no);
    return () => document.removeEventListener('securitypolicyviolation', no);
  }, [plays]);
  return (
    <div className="nfg-made">
      <div className="nfg-made__all">{THREE.map((it) => <Slide key={it.id} it={it} plays={plays} large={plays && large === it.id} enlarge={() => setLarge(large === it.id ? null : it.id)} />)}</div>
      {may ? <button type="button" className="nfg-made__play" onClick={() => setPlays(!plays)}>{plays ? 'Stop' : 'Play them'}</button> : null}
    </div>
  );
}

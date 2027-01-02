/** One drawing of the pages (wider/figures/), at the part of a page it belongs to: by the page's slug and the part's number, as in wider/content/more.js. */
import React, { useEffect, useRef } from 'react';
import '../../travelling/travelling.css';
import '../../travelling/page.css';
import '../../wider/figures/stage.css';
import Figure, { GLANCE, figureAt } from '../../wider/figures/Figure.jsx';
import { MORE } from '../../wider/content/more.js';
import { useLook } from './look.js';
import { placeOf } from './anchors.js';
import { tells } from '../../travelling/tells/tells.js';
import '../../travelling/tells/tells.css';
import { cut } from '../../wider/content/places.js';

const Line = ({ text }) => cut(text).map((bit) => (bit.to ? <a key={bit.to + bit.words} href={placeOf(bit.to)}>{bit.words}</a> : bit));
/** Point at a drawing, and it says what is in it (travelling/tells/). The words lie on the page itself, because Framer cuts a component off at its edges. */
const useTells = (style) => {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    const host = Object.assign(document.createElement('div'), { className: 'trv trv-pg nfx-figure nfx-tells' });
    Object.assign(host.style, { position: 'absolute', zIndex: 50, left: 0, top: 0, width: 0, height: 0 });
    Object.entries(style || {}).forEach(([name, v]) => host.style.setProperty(name, v));
    document.body.append(host);
    const done = tells(ref.current, host, document.body);
    return () => { done(); host.remove(); };
  }, [style]);
  return ref;
};
export default function OneFigure({ page, part, unit = -1, look }) {
  const style = useLook(look)[1];
  const ref = useTells(style);
  if (unit >= 0) return <div ref={ref} className="trv trv-pg nfx-figure" style={style}><Figure {...GLANCE} part={{ slug: page, u: unit }} /></div>; // one of the four units, in a small picture under its answer
  const it = MORE[page]?.[part];
  const figure = it && figureAt(page, it);
  if (!figure) return null;
  return <div ref={ref} className="trv trv-pg nfx-figure" style={style}>{it.gist && figure.how === 'instead' ? <p className="trv-pg__gist"><Line text={it.gist} /></p> : null}<Figure {...figure} part={it} line={(text) => <Line text={text} />} /></div>;
}

/** One drawing of the pages (wider/figures/), at the part of a page it belongs to: by the page's slug and the part's number, as in wider/content/more.js. */
import React from 'react';
import '../../travelling/travelling.css';
import '../../travelling/page.css';
import '../../wider/figures/stage.css';
import Figure, { GLANCE, figureAt } from '../../wider/figures/Figure.jsx';
import { MORE } from '../../wider/content/more.js';
import { useLook } from './look.js';
import { placeOf } from './anchors.js';
import { cut } from '../../wider/content/places.js';

const Line = ({ text }) => cut(text).map((bit) => (bit.to ? <a key={bit.to + bit.words} href={placeOf(bit.to)}>{bit.words}</a> : bit));
export default function OneFigure({ page, part, unit = -1, look }) {
  const style = useLook(look)[1];
  if (unit >= 0) return <div className="trv trv-pg nfx-figure" style={style}><Figure {...GLANCE} part={{ slug: page, u: unit }} /></div>; // one of the four units, in a small picture under its answer
  const it = MORE[page]?.[part];
  const figure = it && figureAt(page, it);
  if (!figure) return null;
  return <div className="trv trv-pg nfx-figure" style={style}><Figure {...figure} part={it} line={(text) => <Line text={text} />} /></div>;
}

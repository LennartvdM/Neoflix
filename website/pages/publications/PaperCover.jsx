import React from 'react';
import { yearOf } from './records';
import { assetUrl } from '../../lib/utils/assetUrl';
import './paper-cover.css';

/**
 * PaperCover — a paper drawn as one volume of a series.
 *
 * Nothing here is an image: the cover is set from the record (number,
 * year, the name this site gives the paper, the journal), so it is never
 * out of date and a new paper gets one by existing. The colour walks
 * from the site's navy to its teal along the series, so six covers side
 * by side read as one set. The mark is Neoflix's own — the rings of the
 * logo the homepage's opening slide assembles, from the same file as
 * the site's icon and the navbar's (`public/favicon.svg`): upright,
 * in its own teal, never redrawn; set large and cropped by the corner.
 *
 *   size="full"  the cover on a paper's own page
 *   size="mini"  a spine-sized swatch: colour, mark and number only
 */
const NAVY = [214, 56, 17]; // hsl of the first volume
const TEAL = [184, 44, 31]; // hsl of the last

export function coverTone(number, total) {
  const t = total > 1 ? (number - 1) / (total - 1) : 0;
  const [h, s, l] = NAVY.map((from, i) => from + (TEAL[i] - from) * t);
  return { base: `hsl(${h} ${s}% ${l}%)`, deep: `hsl(${h} ${s + 6}% ${Math.max(l - 7, 6)}%)` };
}

export default function PaperCover({ number, total, name, record, size = 'full', className = '' }) {
  const tone = coverTone(number, total);
  const n = String(number).padStart(2, '0');
  return (
    <span
      className={`paper-cover paper-cover--${size}${className ? ` ${className}` : ''}`}
      style={{ '--cover-base': tone.base, '--cover-deep': tone.deep }}
      aria-hidden="true"
    >
      <img className="paper-cover__mark" src={assetUrl('/favicon.svg')} alt="" draggable="false" />
      {size === 'mini' ? (
        <span className="paper-cover__mini-n">{number}</span>
      ) : (
        <>
          <span className="paper-cover__top">
            <span className="paper-cover__n">{n}</span>
            <span>{yearOf(record)}</span>
          </span>
          <span className="paper-cover__foot">
            <span className="paper-cover__rule" />
            <span className="paper-cover__name">{name}</span>
            <span className="paper-cover__journal">{record.journalAbbrev || record.journal}</span>
          </span>
        </>
      )}
    </span>
  );
}

import React from 'react';
import { yearOf } from './records';
import './paper-cover.css';

/**
 * PaperCover — a paper drawn as one volume of a series.
 *
 * Nothing here is an image: the cover is set from the record (number,
 * year, the name this site gives the paper, the journal), so it is never
 * out of date and a new paper gets one by existing. The colour walks
 * from the site's navy to its teal along the series, and the logo's
 * arcs turn a step further on each volume, so six covers side by side
 * read as one set.
 *
 *   size="full"  the cover on /publications and a paper's own page
 *   size="mini"  a spine-sized swatch: colour, arcs and number only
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
      <svg className="paper-cover__arcs" viewBox="0 0 100 141" focusable="false">
        <g transform={`rotate(${(number - 1) * 52 - 20} 72 38)`}>
          <circle cx="72" cy="38" r="5.2" className="paper-cover__dot" />
          <circle cx="72" cy="38" r="13" pathLength="100" strokeDasharray="64 36" className="paper-cover__arc paper-cover__arc--1" />
          <circle cx="72" cy="38" r="23" pathLength="100" strokeDasharray="58 42" strokeDashoffset="-14" className="paper-cover__arc paper-cover__arc--2" />
          <circle cx="72" cy="38" r="34" pathLength="100" strokeDasharray="44 56" strokeDashoffset="-30" className="paper-cover__arc paper-cover__arc--3" />
        </g>
      </svg>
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

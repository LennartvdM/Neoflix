/**
 * Picture.jsx — a small picture of a place in the story, wherever a page has one.
 *
 * The owner, 2026-12-29: "the 'warm' footage needs extra muting as it's already a spot colour that only works if it's the focus of the story". So what is warm in it (what is on film, and nothing else is) lies under a washed copy of
 * itself, until one points at it; the rest of the picture is as it was. The film does the same by itself beside a text (film/cel.js, `calm`). How far: `--warm` in column.css, 0 to 1.
 */
import React from 'react';

/** The washed copy: only where red stands over blue is there any of it. The same sum as in film/cel.js. Once on a page. */
export const Cools = () => (
  <svg className="trv-cools" width="0" height="0" aria-hidden="true">
    <filter id="trv-cool" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix values=".18 .236 .044 0 .445  .129 .314 .047 0 .45  .159 .313 .118 0 .475  9 0 -9 0 0" />
    </filter>
  </svg>
);

/** Where the strip out of it lies, in a column or a row where there is no room for all of it: 0 its top, 100 its foot. So that no globe, screen or room is cut in half. The rest: 62. */
export const AIMS = { moment: 40, plan: 26, together: 40, packet: 100, wider: 26, teach: 33, units: 43, 'what-is-recorded': 100, 'the-room': 4, 'the-staffs-say': 55, 'what-changed': 50 };

/** `id`: which picture it is (scripts/travelling-stills.mjs). */
export default function Picture({ src, id, lazy = true }) {
  const same = { src, alt: '', loading: lazy ? 'lazy' : undefined, width: 640, height: 412 };
  return (
    <picture className="trv-pic" style={{ '--aim': `${AIMS[id] ?? 62}%` }}>
      <img {...same} />
      <img {...same} className="cool" aria-hidden="true" />
    </picture>
  );
}

/**
 * Picture.jsx — a small picture of a place in the story, wherever a page has one.
 *
 * What is on film is warm, and nothing else is: "a spot colour that only works if it's the focus of the story" (the owner, 2026-12-29). So there are two of each (scripts/travelling-stills.mjs): one in the
 * colours of all the rest, and one with the footage in its own, that comes when one points at it: `--warm` in column.css. (First it was the warm one with its colours washed: "It looks like a colour blind
 * mode rather than a muted palette.") The film does the same by itself beside a text (film/footage.js, `colours`).
 */
import React from 'react';

/** Where the strip out of it lies, in a column or a row where there is no room for all of it: 0 its top, 100 its foot. So that no globe, screen or room is cut in half. The rest: 62. */
export const AIMS = { moment: 40, plan: 26, together: 40, packet: 100, wider: 26, teach: 33, units: 43, 'what-is-recorded': 100, 'the-room': 4, 'the-staffs-say': 55, 'what-changed': 50 };

/** `id`: which picture it is (scripts/travelling-stills.mjs). */
export default function Picture({ src, id, lazy = true }) {
  const same = { src, alt: '', loading: lazy ? 'lazy' : undefined, width: 640, height: 412 };
  return (
    <picture className="trv-pic" style={{ '--aim': `${AIMS[id] ?? 62}%` }}>
      <img {...same} />
      <img {...same} src={src.replace('.webp', '-pale.webp')} className="pale" aria-hidden="true" />
    </picture>
  );
}

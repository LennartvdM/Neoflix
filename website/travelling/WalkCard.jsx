import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { leftWalk, endWalk } from './walk.js';
import './walk-card.css';

// Where sources live. Elsewhere on the site the reader has moved on.
const READING = /^\/(?:toolbox\/|publications\/[^/])/;

/**
 * The card you left comes along to the source, as cards do on the walk,
 * and takes you back to it. It lands whole, then sinks until its top is
 * left, out of the way of the reading. Mounted by App.jsx outside every page.
 */
export default function WalkCard() {
  const { pathname } = useLocation();
  const [, setEnded] = useState(0);
  const left = leftWalk();
  if (!left || !READING.test(pathname)) return null;
  const { tag, headline, to } = left.card;
  return (
    <aside className="walk-card" aria-label="Your walk">
      <Link to={to} className="walk-card__back">
        <span className="walk-card__do">
          <i aria-hidden="true">←</i> Back to where you were
        </span>
        <b>{headline}</b>
        <span className="walk-card__tag">{tag}</span>
      </Link>
      <button
        type="button"
        className="walk-card__end"
        aria-label="Put this card away"
        onClick={() => {
          endWalk();
          setEnded((n) => n + 1);
        }}
      >
        ×
      </button>
    </aside>
  );
}

/** What is round every page of the wider site: where you are, and where you can go. */
import React from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS } from '../travelling/places';
import { FORK_ADDRESS, addressOf } from '../travelling/world';
import { GROUPS, PLACES } from './content/places';

const ORDER = GROUPS.flatMap((g) => g.places);

export function Crumb({ here, children }) {
  return (
    <nav className="wd-crumb" aria-label="Where you are">
      <Link to={`/travelling${FORK_ADDRESS}`}>Neoflix</Link>
      {here ? (
        <>
          <span aria-hidden="true">›</span>
          <Link to="/questions">All questions</Link>
          <span aria-hidden="true">›</span>
          <b aria-current="page">{here}</b>
        </>
      ) : null}
      {children}
    </nav>
  );
}

/** At the foot: back to the story if it asks this too, and the next in order. */
export function On({ slug }) {
  const q = QUESTIONS.findIndex((x) => x.slug === slug);
  const next = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length];
  return (
    <nav className="wd-on" aria-label="On from here">
      {q >= 0 ? <Link to={`/travelling${addressOf(q, 0)}`}><span>In the story</span> The four units’ short answers</Link> : <Link to="/questions"><span>Back to</span> all questions</Link>}
      <Link to={`/questions/${next}`}><span>Next</span> {PLACES[next].title}</Link>
    </nav>
  );
}

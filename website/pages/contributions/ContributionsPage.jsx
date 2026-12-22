/**
 * A page of what visitors sent in (site.contributions.js): what an editor
 * put on it, newest first, and under that the form. One tree for every
 * width: a document, like /privacy.
 */
import React, { useRef } from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { useContentVersion } from '../../lib/contentVersion';
import ContributionForm from './ContributionForm';
import './contributions.css';

const paragraphs = (text) => String(text).split(/\n\s*\n/).filter((p) => p.trim());

const month = (day) => (/^\d{4}-\d{2}-\d{2}$/.test(day) ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`)) : null);

/** One of them as visitors see it; the Studio shows a waiting one with it too. */
export function Contribution({ kind, item, as: Heading = 'h2' }) {
  const byline = kind.fields.filter((f) => f.byline && item[f.at]).map((f) => item[f.at]);
  return (
    <article className="contribution" id={item.id}>
      <Heading className="contribution__title">{item[kind.title]}</Heading>
      <p className="contribution__by">
        {byline.join(' · ')}
        {month(item.on) && (
          <>
            {byline.length > 0 && ' · '}
            <time dateTime={item.on}>{month(item.on)}</time>
          </>
        )}
      </p>
      {kind.fields
        .filter((f) => f.show && item[f.at])
        .map((f) => (
          <section key={f.at} className="contribution__part">
            <h3>{f.show}</h3>
            {paragraphs(item[f.at]).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
    </article>
  );
}

/** `send` is for a page that shows how it works without a server behind it. */
export default function ContributionsPage({ kind, words, items, send }) {
  useContentVersion();
  const navigate = useTransitionNavigate();
  const form = useRef(null);
  const toForm = () => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    form.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    form.current?.querySelector('input, textarea')?.focus({ preventScroll: true });
  };
  return (
    <div className="contributions">
      <div className="contributions__inner">
        <header className="contributions__head">
          <h1>{words.heading}</h1>
          <p>{words.lede}</p>
          {items.length > 0 && (
            <button type="button" className="contributions__button" onClick={toForm}>
              {words.button}
            </button>
          )}
        </header>
        {items.length > 0 ? (
          <div className="contributions__list">
            {items.map((item) => (
              <Contribution key={item.id} kind={kind} item={item} />
            ))}
          </div>
        ) : (
          <p className="contributions__empty">{words.empty}</p>
        )}
        <section className="contributions__form" ref={form} aria-labelledby="send-one">
          <h2 id="send-one">{words.formHeading}</h2>
          <p className="contributions__form-lede">{words.formLede}</p>
          <ContributionForm kind={kind} thanks={words.thanks} send={send} onPrivacy={() => navigate('/privacy')} />
        </section>
      </div>
    </div>
  );
}

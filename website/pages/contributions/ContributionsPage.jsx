/**
 * A page of what visitors sent in (site.contributions.js): what an editor
 * put on it, newest first, each with the answers to it, and under that the form. One tree for every
 * width: a document, like /privacy.
 */
import React, { useRef, useState } from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { useContentVersion } from '../../lib/contentVersion';
import { answersTo } from '../../shared/contributions.js';
import ContributionForm from './ContributionForm';
import './contributions.css';

const paragraphs = (text) => String(text).split(/\n\s*\n/).filter((p) => p.trim());

const month = (day) => (/^\d{4}-\d{2}-\d{2}$/.test(day) ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`)) : null);

/** One of them as visitors see it; the Studio shows a waiting one with it too. */
export function Contribution({ kind, item, as: Heading = 'h2', children }) {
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
      {children}
    </article>
  );
}

/** What was answered to one of them, and the button that opens the form for another answer. */
function Answers({ kind, to, items, words, send, onPrivacy }) {
  const [open, setOpen] = useState(false);
  const form = useRef(null);
  const start = () => {
    setOpen(true);
    requestAnimationFrame(() => form.current?.querySelector('textarea, input')?.focus());
  };
  return (
    <div className="contribution__answers">
      {items.map((item) => (
        <div key={item.id} className="contribution__answer" id={item.id}>
          <p className="contribution__by">
            <strong>{item[kind.title]}</strong>
            {[...kind.fields.filter((f) => f.byline && f.at !== kind.title).map((f) => item[f.at]), month(item.on)].filter(Boolean).map((x) => ` · ${x}`)}
          </p>
          {kind.fields.filter((f) => f.show && item[f.at]).flatMap((f) => paragraphs(item[f.at]).map((p, i) => <p key={f.at + i}>{p}</p>))}
        </div>
      ))}
      {open ? (
        <div className="contribution__reply" ref={form}>
          <p>{words.answerLede}</p>
          <ContributionForm kind={kind} to={to} thanks={words.answerThanks} send={send} onPrivacy={onPrivacy} />
        </div>
      ) : (
        <button type="button" className="contributions__button contributions__button--quiet" onClick={start}>
          {words.answerButton}
        </button>
      )}
    </div>
  );
}

/** `send` is for a page that shows how it works without a server behind it. */
export default function ContributionsPage({ kind, words, items, answers = [], send }) {
  useContentVersion();
  const navigate = useTransitionNavigate();
  const answerKind = answersTo(kind.id);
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
              <Contribution key={item.id} kind={kind} item={item}>
                {answerKind && <Answers kind={answerKind} to={item.id} items={answers.filter((a) => a.to === item.id)} words={words} send={send} onPrivacy={() => navigate('/privacy')} />}
              </Contribution>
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

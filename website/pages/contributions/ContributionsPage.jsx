/**
 * A page of what visitors sent in (site.contributions.js): what an editor
 * put on it, newest first, each with the answers to it, and under that the
 * form. Where there are subjects, `?about=<id>` shows one: what it is about,
 * who works on it and what was sent in about it. One tree for every width: a
 * document, like /privacy.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import { useContentVersion } from '../../lib/contentVersion';
import { answersTo, bylineOf, onPage } from '../../shared/contributions.js';
import { CONTACT_EMAIL } from '../../site.config.js';
import ContributionForm from './ContributionForm';
import './contributions.css';

const paragraphs = (text) => String(text).split(/\n\s*\n/).filter((p) => p.trim());

const month = (day) => (/^\d{4}-\d{2}-\d{2}$/.test(day) ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`)) : null);

/** One of them as visitors see it; the Studio shows a waiting one with it too. */
export function Contribution({ kind, item, as: Heading = 'h2', children }) {
  const byline = bylineOf(kind, item, true);
  const when = bylineOf(kind, item, 'when');
  return (
    <article className="contribution" id={item.id}>
      <Heading className="contribution__title">{item[kind.title]}</Heading>
      {when.length > 0 && <p className="contribution__when">{when.join(' · ')}</p>}
      <p className="contribution__by">
        {byline.join(' · ')}
        {!kind.until && month(item.on) && (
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

/** The subjects, as links: each has an address of its own, and Back works. */
function Subjects({ all, subjects, chosen }) {
  const row = useRef(null);
  // On a phone it is a row to swipe: the chosen one comes into view.
  useEffect(() => {
    const link = row.current?.querySelector('[aria-current]');
    if (link) row.current.scrollLeft += link.getBoundingClientRect().left - row.current.getBoundingClientRect().left - 16;
  }, [chosen?.id]);
  const link = (id, name) => (
    <li key={id || 'all'}>
      <Link to={{ search: id && `?about=${id}` }} aria-current={(chosen?.id || '') === id ? 'true' : undefined}>
        {name}
      </Link>
    </li>
  );
  return (
    <nav className="contributions__subjects" aria-label="Subjects" ref={row}>
      <ul>
        {link('', all)}
        {subjects.map((s) => link(s.id, s.name))}
      </ul>
    </nav>
  );
}

function Subject({ subject, words }) {
  const working = (subject.working || []).filter((w) => w.trim());
  return (
    <section className="contributions__subject" aria-labelledby="subject">
      <h2 id="subject">{subject.name}</h2>
      {subject.about && paragraphs(subject.about).map((p, i) => <p key={i}>{p}</p>)}
      {working.length > 0 && (
        <>
          <h3>{words.working}</h3>
          <ul>
            {working.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </>
      )}
      {words.workingAsk && (
        <p>
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${words.workingAsk}: ${subject.name}`)}`}>{words.workingAsk}</a>
        </p>
      )}
    </section>
  );
}

/** `send` is for a page that shows how it works without a server behind it. */
export default function ContributionsPage({ kind, words, items: everything, answers = [], subjects: given = [], send }) {
  useContentVersion();
  const navigate = useTransitionNavigate();
  const { search, hash } = useLocation();
  const all = onPage(kind, everything);
  const subjects = given.filter((s) => s?.id && s.name?.trim());
  const subject = subjects.find((s) => s.id === new URLSearchParams(search).get('about'));
  const items = subject ? all.filter((x) => x.about === subject.id) : all;
  const answerKind = answersTo(kind.id);
  const page = useRef(null);
  // A link to one of them, as an editor sends it to whoever wrote it: the
  // browser looked for it before this page was there.
  useEffect(() => {
    const id = hash.slice(1);
    if (/^[\w-]+$/.test(id)) page.current?.querySelector(`[id="${id}"]`)?.scrollIntoView({ block: 'start' });
  }, [hash]);
  const form = useRef(null);
  const toForm = () => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    form.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    form.current?.querySelector('input, textarea')?.focus({ preventScroll: true });
  };
  return (
    <div className="contributions" ref={page}>
      <div className="contributions__inner">
        <header className="contributions__head">
          <h1>{words.heading}</h1>
          <p>{words.lede}</p>
          {all.length > 0 && (
            <button type="button" className="contributions__button" onClick={toForm}>
              {words.button}
            </button>
          )}
        </header>
        {subjects.length > 0 && <Subjects all={words.allSubjects} subjects={subjects} chosen={subject} />}
        {subject && <Subject subject={subject} words={words} />}
        {items.length > 0 ? (
          <div className="contributions__list">
            {items.map((item) => (
              <Contribution key={item.id} kind={kind} item={item}>
                {answerKind && <Answers kind={answerKind} to={item.id} items={answers.filter((a) => a.to === item.id)} words={words} send={send} onPrivacy={() => navigate('/privacy')} />}
              </Contribution>
            ))}
          </div>
        ) : (
          <p className="contributions__empty">{subject ? words.subjectEmpty : words.empty}</p>
        )}
        <section className="contributions__form" ref={form} aria-labelledby="send-one">
          <h2 id="send-one">{words.formHeading}</h2>
          <p className="contributions__form-lede">{words.formLede}</p>
          <ContributionForm kind={kind} subjects={subjects} ask={words.subjectAsk} about={subject?.id} thanks={words.thanks} send={send} onPrivacy={() => navigate('/privacy')} />
        </section>
      </div>
    </div>
  );
}

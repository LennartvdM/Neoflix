import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Download, Quote } from 'lucide-react';
import useScrollSpy from '../../lib/hooks/useScrollSpy';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import useTabletLayout from '../../lib/hooks/useTabletLayout';
import useDownloadGuard from '../../lib/hooks/useDownloadGuard';
import { useBackdropTarget } from '../../shared/backdrop/useBackdrop';
import { BLOG_DECK, blogIdxForSection } from '../../shared/backdrop/decks';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import PublicationBundle from './PublicationBundle';
import PaperCover from './PaperCover';
import { PUBLICATIONS_INTRO } from './content';
import { collectionFacts, datePosition, formatDate, licenceInfo, prefaceParts, shortAuthors, yearOf } from './records';
import { vancouver } from './citations';
import { pdfMeta } from './pdfPages';
import './publications-index.css';

/**
 * /publications — the collection.
 *
 * The page is the toolbox's materials put to a publisher's use: a pane
 * of dark glass holding the contents, and a sheet of the site's paper
 * for everything else, both lying on the site's video backdrop.
 *
 * The sheet opens on a masthead (the heading and lede from content.js,
 * the collection's facts counted from records.js, and a timeline of
 * when each paper appeared), then the preface, laid out as a foreword,
 * then the papers. Each paper is a cover (PaperCover — drawn from its
 * record, never an image), its citation details, the opening of its
 * summary and three ways onward: its own page, its PDF, its citation.
 *
 * Every surface renders this one tree. Below 1100px the glass gives
 * way to a row of chips that sticks to the top of the sheet; below
 * 600px (phones) the sheet fills the screen and the backdrop rests.
 */
const NAV_OFFSET = 84;

export default function PublicationsIndex({ sections, bundle, scrollTo }) {
  const scrollRef = useRef(null);
  const { width } = useTabletLayout();
  const phone = width > 0 && width < 600;
  const transitionNavigate = useTransitionNavigate();

  const preface = sections.find((s) => !s.paper) || null;
  const papers = sections.filter((s) => s.paper);
  const total = papers.length;
  const facts = useMemo(() => collectionFacts(papers.map((p) => p.id)), [papers]);

  // Land on the anchor (a shared /publications#providers link) or at the
  // top, before paint, so no other page's scroll shows through.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const target = scrollTo || window.location.hash.slice(1);
    const el = target && document.getElementById(target);
    container.scrollTo({ top: el ? offsetIn(container, el) : 0, behavior: 'instant' });
  }, [scrollTo]);

  const ids = sections.map((s) => s.id);
  const active = useScrollSpy(ids, NAV_OFFSET + 40, scrollRef);
  const deckIdx = blogIdxForSection(active);
  useBackdropTarget('blog', !phone && deckIdx >= 0 ? { kind: 'video', deck: BLOG_DECK, topIdx: deckIdx } : null);

  // Overscroll shows the page colour, not a white flash.
  useEffect(() => {
    const { documentElement: html, body } = document;
    const prev = [html.style.backgroundColor, body.style.backgroundColor];
    html.style.backgroundColor = body.style.backgroundColor = 'var(--cool-page)';
    return () => {
      [html.style.backgroundColor, body.style.backgroundColor] = prev;
    };
  }, []);

  const go = useCallback((id) => {
    const container = scrollRef.current;
    const el = document.getElementById(id);
    if (!container || !el) return;
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({ top: offsetIn(container, el), behavior: smooth ? 'smooth' : 'instant' });
    history.replaceState(null, '', `#${id}`);
  }, []);

  const open = useCallback(
    (path) => (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      transitionNavigate(path);
    },
    [transitionNavigate]
  );

  return (
    <div ref={scrollRef} className="pi-scroll">
      <div className="pi-shell">
        <aside className="pi-rail" aria-label="Contents">
          <div className="pi-rail__glass" aria-hidden="true" />
          <div className="pi-rail__inner">
            <p className="pi-rail__label">Contents</p>
            <ol className="pi-rail__list">
              {preface && (
                <li>
                  <a href="#preface" className="pi-rail__row" aria-current={active === 'preface' ? 'location' : undefined} onClick={jump(go, 'preface')}>
                    <span className="pi-rail__tile">
                      <Quote size={14} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="pi-rail__text">
                      <span className="pi-rail__name">{preface.title}</span>
                      {facts.lead && <span className="pi-rail__meta">{facts.lead}</span>}
                    </span>
                  </a>
                </li>
              )}
              {papers.map((p) => (
                <li key={p.id}>
                  <a href={`#${p.id}`} className="pi-rail__row" aria-current={active === p.id ? 'location' : undefined} onClick={jump(go, p.id)}>
                    <PaperCover size="mini" number={p.number} total={total} name={p.title} record={p.paper} className="pi-rail__cover" />
                    <span className="pi-rail__text">
                      <span className="pi-rail__name">{p.title}</span>
                      <span className="pi-rail__meta">
                        {yearOf(p.paper)} · {p.paper.journalAbbrev || p.paper.journal}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            {bundle && (
              <div className="pi-rail__bundle">
                <PublicationBundle bundle={bundle} variant="sidebar" />
              </div>
            )}
          </div>
        </aside>

        <main className="pi-sheet">
          <header className="pi-mast">
            <p className="pi-eyebrow pi-eyebrow--light">Publications</p>
            <h1 className="pi-mast__title">{PUBLICATIONS_INTRO.heading}</h1>
            {PUBLICATIONS_INTRO.lede && <p className="pi-mast__lede">{PUBLICATIONS_INTRO.lede}</p>}
            <dl className="pi-facts">
              <Fact label={facts.papers === 1 ? 'Paper' : 'Papers'} value={facts.papers} />
              {facts.from && <Fact label="Published" value={facts.from === facts.to ? facts.from : `${facts.from}–${String(facts.to).slice(-2)}`} />}
              <Fact label={facts.journals === 1 ? 'Journal' : 'Journals'} value={facts.journals} />
              {facts.lead && <Fact label="Co-authors" value={facts.coauthors} />}
              {facts.openAccess > 0 && <Fact label="Open access" value={`${facts.openAccess} of ${facts.papers}`} />}
            </dl>
            {facts.from && <Timeline papers={papers} total={total} from={facts.from} to={facts.to} active={active} onPick={go} />}
          </header>

          <nav className="pi-chips" aria-label="Contents">
            <div className="pi-chips__track">
              {preface && (
                <a href="#preface" className="pi-chip" aria-current={active === 'preface' ? 'location' : undefined} onClick={jump(go, 'preface')}>
                  {preface.title}
                </a>
              )}
              {papers.map((p) => (
                <a key={p.id} href={`#${p.id}`} className="pi-chip" aria-current={active === p.id ? 'location' : undefined} onClick={jump(go, p.id)}>
                  <span className="pi-chip__n">{p.number}</span>
                  {p.title}
                </a>
              ))}
            </div>
          </nav>

          {preface && <Foreword section={preface} lead={facts.lead} />}

          <section className="pi-papers" aria-labelledby="pi-papers-title">
            <header className="pi-papers__head">
              <p className="pi-eyebrow">{total === 1 ? 'One paper' : `${spell(total)} papers`}</p>
              <h2 id="pi-papers-title" className="pi-papers__title">
                The papers
              </h2>
              <p className="pi-papers__note">Each has a page of its own: the abstract, a summary in plain words, and the citation in the format you need.</p>
            </header>
            <ol className="pi-papers__list">
              {papers.map((p) => (
                <li key={p.id}>
                  <PaperEntry section={p} total={total} open={open} />
                </li>
              ))}
            </ol>
          </section>

          <footer className="pi-sheet__foot">
            {bundle && <PublicationBundle bundle={bundle} variant="sheet" />}
            <p>
              Each paper links to its version of record through its DOI. Please cite that version.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}

/* ── The masthead ───────────────────────────────────────────────────── */

function Fact({ label, value }) {
  return (
    <div className="pi-fact">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/**
 * When each paper appeared, on a line from the first year to the last.
 * Papers that came out within weeks of each other stack instead of
 * overlapping: each takes the lowest row that has room at its date —
 * room measured in pixels, so a phone stacks where a laptop needn't.
 */
const MARK_ROOM = 8; // px between two covers on one row

function Timeline({ papers, total, from, to, active, onPick }) {
  const track = useRef(null);
  const [room, setRoom] = useState(0.055);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => {
      const mark = parseFloat(getComputedStyle(el).getPropertyValue('--mark-w')) || 30;
      if (el.clientWidth) setRoom((mark + MARK_ROOM) / el.clientWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const years = [];
  for (let y = Number(from); y <= Number(to); y += 1) years.push(y);
  const marks = useMemo(() => {
    const rowEnds = [];
    return papers
      .map((p) => ({ p, x: datePosition(p.paper.published, from, to) }))
      .sort((a, b) => a.x - b.x)
      .map((m) => {
        let row = rowEnds.findIndex((end) => m.x - end >= room);
        if (row < 0) row = rowEnds.length;
        rowEnds[row] = m.x;
        return { ...m, row };
      });
  }, [papers, from, to, room]);
  const rows = Math.max(1, ...marks.map((m) => m.row + 1));

  return (
    <div className="pi-time">
      <p className="pi-time__label" id="pi-time-label">
        When they appeared
      </p>
      <div className="pi-time__scroll">
        <div className="pi-time__track" ref={track} style={{ '--rows': rows }}>
          <ol className="pi-time__marks" aria-labelledby="pi-time-label">
            {marks.map(({ p, x, row }) => (
              <li key={p.id} style={{ '--x': x, '--row': row }} data-active={active === p.id || undefined}>
                <a href={`#${p.id}`} className="pi-time__mark" onClick={jump(onPick, p.id)}>
                  <PaperCover size="mini" number={p.number} total={total} name={p.title} record={p.paper} />
                  <span className="pi-time__tip">
                    <strong>{p.title}</strong>
                    <span>{formatDate(p.paper.published)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="pi-time__axis" aria-hidden="true">
            {years.map((y, i) => (
              <span key={y} className="pi-time__year" style={{ '--i': i, '--n': years.length }}>
                {y}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── The preface, as a foreword ─────────────────────────────────────── */

function Foreword({ section, lead }) {
  const [open, setOpen] = useState(false);
  const { opening, rest, quote, signature, minutes } = useMemo(() => prefaceParts(section.content), [section.content]);
  const signedBy = signature || (lead ? lead.split(' ')[0] : '');

  return (
    <section id={section.id} className="pi-foreword" aria-labelledby="pi-foreword-title">
      <div className="pi-foreword__aside">
        <p className="pi-eyebrow" id="pi-foreword-title">
          {section.title}
        </p>
        {quote && (
          <figure className="pi-foreword__quote">
            <svg className="pi-foreword__mark" viewBox="0 0 50 36" aria-hidden="true" focusable="false">
              <path d="M0 36V22.4C0 10 6.8 2.6 19.6 0l2 5.6c-6.8 2-10.2 6-10.6 12.4H21v18H0Zm29 0V22.4C29 10 35.8 2.6 48.6 0l2 5.6c-6.8 2-10.2 6-10.6 12.4H50v18H29Z" />
            </svg>
            <blockquote>
              <p>{quote}</p>
            </blockquote>
            {signedBy && <figcaption>{signedBy}</figcaption>}
          </figure>
        )}
      </div>
      <div className="pi-foreword__body" data-folded={(rest && !open) || undefined}>
        <div className="pi-prose pi-prose--lead" dangerouslySetInnerHTML={{ __html: renderMarkdown(opening) }} />
        {rest && (
          <>
            <div className="pi-foreword__more" id="pi-foreword-more" data-open={open || undefined} aria-hidden={!open}>
              <div>
                <div className="pi-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(rest) }} />
                {signedBy && <p className="pi-foreword__sign">{signedBy}</p>}
              </div>
            </div>
            <button type="button" className="pi-foreword__toggle" aria-expanded={open} aria-controls="pi-foreword-more" onClick={() => setOpen((v) => !v)}>
              {open ? 'Show less' : `Read the whole ${section.title.toLowerCase()}`}
              {!open && <span className="pi-foreword__time">{minutes} min</span>}
              <ArrowRight size={15} aria-hidden="true" className="pi-foreword__arrow" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/* ── One paper ──────────────────────────────────────────────────────── */

function PaperEntry({ section, total, open }) {
  const { id, paper: record, number, path, pdf, teaser, title } = section;
  const go = open(path);
  return (
    <article id={id} className="pi-paper" aria-labelledby={`${id}-title`}>
      <a className="pi-paper__cover" href={path} onClick={go} tabIndex={-1} aria-hidden="true">
        <PaperCover number={number} total={total} name={title} record={record} />
      </a>
      <div className="pi-paper__head">
        <p className="pi-paper__kicker">
          <span className="pi-paper__n">{String(number).padStart(2, '0')}</span>
          {record.type}
        </p>
        <h3 className="pi-paper__title" id={`${id}-title`}>
          <a href={path} onClick={go}>
            {record.title}
          </a>
        </h3>
      </div>
      <div className="pi-paper__meta">
        <p className="pi-paper__byline">{shortAuthors(record, 3)}</p>
        <p className="pi-paper__source">
          <em>{record.journal}</em>
          <span className="pi-paper__sep" aria-hidden="true">
            {' · '}
          </span>
          <span className="pi-paper__date">{formatDate(record.published)}</span>
          {licenceInfo(record) && <span className="pi-open">Open access</span>}
        </p>
      </div>
      <div className="pi-paper__body">
        {teaser && <div className="pi-prose pi-paper__teaser" dangerouslySetInnerHTML={{ __html: renderMarkdown(teaser) }} />}
        <div className="pi-paper__actions">
          <a className="pi-btn pi-btn--primary" href={path} onClick={go}>
            Read the article
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          {pdf && <PdfButton pdf={pdf} />}
          <CiteButton record={record} />
        </div>
      </div>
    </article>
  );
}

function PdfButton({ pdf }) {
  const guard = useDownloadGuard(pdf.src);
  const meta = pdfMeta(pdf);
  return (
    <a
      className={`pi-btn${guard.cooling ? ' is-cooling' : ''}`}
      href={assetUrl(pdf.src)}
      download
      aria-disabled={guard.cooling || undefined}
      aria-label={guard.cooling ? `Download ready again in ${guard.secondsLeft} seconds` : `Download the PDF, ${meta}`}
      onClick={guard.onClick}
    >
      <Download size={16} aria-hidden="true" />
      {guard.cooling ? (
        `Ready again in ${guard.secondsLeft}s`
      ) : (
        <>
          PDF{meta && <span className="pi-btn__meta">{meta}</span>}
        </>
      )}
    </a>
  );
}

function CiteButton({ record }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const text = vancouver(record);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand?.('copy');
      area.remove();
      if (!ok) return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" className="pi-btn pi-btn--quiet" onClick={copy} title="Copies the citation in Vancouver style">
      {copied ? <Check size={16} aria-hidden="true" /> : <Quote size={15} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Citation copied' : 'Copy citation'}</span>
    </button>
  );
}

/* ── helpers ────────────────────────────────────────────────────────── */

function offsetIn(container, el) {
  const top = el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
  const sticky = container.querySelector('.pi-chips');
  const chips = sticky && getComputedStyle(sticky).display !== 'none' ? sticky.offsetHeight : 0;
  const nav = window.innerWidth < 600 ? 0 : NAV_OFFSET - 20;
  return Math.max(0, top - nav - chips - 16);
}

function jump(go, id) {
  return (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(id);
  };
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
function spell(n) {
  return WORDS[n] || String(n);
}

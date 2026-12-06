import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Download, PenLine, Quote } from 'lucide-react';
import useScrollSpy from '../../lib/hooks/useScrollSpy';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import useDownloadGuard from '../../lib/hooks/useDownloadGuard';
import { useBackdropTarget } from '../../shared/backdrop/useBackdrop';
import { BLOG_DECK, blogIdxForSection } from '../../shared/backdrop/decks';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import PublicationBundle from './PublicationBundle';
import PaperCover from './PaperCover';
import { PUBLICATIONS_INTRO } from './content';
import { collectionFacts, doiUrl, formatDate, licenceInfo, prefaceParts, yearOf } from './records';
import { vancouver } from './citations';
import { pdfMeta } from './pdfPages';
import './publications-index.css';

/**
 * /publications — the collection.
 *
 * The page is the toolbox's materials put to a publisher's use, laid
 * on the site's video backdrop: a pane of dark glass holding the
 * contents, a masthead that is a window onto the video, then cards of
 * the site's paper — the preface (its opening, folding out into the
 * whole) and one per paper — with the video showing between them. The backdrop follows
 * the card being read (sectionToVideo in content.js).
 *
 * The masthead holds the heading and lede from content.js and the
 * collection's facts, counted from records.js. Each paper is a
 * catalogue record, in pieces that each sit where they belong: a label
 * on the record's edge (number, type, year); the record itself (title,
 * every author, the opening of its summary, three ways onward, and at
 * its foot the identifiers: DOI, licence, access); and the "Published
 * in" slip with the journal, volume, issue, pages and date, tucked over
 * the record's edge. They lie on the publisher's page where the paper
 * stands, which is the entry's ground: full bleed, unframed, showing
 * down the left and across the top, the record running past its lower
 * edge.
 *
 * Every surface renders this one tree. Below 1100px the glass gives
 * way to a row of chips that sticks to the top of the column; below
 * 600px (phones) the cards run nearly edge to edge.
 */
const NAV_OFFSET = 84;

export default function PublicationsIndex({ sections, bundle, scrollTo }) {
  const scrollRef = useRef(null);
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
  useBackdropTarget('blog', deckIdx >= 0 ? { kind: 'video', deck: BLOG_DECK, topIdx: deckIdx } : null);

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
                      <PenLine size={14} strokeWidth={2.2} aria-hidden="true" />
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

        <main className="pi-main">
          <header className="pi-mast">
            <h1 className="pi-mast__title">{PUBLICATIONS_INTRO.heading}</h1>
            {PUBLICATIONS_INTRO.lede && <p className="pi-mast__lede">{PUBLICATIONS_INTRO.lede}</p>}
            <dl className="pi-facts">
              <Fact label={facts.papers === 1 ? 'Paper' : 'Papers'} value={facts.papers} />
              {facts.from && <Fact label="Published" value={facts.from === facts.to ? facts.from : `${facts.from}–${String(facts.to).slice(-2)}`} />}
              <Fact label={facts.journals === 1 ? 'Journal' : 'Journals'} value={facts.journals} />
              {facts.lead && <Fact label="Co-authors" value={facts.coauthors} />}
              {facts.openAccess > 0 && <Fact label="Open access" value={`${facts.openAccess} of ${facts.papers}`} />}
            </dl>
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

          {preface && <Preface section={preface} lead={facts.lead} />}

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
                  <PaperEntry section={p} open={open} lead={facts.lead} />
                </li>
              ))}
            </ol>
          </section>

          <footer className="pi-card pi-foot">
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

/* ── The preface ───────────────────────────────────────────────────── */

function Preface({ section, lead }) {
  const [open, setOpen] = useState(false);
  const { opening, rest, signature, minutes } = useMemo(() => prefaceParts(section.content), [section.content]);
  const signedBy = signature || (lead ? lead.split(' ')[0] : '');

  return (
    <section id={section.id} className="pi-card pi-preface" aria-labelledby="pi-preface-title">
      <p className="pi-eyebrow" id="pi-preface-title">
        {section.title}
      </p>
      <div className="pi-preface__body" data-folded={(rest && !open) || undefined}>
        <div className="pi-prose pi-prose--lead" dangerouslySetInnerHTML={{ __html: renderMarkdown(opening) }} />
        {rest && (
          <>
            <div className="pi-preface__more" id="pi-preface-more" data-open={open || undefined} aria-hidden={!open}>
              <div>
                <div className="pi-prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(rest) }} />
                {signedBy && <p className="pi-preface__sign">{signedBy}</p>}
              </div>
            </div>
            <button type="button" className="pi-preface__toggle" aria-expanded={open} aria-controls="pi-preface-more" onClick={() => setOpen((v) => !v)}>
              {open ? 'Show less' : `Read the whole ${section.title.toLowerCase()}`}
              {!open && <span className="pi-preface__time">{minutes} min</span>}
              <ArrowRight size={15} aria-hidden="true" className="pi-preface__arrow" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/* ── One paper ──────────────────────────────────────────────────────── */

function PaperEntry({ section, open, lead }) {
  const { id, paper: record, number, path, pdf, teaser } = section;
  const go = open(path);
  const doi = doiUrl(record);
  return (
    <article id={id} className={`pi-entry${record.preview ? ' pi-entry--ground' : ''}`} aria-labelledby={`${id}-title`}>
      {/* The publisher's page as the ground the record lies on: full
          bleed inside the entry, no frame of its own. Linked, for the
          pointer only, to where it is; the record's doi field is the
          link for everyone else. */}
      {record.preview && doi && (
        <a
          className="pi-ground"
          href={doi}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          style={{ backgroundImage: `url("${assetUrl(record.preview)}")` }}
        >
          <span className="pi-ground__tag">
            {record.publisher}
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </span>
        </a>
      )}
      <div className="pi-card pi-record">
        {/* The label on its spine: number, kind, year. */}
        <p className="pi-label">
          <span className="pi-label__n">{String(number).padStart(2, '0')}</span>
          <span>{record.type}</span>
          <span className="pi-label__year">{yearOf(record)}</span>
        </p>
        <h3 className="pi-record__title" id={`${id}-title`}>
          <a href={path} onClick={go}>
            {record.title}
          </a>
        </h3>
        <p className="pi-record__authors">
          {record.authors.map((name, i) => (
            <React.Fragment key={name}>
              {i > 0 && ', '}
              {name === lead ? <strong>{name}</strong> : name}
            </React.Fragment>
          ))}
        </p>
        {teaser && <div className="pi-prose pi-record__teaser" dangerouslySetInnerHTML={{ __html: renderMarkdown(teaser) }} />}
        <div className="pi-record__actions">
          <a className="pi-btn pi-btn--primary" href={path} onClick={go}>
            Read the article
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          {pdf && <PdfButton pdf={pdf} />}
          <CiteButton record={record} />
        </div>
        <RecordId record={record} doi={doi} />
      </div>
      <RecordSlip record={record} />
    </article>
  );
}

// A DOI may break after its registrant prefix (10.1016/) rather than at
// any character — '10.1016/j.resuscitation.2023.110053'.
const doiPrefix = (doi) => doi.slice(0, doi.indexOf('/') + 1);
const doiSuffix = (doi) => doi.slice(doi.indexOf('/') + 1);

/**
 * Where the paper stands, as the slip a publisher sets beside an
 * article: "Published in", the journal, then volume, issue, pages and
 * date one key and value per line, as a catalogue (or the YAML behind
 * one) has them. Empty fields are left out rather than shown as dashes.
 */
function RecordSlip({ record }) {
  const pages = record.pages ? String(record.pages) : '';
  const fields = [
    ['volume', record.volume],
    ['issue', record.issue],
    [/[–-]/.test(pages) ? 'pages' : 'article', pages],
    ['published', formatDate(record.published)],
  ].filter(([, value]) => value);
  return (
    <aside className="pi-slip" aria-label="Where it is published">
      <p className="pi-slip__kicker">Published in</p>
      <p className="pi-slip__journal">{record.journal}</p>
      <dl className="pi-fields">
        {fields.map(([key, value]) => (
          <div key={key} className={`pi-field pi-field--${key}`}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

/**
 * The paper's identifiers at the foot of its record, where a call
 * number goes: its DOI, and its licence and access when it is open.
 */
function RecordId({ record, doi }) {
  const licence = licenceInfo(record);
  if (!doi && !licence) return null;
  return (
    <dl className="pi-id">
      {doi && (
        <div className="pi-id__doi">
          <dt>doi</dt>
          <dd>
            <a href={doi} target="_blank" rel="noopener noreferrer">
              {doiPrefix(record.doi)}<wbr />{doiSuffix(record.doi)}
            </a>
          </dd>
        </div>
      )}
      {licence && (
        <>
          <div>
            <dt>licence</dt>
            <dd>{licence.code}</dd>
          </div>
          <div>
            <dt>access</dt>
            <dd className="pi-id__open">open</dd>
          </div>
        </>
      )}
    </dl>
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

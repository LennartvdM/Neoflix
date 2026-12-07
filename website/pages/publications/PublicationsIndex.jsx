import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  LockOpen,
  PenLine,
} from 'lucide-react';
import useScrollSpy from '../../lib/hooks/useScrollSpy';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import useDownloadGuard from '../../lib/hooks/useDownloadGuard';
import { useBackdropTarget } from '../../shared/backdrop/useBackdrop';
import { BLOG_DECK, blogIdxForSection } from '../../shared/backdrop/decks';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import PublicationBundle from './PublicationBundle';
import { PUBLICATIONS_INTRO, partsInOrder } from './content';
import {
  authorLink,
  collectionFacts,
  doiUrl,
  formatDate,
  keywordUrl,
  licenceInfo,
  pmcUrl,
  prefaceParts,
  publisherUrl,
  pubmedUrl,
  yearOf,
} from './records';
import { vancouver } from './citations';
import { pdfMeta } from './pdfPages';
import './publications-index.css';
import { useContentVersion } from '../../lib/contentVersion';

/**
 * /publications — the collection.
 *
 * The page is the toolbox's materials put to a publisher's use, laid
 * on the site's video backdrop: a pane of dark glass holding the
 * contents (a plain numbered list), a masthead that is a window onto the video, then cards of
 * the site's paper — the preface (its opening, folding out into the
 * whole) and one per paper — with the video showing between them. The backdrop follows
 * the card being read (sectionToVideo in content.js).
 *
 * The masthead holds the heading and lede from content.js and the
 * collection's facts, counted from records.js. Each paper is set out
 * the way its publisher sets out an article's page, in the site's own
 * type, and broken into its parts — tiles with the video in the gaps
 * between them, rounded only where they are the entry's outside:
 * the top of the publisher's page (printed in navy, a background);
 * read it / download the PDF; the article's header — type | open
 * access | published, the title, the authors, the citation line and
 * the DOI; the summary's opening and the keywords; and what is known about the
 * article — its history, licence and publisher.
 *
 * Every surface renders this one tree. Below 1100px the glass gives
 * way to a row of chips that sticks to the top of the column; below
 * 600px (phones) the cards run nearly edge to edge.
 */
const NAV_OFFSET = 84;

export default function PublicationsIndex({ sections, bundle, scrollTo }) {
  // The Studio's preview can change the words under this page (lib/contentVersion.js).
  useContentVersion();
  const scrollRef = useRef(null);
  const transitionNavigate = useTransitionNavigate();

  const preface = sections.find((s) => !s.paper) || null;
  const papers = sections.filter((s) => s.paper);
  // The order of the page's parts is the editor's (content.js); the
  // contents list the preface and the papers in that order too.
  const parts = partsInOrder();
  const prefaceFirst = parts.indexOf('preface') < parts.indexOf('papers');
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
  useBackdropTarget(
    'blog',
    deckIdx >= 0 ? { kind: 'video', deck: BLOG_DECK, topIdx: deckIdx } : null
  );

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
    container.scrollTo({
      top: offsetIn(container, el),
      behavior: smooth ? 'smooth' : 'instant',
    });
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

  const railPreface = preface && (
    <li>
      <a
        href="#preface"
        className="pi-rail__row"
        aria-current={active === 'preface' ? 'location' : undefined}
        onClick={jump(go, 'preface')}
      >
        <span className="pi-rail__n" aria-hidden="true" />
        <span className="pi-rail__name">{preface.title}</span>
      </a>
    </li>
  );
  const chipPreface = preface && (
    <a
      href="#preface"
      className="pi-chip"
      aria-current={active === 'preface' ? 'location' : undefined}
      onClick={jump(go, 'preface')}
    >
      {preface.title}
    </a>
  );

  return (
    <div ref={scrollRef} className="pi-scroll">
      <div className="pi-shell">
        <aside className="pi-rail" aria-label="Contents">
          <div className="pi-rail__glass" aria-hidden="true" />
          <div className="pi-rail__inner">
            <p className="pi-rail__label">Contents</p>
            <ol className="pi-rail__list">
              {preface && prefaceFirst && railPreface}
              {papers.map((p) => (
                <li key={p.id}>
                  <a
                    href={`#${p.id}`}
                    className="pi-rail__row"
                    aria-current={active === p.id ? 'location' : undefined}
                    onClick={jump(go, p.id)}
                  >
                    <span className="pi-rail__n">{p.number}</span>
                    <span className="pi-rail__name">{p.title}</span>
                  </a>
                </li>
              ))}
              {preface && !prefaceFirst && railPreface}
            </ol>
            {bundle && (
              <div className="pi-rail__bundle">
                <PublicationBundle bundle={bundle} variant="sidebar" />
              </div>
            )}
          </div>
        </aside>

        <main className="pi-main">
          {parts.map((part) =>
            part === 'heading' ? (
              <React.Fragment key="heading">
                <header className="pi-mast">
                  <h1 className="pi-mast__title">{PUBLICATIONS_INTRO.heading}</h1>
                  {PUBLICATIONS_INTRO.lede && (
                    <p className="pi-mast__lede">{PUBLICATIONS_INTRO.lede}</p>
                  )}
                  <dl className="pi-facts">
                    <Fact
                      label={facts.papers === 1 ? 'Paper' : 'Papers'}
                      value={facts.papers}
                    />
                    {facts.from && (
                      <Fact
                        label="Published"
                        value={
                          facts.from === facts.to
                            ? facts.from
                            : `${facts.from}–${String(facts.to).slice(-2)}`
                        }
                      />
                    )}
                    <Fact
                      label={facts.journals === 1 ? 'Journal' : 'Journals'}
                      value={facts.journals}
                    />
                    {facts.lead && <Fact label="Co-authors" value={facts.coauthors} />}
                    {facts.openAccess > 0 && (
                      <Fact
                        label="Open access"
                        value={`${facts.openAccess} of ${facts.papers}`}
                      />
                    )}
                  </dl>
                </header>

                <nav className="pi-chips" aria-label="Contents">
                  <div className="pi-chips__track">
                    {prefaceFirst && chipPreface}
                    {papers.map((p) => (
                      <a
                        key={p.id}
                        href={`#${p.id}`}
                        className="pi-chip"
                        aria-current={active === p.id ? 'location' : undefined}
                        onClick={jump(go, p.id)}
                      >
                        <span className="pi-chip__n">{p.number}</span>
                        {p.title}
                      </a>
                    ))}
                    {!prefaceFirst && chipPreface}
                  </div>
                </nav>
              </React.Fragment>
            ) : part === 'preface' ? (
              preface && <Preface key="preface" section={preface} lead={facts.lead} />
            ) : (
              <section
                key="papers"
                className="pi-papers"
                aria-labelledby="pi-papers-title"
              >
                <header className="pi-papers__head">
                  <p className="pi-eyebrow">
                    {total === 1 ? 'One paper' : `${spell(total)} papers`}
                  </p>
                  <h2 id="pi-papers-title" className="pi-papers__title">
                    The papers
                  </h2>
                  <p className="pi-papers__note">
                    Each has a page of its own: the abstract, a summary in plain words,
                    and the citation in the format you need.
                  </p>
                </header>
                <ol className="pi-papers__list">
                  {papers.map((p) => (
                    <li key={p.id}>
                      <PaperEntry
                        section={p}
                        open={open}
                        lead={facts.lead}
                        total={total}
                      />
                    </li>
                  ))}
                </ol>
              </section>
            )
          )}

          <footer className="pi-card pi-foot">
            {bundle && <PublicationBundle bundle={bundle} variant="sheet" />}
            <p>
              Each paper links to its version of record through its DOI. Please cite that
              version.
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
  const { opening, rest, signature, minutes } = useMemo(
    () => prefaceParts(section.content),
    [section.content]
  );
  const signedBy = signature || (lead ? lead.split(' ')[0] : '');

  return (
    <section
      id={section.id}
      className="pi-card pi-preface"
      aria-labelledby="pi-preface-title"
    >
      <p className="pi-eyebrow" id="pi-preface-title">
        {section.title}
      </p>
      <div className="pi-preface__body" data-folded={(rest && !open) || undefined}>
        <div
          className="pi-prose pi-prose--lead"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(opening) }}
        />
        {rest && (
          <>
            <div
              className="pi-preface__more"
              id="pi-preface-more"
              data-open={open || undefined}
              aria-hidden={!open}
            >
              <div>
                <div
                  className="pi-prose"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(rest) }}
                />
                {signedBy && <p className="pi-preface__sign">{signedBy}</p>}
              </div>
            </div>
            <button
              type="button"
              className="pi-preface__toggle"
              aria-expanded={open}
              aria-controls="pi-preface-more"
              onClick={() => setOpen((v) => !v)}
            >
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

function PaperEntry({ section, open, lead, total }) {
  const { id, paper: record, number, path, pdf, teaser } = section;
  const go = open(path);
  const doi = doiUrl(record);
  const licence = licenceInfo(record);
  const year = yearOf(record);
  const band = record.preview ? { '--shot': `url("${assetUrl(record.preview)}")` } : null;
  const summary = Boolean(teaser) || record.keywords?.length > 0;

  // What a publisher lists under "About this article". Whatever has a
  // place of its own elsewhere links to it: the licence to its deed, the
  // publisher to its site, the paper's identifiers to its records in
  // PubMed and PubMed Central.
  const about = [
    [
      'Received',
      record.received && (
        <time dateTime={record.received}>{formatDate(record.received)}</time>
      ),
    ],
    [
      'Accepted',
      record.accepted && (
        <time dateTime={record.accepted}>{formatDate(record.accepted)}</time>
      ),
    ],
    [
      'Published',
      record.published && (
        <time dateTime={record.published}>{formatDate(record.published)}</time>
      ),
    ],
    [
      licence ? 'Licence' : 'Rights',
      licence ? (
        licence.url ? (
          <Out href={licence.url} rel="license" title={licence.name}>
            {licence.code} 4.0
          </Out>
        ) : (
          licence.code
        )
      ) : (
        record.publisher && `© ${record.publisher}`
      ),
    ],
    [
      'Publisher',
      record.publisher && (
        <Out href={publisherUrl(record)} title={`${record.publisher}’s own site`}>
          {record.publisher}
        </Out>
      ),
    ],
    [
      'PubMed',
      record.pmid && (
        <Out href={pubmedUrl(record)} title="This paper’s record in PubMed">
          {record.pmid}
        </Out>
      ),
    ],
    [
      'PMC',
      record.pmcid && (
        <Out href={pmcUrl(record)} title="The full text, free, in PubMed Central">
          {record.pmcid}
        </Out>
      ),
    ],
  ].filter(([, value]) => value);

  return (
    <article
      id={id}
      className={`pi-entry${band ? '' : ' pi-entry--plain'}${summary ? '' : ' pi-entry--brief'}`}
      aria-labelledby={`${id}-title`}
    >
      {/* The top of the publisher's page — their name, the journal,
          their menu — printed in the site's navy and running out to
          the right: a print of their page, not a menu of ours. Linked,
          for the pointer only, to where it is (and shown in its own
          colours while pointed at); the DOI below is the link for
          everyone else. */}
      {band &&
        (doi ? (
          <a
            className="pi-piece pi-entry__band"
            href={doi}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            style={band}
          />
        ) : (
          <div className="pi-piece pi-entry__band" aria-hidden="true" style={band} />
        ))}

      <header className="pi-piece pi-entry__head">
        <p className="pi-art__kind">
          <span>{record.type}</span>
          {licence && (
            <span className="pi-art__open">
              <Out href={licence.url} rel="license" title={licence.name}>
                <LockOpen size={13} strokeWidth={2.4} aria-hidden="true" />
                Open access
              </Out>
            </span>
          )}
          {record.published && (
            <span>
              Published:{' '}
              <time dateTime={record.published}>{formatDate(record.published)}</time>
            </span>
          )}
          <span className="pi-art__n" aria-label={`Paper ${number} of ${total}`}>
            {number} / {total}
          </span>
        </p>

        <h3 className="pi-art__title" id={`${id}-title`}>
          <a href={path} onClick={go}>
            {record.title}
          </a>
        </h3>

        <p className="pi-art__authors">
          {record.authors.map((name, i) => {
            // Each name goes to the author: their ORCID record where
            // they have claimed this paper on it, otherwise PubMed's
            // list of their papers.
            const Name = name === lead ? 'strong' : 'span';
            const link = authorLink(name, record);
            return (
              <React.Fragment key={name}>
                {i > 0 && ', '}
                <Name>
                  <Out href={link?.href} title={link?.title}>
                    {name}
                  </Out>
                </Name>
              </React.Fragment>
            );
          })}
        </p>

        <p className="pi-art__cite">
          <span className="pi-art__ref">
            <em>
              <Out
                href={record.journalUrl}
                title={`${record.journal}: the journal’s own site`}
              >
                {record.journal}
              </Out>
            </em>
            {record.volume && (
              <>
                {' '}
                <strong>{record.volume}</strong>
                {record.issue && `(${record.issue})`}
              </>
            )}
            {record.pages && (
              <>
                , <span className="pi-art__pages">{record.pages}</span>
              </>
            )}
            {year && ` (${year})`}
          </span>
          <CiteButton record={record} />
        </p>
        {doi && (
          <p className="pi-art__doi">
            <a href={doi} target="_blank" rel="noopener noreferrer">
              https://doi.org/
              <wbr />
              {record.doi.slice(0, -4)}
              {/* the arrow stays with the DOI's last characters */}
              <span className="pi-art__doi-end">
                {record.doi.slice(-4)}
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            </a>
          </p>
        )}
      </header>

      {summary && (
        <div className="pi-piece pi-entry__body">
          {teaser && (
            <div
              className="pi-art__summary"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(teaser) }}
            />
          )}

          {record.keywords?.length > 0 && (
            <p className="pi-art__keywords">
              <strong>Keywords:</strong>{' '}
              {record.keywords.map((keyword, i) => (
                <React.Fragment key={keyword}>
                  {i > 0 && '; '}
                  <Out
                    href={keywordUrl(keyword)}
                    title={`Papers on “${keyword}” in PubMed`}
                  >
                    {keyword}
                  </Out>
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
      )}

      <div className="pi-piece pi-entry__actions">
        <a className="pi-act pi-act--primary" href={path} onClick={go}>
          Read the article
          <ArrowRight size={16} aria-hidden="true" />
        </a>
        {pdf && <PdfButton pdf={pdf} />}
      </div>

      <aside className="pi-piece pi-entry__about" aria-labelledby={`${id}-about`}>
        <h4 className="pi-art__h" id={`${id}-about`}>
          About this article
        </h4>
        <dl className="pi-about">
          {about.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </article>
  );
}

/**
 * A fact that has a place of its own elsewhere, linked to it in a new
 * tab; without an address it is the plain words.
 */
function Out({ href, rel, title, children }) {
  if (!href) return children;
  return (
    <a
      href={href}
      target="_blank"
      rel={`noopener noreferrer${rel ? ` ${rel}` : ''}`}
      title={title}
    >
      {children}
    </a>
  );
}

function PdfButton({ pdf }) {
  const guard = useDownloadGuard(pdf.src);
  const meta = pdfMeta(pdf);
  return (
    <a
      className={`pi-act${guard.cooling ? ' is-cooling' : ''}`}
      href={assetUrl(pdf.src)}
      download
      aria-disabled={guard.cooling || undefined}
      aria-label={
        guard.cooling
          ? `Download ready again in ${guard.secondsLeft} seconds`
          : `Download the PDF, ${meta}`
      }
      onClick={guard.onClick}
    >
      <span className="pi-act__text">
        {guard.cooling ? `Ready again in ${guard.secondsLeft}s` : 'Download PDF'}
        <span className="pi-act__meta">{meta}</span>
      </span>
      <Download size={16} aria-hidden="true" />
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
    <button
      type="button"
      className="pi-art__citebtn"
      onClick={copy}
      title="Copies the citation in Vancouver style"
    >
      <span aria-live="polite">{copied ? 'Citation copied' : 'Cite this article'}</span>
      {copied && <Check size={14} aria-hidden="true" />}
    </button>
  );
}

/* ── helpers ────────────────────────────────────────────────────────── */

function offsetIn(container, el) {
  const top =
    el.getBoundingClientRect().top -
    container.getBoundingClientRect().top +
    container.scrollTop;
  const sticky = container.querySelector('.pi-chips');
  const chips =
    sticky && getComputedStyle(sticky).display !== 'none' ? sticky.offsetHeight : 0;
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

const WORDS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];
function spell(n) {
  return WORDS[n] || String(n);
}

import React, { useCallback, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, ExternalLink, LockOpen } from 'lucide-react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import useDownloadGuard from '../../lib/hooks/useDownloadGuard';
import { useBackdropTarget } from '../../shared/backdrop/useBackdrop';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import { sections, pdfFor } from './content';
import {
  recordForSlug,
  doiUrl,
  formatDate,
  yearOf,
  orcidFor,
  authorLink,
  keywordUrl,
  pubmedUrl,
  pmcUrl,
  publisherUrl,
  licenceInfo,
  abstractParts,
  papersWithPages,
  publicationRecords,
  paperPath,
} from './records';
import { vancouver, apa, apaText, bibtex, ris, citeKey } from './citations';
import { pdfMeta } from './pdfPages';
import PaperCover from './PaperCover';
import PublisherGround from './PublisherGround';
import './paper-page.css';
import { useContentVersion } from '../../lib/contentVersion';

/**
 * /publications/<slug> — one paper, the way a journal presents it.
 *
 * Everything on this page is generated from two places: the paper's
 * record in records.js (title, byline, journal, dates, DOI, licence,
 * keywords, abstract, PDF) and its summary in content.js (the site's own
 * account of the paper, in plain words). Nothing here is typed twice, so
 * a correction made once — in the Studio or by hand — reaches the page,
 * the citations, the index, and the metadata search engines read.
 *
 * The publisher's copy is the version of record: it leads the actions,
 * and every citation points at it through the DOI. The PDF here is the
 * convenience copy.
 */
export default function PaperPage() {
  // The Studio's preview can change the words under this page (lib/contentVersion.js).
  useContentVersion();
  const { slug } = useParams();
  const found = recordForSlug(slug);
  const transitionNavigate = useTransitionNavigate();
  const pdf = found ? pdfFor(found.id) : null;
  // Same brake the publications page uses, keyed to the same file, so a
  // paper's two homes can't be used to double the allowance.
  const guard = useDownloadGuard(pdf?.src);

  // A paper reads better against the flat page colour than against
  // moving footage.
  useBackdropTarget('blog', null);

  const go = useCallback(
    (event, to) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
      event.preventDefault();
      transitionNavigate(to);
    },
    [transitionNavigate]
  );

  const onBodyClick = useCallback(
    (event) => {
      const link = event.target.closest('a[data-internal]');
      if (link) go(event, link.getAttribute('href'));
    },
    [go]
  );

  if (!found) return <Navigate to="/publications" replace />;

  const { id, record } = found;
  const section = sections.find((s) => s.id === id);
  const order = papersWithPages();
  const position = order.indexOf(id);
  const doi = doiUrl(record);
  const licence = licenceInfo(record);
  const parts = abstractParts(record.abstract);
  const where = [
    record.volume && `Volume ${record.volume}`,
    record.issue && `Issue ${record.issue}`,
    record.pages && (/^e?\d+$/.test(record.pages) ? `Article ${record.pages}` : `Pages ${record.pages}`),
  ].filter(Boolean);

  return (
    <main className="paper-page">
      <div className="paper-page__inner">
        <nav className="paper-page__crumbs" aria-label="Breadcrumb">
          <a href="/publications" onClick={(e) => go(e, '/publications')}>
            <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
            Publications
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{section?.title || record.type}</span>
        </nav>

        <header className={`paper-page__masthead${record.preview ? ' paper-page__masthead--publisher' : ''}`}>
          <PublisherGround record={record} tone="navy" />
          {position >= 0 && (
            <PaperCover
              className="paper-page__cover"
              number={position + 1}
              total={order.length}
              name={section?.title || record.type}
              record={record}
            />
          )}
          <div className="paper-page__kicker">
            <span>{record.type || 'Article'}</span>
            {licence && (
              <Out className="paper-page__open" href={licence.url} rel="license" title={licence.name}>
                <LockOpen size={12} strokeWidth={2.4} aria-hidden="true" />
                Open access
              </Out>
            )}
            {position >= 0 && (
              <span className="paper-page__count">
                Paper {position + 1} of {order.length}
              </span>
            )}
          </div>
          <h1>{record.title}</h1>
          <Byline authors={record.authors} record={record} />
          <p className="paper-page__source">
            <cite>
              <Out href={record.journalUrl} title={`${record.journal}: the journal’s own site`}>
                {record.journal}
              </Out>
            </cite>
            {where.length > 0 && <span>{where.join(', ')}</span>}
            {record.published && (
              <span>
                Published <time dateTime={record.published}>{formatDate(record.published)}</time>
              </span>
            )}
          </p>
        </header>

        <div className="paper-page__layout">
          <article className="paper-page__main">
            {parts.length > 0 ? (
              <section className="paper-page__section" aria-labelledby="abstract">
                <h2 id="abstract">Abstract</h2>
                <div className="paper-page__abstract">
                  {parts.map((part, i) =>
                    part.label ? (
                      <div key={i} className="paper-page__abstract-part">
                        <h3>{part.label}</h3>
                        <p>{part.text}</p>
                      </div>
                    ) : (
                      <p key={i}>{part.text}</p>
                    )
                  )}
                </div>
              </section>
            ) : (
              doi && (
                <p className="paper-page__no-abstract">
                  The abstract is published with the paper at{' '}
                  <a href={doi} target="_blank" rel="noopener noreferrer">
                    {record.journal}
                  </a>
                  .
                </p>
              )
            )}

            {section?.content && (
              <section className="paper-page__section" aria-labelledby="summary">
                <h2 id="summary">{parts.length ? 'In plain words' : 'Summary'}</h2>
                <div
                  className="paper-page__summary"
                  // Site-authored markdown from content.js, rendered by
                  // the same renderer as the rest of the site's prose.
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(section.content) }}
                  onClick={onBodyClick}
                />
              </section>
            )}

            {record.keywords?.length > 0 && (
              <section className="paper-page__section paper-page__section--keywords" aria-labelledby="keywords">
                <h2 id="keywords">Keywords</h2>
                <ul className="paper-page__keywords">
                  {record.keywords.map((k) => (
                    <li key={k}>
                      <Out href={keywordUrl(k)} title={`Papers on “${k}” in PubMed`}>
                        {k}
                      </Out>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          <aside className="paper-page__rail" aria-label="About this paper">
            <div className="paper-page__panel paper-page__panel--actions">
              {doi && (
                <a className="paper-page__primary" href={doi} target="_blank" rel="noopener noreferrer">
                  Read at {record.publisher || 'the publisher'}
                  <ExternalLink size={16} strokeWidth={2.2} aria-hidden="true" />
                </a>
              )}
              {pdf && (
                <a
                  className={`paper-page__secondary${guard.cooling ? ' is-cooling' : ''}`}
                  href={assetUrl(pdf.src)}
                  download
                  aria-disabled={guard.cooling || undefined}
                  onClick={guard.onClick}
                >
                  <Download size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>
                    {guard.cooling ? `Ready again in ${guard.secondsLeft}s` : 'Download PDF'}
                    {!guard.cooling && (
                      <small>{pdfMeta(pdf)}</small>
                    )}
                  </span>
                </a>
              )}
            </div>

            <Cite record={record} id={id} />

            <div className="paper-page__panel">
              <h2 className="paper-page__panel-title">Details</h2>
              <dl className="paper-page__facts">
                <Fact label="Journal">
                  <Out href={record.journalUrl} title="The journal’s own site">
                    {record.journal}
                  </Out>
                </Fact>
                {where.length > 0 && <Fact label="In" value={where.join(', ')} />}
                <Fact label="Received" value={formatDate(record.received)} date={record.received} />
                <Fact label="Accepted" value={formatDate(record.accepted)} date={record.accepted} />
                <Fact label="Published" value={formatDate(record.published)} date={record.published} />
                {record.doi && (
                  <Fact label="DOI">
                    <a href={doi} target="_blank" rel="noopener noreferrer">
                      {record.doi.slice(0, record.doi.indexOf('/') + 1)}
                      <wbr />
                      {record.doi.slice(record.doi.indexOf('/') + 1)}
                    </a>
                  </Fact>
                )}
                <Fact label="Licence">
                  {licence ? (
                    licence.url ? (
                      <a href={licence.url} target="_blank" rel="noopener noreferrer" title={licence.name}>
                        {licence.code}
                      </a>
                    ) : (
                      licence.code
                    )
                  ) : (
                    <span className="paper-page__muted">© {record.publisher || 'the publisher'}</span>
                  )}
                </Fact>
                {record.publisher && (
                  <Fact label="Publisher">
                    <Out href={publisherUrl(record)} title={`${record.publisher}’s own site`}>
                      {record.publisher}
                    </Out>
                  </Fact>
                )}
                {record.pmid && (
                  <Fact label="PubMed">
                    <Out href={pubmedUrl(record)} title="This paper’s record in PubMed">
                      {record.pmid}
                    </Out>
                  </Fact>
                )}
                {record.pmcid && (
                  <Fact label="PMC">
                    <Out href={pmcUrl(record)} title="The full text, free, in PubMed Central">
                      {record.pmcid}
                    </Out>
                  </Fact>
                )}
              </dl>
            </div>
          </aside>
        </div>

        <Series currentId={id} order={order} go={go} />

        <p className="paper-page__note">
          {licence
            ? `Published open access under ${licence.name}. `
            : `Rights in the published version are held by ${record.publisher || 'the publisher'}. `}
          Please cite the version of record{doi ? ' through its DOI' : ''}.
        </p>
      </div>
    </main>
  );
}

function Fact({ label, value, date, children }) {
  const body = children ?? value;
  if (!body) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{date ? <time dateTime={date}>{body}</time> : body}</dd>
    </div>
  );
}

/**
 * A fact that has a place of its own elsewhere, linked to it in a new
 * tab; without an address it is the plain words.
 */
function Out({ href, rel, title, className, children }) {
  if (!href) return className ? <span className={className}>{children}</span> : children;
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel={`noopener noreferrer${rel ? ` ${rel}` : ''}`}
      title={title}
    >
      {children}
    </a>
  );
}

/**
 * The byline. Each name goes to the author: their ORCID record where
 * they have claimed this paper on it (and then the iD's mark rides with
 * the name), otherwise PubMed's list of their papers.
 */
function Byline({ authors, record }) {
  return (
    <p className="paper-page__authors">
      {authors.map((name, i) => {
        const link = authorLink(name, record);
        return (
          <React.Fragment key={name}>
            <Out className="paper-page__author" href={link?.href} title={link?.title}>
              {name}
              {orcidFor(name) && (
                <span className="paper-page__orcid">
                  <OrcidMark />
                </span>
              )}
            </Out>
            {i < authors.length - 1 ? ', ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
}

function OrcidMark() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#A6CE39" />
      <path fill="#fff" d="M8.1 17.4H6.6V7.1h1.5v10.3zM7.35 4.9a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9zM10.3 7.1h4.06c3.86 0 5.56 2.76 5.56 5.15 0 2.6-2.04 5.15-5.54 5.15H10.3V7.1zm1.5 8.96h2.38c3.39 0 4.17-2.57 4.17-3.81 0-2.02-1.29-3.81-4.11-3.81H11.8v7.62z" />
    </svg>
  );
}

const STYLES = [
  { key: 'vancouver', label: 'Vancouver' },
  { key: 'apa', label: 'APA' },
  { key: 'bibtex', label: 'BibTeX' },
];

/** "Cite this paper": a style, the citation in it, copy, and files for reference managers. */
function Cite({ record, id }) {
  const [style, setStyle] = useState('vancouver');
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => {
    if (style === 'apa') return apaText(record);
    if (style === 'bibtex') return bibtex(record);
    return vancouver(record);
  }, [style, record]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: select the text so ⌘C / Ctrl+C does it.
      const el = document.getElementById(`cite-${id}`);
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const download = (content, ext, type) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${citeKey(record)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const apaParts = style === 'apa' ? apa(record) : null;

  return (
    <div className="paper-page__panel paper-page__cite">
      <h2 className="paper-page__panel-title">Cite this paper</h2>
      <div className="paper-page__styles" role="tablist" aria-label="Citation style">
        {STYLES.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={style === s.key}
            onClick={() => setStyle(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className={`paper-page__citation${style === 'bibtex' ? ' is-code' : ''}`} id={`cite-${id}`} role="tabpanel">
        {apaParts ? (
          <>
            {apaParts.before}
            <i>{apaParts.journal}</i>
            {apaParts.after}
          </>
        ) : (
          text
        )}
      </div>
      <div className="paper-page__cite-actions">
        <button type="button" className="paper-page__copy" onClick={copy}>
          {copied ? <Check size={15} strokeWidth={2.4} aria-hidden="true" /> : <Copy size={15} strokeWidth={2.2} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <span className="paper-page__files">
          Download
          <button type="button" onClick={() => download(ris(record), 'ris', 'application/x-research-info-systems')}>
            RIS
          </button>
          <button type="button" onClick={() => download(bibtex(record), 'bib', 'application/x-bibtex')}>
            BibTeX
          </button>
        </span>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Citation copied' : ''}
      </span>
    </div>
  );
}

/** The whole series, with this paper marked, so the next one is one click away. */
function Series({ currentId, order, go }) {
  return (
    <section className="paper-page__series" aria-labelledby="series">
      <h2 id="series">All papers in this research</h2>
      <ol>
        {order.map((pid, i) => {
          const r = publicationRecords[pid];
          const here = pid === currentId;
          const path = paperPath(pid);
          return (
            <li key={pid}>
              <a
                href={path}
                aria-current={here ? 'page' : undefined}
                onClick={(e) => (here ? e.preventDefault() : go(e, path))}
              >
                <PaperCover
                  size="mini"
                  className="paper-page__series-cover"
                  number={i + 1}
                  total={order.length}
                  name={sections.find((x) => x.id === pid)?.title || r.type}
                  record={r}
                />
                <span className="paper-page__series-text">
                  <span className="paper-page__series-meta">
                    {r.type} · {yearOf(r)}
                  </span>
                  <span className="paper-page__series-title">{r.title}</span>
                  <span className="paper-page__series-journal">{r.journal}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

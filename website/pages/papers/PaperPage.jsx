/**
 * /publications/<paper> on a site without a design of its own for it: the
 * paper as its record has it, the site's own words about it, and how to
 * cite it. The build puts the same facts in the page for Google Scholar.
 */
import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useContentVersion } from '../../lib/contentVersion';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import { abstractParts, authorLink, doiUrl, formatDate, licenceInfo, papersWithPages, paperPath, pmcUrl, pubmedUrl, recordForSlug, yearOf } from '../publications/paper';
import { publicationRecords } from '../publications/records';
import { pdfFor, sections } from '../publications/sections';
import { CITATION_STYLES, useCitation } from '../publications/useCitation';
import { PUBLICATIONS_INTRO } from '../publications/content';
import { PdfLink, useInternalLinks } from './PapersPage';
import { say } from '../../shared/say.js';
import './papers.css';

const Out = ({ href, children, ...rest }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : (
    children
  );

function Cite({ record }) {
  const { style, setStyle, text, copy, copied, download } = useCitation(record, 'citation');
  return (
    <section aria-labelledby="cite">
      <h2 id="cite">{say('Cite this paper')}</h2>
      <div className="papers__styles" role="group" aria-label={say('Citation style')}>
        {CITATION_STYLES.map((s) => (
          <button key={s.key} type="button" aria-pressed={style === s.key} onClick={() => setStyle(s.key)}>
            {s.label}
          </button>
        ))}
      </div>
      <p id="citation" className="papers__citation" data-code={style === 'bibtex' || undefined}>
        {text}
      </p>
      <div className="papers__links">
        <button type="button" onClick={copy}>
          {say(copied ? 'Copied' : 'Copy')}
        </button>
        <button type="button" onClick={() => download('ris')}>
          {say('Download {what}', { what: 'RIS' })}
        </button>
        <button type="button" onClick={() => download('bib')}>
          {say('Download {what}', { what: 'BibTeX' })}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? say('Citation copied') : ''}
      </span>
    </section>
  );
}

export default function PaperPage() {
  useContentVersion();
  const onClick = useInternalLinks();
  const { slug } = useParams();
  const found = recordForSlug(slug);
  if (!found) return <Navigate to="/publications" replace />;

  const { id, record } = found;
  const pdf = pdfFor(id);
  const doi = doiUrl(record);
  const licence = licenceInfo(record);
  const abstract = abstractParts(record.abstract);
  const about = sections.find((s) => s.id === id)?.content?.trim();
  const others = papersWithPages().filter((x) => x !== id);
  const facts = [
    ['Published', formatDate(record.published)],
    ['DOI', record.doi && <Out href={doi}>{record.doi}</Out>],
    ['PubMed', record.pmid && <Out href={pubmedUrl(record)}>{record.pmid}</Out>],
    ['PubMed Central', record.pmcid && <Out href={pmcUrl(record)}>{record.pmcid}</Out>],
    ['Licence', licence && <Out href={licence.url}>{licence.name}</Out>],
    ['Keywords', record.keywords?.join(', ')],
  ].filter(([, v]) => v);

  return (
    <div className="papers" onClick={onClick}>
      <div className="papers__inner">
        <nav aria-label={say('Breadcrumb')}>
          <a href="/publications">← {PUBLICATIONS_INTRO.heading}</a>
        </nav>
        <header className="papers__head papers__head--paper">
          <h1>{record.title}</h1>
          <p>
            {record.authors.map((name, i) => {
              const link = authorLink(name, record);
              return (
                <React.Fragment key={name}>
                  {i > 0 && ', '}
                  <Out href={link?.href} title={link?.title}>
                    {name}
                  </Out>
                </React.Fragment>
              );
            })}
          </p>
          <p className="papers__cite">
            {say('{type} in', { type: say(record.type || 'Published') })}{' '}
            <Out href={record.journalUrl}>
              <cite>{record.journal}</cite>
            </Out>
            , {yearOf(record)}
          </p>
          <div className="papers__actions">
            {doi && <Out href={doi}>{say('Read at {name}', { name: record.publisher || say('the publisher') })}</Out>}
            {pdf && <PdfLink pdf={pdf} />}
          </div>
        </header>
        {abstract.length > 0 && (
          <section aria-labelledby="abstract">
            <h2 id="abstract">{say('Abstract')}</h2>
            <div className="papers__prose">
              {abstract.map((part, i) => (
                <p key={i}>
                  {part.label && <strong>{part.label}. </strong>}
                  {part.text}
                </p>
              ))}
            </div>
          </section>
        )}
        {about && (
          <section aria-labelledby="summary">
            <h2 id="summary">{say(abstract.length ? 'In plain words' : 'Summary')}</h2>
            <div className="papers__prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(about) }} />
          </section>
        )}
        <section aria-labelledby="details">
          <h2 id="details">{say('Details')}</h2>
          <dl className="papers__facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{say(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Cite key={id} record={record} />
        {others.length > 0 && (
          <section aria-labelledby="others">
            <h2 id="others">{say('Other papers')}</h2>
            <ul className="papers__others">
              {others.map((x) => (
                <li key={x}>
                  <a href={paperPath(x)}>{publicationRecords[x].title}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

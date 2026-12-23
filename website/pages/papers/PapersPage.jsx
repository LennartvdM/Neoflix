/**
 * /publications on a site without a design of its own for it (Neoflix has
 * one, in pages/publications/): what it says about the papers, and the
 * papers in their order. One tree for every width. The words and the
 * records are the site's, in pages/publications/.
 */
import React from 'react';
import useTransitionNavigate from '../../lib/hooks/useTransitionNavigate';
import useDownloadGuard from '../../lib/hooks/useDownloadGuard';
import { useContentVersion } from '../../lib/contentVersion';
import { assetUrl } from '../../lib/utils/assetUrl';
import { renderMarkdown } from '../../lib/utils/renderMarkdown';
import { PUBLICATIONS_INTRO, PUBLICATIONS_PAPERS } from '../publications/content';
import { partsInOrder, sections } from '../publications/sections';
import { doiUrl } from '../publications/paper';
import { shortCitation } from '../publications/citations';
import { pdfMeta } from '../publications/pdfPages';
import { say } from '../../shared/say.js';
import './papers.css';

/** Links to the site's own pages open inside the app. */
export function useInternalLinks() {
  const go = useTransitionNavigate();
  return (e) => {
    const link = e.target.closest('a[href^="/"]:not([download])');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    go(link.getAttribute('href'));
  };
}

export function PdfLink({ pdf, className }) {
  const guard = useDownloadGuard(pdf.src);
  return (
    <a className={className} href={assetUrl(pdf.src)} download aria-disabled={guard.cooling || undefined} onClick={guard.onClick}>
      {guard.cooling ? say('Ready again in {n}s', { n: guard.secondsLeft }) : <>PDF <small>{pdfMeta(pdf)}</small></>}
    </a>
  );
}

function Paper({ paper: { title, path, paper: record, pdf, teaser } }) {
  const doi = doiUrl(record);
  return (
    <article className="papers__paper">
      <h3>
        <a href={path}>{record.title}</a>
      </h3>
      <p className="papers__cite">{shortCitation(record)}</p>
      {teaser && <div className="papers__prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(teaser) }} />}
      <p className="papers__links">
        <a href={path} aria-label={say('About {title}', { title })}>
          {say('About this paper')}
        </a>
        {pdf && <PdfLink pdf={pdf} />}
        {doi && (
          <a href={doi} target="_blank" rel="noopener noreferrer">
            {say('At {name}', { name: record.publisher || record.journal })}
          </a>
        )}
      </p>
    </article>
  );
}

export default function PapersPage() {
  useContentVersion();
  const onClick = useInternalLinks();
  const preface = sections.find((s) => !s.paper && s.content?.trim());
  const papers = sections.filter((s) => s.paper && s.path);
  const parts = {
    heading: (
      <header key="heading" className="papers__head">
        <h1>{PUBLICATIONS_INTRO.heading}</h1>
        {PUBLICATIONS_INTRO.lede && <p>{PUBLICATIONS_INTRO.lede}</p>}
      </header>
    ),
    preface: preface && (
      <section key="preface">
        <h2>{preface.title}</h2>
        <div className="papers__prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(preface.content) }} />
      </section>
    ),
    papers: papers.length > 0 && (
      <section key="papers">
        {PUBLICATIONS_PAPERS.heading && <h2>{PUBLICATIONS_PAPERS.heading}</h2>}
        {PUBLICATIONS_PAPERS.note && <p className="papers__note">{PUBLICATIONS_PAPERS.note}</p>}
        {papers.map((s) => (
          <Paper key={s.id} paper={s} />
        ))}
      </section>
    ),
  };
  if (!preface && !papers.length) parts.papers = <p key="papers" className="papers__note">{say('The papers will be here soon.')}</p>;
  return (
    <div className="papers" onClick={onClick}>
      <div className="papers__inner">{partsInOrder().map((p) => parts[p])}</div>
    </div>
  );
}

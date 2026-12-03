/**
 * PublicationsEditor.jsx — the /publications page and its papers.
 *
 * Two files describe each paper: content.js holds the page's prose (and
 * the PDF's size line), records.js holds the bibliographic facts the
 * build turns into citation metadata and each paper's own page. They are
 * edited together here, one paper at a time.
 */
import React, { useState } from 'react';
import { FileText, BookMarked, Paperclip, ExternalLink, Globe, Lock } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { TextField, NumberField, MarkdownField, StringListField } from './fields.jsx';
import { SiteLoading, FileProblem } from './common.jsx';
import { Badge, Segmented } from '../components/ui.jsx';
import { paperPath, shortAuthors, doiUrl } from '../../../pages/publications/records.js';
import { STUDIO } from '../config.js';

export const PUBS_FILE = 'website/pages/publications/content.js';
export const RECORDS_FILE = 'website/pages/publications/records.js';

export default function PublicationsEditor() {
  const pubs = useJsFile(PUBS_FILE);
  const records = useJsFile(RECORDS_FILE);
  const [sel, setSel] = useState('preface');
  const [tab, setTab] = useState('text');
  const bad = [pubs, records].find((f) => f.status === 'error' || f.status === 'missing');
  if (bad) return <FileProblem file={bad} />;
  if (pubs.status !== 'ready' || records.status !== 'ready') return <SiteLoading />;

  const sections = pubs.items('baseSections');
  const current = sections.find((s) => s?.id === sel) || sections[0];
  const id = current?.id;
  const record = id ? records.get(`publicationRecords.${id}`) : null;
  const pdf = id ? pubs.get(`publicationPdfs.${id}`) : null;
  const tabs = [{ value: 'text', label: 'Page text', icon: FileText }];
  if (record) tabs.push({ value: 'citation', label: 'Citation', icon: BookMarked });
  if (pdf) tabs.push({ value: 'pdf', label: 'PDF', icon: Paperclip });
  const activeTab = tabs.some((t) => t.value === tab) ? tab : 'text';
  const ownPage = id && record?.abstract && paperPath(id);

  return (
    <div className="st-site-split">
      <nav className="st-site-toc" aria-label="Papers">
        <div className="st-rail-title">Sections</div>
        {sections.map((s, i) => (
          <button key={s?.id || i} type="button" aria-current={s?.id === id || undefined} onClick={() => setSel(s.id)}>
            <span className="st-pair-n">{i === 0 ? '✦' : i}</span>
            <span className="st-truncate">{String(s?.title || '').replace(/^\d+\.\s*/, '')}</span>
          </button>
        ))}
      </nav>
      <div className="st-site-main">
        <article className="st-pair st-site-article">
          <header className="st-pair-head">
            <h3>{current?.title}</h3>
            {record && (ownPage ? (
              <Badge tone="success">
                <Globe size={11} /> Own page: {ownPage}
              </Badge>
            ) : (
              <Badge>
                <Lock size={11} /> Listed on /publications only
              </Badge>
            ))}
          </header>
          {record && (
            <div className="st-paper-cite">
              <strong>{record.title}</strong>
              <span>
                {shortAuthors(record)} <em>{record.journal}</em>. {record.year}.
              </span>
              {doiUrl(record) && (
                <a href={doiUrl(record)} target="_blank" rel="noopener noreferrer">
                  doi.org/{record.doi} <ExternalLink size={11} />
                </a>
              )}
            </div>
          )}
          {tabs.length > 1 && (
            <div style={{ padding: '0 20px' }}>
              <Segmented label="Edit" value={activeTab} onChange={setTab} options={tabs} />
            </div>
          )}
          <div className="st-site-article-body">
            {activeTab === 'text' && (
              <>
                <TextField file={pubs} path={`baseSections[id=${id}].title`} label="Heading on the page" />
                <MarkdownField key={id} file={pubs} path={`baseSections[id=${id}].content`} label="Text" minRows={14} />
              </>
            )}
            {activeTab === 'citation' && record && (
              <>
                <TextField file={records} path={`publicationRecords.${id}.title`} label="Full title" multiline />
                <StringListField file={records} path={`publicationRecords.${id}.authors`} label="Authors" hint="Every name on the byline, in order. The page shows the first three and “et al.”." addLabel="Add author" />
                <div className="st-site-grid-3">
                  <TextField file={records} path={`publicationRecords.${id}.journal`} label="Journal" />
                  <NumberField file={records} path={`publicationRecords.${id}.year`} label="Year" min={1990} max={2100} />
                  <TextField file={records} path={`publicationRecords.${id}.licence`} label="Licence" placeholder="e.g. CC BY" display={(v) => v ?? ''} store={(v) => (v.trim() ? v : null)} />
                </div>
                <TextField file={records} path={`publicationRecords.${id}.doi`} label="DOI" mono hint="Just the identifier, e.g. 10.3389/fped.2022.931055 — the link is built from it." />
                <TextField
                  file={records}
                  path={`publicationRecords.${id}.abstract`}
                  label="Abstract"
                  multiline
                  hint={
                    publicationHasSlug(id)
                      ? 'Shown on the paper’s own page and used as its search-result description.'
                      : 'Only used for citation data: this paper has no page of its own (its publisher’s licence is still being checked).'
                  }
                />
              </>
            )}
            {activeTab === 'pdf' && pdf && (
              <>
                <div className="st-field st-site-field">
                  <label>File</label>
                  <a className="st-mono st-small" href={`${STUDIO.siteUrl}${pdf.src}`} target="_blank" rel="noopener noreferrer">
                    {pdf.src} <ExternalLink size={11} />
                  </a>
                  <div className="st-hint-text">Replacing the PDF itself is a file change in website/public/papers/ — ask your developer, then update the details below.</div>
                </div>
                <div className="st-site-grid-3">
                  <NumberField file={pubs} path={`publicationPdfs.${id}.pages`} label="Pages" min={1} />
                  <TextField file={pubs} path={`publicationPdfs.${id}.size`} label="File size" placeholder="1.8 MB" />
                </div>
              </>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

function publicationHasSlug(id) {
  return !!paperPath(id);
}

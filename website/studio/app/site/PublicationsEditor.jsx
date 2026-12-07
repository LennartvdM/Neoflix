/**
 * PublicationsEditor.jsx — /publications and each paper's own page.
 *
 * Two files describe a paper: records.js holds its facts (everything a
 * citation needs: title, byline, journal, dates, DOI, licence, keywords,
 * abstract, PDF), content.js holds the site's own writing about it (the
 * heading it goes by here and a summary in plain words). The paper's
 * page, its entry on /publications, every citation format and the
 * metadata search engines read are generated from those two — so they
 * are edited here, one paper at a time, and nowhere else.
 *
 * The PDF tab replaces the paper's file in website/public/papers/ under
 * the same name (its address is public); its page count and size are read
 * from the file, by the site's build as well as here.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText, BookMarked, Paperclip, ExternalLink, Globe, RefreshCw, Check, UploadCloud, Undo2, AlertTriangle, Heading, GripVertical, Library } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { TextField, MarkdownField, StringListField } from './fields.jsx';
import { SiteLoading, FileProblem } from './common.jsx';
import { Badge, Button, Segmented } from '../components/ui.jsx';
import { toast } from '../components/toast.js';
import { useWs, getBackend, writeBinary, discard } from '../state/workspace.js';
import { paperPath, shortAuthors, doiUrl, formatDate, yearOf, collectionFacts } from '../../../pages/publications/records.js';
import { publicationsTabs, planPublicationsMove, singleMove } from './sortTabs.js';
import { useSortable } from '../lib/useSortable.js';
import { formatBytes } from '../lib/assets.js';
import { lookupDoi, suggestions } from './crossref.js';
import { committedFacts, factsFromBase64, fileToBase64, pdfFacts, PDF_MAX_BYTES } from './paperPdf.js';
import { STUDIO } from '../config.js';

export const PUBS_FILE = 'website/pages/publications/content.js';
export const RECORDS_FILE = 'website/pages/publications/records.js';
const PAPERS_DIR = 'website/public/papers';

const nullable = { display: (v) => v ?? '', store: (v) => (v.trim() ? v : null) };

export default function PublicationsEditor() {
  const pubs = useJsFile(PUBS_FILE);
  const records = useJsFile(RECORDS_FILE);
  const [sel, setSel] = useState('intro');
  const [tab, setTab] = useState('text');
  const bad = [pubs, records].find((f) => f.status === 'error' || f.status === 'missing');
  if (bad) return <FileProblem file={bad} />;
  if (pubs.status !== 'ready' || records.status !== 'ready') return <SiteLoading />;

  const sections = pubs.items('baseSections');
  if (sel === 'intro') return <Shell pubs={pubs} records={records} sections={sections} sel={sel} setSel={setSel}><IntroEditor pubs={pubs} records={records} /></Shell>;
  if (sel === 'papers') return <Shell pubs={pubs} records={records} sections={sections} sel={sel} setSel={setSel}><PapersHeadEditor pubs={pubs} /></Shell>;
  const current = sections.find((s) => s?.id === sel) || sections[0];
  const id = current?.id;
  const record = id ? records.get(`publicationRecords.${id}`) : null;
  const tabs = [{ value: 'text', label: record ? 'Summary' : 'Page text', icon: FileText }];
  if (record) tabs.push({ value: 'citation', label: 'Citation', icon: BookMarked }, { value: 'pdf', label: 'PDF', icon: Paperclip });
  const activeTab = tabs.some((t) => t.value === tab) ? tab : 'text';
  const ownPage = id && record && paperPath(id);

  return (
    <Shell pubs={pubs} records={records} sections={sections} sel={id} setSel={setSel}>
        <article className="st-pair st-site-article">
          <header className="st-pair-head">
            <h3>{current?.title}</h3>
            {ownPage && (
              <a href={`${STUDIO.siteUrl}${ownPage}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <Badge tone="success">
                  <Globe size={11} /> {ownPage} <ExternalLink size={10} />
                </Badge>
              </a>
            )}
          </header>
          {record && (
            <div className="st-paper-cite">
              <strong>{record.title}</strong>
              <span>
                {record.type ? `${record.type} · ` : ''}
                {shortAuthors(record)} <em>{record.journal}</em>. {yearOf(record)}.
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
                <TextField
                  file={pubs}
                  path={`baseSections[id=${id}].title`}
                  label={record ? 'Short name' : 'Heading on the page'}
                  hint={record ? 'What this site calls the paper: on its cover, in the contents of /publications and on its own page. The number comes from the order.' : undefined}
                />
                <MarkdownField key={id} file={pubs} path={`baseSections[id=${id}].content`} label={record ? 'Summary in plain words' : 'Text'} minRows={14} />
                {record && (
                  <div className="st-hint-text" style={{ marginTop: -6 }}>
                    The paper’s own page shows all of it. /publications shows the first paragraph beside the paper’s cover.
                  </div>
                )}
              </>
            )}
            {activeTab === 'citation' && record && <CitationTab records={records} id={id} record={record} />}
            {activeTab === 'pdf' && record && <PdfTab key={id} records={records} id={id} record={record} />}
          </div>
        </article>
    </Shell>
  );
}

/**
 * The list of what can be edited here, beside the editor, in the order
 * the page shows it. Drag a row (or Alt + an arrow key) to reorder the
 * page: the heading and the preface go before, between or after the
 * papers (PUBLICATIONS_PARTS in content.js); a paper moves among the
 * papers, and their order is their numbering (publicationOrder in
 * records.js), on the page and here.
 */
function Shell({ pubs, records, sections, sel, setSel, children }) {
  const parts = pubs.items('PUBLICATIONS_PARTS');
  const order = records.items('publicationOrder');
  const tabs = publicationsTabs({ parts, order, sections, isPaper: (id) => records.get(`publicationRecords.${id}`) != null });
  const titleOf = (t) => (t.kind === 'heading' ? 'Page heading' : t.kind === 'papers' ? String(pubs.get('PUBLICATIONS_PAPERS.heading') || 'The papers') : String(sections.find((s) => s?.id === t.id)?.title || ''));
  const selOf = (t) => (t.kind === 'heading' ? 'intro' : t.kind === 'papers' ? 'papers' : t.id);
  const move = (from, to) => {
    const plan = planPublicationsMove(tabs, from, to, { parts, order });
    if (!plan) return;
    if (plan.parts) {
      const step = parts.length === plan.parts.length && singleMove(parts, plan.parts);
      if (step) pubs.move('PUBLICATIONS_PARTS', step.from, step.to);
      else pubs.set('PUBLICATIONS_PARTS', plan.parts);
    }
    if (plan.order) {
      const step = singleMove(order, plan.order);
      if (step) records.move('publicationOrder', step.from, step.to);
      else records.set('publicationOrder', plan.order);
    }
  };
  const sort = useSortable({
    count: tabs.length,
    place: (from, to) => (tabs[from]?.kind === 'papers' ? null : planPublicationsMove(tabs, from, to, { parts, order })?.to ?? from),
    onMove: move,
    describe: (i) => titleOf(tabs[i]),
    said: (from, to) => {
      const t = tabs[from];
      const plan = planPublicationsMove(tabs, from, to, { parts, order });
      if (t.kind === 'paper' && plan?.order) return `${titleOf(t)} is now paper ${plan.order.indexOf(t.id) + 1}.`;
      return `${titleOf(t)} moved to place ${to + 1} on the page.`;
    },
  });
  return (
    <div className="st-site-split">
      <nav className="st-site-toc" aria-label="Sections" data-sortable={sort.dragging || undefined}>
        <div className="st-rail-title">Sections</div>
        {tabs.map((t, i) => (
          <button
            key={t.key}
            type="button"
            {...sort.rowProps(i)}
            aria-current={selOf(t) === sel || undefined}
            aria-keyshortcuts={t.kind === 'papers' ? undefined : 'Alt+ArrowUp Alt+ArrowDown'}
            title={t.kind === 'papers' ? 'The heading above the papers. Drag a paper to reorder the papers.' : 'Drag to change the order on the page'}
            onClick={() => setSel(selOf(t))}
          >
            <span className="st-pair-n">{t.kind === 'heading' ? <Heading size={12} /> : t.kind === 'papers' ? <Library size={12} /> : t.kind === 'paper' && t.n ? t.n : '✦'}</span>
            <span className="st-truncate">{titleOf(t)}</span>
            {t.kind !== 'papers' && <GripVertical className="st-sort-grip" size={13} aria-hidden="true" />}
          </button>
        ))}
        <span className="st-sr" aria-live="polite">
          {sort.announce}
        </span>
      </nav>
      <div className="st-site-main">{children}</div>
    </div>
  );
}

/**
 * The head of /publications: a heading and a sentence or two under it.
 * The numbers beneath them (papers, years, journals, co-authors, open
 * access) are counted from the papers' details, so they are shown here
 * but not typed.
 */
function IntroEditor({ pubs }) {
  const facts = collectionFacts();
  const counted = [
    `${facts.papers} papers`,
    facts.from && (facts.from === facts.to ? `${facts.from}` : `${facts.from}–${facts.to}`),
    `${facts.journals} journals`,
    facts.lead && `${facts.coauthors} co-authors`,
    `${facts.openAccess} of ${facts.papers} open access`,
  ].filter(Boolean);
  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>Page heading</h3>
        <a href={`${STUDIO.siteUrl}/publications`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <Badge tone="success">
            <Globe size={11} /> /publications <ExternalLink size={10} />
          </Badge>
        </a>
      </header>
      <div className="st-site-article-body">
        <TextField file={pubs} path="PUBLICATIONS_INTRO.heading" label="Heading" max={60} hint="The large line at the top of /publications." />
        <TextField file={pubs} path="PUBLICATIONS_INTRO.lede" label="Under the heading" multiline max={240} hint="A sentence or two on what the research is about." />
        <div className="st-field st-site-field">
          <label>Counted for you</label>
          <div className="st-pub-counted">
            {counted.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <div className="st-hint-text">From the papers’ details: add a paper or correct a byline and these follow.</div>
        </div>
      </div>
    </article>
  );
}

/**
 * Above the list of papers: a heading and a sentence under it. The line
 * over them ("Six papers") is counted from the papers, so it isn't typed.
 */
function PapersHeadEditor({ pubs }) {
  const n = collectionFacts().papers;
  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>Above the papers</h3>
        <a href={`${STUDIO.siteUrl}/publications#pi-papers-title`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <Badge tone="success">
            <Globe size={11} /> /publications <ExternalLink size={10} />
          </Badge>
        </a>
      </header>
      <div className="st-site-article-body">
        <TextField file={pubs} path="PUBLICATIONS_PAPERS.heading" label="Heading" max={60} hint="The heading over the list of papers." />
        <TextField file={pubs} path="PUBLICATIONS_PAPERS.note" label="Under the heading" multiline max={240} hint="A sentence on what each paper’s page holds. Leave it empty for none." />
        <div className="st-field st-site-field">
          <label>Counted for you</label>
          <div className="st-pub-counted">
            <span>{n === 1 ? 'One paper' : `${n} papers`}</span>
          </div>
          <div className="st-hint-text">The small line above the heading counts the papers, so it changes by itself when one is added.</div>
        </div>
      </div>
    </article>
  );
}

function Group({ title, children }) {
  return (
    <section className="st-pub-group">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function DateField({ file, path, label }) {
  const v = file.get(path);
  const ok = !v || /^\d{4}(-\d{2}(-\d{2})?)?$/.test(v);
  return (
    <TextField
      file={file}
      path={path}
      label={label}
      placeholder="YYYY-MM-DD"
      mono
      {...nullable}
      hint={!v ? 'Year-month-day, e.g. 2024-02-07' : ok ? formatDate(v) : 'Write it as year-month-day: 2024-02-07'}
    />
  );
}

function CitationTab({ records, id, record }) {
  const p = (k) => `publicationRecords.${id}.${k}`;
  return (
    <>
      <CrossrefCheck records={records} id={id} record={record} />
      <Group title="The paper">
        <TextField file={records} path={p('type')} label="Article type" placeholder="Original research" hint="As the journal labels it: Review, Original research, Quality improvement report …" />
        <TextField file={records} path={p('title')} label="Full title" multiline />
        <StringListField file={records} path={p('authors')} label="Authors" hint="Every name on the byline, in order. Citations shorten the list themselves." addLabel="Add author" />
      </Group>
      <Group title="Where it was published">
        <TextField file={records} path={p('journal')} label="Journal" />
        <TextField file={records} path={p('journalUrl')} label="Journal’s web address" mono placeholder="https://www.frontiersin.org/journals/pediatrics" hint="The journal’s own front page. Its name on the site links here." {...nullable} />
        <div className="st-site-grid-3">
          <TextField file={records} path={p('journalAbbrev')} label="Abbreviation" placeholder="Front Pediatr" hint="As PubMed writes it" {...nullable} />
          <TextField file={records} path={p('publisher')} label="Publisher" {...nullable} />
          <TextField file={records} path={p('licence')} label="Licence" placeholder="CC BY" hint="Empty if the publisher keeps the rights" {...nullable} />
        </div>
        <div className="st-site-grid-3">
          <TextField file={records} path={p('volume')} label="Volume" {...nullable} />
          <TextField file={records} path={p('issue')} label="Issue" {...nullable} />
          <TextField file={records} path={p('pages')} label="Pages or article no." placeholder="550–556" {...nullable} />
        </div>
      </Group>
      <Group title="Dates">
        <div className="st-site-grid-3">
          <DateField file={records} path={p('published')} label="Published" />
          <DateField file={records} path={p('received')} label="Received" />
          <DateField file={records} path={p('accepted')} label="Accepted" />
        </div>
      </Group>
      <Group title="Finding it">
        <TextField file={records} path={p('doi')} label="DOI" mono hint="Just the identifier, e.g. 10.3389/fped.2022.931055 — the links are built from it." />
        <div className="st-site-grid-3">
          <TextField file={records} path={p('pmid')} label="PubMed ID" mono placeholder="35989985" hint="The number in the address of the paper’s page on PubMed. Authors’ names link to their papers through it." {...nullable} />
          <TextField file={records} path={p('pmcid')} label="PubMed Central ID" mono placeholder="PMC9385994" hint="Only if the full text is in PubMed Central: “PMC” and a number." {...nullable} />
        </div>
        <StringListField file={records} path={p('keywords')} label="Keywords" hint="As printed on the paper. Shown on its page and read by Google Scholar." addLabel="Add keyword" />
        <TextField
          file={records}
          path={p('abstract')}
          label="Abstract"
          multiline
          {...nullable}
          hint="As published. Labelled parts (“Aim: … Methods: …”) are set as headings on the page. Leave it empty if the publisher’s licence doesn’t allow reproducing it; the page then links to the publisher’s."
        />
      </Group>
    </>
  );
}

/** "Check against Crossref": what the DOI's registry says, offered field by field. */
function CrossrefCheck({ records, id, record }) {
  const [state, setState] = useState({ status: 'idle' });
  const offers = useMemo(() => (state.found ? suggestions(record, state.found) : []), [state.found, record]);
  const run = async () => {
    setState({ status: 'loading' });
    try {
      setState({ status: 'done', found: await lookupDoi(record.doi) });
    } catch (err) {
      setState({ status: 'error', error: err.message });
    }
  };
  const use = (list) => records.setMany(Object.fromEntries(list.map((o) => [`publicationRecords.${id}.${o.key}`, o.theirs])));
  useEffect(() => setState({ status: 'idle' }), [id]);

  return (
    <div className="st-pub-crossref">
      <div className="st-pub-crossref-head">
        <div>
          <strong>Check against Crossref</strong>
          <span>What the publisher registered for this DOI — useful when an online-first paper gets its volume and pages.</span>
        </div>
        <Button size="sm" icon={RefreshCw} loading={state.status === 'loading'} onClick={run} disabled={!record.doi}>
          {state.status === 'done' ? 'Check again' : 'Check'}
        </Button>
      </div>
      {state.status === 'error' && <div className="st-pub-crossref-note" data-tone="error">{state.error}</div>}
      {state.status === 'done' && !offers.length && (
        <div className="st-pub-crossref-note">
          <Check size={14} /> Everything Crossref knows matches.
        </div>
      )}
      {state.status === 'done' && offers.length > 0 && (
        <>
          <ul className="st-pub-crossref-list">
            {offers.map((o) => (
              <li key={o.key}>
                <span className="st-pub-crossref-label">{o.label}</span>
                <span className="st-pub-crossref-values">
                  {o.ours != null && <del>{Array.isArray(o.ours) ? o.ours.join(', ') : String(o.ours)}</del>}
                  <ins>{Array.isArray(o.theirs) ? o.theirs.join(', ') : String(o.theirs)}</ins>
                </span>
                <Button size="sm" variant="ghost" onClick={() => use([o])}>
                  Use
                </Button>
              </li>
            ))}
          </ul>
          {offers.length > 1 && (
            <Button size="sm" onClick={() => use(offers)}>
              Use all {offers.length}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/** The paper's PDF: what is there, and replacing it. */
function PdfTab({ records, id, record }) {
  const branch = useWs((s) => s.branch);
  const src = record.pdf || '';
  const path = src ? `website/public${src}` : null;
  const draft = useWs((s) => (path ? s.drafts[path] : null));
  const [committed, setCommitted] = useState({ status: 'loading' });
  const [staged, setStaged] = useState(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);

  useEffect(() => {
    if (!path) return undefined;
    let alive = true;
    (async () => {
      try {
        const list = await getBackend().listTree(branch, PAPERS_DIR);
        const entry = list.find((f) => f.path === path);
        if (!entry) return alive && setCommitted({ status: 'missing' });
        const facts = await committedFacts(getBackend(), branch, path, entry.sha);
        if (alive) setCommitted({ status: 'ready', sha: entry.sha, ...facts, bytes: entry.size ?? facts?.bytes });
      } catch (err) {
        if (alive) setCommitted({ status: 'error', error: err.message });
      }
    })();
    return () => {
      alive = false;
    };
  }, [path, branch]);

  useEffect(() => {
    let alive = true;
    if (draft?.base64) factsFromBase64(draft.base64).then((f) => alive && setStaged(f));
    else setStaged(null);
    return () => {
      alive = false;
    };
  }, [draft?.base64]);

  const replace = async (file) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return toast(`${file.name} isn’t a PDF.`, { tone: 'error' });
    if (file.size > PDF_MAX_BYTES) {
      return toast(`${file.name} is ${formatBytes(file.size)}. The Studio uploads PDFs up to ${formatBytes(PDF_MAX_BYTES)} — export it smaller (most PDF tools have “reduce file size”), or ask Lennart to add it.`, { tone: 'error', timeout: 10000 });
    }
    const facts = await pdfFacts(new Uint8Array(await file.arrayBuffer()));
    if (!facts.pages) return toast(`${file.name} doesn’t read as a PDF.`, { tone: 'error' });
    await writeBinary(path, await fileToBase64(file), { baseSha: committed.sha ?? null });
    toast(`New PDF ready: ${facts.pages} pages, ${facts.size} — published with your next save`);
  };

  if (!path) {
    return <div className="st-hint-text">This paper has no PDF in its record.</div>;
  }

  const name = src.split('/').pop();
  const now = staged || (committed.status === 'ready' ? committed : null);

  return (
    <>
      <div
        className="st-pub-pdf"
        data-dragging={dragging || undefined}
        data-staged={staged ? '' : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          replace(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="st-pub-pdf-icon" aria-hidden="true">
          <FileText size={26} strokeWidth={1.6} />
        </div>
        <div className="st-pub-pdf-text">
          <a className="st-pub-pdf-name" href={`${STUDIO.siteUrl}${src}`} target="_blank" rel="noopener noreferrer" title="Open the file on the site">
            {name}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <span>
            {now
              ? `${now.pages ? `${now.pages} pages · ` : ''}${now.size || formatBytes(now.bytes)}`
              : committed.status === 'loading'
              ? 'Reading the file…'
              : committed.status === 'missing'
              ? 'Not in the repository yet'
              : committed.error || ''}
          </span>
          {staged && (
            <span className="st-pub-pdf-staged">
              <UploadCloud size={14} aria-hidden="true" />
              <span>
                New version — replaces the current file when you save
                {committed.status === 'ready' && ` (was ${committed.pages} pages · ${committed.size})`}
              </span>
            </span>
          )}
        </div>
        <div className="st-pub-pdf-actions">
          {staged && (
            <Button size="sm" variant="ghost" icon={Undo2} onClick={() => discard(path)}>
              Keep the current one
            </Button>
          )}
          <Button size="sm" icon={UploadCloud} onClick={() => input.current?.click()}>
            {staged ? 'Choose another' : 'Replace PDF…'}
          </Button>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            hidden
            onChange={(e) => {
              replace(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>
      <div className="st-hint-text">
        Drop a PDF here or choose one. It keeps the address {src}, so links to it keep working; the page count and size on the site are read from the file. Up to {formatBytes(PDF_MAX_BYTES)}.
      </div>
      {committed.status === 'error' && (
        <div className="st-site-warning">
          <AlertTriangle size={14} /> {committed.error}
        </div>
      )}
    </>
  );
}

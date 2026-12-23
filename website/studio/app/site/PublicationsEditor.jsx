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
 *
 * A new paper starts from its DOI (AddPaper.jsx). Until it is live it can be
 * taken off again; after that its address is out in the world and it stays.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText, BookMarked, Paperclip, ExternalLink, Globe, RefreshCw, Check, UploadCloud, Undo2, AlertTriangle, Heading, GripVertical, Library, Plus, Trash2 } from 'lucide-react';
import { useJsFile } from './useJsFile.js';
import { AddressField, CheckedField, TextField, MarkdownField, StringListField } from './fields.jsx';
import { SiteLoading, FileProblem } from './common.jsx';
import { Badge, Button, Segmented, useAsk } from '../components/ui.jsx';
import { toast } from '../components/toast.js';
import { useWs, getBackend, writeBinary, deleteFile, discard } from '../state/workspace.js';
import { shortAuthors, doiUrl, formatDate, isDate, yearOf, licenceInfo } from '../../../pages/publications/paper.js';
import { publicationsTabs, planPublicationsMove, singleMove } from './sortTabs.js';
import { useSortable } from '../lib/useSortable.js';
import { mayGo } from '../lib/ready.js';
import { formatBytes } from '../lib/assets.js';
import { lookupDoi, suggestions } from './crossref.js';
import AddPaper from './AddPaper.jsx';
import { getField } from '../../core/jsfields.js';
import { doiIn, takeRecord, takeSection } from '../../core/newPaper.js';
import { committedFacts, factsFromBase64, fileToBase64, pdfFacts, PDF_MAX_BYTES } from './paperPdf.js';
import { STUDIO } from '../config.js';

export const PUBS_FILE = 'website/pages/publications/content.js';
export const RECORDS_FILE = 'website/pages/publications/records.js';
const PAPERS_DIR = 'website/public/papers';

const nullable = { display: (v) => v ?? '', store: (v) => (v.trim() ? v : null) };

/** The papers on the live site, { id: address }; null while that isn't known. */
function useLivePapers() {
  const live = useWs((s) => s.live);
  const crs = useWs((s) => s.crs); // a merge changes it
  const [slugs, setSlugs] = useState(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const file = await getBackend().readFile(live, RECORDS_FILE);
        const now = getField(file.content, 'publicationSlugs');
        if (alive) setSlugs(now || null);
      } catch {
        /* offline: nothing is said about what is live */
      }
    })();
    return () => {
      alive = false;
    };
  }, [live, crs]);
  return slugs;
}

export default function PublicationsEditor({ page }) {
  const live = useLivePapers();
  const ask = useAsk();
  const pubs = useJsFile(PUBS_FILE);
  const records = useJsFile(RECORDS_FILE);
  const [sel, setSel] = useState('intro');
  const [tab, setTab] = useState('text');
  const bad = [pubs, records].find((f) => f.status === 'error' || f.status === 'missing');
  if (bad) return <FileProblem file={bad} />;
  if (pubs.status !== 'ready' || records.status !== 'ready') return <SiteLoading />;

  const sections = pubs.items('baseSections');
  if (sel === 'intro') return <Shell pubs={pubs} records={records} sections={sections} sel={sel} setSel={setSel}><IntroEditor page={page} pubs={pubs} records={records} /></Shell>;
  if (sel === 'papers') return <Shell pubs={pubs} records={records} sections={sections} sel={sel} setSel={setSel}><PapersHeadEditor page={page} pubs={pubs} /></Shell>;
  if (sel === 'new') {
    const open = (id) => {
      setSel(id);
      setTab('text');
    };
    return <Shell pubs={pubs} records={records} sections={sections} sel={sel} setSel={setSel}><AddPaper pubs={pubs} records={records} onAdded={open} onOpen={open} /></Shell>;
  }
  const current = sections.find((s) => s?.id === sel) || sections[0];
  const id = current?.id;
  const record = id ? records.get(`publicationRecords.${id}`) : null;
  const tabs = [{ value: 'text', label: record ? 'Summary' : 'Page text', icon: FileText }];
  if (record) tabs.push({ value: 'citation', label: 'Citation', icon: BookMarked }, { value: 'pdf', label: 'PDF', icon: Paperclip });
  const activeTab = tabs.some((t) => t.value === tab) ? tab : 'text';
  const slug = record && records.get(`publicationSlugs.${id}`);
  const ownPage = slug && `/publications/${slug}`;
  const isNew = Boolean(record && live && !live[id]);

  const remove = async () => {
    const ok = await ask.confirm({ title: `Take “${current.title}” off?`, message: 'It isn’t live yet. What you wrote about it and its PDF go too.', confirmLabel: 'Take it off', tone: 'danger' });
    if (!ok) return;
    if (record.pdf) await deleteFile(`website/public${record.pdf}`).catch(() => {});
    records.update((src) => takeRecord(src, id));
    pubs.update((src) => takeSection(src, id));
    setSel('papers');
  };

  return (
    <Shell pubs={pubs} records={records} sections={sections} sel={id} setSel={setSel}>
        <article className="st-pair st-site-article">
          <header className="st-pair-head">
            <h3>{current?.title}</h3>
            {isNew && (
              <>
                <Badge>Not live yet</Badge>
                <Button size="sm" variant="ghost" icon={Trash2} onClick={remove}>
                  Take it off
                </Button>
              </>
            )}
            {ownPage && !isNew && !page.off && <LiveLink to={ownPage} />}
          </header>
          {record && (
            <div className="st-paper-cite">
              <strong>{record.title}</strong>
              <span>
                {record.type ? `${record.type} · ` : ''}
                {shortAuthors(record).replace(/\.?$/, '.')} <em>{record.journal}</em>. {yearOf(record)}.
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
            {activeTab === 'pdf' && record && <PdfTab key={id} records={records} id={id} record={record} slug={slug} />}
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
  // Where the list is a row, what she opened may be past its edge.
  const list = useRef(null);
  useEffect(() => {
    const row = list.current;
    const at = row?.querySelector('[aria-current]:not(.st-add-row)');
    if (!at || row.scrollWidth <= row.clientWidth) return;
    const cover = row.querySelector('.st-add-row')?.offsetWidth || 0;
    const [r, a] = [row.getBoundingClientRect(), at.getBoundingClientRect()];
    if (a.left < r.left) row.scrollLeft += a.left - r.left;
    else if (a.right > r.right - cover) row.scrollLeft += a.right - (r.right - cover) + 12;
  }, [sel]);
  return (
    <div className="st-site-split">
      <nav ref={list} className="st-site-toc" aria-label="Sections" data-sortable={sort.dragging || undefined}>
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
        <button type="button" className="st-add-row" aria-current={sel === 'new' || undefined} onClick={() => setSel('new')}>
          <span className="st-pair-n">
            <Plus size={12} />
          </span>
          <span className="st-truncate">Add a paper</span>
        </button>
        <span className="st-sr" aria-live="polite">
          {sort.announce}
        </span>
      </nav>
      <div className="st-site-main">{children}</div>
    </div>
  );
}

/** The page as visitors have it; not shown while it isn't on the site. */
const LiveLink = ({ to }) => (
  <a href={`${STUDIO.siteUrl}${to}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
    <Badge tone="success">
      <Globe size={11} /> {to.split('#')[0]} <ExternalLink size={10} />
    </Badge>
  </a>
);

/** The head of /publications: a heading and a sentence or two under it. */
function IntroEditor({ pubs, page }) {
  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>Page heading</h3>
        {!page.off && <LiveLink to="/publications" />}
      </header>
      <div className="st-site-article-body">
        <TextField file={pubs} path="PUBLICATIONS_INTRO.heading" label="Heading" max={60} hint="The large line at the top of /publications." />
        <TextField file={pubs} path="PUBLICATIONS_INTRO.lede" label="Under the heading" multiline max={240} hint="A sentence or two on what the research is about." />
      </div>
    </article>
  );
}

/** Above the list of papers: a heading and a sentence under it. */
function PapersHeadEditor({ pubs, page }) {
  return (
    <article className="st-pair st-site-article">
      <header className="st-pair-head">
        <h3>Above the papers</h3>
        {!page.off && <LiveLink to="/publications#pi-papers-title" />}
      </header>
      <div className="st-site-article-body">
        <TextField file={pubs} path="PUBLICATIONS_PAPERS.heading" label="Heading" max={60} hint="The heading over the list of papers." />
        <TextField file={pubs} path="PUBLICATIONS_PAPERS.note" label="Under the heading" multiline max={240} hint="A sentence on what each paper’s page holds. Leave it empty for none." />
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
  const needed = path.endsWith('.published');
  const fault = (t) => {
    if (!t.trim()) return needed ? 'A paper needs the year it was published.' : null;
    return isDate(t.trim()) ? null : 'Write it as year-month-day: 2024-02-07.';
  };
  return (
    <CheckedField
      file={file}
      path={path}
      label={label}
      placeholder="YYYY-MM-DD"
      mono
      fault={fault}
      tidy={(t) => t.trim() || null}
      hint={v ? formatDate(v) : 'Year-month-day, e.g. 2024-02-07'}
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
        <AddressField file={records} path={p('journalUrl')} label="Journal’s web address" mono placeholder="https://www.frontiersin.org/journals/pediatrics" hint="The journal’s own front page. Its name on the site links here." empty={null} />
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
        <CheckedField file={records} path={p('doi')} label="DOI" mono fault={(t) => (doiIn(t) ? null : 'A DOI starts with “10.”, a number and a slash.')} tidy={doiIn} hint="Just the identifier, e.g. 10.3389/fped.2022.931055 — the links are built from it." />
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

/** The paper's PDF: what is there, adding it, and replacing it. */
function PdfTab({ records, id, record, slug }) {
  const branch = useWs((s) => s.branch);
  // A paper that has none yet: the name its file will get, and keep.
  const has = Boolean(record.pdf);
  const src = record.pdf || `/papers/${[slug || id, yearOf(record)].filter(Boolean).join('-').toLowerCase()}.pdf`;
  const path = `website/public${src}`;
  const head = useWs((s) => s.head); // after a save there is another file to compare with
  const draft = useWs((s) => s.drafts[path]);
  const [committed, setCommitted] = useState({ status: 'loading' });
  const [staged, setStaged] = useState(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);

  useEffect(() => {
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
  }, [path, branch, head]);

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
    if (!facts.pdf) return toast(`${file.name} isn’t really a PDF, whatever its name says. Download it again from the publisher.`, { tone: 'error' });
    if (!(await mayGo(file))) return undefined;
    await writeBinary(path, await fileToBase64(file));
    if (!has) records.set(`publicationRecords.${id}.pdf`, src);
    toast(`New PDF ready: ${facts.pages ? `${facts.pages} pages, ` : ''}${facts.size} — published with your next save`);
  };

  const undo = async () => {
    // Only a paper that has no file on the site loses its mention of one: look, don't guess.
    let there = committed.status === 'ready';
    try {
      if (!there) there = (await getBackend().listTree(branch, PAPERS_DIR)).some((f) => f.path === path);
    } catch (err) {
      return toast(`Couldn’t look up which PDF is on the site (${err.message}). Try again in a moment.`, { tone: 'error' });
    }
    discard(path);
    if (!there) records.set(`publicationRecords.${id}.pdf`, null);
  };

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
          {committed.status === 'ready' ? (
            <a className="st-pub-pdf-name" href={`${STUDIO.siteUrl}${src}`} target="_blank" rel="noopener noreferrer" title="Open the file on the site">
              {name}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : (
            <span className="st-pub-pdf-name">{has ? name : 'No PDF yet'}</span>
          )}
          <span>
            {now
              ? `${now.pages ? `${now.pages} pages · ` : ''}${now.size || formatBytes(now.bytes)}`
              : committed.status === 'loading'
              ? 'Reading the file…'
              : !has
              ? licenceInfo(record)
                ? `Its licence, ${record.licence}, lets you share it here.`
                : 'Check first whether the publisher allows it. Without a PDF, the paper’s page links to the publisher.'
              : committed.status === 'missing'
              ? 'Not in the repository yet'
              : committed.error || ''}
          </span>
          {staged && (
            <span className="st-pub-pdf-staged">
              <UploadCloud size={14} aria-hidden="true" />
              <span>
                {committed.status === 'ready' ? 'New version — replaces the current file when you save' : 'New — added when you save'}
                {committed.status === 'ready' && ` (was ${committed.pages ? `${committed.pages} pages · ` : ''}${committed.size})`}
              </span>
            </span>
          )}
        </div>
        <div className="st-pub-pdf-actions">
          {staged && (
            <Button size="sm" variant="ghost" icon={Undo2} onClick={undo}>
              {committed.status === 'ready' ? 'Keep the current one' : 'Take it off'}
            </Button>
          )}
          <Button size="sm" icon={UploadCloud} onClick={() => input.current?.click()}>
            {staged ? 'Choose another' : has ? 'Replace PDF…' : 'Add the PDF…'}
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
        Drop a PDF here or choose one. {has ? <>It keeps the address {src}, so links to it keep working; the</> : <>Its address will be {src}; the</>} page count and size on the site are read from the file. Up to {formatBytes(PDF_MAX_BYTES)}.
      </div>
      {committed.status === 'error' && (
        <div className="st-site-warning">
          <AlertTriangle size={14} /> {committed.error}
        </div>
      )}
    </>
  );
}

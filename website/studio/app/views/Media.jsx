/**
 * Media.jsx — "Files & media": every upload the toolbox can use
 * (docs-content/.gitbook/assets), where each one is used, and the
 * everyday chores — upload, replace, copy a reference, delete.
 *
 * Nothing here writes to the live site directly. Uploads, replacements and
 * deletions are workspace drafts like any page edit: they show as “new”,
 * “replaced” or “deleted” until the next save, and can be undone until then.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload, CloudUpload, Search, LayoutGrid, List, ArrowUpDown, Image as ImageIcon, Film, FileText, File as FileIcon, Presentation,
  FileSpreadsheet, FileArchive, Copy, Trash2, FileUp, Download, Undo2, Play, CheckCircle2, ArrowRight, Info, ScanSearch, X,
} from 'lucide-react';
import { useWs, writeBinary, deleteFile, discard, assetUrl } from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { useRoute, href } from '../lib/router.js';
import { STUDIO, docAbs } from '../config.js';
import { isImagePath, isVideoPath } from '../lib/gitsha.js';
import { assetName, assetPath, formatBytes, readFileAsBase64 } from '../lib/assets.js';
import { useGranted } from '../state/mine.js';
import { setWhose, useWhose, whoseList } from '../lib/whoseFiles.js';
import { NOTE_MAX, PEOPLE, WHOSE, whoseSays, whoseState } from '../../core/whose.js';
import { fileBytes } from '../lib/takeCopy.js';
import { ui } from '../state/ui.js';
import { inside, isDocument, isPicture, mayGo, PLACE_OUT, readyFile } from '../lib/ready.js';
import { uploadFiles } from '../components/pickers.jsx';
import TopBar, { ChangeRequestStrip } from '../components/TopBar.jsx';
import { Button, Badge, Dialog, Empty, Segmented, Menu, Spinner, useAsk, toast, Presence } from '../components/ui.jsx';
import '../styles/library.css';

// ---------------------------------------------------------------------------
// Pure helpers (shared with Health.jsx)
// ---------------------------------------------------------------------------

/**
 * Which pages use which file: Map<assetName, Set<rel>>, from the pages
 * index (markdown links and images, HTML src/href, {% file %}, covers).
 */
export function assetUsage(pages) {
  const map = new Map();
  for (const p of Object.values(pages || {})) {
    for (const ref of [...(p.assets || []), ...(p.images || [])]) {
      const name = assetName(ref);
      if (!name) continue;
      if (!map.has(name)) map.set(name, new Set());
      map.get(name).add(p.rel);
    }
  }
  return map;
}

const extOf = (name) => (String(name).includes('.') ? String(name).split('.').pop().toLowerCase() : '');

export function fileKind(name) {
  if (isImagePath(name)) return 'image';
  if (isVideoPath(name)) return 'video';
  if (extOf(name) === 'pdf') return 'pdf';
  return 'document';
}

const TYPE_LABEL = {
  png: 'PNG image', jpg: 'JPEG image', jpeg: 'JPEG image', gif: 'GIF image', webp: 'WebP image', avif: 'AVIF image', svg: 'SVG image',
  mp4: 'MP4 video', webm: 'WebM video', mov: 'QuickTime video', pdf: 'PDF document',
  ppt: 'PowerPoint presentation', pptx: 'PowerPoint presentation', key: 'Keynote presentation',
  doc: 'Word document', docx: 'Word document', xls: 'Excel spreadsheet', xlsx: 'Excel spreadsheet', csv: 'Spreadsheet (CSV)',
  zip: 'ZIP archive', txt: 'Text file',
};
const typeLabel = (name) => TYPE_LABEL[extOf(name)] || (extOf(name) ? `${extOf(name).toUpperCase()} file` : 'File');

function glyphFor(name) {
  const kind = fileKind(name);
  if (kind === 'image') return ImageIcon;
  if (kind === 'video') return Film;
  if (kind === 'pdf') return FileText;
  const ext = extOf(name);
  if (/^(ppt|pptx|key|odp)$/.test(ext)) return Presentation;
  if (/^(xls|xlsx|csv|ods)$/.test(ext)) return FileSpreadsheet;
  if (/^(zip|rar|7z|tar|gz)$/.test(ext)) return FileArchive;
  if (/^(doc|docx|txt|rtf|odt|md)$/.test(ext)) return FileText;
  return FileIcon;
}

/** How a page embeds this file. Pages find files by name, so this works from any page. */
export function markdownRef(name, kind = fileKind(name)) {
  const url = `.gitbook/assets/${name}`;
  if (kind === 'image') return `![](${/[\s()<>]/.test(url) ? `<${url}>` : url})`;
  return `{% file src="${url}" %}`;
}

const draftSize = (d) => {
  if (d.base64 != null) {
    const pad = d.base64.endsWith('==') ? 2 : d.base64.endsWith('=') ? 1 : 0;
    return Math.max(0, Math.floor((d.base64.length * 3) / 4) - pad);
  }
  return (d.content || '').length;
};

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Video' },
  { value: 'document', label: 'Documents' },
  { value: 'unused', label: 'Unused' },
  { value: 'whose', label: 'To write down' },
];
const validFilter = (v) => (FILTERS.some((f) => f.value === v) ? v : null);

const SORTS = { name: 'Name', size: 'Largest first', usage: 'Most used' };

const STATUS = {
  new: { label: 'new', tone: 'success', note: 'Uploaded — not saved yet. It goes live with your next save.' },
  replaced: { label: 'replaced', tone: 'warning', note: 'Replaced with a new version — not saved yet. Every page using it shows the new version after your next save.' },
  deleted: { label: 'deleted', tone: 'danger', note: 'Marked for deletion. It disappears with your next save; until then you can restore it.' },
};

const MAX_UPLOAD = 25 * 1024 * 1024;
const VIEW_KEY = 'neoflix-studio-media-view';

// ---------------------------------------------------------------------------
// The view
// ---------------------------------------------------------------------------

export default function Media() {
  const route = useRoute();
  const baseFiles = useWs((s) => s.files);
  const drafts = useWs((s) => s.drafts);
  const pages = usePagesIndex((s) => s.pages);
  const pagesStatus = usePagesIndex((s) => s.status);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState(() => validFilter(route.query.get('filter')) || 'all');
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });
  const [sort, setSort] = useState('name');
  const [openPath, setOpenPath] = useState(() => (route.query.get('file') ? assetPath(route.query.get('file')) : null));
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const input = useRef(null);

  useEffect(() => {
    if (pagesStatus === 'idle') ensurePagesIndex().catch(() => {});
  }, [pagesStatus]);

  // Deep links from Site health: #/media?filter=unused, #/media?file=<name>
  const queryKey = route.query.toString();
  useEffect(() => {
    const f = validFilter(route.query.get('filter'));
    if (f) setFilter(f);
    const file = route.query.get('file');
    if (file) setOpenPath(assetPath(file));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  const pagesReady = pagesStatus === 'ready';
  const prefix = `${STUDIO.assetsDir}/`;
  const usage = useMemo(() => assetUsage(pages), [pages]);
  const granted = useGranted();
  const all = useWhose(); // whose each file is, and whether the people in it agreed
  const whose = granted ? null : all; // someone with certain pages only adds files; an editor writes it down

  const items = useMemo(() => {
    const map = new Map();
    for (const f of baseFiles) {
      if (f.path.startsWith(prefix)) map.set(f.path, { path: f.path, name: f.path.slice(prefix.length), size: f.size ?? null, status: null });
    }
    for (const d of Object.values(drafts)) {
      if (!d.path.startsWith(prefix)) continue;
      const cur = map.get(d.path);
      if (d.delete) {
        if (cur) map.set(d.path, { ...cur, status: 'deleted' });
        continue;
      }
      map.set(d.path, { path: d.path, name: d.path.slice(prefix.length), size: draftSize(d), status: cur ? 'replaced' : 'new', updatedAt: d.updatedAt });
    }
    return [...map.values()].map((it) => ({ ...it, kind: fileKind(it.name), usedBy: [...(usage.get(it.name) || [])].sort() }));
  }, [baseFiles, drafts, usage, prefix]);

  const isOpen = (it) => !!whose && it.status !== 'deleted' && whoseState(whose[it.name], it.size) !== 'fine';
  const isUnused = (it) => it.status !== 'deleted' && it.usedBy.length === 0;
  const counts = useMemo(() => {
    const c = { all: items.length, image: 0, video: 0, document: 0, unused: 0, whose: 0 };
    for (const it of items) {
      c[it.kind === 'pdf' ? 'document' : it.kind]++;
      if (isUnused(it)) c.unused++;
      if (isOpen(it)) c.whose++;
    }
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, whose]);
  const kept = items.filter((it) => it.status !== 'deleted');
  const totalSize = kept.reduce((a, it) => a + (it.size || 0), 0);
  const marked = items.length - kept.length;

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const out = items
      .filter((it) => {
        if (filter === 'unused') return isUnused(it);
        if (filter === 'whose') return isOpen(it);
        if (filter === 'document') return it.kind === 'document' || it.kind === 'pdf';
        return filter === 'all' || it.kind === filter;
      })
      .filter((it) => !t || it.name.toLowerCase().includes(t));
    const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
    const cmp = sort === 'size' ? (a, b) => (b.size || 0) - (a.size || 0) || byName(a, b) : sort === 'usage' ? (a, b) => b.usedBy.length - a.usedBy.length || byName(a, b) : byName;
    // Fresh uploads first, so you see what you just added.
    return out.sort((a, b) => (b.status === 'new') - (a.status === 'new') || (b.status === 'new' && a.status === 'new' ? (b.updatedAt || 0) - (a.updatedAt || 0) : 0) || cmp(a, b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, filter, q, sort, whose]);

  const open = openPath ? items.find((it) => it.path === openPath) : null;
  const closeDetail = () => {
    setOpenPath(null);
    if (route.query.get('file')) {
      const qs = new URLSearchParams(route.query);
      qs.delete('file');
      window.history.replaceState(null, '', `${href('media')}${qs.toString() ? `?${qs}` : ''}`);
    }
  };

  const upload = async (fileList) => {
    const arr = [...(fileList || [])];
    if (!arr.length) return;
    const names = await uploadFiles(arr);
    if (names.length) {
      setQ('');
      setFilter('all');
    }
  };
  const pick = () => input.current?.click();
  const saveList = async () => {
    try {
      const files = kept.map((it) => ({ name: it.name, size: it.size, usedBy: it.usedBy.map((rel) => pages[docAbs(rel)]?.title || rel) })).sort((a, b) => a.name.localeCompare(b.name));
      const { blob, name } = await whoseList(whose, files);
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      toast(`Saved as ${name}`);
    } catch (e) {
      toast(`That didn’t work: ${e?.message || e}`, { tone: 'error' });
    }
  };
  // The next file nobody wrote down, for whoever goes through them.
  const next = openPath && whose ? [...items.filter((it) => it.path > openPath), ...items].find((it) => it.path !== openPath && isOpen(it)) : null;
  const setViewPersist = (v) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode */
    }
  };

  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  const dragProps = {
    onDragEnter: (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current++;
      setDragging(true);
    },
    onDragOver: (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: (e) => {
      if (!hasFiles(e)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (!dragDepth.current) setDragging(false);
    },
    onDrop: (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      upload(e.dataTransfer.files);
    },
  };

  const filtersActive = q.trim() || filter !== 'all';

  return (
    <>
      <TopBar title="Files & media" />
      <ChangeRequestStrip />
      <div className="st-media-wrap" {...dragProps}>
        <div className="st-scroll">
          <div className="st-panel-page" data-wide>
            <div className="st-panel-head">
              <div style={{ flex: 1, minWidth: 220 }}>
                <h1>Files &amp; media</h1>
                <p>
                  Images, videos and documents for the toolbox · {kept.length} file{kept.length === 1 ? '' : 's'}
                  {totalSize ? ` · ${formatBytes(totalSize)}` : ''}
                  {marked ? ` · ${marked} marked for deletion` : ''}
                </p>
              </div>
              <Button variant="primary" icon={Upload} onClick={pick}>
                Upload
              </Button>
              <input
                ref={input}
                type="file"
                multiple
                hidden
                onChange={(e) => {
                  upload(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>

            <div className="st-media-toolbar">
              <label className="st-media-search">
                <Search size={15} aria-hidden="true" />
                <span className="st-sr">Search files</span>
                <input className="st-input" type="search" value={q} placeholder="Search by file name" onChange={(e) => setQ(e.target.value)} />
              </label>
              <div className="st-media-filters">
                <Segmented
                  label="Show"
                  value={filter}
                  onChange={setFilter}
                  options={FILTERS.filter((f) => f.value !== 'whose' || whose).map((f) => ({
                    value: f.value,
                    label: (
                      <>
                        {f.label}
                        <span className="st-seg-count">{f.value === 'unused' && !pagesReady ? '…' : counts[f.value]}</span>
                      </>
                    ),
                  }))}
                />
              </div>
              <span className="st-spacer" />
              <Menu
                label="Sort files"
                placement="bottom-end"
                trigger={(p) => (
                  <Button {...p} variant="ghost" size="sm" icon={ArrowUpDown} title="Sort">
                    {SORTS[sort]}
                  </Button>
                )}
                items={Object.entries(SORTS).map(([value, label]) => ({ label, checked: sort === value, onSelect: () => setSort(value) }))}
              />
              <Segmented
                label="Layout"
                value={view}
                onChange={setViewPersist}
                options={[
                  { value: 'grid', icon: LayoutGrid, title: 'Grid', label: <span className="st-sr">Grid</span> },
                  { value: 'list', icon: List, title: 'List', label: <span className="st-sr">List</span> },
                ]}
              />
            </div>

            {filter === 'whose' && (
              <div className="st-media-whose-head">
                <p>For each file: whose it is, and whether the people in it agreed. Whoever answers for privacy at your organisation will ask.</p>
                <Button size="sm" icon={FileSpreadsheet} onClick={saveList} disabled={!whose || !pagesReady}>
                  Save the list
                </Button>
              </div>
            )}

            {filter === 'unused' && !pagesReady ? (
              <div className="st-row st-muted" style={{ padding: '40px 0', justifyContent: 'center' }}>
                <Spinner /> Checking which pages use each file…
              </div>
            ) : list.length === 0 ? (
              <EmptyState items={items} filter={filter} q={q} pick={pick} clear={() => (setQ(''), setFilter('all'))} />
            ) : view === 'grid' ? (
              <ul className="st-media-grid" aria-label="Files">
                {list.map((it) => (
                  <li key={it.path}>
                    <Tile item={it} pagesReady={pagesReady} onOpen={() => setOpenPath(it.path)} />
                  </li>
                ))}
                {!filtersActive && (
                  <li>
                    <button type="button" className="st-media-tile st-media-add" onClick={pick}>
                      <CloudUpload size={26} aria-hidden="true" />
                      <span className="st-media-add-title">Upload files</span>
                      <span className="st-small st-muted">or drop them anywhere here</span>
                    </button>
                  </li>
                )}
              </ul>
            ) : (
              <Table list={list} pagesReady={pagesReady} onOpen={(it) => setOpenPath(it.path)} />
            )}

            {list.length > 0 && (
              <p className="st-small st-muted st-media-foot-note">
                <Info size={13} aria-hidden="true" /> Uploads, replacements and deletions stay unsaved until you save — files no page uses aren’t published with the site.
              </p>
            )}
          </div>
        </div>
        {dragging && (
          <div className="st-media-drop" aria-hidden="true">
            <div>
              <CloudUpload size={36} />
              <strong>Drop to add to the library</strong>
              <span>Files up to 25 MB. They go live with your next save.</span>
            </div>
          </div>
        )}
      </div>
      <Presence when={open}>
        {open && <Detail key={open.path} item={open} pages={pages} pagesReady={pagesReady} onClose={closeDetail} whose={whose} next={next} onNext={() => setOpenPath(next.path)} />}
      </Presence>
    </>
  );
}

const GONE = 'It goes from the site, but older versions of the site keep it at GitHub. Is this because someone in it changed their mind? Then tell whoever looks after the site, so that it goes there too.';

/** Whose it is, and who is in it (core/whose.js). */
function Whose({ item, entry, next, onNext }) {
  const state = whoseState(entry, item.size);
  const said = state === 'open' && entry?.whose && entry.people ? null : entry; // said of the file that was here before
  const [note, setNote] = useState(said?.note || '');
  const put = (change) => setWhose(item.name, { whose: said?.whose, people: said?.people, note, ...change }, item.size).catch((e) => toast(`Couldn’t write that down: ${e?.message || e}`, { tone: 'error' }));
  const select = (id, label, key, options) => (
    <label htmlFor={id}>
      <span>{label}</span>
      <select id={id} className="st-input" value={said?.[key] || ''} onChange={(e) => put({ [key]: e.target.value })}>
        <option value="" disabled>
          Choose…
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="st-media-block st-media-whose">
      {select('st-whose', item.kind === 'image' ? 'Whose picture is it?' : 'Whose is it?', 'whose', WHOSE)}
      {select('st-whose-people', 'Are there people in it? Patients count too.', 'people', PEOPLE)}
      <label htmlFor="st-whose-note">
        <span>Remark, if it helps</span>
        <input id="st-whose-note" className="st-input" value={note} maxLength={NOTE_MAX} placeholder="Where the permission is kept" onChange={(e) => setNote(e.target.value)} onBlur={() => note.trim() !== (said?.note || '') && put({ note: note.trim() })} />
      </label>
      <span className="st-hint-text">Others can read this: no names. It goes along with your next save.</span>
      {state === 'sort' && <p className="st-media-whose-todo">{whoseSays(entry, item.size)}</p>}
      {next && state !== 'open' && (
        <Button size="sm" onClick={onNext}>
          Next file <ArrowRight size={14} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

function EmptyState({ items, filter, q, pick, clear }) {
  if (!items.length) {
    return (
      <div className="st-card-panel st-media-empty">
        <Empty
          icon={CloudUpload}
          title="No files yet"
          action={
            <Button variant="primary" icon={Upload} onClick={pick}>
              Upload files
            </Button>
          }
        >
          Drag images, videos or PDFs onto this page, or use Upload.
        </Empty>
      </div>
    );
  }
  if (filter === 'whose' && !q.trim()) {
    return (
      <div className="st-card-panel st-media-empty" data-celebrate>
        <Empty icon={CheckCircle2} title="Every file is written down">
          For each one it says whose it is, and whether the people in it agreed.
        </Empty>
      </div>
    );
  }
  if (filter === 'unused' && !q.trim()) {
    return (
      <div className="st-card-panel st-media-empty" data-celebrate>
        <Empty icon={CheckCircle2} title="Every file is in use">
          Each file in the library appears on at least one page.
        </Empty>
      </div>
    );
  }
  return (
    <div className="st-card-panel st-media-empty">
      <Empty
        icon={Search}
        title="No files match"
        action={
          <Button icon={X} onClick={clear}>
            Clear search and filters
          </Button>
        }
      >
        {q.trim() ? `Nothing is called “${q.trim()}”${filter !== 'all' ? ' in this view' : ''}.` : 'There are no files of this type yet.'}
      </Empty>
    </div>
  );
}

function UsageText({ item, pagesReady }) {
  if (item.status === 'deleted') return <span>Will be removed</span>;
  if (!pagesReady) return <span>…</span>;
  const n = item.usedBy.length;
  if (!n) return <span className="st-media-unused">Unused</span>;
  return (
    <span>
      {n} page{n === 1 ? '' : 's'}
    </span>
  );
}

function Thumb({ item, size }) {
  const Glyph = glyphFor(item.name);
  return (
    <span className="st-media-thumb" data-kind={item.kind} data-size={size}>
      {item.kind === 'image' ? (
        <img src={assetUrl(item.path)} alt="" loading="lazy" decoding="async" draggable={false} />
      ) : (
        <span className="st-media-glyph">
          <Glyph size={size === 'sm' ? 16 : 30} strokeWidth={1.6} aria-hidden="true" />
          {size !== 'sm' && extOf(item.name) && <span className="st-media-ext">{extOf(item.name)}</span>}
        </span>
      )}
    </span>
  );
}

function StatusBadge({ status }) {
  if (!status) return null;
  const s = STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

function Tile({ item, pagesReady, onOpen }) {
  return (
    <button type="button" className="st-media-tile" data-status={item.status || undefined} onClick={onOpen}>
      <Thumb item={item} />
      {item.status && (
        <span className="st-media-flag">
          <StatusBadge status={item.status} />
        </span>
      )}
      <span className="st-media-meta">
        <span className="st-media-name" title={item.name}>
          {item.name}
        </span>
        <span className="st-media-sub">
          {item.size != null && <span>{formatBytes(item.size)}</span>}
          <UsageText item={item} pagesReady={pagesReady} />
        </span>
      </span>
    </button>
  );
}

function Table({ list, pagesReady, onOpen }) {
  return (
    <div className="st-card-panel st-media-table-wrap">
      <table className="st-media-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col" className="st-hide-narrow">
              Type
            </th>
            <th scope="col" className="st-media-num">
              Size
            </th>
            <th scope="col">Used on</th>
          </tr>
        </thead>
        <tbody>
          {list.map((it) => (
            <tr key={it.path} data-status={it.status || undefined} onClick={() => onOpen(it)}>
              <td>
                <button
                  type="button"
                  className="st-media-row-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpen(it);
                  }}
                >
                  <Thumb item={it} size="sm" />
                  <span className="st-media-name" title={it.name}>
                    {it.name}
                  </span>
                  <StatusBadge status={it.status} />
                </button>
              </td>
              <td className="st-hide-narrow st-muted">{typeLabel(it.name)}</td>
              <td className="st-media-num st-muted">{it.size != null ? formatBytes(it.size) : '—'}</td>
              <td className="st-muted">
                <UsageText item={it} pagesReady={pagesReady} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// One file: preview, reference, where it's used, replace / delete
// ---------------------------------------------------------------------------

function Detail({ item, pages, pagesReady, onClose, whose, next, onNext }) {
  const ask = useAsk();
  const [busy, setBusy] = useState(null);
  const [dims, setDims] = useState(null);
  const [play, setPlay] = useState(false);
  const replaceInput = useRef(null);
  const refField = useRef(null);
  const url = assetUrl(item.path);
  const Glyph = glyphFor(item.name);
  const ref = markdownRef(item.name, item.kind);
  const used = item.usedBy.map((rel) => ({ rel, page: pages[docAbs(rel)] }));
  const n = used.length;
  const deleted = item.status === 'deleted';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ref);
      toast('Markdown reference copied — paste it into any page', { tone: 'success' });
    } catch {
      refField.current?.select();
      toast('Press Ctrl+C (⌘C on a Mac) to copy the selected reference');
    }
  };

  const replace = async (file) => {
    if (!file) return;
    if (file.size > MAX_UPLOAD && !isPicture(file.name)) {
      toast(`${file.name} is ${formatBytes(file.size)} — files over 25 MB don’t belong in the library. Host large videos on Vimeo and embed them.`, { tone: 'error', timeout: 8000 });
      return;
    }
    const was = extOf(item.name);
    const now = extOf(file.name);
    if (was !== now && !(isPicture(item.name) && isPicture(file.name))) { // a picture becomes the kind it replaces
      const ok = await ask.confirm({
        title: 'Different file type',
        message: `“${file.name}” is a ${now ? now.toUpperCase() : 'different'} file. It will keep the name “${item.name}”, so every page that uses it keeps working — but a ${was.toUpperCase() || 'file'} name with ${now.toUpperCase() || 'other'} content can confuse some browsers. Replacing with the same type is safest.`,
        confirmLabel: 'Replace anyway',
      });
      if (!ok) return;
    }
    setBusy('replace');
    try {
      const ready = await readyFile(file, { keepName: item.name });
      if (!(await mayGo(ready.file))) return;
      await writeBinary(item.path, await readFileAsBase64(ready.file));
      setDims(null);
      setPlay(false);
      const wasSaved = !item.status;
      toast(`Replaced “${item.name}”${n ? ` on ${n} page${n === 1 ? '' : 's'}` : ''} — it goes live with your next save.${ready.place ? ` ${PLACE_OUT}` : ''}`, {
        action: wasSaved ? { label: 'Undo', onClick: () => discard(item.path) } : undefined,
      });
    } catch (e) {
      toast(`Couldn’t replace the file: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    const isNew = item.status === 'new';
    const ok = await ask.confirm({
      title: isNew ? `Remove “${item.name}”?` : `Delete “${item.name}”?`,
      tone: 'danger',
      confirmLabel: n ? 'Delete anyway' : isNew ? 'Remove' : 'Delete',
      message: n ? (
        <div className="st-media-confirm">
          <p>
            It’s still used on {n} page{n === 1 ? '' : 's'}:
          </p>
          <ul>
            {used.map(({ rel, page }) => (
              <li key={rel}>{page?.title || rel}</li>
            ))}
          </ul>
          {inIt && <p>{GONE}</p>}
          <p>Those pages will show a missing {item.kind === 'image' ? 'image' : 'file'} until you change them. You can undo this until you save.</p>
        </div>
      ) : isNew ? (
        'The upload hasn’t been saved yet, so it’s simply dropped.'
      ) : inIt ? (
        `No page uses it. ${GONE}`
      ) : (
        'No page uses it. You can undo this until you save.'
      ),
    });
    if (!ok) return;
    setBusy('delete');
    try {
      await deleteFile(item.path);
      onClose();
      if (isNew) toast(`Removed “${item.name}”`);
      else toast(`Deleted “${item.name}” — it goes with your next save`, { action: { label: 'Undo', onClick: () => discard(item.path) } });
    } catch (e) {
      toast(`Couldn’t delete the file: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const inIt = item.status !== 'new' && ['agreed', 'unsure'].includes(whose?.[item.name]?.people)
  const lookIn = async () => {
    setBusy('inside');
    try {
      const bytes = await fileBytes(item.path, url);
      if (!bytes) throw new Error('it didn’t come in. Try again in a moment.');
      const seen = await inside(bytes, item.name);
      if (!ui.get().inside?.answer) ui.set({ inside: seen }); // not over a question that waits
    } catch (e) {
      toast(`Couldn’t look inside “${item.name}”: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const restore = () => {
    discard(item.path);
    toast(item.status === 'deleted' ? `Restored “${item.name}”` : `Back to the saved version of “${item.name}”`);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={item.name}
      icon={Glyph}
      size="lg"
      footer={
        <div className="st-media-foot">
          {deleted ? (
            <Button variant="primary" icon={Undo2} onClick={restore}>
              Restore file
            </Button>
          ) : (
            <>
              <Button variant="danger" icon={Trash2} onClick={remove} loading={busy === 'delete'} disabled={!!busy}>
                {item.status === 'new' ? 'Remove' : 'Delete'}
              </Button>
              {item.status === 'replaced' && (
                <Button variant="ghost" icon={Undo2} onClick={restore} disabled={!!busy}>
                  Undo replace
                </Button>
              )}
              <span className="st-spacer" />
              <a className="st-btn" href={url} download={item.name}>
                <Download size={16} aria-hidden="true" /> Download
              </a>
              <Button icon={FileUp} onClick={() => replaceInput.current?.click()} loading={busy === 'replace'} disabled={!!busy}>
                Replace file…
              </Button>
              <input
                ref={replaceInput}
                type="file"
                hidden
                accept={item.kind === 'image' ? 'image/*' : item.kind === 'video' ? 'video/*' : undefined}
                onChange={(e) => {
                  replace(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </>
          )}
        </div>
      }
    >
      <div className="st-media-detail">
        <div className="st-media-preview" data-kind={item.kind} data-deleted={deleted || undefined}>
          {item.kind === 'image' ? (
            <img src={url} alt="" onLoad={(e) => setDims([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])} />
          ) : item.kind === 'video' && play ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video src={url} controls autoPlay playsInline preload="metadata" />
          ) : item.kind === 'video' ? (
            <button type="button" className="st-media-play" onClick={() => setPlay(true)}>
              <span className="st-media-play-icon">
                <Play size={22} aria-hidden="true" />
              </span>
              <span>Play preview</span>
              {item.size ? <span className="st-small">Loads the whole {formatBytes(item.size)} file</span> : null}
            </button>
          ) : (
            <div className="st-media-preview-file">
              <Glyph size={44} strokeWidth={1.4} aria-hidden="true" />
              <span className="st-media-ext">{extOf(item.name) || 'file'}</span>
              <span className="st-small st-muted">No preview for this type — download it to have a look.</span>
              {isDocument(item.name) && !deleted && (
                <Button size="sm" icon={ScanSearch} onClick={lookIn} loading={busy === 'inside'} disabled={!!busy}>
                  What else is in it?
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="st-media-info">
          {item.status && (
            <div className="st-media-status" data-tone={STATUS[item.status].tone}>
              <StatusBadge status={item.status} />
              <span>{STATUS[item.status].note}</span>
            </div>
          )}

          <dl className="st-media-facts">
            <dt>Type</dt>
            <dd>{typeLabel(item.name)}</dd>
            {item.size != null && (
              <>
                <dt>Size</dt>
                <dd>{formatBytes(item.size)}</dd>
              </>
            )}
            {dims && (
              <>
                <dt>Dimensions</dt>
                <dd>
                  {dims[0]} × {dims[1]} px
                </dd>
              </>
            )}
            <dt>Location</dt>
            <dd className="st-mono st-media-break">.gitbook/assets/{item.name}</dd>
          </dl>

          {!deleted && whose && <Whose item={item} entry={whose[item.name]} next={next} onNext={onNext} />}

          {!deleted && (
            <div className="st-media-block">
              <label className="st-label" htmlFor="st-media-ref">
                Markdown reference
              </label>
              <div className="st-media-ref">
                <input id="st-media-ref" ref={refField} className="st-input st-mono" readOnly value={ref} onFocus={(e) => e.target.select()} />
                <Button icon={Copy} onClick={copy} data-autofocus>
                  Copy
                </Button>
              </div>
              <span className="st-hint-text">Paste it on its own line in any page to {item.kind === 'image' ? 'show this image' : 'offer this file as a download'}.</span>
            </div>
          )}

          <div className="st-media-block">
            <div className="st-label">{pagesReady ? (n ? `Used on ${n} page${n === 1 ? '' : 's'}` : 'Not used yet') : 'Where it’s used'}</div>
            {!pagesReady ? (
              <div className="st-row st-small st-muted">
                <Spinner /> Checking pages…
              </div>
            ) : n ? (
              <ul className="st-list st-media-used">
                {used.map(({ rel, page }) => (
                  <li key={rel}>
                    <a href={href('docs', rel)}>
                      <span className="st-media-used-icon" aria-hidden="true">
                        {page?.icon || <FileText size={15} />}
                      </span>
                      <span className="st-media-used-main">
                        <span className="st-truncate">{page?.title || rel}</span>
                        <span className="st-mono st-truncate st-muted">{rel}</span>
                      </span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="st-small st-muted" style={{ margin: 0 }}>
                No page uses this file, so it isn’t published with the site. Copy its reference into a page to use it — or delete it to keep the library tidy.
              </p>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}

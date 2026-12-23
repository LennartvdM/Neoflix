/**
 * pickers.jsx — "choose a file" and "choose a page", callable from
 * anywhere (node views, the slash menu, the link editor):
 *
 *   const name = await pickMedia({ accept: 'image' });   // asset file name or null
 *   const rel  = await pickPage();                       // 'welcome/faqs.md' or null
 *
 * <PickerHost/> (mounted once in App) renders whichever is open.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, Search, FileText, Image as ImageIcon, Film, File as FileIcon, Check } from 'lucide-react';
import { createStore, useStore } from '../state/store.js';
import { mayGo, PLACE_OUT, readyFile } from '../lib/ready.js';
import { listFiles, useFiles, writeBinary } from '../state/workspace.js';
import { usePagesIndex, ensurePagesIndex } from '../state/pages.js';
import { STUDIO } from '../config.js';
import { isImagePath, isVideoPath } from '../lib/gitsha.js';
import { assetPath, displayUrl, uniqueAssetName, readFileAsBase64, formatBytes } from '../lib/assets.js';
import { Dialog, Button, Empty, Segmented, toast, Presence } from './ui.jsx';

const pickers = createStore({ media: null, page: null });

export function pickMedia(opts = {}) {
  return new Promise((resolve) => pickers.set({ media: { ...opts, resolve } }));
}

export function pickPage(opts = {}) {
  return new Promise((resolve) => pickers.set({ page: { ...opts, resolve } }));
}

export function PickerHost() {
  const media = useStore(pickers, (s) => s.media);
  const page = useStore(pickers, (s) => s.page);
  return (
    <>
      <Presence when={media}>
      {media && (
        <MediaDialog
          opts={media}
          onDone={(v) => {
            media.resolve(v);
            pickers.set({ media: null });
          }}
        />
      )}
      </Presence>
      <Presence when={page}>
      {page && (
        <PageDialog
          opts={page}
          onDone={(v) => {
            page.resolve(v);
            pickers.set({ page: null });
          }}
        />
      )}
      </Presence>
    </>
  );
}

const MAX_UPLOAD = 25 * 1024 * 1024;

const tooLarge = (file) => `${file.name} is ${formatBytes(file.size)} — files over 25 MB don’t belong in the repository. Host large videos on Vimeo and embed them.`;

/** Store browser File objects as assets (drafts), pictures and films made ready first (lib/ready.js). Returns their names. */
const onTheirWay = new Set(); // names being written this moment

export async function uploadFiles(files) {
  const names = [];
  let places = 0;
  for (const chosen of files) {
    let file = chosen;
    let place = false;
    if (chosen.size > MAX_UPLOAD && !/^image\//.test(chosen.type)) {
      toast(tooLarge(chosen), { tone: 'error', timeout: 8000 });
      continue;
    }
    try {
      ({ file, place } = await readyFile(chosen));
    } catch (e) {
      toast(e.message, { tone: 'error', timeout: 8000 });
      continue;
    }
    if (file.size > MAX_UPLOAD) {
      toast(tooLarge(file), { tone: 'error', timeout: 8000 });
      continue;
    }
    if (!(await mayGo(file))) continue;
    const base64 = await readFileAsBase64(file);
    // Looked at now, not before: another upload may have taken the name meanwhile.
    const name = uniqueAssetName(file.name, new Set([...onTheirWay, ...listFiles().filter((f) => f.path.startsWith(`${STUDIO.assetsDir}/`)).map((f) => f.path.slice(STUDIO.assetsDir.length + 1))]));
    onTheirWay.add(name);
    try {
      await writeBinary(assetPath(name), base64);
    } finally {
      onTheirWay.delete(name);
    }
    names.push(name);
    if (place) places += 1;
  }
  if (names.length) toast(`Added ${names.length === 1 ? `“${names[0]}”` : `${names.length} files`} — saved with your next save.${places ? ` ${names.length === 1 ? PLACE_OUT : `In ${places} of them it said where a photo or film was made; that is taken out.`}` : ''}`, { timeout: places ? 8000 : undefined });
  return names;
}

function kindOf(name) {
  if (isImagePath(name)) return 'image';
  if (isVideoPath(name)) return 'video';
  return 'file';
}

function MediaDialog({ opts, onDone }) {
  const files = useFiles();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState(opts.accept || 'all');
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);
  const assets = useMemo(
    () =>
      files
        .filter((f) => f.path.startsWith(`${STUDIO.assetsDir}/`))
        .map((f) => ({ ...f, name: f.path.slice(STUDIO.assetsDir.length + 1) }))
        .filter((f) => filter === 'all' || kindOf(f.name) === filter)
        .filter((f) => f.name.toLowerCase().includes(q.toLowerCase())),
    [files, filter, q],
  );
  const upload = async (list) => {
    const names = await uploadFiles([...list]);
    if (names.length === 1) onDone(names[0]);
  };
  return (
    <Dialog open onClose={() => onDone(null)} title={opts.title || (opts.accept === 'image' ? 'Choose an image' : 'Choose a file')} size="lg" icon={ImageIcon}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
        style={{ outline: dragging ? '2px dashed var(--st-accent)' : 'none', borderRadius: 12, outlineOffset: 4 }}
      >
        <div className="st-row-wrap" style={{ marginBottom: 14 }}>
          <div className="st-row" style={{ flex: 1, minWidth: 200, border: '1px solid var(--st-border)', borderRadius: 8, padding: '0 10px' }}>
            <Search size={14} color="var(--st-faint)" />
            <input data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" style={{ border: 0, outline: 'none', background: 'transparent', padding: '7px 0', flex: 1 }} />
          </div>
          {!opts.accept && (
            <Segmented
              value={filter}
              onChange={setFilter}
              label="Type"
              options={[
                { value: 'all', label: 'All' },
                { value: 'image', label: 'Images' },
                { value: 'video', label: 'Video' },
                { value: 'file', label: 'Documents' },
              ]}
            />
          )}
          <Button icon={Upload} variant="primary" onClick={() => input.current.click()}>
            Upload
          </Button>
          <input ref={input} type="file" multiple hidden accept={opts.accept === 'image' ? 'image/*' : undefined} onChange={(e) => e.target.files.length && upload(e.target.files)} />
        </div>
        {assets.length === 0 ? (
          <Empty icon={Upload} title={q ? 'No matching files' : 'No files yet'}>
            Drop files here or use Upload.
          </Empty>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
            {assets.map((a) => (
              <button
                key={a.path}
                type="button"
                onClick={() => onDone(a.name)}
                className="st-card"
                style={{ cursor: 'pointer', padding: 0, textAlign: 'left', background: 'var(--st-bg)' }}
                title={a.name}
              >
                <div className="st-card-cover" style={{ height: 100, backgroundImage: kindOf(a.name) === 'image' ? `url("${displayUrl(`.gitbook/assets/${a.name}`)}")` : undefined, display: 'grid', placeItems: 'center', backgroundSize: 'cover' }}>
                  {kindOf(a.name) === 'video' && <Film size={28} color="var(--st-faint)" />}
                  {kindOf(a.name) === 'file' && <FileIcon size={28} color="var(--st-faint)" />}
                </div>
                <div style={{ padding: '6px 8px' }}>
                  <div className="st-truncate st-small" style={{ fontWeight: 500 }}>
                    {a.name}
                  </div>
                  <div className="st-small st-muted">
                    {formatBytes(a.size)}
                    {a.draft ? ' · not saved yet' : ''}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
}

function PageDialog({ opts, onDone }) {
  const pages = usePagesIndex((s) => s.pages);
  const status = usePagesIndex((s) => s.status);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  useEffect(() => {
    ensurePagesIndex().catch(() => {});
  }, []);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return Object.values(pages)
      .filter((p) => !t || p.title.toLowerCase().includes(t) || p.rel.toLowerCase().includes(t))
      .sort((a, b) => a.rel.localeCompare(b.rel))
      .slice(0, 80);
  }, [pages, q]);
  return (
    <Dialog open onClose={() => onDone(null)} title={opts.title || 'Link to a page'} icon={FileText}>
      <input
        className="st-input"
        data-autofocus
        value={q}
        placeholder="Search pages"
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => Math.min(a + 1, list.length - 1)));
          if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)));
          if (e.key === 'Enter' && list[active]) onDone(list[active].rel);
        }}
      />
      <div style={{ marginTop: 10, maxHeight: 380, overflow: 'auto' }}>
        {status === 'loading' && !list.length && <div className="st-slash-empty">Reading pages…</div>}
        {list.map((p, i) => (
          <button key={p.rel} type="button" className="st-menu-item" data-active={i === active || undefined} onMouseEnter={() => setActive(i)} onClick={() => onDone(p.rel)}>
            <span className="st-menu-icon">{p.icon || <FileText size={16} />}</span>
            <span className="st-menu-label">
              {p.title}
              <span className="st-menu-desc st-mono">{p.rel}</span>
            </span>
            {opts.current === p.rel && <Check size={16} />}
          </button>
        ))}
      </div>
    </Dialog>
  );
}

/** '../x/y.md'-style relative path from one page to another (GitBook's link form). */
export function relativeMd(fromRel, toRel) {
  const from = fromRel.split('/').slice(0, -1);
  const to = toRel.split('/');
  let i = 0;
  while (i < from.length && i < to.length - 1 && from[i] === to[i]) i++;
  return `${'../'.repeat(from.length - i)}${to.slice(i).join('/')}`;
}

/** Resolve a page-relative .md link back to a docs-relative path. */
export function resolveMd(fromRel, href) {
  if (!href || /^[a-z]+:/i.test(href) || href.startsWith('#')) return null;
  const clean = href.replace(/^<|>$/g, '').split('#')[0];
  if (!/\.md$/i.test(clean)) return null;
  const parts = fromRel.split('/').slice(0, -1);
  for (const seg of decodeURI(clean).split('/')) {
    if (seg === '..') parts.pop();
    else if (seg && seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

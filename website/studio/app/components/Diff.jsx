/**
 * Diff.jsx — readable "before → after" views, shared by change requests
 * and page history.
 *
 *   <Diff before={a} after={b} view="inline" prose />
 *       Line-level hunks with word-level highlights. Unchanged runs fold
 *       into "Show N unchanged lines". `view`:
 *         'inline'  a lightly edited line shows once, with the removed
 *                   words struck through and the new words highlighted —
 *                   the easiest way to read prose edits (default)
 *         'lines'   old lines in red, then new lines in green
 *   <ContentView text={t} />        one version, numbered, no colours
 *   <ImageDiff before={url} after={url} />
 *   <DiffStat added={n} removed={m} />
 *
 * Text in, nothing fetched: callers load both sides and pass strings
 * (null = the file doesn't exist on that side).
 */
import React, { useMemo, useState } from 'react';
import { diffLines, diffWordsWithSpace } from 'diff';
import { ChevronsUpDown, ImageOff } from 'lucide-react';
import { blockWords } from '../../core/blockWords.js';
import '../styles/review.css';

const IMAGE_RE = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
const BINARY_RE = /\.(png|jpe?g|gif|webp|svg|avif|ico|mp4|webm|mov|m4v|mp3|wav|ogg|pdf|pptx?|docx?|xlsx?|zip|woff2?|ttf|otf)$/i;

export const isImagePath = (p) => IMAGE_RE.test(p || '');
export const isBinaryPath = (p) => BINARY_RE.test(p || '') && !/\.svg$/i.test(p || '');
export const isProsePath = (p) => /\.(md|markdown|txt)$/i.test(p || '');

// ---------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------

const norm = (s) => {
  if (s == null) return '';
  const t = String(s).replace(/\r\n?/g, '\n');
  return t && !t.endsWith('\n') ? `${t}\n` : t;
};

const splitLines = (value) => {
  const lines = value.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
};

const WORD_DIFF_MAX = 6000;

/** Word-level parts for one old/new line pair, plus how alike they are (0–1). */
function pairWords(oldLine, newLine) {
  if (oldLine.length + newLine.length > WORD_DIFF_MAX) return { sim: 0, parts: null };
  if (!oldLine.trim() && !newLine.trim()) return { sim: 1, parts: [{ value: newLine, kind: 'same' }] };
  const parts = diffWordsWithSpace(oldLine, newLine).map((p) => ({ value: p.value, kind: p.added ? 'ins' : p.removed ? 'del' : 'same' }));
  const same = parts.reduce((n, p) => n + (p.kind === 'same' ? p.value.trim().length : 0), 0);
  const total = oldLine.trim().length + newLine.trim().length;
  return { sim: total ? (2 * same) / total : 1, parts };
}

const PAIR_THRESHOLD = 0.35;

/**
 * before/after text → blocks:
 *   { type: 'same', lines: [{ a, b, text }] }
 *   { type: 'change', dels: [{ a, text }], adds: [{ b, text }], pairs: [{ i, j, parts }] }
 */
function buildModel(before, after) {
  const parts = diffLines(norm(before), norm(after));
  const blocks = [];
  let a = 1;
  let b = 1;
  let added = 0;
  let removed = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p.added && !p.removed) {
      blocks.push({ type: 'same', lines: splitLines(p.value).map((text) => ({ a: a++, b: b++, text })) });
      continue;
    }
    const dels = [];
    const adds = [];
    while (i < parts.length && (parts[i].added || parts[i].removed)) {
      const q = parts[i];
      for (const text of splitLines(q.value)) {
        if (q.removed) dels.push({ a: a++, text });
        else adds.push({ b: b++, text });
      }
      i++;
    }
    i--;
    removed += dels.length;
    added += adds.length;
    // Pair old and new lines that are clearly the same line, edited.
    const pairs = [];
    let j = 0;
    for (let k = 0; k < dels.length && j < adds.length; k++) {
      // look a couple of lines ahead for the best partner
      let best = null;
      for (let m = j; m < Math.min(adds.length, j + 3); m++) {
        const w = pairWords(dels[k].text, adds[m].text);
        if (w.sim >= PAIR_THRESHOLD && (!best || w.sim > best.sim)) best = { ...w, j: m };
      }
      if (best) {
        pairs.push({ i: k, j: best.j, parts: best.parts });
        j = best.j + 1;
      }
    }
    blocks.push({ type: 'change', dels, adds, pairs });
  }
  return { blocks, added, removed, changed: added + removed > 0 };
}

/** Rows for one view. Row: { op: 'same'|'add'|'del'|'mod', a, b, text, parts } */
function toRows(model, view) {
  const rows = [];
  for (const blk of model.blocks) {
    if (blk.type === 'same') {
      for (const l of blk.lines) rows.push({ op: 'same', a: l.a, b: l.b, text: l.text });
      continue;
    }
    const byDel = new Map(blk.pairs.map((p) => [p.i, p]));
    const byAdd = new Map(blk.pairs.map((p) => [p.j, p]));
    const side = (parts, keep, mark) => parts && parts.filter((x) => x.kind === 'same' || x.kind === keep).map((x) => ({ value: x.value, kind: x.kind === keep ? mark : 'same' }));
    if (view === 'lines') {
      blk.dels.forEach((d, k) => rows.push({ op: 'del', a: d.a, b: null, text: d.text, parts: side(byDel.get(k)?.parts, 'del', 'del') }));
      blk.adds.forEach((d, k) => rows.push({ op: 'add', a: null, b: d.b, text: d.text, parts: side(byAdd.get(k)?.parts, 'ins', 'ins') }));
      continue;
    }
    // inline: walk both sides in order; a pair becomes one 'mod' row
    let k = 0;
    let m = 0;
    for (const p of blk.pairs) {
      while (k < p.i) rows.push({ op: 'del', a: blk.dels[k].a, b: null, text: blk.dels[k++].text });
      while (m < p.j) rows.push({ op: 'add', a: null, b: blk.adds[m].b, text: blk.adds[m++].text });
      rows.push({ op: 'mod', a: blk.dels[k].a, b: blk.adds[m].b, text: blk.adds[m].text, parts: p.parts });
      k++;
      m++;
    }
    while (k < blk.dels.length) rows.push({ op: 'del', a: blk.dels[k].a, b: null, text: blk.dels[k++].text });
    while (m < blk.adds.length) rows.push({ op: 'add', a: null, b: blk.adds[m].b, text: blk.adds[m++].text });
  }
  return rows;
}

/** Fold long runs of unchanged rows: [row | { gap: true, id, rows }]. */
function fold(rows, context, open) {
  const out = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i].op !== 'same') {
      out.push(rows[i++]);
      continue;
    }
    let j = i;
    while (j < rows.length && rows[j].op === 'same') j++;
    const run = rows.slice(i, j);
    const atStart = i === 0;
    const atEnd = j === rows.length;
    const head = atStart ? 0 : context;
    const tail = atEnd ? 0 : context;
    const id = run[0].a;
    // fold only when it hides at least three lines — "show 1 line" is noise
    if (run.length >= head + tail + 3 && !open.has(id)) {
      out.push(...run.slice(0, head));
      out.push({ gap: true, id, rows: run.slice(head, run.length - tail) });
      out.push(...run.slice(run.length - tail));
    } else out.push(...run);
    i = j;
  }
  return out;
}

/** Counts without rendering (for file lists). */
export function diffStats(before, after) {
  const m = buildModel(before, after);
  return { added: m.added, removed: m.removed };
}

export function useDiffModel(before, after) {
  return useMemo(() => buildModel(before, after), [before, after]);
}

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------

function Parts({ parts, text }) {
  if (!parts) return text || '​';
  return parts.map((p, i) =>
    p.kind === 'ins' ? (
      <ins key={i}>{p.value}</ins>
    ) : p.kind === 'del' ? (
      <del key={i}>{p.value}</del>
    ) : (
      <React.Fragment key={i}>{p.value}</React.Fragment>
    ),
  );
}

const MARK = { add: '+', del: '−', mod: '~', same: '' };
const OP_LABEL = { add: 'Added line', del: 'Removed line', mod: 'Edited line' };

/** A line that is markup, in words (core/blockWords.js): what it was and is, compared as words. */
function wordsFor(row) {
  if (row.op !== 'mod') {
    const words = blockWords(row.text);
    return words && { text: words };
  }
  const was = blockWords(row.parts.filter((p) => p.kind !== 'ins').map((p) => p.value).join(''));
  const is = blockWords(row.text);
  if (!was || !is || was === is) return null; // a change the words don't show is shown as it is
  return { parts: diffWordsWithSpace(was, is).map((p) => ({ value: p.value, kind: p.added ? 'ins' : p.removed ? 'del' : 'same' })) };
}

function Row({ row, prose }) {
  const words = prose ? wordsFor(row) : null;
  return (
    <div className="st-rdiff-row" data-op={row.op}>
      <span className="st-rdiff-ln" aria-hidden="true">
        {row.a ?? ''}
      </span>
      <span className="st-rdiff-ln" aria-hidden="true">
        {row.b ?? ''}
      </span>
      <span className="st-rdiff-mark" aria-hidden="true">
        {MARK[row.op]}
      </span>
      <span className="st-rdiff-text" data-block={words ? '' : undefined}>
        {OP_LABEL[row.op] && <span className="st-sr">{OP_LABEL[row.op]}: </span>}
        {words ? <Parts {...words} /> : <Parts parts={row.parts} text={row.text} />}
      </span>
    </div>
  );
}

const lnWidth = (n) => `calc(${String(Math.max(n, 9)).length}ch + 14px)`;

export default function Diff({ before, after, view = 'inline', prose = true, context = prose ? 2 : 3, model: given, emptyLabel = 'No differences in the text.' }) {
  const own = useDiffModel(given ? null : before, given ? null : after);
  const model = given || own;
  const [open, setOpen] = useState(() => new Set());
  const rows = useMemo(() => toRows(model, view), [model, view]);
  const items = useMemo(() => fold(rows, context, open), [rows, context, open]);
  if (!model.changed) return <div className="st-rdiff-empty">{emptyLabel}</div>;
  const maxLn = rows.reduce((n, r) => Math.max(n, r.a || 0, r.b || 0), 0);
  return (
    <div className="st-rdiff" data-prose={prose ? 'true' : 'false'} data-view={view} style={{ '--st-ln': lnWidth(maxLn) }}>
      {items.map((it, i) =>
        it.gap ? (
          <button key={`g${it.id}`} type="button" className="st-rdiff-gap" onClick={() => setOpen((s) => new Set(s).add(it.id))}>
            <ChevronsUpDown size={13} />
            Show {it.rows.length} unchanged line{it.rows.length === 1 ? '' : 's'}
          </button>
        ) : (
          <Row key={`${it.op}${it.a ?? ''}:${it.b ?? ''}:${i}`} row={it} prose={prose} />
        ),
      )}
    </div>
  );
}

/** One version of a file, numbered, without diff colouring. */
export function ContentView({ text, prose = true }) {
  const lines = useMemo(() => splitLines(norm(text)), [text]);
  if (!lines.length) return <div className="st-rdiff-empty">This version is empty.</div>;
  return (
    <div className="st-rdiff" data-prose={prose ? 'true' : 'false'} data-single style={{ '--st-ln': lnWidth(lines.length) }}>
      {lines.map((t, i) => (
        <div key={i} className="st-rdiff-row" data-op="same">
          <span className="st-rdiff-ln" aria-hidden="true">
            {i + 1}
          </span>
          <span className="st-rdiff-text">{t || '​'}</span>
        </div>
      ))}
    </div>
  );
}

/** Before/after thumbnails for an image. Either URL may be null (added / removed). */
export function ImageDiff({ before, after }) {
  return (
    <div className="st-imgdiff" data-single={!before || !after || undefined}>
      {before && <ImageSide url={before} label={after ? 'Before' : 'Removed'} tone="del" />}
      {after && <ImageSide url={after} label={before ? 'After' : 'Added'} tone="add" />}
    </div>
  );
}

function ImageSide({ url, label, tone }) {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="st-imgdiff-side" data-tone={tone}>
      <figcaption>{label}</figcaption>
      <div className="st-imgdiff-frame">
        {broken ? (
          <span className="st-muted st-small st-row">
            <ImageOff size={16} /> Couldn’t load this image
          </span>
        ) : (
          <a href={url} target="_blank" rel="noopener noreferrer" title="Open full size">
            <img src={url} alt={label} loading="lazy" onError={() => setBroken(true)} />
          </a>
        )}
      </div>
    </figure>
  );
}

/** "+12 −3" with a five-square bar, GitHub/GitBook style. */
export function DiffStat({ added = 0, removed = 0, bar = true }) {
  const total = added + removed;
  const greens = total ? Math.round((added / total) * 5) : 0;
  const reds = total ? Math.min(5 - greens, Math.max(removed ? 1 : 0, Math.round((removed / total) * 5))) : 0;
  return (
    <span className="st-diffstat" aria-label={`${added} line${added === 1 ? '' : 's'} added, ${removed} removed`}>
      {added > 0 && <span className="st-diffstat-add">+{added}</span>}
      {removed > 0 && <span className="st-diffstat-del">−{removed}</span>}
      {!total && <span className="st-muted">no text changes</span>}
      {bar && total > 0 && (
        <span className="st-diffstat-bar" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} data-k={i < greens ? 'add' : i < greens + reds ? 'del' : undefined} />
          ))}
        </span>
      )}
    </span>
  );
}

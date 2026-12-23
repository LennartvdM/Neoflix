/**
 * DocPage.jsx — one toolbox page in the editor: cover, icon, title and
 * description on top (GitBook's page header), the block editor below,
 * the outline on the right, and optional preview / comments / history.
 *
 * Saving model: every edit re-serialises the page (source-preserving, see
 * core/gitbook/serialize.js) into a workspace draft a moment later. The
 * workspace commits drafts; this component never talks to a backend.
 */
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lazyView } from '../lib/staleChunk.js';
import PreviewDock from '../components/PreviewDock.jsx';
import { useEditor, EditorContent } from '@tiptap/react';
import { Smile, ImagePlus, FileQuestion, Trash2, RotateCcw, Replace, Hash, FilePlus2, Check, ArrowRight } from 'lucide-react';
import { parsePage } from '../../core/gitbook/parse.js';
import { serializePage } from '../../core/gitbook/serialize.js';
import { followHeading } from '../../core/headings.js';
import { slugifyHeading } from '../../../scripts/lib/compile-docs.mjs';
import { editorExtensions, commentKey } from '../editor/extensions.jsx';
import { FormattingToolbar, TableToolbar, LinkPeek } from '../editor/Toolbars.jsx';
import BlockHandle from '../editor/BlockHandle.jsx';
import { ws, useWs, readVersion, writeText, onBeforeSave, onLinksFollow, tookEdits } from '../state/workspace.js';
import { toast } from '../components/toast.js';
import { useSettings } from '../state/settings.js';
import { useUi, ui, setRightPanel } from '../state/ui.js';
import { discardPage, savedPage, setNavTitle, useSummary, whereNow, findByPath, flatten } from '../state/tree.js';
import { isOwnPage } from '../../../pages/toolbox/address.js';
import { NEWS_MAX, writeNews } from '../../../pages/toolbox/news.js';
import { checkedOn, inWords, isDue, progress } from '../../../pages/toolbox/checked.js';
import { covers } from '../../core/grants.js';
import { go, href } from '../lib/router.js';
import { useGranted } from '../state/mine.js';
import { liveUrlFor, usePagesIndex } from '../state/pages.js';
import { docAbs } from '../config.js';
import { displayUrl, assetRef } from '../lib/assets.js';
import { waitFor } from '../lib/steady.js';
import { pickMedia } from '../components/pickers.jsx';
import TopBar, { MirrorBanner, ChangeRequestStrip, useDocCrumbs } from '../components/TopBar.jsx';
import { ReadersSay } from '../components/Remarks.jsx';
import { AutoTextarea, Button, IconButton, Popover, Empty, Spinner, Toggle, useAsk, Field } from '../components/ui.jsx';
import EmojiPicker from '../components/EmojiPicker.jsx';
import CommentsPanel from '../components/CommentsPanel.jsx';

const Preview = lazyView(() => import('../components/Preview.jsx'));
const HistoryPanel = lazyView(() => import('../components/HistoryPanel.jsx'));

export default function DocPage({ rel }) {
  const path = docAbs(rel);
  const [loaded, setLoaded] = useState({ status: 'loading' });
  const [nonce, setNonce] = useState(0);
  const lastWritten = useRef(null);
  // The branch and file version the editor's text belongs to, handed back
  // with every write: a write still in flight after a switch belongs to the
  // branch it was typed on, and a draft records the version its writer saw.
  const version = useRef({ branch: undefined, baseSha: undefined });
  // What the open editor holds: letters that aren't kept yet, and where her
  // cursor is, for the editor that takes its place when the text changes.
  const hand = useRef({ busy: false, missed: false, place: null, resume: null });
  const [again, lookAgain] = useState(0);
  const rev = useWs((s) => s.rev);
  const branch = useWs((s) => s.branch);
  // The version she opened the page on. A save that starts a change request
  // moves her to its branch with her edits, in the middle of a word: that is
  // the same text, so the editor stays, and her cursor with it.
  const line = useRef({ at: branch, now: branch });
  if (line.current.now !== branch) line.current = { at: tookEdits(line.current.now, branch) ? line.current.at : branch, now: branch };
  const opened = line.current.at;
  const draft = useWs((s) => s.drafts[path]);
  const preview = useSettings((s) => s.preview);
  const { crumbs, title: navTitle } = useDocCrumbs(rel);
  const threads = useWs((s) => s.threads.filter((t) => t.path === path && !t.resolved).length);

  // (Re)load when the page, branch or underlying file changes — but not
  // when the change is the draft this editor just wrote.
  useEffect(() => {
    let live = true;
    const of = `${path}@${opened}`;
    readVersion(path)
      .then(({ text, baseSha }) => {
        if (!live) return;
        const same = text != null && text === lastWritten.current;
        // Someone else saved this page while she is in the middle of a word. Her
        // letters go first, as an edit of the text she had; the save sees that
        // there are two, and asks.
        if (!same && hand.current.busy) {
          hand.current.missed = true;
          return;
        }
        version.current = { branch, baseSha };
        if (same) return;
        hand.current.resume = hand.current.place?.() || null;
        lastWritten.current = text;
        // Tagged with its page and version: until the new text arrives, the
        // previous one must never be mounted under the new path or branch.
        setLoaded(text == null ? { status: 'missing', of } : { status: 'ready', text, of });
        setNonce((n) => n + 1);
      })
      .catch((e) => live && setLoaded({ status: 'error', error: e.message, of }));
    return () => {
      live = false;
    };
  }, [path, rev, branch, opened, draft?.updatedAt, again]);

  useEffect(() => {
    lastWritten.current = null;
  }, [path, opened]);

  const state = loaded.of === `${path}@${opened}` ? loaded.status : 'loading';
  return (
    <>
      <TopBar title={navTitle || rel} crumbs={crumbs} pageTools={state === 'ready'} threadCount={threads} rel={rel} />
      <MirrorBanner />
      <ChangeRequestStrip />
      {/* The preview sits beside the page, not inside it: the editor is made
          afresh for every page, and the site in the frame shouldn't reload
          each time she opens another one. */}
      <div className="st-panes" data-preview={preview === 'split' || preview === 'min' ? preview : undefined}>
        <div className="st-pane">
          {state === 'loading' && <PageSkeleton />}
          {state === 'error' && <Empty icon={FileQuestion} title="Couldn’t open this page">{loaded.error}</Empty>}
          {state === 'missing' && <MissingPage rel={rel} />}
          {state === 'ready' && (
            <Editor
              key={`${path}@${opened}#${nonce}`}
              rel={rel}
              path={path}
              text={loaded.text}
              dirty={!!draft}
              version={version}
              hand={hand}
              onKept={() => {
                if (!hand.current.missed) return;
                hand.current.missed = false;
                lookAgain((n) => n + 1);
              }}
              onWrite={(t) => {
                lastWritten.current = t;
              }}
            />
          )}
        </div>
        <PreviewDock setting="preview">
          {(controls) => (
            <Suspense fallback={<div className="st-preview" />}>
              <Preview rel={rel} controls={controls} />
            </Suspense>
          )}
        </PreviewDock>
      </div>
    </>
  );
}

function PageSkeleton() {
  return (
    <div className="st-doc" style={{ display: 'grid', gap: 14 }}>
      <div className="st-skeleton" style={{ height: 40, width: '60%' }} />
      <div className="st-skeleton" style={{ height: 18, width: '85%' }} />
      <div className="st-skeleton" style={{ height: 120 }} />
      <div className="st-skeleton" style={{ height: 18, width: '70%' }} />
      <div className="st-skeleton" style={{ height: 18, width: '78%' }} />
    </div>
  );
}

function MissingPage({ rel }) {
  // It may only have another address now: someone moved it while she had it open, or this is an old link.
  useEffect(() => {
    let live = true;
    whereNow(rel).then((to) => live && to && go('docs', to), () => {});
    return () => {
      live = false;
    };
  }, [rel]);
  return (
    <Empty
      icon={FileQuestion}
      title="This page has no file"
      action={
        <Button variant="primary" icon={FilePlus2} onClick={() => writeText(docAbs(rel), `# ${rel.split('/').pop().replace(/\.md$/, '').replace(/[-_]/g, ' ')}\n`, { baseSha: null }).catch((e) => toast(e.message, { tone: 'error' }))}>
          Create it
        </Button>
      }
    >
      The table of contents lists <span className="st-mono">{rel}</span>, but there is no such file on this version.
    </Empty>
  );
}

const localDay = () => new Date().toLocaleDateString('sv-SE'); // 2026-12-22

/** A page that stands on a list of pages has a line for its news, which that list shows (pages/toolbox/news.js). */
function NewsLine({ rel, fm, onChange }) {
  const tree = useSummary();
  const above = (tree && findByPath(tree, rel)?.parent) || null;
  const listed = usePagesIndex((s) => !!above && !!s.pages[docAbs(above.path)]?.listsPages);
  const first = useRef({ news: fm.news, newsOn: fm.newsOn });
  const text = String(fm.news ?? '');
  if (!listed && !text) return null;
  return (
    <label className="st-news">
      <span>What’s new?</span>
      <AutoTextarea className="st-textarea" value={text} maxLength={NEWS_MAX} placeholder="One sentence" onChange={(v) => onChange(writeNews(v, first.current, localDay()))} />
      <span className="st-hint-text">{listed ? `It appears on “${above.title}”, with the month, and goes away by itself after a year.` : 'The page above this one doesn’t list its pages, so this isn’t shown anywhere.'}</span>
    </label>
  );
}

/** Under the text, once she has read it: is the page still right? (pages/toolbox/checked.js) */
function StillRight({ rel, fm, onChange }) {
  const tree = useSummary();
  const granted = useGranted();
  const index = usePagesIndex((s) => s.pages);
  const first = useRef(checkedOn(fm));
  if (isOwnPage(rel)) return null;
  const today = localDay();
  const day = checkedOn(fm);
  const due = isDue(day, today);
  const pages = (tree ? flatten(tree) : [])
    .filter(({ node }) => node.path && !isOwnPage(node.path) && index[docAbs(node.path)] && (!granted || covers(granted, docAbs(node.path))))
    .map(({ node }) => ({ rel: node.path, title: node.title, checked: node.path === rel ? day : index[docAbs(node.path)].checked }));
  const { done, of, next } = progress(pages, rel, today);
  return (
    <section className="st-still" aria-label="Is this page still right?">
      <p>
        <b>{day ? `Last checked on ${inWords(day)}.` : 'Is this page still right?'}</b>{' '}
        {day && !due
          ? 'Visitors see this at the bottom of the page.'
          : `${day ? 'That is more than a year ago. Is it still right? ' : ''}If you have read it all and it is, say so: visitors then see today’s date at the bottom of the page. After a year, Site health asks again.`}
      </p>
      <div className="st-still-do">
        {day !== today && (
          <Button size="sm" icon={Check} onClick={() => onChange({ checked: today })}>
            {day ? 'Still right today' : 'Yes, still right'}
          </Button>
        )}
        {day && (
          <Button size="sm" variant="ghost" onClick={() => onChange({ checked: day === first.current ? null : first.current })}>
            {day === first.current ? 'Take the date off' : 'Undo'}
          </Button>
        )}
        {done > 0 && of > 1 && (
          <span className="st-hint-text">
            {next ? `${done} of ${of} pages checked in the past year.` : `All ${of} pages were checked in the past year.`}
            {next && day && !due && (
              <>
                {' '}
                <a href={href('docs', next.rel)}>
                  Next: {next.title} <ArrowRight size={13} aria-hidden="true" />
                </a>
              </>
            )}
          </span>
        )}
      </div>
    </section>
  );
}

/** One of the site's own pages: whether visitors get to it from the bar as well (site.nav.js has the rest of the bar). */
function InBar({ rel, fm, onChange }) {
  const tree = useSummary();
  if (!isOwnPage(rel) || (tree && findByPath(tree, rel)?.parent)) return null;
  return (
    <div className="st-news">
      <Toggle checked={fm.menu === true} onChange={(on) => onChange({ menu: on || null })} label="Show it in the bar at the top" />
      <span className="st-hint-text">{fm.menu === true ? 'On a phone it is under the three dots in the bar at the bottom.' : 'Without it, visitors only get here by a link on another page.'}</span>
    </div>
  );
}

function Editor({ rel, path, text, dirty, version, hand, onKept, onWrite }) {
  const page = useMemo(() => parsePage(text), [text]);
  const fm0 = page.frontmatter?.data || {};
  const [title, setTitle] = useState(page.title || '');
  const [fm, setFm] = useState(fm0);
  const [headings, setHeadings] = useState([]);
  const [words, setWords] = useState(0);
  const [iconAnchor, setIconAnchor] = useState(null);
  const [iconOpen, setIconOpen] = useState(false);
  const preview = useSettings((s) => s.preview);
  const width = useSettings((s) => s.width);
  const granted = !!useGranted(); // the title is in the tree as well, which isn't theirs
  const spellcheck = useSettings((s) => s.spellcheck);
  const outlineOn = useSettings((s) => s.outline);
  const rightPanel = useUi((s) => s.rightPanel);
  const latest = useRef({ title, fm });
  const kept = useRef(onKept);
  kept.current = onKept;
  latest.current = { title, fm };
  const timer = useRef(null);
  const since = useRef(0); // when the first letter not handed over yet was typed
  const navTimer = useRef(null);
  const ask = useAsk();

  const flush = useCallback(
    (editor) => {
      clearTimeout(timer.current);
      timer.current = null;
      since.current = 0;
      if (!editor || editor.isDestroyed) return;
      const out = serializePage(page, {
        doc: editor.getJSON(),
        title: latest.current.title,
        titleAnchor: page.titleAnchor,
        frontmatter: latest.current.fm,
      });
      onWrite(out);
      // A failed write (offline, say) must not pass silently: the words
      // would be lost when the tab closes.
      return writeText(path, out, version.current)
        .catch((e) => toast(`Couldn’t keep your last edit: ${e.message}`, { tone: 'error' }))
        .finally(() => {
          if (timer.current) return; // she typed on
          hand.current.busy = false;
          kept.current();
        });
    },
    [page, path, onWrite, version, hand],
  );

  const editorRef = useRef(null);
  const schedule = useCallback(() => {
    clearTimeout(timer.current);
    hand.current.busy = true;
    since.current ||= Date.now();
    timer.current = setTimeout(() => flush(editorRef.current), waitFor(350, since.current));
  }, [flush, hand]);

  const editor = useEditor(
    {
      extensions: editorExtensions({ rel }),
      content: page.doc,
      editorProps: {
        attributes: { class: 'st-prose', spellcheck: spellcheck ? 'true' : 'false', 'aria-label': 'Page content' },
      },
      onUpdate: ({ editor: e }) => {
        schedule();
        setHeadings(collectHeadings(e));
        setWords(countWords(e));
      },
      onCreate: ({ editor: e }) => {
        setHeadings(collectHeadings(e));
        setWords(countWords(e));
        const from = hand.current.resume;
        hand.current.resume = null;
        if (from) e.commands.focus(samePlace(from, e.state.doc));
      },
    },
    [page, rel],
  );
  editorRef.current = editor;

  useEffect(() => {
    const h = hand.current;
    const place = () => {
      const e = editorRef.current;
      return e && !e.isDestroyed && e.isFocused ? { doc: e.getJSON(), at: e.state.selection.head } : null;
    };
    h.place = place;
    return () => {
      if (h.place === place) h.place = null;
    };
  }, [hand]);

  // Flush pending edits when leaving the page, and before any save.
  useEffect(() => () => timer.current && flush(editorRef.current), [flush]);
  useEffect(() => onBeforeSave(() => (timer.current ? flush(editorRef.current) : null)), [flush]);

  // A heading she renamed: the links to it on this page change under her hands, and her cursor stays.
  useEffect(
    () =>
      onLinksFollow(path, async (renames) => {
        const e = editorRef.current;
        if (!e || e.isDestroyed) return false;
        const { tr, schema } = e.state;
        let changed = false;
        e.state.doc.descendants((node, pos) => {
          const link = node.marks.find((m) => m.type === schema.marks.link);
          const next = link && followHeading(link.attrs.href, rel, renames);
          if (!link || next === link.attrs.href) return;
          tr.addMark(pos, pos + node.nodeSize, schema.marks.link.create({ ...link.attrs, href: next }));
          changed = true;
        });
        if (changed) {
          e.view.dispatch(tr.setMeta('addToHistory', false));
          await flush(e);
        }
        return changed;
      }),
    [path, rel, flush],
  );

  // Comment highlights for this page's open threads.
  const threads = useWs((s) => s.threads);
  const focusThread = useUi((s) => s.focusThread);
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const mine = threads.filter((t) => t.path === path && !t.resolved);
    editor.view.dispatch(editor.state.tr.setMeta(commentKey, { threads: mine, active: focusThread }));
  }, [editor, threads, path, focusThread]);

  useEffect(() => {
    if (!editor) return;
    const on = (e) => {
      ui.set({ rightPanel: 'comments', focusThread: e.detail });
    };
    editor.view.dom.addEventListener('studio:thread', on);
    return () => editor.view.dom.removeEventListener('studio:thread', on);
  }, [editor]);

  // What *Discard changes* goes back to. A page that was never saved has nothing to go back to.
  const [last, setLast] = useState(null);
  useEffect(() => {
    if (!dirty) return undefined;
    let live = true;
    savedPage(rel).then((v) => live && setLast(v), () => {});
    return () => {
      live = false;
    };
  }, [dirty, rel]);

  const changeTitle = (t) => {
    setTitle(t);
    schedule();
    clearTimeout(navTimer.current);
    navTimer.current = setTimeout(() => t.trim() && setNavTitle(rel, t.trim()), 600);
  };
  const changeFm = (patch) => {
    setFm((f) => {
      const next = { ...f, ...patch };
      for (const k of Object.keys(patch)) if (patch[k] == null || patch[k] === '') delete next[k];
      latest.current = { ...latest.current, fm: next };
      return next;
    });
    schedule();
  };

  const cover = fm.cover ? displayUrl(fm.cover) : null;
  const liveUrl = liveUrlFor(rel);

  const startComment = (quote) => ui.set({ rightPanel: 'comments', focusThread: null, newThreadQuote: quote });

  return (
    <div className="st-scroll" id="st-doc-scroll">
      <div className="st-doc-layout" data-rail={preview === 'split' || (!outlineOn && !rightPanel) ? 'off' : undefined}>
        <div style={{ minWidth: 0 }}>
          <article className="st-doc" data-width={width}>
            {cover && (
              <div className="st-cover" style={{ backgroundImage: `url("${cover}")` }}>
                <div className="st-cover-actions">
                  <Button
                    size="sm"
                    icon={Replace}
                    onClick={async () => {
                      const n = await pickMedia({ accept: 'image', title: 'Cover image' });
                      if (n) changeFm({ cover: assetRef(rel, n) });
                    }}
                  >
                    Change cover
                  </Button>
                  <Button size="sm" icon={Trash2} onClick={() => changeFm({ cover: null, coverY: null })}>
                    Remove
                  </Button>
                </div>
              </div>
            )}
            <header className="st-doc-head">
              {fm.icon ? (
                <button type="button" ref={setIconAnchor} className="st-page-icon" onClick={() => setIconOpen(true)} aria-label="Change page icon">
                  {fm.icon}
                </button>
              ) : null}
              <div className="st-page-meta-actions">
                {!fm.icon && (
                  <Button ref={setIconAnchor} size="sm" variant="ghost" icon={Smile} onClick={() => setIconOpen(true)}>
                    Add icon
                  </Button>
                )}
                {!fm.cover && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={ImagePlus}
                    onClick={async () => {
                      const n = await pickMedia({ accept: 'image', title: 'Cover image' });
                      if (n) changeFm({ cover: assetRef(rel, n) });
                    }}
                  >
                    Add cover
                  </Button>
                )}
                {dirty && last && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={RotateCcw}
                    onClick={async () => {
                      const message = `The page goes back to its last saved version.${last.moved ? ' It keeps the address you gave it.' : ''}`;
                      if (await ask.confirm({ title: 'Discard your changes to this page?', message, tone: 'danger', confirmLabel: 'Discard' })) {
                        clearTimeout(navTimer.current);
                        discardPage(rel).catch((e) => toast(`Couldn’t put the page back: ${e.message}`, { tone: 'error' }));
                      }
                    }}
                  >
                    Discard changes
                  </Button>
                )}
              </div>
              <Popover anchor={iconAnchor} open={iconOpen} onClose={() => setIconOpen(false)} label="Page icon">
                <EmojiPicker
                  onPick={(e) => {
                    changeFm({ icon: e });
                    setIconOpen(false);
                  }}
                  onRemove={fm.icon ? () => (changeFm({ icon: null }), setIconOpen(false)) : null}
                />
              </Popover>
              <AutoTextarea
                className="st-title-input"
                value={title}
                placeholder="Page title"
                readOnly={granted}
                title={granted ? 'An admin of the site names the pages' : undefined}
                onChange={changeTitle}
                onEnter={() => editor?.commands.focus('start')}
                aria-label="Page title"
                spellCheck={spellcheck}
              />
              <AutoTextarea
                className="st-desc-input"
                value={fm.description || ''}
                placeholder="Add a description — it shows under the title and in search results"
                onChange={(v) => changeFm({ description: v })}
                onEnter={() => editor?.commands.focus('start')}
                aria-label="Page description"
                spellCheck={spellcheck}
              />
              <NewsLine rel={rel} fm={fm} onChange={changeFm} />
              {!granted && <InBar rel={rel} fm={fm} onChange={changeFm} />}
            </header>
            <ReadersSay rel={rel} title={title} />
            {editor ? (
              <div className="st-editor">
                <EditorContent editor={editor} />
                <FormattingToolbar editor={editor} onComment={startComment} />
                <TableToolbar editor={editor} />
                <LinkPeek editor={editor} />
                <BlockHandle editor={editor} liveUrl={liveUrl} />
                <StillRight rel={rel} fm={fm} onChange={changeFm} />
              </div>
            ) : (
              <Spinner />
            )}
          </article>
        </div>
        {preview === 'split' ? null : rightPanel === 'comments' ? (
          <CommentsPanel path={path} editor={editor} />
        ) : rightPanel === 'history' ? (
          <Suspense fallback={<aside className="st-rail" />}>
            <HistoryPanel path={path} />
          </Suspense>
        ) : outlineOn ? (
          <Outline headings={headings} words={words} />
        ) : null}
      </div>
    </div>
  );
}

/** Where the cursor of `from` ({ doc, at }) stands in `doc`, the same page with other words somewhere. */
function samePlace({ doc: was, at }, doc) {
  // Without the blocks' own ids, which are new each time a page is read.
  const [old, now] = [was, doc.toJSON()].map((json) => doc.type.schema.nodeFromJSON(JSON.parse(JSON.stringify(json, (key, v) => (key === 'bid' ? null : v)))).content);
  const start = old.findDiffStart(now);
  if (start === null || at <= start) return at;
  const end = old.findDiffEnd(now);
  return at >= end.a ? at + end.b - end.a : Math.min(at, Math.max(start, end.b));
}

function collectHeadings(editor) {
  const out = [];
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'heading') {
      out.push({ level: node.attrs.level, text: node.textContent, pos, id: slugifyHeading(node.textContent) });
      return false;
    }
    return true;
  });
  return out;
}

function countWords(editor) {
  const { doc } = editor.state;
  return (doc.textBetween(0, doc.content.size, ' ', ' ').match(/\S+/g) || []).length;
}

function Outline({ headings, words }) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const root = document.getElementById('st-doc-scroll');
    if (!root) return;
    const on = () => {
      const els = [...document.querySelectorAll('.st-editor .ProseMirror h1, .st-editor .ProseMirror h2, .st-editor .ProseMirror h3')];
      let current = null;
      for (const el of els) if (el.getBoundingClientRect().top < 140) current = el.textContent;
      setActive(current);
    };
    root.addEventListener('scroll', on, { passive: true });
    on();
    return () => root.removeEventListener('scroll', on);
  }, [headings]);
  const visible = headings.filter((h) => h.level <= 3 && h.text.trim());
  const min = Math.min(...visible.map((h) => h.level), 3);
  return (
    <aside className="st-rail" aria-label="On this page">
      <div className="st-rail-title">
        <Hash size={12} /> On this page
      </div>
      {visible.length ? (
        <ul className="st-outline">
          {visible.map((h, i) => (
            <li key={i}>
              <a
                href={`#${h.id}`}
                style={{ '--lvl': h.level - min }}
                data-active={active === h.text || undefined}
                onClick={(e) => {
                  e.preventDefault();
                  const els = [...document.querySelectorAll('.st-editor .ProseMirror h1, .st-editor .ProseMirror h2, .st-editor .ProseMirror h3, .st-editor .ProseMirror h4, .st-editor .ProseMirror h5, .st-editor .ProseMirror h6')];
                  els.find((el) => el.textContent === h.text)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="st-small st-muted">Headings you add appear here.</p>
      )}
      <WordCount n={words} />
    </aside>
  );
}

function WordCount({ n }) {
  return (
    <p className="st-small st-muted" style={{ marginTop: 8 }}>
      {n.toLocaleString()} words · {Math.max(1, Math.round(n / 220))} min read
    </p>
  );
}

/**
 * Toolbars.jsx — the floating toolbars: formatting (on a text
 * selection), link (⌘K or caret in a link) and table (caret in a table).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BubbleMenu } from '@tiptap/react/menus';
import { useEditorState } from '@tiptap/react';
import {
  Bold, Italic, Strikethrough, Code, Link2, Unlink, ExternalLink, Palette, MessageSquarePlus, ChevronDown, Pencil, FileText, Check,
  ArrowUpToLine, ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine, Trash2, Rows3, Columns3, PanelTop, Globe, ArrowRight, Hash,
} from 'lucide-react';
import { COLORS } from '../../editor/schema.js';
import { TURNABLE } from './blocks.js';
import { usePagesIndex } from '../state/pages.js';
import { relativeMd, resolveMd } from '../components/pickers.jsx';
import { docAbs } from '../config.js';
import { IconButton, Menu, Popover, Button, modKey } from '../components/ui.jsx';
import { FloatingCard, claimCard, cardsWarm } from '../components/overlay.jsx';
import { go } from '../lib/router.js';
import { hashOf } from '../../core/headings.js';
import { webAddress } from '../../core/webAddress.js';
import { useHeadings } from '../lib/headings.js';

const SWATCH = { blue: '#3b6fd4', green: '#2d8a4e', orange: '#d27b2b', red: '#cf3f3f', purple: '#7b55d6', yellow: '#c9a400' };
const BG = { blue: '#dbe7fb', green: '#d9f0e1', orange: '#fde5cc', red: '#fbdcdc', purple: '#e8e0fb', yellow: '#fbf1bf' };

export function FormattingToolbar({ editor, onComment }) {
  const [linkMode, setLinkMode] = useState(false);
  const st = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      link: e.isActive('link'),
      color: e.getAttributes('gbColor'),
      block: TURNABLE.find((b) => b.isActive?.(e))?.title || 'Text',
    }),
  });
  // This toolbar is there only for a selection. With the caret in a link, the
  // whole link is what is being edited: select it.
  const editLink = useCallback(() => {
    if (editor.state.selection.empty) editor.chain().focus().extendMarkRange('link').run();
    if (!editor.state.selection.empty) setLinkMode(true);
  }, [editor]);
  useEffect(() => {
    // Someone who walks away from the link field finds the toolbar again.
    const moved = () => editor.state.selection.empty && setLinkMode(false);
    const dom = editor.view.dom;
    dom.addEventListener('studio:link', editLink);
    editor.on('selectionUpdate', moved);
    return () => {
      dom.removeEventListener('studio:link', editLink);
      editor.off('selectionUpdate', moved);
    };
  }, [editor, editLink]);

  return (
    <>
      <BubbleMenu
        editor={editor}
        pluginKey="formatting"
        options={{ placement: 'top', offset: 8, flip: true, shift: { padding: 8 } }}
        shouldShow={({ editor: e, state, from, to }) => {
          if (!e.isEditable || from === to || e.isActive('codeBlock')) return false;
          if (state.selection.node) return false;
          if (state.selection.constructor.name === 'CellSelection') return false;
          return true;
        }}
      >
        {linkMode ? (
          <LinkEditor editor={editor} onDone={() => setLinkMode(false)} />
        ) : (
          <div className="st-bubble" onMouseDown={(e) => e.target.tagName !== 'INPUT' && e.preventDefault()}>
            <Menu
              label="Turn into"
              trigger={(p) => (
                <button {...p} type="button" className="st-btn" data-variant="ghost" data-size="sm" style={{ gap: 4 }}>
                  {st.block} <ChevronDown size={12} />
                </button>
              )}
              items={TURNABLE.map((b) => ({ label: b.title, icon: b.icon, checked: b.title === st.block, onSelect: () => b.turn(editor.chain().focus()).run() }))}
            />
            <span className="st-bubble-sep" />
            <IconButton icon={Bold} label="Bold" shortcut={`${modKey} B`} active={st.bold} onClick={() => editor.chain().focus().toggleBold().run()} />
            <IconButton icon={Italic} label="Italic" shortcut={`${modKey} I`} active={st.italic} onClick={() => editor.chain().focus().toggleItalic().run()} />
            <IconButton icon={Strikethrough} label="Strikethrough" shortcut={`${modKey} ⇧ X`} active={st.strike} onClick={() => editor.chain().focus().toggleStrike().run()} />
            <IconButton icon={Code} label="Inline code" shortcut={`${modKey} E`} active={st.code} onClick={() => editor.chain().focus().toggleCode().run()} />
            <IconButton icon={Link2} label="Link" shortcut={`${modKey} K`} active={st.link} onClick={() => setLinkMode(true)} />
            <ColorMenu editor={editor} current={st.color} />
            {onComment && (
              <>
                <span className="st-bubble-sep" />
                <IconButton
                  icon={MessageSquarePlus}
                  label="Comment"
                  onClick={() => {
                    const { from, to } = editor.state.selection;
                    onComment(editor.state.doc.textBetween(from, to, ' ').slice(0, 280));
                  }}
                />
              </>
            )}
          </div>
        )}
      </BubbleMenu>
      <LinkCard editor={editor} onEdit={editLink} hidden={linkMode} />
    </>
  );
}

function ColorMenu({ editor, current }) {
  const [anchor, setAnchor] = useState(null);
  const [open, setOpen] = useState(false);
  const apply = (attrs) => {
    const next = { color: current.color || null, background: current.background || null, ...attrs };
    const c = editor.chain().focus();
    if (!next.color && !next.background) c.unsetMark('gbColor').run();
    else c.setMark('gbColor', next).run();
  };
  return (
    <>
      <IconButton ref={setAnchor} icon={Palette} label="Colour" active={!!(current.color || current.background)} onClick={() => setOpen((o) => !o)} />
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} placement="bottom" label="Text colour">
        <div onMouseDown={(e) => e.preventDefault()}>
          <div className="st-menu-heading">Text</div>
          <div className="st-swatches">
            <button type="button" className="st-swatch" title="Default" onClick={() => apply({ color: null })}>
              A
            </button>
            {COLORS.map((c) => (
              <button key={c} type="button" className="st-swatch" title={c} style={{ color: SWATCH[c], boxShadow: current.color === c ? '0 0 0 2px var(--st-accent)' : undefined }} onClick={() => apply({ color: c })}>
                A
              </button>
            ))}
          </div>
          <div className="st-menu-heading">Background</div>
          <div className="st-swatches">
            <button type="button" className="st-swatch" title="None" onClick={() => apply({ background: null })}>
              ∅
            </button>
            {COLORS.map((c) => (
              <button key={c} type="button" className="st-swatch" title={c} style={{ background: BG[c], boxShadow: current.background === c ? '0 0 0 2px var(--st-accent)' : undefined }} onClick={() => apply({ background: c })} />
            ))}
          </div>
          <div className="st-hint-text" style={{ padding: '6px 6px 2px', maxWidth: 220 }}>
            Like GitBook, colours are kept in the page. The live toolbox shows them inside cards; in running text it keeps the site’s own colours.
          </div>
        </div>
      </Popover>
    </>
  );
}

function LinkEditor({ editor, onDone }) {
  const rel = editor.storage.studioMeta?.rel || '';
  const initial = editor.getAttributes('link').href || '';
  const [value, setValue] = useState(initial);
  const [active, setActive] = useState(0);
  const pages = usePagesIndex((s) => s.pages);
  const input = useRef(null);
  useEffect(() => {
    // From the pencil, the toolbar this stands in comes a moment later.
    let tries = 0;
    let timer;
    const take = () => {
      input.current?.focus();
      if (document.activeElement === input.current) input.current?.select();
      else if (tries++ < 20) timer = setTimeout(take, 40);
    };
    take();
    return () => clearTimeout(timer);
  }, []);
  const isUrl = /^([a-z]+:|\/|#|\.|www\.)/i.test(value.trim());
  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || isUrl) return [];
    return Object.values(pages)
      .filter((p) => p.title.toLowerCase().includes(q))
      .slice(0, 6);
  }, [pages, value, isUrl]);
  // The value is a page (or starts with #: this page): offer its headings.
  const page = resolveMd(rel, value.trim());
  const headings = useHeadings(page || (value.trim().startsWith('#') ? rel : null));
  const start = page ? value.trim().replace(/#.*$/, '') : '';
  const places = headings?.length || (headings && hashOf(value)) ? [...(page ? [{ id: '', text: 'Top of the page' }] : []), ...headings] : [];
  const apply = (href) => {
    const c = editor.chain().focus().extendMarkRange('link');
    if (!href) c.unsetLink().run();
    else c.setLink({ href: webAddress(href) }).run();
    onDone();
  };
  return (
    <div className="st-bubble" style={{ flexDirection: 'column', alignItems: 'stretch', padding: 6 }}>
      <div className="st-bubble-link">
        <Link2 size={14} color="var(--st-faint)" />
        <input
          ref={input}
          value={value}
          placeholder="Paste a link, search pages, or # for this page"
          onChange={(e) => {
            setValue(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') (e.preventDefault(), onDone(), editor.commands.focus());
            if (e.key === 'ArrowDown' && matches.length) (e.preventDefault(), setActive((a) => (a + 1) % matches.length));
            if (e.key === 'ArrowUp' && matches.length) (e.preventDefault(), setActive((a) => (a - 1 + matches.length) % matches.length));
            if (e.key === 'Enter') {
              e.preventDefault();
              if (matches[active]) apply(relativeMd(rel, matches[active].rel));
              else apply(value.trim());
            }
          }}
        />
        <IconButton icon={Check} label="Apply" onClick={() => (matches[active] ? apply(relativeMd(rel, matches[active].rel)) : apply(value.trim()))} />
        {initial && <IconButton icon={Unlink} label="Remove link" onClick={() => apply('')} />}
      </div>
      {matches.length > 0 && (
        <div style={{ borderTop: '1px solid var(--st-border)', marginTop: 4, paddingTop: 4 }}>
          {matches.map((p, i) => (
            <button key={p.rel} type="button" className="st-menu-item" data-active={i === active || undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(relativeMd(rel, p.rel))}>
              <span className="st-menu-icon">{p.icon || <FileText size={15} />}</span>
              <span className="st-menu-label st-truncate">{p.title}</span>
            </button>
          ))}
        </div>
      )}
      {places.length > 0 && (
        <div className="st-bubble-places" role="group" aria-label="Where on the page">
          {places.map((h) => (
            <button key={h.id} type="button" className="st-menu-item" aria-pressed={h.id === hashOf(value)} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(h.id ? `${start}#${h.id}` : start)}>
              <span className="st-menu-icon">{h.id ? <Hash size={15} /> : <FileText size={15} />}</span>
              <span className="st-menu-label st-truncate">{h.text}</span>
              {h.id === hashOf(value) && <Check size={14} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The heading a link goes to: { text, gone }, or null for a link to a page's top. */
function useHeadingOf(href, page) {
  const id = hashOf(href);
  const headings = useHeadings(id ? page : null);
  if (!id) return null;
  const found = headings?.find((h) => h.id === id);
  return { text: found?.text || id.replace(/-/g, ' '), gone: !!headings && !found };
}

/** Caret inside a link: show where it goes. */
function LinkCard({ editor, onEdit, hidden }) {
  const rel = editor.storage.studioMeta?.rel || '';
  const href = useEditorState({ editor, selector: ({ editor: e }) => (e.isActive('link') ? e.getAttributes('link').href : null) });
  const target = href ? resolveMd(rel, href) : null;
  const meta = usePagesIndex((s) => (target ? s.pages[docAbs(target)] : null));
  const heading = useHeadingOf(href, target ? meta && target : href?.startsWith('#') ? rel : null);
  return (
    <BubbleMenu
      editor={editor}
      pluginKey="linkCard"
      options={{ placement: 'bottom', offset: 6 }}
      shouldShow={({ editor: e, from, to }) => !hidden && e.isEditable && from === to && e.isActive('link')}
    >
      <div className="st-bubble" style={{ maxWidth: 420 }} onMouseDown={(e) => e.preventDefault()}>
        <span className="st-row st-small" style={{ padding: '0 6px', minWidth: 0, flex: 1 }}>
          {target ? <FileText size={13} /> : <ExternalLink size={13} />}
          <span className="st-truncate" style={{ color: (target && !meta) || heading?.gone ? 'var(--st-danger)' : undefined }}>
            {target && !meta ? `Missing page: ${target}` : heading?.gone ? `This heading is gone: ${heading.text}` : heading ? `${meta ? `${meta.title} › ` : ''}${heading.text}` : meta?.title || href}
          </span>
        </span>
        <IconButton icon={Pencil} label="Edit link" onClick={onEdit} />
        {!target && href && !href.startsWith('#') && <IconButton icon={ExternalLink} label="Open" onClick={() => window.open(href, '_blank', 'noopener')} />}
        <IconButton icon={Unlink} label="Remove link" onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()} />
      </div>
    </BubbleMenu>
  );
}

/**
 * Resting the mouse on a link in the text: where does it go? A card with
 * the page it points to (red when that page doesn't exist), or the web
 * address, and a way to follow it. Leaves like every hover card: move a
 * margin away, press elsewhere, Escape, or start typing.
 */
export function LinkPeek({ editor }) {
  const [anchor, setAnchor] = useState(null);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const release = useRef(null);
  const state = useRef({ anchor: null, open: false });
  state.current = { anchor, open };
  const rel = editor.storage.studioMeta?.rel || '';
  useEffect(() => {
    const dom = editor.view.dom;
    const hide = () => {
      clearTimeout(timer.current);
      setOpen(false);
    };
    const show = (a) => {
      // The caret is in it: its own card is there already (LinkCard), and this one would lie over it.
      if (dom.contains(document.activeElement) && a.contains(window.getSelection()?.anchorNode)) return;
      release.current?.();
      release.current = claimCard(hide);
      setAnchor(a);
      setOpen(true);
    };
    const over = (e) => {
      if (e.pointerType === 'touch' || e.buttons) return;
      const a = e.target.closest?.('a[data-href], a[href]');
      if (!a || !dom.contains(a)) return;
      if (a === state.current.anchor && state.current.open) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => show(a), cardsWarm() ? 40 : 550);
    };
    const out = (e) => {
      const a = e.target.closest?.('a[data-href], a[href]');
      if (a && !a.contains(e.relatedTarget) && !state.current.open) clearTimeout(timer.current);
    };
    const busy = () => {
      clearTimeout(timer.current);
      if (state.current.open) hide();
    };
    dom.addEventListener('pointerover', over);
    dom.addEventListener('pointerout', out);
    dom.addEventListener('keydown', busy);
    return () => {
      clearTimeout(timer.current);
      dom.removeEventListener('pointerover', over);
      dom.removeEventListener('pointerout', out);
      dom.removeEventListener('keydown', busy);
    };
  }, [editor]);
  useEffect(() => {
    if (!open) {
      release.current?.();
      release.current = null;
    }
  }, [open]);
  // the editor renders links with data-href, so a click edits rather than navigates
  const link = anchor?.getAttribute('data-href') || anchor?.getAttribute('href') || '';
  const target = link ? resolveMd(rel, link) : null;
  const meta = usePagesIndex((s) => (target ? s.pages[docAbs(target)] : null));
  const inPage = link.startsWith('#');
  const heading = useHeadingOf(link, target ? meta && target : inPage ? rel : null);
  let host = '';
  try {
    host = new URL(link, window.location.href).host;
  } catch {
    /* not a URL */
  }
  const Icon = target ? FileText : inPage ? Hash : Globe;
  const missing = target && !meta;
  return (
    <FloatingCard anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} placement="bottom-start" className="st-peek" width={300} interactive label="Link">
      <div className="st-peek-row">
        <span className="st-peek-icon" data-missing={missing || undefined}>
          <Icon size={15} />
        </span>
        <div className="st-peek-main">
          <div className="st-peek-title" data-missing={missing || undefined}>
            {target ? meta?.title || 'This page doesn’t exist' : inPage ? 'A heading on this page' : host || link}
          </div>
          <div className="st-peek-sub">{heading?.gone ? `Its heading is gone: ${heading.text}` : heading ? heading.text : target ? meta?.description || target : link}</div>
        </div>
      </div>
      {(meta || (!target && !inPage && link)) && (
        <div className="st-card-foot">
          {meta ? (
            <Button size="sm" icon={ArrowRight} onClick={() => (setOpen(false), go('docs', target))}>
              Go to page
            </Button>
          ) : (
            <Button size="sm" icon={ExternalLink} onClick={() => (setOpen(false), window.open(link, '_blank', 'noopener'))}>
              Open
            </Button>
          )}
        </div>
      )}
    </FloatingCard>
  );
}

export function TableToolbar({ editor }) {
  return (
    <BubbleMenu
      editor={editor}
      pluginKey="tableToolbar"
      options={{ placement: 'top', offset: 8 }}
      getReferencedVirtualElement={() => {
        const { $from } = editor.state.selection;
        for (let d = $from.depth; d > 0; d--) {
          if ($from.node(d).type.name === 'table') {
            const dom = editor.view.nodeDOM($from.before(d));
            const el = dom?.querySelector?.('table') || dom;
            if (el?.getBoundingClientRect) return { getBoundingClientRect: () => el.getBoundingClientRect() };
          }
        }
        return null;
      }}
      shouldShow={({ editor: e }) => e.isEditable && e.isActive('table')}
    >
      <div className="st-bubble" onMouseDown={(e) => e.preventDefault()}>
        <IconButton icon={ArrowUpToLine} label="Row above" onClick={() => editor.chain().focus().addRowBefore().run()} />
        <IconButton icon={ArrowDownToLine} label="Row below" onClick={() => editor.chain().focus().addRowAfter().run()} />
        <IconButton icon={ArrowLeftToLine} label="Column left" onClick={() => editor.chain().focus().addColumnBefore().run()} />
        <IconButton icon={ArrowRightToLine} label="Column right" onClick={() => editor.chain().focus().addColumnAfter().run()} />
        <span className="st-bubble-sep" />
        <IconButton icon={PanelTop} label="Header row on/off" onClick={() => editor.chain().focus().toggleHeaderRow().run()} />
        <span className="st-bubble-sep" />
        <IconButton icon={Rows3} label="Delete row" onClick={() => editor.chain().focus().deleteRow().run()} />
        <IconButton icon={Columns3} label="Delete column" onClick={() => editor.chain().focus().deleteColumn().run()} />
        <IconButton icon={Trash2} label="Delete table" onClick={() => editor.chain().focus().deleteTable().run()} />
      </div>
    </BubbleMenu>
  );
}

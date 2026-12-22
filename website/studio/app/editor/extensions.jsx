/**
 * extensions.jsx — the browser editor: the DOM-free schema
 * (studio/editor/schema.js) plus node views, the "/" menu, placeholders,
 * paste/drop handling and comment highlights.
 *
 * The schema is untouched here — only views and behaviour are added — so
 * anything the editor produces is exactly what the tests validate.
 */
import { Extension, Node as TNode } from '@tiptap/core';
import { ReactNodeViewRenderer, ReactRenderer } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import Suggestion from '@tiptap/suggestion';
import { Placeholder, Dropcursor, Gapcursor, UndoRedo, TrailingNode } from '@tiptap/extensions';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight, common } from 'lowlight';
import { computePosition, flip, shift, offset } from '@floating-ui/dom';
import { baseExtensions } from '../../editor/schema.js';
import { parsePage } from '../../core/gitbook/parse.js';
import { HintView, TabsView, StepperView, ColumnsView, DetailsView, ViewState } from './nodeviews/containers.jsx';
import { EmbedView, FileView, FigureView, InlineImageView, WorldmapView } from './nodeviews/media.jsx';
import { ContentRefView, PageListView, ButtonView, CardsView, CardView } from './nodeviews/links.jsx';
import { CodeBlockView, HtmlBlockView, LiquidBlockView, HtmlInlineView, LiquidInlineView } from './nodeviews/raw.jsx';
import SlashMenu from './SlashMenu.jsx';
import { filterBlocks, runBlock } from './blocks.js';
import { uploadFiles } from '../components/pickers.jsx';
import { assetRef } from '../lib/assets.js';
import { isImagePath } from '../lib/gitsha.js';

const lowlight = createLowlight(common);

const VIEWS = {
  hint: HintView,
  tabs: TabsView,
  stepper: StepperView,
  columns: ColumnsView,
  details: DetailsView,
  embed: EmbedView,
  fileBlock: FileView,
  figure: FigureView,
  image: InlineImageView,
  worldmap: WorldmapView,
  contentRef: ContentRefView,
  pageList: PageListView,
  button: ButtonView,
  cards: CardsView,
  card: CardView,
  htmlBlock: HtmlBlockView,
  liquidBlock: LiquidBlockView,
  htmlInline: HtmlInlineView,
  liquidInline: LiquidInlineView,
};

/** Per-editor facts node views need (which page is open). */
const StudioMeta = Extension.create({
  name: 'studioMeta',
  addOptions: () => ({ rel: '' }),
  addStorage() {
    return { rel: this.options.rel };
  },
});

// ---------------------------------------------------------------------------
// "/" menu
// ---------------------------------------------------------------------------

const slashKey = new PluginKey('slash');

const SlashCommand = Extension.create({
  name: 'slashCommand',
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        pluginKey: slashKey,
        char: '/',
        startOfLine: false,
        allowSpaces: false,
        allow: ({ state, range }) => {
          const $from = state.doc.resolve(range.from);
          const parent = $from.parent;
          if (parent.type.name === 'codeBlock') return false;
          // only at the start of a block or after a space, like GitBook
          const before = parent.textBetween(0, $from.parentOffset, undefined, '￼');
          return before === '' || /\s$/.test(before);
        },
        items: ({ query }) => filterBlocks(query).slice(0, 40),
        command: ({ editor, range, props }) => runBlock(props, editor, range),
        render: () => {
          let renderer;
          let el;
          const place = (clientRect) => {
            const target = el;
            if (!clientRect || !target) return;
            const virtual = { getBoundingClientRect: clientRect };
            computePosition(virtual, target, { placement: 'bottom-start', strategy: 'fixed', middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })] }).then(({ x, y }) => {
              // The menu may have closed while this was measuring.
              if (target.isConnected) Object.assign(target.style, { left: `${x}px`, top: `${y}px` });
            });
          };
          return {
            onStart: (props) => {
              renderer = new ReactRenderer(SlashMenu, { props, editor: props.editor });
              el = renderer.element;
              el.className = 'st-popover st-slash';
              el.style.position = 'fixed';
              document.body.appendChild(el);
              place(props.clientRect);
            },
            onUpdate: (props) => {
              renderer.updateProps(props);
              place(props.clientRect);
            },
            onKeyDown: (props) => {
              if (props.event.key === 'Escape') {
                el?.remove();
                return true;
              }
              return renderer?.ref?.onKeyDown?.(props) || false;
            },
            onExit: () => {
              el?.remove();
              renderer?.destroy();
              el = null;
            },
          };
        },
      }),
    ];
  },
});

// ---------------------------------------------------------------------------
// Paste & drop: markdown text becomes blocks, files become uploads
// ---------------------------------------------------------------------------

const looksLikeMarkdown = (t) => /(^|\n)(#{1,6} |\* |- |\d+\. |> |```|\{% )|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)/.test(t);

function stripBids(node) {
  if (!node || typeof node !== 'object') return node;
  const out = { ...node };
  if (out.attrs?.bid) out.attrs = { ...out.attrs, bid: null };
  if (out.content) out.content = out.content.map(stripBids);
  return out;
}

const PasteAndDrop = Extension.create({
  name: 'pasteAndDrop',
  addProseMirrorPlugins() {
    const editor = this.editor;
    const insertFiles = async (files, pos) => {
      const names = await uploadFiles(files);
      const rel = editor.storage.studioMeta?.rel;
      const nodes = names.map((n) =>
        isImagePath(n) ? { type: 'figure', attrs: { src: assetRef(rel, n), alt: '' } } : { type: 'fileBlock', attrs: { src: assetRef(rel, n) } },
      );
      if (!nodes.length) return;
      if (pos != null) editor.chain().insertContentAt(pos, nodes).run();
      else editor.chain().focus().insertContent(nodes).run();
    };
    return [
      new Plugin({
        key: new PluginKey('pasteAndDrop'),
        props: {
          handlePaste(view, event) {
            const dt = event.clipboardData;
            if (!dt) return false;
            if (dt.files?.length) {
              event.preventDefault();
              insertFiles([...dt.files]);
              return true;
            }
            const html = dt.getData('text/html');
            const text = dt.getData('text/plain');
            if (html || !text || !looksLikeMarkdown(text)) return false;
            if (editor.isActive('codeBlock')) return false;
            try {
              const doc = parsePage(text).doc;
              const content = (doc.content || []).map(stripBids);
              if (!content.length) return false;
              editor.chain().focus().insertContent(content).run();
              return true;
            } catch {
              return false;
            }
          },
          handleDrop(view, event, _slice, moved) {
            if (moved || !event.dataTransfer?.files?.length) return false;
            event.preventDefault();
            const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
            insertFiles([...event.dataTransfer.files], pos);
            return true;
          },
        },
      }),
    ];
  },
});

// ---------------------------------------------------------------------------
// Comment highlights: quoted passages of open threads, found in the text
// ---------------------------------------------------------------------------

export const commentKey = new PluginKey('studioComments');

const CommentHighlights = Extension.create({
  name: 'commentHighlights',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: commentKey,
        state: {
          init: () => ({ threads: [], active: null }),
          apply(tr, value) {
            const meta = tr.getMeta(commentKey);
            return meta ? { ...value, ...meta } : value;
          },
        },
        props: {
          decorations(state) {
            const { threads, active } = commentKey.getState(state);
            if (!threads.length) return null;
            const decos = [];
            for (const t of threads) {
              const q = (t.quote || '').trim();
              if (!q) continue;
              let found = false;
              state.doc.descendants((node, pos) => {
                if (found || !node.isTextblock) return !found;
                const text = node.textContent;
                const i = text.indexOf(q);
                if (i < 0) return false;
                // map text offset to doc positions (text nodes only, atoms count 1)
                let offset = 0;
                let from = null;
                let to = null;
                node.forEach((child, childOffset) => {
                  const len = child.isText ? child.text.length : child.textContent.length;
                  const start = offset;
                  if (from == null && i < start + len) from = pos + 1 + childOffset + (child.isText ? i - start : 0);
                  if (to == null && i + q.length <= start + len) to = pos + 1 + childOffset + (child.isText ? i + q.length - start : child.nodeSize);
                  offset += len;
                });
                if (from != null && to != null) {
                  decos.push(Decoration.inline(from, to, { class: 'st-comment-mark', 'data-thread': t.id, ...(active === t.id ? { 'data-active': '' } : {}) }));
                  found = true;
                }
                return false;
              });
            }
            return DecorationSet.create(state.doc, decos);
          },
          handleClick(view, pos, event) {
            const el = event.target.closest?.('[data-thread]');
            if (!el) return false;
            view.dom.dispatchEvent(new CustomEvent('studio:thread', { bubbles: true, detail: el.getAttribute('data-thread') }));
            return false;
          },
        },
      }),
    ];
  },
});

// ---------------------------------------------------------------------------
// Keyboard
// ---------------------------------------------------------------------------

const Keys = Extension.create({
  name: 'studioKeys',
  addKeyboardShortcuts() {
    return {
      'Mod-k': () => {
        // With text selected ⌘K makes a link; from a bare caret it falls
        // through to the Studio-wide search.
        if (this.editor.state.selection.empty) return false;
        this.editor.view.dom.dispatchEvent(new CustomEvent('studio:link', { bubbles: true }));
        return true;
      },
      'Mod-Alt-0': () => this.editor.commands.setParagraph(),
      'Mod-Shift-x': () => this.editor.commands.toggleStrike(),
    };
  },
});

// ---------------------------------------------------------------------------

const withView = (ext) => {
  const View = VIEWS[ext.name];
  if (!View) return ext;
  return ext.extend({
    addNodeView() {
      return ReactNodeViewRenderer(View, ext.name === 'image' || ext.name === 'htmlInline' || ext.name === 'liquidInline' ? { as: 'span' } : undefined);
    },
  });
};

export function editorExtensions({ rel, placeholder = 'Type “/” for blocks, or just start writing…' } = {}) {
  const base = baseExtensions.map((ext) => {
    if (ext.name === 'codeBlock') {
      // Same attributes as the schema's code block, plus syntax highlighting.
      return CodeBlockLowlight.extend({
        addAttributes() {
          return { ...this.parent?.(), title: { default: null }, lineNumbers: { default: null }, wrap: { default: null }, fence: { default: null } };
        },
        addNodeView() {
          return ReactNodeViewRenderer(CodeBlockView);
        },
      }).configure({ lowlight, defaultLanguage: null });
    }
    if (ext.name === 'detailsSummary') {
      return ext.extend({ renderHTML: ({ HTMLAttributes }) => ['div', { ...HTMLAttributes, 'data-type': 'detailsSummary', class: 'st-details-summary' }, 0] });
    }
    return withView(ext);
  });
  return [
    ...base,
    StudioMeta.configure({ rel }),
    ViewState,
    UndoRedo.configure({ depth: 200 }),
    Dropcursor.configure({ color: 'var(--st-accent)', width: 2 }),
    Gapcursor,
    TrailingNode,
    Placeholder.configure({
      includeChildren: true,
      showOnlyCurrent: true,
      placeholder: ({ node, pos, editor }) => {
        if (node.type.name === 'heading') return `Heading ${node.attrs.level}`;
        if (node.type.name === 'detailsSummary') return 'Summary — what readers click to expand';
        if (node.type.name === 'paragraph') {
          // This runs while a transaction is being applied, when
          // `editor.state` is still the document from BEFORE it: `pos`
          // belongs to the new one. Resolving it in the old one gave the
          // wrong depth at best and, when a block was inserted at the end
          // of a page, a position past the old end — a RangeError that
          // threw the whole insert away ("/hint" on the last line did
          // nothing). So only trust the old document where it still holds
          // this very node; the next selection change settles the rest.
          const doc = editor.state.doc;
          const same = pos < doc.content.size && doc.nodeAt(pos) === node;
          return same && doc.resolve(pos).depth === 0 ? placeholder : 'Type “/” for blocks';
        }
        return '';
      },
    }),
    SlashCommand,
    PasteAndDrop,
    CommentHighlights,
    Keys,
  ];
}

export { TNode };

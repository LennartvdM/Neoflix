/**
 * schema.js — the Studio editor's document model, DOM-free.
 *
 * Every node and mark the toolbox's GitBook markdown can express, as
 * TipTap extensions WITHOUT views. The browser editor (editor/extensions.jsx)
 * extends these with node views; the tests and the markdown engine use
 * them as they are, in plain Node, to validate parsed documents against
 * the exact schema the editor enforces.
 *
 * Naming follows TipTap where TipTap has the concept (paragraph,
 * heading, bulletList…) and GitBook where it doesn't (hint, tabs,
 * embed, cards, contentRef, stepper…).
 */
import { Node, Mark, Extension, mergeAttributes } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import Heading from '@tiptap/extension-heading';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import Strike from '@tiptap/extension-strike';
import Code from '@tiptap/extension-code';
import Link from '@tiptap/extension-link';
import Blockquote from '@tiptap/extension-blockquote';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import HardBreak from '@tiptap/extension-hard-break';
import { BulletList, OrderedList, ListItem, TaskList, TaskItem } from '@tiptap/extension-list';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import CodeBlock from '@tiptap/extension-code-block';

// Block nodes that can carry a source id (see core/gitbook/README).
export const BLOCK_TYPES = [
  'paragraph', 'heading', 'bulletList', 'orderedList', 'taskList', 'blockquote',
  'codeBlock', 'horizontalRule', 'hint', 'tabs', 'tab', 'embed', 'fileBlock',
  'figure', 'cards', 'details', 'worldmap', 'contentRef', 'pageList', 'stepper', 'step',
  'columns', 'column', 'table', 'htmlBlock', 'liquidBlock', 'button',
];

export const HINT_STYLES = ['info', 'success', 'warning', 'danger'];
export const COLORS = ['blue', 'green', 'orange', 'red', 'purple', 'yellow'];

const attr = (def = null, name) => ({
  default: def,
  parseHTML: (el) => {
    const v = el.getAttribute(`data-${name}`);
    if (v == null) return def;
    try { return JSON.parse(v); } catch { return v; }
  },
  renderHTML: (attrs) =>
    attrs[name] == null ? {} : { [`data-${name}`]: typeof attrs[name] === 'string' ? attrs[name] : JSON.stringify(attrs[name]) },
});

const attrsFor = (spec) => () =>
  Object.fromEntries(Object.entries(spec).map(([k, def]) => [k, attr(def, k)]));

/** A block whose markdown is a container around other blocks. */
const container = (name, { content = 'block+', group = 'block', attrs = {}, tag = 'div', ...rest } = {}) =>
  Node.create({
    name,
    group,
    content,
    defining: true,
    addAttributes: attrsFor(attrs),
    parseHTML: () => [{ tag: `${tag}[data-type="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => [tag, mergeAttributes(HTMLAttributes, { 'data-type': name }), 0],
    ...rest,
  });

/** A self-contained block edited through its node view, not inline. */
const atom = (name, attrs, { group = 'block', inline = false, ...rest } = {}) =>
  Node.create({
    name,
    group,
    inline,
    atom: true,
    selectable: true,
    draggable: !inline,
    addAttributes: attrsFor(attrs),
    parseHTML: () => [{ tag: `${inline ? 'span' : 'div'}[data-type="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => [inline ? 'span' : 'div', mergeAttributes(HTMLAttributes, { 'data-type': name })],
    ...rest,
  });

// --- GitBook blocks -------------------------------------------------------

export const Hint = container('hint', { attrs: { style: 'info' } });
export const Tabs = container('tabs', { content: 'tab+' });
export const Tab = container('tab', { group: '', attrs: { title: 'Tab' } });
export const Stepper = container('stepper', { content: 'step+' });
export const Step = container('step', { group: '' });
export const Columns = container('columns', { content: 'column column+' });
export const Column = container('column', { group: '' });
export const Details = container('details', { content: 'detailsSummary detailsContent', attrs: { open: false } });
export const DetailsSummary = Node.create({
  name: 'detailsSummary',
  content: 'inline*',
  defining: true,
  parseHTML: () => [{ tag: 'summary' }],
  renderHTML: ({ HTMLAttributes }) => ['summary', HTMLAttributes, 0],
});
export const DetailsContent = container('detailsContent', { group: '' });

export const Embed = atom('embed', { url: '', caption: '' });
export const FileBlock = atom('fileBlock', { src: '', caption: '' });
export const Figure = atom('figure', { src: '', alt: '', caption: '', width: null, extra: null });
export const Worldmap = atom('worldmap', { city: null });
export const ContentRef = atom('contentRef', { url: '', label: '' });
export const PageList = atom('pageList', {});
export const Button = atom('button', { href: '', label: 'Button', kind: 'primary', html: null });
export const HtmlBlock = atom('htmlBlock', { html: '' });
export const LiquidBlock = atom('liquidBlock', { source: '' });

// Inline atoms
export const Image = atom('image', { src: '', alt: '', title: null }, { group: 'inline', inline: true });
export const HtmlInline = atom('htmlInline', { html: '' }, { group: 'inline', inline: true });
export const LiquidInline = atom('liquidInline', { source: '' }, { group: 'inline', inline: true });

// Cards: GitBook's "cards" table view. One row per card, one cell per
// visible column; the hidden target/cover columns become card attrs.
export const Cards = container('cards', { content: 'card+', attrs: { tableAttrs: '', columns: null } });
// A card may also carry a colour and a mark — beyond GitBook; shared/cardTones.js.
export const Card = container('card', { group: '', content: 'cardCell+', attrs: { target: null, targetLabel: null, cover: null, coverLabel: null, color: null, mark: null } });
export const CardCell = container('cardCell', { group: '', content: 'block+' });

// --- marks ------------------------------------------------------------------

/** GitBook's coloured text: <mark style="color:red;background-color:yellow;">. */
export const GbColor = Mark.create({
  name: 'gbColor',
  addAttributes: attrsFor({ color: null, background: null }),
  parseHTML: () => [{ tag: 'mark' }],
  renderHTML: ({ HTMLAttributes }) => ['mark', mergeAttributes(HTMLAttributes, { class: 'gb-color' }), 0],
});

// --- standard nodes, tuned for GitBook markdown ---------------------------

const HeadingGB = Heading.extend({
  addAttributes() {
    return { ...this.parent?.(), anchor: attr(null, 'anchor') };
  },
});
const OrderedListGB = OrderedList.extend({
  addAttributes() {
    return { ...this.parent?.(), tight: attr(true, 'tight') };
  },
});
const BulletListGB = BulletList.extend({
  addAttributes() {
    return { ...this.parent?.(), tight: attr(true, 'tight') };
  },
});
const TaskListGB = TaskList.extend({
  addAttributes() {
    return { ...this.parent?.(), tight: attr(true, 'tight') };
  },
});
const CodeBlockGB = CodeBlock.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      title: attr(null, 'title'),
      lineNumbers: attr(null, 'lineNumbers'),
      wrap: attr(null, 'wrap'),
      fence: attr(null, 'fence'),
    };
  },
});
// Markdown allows **`bold code`**; TipTap's default code mark forbids
// every other mark alongside it.
const CodeGB = Code.extend({ excludes: 'code' });
// GFM column alignment (| :--- | :---: |), kept so a table round-trips.
const TableGB = Table.extend({
  addAttributes() {
    return { ...this.parent?.(), align: attr(null, 'align') };
  },
});
const LinkGB = Link.extend({
  inclusive: false,
  addAttributes() {
    return { href: attr(null, 'href'), title: attr(null, 'title') };
  },
}).configure({ openOnClick: false, autolink: true, linkOnPaste: true, defaultProtocol: 'https' });

/** Source ids: which original markdown a block came from (see serialize.js). */
export const SourceIds = Extension.create({
  name: 'sourceIds',
  addGlobalAttributes() {
    return [
      {
        types: BLOCK_TYPES,
        attributes: {
          bid: {
            default: null,
            keepOnSplit: false,
            parseHTML: (el) => el.getAttribute('data-bid'),
            renderHTML: (a) => (a.bid ? { 'data-bid': a.bid } : {}),
          },
        },
      },
    ];
  },
});

export const baseExtensions = [
  Document,
  Paragraph,
  Text,
  HeadingGB.configure({ levels: [1, 2, 3, 4, 5, 6] }),
  Bold,
  Italic,
  Strike,
  CodeGB,
  LinkGB,
  GbColor,
  Blockquote,
  HorizontalRule,
  HardBreak,
  BulletListGB,
  OrderedListGB,
  ListItem,
  TaskListGB,
  TaskItem.configure({ nested: true }),
  TableGB.configure({ resizable: false }),
  TableRow,
  TableCell,
  TableHeader,
  CodeBlockGB,
  Hint, Tabs, Tab, Stepper, Step, Columns, Column,
  Details, DetailsSummary, DetailsContent,
  Embed, FileBlock, Figure, Worldmap, ContentRef, PageList, Button, HtmlBlock, LiquidBlock,
  Image, HtmlInline, LiquidInline,
  Cards, Card, CardCell,
  SourceIds,
];

/** Attribute defaults, for canonicalising documents (see canon.js). */
export function attrDefaults(schema) {
  const out = {};
  for (const [name, type] of Object.entries(schema.nodes)) {
    out[name] = Object.fromEntries(Object.entries(type.spec.attrs || {}).map(([k, v]) => [k, v.default]));
  }
  for (const [name, type] of Object.entries(schema.marks)) {
    out[`mark:${name}`] = Object.fromEntries(Object.entries(type.spec.attrs || {}).map(([k, v]) => [k, v.default]));
  }
  return out;
}

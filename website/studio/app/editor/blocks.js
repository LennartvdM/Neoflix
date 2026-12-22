/**
 * blocks.js — every block a writer can insert, in GitBook's order and
 * wording. One list feeds the "/" menu, the + button in the gutter and
 * "Turn into".
 */
import {
  Type, Heading1, Heading2, Heading3, List, ListOrdered, ListChecks, Quote, Minus, Code2, Info, CheckCircle2, AlertTriangle,
  OctagonAlert, PanelTop, ChevronsDownUp, ListOrdered as Steps, Columns2, Columns3, Table2, LayoutGrid, Image, Paperclip, Globe2,
  FileText, ListTree, MousePointerClick, Map, Code, ThumbsUp,
} from 'lucide-react';
import { pickMedia } from '../components/pickers.jsx';
import { assetRef } from '../lib/assets.js';
import { SITE_NAME, WORLD_MAP } from '../../../site.config.js';

const p = (text) => (text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' });

const insert = (content) => (editor, range) => {
  const chain = editor.chain().focus();
  if (range) chain.deleteRange(range);
  chain.insertContent(content).run();
};

const hint = (style) => insert({ type: 'hint', attrs: { style }, content: [p()] });

export const BLOCKS = [
  // --- text ---------------------------------------------------------------
  { id: 'paragraph', group: 'Text', title: 'Text', desc: 'Plain paragraph', icon: Type, keys: 'text paragraph p', turn: (c) => c.setParagraph(), isActive: (e) => e.isActive('paragraph') },
  { id: 'h1', group: 'Text', title: 'Heading 1', desc: 'Big section heading', icon: Heading1, keys: 'h1 heading title #', shortcut: '#', turn: (c) => c.setHeading({ level: 1 }), isActive: (e) => e.isActive('heading', { level: 1 }) },
  { id: 'h2', group: 'Text', title: 'Heading 2', desc: 'Medium section heading', icon: Heading2, keys: 'h2 heading subtitle ##', shortcut: '##', turn: (c) => c.setHeading({ level: 2 }), isActive: (e) => e.isActive('heading', { level: 2 }) },
  { id: 'h3', group: 'Text', title: 'Heading 3', desc: 'Small section heading', icon: Heading3, keys: 'h3 heading ###', shortcut: '###', turn: (c) => c.setHeading({ level: 3 }), isActive: (e) => e.isActive('heading', { level: 3 }) },
  { id: 'bullet', group: 'Text', title: 'Bulleted list', desc: 'A simple list', icon: List, keys: 'ul bullet unordered list -', shortcut: '-', turn: (c) => c.toggleBulletList(), isActive: (e) => e.isActive('bulletList') },
  { id: 'ordered', group: 'Text', title: 'Numbered list', desc: 'A list with numbers', icon: ListOrdered, keys: 'ol ordered numbered list 1.', shortcut: '1.', turn: (c) => c.toggleOrderedList(), isActive: (e) => e.isActive('orderedList') },
  { id: 'task', group: 'Text', title: 'Task list', desc: 'Checkboxes', icon: ListChecks, keys: 'todo task checkbox check list', shortcut: '[]', turn: (c) => c.toggleTaskList(), isActive: (e) => e.isActive('taskList') },
  { id: 'quote', group: 'Text', title: 'Quote', desc: 'Set a passage apart', icon: Quote, keys: 'quote blockquote citation >', shortcut: '>', turn: (c) => c.toggleBlockquote(), isActive: (e) => e.isActive('blockquote') },
  { id: 'code', group: 'Text', title: 'Code block', desc: 'Code with highlighting', icon: Code2, keys: 'code pre snippet ```', shortcut: '```', turn: (c) => c.setCodeBlock(), isActive: (e) => e.isActive('codeBlock') },
  { id: 'divider', group: 'Text', title: 'Divider', desc: 'A horizontal line', icon: Minus, keys: 'hr divider line rule separator ---', shortcut: '---', run: (editor, range) => editor.chain().focus().deleteRange(range || { from: editor.state.selection.from, to: editor.state.selection.from }).setHorizontalRule().run() },

  // --- GitBook blocks -------------------------------------------------------
  { id: 'hint-info', group: 'Blocks', title: 'Hint', desc: 'Info callout', icon: Info, keys: 'hint info callout note', run: hint('info') },
  { id: 'hint-success', group: 'Blocks', title: 'Hint: success', desc: 'Green callout', icon: CheckCircle2, keys: 'hint success tip callout', run: hint('success') },
  { id: 'hint-warning', group: 'Blocks', title: 'Hint: warning', desc: 'Orange callout', icon: AlertTriangle, keys: 'hint warning caution callout', run: hint('warning') },
  { id: 'hint-danger', group: 'Blocks', title: 'Hint: danger', desc: 'Red callout', icon: OctagonAlert, keys: 'hint danger error callout', run: hint('danger') },
  {
    id: 'tabs', group: 'Blocks', title: 'Tabs', desc: 'Content in switchable tabs', icon: PanelTop, keys: 'tabs tab',
    run: insert({ type: 'tabs', content: [{ type: 'tab', attrs: { title: 'Tab 1' }, content: [p()] }, { type: 'tab', attrs: { title: 'Tab 2' }, content: [p()] }] }),
  },
  {
    id: 'details', group: 'Blocks', title: 'Expandable', desc: 'Collapsible section', icon: ChevronsDownUp, keys: 'expandable details accordion toggle collapse faq',
    run: insert({ type: 'details', content: [{ type: 'detailsSummary' }, { type: 'detailsContent', content: [p()] }] }),
  },
  {
    id: 'stepper', group: 'Blocks', title: 'Stepper', desc: 'Numbered steps', icon: Steps, keys: 'stepper steps howto guide',
    run: insert({ type: 'stepper', content: [{ type: 'step', content: [p()] }, { type: 'step', content: [p()] }] }),
  },
  {
    id: 'columns2', group: 'Blocks', title: 'Columns', desc: 'Two side-by-side columns', icon: Columns2, keys: 'columns column layout side',
    run: insert({ type: 'columns', content: [{ type: 'column', content: [p()] }, { type: 'column', content: [p()] }] }),
  },
  {
    id: 'columns3', group: 'Blocks', title: 'Three columns', desc: 'Three side-by-side columns', icon: Columns3, keys: 'columns three 3 layout',
    run: insert({ type: 'columns', content: [{ type: 'column', content: [p()] }, { type: 'column', content: [p()] }, { type: 'column', content: [p()] }] }),
  },
  {
    id: 'table', group: 'Blocks', title: 'Table', desc: 'Rows and columns', icon: Table2, keys: 'table grid rows',
    run: (editor, range) => {
      const c = editor.chain().focus();
      if (range) c.deleteRange(range);
      c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    },
  },
  {
    id: 'cards', group: 'Blocks', title: 'Cards', desc: 'A grid of cards, linked or coloured', icon: LayoutGrid, keys: 'cards card grid gallery',
    run: insert({
      type: 'cards',
      content: [1, 2, 3].map((n) => ({ type: 'card', content: [{ type: 'cardCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: `Card ${n}`, marks: [{ type: 'bold' }] }] }, p()] }] })),
    }),
  },

  {
    id: 'dos-donts', group: 'Blocks', title: 'Do / Don’t', desc: 'A green ✓ card beside a red ✗ card', icon: ThumbsUp, keys: 'do dont dos donts pros cons good bad right wrong yes no green red colour color',
    run: insert({
      type: 'cards',
      content: [
        { type: 'card', attrs: { color: 'green', mark: 'check' }, content: [{ type: 'cardCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Do', marks: [{ type: 'bold' }] }] }, p()] }] },
        { type: 'card', attrs: { color: 'red', mark: 'cross' }, content: [{ type: 'cardCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Don’t', marks: [{ type: 'bold' }] }] }, p()] }] },
      ],
    }),
  },

  // --- media & links --------------------------------------------------------
  {
    id: 'image', group: 'Media', title: 'Image', desc: 'Upload or choose a picture', icon: Image, keys: 'image picture photo figure img',
    run: async (editor, range) => {
      if (range) editor.chain().focus().deleteRange(range).run();
      const name = await pickMedia({ accept: 'image', title: 'Insert an image' });
      if (name) editor.chain().focus().insertContent({ type: 'figure', attrs: { src: assetRef(editor.storage.studioMeta?.rel, name) } }).run();
    },
  },
  {
    id: 'file', group: 'Media', title: 'File', desc: 'A downloadable file', icon: Paperclip, keys: 'file attachment pdf download upload',
    run: async (editor, range) => {
      if (range) editor.chain().focus().deleteRange(range).run();
      const name = await pickMedia({ title: 'Attach a file' });
      if (name) editor.chain().focus().insertContent({ type: 'fileBlock', attrs: { src: assetRef(editor.storage.studioMeta?.rel, name) } }).run();
    },
  },
  { id: 'embed', group: 'Media', title: 'Embed a URL', desc: 'Link card for an article or video', icon: Globe2, keys: 'embed url link video youtube vimeo article', run: insert({ type: 'embed', attrs: { url: '' } }) },
  { id: 'contentRef', group: 'Media', title: 'Page link', desc: 'A card linking to another page', icon: FileText, keys: 'page link content ref reference', run: insert({ type: 'contentRef', attrs: { url: '' } }) },
  { id: 'pageList', group: 'Media', title: 'Pages under this one', desc: 'A card for each, kept up to date by itself', icon: ListTree, keys: 'pages under this one list overview index subpages children contents', run: insert({ type: 'pageList' }) },
  { id: 'button', group: 'Media', title: 'Button', desc: 'A call-to-action button', icon: MousePointerClick, keys: 'button cta action', run: insert({ type: 'button', attrs: { label: 'Read more', href: '', kind: 'primary' } }) },
  ...(WORLD_MAP ? [{ id: 'worldmap', group: 'Media', title: 'World map', desc: `Where ${SITE_NAME} is used`, icon: Map, keys: 'world map neoflix locations cities', run: insert({ type: 'worldmap' }) }] : []),
  { id: 'html', group: 'Advanced', title: 'HTML', desc: 'Raw HTML, kept verbatim', icon: Code, keys: 'html raw embed code advanced', run: insert({ type: 'htmlBlock', attrs: { html: '<div>\n\n</div>' } }) },
];

/** Blocks a text block can be turned into (the "Turn into" menu). */
export const TURNABLE = BLOCKS.filter((b) => b.turn);

export function runBlock(block, editor, range) {
  if (block.run) return block.run(editor, range);
  const c = editor.chain().focus();
  if (range) c.deleteRange(range);
  return block.turn(c).run();
}

export function filterBlocks(query) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return BLOCKS;
  return BLOCKS.filter((b) => b.title.toLowerCase().includes(q) || b.keys.includes(q)).sort((a, b) => {
    const sa = a.title.toLowerCase().startsWith(q) ? 0 : 1;
    const sb = b.title.toLowerCase().startsWith(q) ? 0 : 1;
    return sa - sb;
  });
}

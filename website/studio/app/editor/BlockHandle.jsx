/**
 * BlockHandle.jsx — the gutter controls GitBook shows when you hover a
 * block: + (insert below) and ⋮⋮ (drag to move; click for the block menu).
 */
import React, { useRef, useState } from 'react';
import DragHandle from '@tiptap/extension-drag-handle-react';
import { Plus, GripVertical, Copy, Trash2, ArrowUp, ArrowDown, Link2, Repeat2 } from 'lucide-react';
import { TURNABLE } from './blocks.js';
import { Menu } from '../components/ui.jsx';
import { toast } from '../components/toast.js';
import { slugifyHeading } from '../../../scripts/lib/compile-docs.mjs';

// One object for the life of the page, NOT a literal in the JSX below. The
// library's effect lists this prop among its dependencies: a new object on
// every render made it unregister and re-register its plugin on every
// render, and re-registering a plugin rebuilds every plugin view in the
// editor — which closed the "/" menu the moment the first keystroke
// re-rendered the page (the menu flashed and was gone).
const HANDLE_POSITION = { placement: 'left-start', strategy: 'absolute' };

export default function BlockHandle({ editor, liveUrl }) {
  const current = useRef({ node: null, pos: -1 });
  const [, force] = useState(0);
  if (!editor?.isEditable) return null;

  const node = () => current.current.node;
  const pos = () => current.current.pos;

  const insertBelow = () => {
    const n = node();
    if (!n) return;
    const at = pos() + n.nodeSize;
    editor
      .chain()
      .insertContentAt(at, { type: 'paragraph', content: [{ type: 'text', text: '/' }] })
      .focus(at + 2)
      .run();
  };

  const move = (dir) => {
    const n = node();
    if (!n) return;
    const $pos = editor.state.doc.resolve(pos());
    const index = $pos.index();
    const parent = $pos.parent;
    const target = index + dir;
    if (target < 0 || target >= parent.childCount) return;
    const tr = editor.state.tr;
    const from = pos();
    const to = from + n.nodeSize;
    if (dir < 0) {
      const prev = parent.child(index - 1);
      tr.delete(from, to).insert(from - prev.nodeSize, n);
    } else {
      const next = parent.child(index + 1);
      tr.delete(from, to).insert(from + next.nodeSize, n);
    }
    editor.view.dispatch(tr.scrollIntoView());
  };

  const items = () => {
    const n = node();
    if (!n) return [];
    const textish = n.type.name === 'paragraph' || n.type.name === 'heading';
    // the live site ids headings by their text (compile-docs slugifyHeading)
    const anchor = n.type.name === 'heading' ? slugifyHeading(n.textContent) : null;
    return [
      ...(textish
        ? [
            { heading: 'Turn into' },
            ...TURNABLE.slice(0, 8).map((b) => ({
              label: b.title,
              icon: b.icon,
              onSelect: () => {
                editor.chain().setTextSelection(pos() + 1).run();
                b.turn(editor.chain().focus()).run();
              },
            })),
            'sep',
          ]
        : []),
      {
        label: 'Duplicate',
        icon: Copy,
        shortcut: '',
        onSelect: () => editor.chain().insertContentAt(pos() + n.nodeSize, n.toJSON()).run(),
      },
      { label: 'Move up', icon: ArrowUp, onSelect: () => move(-1) },
      { label: 'Move down', icon: ArrowDown, onSelect: () => move(1) },
      ...(anchor && liveUrl
        ? [{ label: 'Copy link to heading', icon: Link2, onSelect: () => navigator.clipboard.writeText(`${liveUrl}#${anchor}`).then(() => toast('Link copied')) }]
        : []),
      ...(!textish && n.isTextblock ? [{ label: 'Turn into text', icon: Repeat2, onSelect: () => editor.chain().setTextSelection(pos() + 1).setParagraph().run() }] : []),
      'sep',
      {
        label: 'Delete',
        icon: Trash2,
        tone: 'danger',
        onSelect: () => editor.chain().deleteRange({ from: pos(), to: pos() + n.nodeSize }).focus().run(),
      },
    ];
  };

  return (
    <DragHandle
      editor={editor}
      onNodeChange={({ node: n, pos: p }) => {
        current.current = { node: n, pos: p };
        force((x) => x + 1);
      }}
      computePositionConfig={HANDLE_POSITION}
    >
      <div className="st-drag-handle">
        <button type="button" onClick={insertBelow} aria-label="Insert a block below" title="Insert below">
          <Plus size={15} />
        </button>
        <Menu
          placement="left-start"
          label="Block options"
          trigger={(p) => (
            <button {...p} type="button" className="st-grip" aria-label="Drag to move, click for options" title="Drag to move · click for options">
              <GripVertical size={15} />
            </button>
          )}
          items={items}
        />
      </div>
    </DragHandle>
  );
}

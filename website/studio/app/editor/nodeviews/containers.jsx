/**
 * Container blocks: hint, tabs, stepper, columns, expandable.
 * Their content is ordinary editable blocks; the views add the chrome
 * GitBook shows around them (style switcher, tab bar, add/remove).
 */
import React from 'react';
import { NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Info, CheckCircle2, AlertTriangle, OctagonAlert, Plus, X, ChevronRight, Columns2, Trash2 } from 'lucide-react';
import { Menu, IconButton, Tooltip } from '../../components/ui.jsx';

export const HINT_META = {
  info: { icon: Info, label: 'Info' },
  success: { icon: CheckCircle2, label: 'Success' },
  warning: { icon: AlertTriangle, label: 'Warning' },
  danger: { icon: OctagonAlert, label: 'Danger' },
};

export function HintView({ node, updateAttributes, editor }) {
  const style = HINT_META[node.attrs.style] ? node.attrs.style : 'info';
  const Icon = HINT_META[style].icon;
  return (
    <NodeViewWrapper className="st-block">
      <div className="st-hint" data-style={style}>
        <Menu
          label="Hint style"
          trigger={(p) => (
            <button {...p} type="button" className="st-hint-icon" contentEditable={false} aria-label={`Hint style: ${style}`} disabled={!editor.isEditable}>
              <Icon size={18} />
            </button>
          )}
          items={Object.entries(HINT_META).map(([k, m]) => ({ label: m.label, icon: m.icon, checked: k === style, onSelect: () => updateAttributes({ style: k }) }))}
        />
        <NodeViewContent className="st-hint-body" />
      </div>
    </NodeViewWrapper>
  );
}

// ---------------------------------------------------------------------------
// View state that isn't content: which tab is showing, which expandable is
// folded. Kept in a plugin (mapped through edits), shown via decorations,
// so the document itself never changes when you click a tab.
// ---------------------------------------------------------------------------

export const viewStateKey = new PluginKey('studioViewState');

export const ViewState = Extension.create({
  name: 'studioViewState',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: viewStateKey,
        state: {
          init: () => ({ tabs: new Map(), folded: new Set() }),
          apply(tr, value, _old, state) {
            const tabs = new Map();
            for (const [pos, idx] of value.tabs) {
              const m = tr.mapping.mapResult(pos, 1);
              if (!m.deleted) tabs.set(m.pos, idx);
            }
            const folded = new Set();
            for (const pos of value.folded) {
              const m = tr.mapping.mapResult(pos, 1);
              if (!m.deleted) folded.add(m.pos);
            }
            const meta = tr.getMeta(viewStateKey);
            if (meta?.tab) tabs.set(meta.tab.pos, meta.tab.index);
            if (meta?.fold) meta.fold.folded ? folded.add(meta.fold.pos) : folded.delete(meta.fold.pos);
            // Typing or arrowing into a hidden tab reveals it.
            if (tr.selectionSet && !meta) {
              const $f = state.selection.$from;
              for (let d = $f.depth; d > 0; d--) {
                const n = $f.node(d);
                if (n.type.name === 'tab' && d > 1 && $f.node(d - 1).type.name === 'tabs') tabs.set($f.before(d - 1), $f.index(d - 1));
                if (n.type.name === 'detailsContent' && d > 1) folded.delete($f.before(d - 1));
              }
            }
            return { tabs, folded };
          },
        },
        props: {
          decorations(state) {
            const { tabs, folded } = viewStateKey.getState(state);
            const decos = [];
            state.doc.descendants((node, pos) => {
              if (node.type.name === 'tabs') {
                const idx = Math.min(tabs.get(pos) ?? 0, node.childCount - 1);
                decos.push(Decoration.node(pos, pos + node.nodeSize, {}, { activeTab: idx }));
                let off = pos + 1;
                node.forEach((child, _o, i) => {
                  if (i !== idx) decos.push(Decoration.node(off, off + child.nodeSize, { class: 'st-tab-hidden' }));
                  off += child.nodeSize;
                });
              } else if (node.type.name === 'details') {
                const isFolded = folded.has(pos);
                decos.push(Decoration.node(pos, pos + node.nodeSize, {}, { folded: isFolded }));
                if (isFolded && node.childCount > 1) {
                  const start = pos + 1 + node.child(0).nodeSize;
                  decos.push(Decoration.node(start, start + node.child(1).nodeSize, { class: 'st-tab-hidden' }));
                }
              }
            });
            return DecorationSet.create(state.doc, decos);
          },
        },
      }),
    ];
  },
});

const specOf = (decorations, key) => {
  for (const d of decorations || []) if (d.spec && key in d.spec) return d.spec[key];
  return undefined;
};

export function TabsView({ node, editor, getPos, decorations }) {
  const active = specOf(decorations, 'activeTab') ?? 0;
  const editable = editor.isEditable;
  const setActive = (index) => {
    const pos = getPos();
    editor.view.dispatch(editor.state.tr.setMeta(viewStateKey, { tab: { pos, index } }));
  };
  const childPos = (index) => {
    let p = getPos() + 1;
    for (let i = 0; i < index; i++) p += node.child(i).nodeSize;
    return p;
  };
  const rename = (index, title) => {
    const p = childPos(index);
    editor.view.dispatch(editor.state.tr.setNodeMarkup(p, undefined, { ...node.child(index).attrs, title }));
  };
  const add = () => {
    const end = getPos() + node.nodeSize - 1;
    const tab = editor.schema.nodes.tab.create({ title: `Tab ${node.childCount + 1}` }, editor.schema.nodes.paragraph.create());
    const tr = editor.state.tr.insert(end, tab);
    tr.setMeta(viewStateKey, { tab: { pos: getPos(), index: node.childCount } });
    editor.view.dispatch(tr);
  };
  const remove = (index) => {
    if (node.childCount === 1) {
      editor.chain().deleteRange({ from: getPos(), to: getPos() + node.nodeSize }).run();
      return;
    }
    const p = childPos(index);
    const tr = editor.state.tr.delete(p, p + node.child(index).nodeSize);
    tr.setMeta(viewStateKey, { tab: { pos: getPos(), index: Math.max(0, index - 1) } });
    editor.view.dispatch(tr);
  };
  const tabs = [];
  node.forEach((c) => tabs.push(c));
  return (
    <NodeViewWrapper className="st-block">
      <div className="st-tabs">
        <div className="st-tabs-bar" contentEditable={false} role="tablist">
          {tabs.map((t, i) => (
            <div key={i} className="st-tab-btn" role="tab" aria-selected={i === active} onMouseDown={(e) => e.target.tagName !== 'INPUT' && (e.preventDefault(), setActive(i))}>
              {editable && i === active ? (
                <input
                  value={t.attrs.title}
                  size={Math.max(3, (t.attrs.title || '').length)}
                  onChange={(e) => rename(i, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), editor.commands.focus())}
                  aria-label="Tab title"
                />
              ) : (
                <span>{t.attrs.title || 'Untitled'}</span>
              )}
              {editable && <IconButton icon={X} size="sm" label="Remove tab" onMouseDown={(e) => e.stopPropagation()} onClick={() => remove(i)} />}
            </div>
          ))}
          {editable && (
            <Tooltip label="Add tab">
              <button type="button" className="st-icon-btn" style={{ alignSelf: 'center', marginLeft: 4 }} onClick={add} aria-label="Add tab">
                <Plus size={15} />
              </button>
            </Tooltip>
          )}
        </div>
        <NodeViewContent className="st-tabs-panels" />
      </div>
    </NodeViewWrapper>
  );
}

export function StepperView({ node, editor, getPos }) {
  const add = () => {
    const end = getPos() + node.nodeSize - 1;
    editor
      .chain()
      .insertContentAt(end, { type: 'step', content: [{ type: 'paragraph' }] })
      .focus(end + 2)
      .run();
  };
  return (
    <NodeViewWrapper className="st-block">
      <NodeViewContent className="st-stepper" />
      {editor.isEditable && (
        <button type="button" className="st-btn" data-variant="ghost" data-size="sm" contentEditable={false} onClick={add} style={{ marginLeft: 36 }}>
          <Plus size={13} /> Add step
        </button>
      )}
    </NodeViewWrapper>
  );
}

export function ColumnsView({ node, editor, getPos }) {
  const add = () => {
    if (node.childCount >= 4) return;
    const end = getPos() + node.nodeSize - 1;
    editor.chain().insertContentAt(end, { type: 'column', content: [{ type: 'paragraph' }] }).run();
  };
  const removeLast = () => {
    if (node.childCount <= 2) return;
    const last = node.child(node.childCount - 1);
    const end = getPos() + node.nodeSize - 1;
    editor.view.dispatch(editor.state.tr.delete(end - last.nodeSize, end));
  };
  return (
    <NodeViewWrapper className="st-block">
      {editor.isEditable && (
        <div className="st-block-chrome" contentEditable={false} style={{ marginBottom: 6 }}>
          <Columns2 size={13} /> {node.childCount} columns
          <IconButton icon={Plus} size="sm" label="Add a column" onClick={add} disabled={node.childCount >= 4} />
          <IconButton icon={Trash2} size="sm" label="Remove the last column" onClick={removeLast} disabled={node.childCount <= 2} />
        </div>
      )}
      <NodeViewContent className="st-columns" style={{ '--cols': node.childCount }} />
    </NodeViewWrapper>
  );
}

export function DetailsView({ node, editor, getPos, decorations, updateAttributes }) {
  const folded = !!specOf(decorations, 'folded');
  const toggle = () => editor.view.dispatch(editor.state.tr.setMeta(viewStateKey, { fold: { pos: getPos(), folded: !folded } }));
  return (
    <NodeViewWrapper className="st-block">
      <div className="st-details" data-collapsed={folded || undefined}>
        <div className="st-row" style={{ alignItems: 'flex-start', padding: '10px 12px 4px' }}>
          <button type="button" className="st-chevron" contentEditable={false} data-open={!folded || undefined} onClick={toggle} aria-label={folded ? 'Expand' : 'Collapse'} style={{ marginTop: 3 }}>
            <ChevronRight size={15} />
          </button>
          <NodeViewContent className="st-details-inner" style={{ flex: 1, minWidth: 0 }} />
        </div>
        {editor.isEditable && (
          <div className="st-block-chrome" contentEditable={false} style={{ padding: '0 14px 8px 40px' }}>
            <label className="st-row" style={{ gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={!!node.attrs.open} onChange={(e) => updateAttributes({ open: e.target.checked })} style={{ accentColor: 'var(--st-accent)' }} />
              Open by default on the site
            </label>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

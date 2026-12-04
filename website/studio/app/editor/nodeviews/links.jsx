/**
 * Blocks that point somewhere: page links (content-ref), buttons, cards.
 */
import React, { useEffect, useState } from 'react';
import { NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { FileText, ArrowRight, Pencil, Link2, Image as ImageIcon, Plus, Trash2, X, MousePointerClick, LayoutGrid } from 'lucide-react';
import { pickPage, pickMedia, relativeMd, resolveMd } from '../../components/pickers.jsx';
import { usePagesIndex } from '../../state/pages.js';
import { displayUrl, assetRef, assetName } from '../../lib/assets.js';
import { docAbs } from '../../config.js';
import { IconButton, Field, Segmented, Menu } from '../../components/ui.jsx';

const pageRel = (editor) => editor.storage.studioMeta?.rel || '';

function usePageMeta(fromRel, href) {
  const target = resolveMd(fromRel, href);
  const meta = usePagesIndex((s) => (target ? s.pages[docAbs(target)] : null));
  return { target, meta };
}

export function ContentRefView({ node, updateAttributes, selected, editor }) {
  const rel = pageRel(editor);
  const { target, meta } = usePageMeta(rel, node.attrs.url);
  const choose = async () => {
    const t = await pickPage({ title: 'Link to a page', current: target });
    if (t) updateAttributes({ url: relativeMd(rel, t), label: t.split('/').pop() });
  };
  useEffect(() => {
    if (!node.attrs.url && editor.isEditable) choose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const missing = node.attrs.url && target && !meta;
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-card-block" data-selected={selected || undefined} contentEditable={false} onDoubleClick={() => editor.isEditable && choose()}>
        <div className="st-card-block-row">
          <span className="st-card-block-icon">{meta?.icon ? <span style={{ fontSize: 18 }}>{meta.icon}</span> : <FileText size={18} />}</span>
          <div className="st-card-block-main">
            <div className="st-card-block-title" style={missing ? { color: 'var(--st-danger)' } : undefined}>
              {meta?.title || (node.attrs.url ? (missing ? `Missing page: ${node.attrs.url}` : node.attrs.url) : 'Choose a page')}
            </div>
            <div className="st-card-block-sub">{meta?.description || (meta ? meta.rel : 'Links to another page of the toolbox')}</div>
          </div>
          {editor.isEditable && <IconButton icon={Pencil} label="Change page" onClick={choose} />}
          <ArrowRight size={16} color="var(--st-faint)" />
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export function ButtonView({ node, updateAttributes, selected, editor }) {
  const { href, label, kind } = node.attrs;
  const [editing, setEditing] = useState(!href);
  const rel = pageRel(editor);
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div contentEditable={false} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="st-row">
          <span className="st-button-preview" data-kind={kind} style={selected ? { boxShadow: '0 0 0 3px var(--st-focus)' } : undefined}>
            <MousePointerClick size={15} /> {label || 'Button'}
          </span>
          {editor.isEditable && <IconButton icon={Pencil} label="Edit button" active={editing} onClick={() => setEditing((e) => !e)} />}
        </div>
        {editing && editor.isEditable && (
          <div className="st-card-block" style={{ maxWidth: 520 }}>
            <div className="st-card-block-form" style={{ borderTop: 0 }}>
              <Field label="Label">
                <input className="st-input" autoFocus value={label || ''} onChange={(e) => updateAttributes({ label: e.target.value, html: null })} />
              </Field>
              <Field label="Link">
                <div className="st-row">
                  <input className="st-input" value={href || ''} placeholder="https:// or choose a page" onChange={(e) => updateAttributes({ href: e.target.value.trim(), html: null })} />
                  <IconButton
                    icon={FileText}
                    label="Choose a page"
                    onClick={async () => {
                      const t = await pickPage();
                      if (t) updateAttributes({ href: relativeMd(rel, t), html: null });
                    }}
                  />
                </div>
              </Field>
              <Segmented
                label="Style"
                value={kind || 'primary'}
                onChange={(v) => updateAttributes({ kind: v, html: null })}
                options={[
                  { value: 'primary', label: 'Primary' },
                  { value: 'secondary', label: 'Secondary' },
                ]}
              />
            </div>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export function CardsView({ node, editor, getPos }) {
  const add = () => {
    const end = getPos() + node.nodeSize - 1;
    editor
      .chain()
      .insertContentAt(end, {
        type: 'card',
        content: [{ type: 'cardCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'New card', marks: [{ type: 'bold' }] }] }, { type: 'paragraph' }] }],
      })
      .run();
  };
  return (
    <NodeViewWrapper className="st-block">
      {editor.isEditable && (
        <div className="st-block-chrome" contentEditable={false} style={{ marginBottom: 6 }}>
          <LayoutGrid size={13} /> Cards · {node.childCount}
          <span className="st-muted">— coloured text shows on the site inside cards only</span>
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <NodeViewContent className="st-cards" />
        {editor.isEditable && (
          <div contentEditable={false} style={{ marginTop: 10 }}>
            <button type="button" className="st-btn" data-variant="ghost" data-size="sm" onClick={add}>
              <Plus size={13} /> Add card
            </button>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export function CardView({ node, updateAttributes, editor, getPos }) {
  const rel = pageRel(editor);
  const { target, meta } = usePageMeta(rel, node.attrs.target);
  const cover = node.attrs.cover ? displayUrl(node.attrs.cover) : null;
  const editable = editor.isEditable;
  const setTarget = async () => {
    const t = await pickPage({ title: 'Card links to…', current: target });
    if (t) updateAttributes({ target: relativeMd(rel, t), targetLabel: t.split('/').pop() });
  };
  const setCover = async () => {
    const n = await pickMedia({ accept: 'image', title: 'Card cover image' });
    if (n) updateAttributes({ cover: assetRef(rel, n), coverLabel: n });
  };
  const remove = () => {
    const parent = editor.state.doc.resolve(getPos()).parent;
    if (parent.childCount <= 1) return;
    editor.view.dispatch(editor.state.tr.delete(getPos(), getPos() + node.nodeSize));
  };
  return (
    <NodeViewWrapper className="st-card">
      {(cover || editable) && (
        <div className="st-card-cover" style={cover ? { backgroundImage: `url("${cover}")` } : { height: cover ? 110 : 36 }} contentEditable={false}>
          {editable && (
            <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 4 }}>
              <button type="button" className="st-btn" data-size="sm" onClick={setCover}>
                <ImageIcon size={12} /> {cover ? 'Change cover' : 'Add cover'}
              </button>
              {cover && <IconButton icon={X} size="sm" label="Remove cover" onClick={() => updateAttributes({ cover: null, coverLabel: null })} />}
            </div>
          )}
        </div>
      )}
      <NodeViewContent className="st-card-body" />
      {editable && (
        <div className="st-card-foot" contentEditable={false}>
          <Link2 size={12} />
          <span title={node.attrs.target || ''}>{meta?.title || (node.attrs.target ? node.attrs.target : 'No link')}</span>
          <Menu
            placement="bottom-end"
            label="Card options"
            trigger={(p) => <IconButton {...p} icon={Pencil} size="sm" label="Card options" />}
            items={[
              { label: node.attrs.target ? 'Change link' : 'Link to a page', icon: FileText, onSelect: setTarget },
              node.attrs.target && { label: 'Remove link', icon: X, onSelect: () => updateAttributes({ target: null, targetLabel: null }) },
              'sep',
              { label: 'Delete card', icon: Trash2, tone: 'danger', onSelect: remove },
            ]}
          />
        </div>
      )}
    </NodeViewWrapper>
  );
}

export { assetName };

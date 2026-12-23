/**
 * Blocks that point somewhere: page links (content-ref), buttons, cards.
 */
import React, { useEffect, useState } from 'react';
import { NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { FileText, ArrowRight, Pencil, Link2, Image as ImageIcon, Plus, Trash2, X, MousePointerClick, LayoutGrid, Check, TriangleAlert, Info, Ban } from 'lucide-react';
import { CARD_COLORS, CARD_MEANINGS } from '../../../../shared/cardTones.js';
import { pickPage, pickMedia, relativeMd, resolveMd } from '../../components/pickers.jsx';
import { usePagesIndex } from '../../state/pages.js';
import { useSummary, findByPath } from '../../state/tree.js';
import { displayUrl, assetRef, assetName } from '../../lib/assets.js';
import { docAbs } from '../../config.js';
import { IconButton, Field, Segmented, Menu, Popover } from '../../components/ui.jsx';
import { webAddress } from '../../../core/webAddress.js';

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

/** The cards visitors get, one for each page under this one: there is nothing to fill in. */
export function PageListView({ selected, editor }) {
  const rel = pageRel(editor);
  const tree = useSummary();
  const pages = usePagesIndex((s) => s.pages);
  const under = (tree && findByPath(tree, rel)?.node.children) || [];
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-card-block st-pagelist" data-selected={selected || undefined} contentEditable={false}>
        {under.length > 0 && (
          <div className="st-cards">
            {under.map((n) => (
              <div key={n.path} className="st-card">
                {pages[docAbs(n.path)]?.cover && <div className="st-card-cover" style={{ backgroundImage: `url("${displayUrl(pages[docAbs(n.path)].cover)}")` }} />}
                <div className="st-card-body">
                  <strong>{n.title}</strong>
                  {pages[docAbs(n.path)]?.description && <p>{pages[docAbs(n.path)].description}</p>}
                  {pages[docAbs(n.path)]?.news && <p>{pages[docAbs(n.path)].news.text}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="st-pagelist-note">
          {under.length
            ? 'A card for each page under this one. Add, move or rename a page and the cards follow; the picture is that page’s cover, the line under the title its description. Each of those pages has a line for its news, and that shows here too.'
            : tree && 'There are no pages under this one yet. Add one in the page tree and it gets a card here.'}
        </p>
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
                  <input className="st-input" value={href || ''} placeholder="https:// or choose a page" onChange={(e) => updateAttributes({ href: e.target.value.trim(), html: null })} onBlur={() => webAddress(href) !== (href || '') && updateAttributes({ href: webAddress(href), html: null })} />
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
          <span className="st-muted">— give a card a colour with the dot in its corner</span>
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
  const MarkIcon = MARK_ICONS[node.attrs.mark];
  return (
    <NodeViewWrapper className="st-card" data-color={node.attrs.color || undefined} data-mark={node.attrs.mark || undefined}>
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
      {MarkIcon && (
        <span className="st-card-mark" contentEditable={false} aria-hidden="true">
          <MarkIcon size={13} strokeWidth={3} />
        </span>
      )}
      <NodeViewContent className="st-card-body" />
      {editable && (
        <div className="st-card-foot" contentEditable={false}>
          <Link2 size={12} />
          <span title={node.attrs.target || ''}>{meta?.title || (node.attrs.target ? node.attrs.target : 'No link')}</span>
          <CardTone color={node.attrs.color} mark={node.attrs.mark} onChange={updateAttributes} />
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

const MARK_ICONS = { check: Check, cross: X, warning: TriangleAlert, info: Info };
const COLOR_NAMES = { green: 'Green', red: 'Red', orange: 'Orange', yellow: 'Yellow', blue: 'Blue', purple: 'Purple' };

/**
 * A card's colour — what GitBook's cards can't have. Two ways in: by what
 * the card means (Do, Don't…: a colour with a mark, so the meaning doesn't
 * rest on colour alone) or by colour only.
 */
function CardTone({ color, mark, onChange }) {
  const [anchor, setAnchor] = useState(null);
  const [open, setOpen] = useState(false);
  const set = (attrs) => {
    onChange(attrs);
    setOpen(false);
  };
  const meaning = CARD_MEANINGS.find((m) => m.color === color && m.mark === mark);
  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        className="st-tone-dot"
        data-color={color || undefined}
        aria-label={`Card colour: ${meaning ? meaning.label : color ? COLOR_NAMES[color] : 'none'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Card colour"
        onClick={() => setOpen((v) => !v)}
      />
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} placement="top-end" label="Card colour">
        <div className="st-tone-pop">
          <div className="st-tone-label">What it says</div>
          <div className="st-tone-meanings">
            {CARD_MEANINGS.map((m) => {
              const Icon = MARK_ICONS[m.mark];
              return (
                <button key={m.id} type="button" className="st-tone-meaning" data-color={m.color} aria-pressed={meaning === m} onClick={() => set({ color: m.color, mark: m.mark })}>
                  <span className="st-card-mark">
                    <Icon size={12} strokeWidth={3} />
                  </span>
                  {m.label}
                </button>
              );
            })}
          </div>
          <div className="st-tone-label">Just a colour</div>
          <div className="st-tone-swatches">
            {CARD_COLORS.map((c) => (
              <button key={c} type="button" className="st-tone-dot" data-color={c} aria-label={COLOR_NAMES[c]} title={COLOR_NAMES[c]} aria-pressed={color === c && !mark} onClick={() => set({ color: c, mark: null })} />
            ))}
            <button type="button" className="st-tone-none" aria-pressed={!color} onClick={() => set({ color: null, mark: null })}>
              <Ban size={13} /> None
            </button>
          </div>
          <p className="st-tone-why">A ✓ or ✗ travels with the colour, so the meaning also reaches readers who can’t tell red from green, and survives a black-and-white print.</p>
        </div>
      </Popover>
    </>
  );
}

export { assetName };

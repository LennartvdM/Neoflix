/**
 * Self-contained blocks: embed, file, image (figure), inline image, world
 * map. Each shows what the reader will see, with its settings one click
 * away.
 */
import React, { useEffect, useRef, useState } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { Link2, Paperclip, ImageOff, Replace, AlignCenter, Maximize2, Globe2, MapPin, Youtube, Video, Download, Pencil, ExternalLink } from 'lucide-react';
import { pickMedia } from '../../components/pickers.jsx';
import { displayUrl, assetName, assetRef } from '../../lib/assets.js';
import { IconButton, Menu, Field } from '../../components/ui.jsx';
import { useWs } from '../../state/workspace.js';

const pageRel = (editor) => editor.storage.studioMeta?.rel || '';

function safeHost(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** The website a picture stands on when it isn't this one: the site shows only its own. */
const elsewhere = (src) => (/^(https?:)?\/\//i.test(src || '') ? safeHost(String(src).replace(/^\/\//, 'https://')) || 'another website' : null);

function embedKind(url) {
  const h = safeHost(url);
  if (/youtube\.com|youtu\.be/.test(h)) return { label: 'YouTube video', icon: Youtube };
  if (/vimeo\.com/.test(h)) return { label: 'Vimeo video', icon: Video };
  return { label: h || 'Link', icon: Globe2 };
}

/** Re-render when drafts change (so new uploads appear without reload). */
function useAssetTick() {
  return useWs((s) => s.drafts);
}

export function EmbedView({ node, updateAttributes, selected, editor }) {
  const { url, caption } = node.attrs;
  const [editing, setEditing] = useState(!url);
  const kind = embedKind(url);
  const Icon = kind.icon;
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-card-block" data-selected={selected || undefined} contentEditable={false}>
        <div className="st-card-block-row">
          <span className="st-card-block-icon">
            <Icon size={18} />
          </span>
          <div className="st-card-block-main">
            <div className="st-card-block-title">{caption || (url ? kind.label : 'Embed a link')}</div>
            <div className="st-card-block-sub">{url || 'Paste a URL — articles, videos, anything with a link'}</div>
          </div>
          {url && <IconButton icon={ExternalLink} label="Open link" onClick={() => window.open(url, '_blank', 'noopener')} />}
          {editor.isEditable && <IconButton icon={Pencil} label="Edit embed" active={editing} onClick={() => setEditing((e) => !e)} />}
        </div>
        {editing && editor.isEditable && (
          <div className="st-card-block-form">
            <Field label="URL">
              <input className="st-input" autoFocus={!url} value={url} placeholder="https://" onChange={(e) => updateAttributes({ url: e.target.value.trim() })} onKeyDown={(e) => e.key === 'Enter' && url && setEditing(false)} />
            </Field>
            <Field label="Caption" hint="Shown under the card. Optional.">
              <input className="st-input" value={caption || ''} placeholder="e.g. Smith et al. (2020)" onChange={(e) => updateAttributes({ caption: e.target.value })} />
            </Field>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export function FileView({ node, updateAttributes, selected, editor }) {
  const { src, caption } = node.attrs;
  const name = assetName(src) || src;
  const [editing, setEditing] = useState(false);
  const replace = async () => {
    const n = await pickMedia({ title: 'Choose a file' });
    if (n) updateAttributes({ src: assetRef(pageRel(editor), n) });
  };
  useEffect(() => {
    if (!src && editor.isEditable) replace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-card-block" data-selected={selected || undefined} contentEditable={false}>
        <div className="st-card-block-row">
          <span className="st-card-block-icon">
            <Paperclip size={18} />
          </span>
          <div className="st-card-block-main">
            <div className="st-card-block-title">{caption || name || 'Attach a file'}</div>
            <div className="st-card-block-sub">{name ? `${name.split('.').pop().toUpperCase()} · download` : 'PDF, slides, documents'}</div>
          </div>
          {src && <IconButton icon={Download} label="Open file" onClick={() => window.open(displayUrl(src), '_blank', 'noopener')} />}
          {editor.isEditable && <IconButton icon={Replace} label="Replace file" onClick={replace} />}
          {editor.isEditable && <IconButton icon={Pencil} label="Edit caption" active={editing} onClick={() => setEditing((e) => !e)} />}
        </div>
        {editing && (
          <div className="st-card-block-form">
            <Field label="Caption" hint="Shown instead of the file name. Optional.">
              <input className="st-input" autoFocus value={caption || ''} onChange={(e) => updateAttributes({ caption: e.target.value })} />
            </Field>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}

export function FigureView({ node, updateAttributes, selected, editor }) {
  useAssetTick();
  const { src, alt, caption, width } = node.attrs;
  const [broken, setBroken] = useState(false);
  const [altOpen, setAltOpen] = useState(false);
  const url = displayUrl(src);
  useEffect(() => setBroken(false), [url]);
  const replace = async () => {
    const n = await pickMedia({ accept: 'image', title: 'Choose an image' });
    if (n) updateAttributes({ src: assetRef(pageRel(editor), n) });
  };
  const editable = editor.isEditable;
  const away = elsewhere(src);
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <figure className="st-figure" contentEditable={false}>
        <div className="st-figure-frame" style={width ? { width: `${width}px`, maxWidth: '100%' } : undefined}>
          {src && !broken && !away ? (
            <img src={url} alt={alt || ''} onError={() => setBroken(true)} draggable={false} />
          ) : (
            <div className="st-figure-missing">
              <ImageOff size={28} />
              {away ? (
                <span>
                  Visitors don’t see this picture: it stands on{' '}
                  <a href={src} target="_blank" rel="noopener noreferrer">
                    {away}
                  </a>
                  , and the site shows only its own. If you may use it, save it from there and choose it here.
                </span>
              ) : src ? (
                <span>Can’t load {assetName(src) || src}</span>
              ) : (
                <span>
                  A picture goes here{alt ? <>: “{alt}”</> : ''}. {editable && 'Copy it and paste it here, or choose a file. '}Visitors don’t see this empty place.
                </span>
              )}
              {editable && (
                <button type="button" className="st-btn" data-size="sm" onClick={replace}>
                  Choose image
                </button>
              )}
            </div>
          )}
          {editable && (
            <div className="st-figure-toolbar">
              <IconButton icon={Replace} label="Replace image" onClick={replace} />
              <Menu
                label="Size"
                trigger={(p) => <IconButton {...p} icon={Maximize2} label="Size" />}
                items={[
                  { label: 'Full width', checked: !width, onSelect: () => updateAttributes({ width: null }) },
                  { label: 'Large (600px)', checked: width === '600', onSelect: () => updateAttributes({ width: '600' }) },
                  { label: 'Medium (375px)', checked: width === '375', onSelect: () => updateAttributes({ width: '375' }) },
                  { label: 'Small (250px)', checked: width === '250', onSelect: () => updateAttributes({ width: '250' }) },
                ]}
              />
              <IconButton icon={AlignCenter} label="Alt text (for screen readers)" active={altOpen} onClick={() => setAltOpen((o) => !o)} />
            </div>
          )}
        </div>
        {altOpen && (
          <div style={{ maxWidth: 480, margin: '10px auto 0', textAlign: 'left' }}>
            <Field label="Alt text" hint="Describe the image for people who can’t see it." count={(alt || '').length} max={250}>
              <input className="st-input" autoFocus value={alt || ''} onChange={(e) => updateAttributes({ alt: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && setAltOpen(false)} />
            </Field>
          </div>
        )}
        <figcaption>
          {editable ? (
            <input value={caption || ''} placeholder="Add a caption" onChange={(e) => updateAttributes({ caption: e.target.value })} aria-label="Caption" />
          ) : (
            caption && <span className="st-muted">{caption}</span>
          )}
        </figcaption>
        {editable && !alt && src && !selected && <div className="st-small" style={{ color: 'var(--st-warning)', marginTop: 2 }}>No alt text</div>}
      </figure>
    </NodeViewWrapper>
  );
}

export function InlineImageView({ node, selected }) {
  useAssetTick();
  const url = displayUrl(node.attrs.src);
  const away = elsewhere(node.attrs.src);
  return (
    <NodeViewWrapper as="span" style={{ display: 'inline-block', outline: selected ? '2px solid var(--st-accent)' : 'none', borderRadius: 4 }}>
      {away ? (
        <span className="st-small st-muted">[Picture on {away}: visitors don’t see it]</span>
      ) : (
        <img src={url} alt={node.attrs.alt || ''} style={{ maxWidth: '100%', verticalAlign: 'middle', borderRadius: 4 }} draggable={false} />
      )}
    </NodeViewWrapper>
  );
}

const CITIES = [
  { value: null, label: 'The whole world' },
  { value: 'leiden', label: 'Leiden' },
  { value: 'philadelphia', label: 'Philadelphia' },
  { value: 'vienna', label: 'Vienna' },
  { value: 'melbourne', label: 'Melbourne' },
];

export function WorldmapView({ node, updateAttributes, selected, editor }) {
  const city = CITIES.find((c) => c.value === (node.attrs.city ? String(node.attrs.city).toLowerCase() : null)) || CITIES[0];
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-worldmap" data-selected={selected || undefined} contentEditable={false} style={selected ? { boxShadow: '0 0 0 3px var(--st-focus)' } : undefined}>
        <div className="st-worldmap-label">
          <MapPin size={16} /> Neoflix world map
          {editor.isEditable ? (
            <select className="st-select" value={city.value || ''} onChange={(e) => updateAttributes({ city: e.target.value || null })} style={{ width: 'auto', padding: '3px 8px' }}>
              {CITIES.map((c) => (
                <option key={c.label} value={c.value || ''}>
                  {c.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="st-muted">· {city.label}</span>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
}

/**
 * Code blocks and the escape hatches: raw HTML and liquid the editor has
 * no block for. Those are shown as source so nothing is ever lost or
 * silently rewritten — what you see is exactly what's in the file.
 */
import React, { useState } from 'react';
import { NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { Code2, Braces, Copy, Check, Hash, WrapText } from 'lucide-react';
import { IconButton, Popover } from '../../components/ui.jsx';

export const LANGUAGES = [
  ['', 'Plain text'], ['bash', 'Bash'], ['css', 'CSS'], ['html', 'HTML'], ['javascript', 'JavaScript'], ['json', 'JSON'],
  ['jsx', 'JSX'], ['markdown', 'Markdown'], ['python', 'Python'], ['sql', 'SQL'], ['typescript', 'TypeScript'], ['xml', 'XML'], ['yaml', 'YAML'],
];

export function CodeBlockView({ node, updateAttributes, editor }) {
  const [copied, setCopied] = useState(false);
  const { language, title, lineNumbers, wrap } = node.attrs;
  const editable = editor.isEditable;
  const copy = () => {
    navigator.clipboard.writeText(node.textContent).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };
  return (
    <NodeViewWrapper className="st-block">
      <div className="st-code" data-line-numbers={lineNumbers === 'true' || undefined}>
        <div className="st-code-head" contentEditable={false}>
          <Code2 size={13} />
          {editable ? (
            <input value={title || ''} placeholder="Title (optional, e.g. config.js)" onChange={(e) => updateAttributes({ title: e.target.value || null })} aria-label="Code block title" />
          ) : (
            <span style={{ flex: 1 }}>{title}</span>
          )}
          {editable ? (
            <select value={language || ''} onChange={(e) => updateAttributes({ language: e.target.value || null })} aria-label="Language">
              {LANGUAGES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
              {language && !LANGUAGES.some(([v]) => v === language) && <option value={language}>{language}</option>}
            </select>
          ) : (
            <span>{language}</span>
          )}
          {editable && <IconButton icon={Hash} size="sm" label="Line numbers" active={lineNumbers === 'true'} onClick={() => updateAttributes({ lineNumbers: lineNumbers === 'true' ? null : 'true' })} />}
          {editable && <IconButton icon={WrapText} size="sm" label="Wrap long lines" active={wrap === 'true'} onClick={() => updateAttributes({ wrap: wrap === 'true' ? null : 'true' })} />}
          <IconButton icon={copied ? Check : Copy} size="sm" label="Copy code" onClick={copy} />
        </div>
        <pre style={wrap === 'true' ? { whiteSpace: 'pre-wrap' } : undefined}>
          <NodeViewContent as="code" className={language ? `language-${language}` : undefined} />
        </pre>
      </div>
    </NodeViewWrapper>
  );
}

function RawBlock({ label, icon: Icon, value, onChange, editable, selected, note }) {
  return (
    <NodeViewWrapper className="st-block" data-drag-handle>
      <div className="st-raw" contentEditable={false} style={selected ? { borderColor: 'var(--st-accent)' } : undefined}>
        <div className="st-block-chrome" style={{ padding: '6px 10px 0' }}>
          <Icon size={13} /> {label}
          <span className="st-muted">— {note}</span>
        </div>
        <textarea
          value={value}
          readOnly={!editable}
          spellCheck={false}
          rows={Math.min(14, Math.max(2, value.split('\n').length))}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
        />
      </div>
    </NodeViewWrapper>
  );
}

export function HtmlBlockView({ node, updateAttributes, editor, selected }) {
  return (
    <RawBlock
      label="HTML"
      icon={Code2}
      note="kept exactly as written; the site renders what it supports"
      value={node.attrs.html || ''}
      onChange={(html) => updateAttributes({ html })}
      editable={editor.isEditable}
      selected={selected}
    />
  );
}

export function LiquidBlockView({ node, updateAttributes, editor, selected }) {
  return (
    <RawBlock
      label="GitBook tag"
      icon={Braces}
      note="a GitBook block this editor doesn’t have a form for yet; kept verbatim"
      value={node.attrs.source || ''}
      onChange={(source) => updateAttributes({ source })}
      editable={editor.isEditable}
      selected={selected}
    />
  );
}

function InlineRaw({ value, onChange, editable, kind }) {
  const [anchor, setAnchor] = useState(null);
  const [open, setOpen] = useState(false);
  return (
    <NodeViewWrapper as="span">
      <span ref={setAnchor} className="st-inline-chip" contentEditable={false} onClick={() => editable && setOpen(true)} title={`${kind}: ${value}`}>
        {kind === 'HTML' ? '</>' : '{%}'} {value.length > 28 ? `${value.slice(0, 26)}…` : value}
      </span>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)} label={`Inline ${kind}`}>
        <div style={{ width: 380, padding: 4 }}>
          <div className="st-label" style={{ marginBottom: 6 }}>
            Inline {kind} (kept verbatim)
          </div>
          <textarea className="st-textarea st-mono" data-autofocus value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} />
        </div>
      </Popover>
    </NodeViewWrapper>
  );
}

export function HtmlInlineView({ node, updateAttributes, editor }) {
  return <InlineRaw kind="HTML" value={node.attrs.html || ''} onChange={(html) => updateAttributes({ html })} editable={editor.isEditable} />;
}

export function LiquidInlineView({ node, updateAttributes, editor }) {
  return <InlineRaw kind="Liquid" value={node.attrs.source || ''} onChange={(source) => updateAttributes({ source })} editable={editor.isEditable} />;
}

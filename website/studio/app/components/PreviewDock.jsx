/**
 * PreviewDock.jsx — the place on the right where the preview lives.
 *
 * Three states, kept per browser in settings (`preview` for toolbox pages,
 * `sitePreview` for the site's own pages):
 *
 *   split  open beside the editor. A handle between the two drags it wider
 *          or narrower (`previewWidth` / `sitePreviewWidth`, a percentage of
 *          the space the two share); arrow keys move it, a double click puts
 *          it back to half.
 *   min    folded to a slim strip on the right. The site in it stays loaded,
 *          so unfolding is instant; a click anywhere on the strip unfolds it.
 *   off    gone, and the site in it unloaded. A small tab on the right edge
 *          brings it back (so does the eye in the top bar, ⌘/Ctrl ⇧ P).
 *
 * `children(controls)` draws the preview itself (SiteFrame.jsx); `controls`
 * are the fold and close buttons, for its bar.
 *
 * Under 1180px the preview sits below the editor instead (studio.css), so
 * the handle hides and the width setting rests; under 700px there is no
 * room for it at all.
 */
import React, { useRef, useState } from 'react';
import { Eye, X, PanelRightClose, ChevronLeft } from 'lucide-react';
import { useSettings, setSetting } from '../state/settings.js';
import { IconButton } from './ui.jsx';

const MIN_PREVIEW_PX = 300;
const MIN_EDITOR_PX = 360;
const DEFAULT_WIDTH = 50;

export default function PreviewDock({ setting, label = 'Preview', children }) {
  const state = useSettings((s) => s[setting]);
  const widthKey = `${setting}Width`;
  const saved = useSettings((s) => s[widthKey]);
  const [dragging, setDragging] = useState(null); // the width while the handle is held
  const dock = useRef(null);
  const width = clampPct(dragging ?? saved ?? DEFAULT_WIDTH);
  const set = (v) => setSetting(setting, v);

  if (state !== 'split' && state !== 'min') {
    return (
      <button type="button" className="st-preview-recall" onClick={() => set('split')} title={`Show the ${label.toLowerCase()}`} aria-label={`Show the ${label.toLowerCase()}`}>
        <ChevronLeft size={13} />
        <Eye size={15} />
      </button>
    );
  }

  const controls = (
    <>
      <IconButton icon={PanelRightClose} size="sm" label="Fold the preview to the side" onClick={() => set('min')} />
      <IconButton icon={X} size="sm" label="Close preview" onClick={() => set('off')} />
    </>
  );

  // Percent of the panes' width, from the pointer's distance to their right edge.
  const fromPointer = (x) => {
    const panes = dock.current?.parentElement?.getBoundingClientRect();
    if (!panes || !panes.width) return width;
    const px = Math.min(panes.width - MIN_EDITOR_PX, Math.max(MIN_PREVIEW_PX, panes.right - x));
    return clampPct((px / panes.width) * 100);
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    document.documentElement.dataset.resizing = 'x';
    let last = fromPointer(e.clientX);
    setDragging(last);
    const move = (ev) => {
      last = fromPointer(ev.clientX);
      setDragging(last);
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      delete document.documentElement.dataset.resizing;
      setSetting(widthKey, Math.round(last * 10) / 10);
      setDragging(null);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  const onKeyDown = (e) => {
    const step = { ArrowLeft: 2, ArrowRight: -2, Home: 100, End: -100 }[e.key];
    if (!step) return;
    e.preventDefault();
    const panes = dock.current?.parentElement?.getBoundingClientRect();
    const lo = panes?.width ? (MIN_PREVIEW_PX / panes.width) * 100 : 20;
    const hi = panes?.width ? 100 - (MIN_EDITOR_PX / panes.width) * 100 : 80;
    setSetting(widthKey, Math.round(Math.min(hi, Math.max(lo, width + step)) * 10) / 10);
  };

  return (
    <>
      {state === 'split' && (
        <div
          className="st-dock-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Preview width — drag, or use the arrow keys"
          aria-valuenow={Math.round(width)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          title="Drag to resize · double-click for half and half"
          data-dragging={dragging != null || undefined}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          onDoubleClick={() => setSetting(widthKey, DEFAULT_WIDTH)}
        />
      )}
      <div ref={dock} className="st-dock" data-state={state} style={{ '--st-preview-w': `${width}%` }}>
        {state === 'min' && (
          <button type="button" className="st-dock-rail" onClick={() => set('split')} title={`Unfold the ${label.toLowerCase()}`} aria-label={`Unfold the ${label.toLowerCase()}`}>
            <ChevronLeft size={14} />
            <Eye size={15} />
            <span className="st-dock-rail-label">{label}</span>
          </button>
        )}
        {/* Folded, the preview stays in the page (hidden), so it unfolds without reloading the site. */}
        <div className="st-dock-body" hidden={state === 'min' || undefined}>
          {children(controls)}
        </div>
      </div>
    </>
  );
}

function clampPct(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(85, Math.max(15, n)) : DEFAULT_WIDTH;
}

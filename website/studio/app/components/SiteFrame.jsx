/**
 * SiteFrame.jsx — the real site, drawn beside the editor.
 *
 * Not a mock-up: an iframe of the site itself (same origin, the site's
 * own code), named so the site knows it is the Studio's frame
 * (pages/toolbox/previewChannel.js, SIDE_WINDOW). The site then asks the
 * Studio for her working version over the preview channel
 * (lib/tabPreview.js) and draws that instead of the published one — the
 * toolbox and the site's own words alike, as she types. Three things
 * differ from a visitor's page, on purpose: the toolbox's navigation is
 * hidden (the Studio has its own), videos are their still frames, and a
 * link clicked in it opens that page here in the Studio.
 *
 * The frame is drawn at a device's real size — a laptop's 1440 pixels, a
 * tablet, a phone — and scaled down to fit, so line breaks and layout are
 * the ones a reader gets. "Fill" draws it at the pane's own size instead,
 * for reading at full size (and never narrower than 720 pixels, scaled to
 * fit, so a narrow pane doesn't flip the site to its phone layout).
 *
 * `spot`: a place on the page (`#spot` in its address) the frame turns to,
 * for a page that listens to its own hash.
 *
 * Moving to another page doesn't reload the site: the frame is told where
 * to go, and replaces its address rather than adding one, so the Studio's
 * Back button isn't spent paging through the preview.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Laptop, Tablet, Smartphone, Maximize } from 'lucide-react';
import { SIDE_WINDOW, SIDE_TOUCH } from '../../../pages/toolbox/previewChannel.js';
import { startTabPreview } from '../lib/tabPreview.js';
import { Segmented } from './ui.jsx';

export const DEVICES = {
  fill: { label: 'Fill the pane, at full size', icon: Maximize },
  laptop: { label: 'Laptop', icon: Laptop, w: 1440, h: 900 },
  tablet: { label: 'Tablet', icon: Tablet, w: 768, h: 1024, touch: true },
  phone: { label: 'Phone', icon: Smartphone, w: 390, h: 844, touch: true },
};

const FILL_MIN = 720;
let made = 0;

export default function SiteFrame({ path, spot, title, device = 'laptop', devices = Object.keys(DEVICES), onDevice, actions, soft = false }) {
  const stage = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => startTabPreview(), []);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    // Folded away (PreviewDock), the stage measures 0: keep the last size,
    // so the site stays loaded in it and unfolds without reloading.
    const measure = () => el.clientWidth > 0 && el.clientHeight > 0 && setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = DEVICES[device] || DEVICES.laptop;
  let w;
  let h;
  let scale;
  if (d.w) {
    const pad = 16;
    w = d.w;
    h = d.h;
    scale = Math.min(1, (box.w - pad * 2) / w, (box.h - pad * 2) / h);
  } else {
    // Filling the pane, but never so narrow that the site turns to its
    // phone layout (under 600 pixels): a little smaller instead.
    w = Math.max(box.w, FILL_MIN);
    scale = box.w / w;
    h = box.h / scale;
  }

  return (
    <section className="st-preview st-sitepane" aria-label="Preview">
      <div className="st-preview-bar">
        <Eye size={13} /> <span className="st-sitepane-title">{title || 'Preview'}</span>
        <span className="st-spacer" />
        {onDevice && devices.length > 1 && (
          <Segmented
            label="Draw it as"
            value={device}
            onChange={onDevice}
            options={devices.map((k) => ({ value: k, icon: DEVICES[k].icon, title: DEVICES[k].label }))}
          />
        )}
        {actions}
      </div>
      <div ref={stage} className="st-sitepane-stage" data-device={device}>
        {box.w > 0 && box.h > 0 && scale > 0 && (
          <div className="st-sitepane-device" data-fill={!d.w || undefined} style={{ width: w * scale, height: h * scale }}>
            {/* A new frame per device: the window's name says whether it is a touch screen. */}
            <Frame key={device} path={path} spot={spot} soft={soft} touch={!!d.touch} w={w} h={h} scale={scale} />
          </div>
        )}
      </div>
    </section>
  );
}

function Frame({ path, spot, soft, touch, w, h, scale }) {
  const ref = useRef(null);
  // The address it opens on. Later moves are made inside the frame (below);
  // changing `src` would add a step to the Studio tab's history.
  const [src] = useState(spot ? `${path}#${spot}` : path);
  const [name] = useState(() => `${SIDE_WINDOW}${touch ? SIDE_TOUCH : ''}-${(made += 1)}`);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const win = ref.current?.contentWindow;
    if (!win || !ready) return;
    try {
      const here = win.location.pathname.replace(/\/+$/, '') || '/';
      if (here === path) return;
      if (soft) {
        // From one page of docs-content/ to another the router only needs to hear the address changed.
        win.history.replaceState(null, '', path);
        win.dispatchEvent(new win.PopStateEvent('popstate'));
      } else {
        win.location.replace(path);
      }
    } catch {
      /* not readable for a moment (mid-load): the next move tries again */
    }
  }, [path, soft, ready]);

  useEffect(() => {
    const win = ref.current?.contentWindow;
    if (!win || !ready || !spot) return;
    try {
      if (win.location.hash === `#${spot}`) return;
      win.history.replaceState(win.history.state, '', `#${spot}`);
      win.dispatchEvent(new win.HashChangeEvent('hashchange'));
    } catch {
      /* mid-load: it opens at its beginning */
    }
  }, [spot, ready]);

  return (
    <>
      <iframe
        ref={ref}
        name={name}
        src={src}
        title="The site, as it will look"
        onLoad={() => setReady(true)}
        style={{ width: w, height: h, transform: scale !== 1 ? `scale(${scale})` : undefined }}
      />
      {!ready && <div className="st-sitepane-wait">Opening the site…</div>}
    </>
  );
}

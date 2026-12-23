/**
 * Welcome.jsx — the first time someone opens the Studio on a device: a
 * short hello that says the three things worth knowing, and an optional
 * walk around the room (the Tour). The tour can be taken again from the
 * account menu ("Show me around").
 *
 * The tour is a coach mark: one lit rectangle that glides from stop to
 * stop, a card beside it, the rest of the Studio dimmed and out of reach
 * until it ends. ← → and Enter move, Escape leaves. Stops whose part of the
 * Studio isn't on screen are skipped.
 */
import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenLine, ShieldCheck, CloudUpload, ArrowRight, ArrowLeft, Compass, X } from 'lucide-react';
import { useWs } from '../state/workspace.js';
import { ui, useUi } from '../state/ui.js';
import { settings } from '../state/settings.js';
import { STUDIO } from '../config.js';
import { SITE_PAGES } from '../../../site.pages.js';
import { callName, wasWelcomed, markWelcomed } from '../lib/profile.js';
import { Avatar, Button, Dialog, Kbd, modKey, useFloating } from './ui.jsx';
import { useLayer } from './overlay.jsx';

const SITE = STUDIO.siteHost;
const narrow = () => window.innerWidth <= 860;

export const startTour = () => ui.set({ tour: 0 });

export default function Welcome() {
  const user = useWs((s) => s.user);
  const kind = useWs((s) => s.kind);
  const tour = useUi((s) => s.tour);
  const [open, setOpen] = useState(false);
  const id = useId();
  const who = user?.login || user?.name || null;

  // Once per person per device, on the hosted Studio. A beat after the
  // Studio has come up, so it arrives as its own moment.
  useEffect(() => {
    if (kind !== 'github' || wasWelcomed(who)) return undefined;
    const t = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(t);
  }, [kind, who]);

  const close = (then) => {
    markWelcomed(who);
    setOpen(false);
    if (then === 'tour') setTimeout(startTour, 260); // let the dialog leave first
  };
  const first = callName(user?.name);
  const autosave = settings.get().autosave;

  return (
    <>
      <Dialog open={open} onClose={() => close()} labelledBy={id}>
        <div className="st-welcome">
          <div className="st-welcome-banner" aria-hidden="true">
            <img src="/videos/stills/blurteam.webp" alt="" onError={(e) => (e.currentTarget.hidden = true)} />
          </div>
          <span className="st-welcome-face">
            <Avatar user={user} size={64} />
          </span>
          <h2 id={id}>Welcome to your Studio{first ? `, ${first}` : ''}</h2>
          <p className="st-welcome-lead">{user?.pages ? `Here you keep your own part of ${SITE} up to date.` : `Everything on ${SITE} that’s made of words is here to edit.`} Three things worth knowing:</p>
          <ul className="st-welcome-points">
            <li>
              <span className="st-welcome-icon">
                <PenLine size={18} />
              </span>
              <div>
                <strong>You write on the page itself</strong>
                <span>
                  Type <Kbd>/</Kbd> for blocks{user?.pages ? '' : ', drag pages to reorder them'}{user?.pages ? ' and' : ','} paste pictures straight in.
                </span>
              </div>
            </li>
            <li>
              <span className="st-welcome-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <strong>Nothing goes live by accident</strong>
                <span>Your edits collect in a change request. Visitors see them once {user?.pages ? 'an admin has put it live' : 'it is merged'} — and History can bring back any earlier version.</span>
              </div>
            </li>
            <li>
              <span className="st-welcome-icon">
                <CloudUpload size={18} />
              </span>
              <div>
                <strong>You can’t lose your work</strong>
                <span>Every keystroke is kept on this device{autosave ? ', and saved for you as you go' : ''}. Close the tab mid-sentence; it’s here when you’re back.</span>
              </div>
            </li>
          </ul>
          <div className="st-welcome-actions">
            <Button size="lg" icon={Compass} onClick={() => close('tour')}>
              Show me around
            </Button>
            <Button size="lg" variant="primary" onClick={() => close()} data-autofocus>
              Start writing <ArrowRight size={15} />
            </Button>
          </div>
        </div>
      </Dialog>
      {tour != null && <Tour />}
    </>
  );
}

// ---------------------------------------------------------------------------
// The tour
// ---------------------------------------------------------------------------

// ", the Neoflix and Publications pages"
const others = SITE_PAGES.filter((p) => p.live && p.live !== '/').map((p) => p.nav);
const OTHERS = others.length ? `, the ${others.join(', ').replace(/, ([^,]*)$/, ' and $1')} page${others.length > 1 ? 's' : ''}` : '';

const STOPS = [
  {
    target: 'search',
    side: 'right',
    sidebar: true,
    title: 'Find anything',
    body: (
      <>
        Pages, actions and settings in one box. Press <Kbd>{modKey}</Kbd> <Kbd>K</Kbd> from anywhere.
      </>
    ),
  },
  {
    target: 'site',
    side: 'right',
    sidebar: true,
    title: 'The site’s own pages',
    body: `The homepage${OTHERS}, and how the site looks in search results and when it’s shared.`,
  },
  {
    target: 'tree',
    side: 'right-start',
    sidebar: true,
    title: 'The toolbox, page by page',
    body: 'Click a page to open it. Drag pages to reorder them, and use + to add a page or a level. Chapters and pages are numbered for you.',
  },
  {
    target: 'version',
    side: 'bottom-end',
    sidebar: false,
    title: 'Live, or a change request',
    body: 'This says what you’re looking at. Your first save starts a change request; visitors only see it once that is merged.',
  },
  {
    target: 'account',
    side: 'top-start',
    sidebar: true,
    title: 'You',
    body: 'Light or dark, keyboard shortcuts, this tour again, and signing out.',
  },
];

// The same stop for someone who keeps certain pages (KeepsPages.jsx).
const MY_STOP = { ...STOPS.find((s) => s.target === 'tree'), title: 'Your pages', body: 'These are the ones you keep up to date. Click one to open it.' };

const find = (name) => document.querySelector(`[data-tour="${name}"]`);

/** The part of `el` that is actually on screen (inside its scrolling parent), padded; null if none. */
function litRect(el, pad = 6) {
  if (!el?.isConnected || el.offsetParent === null) return null;
  let r = el.getBoundingClientRect();
  let { left, top, right, bottom } = r;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === 'auto' || o === 'scroll' || o === 'hidden') {
      const pr = p.getBoundingClientRect();
      left = Math.max(left, pr.left);
      top = Math.max(top, pr.top);
      right = Math.min(right, pr.right);
      bottom = Math.min(bottom, pr.bottom);
    }
  }
  left = Math.max(left - pad, 4);
  top = Math.max(top - pad, 4);
  right = Math.min(right + pad, window.innerWidth - 4);
  bottom = Math.min(bottom + pad, window.innerHeight - 4);
  if (right - left < 8 || bottom - top < 8) return null;
  r = { left: Math.round(left), top: Math.round(top), width: Math.round(right - left), height: Math.round(bottom - top) };
  return r;
}

function Tour() {
  const i = useUi((s) => s.tour);
  const [rect, setRect] = useState(null);
  const [card, setCard] = useState(null);
  const [arrow, setArrow] = useState(null);
  const [placed, setPlaced] = useState(false);
  const wasSidebar = useRef(ui.get().sidebar);
  const wasScroll = useRef(document.querySelector('.st-nav')?.scrollTop ?? 0);
  const dir = useRef(1);
  const mine = useWs((s) => !!s.user?.pages);
  const stop = mine && STOPS[i]?.target === 'tree' ? MY_STOP : STOPS[i];

  const end = useCallback(() => {
    if (narrow()) ui.set({ sidebar: wasSidebar.current });
    document.querySelector('.st-nav')?.scrollTo({ top: wasScroll.current });
    ui.set({ tour: null });
  }, []);
  const step = useCallback(
    (d) => {
      dir.current = d;
      const n = i + d;
      if (n < 0) return;
      if (n >= STOPS.length) return end();
      ui.set({ tour: n });
    },
    [i, end],
  );

  // Bring the stop on screen, then keep the lit rectangle on it.
  useLayoutEffect(() => {
    if (!stop) return undefined;
    // On a phone the sidebar is a drawer: open for the stops inside it, closed for the rest.
    if (narrow()) ui.set({ sidebar: stop.sidebar ? 'open' : 'closed' });
    else if (stop.sidebar && ui.get().sidebar !== 'open') ui.set({ sidebar: 'open' });
    let raf;
    let tries = 0;
    let scrolled = false;
    let last = '';
    const tick = () => {
      const el = find(stop.target);
      if (el && !scrolled) {
        el.scrollIntoView({ block: 'nearest' });
        scrolled = true;
      }
      const r = litRect(el);
      // Not there (a narrow window may not show it): after a moment, move on.
      if (!r && ++tries > 40) return step(dir.current);
      const key = r ? `${r.left}|${r.top}|${r.width}|${r.height}` : '';
      if (key !== last) {
        last = key;
        setRect(r);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [stop, step]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') end();
      else if (e.key === 'ArrowRight' || e.key === 'Enter') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [end, step]);

  // The card is placed against the lit rectangle's final position, and
  // glides there with it (door.css) once it has been placed a first time.
  const anchor = useMemo(() => (rect ? { getBoundingClientRect: () => new DOMRect(rect.left, rect.top, rect.width, rect.height) } : null), [rect]);
  // On a phone there is no room beside anything: the card docks to the
  // edge of the screen the lit part isn't on.
  const docked = narrow();
  const dock = !docked || !rect ? null : rect.top + rect.height / 2 > window.innerHeight / 2 ? 'top' : 'bottom';
  useFloating(docked ? null : anchor, card, { placement: stop?.side || 'right', open: !!rect && !docked, gap: 16, arrow, fit: false });
  useLayer(card, true);
  useEffect(() => {
    if (!card) return setPlaced(false);
    const t = setTimeout(() => setPlaced(true), 120);
    return () => clearTimeout(t);
  }, [card]);
  useEffect(() => {
    card?.querySelector('[data-autofocus]')?.focus({ preventScroll: true });
  }, [card, i]);

  if (!stop) return null;
  const last = i === STOPS.length - 1;
  return createPortal(
    <div className="st-tour" role="dialog" aria-modal="true" aria-label={`Tour, step ${i + 1} of ${STOPS.length}: ${stop.title}`}>
      <div className="st-tour-catch" onClick={(e) => e.stopPropagation()} />
      <div className="st-tour-spot" data-on={rect ? '' : undefined} style={rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : undefined} />
      {rect && (
        <div ref={setCard} className="st-hovercard st-tour-card" data-placed={placed || undefined} data-dock={dock || undefined} style={docked ? undefined : { left: -9999, top: -9999 }}>
          {!docked && <span ref={setArrow} className="st-float-arrow" />}
          <button type="button" className="st-icon-btn st-tour-close" aria-label="End the tour" onClick={end}>
            <X size={14} />
          </button>
          <div className="st-tour-step" key={i}>
            <div className="st-tour-count">
              {i + 1} of {STOPS.length}
            </div>
            <h3>{stop.title}</h3>
            <p>{stop.body}</p>
          </div>
          <div className="st-tour-foot">
            <span className="st-tour-dots" aria-hidden="true">
              {STOPS.map((_, n) => (
                <i key={n} data-on={n === i || undefined} data-seen={n < i || undefined} />
              ))}
            </span>
            {i > 0 && (
              <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={() => step(-1)}>
                Back
              </Button>
            )}
            <Button size="sm" variant="primary" onClick={() => step(1)} data-autofocus>
              {last ? 'Done' : 'Next'}
            </Button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

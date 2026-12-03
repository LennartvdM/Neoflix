/**
 * overlay.jsx — how things float in the Studio.
 *
 * The concept is the privacy panel from Vragenlijst-Executive-Search,
 * rebuilt for an app full of menus rather than one panel:
 *
 *   Presence     things leave the way they came in: an overlay stays
 *                mounted for its exit animation instead of vanishing.
 *   Safe area    an overlay opened by the mouse lets go once the pointer
 *                wanders a margin away from it and its trigger (geometry
 *                in safeArea.js). Overlays opened from it count as part
 *                of it. Typing into one makes it stay put.
 *   Layers       the stack of open overlays, so a menu opened inside a
 *                popover doesn't make the popover think it was left.
 *   Tips         ONE tooltip element for the whole Studio. Hovering from
 *                button to button glides it along without a new delay;
 *                every plain `title=` attribute gets it too, and a label
 *                cut off with an ellipsis unfolds in place instead.
 *   HoverCard    a richer card on hover (or tap): explanations, previews.
 *   Spotlight    the panel's blur layer that rose over its card: while an
 *                explanation is open everything else is blurred, except
 *                a soft clear spot around the word you're reading about.
 *                One layer for the Studio; moving between words glides it.
 *   Flick        on touch, sheets and cards can be flicked down to close.
 *
 * Every effect has a calm version: prefers-reduced-motion, or Settings →
 * Appearance → Effects → Calm (no blur, no movement, just fades).
 */
import React, { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { computePosition, autoUpdate, flip, shift, offset, size, arrow as arrowMiddleware } from '@floating-ui/dom';
import { distanceOutside, spotlightEllipse } from './safeArea.js';
import { createStore, useStore } from '../state/store.js';

const hasDom = typeof document !== 'undefined';

export const calm = () =>
  hasDom && (document.documentElement.dataset.effects === 'calm' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export function mergeRefs(...refs) {
  return (node) => {
    for (const r of refs) {
      if (typeof r === 'function') r(node);
      else if (r) r.current = node;
    }
  };
}

// ---------------------------------------------------------------------------
// Input modality: was the last thing the person did a pointer or a key?
// ---------------------------------------------------------------------------

let modality = 'pointer';
let pointerType = 'mouse';
if (hasDom) {
  document.addEventListener(
    'pointerdown',
    (e) => {
      modality = 'pointer';
      pointerType = e.pointerType || 'mouse';
    },
    true,
  );
  document.addEventListener('keydown', (e) => !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key) && (modality = 'keyboard'), true);
}
export const lastModality = () => modality;
export const lastPointerType = () => pointerType;

// ---------------------------------------------------------------------------
// Presence
// ---------------------------------------------------------------------------

export const EXIT_MS = 160;

/** Mounted while open and for `ms` after; `state` drives data-state. */
export function usePresence(open, ms = EXIT_MS) {
  // `shown` must be true in the very render where `open` turns false, or
  // the element would drop out for a frame and come back without its
  // exit — so it follows `open` during render, and lets go on a timer.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  useEffect(() => {
    if (open || !shown) return undefined;
    const t = setTimeout(() => setShown(false), calm() ? Math.min(ms, 90) : ms);
    return () => clearTimeout(t);
  }, [open, shown, ms]);
  return { mounted: open || shown, state: open ? 'open' : 'closed' };
}

export const PresenceCtx = createContext('open');
export const usePresenceState = () => useContext(PresenceCtx);

/**
 * <Presence when={flag}>…</Presence> for things that are rendered
 * conditionally: it keeps the last children around for their exit, and
 * tells overlays inside (Dialog reads it) that they are on their way out.
 */
export function Presence({ when, ms, children }) {
  const last = useRef(null);
  if (when) last.current = children;
  const { mounted, state } = usePresence(!!when, ms);
  if (!mounted) return null;
  return <PresenceCtx.Provider value={state}>{when ? children : last.current}</PresenceCtx.Provider>;
}

// ---------------------------------------------------------------------------
// Layers and the safe area
// ---------------------------------------------------------------------------

const layers = [];

/** Register an open overlay element, so the ones under it include it in their safe area. */
export function useLayer(el, active) {
  useEffect(() => {
    if (!active || !el) return undefined;
    const entry = { el };
    layers.push(entry);
    return () => {
      const i = layers.indexOf(entry);
      if (i >= 0) layers.splice(i, 1);
    };
  }, [el, active]);
}

/** Overlays opened on top of `el` (empty when el isn't an open layer). */
export const layersAbove = (el) => {
  const i = layers.findIndex((l) => l.el === el);
  return i < 0 ? [] : layers.slice(i + 1).map((l) => l.el);
};
const above = layersAbove;

/**
 * Close (`onLeave`) when a mouse pointer has been more than `margin` px
 * outside the hull of trigger + overlay (+ overlays opened from it) for
 * `grace` ms. Never while a button is held (selecting, dragging), and
 * never once something was typed into the overlay.
 */
export function useSafeArea({ active, trigger, floating, margin = 24, grace = 120, onLeave }) {
  const cb = useRef(onLeave);
  cb.current = onLeave;
  useEffect(() => {
    if (!active || !floating) return undefined;
    let timer = null;
    let typed = false;
    const onInput = () => {
      typed = true;
      clearTimeout(timer);
      timer = null;
    };
    const check = (e) => {
      if (e.pointerType === 'touch' || e.buttons || typed) return;
      const rects = [trigger, floating, ...above(floating)].filter((n) => n?.getBoundingClientRect).map((n) => n.getBoundingClientRect());
      if (distanceOutside([e.clientX, e.clientY], rects) <= margin) {
        clearTimeout(timer);
        timer = null;
      } else if (!timer) {
        timer = setTimeout(() => {
          timer = null;
          cb.current?.();
        }, grace);
      }
    };
    floating.addEventListener('input', onInput);
    document.addEventListener('pointermove', check, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      floating.removeEventListener('input', onInput);
      document.removeEventListener('pointermove', check, true);
    };
  }, [active, trigger, floating, margin, grace]);
}

// ---------------------------------------------------------------------------
// Positioning
// ---------------------------------------------------------------------------

/**
 * Position `floating` against `anchor` (an element or a virtual
 * {getBoundingClientRect}); sets data-side for the entrance direction and
 * places an optional arrow element.
 */
export function useFloating(anchor, floating, { placement = 'bottom-start', open = true, gap = 6, matchWidth = false, arrow = null, fit = true } = {}) {
  useLayoutEffect(() => {
    if (!open || !anchor || !floating) return undefined;
    const update = () =>
      computePosition(anchor, floating, {
        placement,
        strategy: 'fixed',
        middleware: [
          offset(gap),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          fit &&
            size({
              padding: 8,
              apply({ availableHeight, rects, elements }) {
                elements.floating.style.maxHeight = `${Math.max(160, Math.min(480, availableHeight))}px`;
                if (matchWidth) elements.floating.style.minWidth = `${rects.reference.width}px`;
              },
            }),
          arrow && arrowMiddleware({ element: arrow, padding: 10 }),
        ].filter(Boolean),
      }).then(({ x, y, placement: final, middlewareData }) => {
        Object.assign(floating.style, { left: `${x}px`, top: `${y}px` });
        floating.dataset.side = final.split('-')[0];
        if (arrow && middlewareData.arrow) {
          const { x: ax, y: ay } = middlewareData.arrow;
          Object.assign(arrow.style, { left: ax != null ? `${ax}px` : '', top: ay != null ? `${ay}px` : '' });
        }
      });
    if (anchor instanceof Element) return autoUpdate(anchor, floating, update);
    update();
    const id = setInterval(update, 200);
    return () => clearInterval(id);
  }, [anchor, floating, placement, open, gap, matchWidth, arrow, fit]);
}

// ---------------------------------------------------------------------------
// Flick to dismiss (touch)
// ---------------------------------------------------------------------------

/**
 * Drag `el` down by its `handle` (default: el) and let go far or fast
 * enough to dismiss it; otherwise it springs back. Touch only. Same feel
 * as the privacy panel: rubber-band after 80px, 40px or a flick closes.
 */
export function useFlick(el, onDismiss, { handle, enabled = true } = {}) {
  const cb = useRef(onDismiss);
  cb.current = onDismiss;
  useEffect(() => {
    const grip = handle || el;
    if (!el || !grip || !enabled) return undefined;
    let s = null;
    const reset = () => {
      el.style.transition = 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease';
      el.style.transform = '';
      el.style.opacity = '';
      setTimeout(() => (el.style.transition = ''), 260);
    };
    const down = (e) => {
      if (e.pointerType !== 'touch') return;
      s = { x: e.clientX, y: e.clientY, t: e.timeStamp, dragging: false, id: e.pointerId };
    };
    const move = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const dy = e.clientY - s.y;
      const dx = e.clientX - s.x;
      if (!s.dragging) {
        if (dy > 10 && dy > Math.abs(dx)) {
          s.dragging = true;
          grip.setPointerCapture?.(e.pointerId);
          el.style.transition = 'none';
        } else if (Math.abs(dx) > 10 || dy < -10) {
          s = null;
          return;
        } else return;
      }
      const visual = dy < 80 ? dy : 80 + (dy - 80) * 0.3;
      el.style.transform = `translateY(${Math.max(0, visual)}px)`;
      el.style.opacity = String(Math.max(0.35, 1 - Math.max(0, dy) / 320));
    };
    const up = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const dy = e.clientY - s.y;
      const fast = dy / Math.max(1, e.timeStamp - s.t) > 0.5;
      const was = s.dragging;
      s = null;
      if (!was) return;
      if (dy > 40 || (fast && dy > 16)) {
        el.dataset.flung = '';
        el.style.transition = 'transform 0.2s ease-out, opacity 0.2s ease-out';
        el.style.transform = `translateY(${Math.max(dy, 0) + 160}px)`;
        el.style.opacity = '0';
        cb.current?.();
      } else reset();
    };
    const cancel = () => {
      if (s?.dragging) reset();
      s = null;
    };
    grip.addEventListener('pointerdown', down);
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', cancel);
    return () => {
      grip.removeEventListener('pointerdown', down);
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
      grip.removeEventListener('pointercancel', cancel);
    };
  }, [el, handle, enabled]);
}

// ---------------------------------------------------------------------------
// Tips: one tooltip for the whole Studio
// ---------------------------------------------------------------------------

const TIP_DELAY = 480;
const REVEAL_DELAY = 260;
const WARM_MS = 450;

const tips = createStore({ anchor: null, label: null, shortcut: null, placement: 'bottom', reveal: false, state: 'hidden', glide: false });
let tipTimer = null;
let tipHiddenAt = 0;
let tipHideTimer = null;

const tipWarm = () => tips.get().state === 'open' || Date.now() - tipHiddenAt < WARM_MS;

/** Ask for a tooltip on `anchor`; shown after a delay, or at once while tips are "warm". */
export function requestTip(anchor, { label, shortcut = null, placement = 'bottom', reveal = false, now = false }) {
  if (!anchor || label == null || label === '') return;
  clearTimeout(tipTimer);
  clearTimeout(tipHideTimer);
  const warm = tipWarm();
  // still on screen (open, or on its way out): slide over rather than pop
  const show = () => {
    const was = tips.get();
    tips.set({ anchor, label, shortcut, placement, reveal, state: 'open', glide: was.state !== 'hidden' && !reveal && !was.reveal });
  };
  if (now || warm) show();
  else tipTimer = setTimeout(show, reveal ? REVEAL_DELAY : TIP_DELAY);
}

/** Take the tooltip off `anchor` (or whatever it is on, with no argument). */
export function releaseTip(anchor) {
  clearTimeout(tipTimer);
  const st = tips.get();
  if (st.state !== 'open' || (anchor && st.anchor !== anchor)) return;
  tipHiddenAt = Date.now();
  tips.set({ state: 'closed' });
  clearTimeout(tipHideTimer);
  tipHideTimer = setTimeout(() => tips.get().state === 'closed' && tips.set({ state: 'hidden', anchor: null }), 140);
}

/**
 * <Tooltip label shortcut placement>{child}</Tooltip> — wires a child to
 * the shared tip. Shown on hover and on keyboard focus.
 */
export function Tooltip({ label, shortcut, children, placement = 'bottom' }) {
  const child = React.Children.only(children);
  const node = useRef(null);
  const opts = useRef();
  opts.current = { label, shortcut, placement };
  useEffect(() => () => releaseTip(node.current), []);
  useEffect(() => {
    // keep a showing tip in step when the label changes under the pointer
    if (tips.get().anchor === node.current && tips.get().state === 'open') tips.set({ label, shortcut });
  }, [label, shortcut]);
  return React.cloneElement(child, {
    ref: mergeRefs((n) => (node.current = n), child.ref),
    onPointerEnter: (e) => {
      child.props.onPointerEnter?.(e);
      if (e.pointerType !== 'touch') requestTip(e.currentTarget, opts.current);
    },
    onPointerLeave: (e) => {
      child.props.onPointerLeave?.(e);
      releaseTip(e.currentTarget);
    },
    onFocus: (e) => {
      child.props.onFocus?.(e);
      if (e.target.matches?.(':focus-visible')) requestTip(e.currentTarget, { ...opts.current, now: true });
    },
    onBlur: (e) => {
      child.props.onBlur?.(e);
      releaseTip(e.currentTarget);
    },
    onPointerDown: (e) => {
      child.props.onPointerDown?.(e);
      releaseTip();
    },
  });
}

/** Is this element's text cut off (ellipsis or clipped)? */
const clipped = (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2;

/**
 * Turns every `title=` attribute into the Studio's tip: the attribute is
 * parked in data-st-tip while hovered (so the browser's own tooltip never
 * shows) and put back after. A title that just repeats the element's own
 * text is there to show a cut-off label in full: that one unfolds in
 * place, and only when the text really is cut off.
 */
function useTitleTips() {
  useEffect(() => {
    let current = null;
    const park = (el) => {
      const t = el.getAttribute('title');
      if (t != null) {
        el.setAttribute('data-st-tip', t);
        el.removeAttribute('title');
      }
      return el.getAttribute('data-st-tip');
    };
    const unpark = (el) => {
      if (el.hasAttribute('title')) el.removeAttribute('data-st-tip');
      else if (el.hasAttribute('data-st-tip')) {
        el.setAttribute('title', el.getAttribute('data-st-tip'));
        el.removeAttribute('data-st-tip');
      }
    };
    const leave = () => {
      if (!current) return;
      const el = current;
      current = null;
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusout', leave);
      releaseTip(el);
      unpark(el);
    };
    const enter = (el, now) => {
      if (el === current) return;
      leave();
      const text = park(el);
      if (!text) return unpark(el);
      current = el;
      el.addEventListener('pointerleave', leave);
      el.addEventListener('focusout', leave);
      const repeats = (el.textContent || '').replace(/\s+/g, ' ').trim() === text.replace(/\s+/g, ' ').trim();
      if (repeats && !clipped(el)) return undefined; // fits: nothing to add
      requestTip(el, { label: text, reveal: repeats, now });
      return undefined;
    };
    const onOver = (e) => {
      if (e.pointerType === 'touch') return;
      const el = e.target.closest?.('[title], [data-st-tip]');
      if (el && !(el instanceof SVGElement) && !el.closest('.st-tip')) enter(el, false);
    };
    const onFocus = (e) => {
      const el = e.target.closest?.('[title], [data-st-tip]');
      if (el && e.target.matches?.(':focus-visible')) enter(el, true);
    };
    document.addEventListener('pointerover', onOver, true);
    document.addEventListener('focusin', onFocus, true);
    return () => {
      leave();
      document.removeEventListener('pointerover', onOver, true);
      document.removeEventListener('focusin', onFocus, true);
    };
  }, []);
}

function TipHost() {
  const t = useStore(tips, (s) => s);
  const [el, setEl] = useState(null);
  const [arrowEl, setArrowEl] = useState(null);
  const visible = t.state !== 'hidden' && t.anchor;
  useFloating(t.reveal ? null : t.anchor, el, { placement: t.placement, open: !!visible && !t.reveal, gap: 8, arrow: arrowEl, fit: false });
  // A cut-off label unfolds over itself, in its own font.
  useLayoutEffect(() => {
    if (!visible || !t.reveal || !el || !t.anchor) return;
    const a = t.anchor;
    const r = a.getBoundingClientRect();
    const cs = getComputedStyle(a);
    Object.assign(el.style, {
      font: cs.font,
      letterSpacing: cs.letterSpacing,
      color: cs.color,
      minWidth: `${r.width + 12}px`,
      maxWidth: `${window.innerWidth - 16}px`,
      top: `${r.top + r.height / 2}px`,
    });
    el.style.left = `${Math.max(8, Math.min(r.left - 6, window.innerWidth - 8 - el.offsetWidth))}px`;
  }, [visible, t.reveal, t.anchor, t.label, el]);
  // Anything that moves the page under the tip ends it.
  useEffect(() => {
    if (!visible) return undefined;
    const off = () => releaseTip();
    const onKey = (e) => e.key === 'Escape' && releaseTip();
    window.addEventListener('scroll', off, true);
    window.addEventListener('blur', off);
    document.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('scroll', off, true);
      window.removeEventListener('blur', off);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [visible]);
  // An anchor that leaves the page takes its tip with it.
  useEffect(() => {
    if (!visible || !t.anchor) return undefined;
    const id = setInterval(() => !t.anchor.isConnected && releaseTip(), 300);
    return () => clearInterval(id);
  }, [visible, t.anchor]);
  if (!visible) return null;
  return createPortal(
    <div
      ref={setEl}
      className={t.reveal ? 'st-tip st-reveal' : 'st-tip'}
      role="tooltip"
      data-state={t.state}
      data-glide={t.glide || undefined}
      style={{ left: -9999, top: -9999 }}
    >
      {!t.reveal && <span ref={setArrowEl} className="st-float-arrow" />}
      <span className="st-tip-label">{t.label}</span>
      {t.shortcut && <kbd className="st-kbd">{t.shortcut}</kbd>}
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------------------
// Spotlight
// ---------------------------------------------------------------------------

const spot = createStore({ el: null, on: false, owner: null });
let spotOffTimer = null;

export function spotlightOn(el, owner) {
  if (calm()) return;
  clearTimeout(spotOffTimer);
  spot.set({ el, on: true, owner });
}

export function spotlightOff(owner) {
  clearTimeout(spotOffTimer);
  spotOffTimer = setTimeout(() => spot.get().owner === owner && spot.set({ on: false, owner: null }), 70);
}

function SpotlightLayer() {
  const { el, on } = useStore(spot, (s) => ({ el: s.el, on: s.on }));
  const ref = useRef(null);
  const prev = useRef(null);
  useEffect(() => {
    const layer = ref.current;
    if (!on || !el || !layer) return undefined;
    // glide from the last word to this one; jump if it was off
    if (prev.current && prev.current !== el && layer.dataset.on != null) {
      layer.dataset.glide = '';
      setTimeout(() => delete layer.dataset.glide, 320);
    }
    prev.current = el;
    let raf;
    let last = '';
    const tick = () => {
      if (!el.isConnected) return;
      const e = spotlightEllipse(el.getBoundingClientRect());
      const key = `${e.cx}|${e.cy}|${e.ox}|${e.oy}`;
      if (key !== last) {
        last = key;
        const s = layer.style;
        s.setProperty('--st-sx', `${e.cx}px`);
        s.setProperty('--st-sy', `${e.cy}px`);
        s.setProperty('--st-sox', `${e.ox}px`);
        s.setProperty('--st-soy', `${e.oy}px`);
        s.setProperty('--st-sstop', `${(e.stop * 100).toFixed(1)}%`);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [on, el]);
  useEffect(() => {
    if (!on) prev.current = null;
  }, [on]);
  return createPortal(<div ref={ref} className="st-spotlight" data-on={on ? '' : undefined} aria-hidden="true" />, document.body);
}

// ---------------------------------------------------------------------------
// Cards: FloatingCard (controlled) and HoverCard (opens itself)
// ---------------------------------------------------------------------------

/**
 * A card floating against `anchor`, open while `open`. It closes itself
 * (`onClose`) when the mouse leaves its safe area, on Escape, on a press
 * elsewhere, and on a flick down (touch). `spotlight` blurs the rest of
 * the Studio while it is open.
 */
export function FloatingCard({ anchor, open, onClose, children, placement = 'bottom', spotlight = false, margin = 20, grace = 120, className, label, width, interactive = false, id }) {
  const [el, setEl] = useState(null);
  const [arrowEl, setArrowEl] = useState(null);
  const [grip, setGrip] = useState(null);
  const close = useRef(onClose);
  close.current = onClose;
  const me = useRef({});
  const { mounted, state } = usePresence(open, 150);
  const leave = useCallback(() => close.current?.(), []);
  useFloating(anchor, el, { placement, open: mounted, gap: 10, arrow: arrowEl, fit: false });
  useLayer(el, open);
  useSafeArea({ active: open, trigger: anchor, floating: el, margin, grace, onLeave: leave });
  useFlick(el, leave, { handle: grip, enabled: open });
  useEffect(() => {
    if (!spotlight || !open || !anchor) return undefined;
    const owner = me.current;
    spotlightOn(anchor, owner);
    return () => spotlightOff(owner);
  }, [spotlight, open, anchor]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      leave();
    };
    const onDown = (e) => {
      if (el?.contains(e.target) || anchor?.contains?.(e.target)) return;
      if (layersAbove(el).some((l) => l.contains(e.target))) return;
      leave();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [open, el, anchor, leave]);
  if (!mounted) return null;
  return createPortal(
    <div
      ref={setEl}
      id={id}
      role={interactive ? 'dialog' : 'tooltip'}
      aria-label={label}
      className={className ? `st-hovercard ${className}` : 'st-hovercard'}
      data-state={state}
      data-spotlight={spotlight || undefined}
      style={{ left: -9999, top: -9999, width }}
    >
      <span ref={setArrowEl} className="st-float-arrow" />
      <span ref={setGrip} className="st-grip-bar" aria-hidden="true">
        <span />
      </span>
      {children}
    </div>,
    document.body,
  );
}

let activeCard = null;
let cardClosedAt = 0;

/** One card at a time: opening one closes the last. Returns a release function. */
export function claimCard(close) {
  if (activeCard && activeCard.close !== close) activeCard.close();
  const me = { close };
  activeCard = me;
  return () => {
    if (activeCard === me) {
      activeCard = null;
      cardClosedAt = Date.now();
    }
  };
}

/** Is a card open, or did one just close? Then the next opens without the wait. */
export const cardsWarm = () => !!activeCard || Date.now() - cardClosedAt < 400;

/**
 * <HoverCard content={…|({close}) => …} spotlight>{trigger}</HoverCard>
 *
 * Opens when the mouse rests on the trigger (`delay`), at once on keyboard
 * focus, on tap for touch. Stays while the pointer is on the trigger, the
 * card, or within `margin` of the two and the corridor between them;
 * closes `grace` ms after it leaves, on Escape, or on a press elsewhere.
 * One card at a time; moving from one trigger to the next opens the next
 * without the delay (and the spotlight glides over).
 */
export function HoverCard({ children, content, delay = 380, onOpenChange, interactive = false, ...card }) {
  const [anchor, setAnchor] = useState(null);
  const [open, setOpenState] = useState(false);
  const timer = useRef(null);
  const openedAt = useRef(0);
  const release = useRef(null);
  const id = useId();
  const setOpen = useCallback(
    (v) => {
      setOpenState(v);
      onOpenChange?.(v);
    },
    [onOpenChange],
  );
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setOpen(false);
  }, [setOpen]);
  const show = useCallback(() => {
    clearTimeout(timer.current);
    release.current?.();
    release.current = claimCard(hide);
    openedAt.current = Date.now();
    releaseTip();
    setOpen(true);
  }, [setOpen, hide]);
  useEffect(() => {
    if (!open) {
      release.current?.();
      release.current = null;
    }
  }, [open]);
  useEffect(() => () => (clearTimeout(timer.current), release.current?.()), []);

  const child = React.Children.only(children);
  const trigger = React.cloneElement(child, {
    ref: mergeRefs(setAnchor, child.ref),
    'aria-describedby': open && !interactive ? id : child.props['aria-describedby'],
    'aria-expanded': interactive ? open : child.props['aria-expanded'],
    'data-card-open': open || undefined,
    onPointerEnter: (e) => {
      child.props.onPointerEnter?.(e);
      if (e.pointerType === 'touch' || open) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(show, cardsWarm() ? 40 : delay);
    },
    onPointerLeave: (e) => {
      child.props.onPointerLeave?.(e);
      if (!open) clearTimeout(timer.current);
    },
    onClick: (e) => {
      child.props.onClick?.(e);
      if (e.defaultPrevented) return;
      // a click right after hover opened it shouldn't close it again
      if (open && Date.now() - openedAt.current < 400 && lastPointerType() !== 'touch') return;
      if (open) hide();
      else show();
    },
    onFocus: (e) => {
      child.props.onFocus?.(e);
      if (e.target.matches?.(':focus-visible')) show();
    },
    onBlur: (e) => {
      child.props.onBlur?.(e);
      // Tabbing away closes it; a click (in the card or out) is handled
      // by the safe area and the outside press.
      if (lastModality() === 'keyboard' && !document.getElementById(id)?.contains(e.relatedTarget)) hide();
    },
  });

  return (
    <>
      {trigger}
      <FloatingCard {...card} anchor={anchor} open={open} onClose={hide} id={id} interactive={interactive}>
        {typeof content === 'function' ? content({ close: hide }) : content}
      </FloatingCard>
    </>
  );
}

// ---------------------------------------------------------------------------
// Mounted once, in App
// ---------------------------------------------------------------------------

export function OverlayRoot() {
  useTitleTips();
  return (
    <>
      <SpotlightLayer />
      <TipHost />
    </>
  );
}

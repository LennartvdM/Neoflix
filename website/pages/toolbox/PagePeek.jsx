import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * PagePeek — rest the mouse on a page in a navigation and see that page:
 * a small live copy of it, floating beside the pointer. Click the copy and
 * it grows into the page.
 *
 * Used twice: beside the toolbox's navigation (ToolboxPage.jsx) and beside
 * the Studio's page tree (studio/app/components/TreePeek.jsx). It knows
 * nothing about either. Its owner gives it:
 *
 *   zone      the element that holds the navigation. Rows in it carry
 *             `data-peek="<key>"`; anything marked `data-peek-quiet` (the
 *             row you are already on, a fold button) puts the peek away.
 *             An element marked `data-peek-edge`, inside it or around
 *             it, is the navigation's pane, if the zone isn't: the peek
 *             settles just past its right edge and stays below its top.
 *   resolve   key → what to draw (anything; null for "nothing to show").
 *   render    (page, paper) → the page at full size. PagePeek shrinks it.
 *   measure   () → { width, article, pad, landing }: how wide the paper is
 *             at full size, the article inside it, its padding, and the
 *             rectangle (viewport coordinates, plus `radius`) a clicked
 *             peek grows into. No landing: a click just opens the page.
 *   onOpen    key → open that page.
 *   onPeek    key → told which page is showing, and null when none is.
 *
 * How it moves (the feel was worked out in the Gitzbook prototype, and the
 * springs, the timings and the look are that prototype's):
 *   - it appears after the pointer has rested on a row for a moment
 *     (`rest`), and then moves from row to row without waiting again,
 *     cross-fading;
 *   - up and down it sits level with its row, on a spring;
 *   - sideways it rides 40px to the right of the pointer, on a spring —
 *     but never further left than the navigation's edge (the prototype's
 *     navigation was a narrow column of short names; these are wide trees
 *     of long titles, and a peek lying over the rows would hide the very
 *     list you are reading). And the further the pointer goes past that
 *     edge, the less the peek follows, so it gives way a little and then
 *     lets itself be caught;
 *   - it stays while the pointer is on a row, on the peek itself, or in
 *     the strip between the two, and goes the moment it is anywhere else.
 *
 * Mouse only. A touch has no hover and a keyboard user has the link.
 *
 * WHERE IT IS DRAWN (CLAUDE.md rule 11): in a layer of its own that its
 * owner places inside the page — in the toolbox, a sibling of the page's
 * scroller inside the route slide, so it leaves with the page and is
 * clipped with it. Everything is positioned from offsets within that
 * layer, never from viewport coordinates. `fixed` (the Studio, which has
 * no route slide) pins the layer to the window instead.
 */

const W = 360; // the peek's size on screen
const H = 244;
const MARGIN = 10; // …and how close it may come to the layer's edge
const LEAD = 40; // how far to the right of the pointer it rides
const REACH = 60; // how far past the navigation's edge it will follow
const TUCK = 12; // how far over that edge it may lie
const REST_MS = 160; // how long the pointer rests on a row before it appears (the default)
const LINGER_MS = 220; // how long it survives the pointer being on something that isn't a page
const SWAP_MS = 80; // the cross-fade from one page to the next
const GROW_MS = 500;

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const lerp = (a, b, t) => a + (b - a) * t;
const within = (r, x, y, l, t, rr, b) => x >= r.left - l && x <= r.right + rr && y >= r.top - t && y <= r.bottom + b;
const matches = (q) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;
const calm = () => matches('(prefers-reduced-motion: reduce)');

export default function PagePeek({ zone, resolve, render, measure, onOpen, onPeek, rest = REST_MS, fixed = false }) {
  const layerRef = useRef(null);
  const peekRef = useRef(null);
  const [key, setKey] = useState(null); // the page the pointer is on
  const [shown, setShown] = useState(null); // the page in the peek (trails `key` by a cross-fade)
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false); // a frame behind `visible`, so it can arrive
  const [fading, setFading] = useState(false);
  const [paper, setPaper] = useState(null);
  const [grow, setGrow] = useState(null);

  const row = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const timers = useRef({ rest: 0, gap: 0 });
  const now = useRef({});
  now.current = { visible, measure, onOpen, onPeek, rest };

  const hide = useCallback(() => {
    clearTimeout(timers.current.rest);
    clearTimeout(timers.current.gap);
    timers.current.gap = 0;
    setVisible(false);
  }, []);

  // --- the navigation: which row is the pointer on -------------------------
  useEffect(() => {
    if (!zone || !matches('(hover: hover) and (pointer: fine)')) return undefined;
    const t = timers.current;
    const over = (e) => {
      if (e.pointerType !== 'mouse') return;
      mouse.current = { x: e.clientX, y: e.clientY };
      if (e.buttons) return hide();
      const el = e.target.closest?.('[data-peek-quiet]') ? null : e.target.closest?.('[data-peek]');
      if (!el || !zone.contains(el)) {
        // Between rows, or on something that shows nothing (a fold button,
        // the page you are on): it lasts a moment, then goes. Long enough
        // to cross a row's buttons on the way to the peek.
        clearTimeout(t.rest);
        if (now.current.visible && !t.gap) t.gap = setTimeout(hide, LINGER_MS);
        return;
      }
      clearTimeout(t.gap);
      t.gap = 0;
      row.current = el;
      setKey(el.dataset.peek);
      if (now.current.visible) return;
      clearTimeout(t.rest);
      t.rest = setTimeout(() => {
        setPaper(now.current.measure?.() || null);
        setVisible(true);
      }, now.current.rest);
    };
    const move = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };
    const leave = () => clearTimeout(t.rest); // once it is showing, `follow` below decides
    const onKey = (e) => e.key === 'Escape' && hide();
    zone.addEventListener('pointerover', over);
    zone.addEventListener('pointermove', move, { passive: true });
    zone.addEventListener('pointerleave', leave);
    // A press is a decision (open the page, fold a chapter, start a drag);
    // a scroll moves the rows out from under the pointer.
    zone.addEventListener('pointerdown', hide, true);
    zone.addEventListener('dragstart', hide, true);
    zone.addEventListener('scroll', hide, true);
    zone.addEventListener('wheel', hide, { capture: true, passive: true });
    window.addEventListener('blur', hide);
    window.addEventListener('keydown', onKey);
    return () => {
      hide();
      zone.removeEventListener('pointerover', over);
      zone.removeEventListener('pointermove', move);
      zone.removeEventListener('pointerleave', leave);
      zone.removeEventListener('pointerdown', hide, true);
      zone.removeEventListener('dragstart', hide, true);
      zone.removeEventListener('scroll', hide, true);
      zone.removeEventListener('wheel', hide, true);
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', onKey);
    };
  }, [zone, hide]);

  // --- while it shows: may it stay? ------------------------------------------
  useEffect(() => {
    if (!visible) return undefined;
    const t = timers.current;
    const follow = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      const peek = peekRef.current;
      const stay = () => {
        clearTimeout(t.gap);
        t.gap = 0;
      };
      if (peek?.contains(e.target)) return stay();
      if (zone?.contains(e.target)) return undefined; // `over` above decides
      const p = peek?.getBoundingClientRect();
      const r = row.current?.getBoundingClientRect();
      const { clientX: x, clientY: y } = e;
      // On the peek (give or take), or in the strip that leads from its row to it.
      if (p && within(p, x, y, 20, 10, 10, 10)) return stay();
      if (p && r && x >= r.left && x <= p.right + 10 && y >= r.top - 20 && y <= r.bottom + 20) return stay();
      return hide();
    };
    const gone = (e) => !e.relatedTarget && hide(); // the pointer left the window
    document.addEventListener('pointermove', follow, { passive: true });
    document.addEventListener('pointerout', gone);
    return () => {
      document.removeEventListener('pointermove', follow);
      document.removeEventListener('pointerout', gone);
    };
  }, [visible, zone, hide]);

  // --- where it is -----------------------------------------------------------
  useLayoutEffect(() => {
    if (!visible) return undefined;
    const still = calm();
    let x = null;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = 0;
    const tick = () => {
      const el = peekRef.current;
      const layer = layerRef.current;
      const r = row.current?.isConnected ? row.current.getBoundingClientRect() : null;
      if (el && layer && r) {
        const host = layer.getBoundingClientRect();
        const nav = (zone?.querySelector('[data-peek-edge]') || zone?.closest('[data-peek-edge]') || zone)?.getBoundingClientRect();
        const edge = nav ? nav.right : r.right;
        const cx = mouse.current.x;
        const ideal = cx + LEAD;
        const past = ideal - edge;
        const follows = past <= 0 ? ideal : edge + REACH * (past / (past + REACH));
        const tx = Math.min(Math.max(follows, edge - TUCK), host.right - W - MARGIN);
        const lo = Math.max(host.top + MARGIN, nav ? nav.top : 0);
        const hi = host.bottom - H - MARGIN;
        const level = clamp(r.top + r.height / 2 - H / 2, lo, hi);
        // Out over the page the pointer may nudge it up or down, slightly.
        const freedom = clamp((cx - edge) / 150, 0, 1);
        const ty = level + (clamp(mouse.current.y - H / 2, lo, hi) - level) * freedom * 0.04;
        if (still) {
          x = tx;
          y = ty;
        } else if (x == null) {
          x = tx - 28; // it slides out from the navigation
          y = ty;
        } else {
          const dx = tx - x;
          vx = (vx + dx * 0.12) * 0.6;
          if (Math.sign(vx) !== Math.sign(dx) && Math.abs(dx) < 2) vx = 0;
          x += vx;
          vy = (vy + (ty - y) * 0.065) * 0.68;
          y += vy;
        }
        el.style.transform = `translate3d(${(x - host.left).toFixed(2)}px, ${(y - host.top).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [visible, zone]);

  useEffect(() => {
    if (visible) {
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }
    const t = setTimeout(() => setEntered(false), 180); // drawn until it has faded
    return () => clearTimeout(t);
  }, [visible]);

  // The row it belongs to stays lit while the pointer is on the peek.
  useEffect(() => {
    if (!visible || key == null) return undefined;
    const el = row.current;
    el?.setAttribute('data-peeking', '');
    now.current.onPeek?.(key);
    return () => {
      el?.removeAttribute('data-peeking');
      now.current.onPeek?.(null);
    };
  }, [visible, key]);

  // --- what it shows ---------------------------------------------------------
  useEffect(() => {
    if (key == null) return undefined;
    if (shown == null || shown === key || !now.current.visible) {
      setShown(key);
      setFading(false);
      return undefined;
    }
    setFading(true);
    const t = setTimeout(() => {
      setShown(key);
      setFading(false);
    }, SWAP_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `shown` follows `key`, not the other way round
  }, [key]);

  // --- a click: grow into the page -------------------------------------------
  const open = () => {
    const layer = layerRef.current;
    const peek = peekRef.current;
    if (shown == null || !visible || !layer || !peek) return;
    const k = shown;
    const m = now.current.measure?.() || paper || {};
    const from = peek.getBoundingClientRect();
    const host = layer.getBoundingClientRect();
    hide();
    setEntered(false); // gone at once: the growing copy starts where it stood
    if (m.landing && !calm()) {
      setGrow({
        key: k,
        paper: m,
        from: { left: from.left - host.left, top: from.top - host.top, width: from.width, height: H },
        to: { left: m.landing.left - host.left, top: m.landing.top - host.top, width: m.landing.width, height: m.landing.height },
        radius: m.landing.radius || 0,
      });
    }
    now.current.onOpen?.(k);
  };

  const on = visible && entered;
  const drawn = (visible || entered) && shown != null;
  const page = drawn ? resolve(shown) : null;
  const sheet = paper || { width: 824, article: 720, pad: null };
  const grown = grow ? resolve(grow.key) : null;

  return (
    <div ref={layerRef} className="docs-peek-layer" data-fixed={fixed || undefined} aria-hidden="true">
      <div ref={peekRef} className="docs-peek" data-on={on || undefined} style={{ width: W }} onClick={open}>
        <div className="docs-peek-card">
          <div className="docs-peek-view" style={{ height: H }}>
            {page && (
              <div className="docs-peek-page" data-fading={fading || undefined} style={{ width: sheet.width, transform: `scale(${W / sheet.width})` }}>
                <div className="docs-peek-paper" style={sheet.pad ? { padding: sheet.pad } : undefined}>
                  {render(page, sheet)}
                </div>
              </div>
            )}
            <span className="docs-peek-fade-r" />
            <span className="docs-peek-fade-b" />
          </div>
        </div>
      </div>
      {grow && grown && (
        <Grow key={grow.key} from={grow.from} to={grow.to} radius={grow.radius} width={grow.paper.width} pad={grow.paper.pad} onDone={() => setGrow(null)}>
          {render(grown, grow.paper)}
        </Grow>
      )}
    </div>
  );
}

/**
 * The peek, growing from where it stood to where the page lies. The page
 * itself has already been opened underneath; when this has covered it, it
 * fades and the real one is there.
 */
function Grow({ from, to, radius, width, pad, children, onDone }) {
  const box = useRef(null);
  const page = useRef(null);
  const fadeR = useRef(null);
  const fadeB = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  const small = from.width / width;

  useLayoutEffect(() => {
    const el = box.current;
    // Fast out of the gate, a long soft landing — and exactly 1 at the end.
    const curve = (t) => 1 - Math.exp(-6 * t) * (1 + 6 * t * 0.15);
    const ease = (t) => curve(t) / curve(1);
    let raf = 0;
    let timer = 0;
    let start = 0;
    const frame = (time) => {
      if (!start) start = time;
      const raw = Math.min((time - start) / GROW_MS, 1);
      const t = ease(raw);
      el.style.transform = `translate3d(${lerp(from.left, to.left, t).toFixed(2)}px, ${lerp(from.top, to.top, t).toFixed(2)}px, 0)`;
      el.style.width = `${lerp(from.width, to.width, t).toFixed(2)}px`;
      el.style.height = `${lerp(from.height, to.height, t).toFixed(2)}px`;
      el.style.borderRadius = `${lerp(14, radius, t).toFixed(2)}px`;
      const shade = lerp(0.24, 0, Math.max((raw - 0.7) / 0.3, 0));
      el.style.boxShadow = `0 ${lerp(24, 0, t).toFixed(1)}px ${lerp(64, 0, t).toFixed(1)}px rgba(14, 28, 49, ${shade.toFixed(3)}), 0 0 0 1px rgba(14, 28, 49, ${(shade / 3).toFixed(3)})`;
      page.current.style.transform = `scale(${lerp(small, 1, t).toFixed(4)})`;
      page.current.style.opacity = lerp(0.68, 1, t).toFixed(3);
      const veil = 1 - Math.min(raw * 2.5, 1);
      fadeR.current.style.opacity = veil;
      fadeB.current.style.opacity = veil;
      if (raw < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        el.style.transition = 'opacity 160ms ease';
        el.style.opacity = '0';
        timer = setTimeout(() => done.current?.(), 180);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one run per click (keyed by page)
  }, []);

  return (
    <div
      ref={box}
      className="docs-peek-grow"
      style={{ transform: `translate3d(${from.left}px, ${from.top}px, 0)`, width: from.width, height: from.height }}
    >
      <div ref={page} className="docs-peek-page" style={{ width, transform: `scale(${small})` }}>
        <div className="docs-peek-paper" style={pad ? { padding: pad } : undefined}>
          {children}
        </div>
      </div>
      <span ref={fadeR} className="docs-peek-fade-r" />
      <span ref={fadeB} className="docs-peek-fade-b" />
    </div>
  );
}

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
 *   render    (page, paper) → the top of the page, set on `paper`
 *             ({ width, article, pad }). PagePeek shrinks it.
 *   measure   () → { width, article, pad, landing }: the real paper — how
 *             wide it is, the article inside it, its padding — and the
 *             rectangle (viewport coordinates, plus `radius`) a clicked
 *             peek grows into. No landing: a click just opens the page.
 *   onOpen    key → open that page.
 *   onPeek    key → told which page is showing, and null when none is.
 *   foot      (page, key) → what stands under the picture (the page's
 *             sections, how long it reads…), or null for nothing.
 *
 * WHAT IT LOOKS LIKE: a white card, and in it a window onto the top of the
 * page — not the page shrunk until its lines fit, which leaves body text
 * seven pixels high, but the page set a little narrower (THUMB) and drawn
 * at three-quarter size, in full ink: the title and the opening lines can
 * actually be read. Under the window, the owner's footer.
 *
 * How it moves:
 *   - it appears once the pointer has slowed down on a row — sweeping
 *     through the list shows nothing — and then moves from row to row
 *     without waiting again. The page in it changes the way you moved:
 *     going down the list, the next page comes up from below;
 *   - up and down it sits level with its row, on a spring;
 *   - sideways it lies just over the navigation's edge and gives way a
 *     little as the pointer comes for it — REACH at the very most — and
 *     once the pointer is on it, it holds still. It is there to be caught.
 *     (It retreated up to 60px before, which read as teasing.) It never
 *     lies further over the navigation than TUCK: these are wide trees of
 *     long titles, and a peek over the rows would hide the list you are
 *     reading;
 *   - on the way to it the pointer crosses other rows. While it is plainly
 *     heading for the peek (inside the triangle from where it was to the
 *     peek's near side) those rows don't take the peek away;
 *   - it stays while the pointer is on a row, on the peek itself, or in
 *     the strip between the two, and goes the moment it is anywhere else.
 *
 * The keyboard gets it too: move through the navigation with Tab and the
 * page you are on shows beside it. A touch has no hover and gets nothing.
 *
 * WHERE IT IS DRAWN (CLAUDE.md rule 11): in a layer of its own that its
 * owner places inside the page — in the toolbox, a sibling of the page's
 * scroller inside the route slide, so it leaves with the page and is
 * clipped with it. Everything is positioned from offsets within that
 * layer, never from viewport coordinates. `fixed` (the Studio, which has
 * no route slide) pins the layer to the window instead.
 */

const W = 420; // the card
const FRAME = 6; // …its white edge
const VIEW_H = 240; // …and the window in it
const SCALE = 0.75; // the page in the window
const THUMB_W = (W - 2 * FRAME) / SCALE;
// The page as the window shows it: narrower than the real one, so that at
// SCALE its lines fit the window and its words stay readable.
const THUMB = { width: THUMB_W, article: THUMB_W - 64, pad: '28px 32px 0' };
const MARGIN = 10; // how close the card may come to the layer's edge
const LEAD = 40; // the pointer this close to the peek is "coming for it"
const REACH = 18; // how far it gives way then, at the very most
const TUCK = 12; // how far over the navigation's edge it lies
const REST_MS = 110; // how long the pointer has gone slowly before it appears (the default)
const FAST = 0.6; // px per ms: faster than this is passing through
const LINGER_MS = 220; // how long it survives the pointer being on something that isn't a page
const AIM_MS = 160; // how long a row crossed on the way to the peek is ignored
const SWAP_MS = 220; // one page leaving the window as the next arrives
const GROW_MS = 360;
const STEP = 1000 / 60; // the springs are tuned in 60ths of a second, whatever the screen runs at

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const lerp = (a, b, t) => a + (b - a) * t;
const within = (r, x, y, l, t, rr, b) => x >= r.left - l && x <= r.right + rr && y >= r.top - t && y <= r.bottom + b;
const matches = (q) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches;
const calm = () => matches('(prefers-reduced-motion: reduce)');
// Is (x, y) inside the triangle a-b-c?
const side = (px, py, ax, ay, bx, by) => (px - bx) * (ay - by) - (ax - bx) * (py - by);
const inTriangle = (x, y, ax, ay, bx, by, cx, cy) => {
  const d1 = side(x, y, ax, ay, bx, by);
  const d2 = side(x, y, bx, by, cx, cy);
  const d3 = side(x, y, cx, cy, ax, ay);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

export default function PagePeek({ zone, resolve, render, measure, foot, onOpen, onPeek, rest = REST_MS, fixed = false }) {
  const layerRef = useRef(null);
  const peekRef = useRef(null);
  const viewRef = useRef(null);
  const [key, setKey] = useState(null); // the page the pointer (or the focus) is on
  const [shown, setShown] = useState(null); // the page in the window
  const [leaving, setLeaving] = useState(null); // { key, to }: the one on its way out
  const [from, setFrom] = useState(null); // where the one in the window came in from
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false); // a frame behind `visible`, so it can arrive
  const [grow, setGrow] = useState(null);

  const row = useRef(null);
  const rowTop = useRef(0);
  const mouse = useRef({ x: 0, y: 0, t: 0 });
  const trail = useRef({ a: null, b: null }); // where the pointer was a moment ago
  const byKey = useRef(false); // shown for the keyboard's focus, not the pointer
  const held = useRef(false); // the pointer is on the peek
  const timers = useRef({ rest: 0, gap: 0, aim: 0 });
  const now = useRef({});
  now.current = { visible, measure, onOpen, onPeek, rest };

  const hide = useCallback(() => {
    const t = timers.current;
    clearTimeout(t.rest);
    clearTimeout(t.gap);
    clearTimeout(t.aim);
    t.rest = 0;
    t.gap = 0;
    t.aim = 0;
    held.current = false;
    setVisible(false);
  }, []);

  /** Is the pointer, at (x, y), on its way to the peek? */
  const heading = useCallback((x, y) => {
    const p = peekRef.current?.getBoundingClientRect();
    const a = trail.current.a;
    if (!p || !a || x <= a.x + 1 || x >= p.left) return false;
    return inTriangle(x, y, a.x, a.y, p.left, p.top - 24, p.left, p.bottom + 24);
  }, []);

  // --- the navigation: which row is the pointer on -------------------------
  useEffect(() => {
    if (!zone || !matches('(hover: hover) and (pointer: fine)')) return undefined;
    const t = timers.current;
    const rowAt = (target) => {
      const el = target?.closest?.('[data-peek-quiet]') ? null : target?.closest?.('[data-peek]');
      return el && zone.contains(el) ? el : null;
    };
    const take = (el) => {
      row.current = el;
      setKey(el.dataset.peek);
    };
    const arm = () => {
      clearTimeout(t.rest);
      t.rest = setTimeout(() => {
        t.rest = 0;
        if (row.current?.isConnected) setVisible(true);
      }, now.current.rest);
    };
    const track = (e) => {
      const m = mouse.current;
      const dt = e.timeStamp - m.t;
      const fast = dt > 0 && dt < 120 && Math.hypot(e.clientX - m.x, e.clientY - m.y) / dt > FAST;
      mouse.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      const tr = trail.current;
      if (!tr.b || Math.hypot(e.clientX - tr.b.x, e.clientY - tr.b.y) > 12) trail.current = { a: tr.b, b: { x: e.clientX, y: e.clientY } };
      return fast;
    };
    const over = (e) => {
      if (e.pointerType !== 'mouse') return;
      track(e);
      byKey.current = false;
      held.current = false;
      if (e.buttons) return hide();
      const el = rowAt(e.target);
      if (!el) {
        // Between rows, or on something that shows nothing (a fold button,
        // the page you are on): it lasts a moment, then goes. Long enough
        // to cross a row's buttons on the way to the peek.
        clearTimeout(t.rest);
        t.rest = 0;
        if (now.current.visible && !t.gap) t.gap = setTimeout(hide, LINGER_MS);
        return;
      }
      clearTimeout(t.gap);
      t.gap = 0;
      clearTimeout(t.aim);
      t.aim = 0;
      if (!now.current.visible) {
        take(el);
        // Not restarted from row to row: reading slowly down the list
        // shows it; `move` below restarts it while the pointer is fast.
        if (!t.rest) arm();
        return;
      }
      if (el === row.current) return;
      if (heading(e.clientX, e.clientY)) {
        // A row crossed on the way to the peek. If the pointer is still on
        // one in a moment, it meant it.
        t.aim = setTimeout(() => {
          t.aim = 0;
          const el2 = rowAt(document.elementFromPoint(mouse.current.x, mouse.current.y));
          if (el2 && now.current.visible && !held.current) take(el2);
        }, AIM_MS);
        return;
      }
      take(el);
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const fast = track(e);
      byKey.current = false;
      if (fast && t.rest && !now.current.visible) arm();
    };
    const leave = () => {
      clearTimeout(t.rest); // once it is showing, `follow` below decides
      t.rest = 0;
    };
    // The keyboard: the page the focus is on.
    const focus = (e) => {
      if (!e.target.matches?.(':focus-visible')) return;
      const el = rowAt(e.target);
      if (!el) return byKey.current ? hide() : undefined;
      byKey.current = true;
      take(el);
      if (!now.current.visible) arm();
    };
    const blur = (e) => {
      if (byKey.current && !zone.contains(e.relatedTarget)) hide();
    };
    const onKey = (e) => e.key === 'Escape' && hide();
    // A press is a decision (open the page, fold a chapter, start a drag);
    // a scroll moves the rows out from under the pointer.
    const press = (e) => (e.key === 'Enter' || e.key === ' ') && hide();
    zone.addEventListener('pointerover', over);
    zone.addEventListener('pointermove', move, { passive: true });
    zone.addEventListener('pointerleave', leave);
    zone.addEventListener('focusin', focus);
    zone.addEventListener('focusout', blur);
    zone.addEventListener('pointerdown', hide, true);
    zone.addEventListener('keydown', press, true);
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
      zone.removeEventListener('focusin', focus);
      zone.removeEventListener('focusout', blur);
      zone.removeEventListener('pointerdown', hide, true);
      zone.removeEventListener('keydown', press, true);
      zone.removeEventListener('dragstart', hide, true);
      zone.removeEventListener('scroll', hide, true);
      zone.removeEventListener('wheel', hide, true);
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', onKey);
    };
  }, [zone, hide, heading]);

  // --- while it shows: may it stay? ------------------------------------------
  useEffect(() => {
    if (!visible) return undefined;
    const t = timers.current;
    const follow = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      const peek = peekRef.current;
      const stay = () => {
        clearTimeout(t.gap);
        t.gap = 0;
      };
      held.current = !!peek?.contains(e.target);
      if (held.current) {
        clearTimeout(t.aim); // caught: whatever row was crossed on the way no longer matters
        t.aim = 0;
        return stay();
      }
      if (zone?.contains(e.target)) return undefined; // `over` above decides
      byKey.current = false;
      const p = peek?.getBoundingClientRect();
      const r = row.current?.getBoundingClientRect();
      const { clientX: x, clientY: y } = e;
      // On the peek (give or take), in the strip that leads from its row
      // to it, or on the way there.
      if (p && within(p, x, y, 20, 10, 10, 10)) return stay();
      if (p && r && x >= r.left && x <= p.right + 10 && y >= r.top - 20 && y <= r.bottom + 20) return stay();
      if (heading(x, y)) return stay();
      return hide();
    };
    const gone = (e) => !e.relatedTarget && hide(); // the pointer left the window
    document.addEventListener('pointermove', follow, { passive: true });
    document.addEventListener('pointerout', gone);
    return () => {
      document.removeEventListener('pointermove', follow);
      document.removeEventListener('pointerout', gone);
    };
  }, [visible, zone, hide, heading]);

  // --- where it is -----------------------------------------------------------
  useLayoutEffect(() => {
    if (!visible) return undefined;
    const still = calm();
    let x = null;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = 0;
    let last = 0;
    let owed = 0;
    let target = null; // where it is headed…
    let hold = null; // …and where it stays while the pointer is on it
    const tick = (time) => {
      const el = peekRef.current;
      const layer = layerRef.current;
      // The row went (a fold closed) or stopped being a page to show (it was opened).
      if (row.current && (!row.current.isConnected || !row.current.hasAttribute('data-peek'))) return hide();
      const r = row.current?.getBoundingClientRect();
      if (el && layer && r) {
        const host = layer.getBoundingClientRect();
        const nav = (zone?.querySelector('[data-peek-edge]') || zone?.closest('[data-peek-edge]') || zone)?.getBoundingClientRect();
        const edge = nav ? nav.right : r.right;
        const h = el.offsetHeight || VIEW_H;
        const cx = byKey.current ? -1e6 : mouse.current.x;
        const past = cx + LEAD - (edge - TUCK);
        let tx = Math.min(edge - TUCK + (past > 0 ? REACH * (past / (past + REACH)) : 0), host.right - W - MARGIN);
        const lo = Math.max(host.top + MARGIN, nav ? nav.top : 0);
        const hi = host.bottom - h - MARGIN;
        const level = clamp(r.top + r.height / 2 - h / 2, lo, hi);
        // Out over the page the pointer may nudge it up or down, slightly.
        const freedom = clamp((cx - edge) / 150, 0, 1);
        let ty = level + (clamp(mouse.current.y - h / 2, lo, hi) - level) * freedom * 0.04;
        if (held.current && target) {
          hold = hold || target;
          tx = hold.x;
          ty = hold.y;
        } else {
          hold = null;
          target = { x: tx, y: ty };
        }
        if (still) {
          x = tx;
          y = ty;
        } else if (x == null) {
          x = tx - 16; // it slides out from the navigation
          y = ty;
        } else {
          owed = Math.min(owed + (last ? time - last : STEP), STEP * 4);
          for (; owed >= STEP; owed -= STEP) {
            const dx = tx - x;
            vx = (vx + dx * 0.12) * 0.6;
            if (Math.sign(vx) !== Math.sign(dx) && Math.abs(dx) < 2) vx = 0;
            x += vx;
            vy = (vy + (ty - y) * 0.065) * 0.68;
            y += vy;
          }
        }
        last = time;
        el.style.transform = `translate3d(${(x - host.left).toFixed(2)}px, ${(y - host.top).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
      return undefined;
    };
    tick(performance.now());
    return () => cancelAnimationFrame(raf);
  }, [visible, zone, hide]);

  useEffect(() => {
    if (visible) {
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }
    const t = setTimeout(() => setEntered(false), 140); // drawn until it has faded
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
  // Another row: the page in the window leaves the way the pointer came
  // from and the next one follows it in — both are there for a moment, so
  // the window is never empty.
  useEffect(() => {
    if (key == null) return undefined;
    const top = row.current?.getBoundingClientRect().top ?? 0;
    const down = top >= rowTop.current;
    rowTop.current = top;
    if (shown == null || shown === key || !now.current.visible || calm()) {
      setShown(key);
      setLeaving(null);
      setFrom(null);
      return undefined;
    }
    setLeaving({ key: shown, to: down ? 'above' : 'below' });
    setFrom(down ? 'below' : 'above');
    setShown(key);
    const t = setTimeout(() => setLeaving(null), SWAP_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `shown` follows `key`, not the other way round
  }, [key]);

  // --- a click: grow into the page -------------------------------------------
  const open = () => {
    const layer = layerRef.current;
    const view = viewRef.current;
    if (shown == null || !visible || !layer || !view) return;
    const k = shown;
    const m = now.current.measure?.() || null;
    const at = view.getBoundingClientRect();
    const host = layer.getBoundingClientRect();
    hide();
    setEntered(false); // gone at once: the growing copy starts where the window was
    if (m?.landing && !calm()) {
      setGrow({
        key: k,
        paper: m,
        from: { left: at.left - host.left, top: at.top - host.top, width: at.width, height: at.height },
        to: { left: m.landing.left - host.left, top: m.landing.top - host.top, width: m.landing.width, height: m.landing.height },
        radius: m.landing.radius || 0,
      });
    }
    now.current.onOpen?.(k);
  };

  const on = visible && entered;
  const drawn = (visible || entered) && shown != null;
  const page = drawn ? resolve(shown) : null;
  const gone = drawn && leaving ? resolve(leaving.key) : null;
  const under = page ? foot?.(page, shown) : null;
  const grown = grow ? resolve(grow.key) : null;
  const sheet = (p) => (
    <div className="docs-peek-page" style={{ width: THUMB.width, transform: `scale(${SCALE})` }}>
      <div className="docs-peek-paper" style={{ padding: THUMB.pad }}>
        {render(p, THUMB)}
      </div>
    </div>
  );

  return (
    <div ref={layerRef} className="docs-peek-layer" data-fixed={fixed || undefined} aria-hidden="true">
      <div ref={peekRef} className="docs-peek" data-on={on || undefined} style={{ width: W }} onClick={open}>
        <div className="docs-peek-card" style={{ padding: FRAME }}>
          <div ref={viewRef} className="docs-peek-view" style={{ height: VIEW_H }}>
            {gone && (
              <div key={leaving.key} className="docs-peek-slide" data-to={leaving.to}>
                {sheet(gone)}
              </div>
            )}
            {page && (
              <div key={shown} className="docs-peek-slide" data-from={from || undefined}>
                {sheet(page)}
              </div>
            )}
            <span className="docs-peek-fade-b" />
          </div>
          {under && (
            <div key={shown} className="docs-peek-foot">
              {under}
            </div>
          )}
        </div>
      </div>
      {grow && grown && (
        <Grow key={grow.key} from={grow.from} to={grow.to} radius={grow.radius} width={grow.paper.width} pad={grow.paper.pad} small={sheet(grown)} onDone={() => setGrow(null)}>
          {render(grown, grow.paper)}
        </Grow>
      )}
    </div>
  );
}

/**
 * The window of a clicked peek, growing from where it stood to where the
 * page lies. The page itself has already been opened underneath; when
 * this has covered it, it fades and the real one is there.
 *
 * Two copies ride in it. `small` is what the window was showing (the page
 * set narrow); the other is the page set as it really lies. Both grow at
 * the same rate from the size the words had in the window, and the first
 * gives way to the second in the opening third — so the words never
 * shrink on the way, and they land on the page's own.
 */
function Grow({ from, to, radius, width, pad, small, children, onDone }) {
  const box = useRef(null);
  const full = useRef(null);
  const thumb = useRef(null);
  const fadeB = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;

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
      el.style.borderRadius = `${lerp(11, radius, t).toFixed(2)}px`;
      const shade = lerp(0.24, 0, Math.max((raw - 0.7) / 0.3, 0));
      el.style.boxShadow = `0 ${lerp(18, 0, t).toFixed(1)}px ${lerp(44, 0, t).toFixed(1)}px rgba(14, 28, 49, ${shade.toFixed(3)}), 0 0 0 1px rgba(14, 28, 49, ${(shade / 3).toFixed(3)})`;
      const scale = `scale(${lerp(SCALE, 1, t).toFixed(4)})`;
      const swap = Math.min(raw * 3, 1);
      full.current.style.transform = scale;
      full.current.style.opacity = swap.toFixed(3);
      thumb.current.firstElementChild.style.transform = scale;
      thumb.current.style.opacity = (1 - swap).toFixed(3);
      fadeB.current.style.opacity = (1 - swap).toFixed(3);
      if (raw < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        el.style.transition = 'opacity 140ms ease';
        el.style.opacity = '0';
        timer = setTimeout(() => done.current?.(), 160);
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
    <div ref={box} className="docs-peek-grow" style={{ transform: `translate3d(${from.left}px, ${from.top}px, 0)`, width: from.width, height: from.height }}>
      <div ref={full} className="docs-peek-page" style={{ width, transform: `scale(${SCALE})`, opacity: 0 }}>
        <div className="docs-peek-paper" style={pad ? { padding: pad } : undefined}>
          {children}
        </div>
      </div>
      <div ref={thumb} className="docs-peek-slide">
        {small}
      </div>
      <span ref={fadeB} className="docs-peek-fade-b" />
    </div>
  );
}

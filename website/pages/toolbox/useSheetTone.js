import { useEffect } from 'react';

/**
 * useSheetTone — tells the things that lie against the article's sheet
 * which shade of it they are lying against.
 *
 * The sheet is not one colour: it runs from the plain paper at its head to
 * a few steps deeper at its foot (--docs-sheet in docs.css), over its
 * whole height, so that where you are on a page has a tone of its own.
 * Two things are drawn in "the paper's colour" and touch the sheet at a
 * place that depends on how far the page is scrolled: the navigation's
 * tab, which joins the sheet's left edge, and the phone's top bar, which
 * fades out over it. A fixed colour would show as a seam wherever the
 * sheet has moved on from it.
 *
 * So each of them carries `data-sheet-tone`, and this hook keeps a
 * `--sheet-tone` percentage on it: how far down the sheet its middle is.
 * The stylesheet mixes the two ends of the gradient by that amount.
 *
 * It listens rather than polls: the page scrolling, the navigation's own
 * tree scrolling (scroll events don't bubble, hence the capture), either
 * changing size — and for a moment after a click, a key or a new page,
 * frame by frame, because that is when the tab glides and folds settle.
 * The variable is set on the element itself, not on an ancestor: custom
 * properties inherit, and one set on the scroller would restyle the whole
 * article on every frame of a scroll.
 */
export default function useSheetTone(scrollRef, slug, compact) {
  useEffect(() => {
    const scroller = scrollRef.current;
    // Without color-mix the stylesheet keeps the plain paper colour.
    if (!scroller || typeof CSS === 'undefined' || !CSS.supports?.('color', 'color-mix(in srgb, red, blue)')) return undefined;

    const update = () => {
      const main = scroller.querySelector('.docs-main');
      const m = main?.getBoundingClientRect();
      if (!m || !m.height) return;
      for (const el of scroller.querySelectorAll('[data-sheet-tone]')) {
        if (el.hidden) continue;
        const r = el.getBoundingClientRect();
        const at = (r.top + r.height / 2 - m.top) / m.height;
        const tone = `${(Math.min(1, Math.max(0, at)) * 100).toFixed(1)}%`;
        if (el.style.getPropertyValue('--sheet-tone') !== tone) el.style.setProperty('--sheet-tone', tone);
      }
    };

    let raf = 0;
    let until = 0;
    const frame = () => {
      raf = 0;
      update();
      if (performance.now() < until) raf = requestAnimationFrame(frame);
    };
    /** Bring the tone up to date on the next frame, and keep at it for `ms`. */
    const follow = (ms = 0) => {
      until = Math.max(until, performance.now() + ms);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const now = () => follow();
    const settle = () => follow(600);

    update();
    follow(700); // a new page: the tab is on its way, the sheet is finding its height
    scroller.addEventListener('scroll', now, { capture: true, passive: true });
    scroller.addEventListener('click', settle);
    scroller.addEventListener('keydown', settle);
    scroller.addEventListener('transitionend', now);
    const ro = new ResizeObserver(now);
    ro.observe(scroller);
    const main = scroller.querySelector('.docs-main');
    if (main) ro.observe(main);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scroller.removeEventListener('scroll', now, { capture: true });
      scroller.removeEventListener('click', settle);
      scroller.removeEventListener('keydown', settle);
      scroller.removeEventListener('transitionend', now);
    };
  }, [scrollRef, slug, compact]);
}

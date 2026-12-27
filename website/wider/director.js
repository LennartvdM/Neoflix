/**
 * director.js — whose turn it is. A page has many drawings and one place to look at a time.
 *
 * - A drawing plays its piece once, when it has come into sight, in the order of the page: the next begins when the one before
 *   has made its point (its `still`), so there are never more than a couple at it, and nobody waits long for the last.
 * - When all that can be seen has been played, only one of them lives on, quietly: the one that is pointed at, or else
 *   the one nearest the middle of the window. The others stand still as they are.
 * - Somebody can have a piece again (`again`), and can have everything stand still (`pause`).
 *
 * There is one stage (film/small.js) for the whole page; each drawing is a copy of what it drew. It comes after the page,
 * and only when a drawing comes near. Without WebGL there are the pictures (Act.jsx).
 */
const SECOND = 1000;
const FRAME = 1 / 32; // (a drawing, not a film: half the frames, half the work)
const [W, H] = [1100, 700];

export function direct(load) {
  const all = new Set(); // { name, canvas, box, t, lasts, seen, near, pointed }
  let stage = null;
  let asked = false;
  let over = false;
  let frame = 0;
  let last = 0;
  let paused = false;
  let heavy = 0;
  let size = 1;

  const show = (one) => {
    const began = performance.now();
    stage.draw(one.name, one.t);
    const on2d = one.canvas.getContext('2d');
    on2d.clearRect(0, 0, one.canvas.width, one.canvas.height); // (they are see-through: without this the last one shines through)
    on2d.drawImage(stage.renderer.domElement, 0, 0, one.canvas.width, one.canvas.height);
    if (one.drawn) heavy = heavy * 0.9 + (performance.now() - began) * 0.1;
    one.drawn = true;
    one.onDraw?.();
    // A machine that cannot keep up gets a smaller picture, once or twice.
    if (heavy > 26 && size > 0.5) {
      size *= 0.72;
      heavy = 0;
      stage.size(Math.round(W * size), Math.round(H * size));
    }
  };
  const inOrder = () => [...all].filter((one) => one.seen).sort((a, b) => (a.canvas.compareDocumentPosition(b.canvas) & 4 ? -1 : 1));
  const middle = (one) => {
    const r = one.canvas.getBoundingClientRect();
    return Math.abs(r.top + r.height / 2 - window.innerHeight / 2);
  };
  /** Who moves now. */
  const turn = () => {
    const seen = inOrder();
    const at = seen.filter((one) => one.t > 0 && one.t < one.lasts);
    if (at.every((one) => one.t > one.still + 0.4)) {
      const fresh = seen.find((one) => one.t === 0);
      if (fresh) at.push(fresh);
    }
    if (at.length) return at.slice(0, 3);
    const one = seen.find((x) => x.pointed) || [...seen].sort((x, y) => middle(x) - middle(y))[0];
    return one ? [one] : [];
  };
  const tick = (now) => {
    frame = 0;
    const by = (now - last) / SECOND;
    if (by >= FRAME * 0.9) {
      last = now;
      // One that comes near gets its first picture; one per frame, or the page halts.
      const bare = [...all].find((one) => one.near && !one.drawn);
      if (bare) show(bare);
      else if (!paused) {
        for (const one of turn()) {
          one.t += Math.min(by, 0.1);
          show(one);
        }
      }
    }
    go();
  };
  function go() {
    if (frame || document.hidden || !stage) return;
    const works = [...all].some((one) => (one.near && !one.drawn) || (one.seen && !paused));
    if (works) frame = requestAnimationFrame(tick);
  }
  const knows = (one) => {
    const { lasts, still } = stage.act(one.name);
    Object.assign(one, { lasts, still: Math.min(still, lasts - 0.5) });
  };
  const need = () => {
    if (asked) return;
    asked = true;
    load().then(({ small, acts }) => {
      if (over) return; // (they had left before it came: nobody would clear this stage away)
      stage = small(document.createElement('canvas'), acts);
      stage.size(W, H);
      stage.renderer.domElement.addEventListener('webglcontextlost', () => {
        stage = null; // what was drawn stays there
      });
      all.forEach(knows);
      go();
    }, () => {});
  };
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      const one = [...all].find((x) => x.canvas === target);
      if (one) one.seen = isIntersecting && intersectionRatio > 0.6;
    }
    go();
  }, { threshold: [0, 0.6, 0.65] });
  const ahead = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const one = [...all].find((x) => x.canvas === target);
      if (one) one.near = isIntersecting;
      if (isIntersecting) need();
    }
    go();
  }, { rootMargin: '60% 0px' });
  const wakes = () => {
    last = performance.now();
    go();
  };
  document.addEventListener('visibilitychange', wakes);

  return {
    add(name, canvas, onDraw) {
      canvas.width = W;
      canvas.height = H;
      const one = { name, canvas, onDraw, t: 0, lasts: 5, still: 3 };
      if (stage) knows(one);
      all.add(one);
      watch.observe(canvas);
      ahead.observe(canvas);
      return {
        points: (yes) => (one.pointed = yes),
        again() {
          one.t = 0;
          go();
        },
        leaves() {
          watch.unobserve(canvas);
          ahead.unobserve(canvas);
          all.delete(one);
        },
      };
    },
    pause(yes) {
      paused = yes;
      wakes();
    },
    ends() {
      over = true;
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', wakes);
      watch.disconnect();
      ahead.disconnect();
      stage?.renderer.dispose();
      stage?.renderer.forceContextLoss();
      stage = null;
      all.clear();
    },
  };
}

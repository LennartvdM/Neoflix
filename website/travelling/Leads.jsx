import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { leadsAt } from './leads.js';
import { pageAddress, partAddress } from './site.js';
import { STAGE } from './world.js';
import { FILE } from './reel/reel.js';

/**
 * Things in the picture that lead to their part of the text (leads.js: which, and where to; film/pointing.js: where they are).
 *
 * The owner, 2026-12-28: "Assets in the story movie should be clickable (like the globe, being an obvious candidate) that should take the visitor the
 * corresponding text section." One sees it before one clicks: the thing answers, small, the pointer changes, and beside it a label says where it goes.
 *
 * It stands in whatever the film is seen through: the stage, or the strip above or beside a page (Page.jsx, `Band`). Every one is a real link, there for the
 * keyboard and for who has it read out, in the order of the scene; to be seen only while its thing is pointed at or it has the focus. So nothing lies on the
 * picture: the wheel and the finger get where they always got, and what is pressed is asked of the picture itself, before anybody else hears of the press.
 *
 * Under a finger there is no pointing. The first press on a thing brings up its label, the second (or one on the label) goes there. And so that somebody
 * finds out: once at every place, when it has been said, one thing answers by itself and its label stands there for a while (`TELLS`). Then the picture is quiet again.
 *
 * `scene`, `unit`: which there are; `live`: one has arrived, and there is a film; `tells`: whether one shows itself under a finger; `onLead(lead)`: go there.
 */
const LINGERS = 260; // ms: the way from the thing to its label
const STAYS = 5200; // ms: under a finger, a label
const TELLS = { after: 4200, often: 400, most: 24000 }; // ms: when a thing shows itself; how often is looked whether it is there yet; and until when
const AGAIN = 160; // ms: under a pointer that rests, things move as well
const FINGER = 14; // px round a thing that count under a finger
const AIR = 12; // px between a thing and its label
const EDGE = 12; // px to the edge of what the film is seen through
const WAITS = [[0.62, 0.14], [0.62, 0.74], [0.42, 0.14], [0.42, 0.74], [0.8, 0.14]]; // of what the film is seen through: where a label may stand whose thing is not there yet
const STILL = 3; // px: less than that it does not go along: a label that trembles can't be read
const ON_IT = '.trv-shield, .trv-pg__back, .trv-leads a'; // the film itself; whatever else is under the pointer is meant itself
const WORDS = '.trv-words:not(.gone) :is(.trv-words__at.on > *, .trv-words__label.on), .trv-pg__said:not(.ducks):not(.waits)';
const BUTTONS = ':scope > .trv-wayin.shown :is(button, a):not(.later), :scope > .trv-console:not(.is-away), :scope > .trv-route.shown, .trv-sign, .trv-pg__marks, :scope > em:not(.gone)';
const told = new Set(); // where one has shown itself, this visit

const within = ({ left, top, right, bottom }, x, y) => x >= left && x <= right && y >= top && y <= bottom;
const shared = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

export default function Leads({ scene, unit, live, flightRef, tells = false, onLead }) {
  const ref = useRef(null);
  const all = live ? leadsAt(scene, unit) : [];
  const [on, setOn] = useState(null); // the thing whose label is up
  const onRef = useRef(null);
  const goRef = useRef(null);
  goRef.current = onLead;
  const place = `${scene}:${unit}`;
  const any = all.length > 0;

  /** From the window to the canvas, and from there to where the labels stand. */
  const eyes = () => {
    const canvas = document.querySelector('.trv-film');
    const el = ref.current;
    if (!canvas || !el) return null;
    const [film, own] = [canvas.getBoundingClientRect(), el.getBoundingClientRect()];
    const k = own.width / el.offsetWidth || 1; // (the stage is drawn at another size than it is laid out)
    const s = film.width / STAGE.w;
    return { s, k, own, wide: el.offsetWidth, high: el.offsetHeight, at: (x, y) => [(x - film.left) / s, (y - film.top) / s], here: ([l, t, r, f]) => [l, r].flatMap((x, n) => [(film.left + x * s - own.left) / k, (film.top + [t, f][n] * s - own.top) / k]), rect: (b) => [(b.left - own.left) / k, (b.top - own.top) / k, (b.right - own.left) / k, (b.bottom - own.top) / k] };
  };
  const shows = (name, by) => {
    const now = name ? { name, by } : null;
    if (onRef.current?.name === now?.name) {
      if (now) onRef.current.by = by;
      return;
    }
    onRef.current = now;
    flightRef.current.leads?.(now?.name ?? null);
    setOn(now?.name ?? null);
  };

  useEffect(() => {
    if (!any) return undefined;
    const parent = ref.current.parentElement;
    const names = all.map(({ thing }) => thing);
    const lead = (name) => all.find(({ thing }) => thing === name);
    let [raf, last, asked, lost, timer, type] = [0, null, 0, 0, 0, 'mouse'];
    const coarse = (event) => (event.pointerType ? event.pointerType === 'touch' : type === 'touch');
    const wordsAt = (x, y) => [...parent.querySelectorAll(WORDS)].some((el) => within(el.getBoundingClientRect(), x, y));
    /** The thing that is there in the window, and nothing before it. */
    const under = (x, y, slack = 0) => {
      const see = eyes();
      if (!see) return null;
      const hit = flightRef.current.leadAt?.(names, see.at(x, y), slack / see.s);
      return hit && !wordsAt(x, y) ? hit.name : null;
    };
    // (Where a thing is in the window: for scripts/travelling-clicks.mjs.)
    ref.current.whereIs = (name) => {
      const [box, see] = [flightRef.current.leadBox?.(name), eyes()];
      if (!box || !see) return null;
      const [l, t, r, f] = see.here(box);
      return [l, t, r, f].map((v, i) => v * see.k + (i % 2 ? see.own.top : see.own.left));
    };
    const points = (yes) => parent.toggleAttribute('data-leading', yes);
    const nowhere = () => {
      last = null;
      cancelAnimationFrame(raf);
      raf = 0;
      points(false);
      if (onRef.current?.by === 'mouse') shows(null);
    };
    // Asked once a frame at most, and only while somebody points.
    const asks = (now) => {
      raf = requestAnimationFrame(asks);
      if (!last.moved && now - asked < AGAIN) return;
      asked = now;
      last.moved = false;
      const name = last.label ?? under(last.x, last.y);
      points(!!name);
      if (name) {
        lost = 0;
        shows(name, 'mouse');
      } else if (onRef.current?.by === 'mouse') {
        lost ||= now;
        if (now - lost > LINGERS) shows(null);
      }
    };
    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      const { target, clientX: x, clientY: y } = event;
      if (!target.closest || !parent.contains(target) || !target.closest(ON_IT)) return void (last && nowhere());
      last = { x, y, moved: true, label: target.closest('.trv-leads a')?.dataset.lead };
      raf ||= requestAnimationFrame(asks);
    };
    const onDown = (event) => { type = event.pointerType; };
    const rests = (ms) => {
      clearTimeout(timer);
      timer = setTimeout(() => onRef.current?.by === 'touch' && shows(null), ms);
    };
    // (Before the stage or the strip hears of it: there a press lands who is under way, or leads back into the film.)
    const onPress = (event) => {
      // (Pressed with a key: that is about the button, wherever on it.)
      if (!event.detail || !event.target.closest?.('.trv-shield, .trv-pg__back')) return;
      const finger = coarse(event);
      const name = under(event.clientX, event.clientY, finger ? FINGER : 0);
      if (!name) {
        if (finger && onRef.current?.by === 'touch') shows(null);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (finger && onRef.current?.name !== name) {
        shows(name, 'touch');
        rests(STAYS);
        return;
      }
      const to = { ...lead(name), box: ref.current.whereIs(name) }; // (`box`: where it is in the window, for what grows out of it)
      nowhere();
      shows(null);
      goRef.current(to);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', nowhere);
    parent.addEventListener('pointerdown', onDown, { passive: true });
    parent.addEventListener('click', onPress, true);
    // Under a finger one shows itself, once; and what plays the real film does so for everybody.
    let looks = 0;
    if (tells && !told.has(place) && (window.matchMedia?.('(pointer: coarse)').matches || (FILE && all.some((x) => x.reel)))) {
      const from = performance.now();
      looks = setInterval(() => {
        const now = performance.now() - from;
        if (now > TELLS.most || onRef.current) return void clearInterval(looks);
        if (now < TELLS.after) return;
        const name = [...all].sort((a, b) => !!b.first - !!a.first).map(({ thing }) => thing).find((one) => flightRef.current.leadBox?.(one));
        if (!name) return;
        clearInterval(looks);
        told.add(place);
        shows(name, 'touch');
        rests(STAYS);
      }, TELLS.often);
    }
    return () => {
      clearInterval(looks);
      clearTimeout(timer);
      nowhere();
      shows(null);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', nowhere);
      parent.removeEventListener('pointerdown', onDown);
      parent.removeEventListener('click', onPress, true);
    };
  }, [place, any]);

  // The label goes where its thing goes. On which side of it: where there is room, nothing is said and nobody stands, chosen once, as it comes up.
  useLayoutEffect(() => {
    if (!on) return undefined;
    const el = ref.current?.querySelector(`[data-lead="${on}"]`);
    if (!el) return undefined;
    const parent = ref.current.parentElement;
    let [raf, side, was, here] = [0, null, null, null];
    const [w, h] = [el.offsetWidth, el.offsetHeight];
    const spots = ([l, t, r, f], wide, high) => {
      const [cx, cy] = [(l + r) / 2, (t + f) / 2];
      const clampX = (x) => Math.max(EDGE, Math.min(wide - EDGE - w, x));
      const clampY = (y) => Math.max(EDGE, Math.min(high - EDGE - h, y));
      return { under: [clampX(cx - w / 2), clampY(f + AIR)], over: [clampX(cx - w / 2), clampY(t - AIR - h)], right: [clampX(r + AIR), clampY(cy - h / 2)], left: [clampX(l - AIR - w), clampY(cy - h / 2)], in: [clampX(cx - w / 2), clampY(f - h - AIR)] };
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const see = eyes();
      if (!see) return;
      const seen = flightRef.current.leadBox?.(on);
      // (By the keyboard one gets to it also while its thing is not there: then it waits where the picture is empty, and chooses anew once it is.)
      if (!seen && onRef.current?.by !== 'key') return;
      if (here !== !!seen) [here, side] = [!!seen, null];
      const at = seen ? spots(see.here(seen), see.wide, see.high) : Object.fromEntries(WAITS.map(([x, y], n) => [`waits${n}`, [see.wide * x - w / 2, see.high * y]]));
      if (!side) {
        const box = seen && see.here(seen);
        const taken = [...parent.querySelectorAll(WORDS), ...parent.querySelectorAll(BUTTONS)].map((o) => see.rect(o.getBoundingClientRect()));
        const crowd = (flightRef.current.leadCrowd?.() ?? []).map(see.here);
        const bad = ([x, y]) => {
          const its = [x, y, x + w, y + h];
          const out = w * h - shared(its, [EDGE / 2, EDGE / 2, see.wide - EDGE / 2, see.high - EDGE / 2]);
          // (Pushed back over its own thing by the edge is bad as well.)
          const own = box ? shared(its, box) * 0.6 : 0;
          return out * 3 + taken.reduce((sum, o) => sum + shared(its, o), 0) * 6 + crowd.reduce((sum, o) => sum + shared(its, o), 0) * 0.5 + own;
        };
        let least = Infinity;
        for (const [name, spot] of Object.entries(at)) {
          const is = name === 'in' ? bad(spot) - shared([spot[0], spot[1], spot[0] + w, spot[1] + h], box) * 0.6 + w * h * 0.08 : bad(spot);
          if (is < least - 0.5) [side, least] = [name, is];
        }
        el.dataset.side = side;
      }
      const [x, y] = at[side];
      if (was && Math.hypot(x - was[0], y - was[1]) < STILL) return;
      was = [x, y];
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [on, place]);

  if (!any) return null;
  return (
    <nav className="trv-leads" aria-label="In the picture" ref={ref}>
      {all.map((lead) => (
        <a
          key={lead.thing}
          href={lead.sheet ? `${pageAddress(lead.page)}#sheet-${lead.sheet}` : partAddress(lead.page, lead.part)}
          data-lead={lead.thing}
          className={on === lead.thing ? 'on' : undefined}
          onFocus={(event) => event.target.matches(':focus-visible') && shows(lead.thing, 'key')}
          onBlur={() => onRef.current?.by === 'key' && shows(null)}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            shows(null);
            onLead({ ...lead, box: ref.current.whereIs(lead.thing) });
          }}
        >
          <span>{FILE && lead.reel ? 'Play the film' : 'Read more'}</span>
          {FILE && lead.reel ? lead.reel.says : lead.says}
        </a>
      ))}
    </nav>
  );
}

/**
 * pointing.js — which of the things that lead somewhere (../leads.js) is under the pointer.
 *
 * A scene only says what a thing is called, where it makes it: `leads(globe, 'globe', { ball: 1.05 })`. Where it is, is asked of the thing itself, at that
 * moment. No rays: of every thing one box is kept (of a ball: its size), looked up once a second, and only its corners are put on the picture; and
 * only when somebody asks. Whoever stands before it is before it.
 *
 *   const pointing = makePointing(camera)
 *   pointing.looks(group, more)     what there is to point at: the scene that is on, and things that aren't in it
 *   pointing.at(names, point, view, slack)   { name, box, o } or null; `point` [x, y] in pixels of the canvas; `slack`: so much round it counts too (a finger)
 *   pointing.box(name, view)        [left, top, right, foot], or null: not to be seen now
 *   pointing.crowd(view)           where the others are, the same way
 *   pointing.thing(name)            the thing itself
 */
import * as THREE from 'three';
import { HEAD } from './kit.js';

/** `from`: only what of it is higher than that (its own y) is meant: the leaves of a calendar, and not its pole. `whole`: all that are called so are one thing (a group of people): the label stands at all of them together. */
export function leads(o, name, { ball, whole, from } = {}) {
  o.userData.leads = { name, ball, whole, from };
  return o;
}

const FRESH = 1000; // ms: so long a box is good (what is in a thing may change; where it is, is asked every time)
const PANEL = 0.12; // of the window's height: there the panel lies over the picture
const LEAST = 10; // px: smaller than this it is not there yet, or no longer
const there = (o) => {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
};

export function makePointing(camera) {
  let [group, more, since] = [null, [], -Infinity];
  let [things, people] = [[], []];
  let last = null; // which one the pointer was on: there may be two calendars, and the label stands at that one
  const [box, part] = [new THREE.Box3(), new THREE.Box3()];
  const [spot, back, size] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3()];
  const finds = () => {
    const now = performance.now();
    if (now - since < FRESH) return;
    since = now;
    [things, people] = [[], []];
    const see = (o) => {
      if (o.userData.leads) things.push({ o, box: null });
      if (o.name === 'person' && o.parts?.head) people.push(o);
    };
    group?.traverse(see);
    more.forEach(see);
  };
  /** In its own space, of all that is to be seen of it. */
  const own = (thing) => {
    if (thing.box) return thing.box;
    thing.o.updateWorldMatrix(true, true);
    back.copy(thing.o.matrixWorld).invert();
    box.makeEmpty();
    thing.o.traverseVisible((m) => {
      if (!m.isMesh || !m.geometry) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(part.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(back));
    });
    if (box.isEmpty()) return null;
    box.min.y = Math.max(box.min.y, thing.o.userData.leads.from ?? -Infinity);
    return (thing.box = box.clone());
  };
  const pixels = (away, view) => view.tall / (2 * Math.tan((camera.fov * Math.PI) / 360) * away); // of one unit, that far off
  const seenAt = (thing, view) => {
    const { o } = thing;
    if (!there(o) || o.userData.gives?.covers?.() === false) return null; // (a blind that is up)
    o.updateWorldMatrix(true, false);
    const { ball } = o.userData.leads;
    const out = [Infinity, Infinity, -Infinity, -Infinity];
    if (ball) {
      const away = spot.setFromMatrixPosition(o.matrixWorld).distanceTo(camera.position);
      const r = ball * size.setFromMatrixScale(o.matrixWorld).x * pixels(away, view);
      spot.project(camera);
      const [x, y] = [((spot.x + 1) / 2) * view.w, ((1 - spot.y) / 2) * view.h];
      return r * 2 < LEAST ? null : { away, round: [x, y, r], box: [x - r, y - r, x + r, y + r] };
    }
    const its = own(thing);
    if (!its) return null;
    const away = its.getCenter(spot).applyMatrix4(o.matrixWorld).distanceTo(camera.position);
    for (let i = 0; i < 8; i += 1) {
      spot.set(i & 1 ? its.max.x : its.min.x, i & 2 ? its.max.y : its.min.y, i & 4 ? its.max.z : its.min.z).applyMatrix4(o.matrixWorld).project(camera);
      if (!(Math.abs(spot.z) < 1)) return null;
      const [x, y] = [((spot.x + 1) / 2) * view.w, ((1 - spot.y) / 2) * view.h];
      [out[0], out[1], out[2], out[3]] = [Math.min(out[0], x), Math.min(out[1], y), Math.max(out[2], x), Math.max(out[3], y)];
    }
    return Math.min(out[2] - out[0], out[3] - out[1]) < LEAST ? null : { away, box: out };
  };
  /** Somebody stands before it, there. (Whoever wears it, or is part of it, does not count.) */
  const hidden = (o, [px, py], away, view) => people.some((one) => {
    if (!there(one)) return false;
    for (let p = o; p; p = p.parent) if (p === one) return false;
    for (let p = one; p; p = p.parent) if (p === o) return false;
    one.updateWorldMatrix(true, true);
    const r = HEAD.r * size.setFromMatrixScale(one.matrixWorld).x;
    const far = one.parts.head.getWorldPosition(spot).distanceTo(camera.position);
    if (far - r > away) return false;
    const unit = pixels(far, view);
    spot.project(camera);
    const [x, y] = [(px - ((spot.x + 1) / 2) * view.w) / unit, (((1 - spot.y) / 2) * view.h - py) / unit];
    return Math.hypot(x, y) < r || (Math.abs(x) < r * 0.6 && y < 0 && y > (-HEAD.y * r) / HEAD.r);
  });
  const whole = (name, view, on) => {
    if (!on.o.userData.leads.whole) return on;
    const all = things.filter((thing) => thing.o.userData.leads.name === name).map((thing) => seenAt(thing, view)?.box).filter(Boolean);
    return { ...on, box: [0, 1, 2, 3].map((i) => Math[i < 2 ? 'min' : 'max'](...all.map((b) => b[i]))) };
  };
  /** The one of that name that the pointer was on, or else that is to be seen best: there may be a few of a kind. */
  const best = (name, view) => {
    let [on, much] = [null, 0];
    for (const thing of things) {
      if (thing.o.userData.leads.name !== name) continue;
      const is = seenAt(thing, view);
      if (!is) continue;
      const [l, t, r, f] = is.box;
      const seen = Math.max(0, Math.min(r, view.w) - Math.max(l, 0)) * Math.max(0, Math.min(f, view.h) - Math.max(t, view.h * PANEL)); // what of it is in the window, and not under the panel
      if (seen && thing.o === last) return whole(name, view, { ...is, o: thing.o });
      // (In the strip above a page all of them are up there: then the largest, or the one the pointer was on.)
      const large = seen + (r - l) * (f - t) * (thing.o === last ? 1e-3 : 1e-6);
      if (large > much) [on, much] = [{ ...is, o: thing.o }, large];
    }
    return on && whole(name, view, on);
  };
  return {
    looks(at, others) {
      if (at !== group) since = -Infinity;
      [group, more] = [at, others];
    },
    at(names, point, view, slack = 0) {
      finds();
      let [on, least] = [null, Infinity];
      for (const thing of things) {
        const { name } = thing.o.userData.leads;
        if (!names.includes(name)) continue;
        const is = seenAt(thing, view);
        if (!is) continue;
        const [l, t, r, f] = is.box;
        const off = is.round ? Math.max(0, Math.hypot(point[0] - is.round[0], point[1] - is.round[1]) - is.round[2]) : Math.hypot(Math.max(l - point[0], 0, point[0] - r), Math.max(t - point[1], 0, point[1] - f));
        if (off > slack || hidden(thing.o, point, is.away, view)) continue;
        // Of what the pointer is on, the smallest is meant; and what it is on goes before what it is only near.
        const much = (r - l) * (f - t) * (thing.o.userData.gives?.covers ? 0.5 : 1) + (off ? 1e6 + off : 0);
        if (much < least) [on, least] = [{ name, o: thing.o, box: is.box }, much];
      }
      if (on) last = on.o;
      return on;
    },
    box(name, view) {
      finds();
      return best(name, view)?.box ?? null;
    },
    /** Where somebody stands, or the recording: what a label had better not lie on. */
    crowd(view) {
      finds();
      const heads = people.filter(there).map((one) => {
        one.updateWorldMatrix(true, true);
        const r = HEAD.r * size.setFromMatrixScale(one.matrixWorld).x;
        const at = r * pixels(one.parts.head.getWorldPosition(spot).distanceTo(camera.position), view);
        spot.project(camera);
        const [x, y] = [((spot.x + 1) / 2) * view.w, ((1 - spot.y) / 2) * view.h];
        return [x - at, y - at, x + at, y + at * 1.7];
      });
      const film = best('recording', view)?.box;
      return film ? [...heads, film] : heads;
    },
    thing(name, view) {
      finds();
      return best(name, view)?.o ?? null;
    },
  };
}

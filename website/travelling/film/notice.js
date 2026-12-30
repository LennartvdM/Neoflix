/**
 * notice.js — somebody is pointed at, and notices.
 *
 * The owner, 2026-12-27: "you can simply hover into the story (scenes respond to hover …)". This is what every scene does by itself: whoever is
 * under the pointer looks up, at you, and whoever stands beside them looks what there is to see. It is only the head (nobody lets go of what they are
 * holding), laid over whatever their scene has them do, and taken off again before the scene has its say: so a scene need not know about it.
 * What a scene does of its own with a pointer is `picks` (stage.js).
 * They are at work: whoever only passes over them is not noticed, whoever stays is looked at after a moment, slowly, and after a few seconds they
 * have seen it and go back to what they were doing (the owner, 2026-12-31: "much slower and on delay and eventually the user loses their attention again").
 * They look again when the pointer has been somewhere else. Everybody has a pace of their own, so no two turn as one.
 *
 * And things that give when they are touched: `gives(o, how)`, said where they are made, and then in every scene they stand in. One push as the pointer
 * comes on, short and stiff, and it settles; and whoever stands near looks what that was (the owner, the same day, of the camera: "a faint respond, with a bit of inertia and overshoot").
 *
 * Who sits in an audience (`crowd`, seat.js) raises a hand.
 * And on a whiteboard (`writable`, writes.js) one writes; whoever stands near follows the pen.
 *
 *   const notice = makeNotice(camera)
 *   notice.off()                    before the scene puts everybody where they are
 *   notice.on(group, point, t, view, more)      after it, and after the camera; `more`: things that aren't in `group`: `point` [x, y] in pixels of the canvas; null: nobody; `view` { w, h, tall } of the picture
 *   (`led`, last: a thing that leads somewhere is pointed at, or has the keyboard's focus: pointing.js. Then that is what is meant, and nobody else.)
 */
import * as THREE from 'three';
import { HEAD, clamp, ease } from './kit.js';

const FAR = 1.35; // how far a head turns: over a shoulder, and not round
const NEAR = 2.6; // so close by is beside them
const REACH = 1.25; // how much larger than their head what one has to hit is
/** Seconds. `after`: so long the pointer has to stay; `holds`: so long they look, from then on; `turn`, `back`: so long it takes to look, and to look away again. */
const LOOKS = { after: 0.9, holds: 5, turn: 1.8, back: 2.4 };
/** The same for the ones beside them: later, less far (`k`), and they have seen it sooner. */
const BESIDE = { after: 1.8, holds: 3, k: 0.6 };
const RESTS = 4; // whoever has just looked doesn't do it again so soon: somebody who moves about under a still pointer would go on and on
const FOLLOWS = 3.5; // a second: how closely they keep up with what moves (a pen), or with somebody else to look at
const POP = { secs: 1.6, up: 0.045 }; // their head comes up a little as they look
/** Everybody's own pace: 0.85..1.2 times as long. */
const pace = (n) => 0.85 + 0.35 * ((n * 0.618 + 0.3) % 1);

/** What a push does to it: `roll` and `nod` (radians, about its foot: `foot` under its own middle), `puff` (so much larger), `yaw` (round its own axis). */
const GIVES = {
  flutters: { roll: 0.2, nod: 0.35 }, // paper on a wall
  puffs: { puff: 0.07 }, // a thought
  nudges: { roll: 0.14, puff: 0.1 }, // a small thing somebody wears
  rocks: { roll: 0.05, nod: 0.03 }, // what stands on a foot
  sways: { roll: 0.09 }, // what grows
  hangs: { roll: 0.04, nod: 0.04 }, // the recording: as if one had touched its corner
  rattles: { roll: 0.32, stiff: 24 }, // a lock, that stays shut
  stands: { roll: 0.014, nod: 0.012 }, // a cabinet
  hums: { puff: 0.018, roll: 0.012 }, // a machine
  peeks: { secs: 1.3 }, // a blind (it does it itself: `does`; and it `covers` what is behind it, blind.js)
  spins: { yaw: 0.8, stiff: 7 }, // a globe: a little way on, and back (it was once round; the owner asked for faint)
};
const PUSH = { stiff: 15, rests: 0.22, secs: 1.6 }; // rad/s; how soon it is spent (1: at once); and by then it is still
/** How far out it is, `s` seconds after the push: -1..1. */
const pushed = (s, stiff = PUSH.stiff) => (s < 0 || s > PUSH.secs ? 0 : Math.exp(-PUSH.rests * PUSH.stiff * s) * Math.sin(stiff * s) * (1 - s / PUSH.secs));
export function gives(o, how, { foot = 0 } = {}) {
  o.userData.gives = { ...GIVES[how], foot };
  return o;
}

const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function makeNotice(camera) {
  const known = new Map(); // who has noticed: { k, side, since }
  const laid = []; // what was laid over whom, to be taken off
  let [found, foundIn, foundAt] = [[], null, -9];
  const moved = []; // the same of things
  const pushes = new Map(); // what was touched: { since, side }
  let [things, touched, thing, thingSince] = [[], null, null, 0];
  const pen = { was: new THREE.Vector3(), since: 0 }; // where one wrote last, and until when
  let [boards, crowds] = [[], []];
  const [ray, face, flat] = [new THREE.Raycaster(), new THREE.Plane(), new THREE.Vector2()];
  const [box, part, corner, back] = [new THREE.Box3(), new THREE.Box3(), new THREE.Vector3(), new THREE.Matrix4()];
  let [who, whoSince, was] = [null, 0, null];
  const seenIt = new Map(); // who has looked, and until when that is enough
  const [at, to, mid] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const seen = (o) => {
    for (let p = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  /** Where `goal` (in the room) is for this head, from straight ahead of its body: aside and down. */
  const aim = (one, goal) => {
    to.copy(goal);
    one.parts.upper.worldToLocal(to).sub(one.parts.head.position);
    return [turned(Math.atan2(to.x, to.z)), -Math.atan2(to.y, Math.hypot(to.x, to.z))];
  };
  /** Where on the picture it is, in pixels: [left, top, right, foot]; null: not to be seen. */
  const where = (o, view) => {
    o.updateWorldMatrix(true, true);
    back.copy(o.matrixWorld).invert();
    box.makeEmpty();
    o.traverse((m) => {
      if (!m.isMesh || !m.visible || !m.geometry) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(part.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(back));
    });
    if (box.isEmpty()) return null;
    o.userData.middle = box.getCenter(corner).toArray();
    const out = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < 8; i += 1) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(o.matrixWorld).project(camera);
      if (!(Math.abs(corner.z) < 1)) return null;
      const [x, y] = [((corner.x + 1) / 2) * view.w, ((1 - corner.y) / 2) * view.h];
      [out[0], out[1], out[2], out[3]] = [Math.min(out[0], x), Math.min(out[1], y), Math.max(out[2], x), Math.max(out[3], y)];
    }
    return out;
  };
  /** Of what the pointer is on, the smallest is meant; and it gets its push as the pointer comes on it. */
  const touches = (point, t, view, led) => {
    let [on, least, side] = [null, Infinity, 1];
    if (led) {
      const b = where(led, view);
      if (b) [on, side] = [led, point && point[0] < (b[0] + b[2]) / 2 ? -1 : 1];
    } else if (point) {
      for (const o of things) {
        const { covers } = o.userData.gives;
        if (!seen(o) || covers?.() === false) continue;
        const b = where(o, view);
        if (!b || point[0] < b[0] || point[0] > b[2] || point[1] < b[1] || point[1] > b[3]) continue;
        const size = (b[2] - b[0]) * (b[3] - b[1]) * (covers ? 0.5 : 1); // (as large as what it covers, and before it)
        if (size < least) [on, least, side] = [o, size, point[0] < (b[0] + b[2]) / 2 ? -1 : 1];
      }
    }
    if (on && on !== touched && !pushes.has(on)) pushes.set(on, { since: t, side });
    touched = on;
    for (const [o, { since, side: way }] of pushes) {
      const { roll = 0, nod = 0, puff = 0, yaw = 0, secs = PUSH.secs, stiff, foot, does } = o.userData.gives;
      if (t < since || t - since > secs) {
        pushes.delete(o);
        continue;
      }
      does?.((t - since) / secs); // (what draws itself anew every time, of which nothing need be taken off)
      const k = pushed(t - since, stiff);
      moved.push({ o, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() });
      // Its foot stays where it is.
      o.position.x += foot * Math.sin(roll * way * k) * o.scale.y;
      o.position.y += foot * (1 - Math.cos(roll * k)) * o.scale.y;
      o.rotation.z += roll * way * k;
      o.rotation.x -= nod * k;
      o.rotation.y += yaw * way * k;
      o.scale.multiplyScalar(1 + puff * k);
    }
  };
  /** The board the pointer is on, if any, writes; gives where that is, in the room. */
  const writing = (point, t, view) => {
    let [on, close, spot] = [null, Infinity, null];
    if (point) {
      ray.setFromCamera(flat.set((point[0] / view.w) * 2 - 1, 1 - (point[1] / view.h) * 2), camera);
      for (const o of boards) {
        if (o.userData.writes.full || !seen(o)) continue;
        o.updateWorldMatrix(true, false);
        const { w, h, z } = o.userData.writes;
        face.set(corner.set(0, 0, 1), -z).applyMatrix4(o.matrixWorld);
        if (!ray.ray.intersectPlane(face, mid)) continue;
        const away = mid.distanceTo(camera.position);
        const here = o.worldToLocal(mid.clone());
        if (Math.abs(here.x) < w && Math.abs(here.y) < h && away < close) [on, close, spot] = [o, away, here];
      }
    }
    for (const o of boards) if (o === on || o.userData.writes.busy()) o.userData.writes.goes(o === on ? spot : null, t);
    return on && { o: on, at: on.localToWorld(spot.clone()) };
  };
  return {
    off() {
      while (laid.length) {
        const { head, y, rx, ry } = laid.pop();
        head.position.y = y;
        head.rotation.x = rx;
        head.rotation.y = ry;
      }
      while (moved.length) {
        const { o, p, r, s } = moved.pop();
        o.position.copy(p);
        o.rotation.copy(r);
        o.scale.copy(s);
      }
    },
    on(group, point, t, view, more = [], led = null) {
      const step = was == null ? 0 : clamp(t - was, 0, 0.1);
      const before = was ?? t;
      was = t;
      if (!point && !led && !known.size && !pushes.size && !boards.some((o) => o.userData.writes.busy()) && !crowds.some((o) => o.userData.audience.busy())) {
        who = touched = null;
        return;
      }
      if (group !== foundIn || t - foundAt > 1 || t < foundAt) {
        found = [];
        things = [...more];
        boards = [];
        crowds = [];
        group.traverse((o) => {
          if (o.name === 'person' && o.parts?.upper) found.push(o);
          if (o.userData.gives) things.push(o);
          if (o.userData.writes) boards.push(o);
          if (o.userData.audience) crowds.push(o);
        });
        for (const o of pushes.keys()) if (!things.includes(o)) pushes.delete(o);
        [foundIn, foundAt] = [group, t];
        for (const one of known.keys()) if (!found.includes(one)) known.delete(one);
        for (const one of seenIt.keys()) if (!found.includes(one)) seenIt.delete(one);
      }
      // Under the pointer: whoever's head or body it is on, the nearest one first.
      let [hit, close, inCrowd] = [null, Infinity, null];
      if (point) {
        for (const o of crowds) {
          if (!seen(o)) continue;
          for (const h of o.userData.audience.heads()) {
            at.set(h.x, h.y, h.z).applyMatrix4(o.matrixWorld);
            const away = at.distanceTo(camera.position);
            const r = (h.r * REACH * view.tall) / (2 * Math.tan((camera.fov * Math.PI) / 360) * away);
            at.project(camera);
            if (away < close && Math.hypot(point[0] - ((at.x + 1) / 2) * view.w, point[1] - ((1 - at.y) / 2) * view.h) < r) [inCrowd, close] = [{ o, n: h.n }, away];
          }
        }
        for (const one of found) {
          if (!seen(one)) continue;
          one.updateWorldMatrix(true, true);
          one.parts.head.getWorldPosition(at);
          const size = one.getWorldScale(mid).x;
          if (size < 0.25) continue;
          const away = at.distanceTo(camera.position);
          const r = HEAD.r * size * REACH;
          const unit = view.tall / (2 * Math.tan((camera.fov * Math.PI) / 360) * away); // pixels, there
          at.project(camera);
          const [x, y] = [(point[0] - ((at.x + 1) / 2) * view.w) / unit, (((1 - at.y) / 2) * view.h - point[1]) / unit];
          const on = Math.hypot(x, y) < r || (Math.abs(x) < r * 0.75 && y < 0 && y > -HEAD.y * size);
          if (on && away < close) [hit, close, inCrowd] = [one, away, null];
        }
      }
      if (led) [hit, inCrowd] = [null, null];
      for (const o of crowds) o.userData.audience.points(inCrowd?.o === o ? inCrowd.n : null, t);
      if (t < before) seenIt.clear();
      if (hit !== who) {
        if (who && t - whoSince > LOOKS.after) seenIt.set(who, t + RESTS);
        [who, whoSince] = [hit, seenIt.get(hit) > t ? -Infinity : t];
      }
      touches(point && !hit && !inCrowd ? point : null, t, view, led);
      const writes = writing(point && !hit && !inCrowd && !touched && !led ? point : null, t, view);
      // (Of a thing that is touched: its middle.)
      const meant = touched ?? writes?.o ?? null;
      if (meant !== thing) [thing, thingSince, pen.since] = [meant, t, t];
      if (writes && writes.at.distanceTo(pen.was) > 0.02) {
        pen.was.copy(writes.at);
        pen.since = t;
      }
      const [what, since] = who ? [who, whoSince] : [thing, thingSince];
      const goal = who ? who.parts.head.getWorldPosition(new THREE.Vector3()) : writes ? writes.at : thing ? new THREE.Vector3(...thing.userData.middle).applyMatrix4(thing.matrixWorld) : null;
      const stays = t - since;
      // Whoever writes has their attention for as long as the pen goes on.
      const until = BESIDE.after + BESIDE.holds + (who ? 0 : Math.max(0, pen.since - since - BESIDE.after));
      const meets = !!who && stays > LOOKS.after && stays < LOOKS.after + LOOKS.holds * pace(found.indexOf(who));
      const besides = (one) => !!goal && stays > BESIDE.after * pace(found.indexOf(one)) && stays < until * pace(found.indexOf(one));
      if (meets && !known.has(who)) known.set(who, { k: 0, beside: false, since: t });
      if (goal && stays > BESIDE.after && stays < until) {
        const away = (one) => { one.getWorldPosition(mid); return Math.hypot(mid.x - goal.x, mid.z - goal.z); };
        found.filter((one) => one !== who && seen(one) && away(one) < NEAR).sort((a, b) => away(a) - away(b)).slice(0, who ? 3 : 2).forEach((one) => besides(one) && !known.has(one) && known.set(one, { k: 0, beside: true, since: t }));
      }
      for (const [one, how] of known) {
        const is = one === who && meets;
        if (is && how.beside) Object.assign(how, { beside: false, since: t });
        else if (one !== who && what && !how.beside && how.k < 0.3) how.beside = true;
        const wants = is ? 1 : how.beside && one !== who && besides(one) ? BESIDE.k : 0;
        const own = pace(found.indexOf(one));
        how.k = clamp(how.k + Math.sign(wants - how.k) * Math.min(Math.abs(wants - how.k), step / (own * (wants > how.k ? LOOKS.turn : LOOKS.back))));
        if (!wants && how.k === 0) {
          known.delete(one);
          continue;
        }
        if (is || !how.beside) how.goal = null;
        else if (goal && wants) (how.goal ??= new THREE.Vector3()).copy(goal);
        const { head } = one.parts;
        laid.push({ head, y: head.position.y, rx: head.rotation.x, ry: head.rotation.y });
        const it = aim(one, how.goal ?? camera.position);
        const [aside, down] = [clamp(it[0], -FAR, FAR), clamp(it[1], -0.4, 0.3)];
        // (Somebody else to look at, or a pen that goes on: the head follows, and doesn't jump.)
        const near = 1 - Math.exp(-FOLLOWS * step);
        how.at = how.at ? [how.at[0] + (aside - how.at[0]) * near, how.at[1] + (down - how.at[1]) * near] : [aside, down];
        const k = ease.io(how.k);
        head.rotation.y += (how.at[0] - head.rotation.y) * k;
        head.rotation.x += (how.at[1] - head.rotation.x) * k;
        if (!how.beside) head.position.y += POP.up * Math.sin(Math.PI * clamp((t - how.since) / POP.secs));
      }
    },
  };
}

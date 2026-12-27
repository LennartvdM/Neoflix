/**
 * notice.js — somebody is pointed at, and notices.
 *
 * The owner, 2026-12-27: "you can simply hover into the story (scenes respond to hover …)". This is what every scene does by itself: whoever is
 * under the pointer looks up, at you, and whoever stands beside them looks what there is to see. It is only the head (nobody lets go of what they are
 * holding), laid over whatever their scene has them do, and taken off again before the scene has its say: so a scene need not know about it.
 * What a scene does of its own with a pointer is `picks` (stage.js).
 *
 *   const notice = makeNotice(camera)
 *   notice.off()                    before the scene puts everybody where they are
 *   notice.on(group, point, t, view)      after it, and after the camera: `point` [x, y] in pixels of the canvas; null: nobody; `view` { w, h, tall } of the picture
 */
import * as THREE from 'three';
import { HEAD, clamp, ease } from './kit.js';

const FAR = 1.35; // how far a head turns: over a shoulder, and not round
const NEAR = 2.6; // so close by is beside them
const REACH = 1.25; // how much larger than their head what one has to hit is
const SOON = { up: 5.5, down: 2.6, wait: 0.35 }; // a second: how quickly they look, and look away again; and how much later the ones beside them do
const POP = { secs: 0.42, up: 0.085 }; // their head comes up a little first

const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function makeNotice(camera) {
  const known = new Map(); // who has noticed: { k, side, since }
  const laid = []; // what was laid over whom, to be taken off
  let [found, foundIn, foundAt] = [[], null, -9];
  let [who, whoSince, was] = [null, 0, null];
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
  return {
    off() {
      while (laid.length) {
        const { head, y, rx, ry } = laid.pop();
        head.position.y = y;
        head.rotation.x = rx;
        head.rotation.y = ry;
      }
    },
    on(group, point, t, view) {
      const step = was == null ? 0 : clamp(t - was, 0, 0.1);
      was = t;
      if (!point && !known.size) {
        who = null;
        return;
      }
      if (group !== foundIn || t - foundAt > 1 || t < foundAt) {
        found = [];
        group.traverse((o) => o.name === 'person' && o.parts?.upper && found.push(o));
        [foundIn, foundAt] = [group, t];
        for (const one of known.keys()) if (!found.includes(one)) known.delete(one);
      }
      // Under the pointer: whoever's head or body it is on, the nearest one first.
      let [hit, close] = [null, Infinity];
      if (point) {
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
          if (on && away < close) [hit, close] = [one, away];
        }
      }
      if (hit !== who) [who, whoSince] = [hit, t];
      if (who && !known.has(who)) known.set(who, { k: 0, beside: false, since: t });
      const goal = who ? who.parts.head.getWorldPosition(new THREE.Vector3()) : null;
      if (goal && t - whoSince > SOON.wait) {
        found.filter((one) => one !== who && seen(one) && one.getWorldPosition(mid).distanceTo(who.getWorldPosition(at)) < NEAR).slice(0, 3).forEach((one) => !known.has(one) && known.set(one, { k: 0, beside: true, since: t }));
      }
      for (const [one, how] of known) {
        const is = one === who;
        if (is && how.beside) Object.assign(how, { beside: false, since: t });
        else if (!is && who && !how.beside && how.k < 0.3) how.beside = true;
        const wants = is ? 1 : how.beside && who && t - whoSince > SOON.wait ? 0.6 : 0;
        how.k = clamp(how.k + Math.sign(wants - how.k) * Math.min(Math.abs(wants - how.k), step * (wants > how.k ? SOON.up : SOON.down)));
        if (!wants && how.k === 0) {
          known.delete(one);
          continue;
        }
        if (is || !how.beside) how.goal = null;
        else if (goal) (how.goal ??= new THREE.Vector3()).copy(goal);
        const { head } = one.parts;
        laid.push({ head, y: head.position.y, rx: head.rotation.x, ry: head.rotation.y });
        const [aside, down] = aim(one, how.goal ?? camera.position);
        const k = ease.io(how.k);
        head.rotation.y += (clamp(aside, -FAR, FAR) - head.rotation.y) * k;
        head.rotation.x += (clamp(down, -0.4, 0.3) - head.rotation.x) * k;
        if (is) head.position.y += POP.up * Math.sin(Math.PI * clamp((t - how.since) / POP.secs));
      }
    },
  };
}

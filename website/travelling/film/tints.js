/**
 * tints.js — the film's people in other colours, when the look is another (travelling/look.js: the board, or Framer). Without one nothing here does anything.
 *
 * Who is the doctor's blue, the nurse's turquoise or the senior's grey, and whatever is about them in that same colour, goes along: their clothes, their skin, the gloves, and with the clothes the line
 * round them (outline.js). The room keeps its own, and so does what is on a recording: that is real. As footage.js does it for that, by the colour a thing has as it is made.
 */
import * as THREE from 'three';
import { LOOK, step } from '../look.js';
import { ROLE } from './kit.js';

const hex = (colour) => `#${new THREE.Color(colour).getHexString()}`;
const face = (tone) => hex(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72)); // (`person`, kit.js)
/** Name in look.js → the colours of the film that are theirs. */
const THEIRS = {
  doctor: [ROLE.doctor, face(ROLE.doctor), '#aebcf4', '#aab9f3', '#c6d2f6', '#a5b4f5', face('#a5b4f5')],
  nurse: [ROLE.nurse, face(ROLE.nurse), '#86d6e0', '#a4dce6'],
  senior: [ROLE.guide, face(ROLE.guide)],
};
const base = Object.fromEntries(LOOK.map((it) => [it.name, it.value]));

/** What a colour in the styles comes to, as it stands on `el`: '#…'. */
function eyeOn(el) {
  const probe = document.createElement('i');
  probe.style.display = 'none';
  el.append(probe);
  const dot = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  return {
    ask(css) {
      probe.style.color = css;
      dot.clearRect(0, 0, 1, 1);
      dot.fillStyle = getComputedStyle(probe).color;
      dot.fillRect(0, 0, 1, 1);
      const [r, g, b] = dot.getImageData(0, 0, 1, 1).data;
      return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    },
    done: () => probe.remove(),
  };
}

export function makeTints() {
  let to = null; // number of a colour as made → what it is now; null: as made
  const was = new WeakMap(); // material → { made: its colour as made, put: what it got here }
  const shapes = new WeakMap(); // geometry → its colours as made, when some of them are theirs, and which look they have
  const all = new Map(Object.values(THEIRS).flat().map((colour) => [new THREE.Color(colour).getHex(), new THREE.Color(colour)]));
  const key = new THREE.Color();
  const stuff = (m) => {
    const is = m.color.getHex();
    let it = was.get(m);
    // (Another colour than it got here: the scene has made it somebody else's, and that is where it begins now.)
    if (!it || it.put !== is) {
      if (!all.has(is)) return void (it && was.delete(m));
      was.set(m, (it = { made: is }));
    }
    m.color.copy((to ?? all).get(it.made));
    it.put = m.color.getHex();
  };
  const shape = (geometry) => {
    const { color } = geometry.attributes;
    if (!shapes.has(geometry)) {
      if (!to) return;
      let some = false;
      for (let i = 0; i < color.count && !some; i += 1) some = all.has(key.fromBufferAttribute(color, i).getHex());
      shapes.set(geometry, some ? { made: color.array.slice() } : null);
    }
    const it = shapes.get(geometry);
    if (!it || it.has === to) return;
    it.has = to;
    const from = it.made;
    for (let i = 0; i < from.length; i += 3) ((to ?? all).get(key.fromArray(from, i).getHex()) ?? key).toArray(color.array, i);
    color.needsUpdate = true;
  };
  return {
    /** Whether there is another look at all. */
    is: () => !!to,
    /** All in `root`, as the look is now. */
    paints(root) {
      root?.traverse((o) => {
        if (o.material?.color) stuff(o.material);
        if (o.material?.vertexColors && o.geometry.attributes.color) shape(o.geometry);
        if (o.userData.line && !o.userData.line.isMaterial) stuff(o.userData.line);
      });
    },
    /** The look as it stands on `el`. True: there is something to paint. */
    reads(el) {
      const eye = eyeOn(el);
      const now = new Map();
      for (const [name, colours] of Object.entries(THEIRS)) {
        const is = eye.ask(`var(--c-${name})`);
        const same = [1, 3, 5].every((i) => Math.abs(parseInt(is.slice(i, i + 2), 16) - parseInt(base[name].slice(i, i + 2), 16)) < 2);
        if (!same) colours.forEach((colour) => now.set(new THREE.Color(colour).getHex(), new THREE.Color(eye.ask(step(is, base[name], hex(colour))))));
      }
      eye.done();
      const before = to;
      to = now.size ? new Map([...all, ...now]) : null;
      return !!(to || before);
    },
  };
}

/**
 * hero.js — the one thing the eye never has to let go of: what you do
 * well (two hands, a child, the thread they draw) and the box it is in,
 * first in a head, then a recording.
 *
 * It is one object for the whole film. A scene does not build its own; it
 * is handed this one at HOME every frame and says how it differs
 * (`hero.x = 1`, `hero.lid = 0`). All fields are numbers, so the stage can
 * blend from whatever it was when the visitor moved on.
 */
import * as THREE from 'three';
import { INK, ROLE, clay, mesh, rim, slab, veil, glow, ball, hand, infant, person, thread, grow, mix, clamp, ease, breath, wave, v3 } from './kit.js';

export const BOX = { w: 3.3, h: 2.15, d: 1.3 };
/** Once it is a recording: thin enough to carry. */
export const SCREEN_DEEP = 0.15;

/** How it stands at the start and the end of every scene, unless told otherwise. */
export const HOME = {
  x: 0, y: 1.42, z: 0, // its middle
  rx: 0, ry: 0, rz: 0,
  s: 1,
  box: 1, // its walls: 0 not there, 1 closed round it
  lid: 0, // the front: 1 shut, 0 open (it swings up and is gone)
  tone: 1, // 1 porcelain; less is a shade under it
  deep: 1, // how deep the box is; a screen is thin (`SCREEN_DEEP`), its front stays where it is
  glass: 1, // a sheen over the front
  rec: 0, // recording: the light in the corner
  doing: 1, // the hands, the child and the thread in it: how large
  hands: 1,
  child: 1,
  heads: 0, // faces in the picture: two heads bent over the bed
  keep: 1, // the thread: 0 gone behind the hand at once, 1 it stays
  light: 0.5, // light inside: there is no lamp in it any more. It was out nearly everywhere, and every material in the film was made twice for it, with and without (PERFORMANCE-LOG.md, 2)
  shade: 0, blind: 0, plates: 0, locked: 0, yes0: 0, yes1: 0, yes2: 0, // what can hang on it (blind.js)
  stand: 0, // what it stands on (stand.js): 0 not there, 1 on the floor
};

/** Where the working hand goes, `k` of the way round (0..1, closed). */
export const path = (k, out = v3()) => {
  const a = k * Math.PI * 2;
  return out.set(Math.sin(a) * 0.66 - 0.06, 0.25 + 0.17 * Math.sin(a * 2 + 0.7) + 0.12 * Math.cos(a), 0.22 + Math.sin(a * 2) * 0.24);
};
const LOOP = Array.from({ length: 40 }, (_, i) => path(i / 40));
/** One round of the work, in seconds. */
export const ROUND = 6.5;

export function makeHero() {
  const g = new THREE.Group();
  const shell = clay(INK.porcelain);
  const shade = new THREE.Color(INK.slate);
  const pale = new THREE.Color('#eef3fb');
  const { w, h, d } = BOX;

  const walls = rim(w, h, d, 0.11, shell, { r: 0.3 });
  const back = slab(w - 0.02, h - 0.02, 0.07, clay(INK.mist), { r: 0.3 });
  back.position.z = -d / 2 + 0.04;
  const lid = new THREE.Group();
  const front = slab(w - 0.02, h - 0.02, 0.09, shell, { r: 0.3 });
  front.position.y = -h / 2;
  lid.add(front);
  lid.position.set(0, h / 2, d / 2 + 0.02);
  const glass = slab(w - 0.24, h - 0.24, 0.02, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.06, transparent: true, opacity: 0.13, envMapIntensity: 2.2, depthWrite: false }), { r: 0.2, bevel: 0.004 });
  glass.castShadow = false;
  glass.position.z = d / 2 - 0.05;
  const rec = ball(0.05, glow(INK.indigo, 1));
  rec.position.set(w / 2 - 0.3, h / 2 - 0.27, d / 2 - 0.1);
  const box = new THREE.Group();
  box.name = 'box';
  box.add(walls, back, lid, glass, rec);
  g.add(box);

  const doing = new THREE.Group();
  doing.position.set(0, -h / 2 + 0.12, -0.2);
  const bed = slab(1.62, 0.78, 0.14, clay(INK.mist), { r: 0.3, bevel: 0.05 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.09;
  const child = infant({ size: 1 });
  child.position.set(0, 0.14, 0);
  const left = hand({ side: -1 });
  const right = hand({ side: 1 });
  const line = thread({ r: 0.036, closed: true, steps: 220 });
  line.run([...LOOP]);
  line.position.y = 0.62;
  const heads = [-1, 1].map((s) => {
    const p = person({ tone: s < 0 ? ROLE.doctor : ROLE.nurse, size: 0.92 }).mask();
    p.position.set(s * 0.98, 0.02, -0.36);
    doing.add(p);
    return p;
  });
  doing.add(bed, child, left, right, line);
  g.add(doing);
  g.parts = { box, walls, lid, front, back, glass, rec, doing, bed, child, left, right, line, heads };

  const tip = v3();
  const way = v3();
  /** Puts a hand so that its fingertips are at `at`, reaching in from `turn` (0 from the viewer, +90° from the right), `dip` down. */
  const reach = (h, at, turn, dip, roll) => {
    h.rotation.set(-dip, turn, roll, 'YXZ');
    way.set(0, 0, -1).applyEuler(h.rotation);
    h.position.copy(at).addScaledVector(way, -0.7);
  };
  const near = v3();
  /** Draws it as `s` (HOME with a scene's changes) at second `t`. */
  g.draw = (s, t) => {
    g.position.set(s.x, s.y, s.z);
    g.rotation.set(s.rx, s.ry, s.rz);
    g.scale.setScalar(Math.max(s.s, 0.001));
    g.visible = s.s > 0.004;

    // The walls close round the work: they come from wide and far.
    const b = clamp(s.box);
    box.visible = b > 0.004;
    shell.color.copy(shade).lerp(pale, clamp(s.tone));
    shell.envMapIntensity = back.material.envMapIntensity = mix(0.25, 0.6, clamp(s.tone));
    back.material.color.copy(shade).lerp(new THREE.Color(INK.mist), clamp(s.tone));
    walls.scale.set(mix(1.9, 1, b), mix(1.9, 1, b), Math.max(b, 0.02) * s.deep);
    walls.position.z = mix(d, 0, b) + (d / 2) * (1 - s.deep);
    back.position.z = d / 2 - d * s.deep + 0.04;
    // The back wall rises from the floor.
    const up = ease.io(clamp((b - 0.4) / 0.6));
    back.visible = up > 0.004;
    back.scale.y = Math.max(up, 0.001);
    back.position.y = (-(h - 0.1) / 2) * (1 - up);
    lid.visible = s.lid > 0.004 && b > 0.5;
    lid.rotation.x = -(1 - clamp(s.lid)) * 1.9;
    lid.scale.setScalar(clamp(s.lid * 3, 0.001, 1));
    glass.visible = s.glass > 0.01 && s.lid < 0.5;
    glass.material.opacity = 0.13 * s.glass * b;
    grow(rec, s.rec * (0.75 + 0.25 * wave(t, 1.6)));

    // The work. Under a lid that comes down the hands draw back: they are
    // nearer than it is.
    const hands = s.hands * (b > 0.5 ? 1 - ease.io(clamp((s.lid - 0.3) / 0.45)) : 1);
    grow(doing, s.doing);
    if (s.lid > 0.985 && b > 0.985) doing.visible = false;
    const at = (t / ROUND) % 1;
    grow(child, s.child);
    grow(bed, s.child);
    child.breathe(breath(t));
    heads.forEach((p, i) => {
      grow(p, s.heads, 0.92);
      p.lean(0.5).look(i ? -0.7 : 0.7, 0.8).bob(t, i + 3);
      p.hands([-0.34, 0.5, 0.2], [0.34, 0.5, 0.2]);
    });
    path(at, tip);
    path(at + 0.03, near);
    tip.y += 0.62;
    const [dx, dy] = [near.x - tip.x, near.y + 0.62 - tip.y];
    grow(right, hands, 1.2);
    reach(right, tip, 0.86 + dx * 1.2, 0.6 - dy * 1.3, 0.2 + dx);
    right.pose({ curl: 0.36 + 0.1 * Math.sin(at * Math.PI * 4), spread: 0.35, pinch: 0.8 });
    // The other one holds: it hardly moves.
    grow(left, hands, 1.2);
    reach(left, tip.set(-0.28, 0.47 + 0.02 * Math.sin(t * 1.1), 0.24), -0.86, 0.42 + 0.03 * Math.sin(t * 0.8), -0.2);
    left.pose({ curl: 0.3 + 0.08 * wave(t, 5), spread: 0.45, pinch: 0.15 });
    // Its tail runs behind the hand; the longer it is kept, the more of it.
    const k = clamp(s.keep);
    line.parts ??= line.children.map((m) => m.material.uniforms);
    line.ring(at, mix(0.4, 1, k), s.hands);
    return g;
  };
  // The loop is closed, so "the last bit behind the hand" wraps round.
  line.children.forEach((m) => {
    m.material.uniforms.head = { value: 0 };
    m.material.uniforms.len = { value: 1 };
    m.material.fragmentShader = m.material.fragmentShader
      .replace('uniform float a,b,k,alpha,tail;', 'uniform float head,len,k,alpha;')
      .replace(/float w=.*?; float f/, 'float back=mod(head-vU,1.); float w=(1.-smoothstep(len*.35,len+.0001,back)); w=mix(w,max(w,.5+.5*step(back,.001)),step(.999,len)); float f')
      .replace('mix(c1,c2,smoothstep(0.,1.,vU))', 'mix(c2,c1,smoothstep(0.,max(len,.3),back))');
  });
  line.ring = (head, len, k) => {
    line.children.forEach((m) => {
      m.material.uniforms.head.value = head;
      m.material.uniforms.len.value = len;
      m.material.uniforms.k.value = k;
    });
    line.visible = k > 0.004;
  };
  return g;
}

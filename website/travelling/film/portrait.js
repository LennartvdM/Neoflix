/**
 * portrait.js — the great doctors of the house, on the wall of a corridor
 *
 * The owner, 2026-12-24: "Corridor should have porttraits on the wall occasionally with famous
 * doctors that look identical", and "Names are too kuch detail". So: one portrait, over and over, each in its own
 * frame, and nothing that says who it is. "They all either wear caps, masks. Or both", "Varying the ysual
 * colours buth muted": that is all there is to tell them apart by, and it is no help. The one place
 * where a copy has to look like a copy (compare ties.js).
 *
 * They are paintings ("Theres too much 3d so posterize it but tastefully cell shading"): the same figure as
 * everybody, pressed flat, and its roundness is painted, in three clean tones (`paint`). The hall lights a painting as
 * the flat thing it is; only the frame is really there.
 *
 * `WALLS`: what hangs together. One geometry each, round its middle, its back against z = 0; for `paint` only.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, clay, person, slab } from './kit.js';
import { bake, together } from './scenes/changed-bits.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const [WIDE, TALL] = [0.54, 0.7];
const EDGE = 0.055; // of the frame
const APART = 0.585;
/** Hung there long ago. */
const muted = (color) => new THREE.Color(color).lerp(new THREE.Color('#8593bf'), 0.5);

let around = null; // the frame: of all of them the same (the canvas goes with who is on it)
const flat = (o) => {
  const geo = bake(o).geometry;
  geo.setAttribute('round', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
  return geo;
};
function portrait({ tone, cap = false, mask = false }) {
  const at = (o, x, y, z) => {
    o.position.set(x, y, z);
    return o;
  };
  const [frame, canvas] = [clay('#f3f6fd'), clay(muted(tone).lerp(new THREE.Color(INK.slate), 0.62))];
  const bar = (w, h, x, y) => at(slab(w, h, 0.06, frame, { r: 0.022, many: true }), x, y, 0.03);
  const [x, y] = [(WIDE - EDGE) / 2, (TALL - EDGE) / 2];
  const who = person({ tone: muted(tone) });
  who.look(0.42, 0.02);
  if (mask) {
    who.mask();
    const { color } = who.parts.mask.material;
    color.copy(muted(color));
  }
  // (Head and shoulders: their hands stay out of it.)
  [who.parts.left, who.parts.right, !cap && who.parts.cap].forEach((o) => o && o.removeFromParent());
  who.scale.setScalar(0.4);
  const painted = bake(together(who)).geometry;
  painted.deleteAttribute('string'); // (no line round a painting)
  const { position, normal } = painted.attributes;
  // `round`: which way it faced, for the painter. From here on it is as flat as its canvas.
  painted.setAttribute('round', normal.clone());
  // Head, cap and mask are one ball to them: one shadow over all of it, without the pleats.
  const middle = who.parts.head.position.clone().multiplyScalar(0.4);
  const [neck, p] = [middle.y - HEAD.r * 0.4, new THREE.Vector3()];
  for (let i = 0; i < position.count; i += 1) {
    if (position.getY(i) > neck) painted.attributes.round.setXYZ(i, ...p.fromBufferAttribute(position, i).sub(middle).normalize());
    position.setXYZ(i, position.getX(i), position.getY(i) - y + 0.02, 0.028 + position.getZ(i) * 0.05);
    normal.setXYZ(i, 0, 0, 1);
  }
  const behind = flat(together(at(slab(WIDE - EDGE, TALL - EDGE, 0.02, canvas, { r: 0.005, many: true }), 0, 0, 0.01)));
  around ??= flat(together(bar(WIDE, EDGE, 0, y), bar(WIDE, EDGE, 0, -y), bar(EDGE, TALL, x, 0), bar(EDGE, TALL, -x, 0)));
  return mergeGeometries([behind, around, painted]);
}

const [cap, mask] = [true, true];
const WALLS = [
  [{ tone: ROLE.nurse, cap }, { tone: ROLE.guide, mask }, { tone: ROLE.doctor, cap, mask }],
  [{ tone: ROLE.other, cap, mask }, { tone: ROLE.doctor, cap }, { tone: INK.teal, mask }],
  [{ tone: ROLE.guide, cap, mask }],
];
export const portraits = () => WALLS.map((wall) => mergeGeometries(wall.map((one, i) => portrait(one).translate((i - (wall.length - 1) / 2) * APART, 0, 0))));

/** Three tones, with a clean edge: light from the upper left, as it goes in portraits. */
export function paint() {
  const m = clay('#ffffff', { vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 round;\nvarying vec3 vRound;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRound = round;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRound;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (dot(vRound, vRound) > 0.2) {
          float lit = dot(normalize(vRound), normalize(vec3(-0.55, 0.6, 0.62)));
          float soft = fwidth(lit) + 0.002;
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.72, 0.76, 0.88), diffuseColor.rgb, smoothstep(0.24 - soft, 0.24 + soft, lit));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.13 * smoothstep(0.9 - soft, 0.9 + soft, lit));
        }`);
  };
  return m;
}

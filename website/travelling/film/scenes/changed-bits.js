/**
 * What `changed` and `yours` share: light versions of the cast.
 *
 * `bake` melts an actor into one mesh, with fewer facets, in the pose it
 * has: a hand is eleven meshes and 14,000 triangles, baked it is one and
 * 2,000. Given two poses it can go from one to the other (`.open(k)`).
 */
import * as THREE from 'three';
import { INK, capGeometry, clay, hand, infant, mix, breath, person, rim, slab, thread, v3 } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';

/** The same shape as `geo` with fewer facets, where that is known how. */
function lighter(geo) {
  const p = geo.parameters;
  if (!p || geo.userData.asIs) return geo;
  if (geo.type === 'SphereGeometry') return new THREE.SphereGeometry(p.radius, 22, 14, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
  if (geo.type === 'CapsuleGeometry') return new THREE.CapsuleGeometry(p.radius, p.height, 4, 10);
  if (geo.type === 'LatheGeometry') return new THREE.LatheGeometry(p.points.filter((_, i) => i % 3 === 0 || i === p.points.length - 1), 26);
  return geo;
}

function melt(obj) {
  obj.updateMatrixWorld(true);
  const [pos, nor, col, idx] = [[], [], [], []];
  const [p, n, m] = [v3(), v3(), new THREE.Matrix3()];
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const geo = lighter(o.geometry);
    const { position, normal } = geo.attributes;
    const from = pos.length / 3;
    const c = o.material.color;
    m.getNormalMatrix(o.matrixWorld);
    const flip = o.matrixWorld.determinant() < 0;
    for (let i = 0; i < position.count; i += 1) {
      p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      n.fromBufferAttribute(normal, i).applyMatrix3(m).normalize();
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      col.push(c.r, c.g, c.b);
    }
    const count = geo.index ? geo.index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      const [a, b, d] = [0, 1, 2].map((k) => from + (geo.index ? geo.index.getX(i + k) : i + k));
      idx.push(a, flip ? d : b, flip ? b : d);
    }
  });
  return { pos, nor, col, idx };
}

const painted = clay('#ffffff', { vertexColors: true });

/** One mesh of `obj` as it stands; with `then` (which puts it in a second pose) also `.open(0..1)`. */
export function bake(obj, then) {
  const one = melt(obj);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(one.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(one.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(one.col, 3));
  geo.setIndex(one.idx);
  if (then) {
    then(obj);
    const two = melt(obj);
    geo.morphAttributes.position = [new THREE.Float32BufferAttribute(two.pos, 3)];
    geo.morphAttributes.normal = [new THREE.Float32BufferAttribute(two.nor, 3)];
  }
  const m = new THREE.Mesh(geo, painted);
  m.castShadow = m.receiveShadow = true;
  m.open = (k) => {
    m.morphTargetInfluences[0] = k;
    return m;
  };
  return m;
}

/** Several things as one, to bake. */
export const together = (...all) => {
  const g = new THREE.Group();
  g.add(...all);
  return g;
};

/** A small person in two pieces: the body, and a head that can still turn. `.look(x, y)`, `.lean(k)`. */
export function figure({ tone, size = 1, hands = true }) {
  const p = person({ tone });
  const { head, cap, left, right } = p.parts;
  cap.geometry = capGeometry(7, 22);
  cap.geometry.userData.asIs = true; // it is tilted: not to be made again from its points
  left.visible = right.visible = hands;
  const at = head.position.clone();
  head.removeFromParent();
  head.position.set(0, 0, 0);
  head.rotation.set(0, 0, 0);
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  if (!hands) [left, right].forEach((h) => h.removeFromParent());
  const top = bake(head);
  top.rotation.order = 'YXZ';
  g.add(bake(p), top);
  g.scale.setScalar(size);
  g.look = (x = 0, y = 0) => {
    top.position.set(Math.sin(x) * 0.05, at.y - y * 0.04, Math.cos(x) * 0.03 + y * 0.09);
    top.rotation.set(y * 0.5, x, 0);
    return g;
  };
  g.lean = (k) => {
    g.rotation.x = k * 0.3;
    return g;
  };
  return g.look();
}

/** A closed thread that is drawn round and round, like the hero's own: `.ring(head, len, k)`. */
export function ringed(line) {
  line.children.forEach(({ material: m }) => {
    m.uniforms.head = { value: 0 };
    m.uniforms.len = { value: 1 };
    m.fragmentShader = m.fragmentShader
      .replace('uniform float a,b,k,alpha,tail;', 'uniform float head,len,k,alpha;')
      .replace(/float w=.*?; float f/, 'float back=mod(head-vU,1.); float w=(1.-smoothstep(len*.35,len+.0001,back)); w=mix(w,max(w,.5+.5*step(back,.001)),step(.999,len)); float f')
      .replace('mix(c1,c2,smoothstep(0.,1.,vU))', 'mix(c2,c1,smoothstep(0.,max(len,.3),back))');
  });
  line.ring = (head, len, k) => {
    line.children.forEach(({ material: m }) => {
      m.uniforms.head.value = ((head % 1) + 1) % 1;
      m.uniforms.len.value = len;
      m.uniforms.k.value = k;
    });
    line.visible = k > 0.004;
    return line;
  };
  return line;
}

/** Puts a hand so that its fingertips are at `at` (as in hero.js). */
const way = v3();
export function reach(h, at, turn, dip, roll, long = 0.7) {
  h.rotation.set(-dip, turn, roll, 'YXZ');
  way.set(0, 0, -1).applyEuler(h.rotation);
  h.position.copy(at).addScaledVector(way, -long);
  return h;
}

/** A light copy of the recording, somebody else's: `.draw(t)`. */
export function recording({ cuff = INK.sky } = {}) {
  const { w, h, d } = BOX;
  const g = new THREE.Group();
  const back = slab(w - 0.02, h - 0.02, 0.07, clay(INK.mist), { r: 0.3 });
  back.position.z = -d / 2 + 0.04;
  const shell = bake(together(rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 }), back));
  const doing = new THREE.Group();
  doing.position.set(0, -h / 2 + 0.12, -0.2);
  const bed = slab(1.62, 0.78, 0.14, clay(INK.mist), { r: 0.3, bevel: 0.05 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.09;
  const child = infant();
  child.position.y = 0.14;
  const [left, right] = [-1, 1].map((side) => {
    const one = bake(hand({ side, cuff }).pose({ curl: 0.36, spread: 0.4, pinch: side > 0 ? 0.8 : 0.15 }));
    one.scale.setScalar(1.2);
    return one;
  });
  const line = ringed(thread({ r: 0.036, closed: true, steps: 120 }));
  line.run(Array.from({ length: 40 }, (_, i) => path(i / 40)));
  line.position.y = 0.62;
  doing.add(bed, child, left, right, line);
  g.add(shell, doing);
  const tip = v3();
  const near = v3();
  g.draw = (t) => {
    const at = (((t / ROUND) % 1) + 1) % 1;
    path(at, tip);
    path(at + 0.03, near);
    tip.y += 0.62;
    const [dx, dy] = [near.x - tip.x, near.y + 0.62 - tip.y];
    reach(right, tip, 0.86 + dx * 1.2, 0.6 - dy * 1.3, 0.2 + dx);
    reach(left, tip.set(-0.28, 0.47 + 0.02 * Math.sin(t * 1.1), 0.24), -0.86, 0.42 + 0.03 * Math.sin(t * 0.8), -0.2);
    line.ring(at, 1, 1);
    child.breathe(breath(t));
    return g;
  };
  return g;
}

/** Mixes two lists of points into `into`. */
export const between = (into, a, b, k) => into.forEach((p, i) => p.set(mix(a[i].x, b[i].x, k), mix(a[i].y, b[i].y, k), mix(a[i].z, b[i].z, k)));

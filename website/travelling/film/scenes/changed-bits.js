/**
 * What `changed` and `yours` share: light versions of the cast.
 *
 * `bake` melts an actor into one mesh, with fewer facets, in the pose it
 * has: a hand is eleven meshes and 14,000 triangles, baked it is one and
 * 2,000. Given two poses it can go from one to the other (`.open(k)`).
 */
import * as THREE from 'three';
import { GROUND, INK, capGeometry, clay, hand, mesh, mix, person, pill, stands, thread, v3 } from '../kit.js';
import { tieOf } from '../ties.js';

/** The same shape as `geo` with fewer facets, where that is known how. */
const lights = new WeakMap(); // (made once for every shape: kit.js)
function lighter(geo) {
  if (!geo.parameters || geo.userData.asIs) return geo;
  if (!lights.has(geo)) lights.set(geo, light(geo));
  return lights.get(geo);
}
function light(geo) {
  const p = geo.parameters;
  if (geo.type === 'SphereGeometry') return new THREE.SphereGeometry(p.radius, 22, 14, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
  if (geo.type === 'CapsuleGeometry') return new THREE.CapsuleGeometry(p.radius, p.height, 4, 10);
  if (geo.type === 'LatheGeometry') return new THREE.LatheGeometry(p.points.filter((_, i) => i % 3 === 0 || i === p.points.length - 1), 26);
  return geo;
}

function melt(obj) {
  obj.updateMatrixWorld(true);
  const [pos, nor, col, idx, str] = [[], [], [], [], []];
  const [p, n, m] = [v3(), v3(), new THREE.Matrix3()];
  obj.traverse((o) => {
    if (!o.isMesh || o.material === GROUND) return;
    const geo = lighter(o.geometry);
    const { position, normal, string } = geo.attributes;
    const from = pos.length / 3;
    const c = o.material.color;
    m.getNormalMatrix(o.matrixWorld);
    const flip = o.matrixWorld.determinant() < 0;
    const size = o.matrixWorld.getMaxScaleOnAxis();
    for (let i = 0; i < position.count; i += 1) {
      p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
      n.fromBufferAttribute(normal, i).applyMatrix3(m).normalize();
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
      col.push(c.r, c.g, c.b);
      str.push((string?.getX(i) ?? 0) * size, (string?.getY(i) ?? 0) * size, string?.getZ(i) ?? 0); // (outline.js)
    }
    const count = geo.index ? geo.index.count : position.count;
    for (let i = 0; i < count; i += 3) {
      const [a, b, d] = [0, 1, 2].map((k) => from + (geo.index ? geo.index.getX(i + k) : i + k));
      idx.push(a, flip ? d : b, flip ? b : d);
    }
  });
  return { pos, nor, col, idx, str };
}

const painted = clay('#ffffff', { vertexColors: true });

/** One mesh of `obj` as it stands; with `then` (which puts it in a second pose) also `.open(0..1)`. */
export function bake(obj, then) {
  const one = melt(obj);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(one.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(one.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(one.col, 3));
  if (one.str.some(Boolean)) geo.setAttribute('string', new THREE.Float32BufferAttribute(one.str, 3));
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

/** A basin on a foot, with its tap: 0.36 to either side, its edge at 0.62. */
export function water() {
  const bowl = mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.4], [0.2, 0.42], [0.33, 0.52], [0.36, 0.62], [0.33, 0.625], [0.27, 0.54], [0.14, 0.48], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 40), clay('#ffffff'));
  const foot = mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.42, 28), clay(INK.sky));
  foot.position.y = 0.21;
  const pipe = pill(0.034, 0.52, clay(INK.slate));
  pipe.position.set(0, 0.72, -0.34);
  const bend = mesh(new THREE.TorusGeometry(0.13, 0.034, 12, 24, Math.PI), clay(INK.slate));
  bend.rotation.y = Math.PI / 2;
  bend.position.set(0, 0.98, -0.21);
  return together(bowl, foot, pipe, bend);
}

/** A small person in two pieces: the body, and a head that can still turn. `.look(x, y)`, `.lean(k)`. `pose(p)`: what they wear and hold. */
export function figure({ tone, size = 1, hands = true, pose = null }) {
  const p = person({ tone });
  pose?.(p);
  const { head, cap, left, right } = p.parts;

  cap.geometry = capGeometry(7, 22, tieOf(tone));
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
  g.userData.figure = top.userData.head = true; // (for scripts/travelling-heads.mjs)
  g.add(bake(p), top);
  stands(g);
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

/** Mixes two lists of points into `into`. */
export const between = (into, a, b, k) => into.forEach((p, i) => p.set(mix(a[i].x, b[i].x, k), mix(a[i].y, b[i].y, k), mix(a[i].z, b[i].z, k)));

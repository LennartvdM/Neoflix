/**
 * gate.js — the gate a recording has to go through, and what the two
 * scenes that turn on it (`family`, `staff`) share.
 *
 * A slim porcelain arch with a curtain of light in it: fine strands from
 * the arch to the floor and a breath of mist between them. Through it the
 * recording is there, but veiled. Where somebody's yes touches it a ring
 * runs over the strands, and they part.
 *
 * Everything is drawn from plain numbers (`GATE` with a scene's changes),
 * so two arrangements can be blended (`blend`) and nothing pops.
 */
import * as THREE from 'three';
import { INK, clay, ease, mesh, motes, clamp, mix, seg, rnd, v3 } from '../kit.js';
import { BOX, path } from '../hero.js';

/** The recording as it travels here: a little smaller, so that it fits through. */
export const SMALL = { s: 0.8, y: 1.13 };
/** Half the opening, where the curve begins, how high it goes on, how square it is. */
const OPENING = { a: 1.6, foot: 1.0, b: 1.6, n: 2.6 };

export const GATE = {
  x: 0, z: 0.35, ry: 0, s: 1,
  up: 0, // 0 in the floor, 1 standing
  fall: 0, // 1 laid down flat, toward the viewer
  open: 0, // the curtain: 1 drawn aside
  light: 1, // the curtain: how much of it there is
  a: { x: 0, y: 1.2, p: 0, k: 0 }, // a ring over the curtain: from where, how far (0..1), how bright
  b: { x: 0, y: 1.2, p: 0, k: 0 },
};
/** A ring that starts at second `at` of `t`. */
export const ring = (t, at, x, y, long = 2.2) => {
  const p = clamp((t - at) / long);
  return { x, y, p, k: Math.sin(Math.PI * Math.sqrt(p)) };
};

const top = ({ a, foot, b, n }, x) => foot + b * (1 - clamp(Math.abs(x) / a) ** n) ** (1 / n);
/** The outline of an opening, `more` wider all round, from foot to foot. */
function outline({ a, foot, b, n }, more, steps = 56) {
  const pts = [[a + more, 0]];
  for (let i = 0; i <= steps; i += 1) {
    const w = (i / steps) * Math.PI;
    const [c, s] = [Math.cos(w), Math.sin(w)];
    pts.push([Math.sign(c) * (a + more) * Math.abs(c) ** (2 / n), foot + (b + more) * s ** (2 / n)]);
  }
  pts.push([-a - more, 0]);
  return pts.map(([x, y]) => new THREE.Vector2(x, y));
}

/** What is under the floor is not there: things rise out of it. */
export function rising(material) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vHigh;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHigh=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vHigh;\nvoid main() {\nif(vHigh<.004) discard;');
  };
  return material;
}

/** The arch alone. */
export function arch(opening = OPENING, thick = 0.15, deep = 0.42) {
  const bevel = 0.05;
  const shape = new THREE.Shape([...outline(opening, thick - bevel), ...outline(opening, bevel).reverse()]);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: deep - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  geo.translate(0, 0, -deep / 2 + bevel);
  // Smooth round the bend: the facets of the outline must not show.
  return mesh(geo, rising(clay('#f1f5fc')));
}

const RINGS = `
  uniform vec4 wa, wb;
  float lit(vec2 p){ float d1=(distance(p,wa.xy)-wa.z*4.2)/.34; float d2=(distance(p,wb.xy)-wb.z*4.2)/.34; return wa.w*exp(-d1*d1)+wb.w*exp(-d2*d2); }`;
const PART = `
  uniform float open;
  float parted(float v){ float k=clamp(open*1.45-.45*(1.-v)*step(.0001,open),0.,1.); return k*k*(3.-2.*k); }`;

function curtain(opening, count) {
  const uniforms = {
    open: { value: 0 }, light: { value: 1 }, clock: { value: 0 },
    wa: { value: new THREE.Vector4() }, wb: { value: new THREE.Vector4() },
    c1: { value: new THREE.Color(INK.iris) }, c2: { value: new THREE.Color(INK.mint) }, c3: { value: new THREE.Color('#ffffff') },
    form: { value: new THREE.Vector4(opening.a, opening.foot, opening.b, opening.n) },
  };
  const g = new THREE.Group();
  const [rows, sides] = [15, 5];
  const [at, turn, index] = [[], [], []];
  for (let i = 0; i < count; i += 1) {
    const x = (((i + 0.5) / count) * 2 - 1) * (opening.a - 0.02);
    const from = at.length / 3;
    for (let r = 0; r <= rows; r += 1)
      for (let j = 0; j < sides; j += 1) {
        at.push(x, r / rows, i);
        turn.push((j / sides) * Math.PI * 2);
        if (r === rows) continue;
        const [p, q] = [from + r * sides + j, from + r * sides + ((j + 1) % sides)];
        index.push(p, p + sides, q, q, p + sides, q + sides);
      }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  geo.setAttribute('turn', new THREE.Float32BufferAttribute(turn, 1));
  geo.setIndex(index);
  const strands = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    // position is (where it hangs, 1 at the top .. 0 at the floor, which one)
    vertexShader: `attribute float turn; uniform float clock; uniform vec4 form; varying float vV, vLit, vHigh; ${RINGS} ${PART}
      void main(){ float side=position.x<0.?-1.:1.; float v=1.-position.y; float o=parted(v);
      float w=abs(position.x)/form.x; float x=side*mix(form.x*w, form.x*(.885+.1*w), o);
      float roof=form.y+form.z*pow(max(1.-pow(abs(x)/form.x,form.w),0.),1./form.w);
      vec3 p=vec3(x, roof*v+.02, .1*o*sin(position.z*2.4)+.02*(1.-v)*sin(clock*.7+position.x*3.)*(1.-o));
      vLit=lit(p.xy)*(1.-.6*o); p.z+=.1*vLit; float r=.0125*(1.+1.1*min(vLit,1.4));
      p.x+=cos(turn)*r; p.z+=sin(turn)*r; vV=v; vec4 at=modelMatrix*vec4(p,1.); vHigh=at.y; gl_Position=projectionMatrix*viewMatrix*at; }`,
    fragmentShader: `uniform float light; uniform vec3 c1,c2,c3; varying float vV, vLit, vHigh;
      void main(){ if(vHigh<.004) discard; vec3 c=mix(c2,c1,vV); c=mix(c,c2*1.08,min(vLit,1.)*.8); gl_FragColor=vec4(c, light*(.72+.28*min(vLit,1.)));
      #include <colorspace_fragment>
      }`,
  }));
  const film = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline(opening, 0.02))), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; varying float vHigh; void main(){ vP=position.xy; vec4 at=modelMatrix*vec4(position,1.); vHigh=at.y; gl_Position=projectionMatrix*viewMatrix*at; }',
    fragmentShader: `uniform float light; uniform vec4 form; uniform vec3 c2,c3; varying vec2 vP; varying float vHigh; ${RINGS} ${PART}
      void main(){ if(vHigh<.004) discard; float v=clamp(vP.y/(form.y+form.z),0.,1.); float gap=parted(v)*(form.x*.98+.3);
      float here=smoothstep(gap-.3,gap+.02,abs(vP.x)+.02*step(gap,.001)); here=mix(here,1.,step(gap,.001)); float l=min(lit(vP),1.);
      gl_FragColor=vec4(mix(c3,c2,.12+.5*l), light*here*(.3+.12*(1.-v)+.3*l));
      #include <colorspace_fragment>
      }`,
  }));
  strands.renderOrder = 5;
  film.renderOrder = 4;
  strands.frustumCulled = film.frustumCulled = false;
  g.add(film, strands);
  g.uniforms = uniforms;
  return g;
}

/** One gate. `.draw(state, clock)`, state as `GATE`. */
export function makeGate({ opening = OPENING, count = 32 } = {}) {
  const g = new THREE.Group();
  const lies = new THREE.Group();
  const frame = arch(opening);
  const light = curtain(opening, count);
  lies.add(frame, light);
  g.add(lies);
  const high = opening.foot + opening.b + 0.2;
  const u = light.uniforms;
  g.draw = (s, clock) => {
    g.visible = s.up > 0.003;
    g.position.set(s.x, 0, s.z);
    g.rotation.y = s.ry;
    g.scale.setScalar(s.s);
    lies.position.y = (s.up - 1) * mix(high, 0.3, s.fall) - 0.13 * s.fall; // laid down it is no more than a doorstep
    lies.rotation.x = s.fall * Math.PI * 0.5;
    u.open.value = clamp(s.open);
    u.light.value = clamp(s.light);
    light.visible = s.light > 0.004;
    u.clock.value = clock;
    u.wa.value.set(s.a.x, s.a.y, s.a.p, s.a.k);
    u.wb.value.set(s.b.x, s.b.y, s.b.p, s.b.k);
    return g;
  };
  return g;
}

// ── a recording that is let go of ────────────────────────────────────
/** Beads that stand where the recording stood and drift up, one by one. `.draw(box, k)`: k 0..1. */
export function makeDust(n = 230) {
  const m = motes(n, INK.iris, 0.05);
  const [w, h, d] = [BOX.w / 2 - 0.05, BOX.h / 2 - 0.05, BOX.d / 2 - 0.05];
  const spots = Array.from({ length: n }, (_, i) => {
    if (i % 4 === 0) {
      // What the thread drew.
      const p = path(i / n);
      p.y += 0.62 - 1.075 + 0.12;
      return p;
    }
    // Round the edge of the front, and of the back.
    const [per, z] = [rnd(i) * (4 * w + 4 * h), i % 4 === 1 ? -d : d];
    if (per < 2 * w) return v3(per - w, h, z);
    if (per < 4 * w) return v3(per - 3 * w, -h, z);
    if (per < 4 * w + 2 * h) return v3(w, per - 4 * w - h, z);
    return v3(-w, per - 4 * w - 3 * h, z);
  });
  m.draw = (box, k, much = 1) => {
    if (k <= 0 || k >= 1) {
      m.visible = false;
      return m;
    }
    return m.set((i, p) => {
      const spot = spots[i];
      const go = 0.24 + 0.32 * (0.6 * (0.5 - spot.y / (2 * h)) + 0.4 * rnd(i + 40)); // from the top down
      const away = clamp((k - go) / 0.44);
      p.copy(spot).multiplyScalar(SMALL.s);
      p.y += away * away * (1.5 + rnd(i + 7) * 0.7);
      p.x += Math.sin(away * 3 + i) * 0.16 * away;
      p.z += rnd(i + 3) * 0.3 * away;
      p.add(m.userData.at.set(box.x, box.y, box.z));
      return much * seg(k, 0.02, 0.16) * (1 - away) * (0.55 + rnd(i + 1) * 0.6);
    });
  };
  m.userData.at = v3();
  return m;
}
/** How large the recording still is when it is `k` gone. */
export const left = (k) => 1 - seg(k, 0.1, 0.36);

// ── arrangements ─────────────────────────────────────────────────────
/** From one arrangement (numbers, nested as you like) to another. */
export function blend(a, b, k) {
  if (k <= 0 || a === b) return a;
  if (k >= 1) return b;
  if (typeof a === 'number') return mix(a, b, k);
  if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], k));
  const o = {};
  for (const f in a) o[f] = blend(a[f], b[f], k);
  return o;
}
/** The same for a gate: if it has to stand somewhere else it goes into the floor and comes up there. */
export function blendGate(a, b, k) {
  const far = Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.s - b.s) * 2 > 0.3;
  const g = blend(a, b, k);
  if (!far || k <= 0 || k >= 1) return g;
  const at = k < 0.5 ? a : b;
  return { ...g, x: at.x, z: at.z, ry: at.ry, s: at.s, fall: at.fall, open: at.open, up: at.up * seg(Math.abs(k - 0.5), 0.02, 0.5, ease.sine) };
}

/** Someone, as numbers. */
export const ONE = { x: 0, z: 0, ry: 0, k: 1, side: 0, down: 0, lean: 0, l: [-0.4, 0.55, 0.12], r: [0.4, 0.55, 0.12] };
/** Lays a hand (`l` or `r`) of someone at a place in the room, `k` of the way. */
export function touch(who, which, x, y, z, k = 1, size = 1) {
  const [dx, dz] = [x - who.x, z - who.z];
  const [c, s] = [Math.cos(who.ry), Math.sin(who.ry)];
  const to = [(dx * c - dz * s) / size, y / size, (dx * s + dz * c) / size];
  return { ...who, [which]: who[which].map((v, i) => mix(v, to[i], k)) };
}
export function drawOne(p, s, size, clock, n, out = 0) {
  const k = clamp(s.k) * (1 - seg(out, 0, 1, ease.sine));
  p.visible = k > 0.003;
  p.scale.setScalar(Math.max(k, 0.001) * size);
  p.position.set(s.x, 0, s.z);
  p.rotation.y = s.ry;
  p.look(s.side, s.down).lean(s.lean).hands(s.l, s.r).bob(clock, n);
}
/** From the recording's own space to the room. */
export const inBox = (box, x, y, z, out = v3()) => {
  const [c, s] = [Math.cos(box.ry), Math.sin(box.ry)];
  return out.set(box.x + (x * c + z * s) * box.s, box.y + y * box.s, box.z + (z * c - x * s) * box.s);
};
/** `out` comes eased in and out; this is how far the leaving really is, 0..1, to give each its own part of it. */
export const leaving = (out) => (out < 0.5 ? Math.cbrt(out / 4) : 1 - Math.cbrt(2 * (1 - out)) / 2);
/** Seconds since a visitor came back to a scene from the other side: what stands there still has to come up. Long ago otherwise. */
export const back = (t, entered) => (t - entered > 0.5 ? entered : 99);
/** Seconds a passage from one unit to another takes (a scene's `turn`), and how far into it the new round begins. */
export const TURN = 2.1;
const LEAD = 1.1;
/**
 * Where a unit's round is: second of it, and which one. A round begins when
 * the place is reached, or, for a unit one steps to, during the passage.
 * `since` as the stage gives it; it starts at 60% of the journey, or a
 * minute ahead, for the unit one arrives at.
 */
export function round(t, since, journey, every, lead = LEAD) {
  const arrived = Math.min(Math.abs(t - journey * 0.6 - since), Math.abs(t - journey + 60 - since)) < 1e-3 || t < journey * 0.6;
  const p = Math.max(arrived ? t - journey : since - lead, 0);
  return [p % every, Math.floor(p / every)];
}

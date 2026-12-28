/**
 * office.js — their own desk, high over the city (the owner, 2026-12-22:
 * "his own secluded and comfortable desk (overlooking the city)").
 *
 * One set for four scenes: they come to it with the recording (`desk`), draw
 * on the board and note down what they see (`notes`), a
 * colleague comes by (`peer`), and they leave with it (`plan`); it must not
 * be gone before they are. It is day (the owner: the night view was
 * distracting), and the board is empty until they draw on it.
 * Where the corridor opens, this place has a window instead of nothing.
 *
 *   const room = office(scene)
 *   room.take(group)
 *   room.draw({ at, chair: { x, z, turn }, ink, more, pen, clock })   at: how far off, along x; ink: how much is drawn on the board;
 *                                                                     more: what a colleague asked about, over it; pen: where that is
 *                                                                     guest: the colleague who is there too: { x, y, z, turn, … }
 *                                                                     grip: 0 it lies on the ledge … 1 held; spin: turned in the air
 *                                                                     fades: how much of what is on the board is there at all (1)
 *                                                                     cup: { x, y, z, pitch, turn, warm, level, held }: where their coffee is, by its middle;
 *                                                                     without one it stays where it was put (or goes there, if somebody had it in their hand)
 *                                                                     other: the same, of the cup for whoever comes by: it stands beside the machine until somebody has it
 *                                                                     pours: how hard the machine by the window is running; both: into two of them
 *   room.serves(clock)                                                 since then there is fresh coffee in both of them (room.served(): is there)
 *   room.mark(k, out)                                                 where on the board the pen is, in the room
 *   room.onBoard(x, y, out)                                           any place on it; room.ledge(out): where the pen lies
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clamp, clay, glow, grow, hoop, mesh, mix, seg, person, pill, rnd, slab, thread, v3 } from './kit.js';
import { gives } from './notice.js';
import { writable } from './writes.js';
import { wide } from './acting.js';
import { path } from './hero.js';

export const DESK = { x: -0.45, y: 0.55, z: -1.3 };
/** The screen, once it stands on it. */
export const MONITOR = { x: DESK.x, y: DESK.y + 0.86, z: DESK.z - 0.1, rx: 0, ry: 0.06, rz: 0, s: 0.76 };
/** Where they sit: beside it, so that we can see what they see. */
export const SEAT = { x: 1.25, y: 0.22, z: 0.05, turn: 3.98 };
export const PAD = { x: 0.98, y: DESK.y + 0.06, z: DESK.z + 0.36 };
export const BOARD = { x: 2.95, y: 1.72, z: -0.75, turn: -0.5, w: 1.9, h: 1.55 };
const LEDGE = { x: -0.5, y: -BOARD.h / 2 + 0.03, z: 0.11 };
const DRAWN = { x: 0.02, y: -0.02, sx: 1.05, sy: 1.25 }; // the way the hand goes, on the board
/** The part of it that is wrong in the first drawing (`notes`), and that the colleague does not get (`peer`), of the way round. */
export const MISSED = [0.5, 0.97];
/**
 * The first drawing (the owner, 2026-12-22: "His first drawing on the
 * whiteboard should be flawed"; and of a version with one bend the wrong way:
 * "too subtly wrong. First ideas are more convoluted so he probably has an
 * awkward extra loop added"). The one half is right. In the other there is a
 * loop that hangs there and is of no use, and then the end goes up and round,
 * and never crosses itself.
 */
const DETOUR = new THREE.CatmullRomCurve3(
  [path(MISSED[0]), ...[[-0.18, 0.29], [-0.32, 0.26], [-0.42, 0.1], [-0.4, -0.1], [-0.27, -0.18], [-0.15, -0.08], [-0.21, 0.09], [-0.4, 0.2], [-0.62, 0.25], [-0.76, 0.38], [-0.68, 0.53], [-0.48, 0.53], [-0.32, 0.4]].map(([x, y]) => v3(x, y, 0.2)), path(MISSED[1])],
  false,
  'catmullrom',
  0.5
);
const almost = (k, out) => {
  const s = (k - MISSED[0]) / (MISSED[1] - MISSED[0]);
  return s <= 0 || s >= 1 ? path(k, out) : DETOUR.getPoint(s, out);
};
/** And the second (`peer`): the way it goes, with that end opened up, so that one sees it cross itself. */
const crosses = (k, out) => {
  path(k, out);
  const s = (k - MISSED[0]) / (MISSED[1] - MISSED[0]);
  if (s <= 0 || s >= 1) return out;
  const w = seg(s, 0, 0.4) * (1 - seg(s, 0.6, 1));
  const [x, y] = [-0.26, 0.245]; // where it crosses
  const end = path(0.72);
  const long = Math.hypot(end.x - x, end.y - y);
  const [ux, uy] = [(end.x - x) / long, (end.y - y) / long];
  const along = ((out.x - x) * ux + (out.y - y) * uy) * (1 + 0.08 * w);
  const aside = ((out.y - y) * ux - (out.x - x) * uy) * (1 + 1.8 * w);
  out.x = x + along * ux - aside * uy;
  out.y = y + along * uy + aside * ux;
  return out;
};
export { almost, crosses };
/** Where their coffee stands, by the middle of the cup: on the desk, on the sill, in the machine; and what makes that go. */
export const CUP = { desk: [0.6, DESK.y + 0.1, -0.87], guest: [-1.62, DESK.y + 0.1, -0.92], spare: [0.24, DESK.y + 0.1, -0.86], shelf: [0.9, 0.6, -5.5], sill: [-3.27, 0.67, -6.24], tray: [1.68, 0.6, -5.5], button: [2.02, 1.27, -5.2] };
export const WALL = { z: -6.6, half: 5.5, sill: 0.5, head: 5.3, top: 7.9 };

/** Only through the window: the floor of the film is glass, and there is no city under it. */
const THROUGH = `varying vec3 vP; void through(){ float k=(modelMatrixZ-cameraPosition.z)/(vP.z-cameraPosition.z); vec3 o=mix(cameraPosition,vP,k); if(o.y<${WALL.sill.toFixed(2)}||o.y>${(WALL.head + 0.1).toFixed(2)}||abs(o.x-modelMatrixX)>${WALL.half.toFixed(2)}) discard; }`
  .replace('modelMatrixZ', `(${WALL.z.toFixed(1)})`)
  .replace('modelMatrixX', 'midst');
/** The sky and what stands under it: flat colours, paler the further off. No light falls on it; it has its own. */
function city() {
  const g = new THREE.Group();
  const pale = { value: new THREE.Color('#eef5fd') };
  const midst = { value: 0 }; // how far off the window is, along x
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(76, 44), new THREE.ShaderMaterial({
    uniforms: { pale, midst, high: { value: new THREE.Color('#a8cdf6') } },
    vertexShader: 'varying float vY; varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vY=vP.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float midst; ${THROUGH} uniform vec3 pale,high; varying float vY; void main(){ through(); gl_FragColor=vec4(mix(pale,high,smoothstep(1.,19.,vY)),1.);
        #include <colorspace_fragment>
      }`,
  }));
  sky.position.set(0, 4, -64);
  const N = 190;
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({
    uniforms: { pale, midst, near: { value: new THREE.Color('#b3c6ea') }, lit: { value: new THREE.Color('#d3e3f8') } },
    vertexShader: `varying vec3 vL,vN,vP; varying float vFar,vS; void main(){
      vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vL=(position+.5)*s; vN=normal; vP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      vS=fract(sin(instanceMatrix[3].x*12.99+instanceMatrix[3].z*7.23)*437.58); vFar=smoothstep(-20.,-62.,instanceMatrix[3].z);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float midst; ${THROUGH} uniform vec3 pale,near,lit; varying vec3 vL,vN; varying float vFar,vS;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+vS*91.)*4375.5); }
      void main(){
        through();
        vec3 c=mix(near,pale,.12+.78*vFar); c*=vN.y>.5?1.08:abs(vN.x)>.5?.9:1.;
        if(vN.y<.5){ vec2 u=vec2(abs(vN.x)>.5?vL.z:vL.x,vL.y)/vec2(.62,.8); vec2 f=fract(u); vec2 w=fwidth(u);
          vec2 m=smoothstep(vec2(.26)-w,vec2(.26)+w,f)*(1.-smoothstep(vec2(.74)-w,vec2(.74)+w,f));
          // By day a window is only a little lighter or darker than the wall.
          c=mix(c,mix(near*.94,lit,step(.5,hash(floor(u)))),m.x*m.y*.5*(1.-.7*vFar)); }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }), N);
  towers.frustumCulled = false;
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i += 1) {
    const far = (i / N) ** 0.8;
    const z = mix(-22, -61, far);
    const half = 7 + far * 17;
    const [w, d] = [1.5 + rnd(i + 3) * 2.2, 1.5 + rnd(i + 9) * 2];
    const tall = rnd(i * 3 + 1) > 0.93 ? 4.5 + rnd(i) * 4 : 0;
    const top = mix(-3.4, 1.2, far) + (rnd(i + 21) - 0.5) * 3 + tall;
    o.position.set((rnd(i * 7 + 2) * 2 - 1) * half, (top - 24) / 2, z);
    o.scale.set(w, top + 24, d);
    o.updateMatrix();
    towers.setMatrixAt(i, o.matrix);
  }
  const white = new THREE.MeshBasicMaterial({ color: '#f3f6ff' });
  const clouds = [[-15, 10.5, 1.1], [4, 13.2, 0.8], [17, 8.6, 1.25]].map(([x, y, s]) => {
    const c = new THREE.Group();
    [[0, 0, 1.3], [1.5, -0.2, 1], [-1.6, -0.25, 0.9], [0.7, 0.5, 0.95], [2.7, -0.45, 0.6]].forEach(([a, b, r]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), white);
      p.position.set(a, b, 0);
      p.scale.z = 0.2;
      c.add(p);
    });
    c.position.set(x, y, -62.5);
    c.scale.setScalar(s);
    g.add(c);
    return { c, x };
  });
  g.add(sky, towers);
  g.draw = (t, x) => {
    midst.value = x;
    clouds.forEach(({ c, x }) => (c.position.x = ((((x + 26 + t * 0.12) % 52) + 52) % 52) - 26));
  };
  return g;
}

/** A cup, its middle where it is; its handle is at the side of x. */
export function mugOf(tone) {
  const cup = new THREE.Group();
  cup.rotation.order = 'YXZ';
  const mug = mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.2, 28, 1, true), clay(tone, { side: THREE.DoubleSide }));
  const under = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 28), clay(tone));
  under.position.y = -0.094;
  const ear = hoop(0.05, 0.014, clay(tone));
  ear.position.set(0.11, 0, 0);
  const coffee = mesh(new THREE.CircleGeometry(0.093, 28), clay('#7f90c8'), { cast: false, take: false });
  coffee.rotation.x = -Math.PI / 2;
  cup.add(mug, under, ear, coffee);
  cup.coffee = coffee;
  return cup;
}

const made = new WeakMap();
export function office(scene) {
  if (!made.has(scene)) made.set(scene, make());
  return made.get(scene);
}

function make() {
  const g = new THREE.Group();
  const still = { cast: false, take: false };
  const at = (o, x, y, z, turn = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = turn;
    g.add(o);
    return o;
  };
  // ── the window, where the wall would be ──
  const wall = clay('#c6d2e6');
  const white = clay('#f4f7fc');
  const box = (w, h, d, m, x, y, z) => at(mesh(new THREE.BoxGeometry(w, h, d), m, still), x, y, z);
  const { z, half, sill, head, top } = WALL;
  box(half * 2, sill, 0.5, wall, 0, sill / 2, z);
  box(half * 2, top - head, 0.5, wall, 0, (top + head) / 2, z);
  box(half * 2, 0.14, 0.85, white, 0, sill, z + 0.1);
  box(half * 2, 0.16, 0.6, white, 0, head, z);
  [-1.85, 1.85].forEach((x) => box(0.13, head - sill, 0.3, white, x, (head + sill) / 2, z));
  const view = city();
  g.add(view);

  // ── what makes it theirs ──
  const rug = mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.03, 72), clay('#cdd6fa'), { cast: false });
  at(rug, 0.5, 0.012, -0.55);
  const wood = clay('#ffffff');
  const desk = slab(3.5, 1.15, 0.09, wood, { r: 0.24 });
  desk.rotation.x = -Math.PI / 2;
  desk.position.set(DESK.x + 0.2, DESK.y - 0.045, DESK.z);
  g.add(desk);
  [-1.45, 1.85].forEach((x) => at(slab(0.14, DESK.y - 0.06, 0.8, clay(INK.mist), { r: 0.06 }), DESK.x + x, (DESK.y - 0.06) / 2, DESK.z));
  const pad = slab(0.4, 0.4, 0.06, clay('#c3cdfb'), { r: 0.04, bevel: 0.01 });
  pad.rotation.set(-Math.PI / 2, 0, 0.2);
  pad.position.set(PAD.x, PAD.y - 0.03, PAD.z);
  g.add(pad);
  // Their coffee. It goes where they take it; and it steams for as long as it is warm.
  // And one for whoever comes by (`peer`): once made it is there, and it stays.
  const cups = [[INK.mint, CUP.desk, CUP.desk, 0.8], ['#aab8f4', CUP.shelf, CUP.guest, 0]].map(([tone, [x, y, z], home, level], i) => {
    const cup = mugOf(tone);
    cup.name = i ? 'other cup' : 'cup';
    g.add(cup);
    const steam = [0, 1, 2].map(() => {
      const o = ball(0.055, new THREE.MeshBasicMaterial({ color: '#ffffff' })); // (small round puffs, as a thought has)
      o.castShadow = o.receiveShadow = false;
      g.add(o);
      return o;
    });
    return { cup, steam, home, is: { x, y, z, pitch: 0, turn: 0, warm: 0, level, held: 0 }, was: null };
  });
  // Where a fresh one comes from. As large as such a thing is in an office (the owner, 2026-12-23:
  // "should be larger or it's hard to parse"): beans on top, an opening with light in it, and two spouts.
  const [mx, my, mz] = CUP.tray;
  const machine = new THREE.Group();
  const part = (w, h, d, tone, x, y, z, r = 0.05) => {
    const o = slab(w, h, d, clay(tone), { r });
    o.position.set(x, y, z);
    machine.add(o);
    return o;
  };
  const low = my - 0.1; // what the cup stands on
  part(1.06, low - 0.1, 0.56, '#f3f6fc', 0, (low - 0.1) / 2, -0.04, 0.07);
  part(0.94, 0.1, 0.56, INK.slate, 0, low - 0.05, 0, 0.03);
  part(0.42, low, 0.5, '#f3f6fc', CUP.shelf[0] - mx, low / 2, -0.04, 0.07); // beside it, for a clean cup
  part(0.94, 1.0, 0.2, INK.iris, 0, low + 0.5, -0.18, 0.1);
  [-0.385, 0.385].forEach((x) => part(0.17, 1.0, 0.46, INK.iris, x, low + 0.5, 0, 0.07));
  part(0.94, 0.42, 0.52, INK.iris, 0, low + 0.8, 0.02, 0.1);
  const lit_ = slab(0.6, 0.6, 0.02, glow('#eef6ff', 0.5), { r: 0.03 });
  lit_.position.set(0, low + 0.3, -0.06);
  const spouts = [-0.05, 0.05].map((x) => {
    const o = pill(0.028, 0.07, clay('#ffffff'));
    o.position.set(x, low + 0.56, 0.07);
    return o;
  });
  const lamp_ = glow(INK.mint, 0.2);
  const button = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 32), lamp_);
  button.rotation.x = Math.PI / 2;
  button.position.set(CUP.button[0] - mx, CUP.button[1], 0.3);
  // The beans, in glass.
  const jar = mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.3, 40), clay('#dcebfb', { transparent: true, opacity: 0.45, depthWrite: false }), still);
  jar.position.set(0, low + 1.17, -0.02);
  const beans = mesh(new THREE.CylinderGeometry(0.265, 0.215, 0.17, 40), clay(INK.slate), still);
  beans.position.set(0, low + 1.11, -0.02);
  const lid = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.045, 40), clay(INK.iris));
  lid.position.set(0, low + 1.34, -0.02);
  const streams = [0, 1].map(() => mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 10), clay('#7f90c8'), still));
  machine.add(lit_, ...spouts, button, beans, jar, lid, ...streams);
  at(gives(machine, 'hums'), mx, 0, mz - 0.07);
  // A lamp, and something that grows.
  const lamp = new THREE.Group();
  const pole = pill(0.03, 1.9, clay(INK.sky));
  pole.position.y = 1.0;
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 36), clay(INK.sky));
  foot.position.y = 0.025;
  const hood = mesh(new THREE.CylinderGeometry(0.17, 0.34, 0.4, 36), clay('#e9f1fd'), { take: false });
  hood.position.y = 2.1;
  lamp.add(pole, foot, hood);
  at(gives(lamp, 'rocks'), -3.45, 0, -1.9);
  const plant = new THREE.Group();
  const pot = mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.42, 32), clay('#ffffff'));
  pot.position.y = 0.21;
  plant.add(pot);
  const leaf = clay('#5fb3b5');
  for (let i = 0; i < 9; i += 1) {
    const l = ball(0.17, leaf);
    const a = i * 2.4;
    const up = 0.62 + (i % 5) * 0.17;
    l.scale.set(0.55, 1.7, 0.3);
    l.position.set(Math.cos(a) * (0.27 - i * 0.012), up, Math.sin(a) * 0.24);
    l.rotation.set(Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.55);
    plant.add(l);
  }
  at(gives(plant, 'sways'), 4.25, 0, -2.3);

  // ── the board: the way the hand goes, drawn once more, and what they noted ──
  const board = new THREE.Group();
  Object.assign(board, { name: 'board', userData: { wide: BOARD.w } });
  const plate = slab(BOARD.w, BOARD.h, 0.07, clay('#ffffff'), { r: 0.1 });
  const edge = slab(BOARD.w + 0.12, BOARD.h + 0.12, 0.05, clay(INK.sky), { r: 0.14 });
  edge.position.z = -0.03;
  const legs = [-0.7, 0.7].flatMap((x) => {
    const leg = pill(0.03, 1.15, clay(INK.sky));
    leg.position.set(x, -BOARD.y + 0.62, -0.06);
    const wheel = ball(0.07, clay(INK.slate));
    wheel.position.set(x, -BOARD.y + 0.07, -0.06);
    return [leg, wheel];
  });
  const drawn = thread({ r: 0.05, closed: true, steps: 90 });
  drawn.run(Array.from({ length: 48 }, (_, i) => crosses(i / 48, v3())));
  drawn.children[1].visible = false; // no glow: it is a marker
  drawn.scale.set(DRAWN.sx, DRAWN.sy, 0.03);
  drawn.position.set(DRAWN.x, DRAWN.y - 0.25 * DRAWN.sy, 0.05);
  // What they drew first: almost. A sleeve takes it off, from the left to the right.
  const attempt = thread({ r: 0.05, closed: true, steps: 220 });
  attempt.run(Array.from({ length: 130 }, (_, i) => almost(i / 130, v3())));
  attempt.children[1].visible = false;
  attempt.scale.copy(drawn.scale);
  attempt.position.copy(drawn.position);
  const sleeve = { value: -9 };
  const chalk = attempt.children[0].material;
  chalk.uniforms.sleeve = sleeve;
  chalk.vertexShader = chalk.vertexShader.replace('varying float vU;', 'varying float vU; varying vec2 vAt;').replace('vU=u;', 'vU=u; vAt=position.xy;');
  chalk.fragmentShader = chalk.fragmentShader.replace('varying float vU;', 'varying float vU; varying vec2 vAt; uniform float sleeve;').replace('void main(){', 'void main(){ if(vAt.x<sleeve+.05*sin(vAt.y*21.)) discard;');
  // What it was all about, in another colour (`peer`).
  const more = thread({ r: 0.056, from: INK.teal, to: INK.teal, steps: 60 });
  more.run(Array.from({ length: 28 }, (_, i) => crosses(mix(...MISSED, i / 27), v3())));
  more.children[1].visible = false;
  more.scale.copy(drawn.scale);
  more.position.copy(drawn.position).z += 0.012;
  const mate = person({ tone: ROLE.nurse });
  g.add(mate);
  const pen = pill(0.026, 0.2, clay(INK.teal));
  g.add(pen);
  const ledge = slab(1.0, 0.05, 0.14, clay(INK.sky), { r: 0.02, bevel: 0.01 });
  ledge.position.set(-0.35, LEDGE.y - 0.045, 0.1);
  board.add(edge, writable(plate, { w: BOARD.w, h: BOARD.h, z: 0.056 }), attempt, drawn, more, ledge, ...legs);
  at(board, BOARD.x, BOARD.y, BOARD.z, BOARD.turn);

  // ── the chair ──
  const chair = new THREE.Group();
  const seat = mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.11, 40), clay('#aab8f4'));
  seat.position.y = SEAT.y - 0.02;
  const back = slab(0.66, 0.42, 0.12, clay('#aab8f4'), { r: 0.18 });
  back.position.set(0, SEAT.y + 0.3, -0.42);
  back.rotation.x = -0.12;
  const post = pill(0.05, 0.05, clay('#ffffff'));
  post.position.y = 0.12;
  const base = mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 40), clay('#ffffff'));
  base.position.y = 0.05;
  chair.add(seat, back, post, base);
  g.add(chair);

  const e = new THREE.Euler();
  const PEN = v3(0.05, 0.06, 0.08);
  const lies = v3();
  const lying = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, BOARD.turn, Math.PI / 2, 'YXZ'));
  const inHand = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9, 0, 0.5));
  const turned = new THREE.Quaternion();
  const across = v3(0, 0, 1);
  const put = (o) => o.applyEuler(e.set(0, BOARD.turn, 0)).add(v3(BOARD.x, BOARD.y, BOARD.z));
  // Whoever comes in takes the chair from where it was.
  const sat = { x: SEAT.x, z: SEAT.z, turn: SEAT.turn, from: null, since: 0 };
  let shown = { ink: 0, right: 0 };
  let before = null; // what was on the board when somebody took over
  // The cup is somewhere, whoever is on. In between two scenes it goes over; or, if that is far, it is gone here and there it is.
  let fresh = null; // since when there is coffee in both of them
  return {
    group: g,
    take(group) {
      if (g.parent === group) return;
      group.add(g);
      sat.from = { x: sat.x, z: sat.z, turn: sat.turn };
      sat.since = null;
      cups.forEach((o) => (o.was = { ...o.is }));
      before = { ...shown };
    },
    /** Where the coffee is, and how warm. */
    cup: () => ({ ...cups[0].is }),
    serves: (clock) => (fresh = clock),
    served: () => fresh != null,
    holds: (group) => g.parent === group,
    onBoard: (x, y, out) => put(out.set(x, y, 0.06)),
    ledge: (out) => put(out.set(LEDGE.x, LEDGE.y, LEDGE.z)),
    /** Where on the board the pen is, `k` of the way round; `first`: of the first drawing. */
    mark(k, out, first_ = false) {
      (first_ ? almost : crosses)(k, out);
      return put(out.set(out.x * DRAWN.sx + DRAWN.x, (out.y - 0.25) * DRAWN.sy + DRAWN.y, 0.09));
    },
    /** How much of the first one was drawn, when last seen. */
    drawn: () => shown.ink,
    /** Where the sleeve is, `k` of the way over the board: to and fro, and up and down. */
    wipes: (k, out) => put(out.set(mix(-0.85, 0.85, k), 0.02 + 0.3 * Math.cos(k * Math.PI * 5), 0.12)),
    draw({ at: x = 0, chair: c = SEAT, ink = 0, right = 0, wiped = 0, pen: held = null, grip = 1, spin = 0, guest = null, fades = 1, cup: has = null, other = null, pours = 0, both = 0, clock }) {
      shown = { ink: ink * (wiped < 1 ? 1 : 0), right };
      if (guest) {
        const { x: gx, y = 0, z, turn, roll = 0, look = 0, down = 0.05, lean = 0.1, left = [-0.38, 0.6, 0.18], right = [0.38, 0.6, 0.18], size = 1, tall = 1 } = guest;
        mate.position.set(gx, y, z);
        mate.rotation.set(0, turn, roll);
        mate.look(look, down).lean(lean).hands(left, right).bob(clock, 6);
        grow(mate, size);
        mate.scale.multiply(v3(wide(tall), tall, wide(tall)));
      } else mate.visible = false;
      g.visible = Math.abs(x) < 15;
      if (!g.visible) return;
      g.position.x = x;
      view.draw(clock, x + (g.parent?.position.x || 0));
      const first = sat.since == null;
      sat.since ??= clock;
      const came = sat.from ? Math.min((clock - sat.since) / 0.6, 1) : 1;
      const soft = came * came * (3 - 2 * came);
      const f = sat.from || c;
      Object.assign(sat, { x: mix(f.x, c.x, soft), z: mix(f.z, c.z, soft), turn: f.turn + Math.atan2(Math.sin(c.turn - f.turn), Math.cos(c.turn - f.turn)) * soft });
      if (came >= 1) sat.from = null;
      chair.position.set(sat.x, 0, sat.z);
      chair.rotation.y = sat.turn;
      // Who goes back to before the second drawing finds the first: the one goes, the other comes.
      const back_ = came < 1 && before && before.right > 0.9 && right === 0 ? soft : 1;
      if (came >= 1) before = null;
      sleeve.value = wiped > 0 ? (mix(-0.85, 0.85, wiped) - DRAWN.x) / DRAWN.sx : -9;
      attempt.show(0, ink, ink > 0.004 && wiped < 1 ? fades * back_ : 0, 0);
      const second = back_ < 1 ? 1 : right;
      const k = clamp((second - MISSED[0]) / (MISSED[1] - MISSED[0]));
      drawn.show(0, second, second > 0.004 ? (back_ < 1 ? 1 - back_ : fades) : 0, 0);
      plate.userData.writes.full = attempt.visible || drawn.visible;
      more.show(0, k, k > 0.004 ? (back_ < 1 ? 1 - back_ : fades) : 0, 0);
      put(lies.set(LEDGE.x, LEDGE.y, LEDGE.z));
      const holds = held ? grip : 0;
      pen.position.copy(lies);
      if (held) pen.position.lerp(lies.copy(held).add(PEN), holds);
      pen.position.y += spin * 0.9;
      pen.quaternion.slerpQuaternions(lying, inHand, holds).multiply(turned.setFromAxisAngle(across, (1 - holds) * (spin > 0 ? Math.PI * 6 : 0)));
      // ── the coffee ──
      const cools = fresh == null ? null : { warm: clamp(1 - (clock - fresh) / 90), level: Math.max(0.35, 0.95 - (clock - fresh) / 160) };
      cups.forEach((o, n) => {
        const { cup, steam, is, home } = o;
        const given = n ? other : has;
        const goes = given || (o.was?.held || is.held ? { ...is, x: home[0], y: home[1], z: home[2], pitch: 0, held: 0 } : is);
        const far = o.was ? Math.hypot(goes.x - o.was.x, goes.y - o.was.y, goes.z - o.was.z) : 0;
        if (first && far < 0.25) o.was = null; // whoever takes over goes on from there
        let size = 1;
        if (o.was && came < 1 && far > 0.02) {
          if (far > 0.9) {
            size = Math.abs(1 - 2 * soft);
            Object.assign(is, soft < 0.5 ? o.was : goes);
          } else for (const f in is) is[f] = mix(o.was[f] ?? 0, goes[f] ?? 0, soft);
        } else Object.assign(is, goes);
        if (came >= 1) o.was = null;
        if (cools && given?.warm == null) Object.assign(is, cools);
        grow(cup, size);
        cup.position.set(is.x, is.y, is.z);
        cup.rotation.set(is.pitch, is.turn, 0);
        const { coffee } = cup;
        coffee.position.y = mix(-0.085, 0.075, is.level);
        coffee.scale.setScalar(mix(0.9, 1.02, is.level));
        coffee.visible = is.level > 0.02 && Math.abs(is.pitch) < 0.7;
        // In a hand it is right before a face, and there the puffs are spots on it: it steams where it stands.
        const stands = clamp(1 - 2 * is.held);
        steam.forEach((puff, i) => {
          const k = ((((clock * 0.28 + i / 3 + n * 0.17) % 1) + 1) % 1);
          puff.position.set(is.x + 0.05 * Math.sin(clock * 1.2 + i * 2 + n), is.y + 0.13 + k * 0.42, is.z);
          grow(puff, Math.sin(Math.PI * k) * (0.55 + 0.45 * k), is.warm * size * stands);
        });
      });
      streams.forEach((o, i) => {
        o.visible = pours > 0.02 && (both || !i);
        o.scale.set(pours, 0.42, pours);
        o.position.set(both ? (i ? 0.06 : -0.06) : 0, my + 0.13, 0.07);
      });
      lamp_.emissiveIntensity = 0.2 + 0.8 * clamp(pours * 2);
    },
  };
}
export const BOARD_TURN = Math.atan2(BOARD.x - SEAT.x - 0.55, BOARD.z - SEAT.z) + Math.PI * 2;

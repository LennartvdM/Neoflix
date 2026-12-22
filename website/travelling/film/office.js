/**
 * office.js — their own desk, high over the city (the owner, 2026-12-22:
 * "his own secluded and comfortable desk (overlooking the city)").
 *
 * One set for two scenes: they come to it with the recording (`desk`) and
 * leave with it (`together`), and it must not be gone before they are.
 * Where the corridor opens, this place has a window instead of nothing.
 *
 *   const room = office(scene)
 *   room.take(group)
 *   room.draw({ at, chair: { x, z, turn }, noted, clock })   at: how far off, along x; noted: slips on the board (0..3)
 *   room.slip(i, out)                                        where on the board the i-th hangs, in the room
 */
import * as THREE from 'three';
import { INK, ball, clay, glow, mesh, mix, pill, rnd, slab, thread, v3 } from './kit.js';
import { path } from './hero.js';
import { NOTES, note } from './headcam.js';

export const DESK = { x: -0.45, y: 0.8, z: -1.3 };
/** The screen, once it stands on it. */
export const MONITOR = { x: DESK.x, y: DESK.y + 0.86, z: DESK.z - 0.1, rx: 0, ry: 0.06, rz: 0, s: 0.76 };
/** Where they sit: beside it, so that we can see what they see. */
export const SEAT = { x: 1.25, y: 0.3, z: 0.05, turn: 3.98 };
export const PAD = { x: 0.98, y: DESK.y + 0.06, z: DESK.z + 0.36 };
const BOARD = { x: 2.95, y: 1.95, z: -0.75, turn: -0.5, w: 1.9, h: 1.55 };
const SLIPS = [[-0.6, -0.36], [-0.12, -0.42], [0.42, -0.34]];
const WALL = { z: -6.6, half: 5.5, sill: 0.75, head: 5.3, top: 7.9 };

/** Only through the window: the floor of the film is glass, and there is no city under it. */
const THROUGH = `varying vec3 vP; void through(){ float k=(modelMatrixZ-cameraPosition.z)/(vP.z-cameraPosition.z); vec3 o=mix(cameraPosition,vP,k); if(o.y<${WALL.sill.toFixed(2)}||o.y>${(WALL.head + 0.1).toFixed(2)}||abs(o.x-modelMatrixX)>${WALL.half.toFixed(2)}) discard; }`
  .replace('modelMatrixZ', `(${WALL.z.toFixed(1)})`)
  .replace('modelMatrixX', 'midst');
/** The sky and what stands under it: flat colours, paler the further off. No light falls on it; it has its own. */
function city() {
  const g = new THREE.Group();
  const pale = { value: new THREE.Color('#dfe7fb') };
  const midst = { value: 0 }; // how far off the window is, along x
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(76, 44), new THREE.ShaderMaterial({
    uniforms: { pale, midst, high: { value: new THREE.Color('#93a8ea') } },
    vertexShader: 'varying float vY; varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vY=vP.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float midst; ${THROUGH} uniform vec3 pale,high; varying float vY; void main(){ through(); gl_FragColor=vec4(mix(pale,high,smoothstep(1.,19.,vY)),1.);
        #include <colorspace_fragment>
      }`,
  }));
  sky.position.set(0, 4, -64);
  const clock = { value: 0 };
  const N = 190;
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({
    uniforms: { pale, midst, clock, near: { value: new THREE.Color('#6b80cf') }, lit: { value: new THREE.Color('#f3fbff') } },
    vertexShader: `varying vec3 vL,vN,vP; varying float vFar,vS; void main(){
      vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vL=(position+.5)*s; vN=normal; vP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      vS=fract(sin(instanceMatrix[3].x*12.99+instanceMatrix[3].z*7.23)*437.58); vFar=smoothstep(-20.,-62.,instanceMatrix[3].z);
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float midst; ${THROUGH} uniform vec3 pale,near,lit; uniform float clock; varying vec3 vL,vN; varying float vFar,vS;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+vS*91.)*4375.5); }
      void main(){
        through();
        vec3 c=mix(near,pale,.12+.78*vFar); c*=vN.y>.5?1.08:abs(vN.x)>.5?.9:1.;
        if(vN.y<.5){ vec2 u=vec2(abs(vN.x)>.5?vL.z:vL.x,vL.y)/vec2(.62,.8); vec2 f=fract(u); vec2 w=fwidth(u);
          vec2 m=smoothstep(vec2(.26)-w,vec2(.26)+w,f)*(1.-smoothstep(vec2(.74)-w,vec2(.74)+w,f));
          // Here and there a light goes on, and off.
          float on=smoothstep(.62,.66,hash(floor(u))+.07*sin(clock*.25+hash(floor(u)+3.)*40.));
          c=mix(c,mix(lit,pale,.35*vFar),m.x*m.y*(.16+.74*on)*(1.-.45*vFar)); }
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
    clock.value = t;
    clouds.forEach(({ c, x }) => (c.position.x = ((((x + 26 + t * 0.12) % 52) + 52) % 52) - 26));
  };
  return g;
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
  const mug = mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.2, 28), clay(INK.mint));
  at(mug, DESK.x - 1.32, DESK.y + 0.1, DESK.z + 0.28);
  const steam = [0, 1, 2].map(() => {
    const o = ball(0.05, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }));
    o.castShadow = o.receiveShadow = false;
    g.add(o);
    return o;
  });
  // A lamp, and something that grows.
  const lamp = new THREE.Group();
  const pole = pill(0.03, 1.9, clay(INK.sky));
  pole.position.y = 1.0;
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 36), clay(INK.sky));
  foot.position.y = 0.025;
  const hood = mesh(new THREE.CylinderGeometry(0.17, 0.34, 0.4, 36), glow('#f1fbff', 0.5), { take: false });
  hood.position.y = 2.1;
  lamp.add(pole, foot, hood);
  at(lamp, -2.7, 0, -1.7);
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
  at(plant, 4.25, 0, -2.3);

  // ── the board: the way the hand goes, drawn once more, and what they noted ──
  const board = new THREE.Group();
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
  drawn.run(Array.from({ length: 32 }, (_, i) => path(i / 32)));
  drawn.children[1].visible = false; // no glow: it is a marker
  drawn.scale.set(0.78, 0.72, 0.03);
  drawn.position.set(0.05, 0.12, 0.05);
  const slips = SLIPS.map(([x, y], i) => {
    const o = note(NOTES[i].tone);
    o.position.set(x, y, 0.06);
    o.rotation.z = [0.06, -0.05, 0.04][i];
    board.add(o);
    return o;
  });
  board.add(edge, plate, drawn, ...legs);
  at(board, BOARD.x, BOARD.y, BOARD.z, BOARD.turn);

  // ── the chair ──
  const chair = new THREE.Group();
  const seat = mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.11, 40), clay('#aab8f4'));
  seat.position.y = SEAT.y - 0.02;
  const back = slab(0.72, 0.62, 0.12, clay('#aab8f4'), { r: 0.24 });
  back.position.set(0, SEAT.y + 0.5, -0.44);
  back.rotation.x = -0.12;
  const post = pill(0.05, 0.12, clay('#ffffff'));
  post.position.y = 0.17;
  const base = mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 40), clay('#ffffff'));
  base.position.y = 0.05;
  chair.add(seat, back, post, base);
  g.add(chair);

  const e = new THREE.Euler();
  return {
    group: g,
    take(group) {
      if (g.parent !== group) group.add(g);
    },
    holds: (group) => g.parent === group,
    slip(i, out) {
      return out.set(SLIPS[i][0], SLIPS[i][1], 0.09).applyEuler(e.set(0, BOARD.turn, 0)).add(v3(BOARD.x, BOARD.y, BOARD.z));
    },
    draw({ at: x = 0, chair: c = SEAT, noted = 0, clock }) {
      g.visible = Math.abs(x) < 15;
      if (!g.visible) return;
      g.position.x = x;
      view.draw(clock, x + (g.parent?.position.x || 0));
      chair.position.set(c.x, 0, c.z);
      chair.rotation.y = c.turn;
      drawn.show(0, 1, 1, 0);
      slips.forEach((o, i) => (o.visible = noted > i));
      steam.forEach((o, i) => {
        const k = ((((clock * 0.28 + i / 3) % 1) + 1) % 1);
        o.position.set(mug.position.x + 0.05 * Math.sin(clock * 1.2 + i * 2), DESK.y + 0.24 + k * 0.5, mug.position.z);
        o.scale.setScalar(0.6 + k);
        o.material.opacity = 0.5 * Math.sin(Math.PI * k);
      });
    },
  };
}
export const BOARD_TURN = Math.atan2(BOARD.x - SEAT.x - 0.55, BOARD.z - SEAT.z) + Math.PI * 2;

/**
 * headcam.js — what the camera on someone's forehead records.
 *
 * A film inside the film (the owner, 2026-12-22: "you feel you're not
 * allowed to decouple the viewport from the rails to simulate the first
 * person handheld feel"). It has its own room, its own light and its own
 * lens, and nobody steers that lens: it sits on a head. The head walks,
 * looks about, looks at its own hands.
 *
 * What it records is a picture (`target`), and where that is shown is the
 * stage's affair: first it is all there is to see, then it is on a screen
 * with people round it. It goes on being as restless as it was; it is we
 * who stand still by then.
 *
 *   const cam = headcam({ scene })
 *   cam.pane                     the picture, to hang in the real scene
 *   cam.fit(frame, ratio)        the same frame as the stage's (stage.size)
 *   cam.at(t, clock)             second t of the recording
 *   cam.show({ all, melt, ink }) all: past the edges of the screen; melt: gone; ink: still in the dark
 *   cam.roll(renderer)           records this moment
 *   cam.spot(out)                where in the picture the hand is
 */
import * as THREE from 'three';
import { INK, ROLE, clay, glow, mesh, mix, person, seg, slab, span, v3 } from './kit.js';
import { ROUND, makeHero, HOME, path } from './hero.js';
import { jumps, steps, sway } from './handheld.js';

const LENS = 64; // wide, as they are
const TABLE = { s: 0.42, y: 1.06 };
/** When, in seconds of the recording: walking, at the table, the hands come, the work goes on. */
export const TAKE = { walk: 2.3, there: 2.5, hands: 2.75, works: 3.5 };
/** From here on it goes round, as long as anyone is looking. */
const ROUNDS = { from: 6.6, every: 13 };
const EYE = 1.42;

/** One corridor, seen from in it, and the room it comes out in. */
function place() {
  const g = new THREE.Group();
  const wall = clay('#cfdcf3');
  const low = clay('#b7c4f6');
  const white = clay('#f6f9fe');
  const day = glow('#dcebff', 0.35);
  const still = { cast: false, take: false };
  const box = (w, h, d, m, x, y, z) => {
    const o = mesh(new THREE.BoxGeometry(w, h, d), m, still);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const LONG = 13;
  const [near, W, H] = [2.6, 1.75, 3.3]; // where the corridor ends, half its width, its height
  for (const side of [-1, 1]) {
    const mid = near + LONG / 2;
    box(0.3, H, LONG, wall, side * (W + 0.15), H / 2, mid);
    box(0.06, 0.8, LONG, low, side * W, 0.4, mid);
    box(0.09, 0.09, LONG, white, side * (W - 0.08), 1.0, mid);
    box(0.5, H, 0.4, white, side * (W + 0.15), H / 2, near);
    for (let i = 0; i < 4; i += 1) {
      const z = near + 1.9 + i * 3 + (side > 0 ? 1.3 : 0);
      const frame = slab(1.5, 2.5, 0.16, white, { r: 0.2 });
      const leaf = slab(1.2, 2.3, 0.2, (i + (side > 0 ? 1 : 0)) % 2 ? day : low, { r: 0.13 });
      [frame, leaf].forEach((o, n) => {
        o.castShadow = o.receiveShadow = false;
        o.rotation.y = Math.PI / 2;
        o.position.set(side * (W - 0.02), 1.25 - n * 0.05, z);
        g.add(o);
      });
    }
    // The room is wider.
    box(0.3, 4.4, 8, wall, side * 4.6, 2.2, near - 4);
    box(3, 4.4, 0.3, wall, side * (W + 1.6), 2.2, near - 0.1);
  }
  box(2 * W + 1, 0.2, LONG, white, 0, H + 0.1, near + LONG / 2);
  for (let i = 0; i < 4; i += 1) box(1.1, 0.04, 1.5, glow('#ffffff', 0.8), 0, H - 0.02, near + 1.4 + i * 3);
  box(9.4, 4.4, 0.3, wall, 0, 2.2, -4.2);
  box(9.4, 0.9, 0.36, low, 0, 0.45, -4.2);
  [-2.4, 0.2, 2.8].forEach((x) => {
    const frame = slab(2.1, 1.5, 0.2, white, { r: 0.26 });
    const pane = slab(1.8, 1.2, 0.24, day, { r: 0.18 });
    [frame, pane].forEach((o) => {
      o.castShadow = o.receiveShadow = false;
      o.position.set(x, 2.35, -4.0);
      g.add(o);
    });
  });
  const floor = mesh(new THREE.PlaneGeometry(12, 26), clay('#aebfe2'), { cast: false });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 6;
  g.add(floor);
  return g;
}

export function headcam({ scene: outer, screen }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9e4f5');
  scene.environment = outer.environment;
  scene.environmentIntensity = 0.42;
  const key = new THREE.DirectionalLight('#ffffff', 1.15);
  key.position.set(-2.2, 6, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 12 });
  key.shadow.radius = 5;
  key.shadow.blurSamples = 10;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const fill = new THREE.DirectionalLight('#dbe6ff', 0.5);
  fill.position.set(3, 2, 4);
  scene.add(new THREE.HemisphereLight('#eef4ff', '#a3b4da', 0.95), key, fill, place());

  // The table, the child, the thread and their own two hands: the same ones as always.
  const work = makeHero();
  const { left, right } = work.parts;
  // From in here the hands are on arms, and those come from your own shoulders.
  const cloth = clay(INK.iris);
  const arms = [left, right].map((h, i) => {
    h.parts.sleeve.visible = false;
    const arm = mesh(new THREE.CylinderGeometry(0.15, 0.24, 1, 28), cloth);
    const cuff = mesh(new THREE.TorusGeometry(0.15, 0.04, 14, 36), cloth);
    work.parts.doing.add(arm, cuff);
    // Where the elbow is, in the space the hands are in.
    const elbow = v3((i ? 1 : -1) * 0.46, 0.86, 0.86).sub(v3(0, TABLE.y, 0)).divideScalar(TABLE.s).sub(work.parts.doing.position);
    return { h, arm, cuff, elbow, side: i ? 1 : -1 };
  });
  const post = slab(0.26, 0.6, 0.26, clay(INK.mist), { r: 0.1 });
  post.position.y = 0.3;
  const top = slab(1.02, 0.62, 0.07, clay('#c3d0ee'), { r: 0.16 });
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 1.0 - 0.38, 0);
  scene.add(work, post, top);

  const mate = person({ tone: ROLE.nurse });
  const passer = person({ tone: ROLE.other });
  mate.position.set(0.5, 0, -0.95);
  mate.rotation.y = -0.35;
  passer.position.set(-1.2, 0, 4.7);
  passer.rotation.y = 0.5;
  scene.add(mate, passer);

  const camera = new THREE.PerspectiveCamera(LENS, 1.6, 0.04, 40);
  camera.rotation.order = 'YXZ';

  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const look = {
    map: { value: target.texture },
    mid: { value: new THREE.Vector2(0.5, 0.5) }, // the middle of the screen in the picture
    halfOf: { value: new THREE.Vector2(0.5, 0.5) }, // half of what the screen holds of it
    ratio: { value: 1 },
    roundOf: { value: 0.07 },
    all: { value: 1 },
    melt: { value: 0 },
    ink: { value: 0 },
    dark: { value: new THREE.Color(INK.iris) },
    red: { value: new THREE.Color(INK.mint) },
    lit: { value: 1 },
  };
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: look,
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      // In the middle the part the screen holds; what is outside it goes first.
      fragmentShader: `uniform sampler2D map; uniform vec2 mid,halfOf; uniform float ratio,roundOf,all,melt,ink,lit; uniform vec3 dark,red; varying vec2 vU;
        float edge(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
        void main(){
          vec2 p=(vU-mid)/halfOf; p.x*=ratio; vec2 b=vec2(ratio,1.);
          float d=edge(p,b,roundOf*2.); float w=fwidth(d);
          float in_=1.-smoothstep(-w,w,d);
          vec3 c=texture2D(map,vU).rgb;
          // It is being recorded: four corners and a light.
          vec2 a=b-abs(p); float n=.012; float far=.09;
          float tick=(1.-smoothstep(n,n+w,min(abs(a.x-far),abs(a.y-far))))*step(far-n,min(a.x,a.y))*step(max(a.x,a.y),far+.13);
          float dot_=1.-smoothstep(.026,.026+w,length(p-vec2(b.x-.2,b.y-.2)));
          c=mix(c,vec3(1.),tick*.8*(1.-melt)); c=mix(c,red,dot_*lit);
          c=mix(c,dark,ink);
          gl_FragColor=vec4(c,mix(all,1.,in_)*(1.-melt));
          #include <colorspace_fragment>
        }`,
    })
  );
  pane.frustumCulled = false;
  pane.renderOrder = 5;

  const [eye, gaze, tip, way, nail, low] = [v3(), v3(), v3(), v3(), v3(), v3()];
  const [down, ahead] = [v3(0, -1, 0), v3(0, 0, 1)];
  const m = new THREE.Matrix4();
  let size = '';

  return {
    pane,
    scene,
    camera,
    target,
    /** `reach`: how far off the stage's own camera is when the screen fills the frame; `fov` its lens. */
    fit({ w, h, x, y, tall }, ratio, { reach, fov }) {
      const s = [Math.max(4, Math.round(w * ratio)), Math.max(4, Math.round(h * ratio))];
      if (size !== s.join()) {
        size = s.join();
        target.setSize(...s);
      }
      const wide = tall * 1.55;
      camera.aspect = wide / tall;
      camera.setViewOffset(wide, tall, wide / 2 - x, tall / 2 - y, w, h);
      const unit = (2 * reach * Math.tan((fov * Math.PI) / 360)) / tall; // of one pixel, there
      pane.scale.set(w * unit, h * unit, 1);
      pane.position.set((w / 2 - x) * unit, (y - h / 2) * unit, 0);
      look.mid.value.set(x / w, 1 - y / h);
      look.halfOf.value.set(screen.w / 2 / (w * unit), screen.h / 2 / (h * unit));
      look.ratio.value = screen.w / screen.h;
    },
    show({ all = 0, melt = 0, ink = 0, lit = 1 }) {
      look.all.value = all;
      look.melt.value = melt;
      look.ink.value = ink;
      look.lit.value = lit;
      pane.visible = melt < 0.995;
      return pane.visible;
    },
    at(t, clock) {
      const u = t > ROUNDS.from ? (t - ROUNDS.from) % ROUNDS.every : -1;
      const asks = span(u, 5.0, 5.15, 6.0, 6.25);
      // ── the work ──
      const comes = seg(t, TAKE.hands, TAKE.works + 0.2);
      work.draw({ ...HOME, box: 0, glass: 0, light: 0, s: TABLE.s, y: TABLE.y, keep: seg(t, TAKE.works, TAKE.works + 2.6) }, clock);
      for (const { h, arm, cuff, elbow, side } of arms) {
        h.visible = arm.visible = cuff.visible = comes > 0.01;
        if (!h.visible) continue;
        // The fingers are where the work has them; the rest follows from the arm.
        way.set(0, 0, -1).applyEuler(h.rotation);
        nail.copy(h.position).addScaledVector(way, 0.7).lerp(low.set(side * 0.7, -0.75, 1.7), 1 - comes);
        way.copy(nail).sub(elbow).normalize();
        way.y -= 0.32;
        way.normalize();
        const roll = h.rotation.z;
        h.rotation.set(Math.asin(way.y), Math.atan2(-way.x, -way.z), roll, 'YXZ');
        h.position.copy(nail).addScaledVector(way, -0.7);
        nail.copy(h.position).addScaledVector(way, -0.14); // the wrist
        cuff.position.copy(nail);
        way.copy(elbow).sub(nail);
        arm.position.copy(nail).addScaledVector(way, 0.5);
        arm.scale.y = way.length();
        arm.quaternion.setFromUnitVectors(down, way.normalize());
        cuff.quaternion.setFromUnitVectors(ahead, way);
      }
      const ring = seg(t, TAKE.works - 0.2, TAKE.works + 0.4);
      work.parts.line.visible = ring > 0.01;
      const on = (clock / ROUND) % 1;
      path(on - 0.03, tip);
      tip.set(tip.x, tip.y + 0.62 - 1.075 + 0.12, tip.z - 0.2).multiplyScalar(TABLE.s);
      tip.y += TABLE.y;

      // ── who is there ──
      const nods = span(t, 4.9, 5.15, 5.2, 5.5) + span(t, 5.45, 5.7, 5.75, 6.1) + span(u, 5.6, 5.85, 5.9, 6.2) + 0.7 * span(u, 6.15, 6.4, 6.45, 6.8);
      const up = span(t, 1.5, 1.9, 2.9, 3.3) + span(t, 4.4, 4.7, 5.9, 6.4) + span(u, 4.6, 5.0, 6.8, 7.3);
      mate.look(0.05, mix(0.75, -0.1, up) + 0.45 * nods).lean(0.12 + 0.1 * (1 - up)).bob(clock, 4);
      mate.hands([-0.3, 0.78, 0.36], [0.3, 0.78, 0.36]);
      passer.look(mix(0.2, -0.3, seg(t, 0.3, 1.1)), -0.05).bob(clock, 2);

      // ── the head it is on ──
      const foot = steps(t, 0, TAKE.walk);
      const [ex, ey, ez] = jumps(t, [
        [0, [0.1, EYE, 0]],
        [TAKE.there + 0.2, [0.02, 1.5, 0], 6], // bends over it
        [TAKE.works + 1.0, [-0.05, 1.42, 0], 4],
        [TAKE.works + 2.7, [0.03, 1.49, 0], 4],
      ], { loose: 0.8 });
      // It walks, slows down for the table, and is there.
      const k = Math.min(t / TAKE.there, 1);
      const z = 8.6 - (8.6 - 0.86) * (1 - (1 - Math.max(k, 0)) ** 1.55) + ez;
      eye.set(ex + foot.x * 0.05 + sway(clock, 1) * 0.018, ey + foot.y * 0.06 + sway(clock, 2) * 0.014, z + sway(clock, 3) * 0.012);
      const [gx, gy, gz] = u >= 0 ? jumps(u, [[0, [0, 0.9, -0.03]], [2.2, [-0.12, 0.93, -0.05]], [3.6, [0.05, 0.9, 0]], [5.0, [0.42, 1.16, -0.9], 12], [6.0, [0, 0.9, -0.03], 10]]) : jumps(t, [
        [0, [0.3, 1.25, 1.5]],
        [0.25, [-0.85, 1.2, 4.4], 6], // someone in the corridor
        [0.9, [0.1, 1.15, -0.6], 6.5],
        [1.55, [0.5, 1.22, -0.95], 11], // the one who is waiting
        [2.15, [-0.02, 0.92, -0.04], 8], // the child
        [4.55, [0.42, 1.16, -0.9], 12], // "all right?"
        [5.25, [0, 0.9, -0.03], 10],
      ]);
      // Their eyes go along with their hand, a moment behind.
      const follows = 0.42 * seg(t, TAKE.works, TAKE.works + 0.5) * (1 - span(t, 4.5, 4.65, 5.2, 5.45)) * (1 - asks);
      gaze.set(mix(gx, tip.x, follows), mix(gy, tip.y, follows), mix(gz, tip.z, follows));
      camera.position.copy(eye);
      m.lookAt(eye, gaze, camera.up);
      camera.rotation.setFromRotationMatrix(m);
      const turn = jumps(t, [[0, 0], [0.25, 0.05], [0.85, -0.03], [1.55, 0.03], [2.15, -0.045], [4.55, 0.05], [5.25, -0.03]], { pace: 6 }) + (u >= 0 ? jumps(u, [[0, 0], [2.2, 0.05], [5.0, 0.07], [6.0, -0.02], [9.5, 0.03], [11.4, 0]], { pace: 5 }) : 0);
      camera.rotation.x += foot.nod * 0.03 + sway(clock, 5) * 0.021;
      camera.rotation.y += foot.x * 0.02 + sway(clock, 6) * 0.025;
      camera.rotation.z += turn + foot.roll * 0.028 + sway(clock, 7) * 0.021;
    },
    /** Where on the pane the hand is right now. */
    spot(out) {
      camera.updateMatrixWorld();
      out.copy(tip).project(camera);
      const [x, y] = [out.x * 0.5 * pane.scale.x + pane.position.x, out.y * 0.5 * pane.scale.y + pane.position.y];
      return out.set(Math.max(-0.42, Math.min(0.42, x / screen.w)) * screen.w, Math.max(-0.42, Math.min(0.42, y / screen.h)) * screen.h, 0);
    },
    roll(renderer, shadows) {
      key.castShadow = shadows;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    },
    dispose() {
      target.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((mat) => mat?.dispose());
      });
    },
  };
}

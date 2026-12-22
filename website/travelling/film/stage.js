/**
 * stage.js — the film's one stage: the light, the camera, the hero, and
 * who is on. It floats: transparent all round, with only a soft shadow
 * for a floor.
 *
 * A scene is `(ctx) => ({ group, journey, update })`, see DIRECTION.md.
 * When the visitor moves on, the scene that was on is told to leave
 * (`out` 0..1) while the next begins at t = 0; the hero and the camera
 * are blended from wherever they were. So a visitor may go at any moment
 * and nothing is ever cut.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, ease, mix } from './kit.js';
import { HOME, makeHero } from './hero.js';

export const CAMERA_HOME = { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0, fov: 26 };
/** Seconds a scene has to clear the stage, and the hero to be taken over. */
export const LEAVE = 1.1;
export const HANDOVER = 1.0;
/** Seconds from one unit's picture to another's, unless a scene says otherwise (`turn`). */
export const TURN = 1.5;

export function makeStage(canvas, scenes, { shadows = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearAlpha(0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const sky = new THREE.HemisphereLight('#f2f7ff', '#a9bbdd', 0.95);
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(-4.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(shadows, shadows);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 28 });
  key.shadow.radius = 9;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: '#2a3a72', opacity: 0.17 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(sky, key, floor);

  const camera = new THREE.PerspectiveCamera(CAMERA_HOME.fov, 1.6, 0.1, 80);
  const hero = makeHero();
  scene.add(hero);

  const built = {};
  const on = (name) => {
    if (!built[name]) {
      built[name] = (scenes[name] || (() => ({ group: new THREE.Group(), journey: 1, still: 1, update() {} })))({ THREE, scene, camera });
      built[name].group.visible = false;
      scene.add(built[name].group);
    }
    return built[name];
  };
  const spare = { hero: {}, cam: {} };
  let now = null; // { name, unit, prev, start, since, from }: who is on, and since when
  let leaving = []; // the same, each with `left`: when it was told to go
  const shown = { hero: { ...HOME }, cam: { ...CAMERA_HOME } };
  let caught = null; // what `shown` was when the visitor moved on
  let frame = { x: 0, y: 0, h: 1 };

  const api = {
    renderer,
    /**
     * The canvas is `w` by `h`; the frame the scenes are made for (5.6
     * high in it, see DIRECTION.md) has its middle at `x`, `y` and is
     * `tall` high. What goes out of the frame just goes on.
     */
    size(w, h, ratio = 1, { x = w / 2, y = h / 2, tall = h } = {}) {
      frame = { w, h, x, y, tall };
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    },
    shadows(yes) {
      if (key.castShadow === yes) return;
      key.castShadow = yes;
      floor.visible = yes;
    },
    /** Builds a scene before it is needed. */
    prepare(name) {
      if (built[name]) return;
      const s = on(name);
      s.update({ t: s.journey + 1, entered: 60, unit: 0, prev: null, since: 60, prevSince: 60, out: 0, clock: 0, hero: { ...HOME }, cam: { ...CAMERA_HOME } });
      // Some scenes bring a light, and every material is made for the lights
      // there are: with the scene that is on beside it, and without.
      s.group.visible = true;
      renderer.compile(scene, camera);
      if (now) on(now.name).group.visible = false;
      renderer.compile(scene, camera);
      if (now) on(now.name).group.visible = true;
      s.group.visible = false;
    },
    /** Goes to scene `name` at second `t`. `at` 'end': comes back to it, already arrived. */
    go(name, unit, t, at = 'start') {
      if (now?.name === name) {
        now.next = null;
        if (now.unit === unit) return;
        // Not there yet: simply arrive at the other one. In the middle of a
        // passage: finish it first (`draw` goes on to the next).
        if (t <= now.since) now = { ...now, unit };
        else if (t - now.since < (on(name).turn ?? TURN)) now.next = unit;
        else now = { ...now, prev: now.unit, prevSince: now.since, unit, since: t };
        return;
      }
      if (now) {
        leaving = [...leaving.filter((s) => s.name !== name), { ...now, left: t }];
        caught = { hero: { ...shown.hero }, cam: { ...shown.cam } };
      }
      const s = on(name);
      const end = at === 'end';
      now = { name, unit, prev: null, from: t, start: end ? t - s.journey : t, since: end ? t - 60 : t + s.journey * 0.6 };
    },
    /** How long going there from what is on now takes, in seconds: the scene's journey, or the passage between two units. */
    lasts(name, t, at) {
      if (!now) return 0;
      if (now.name !== name) return at === 'end' ? 0 : on(name).journey;
      const turn = on(name).turn ?? TURN;
      return turn + (t > now.since ? Math.max(0, turn - (t - now.since)) : 0);
    },
    /** The one picture of a scene that tells it best, for who wants no motion. */
    still(name, unit) {
      leaving.forEach((s) => (on(s.name).group.visible = false));
      if (now && now.name !== name) on(now.name).group.visible = false;
      const s = on(name);
      const t = s.still ?? s.journey + 2;
      leaving = [];
      caught = null;
      now = { name, unit, prev: null, from: 0, start: 0, since: s.journey * 0.6 };
      api.draw(t);
    },
    draw(t) {
      if (!now) return;
      const s = on(now.name);
      if (now.next != null && t - now.since >= (s.turn ?? TURN)) now = { ...now, prev: now.unit, prevSince: now.since, unit: now.next, since: t, next: null };
      const state = { hero: Object.assign(spare.hero, HOME), cam: Object.assign(spare.cam, CAMERA_HOME) };
      s.group.visible = true;
      s.update({ t: t - now.start, entered: t - now.from, unit: now.unit, prev: now.prev, since: Math.max(t - now.since, 0), prevSince: Math.max(t - (now.prevSince ?? now.since), 0), out: 0, clock: t, ...state });
      const k = caught ? ease.io(clamp((t - now.from) / HANDOVER)) : 1;
      for (const part of ['hero', 'cam']) for (const f in state[part]) shown[part][f] = k < 1 ? mix(caught[part][f], state[part][f], k) : state[part][f];
      leaving = leaving.filter((old) => {
        const out = clamp((t - old.left) / LEAVE);
        const was = on(old.name);
        was.group.visible = out < 1;
        if (out < 1) was.update({ t: t - old.start, entered: t - old.from, unit: old.unit, prev: old.prev, since: Math.max(t - old.since, 0), prevSince: Math.max(t - (old.prevSince ?? old.since), 0), out: ease.io(out), clock: t, hero: { ...HOME }, cam: { ...CAMERA_HOME } });
        return out < 1;
      });
      hero.draw(shown.hero, t);
      const c = shown.cam;
      camera.position.set(c.x, c.y, c.z);
      camera.lookAt(c.tx, c.ty, c.tz);
      camera.fov = c.fov;
      const { w, h, x, y, tall } = frame;
      const wide = tall * 1.55;
      camera.aspect = wide / tall;
      camera.setViewOffset(wide, tall, wide / 2 - x, tall / 2 - y, w, h); // also updates the projection
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => m?.dispose());
      });
      scene.environment.dispose();
      renderer.dispose();
    },
  };
  return api;
}

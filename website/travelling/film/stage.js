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
      built[name] = scenes[name]({ THREE, scene, camera });
      scene.add(built[name].group);
    }
    return built[name];
  };
  const spare = { hero: {}, cam: {} };
  const fill = (into, from) => Object.assign(into, from);
  let now = null; // { name, start, unit, prev, since }
  let was = null; // { ...now, left }
  let shown = { hero: { ...HOME }, cam: { ...CAMERA_HOME } };
  let caught = null;

  const api = {
    renderer,
    size(w, h, ratio = 1) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
    },
    /** Goes to scene `name` at second `t`. `at` = 'end' comes back to it, already arrived. */
    go(name, unit, t, at = 'start') {
      if (now?.name === name) {
        if (now.unit !== unit) now = { ...now, prev: now.unit, unit, since: t };
        return;
      }
      if (was && was.name !== name) on(was.name).group.visible = false;
      was = now && { ...now, left: t };
      caught = now && { hero: { ...shown.hero }, cam: { ...shown.cam } };
      const s = on(name);
      now = { name, unit, prev: null, start: at === 'end' ? t - s.journey : t, since: at === 'end' ? t - 60 : t + s.journey * 0.6, from: t };
    },
    draw(t) {
      if (!now) return;
      const s = on(now.name);
      const state = { hero: fill(spare.hero, HOME), cam: fill(spare.cam, CAMERA_HOME) };
      s.group.visible = true;
      s.update({ t: t - now.start, unit: now.unit, prev: now.prev, since: Math.max(t - now.since, 0), out: 0, clock: t, ...state });
      const k = caught ? ease.io(clamp((t - now.from) / HANDOVER)) : 1;
      for (const part of ['hero', 'cam']) for (const f in state[part]) shown[part][f] = k < 1 ? mix(caught[part][f], state[part][f], k) : state[part][f];
      if (was) {
        const out = clamp((t - was.left) / LEAVE);
        const old = on(was.name);
        if (out < 1) old.update({ t: t - was.start, unit: was.unit, prev: was.prev, since: Math.max(t - was.since, 0), out: ease.io(out), clock: t, hero: { ...HOME }, cam: { ...CAMERA_HOME } });
        old.group.visible = out < 1;
        if (out >= 1) was = null;
      }
      hero.draw(shown.hero, t);
      const c = shown.cam;
      camera.position.set(c.x, c.y, c.z);
      camera.lookAt(c.tx, c.ty, c.tz);
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => m?.dispose());
      });
      renderer.dispose();
    },
  };
  return api;
}

/**
 * small.js — the story's people on a page: one small stage without the building,
 * see-through behind, for drawings between the text.
 *
 * It imports the cast and the line from ../../travelling/film and changes nothing there.
 * Light and floor are those of its stage.js, so that they look the same here.
 *
 *   const s = small(canvas, acts); s.size(w, h, ratio); s.draw('gloves', t)
 *
 * An act is `() => ({ group, update(t), still, lasts, cam: { y, z, ty, x?, tx? } })`. It draws from `t` alone.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { drawn } from '../../travelling/film/cel.js';

export function small(canvas, acts, { shadows = 1024 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  renderer.setClearAlpha(0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(-4.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(shadows, shadows);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 24 });
  Object.assign(key.shadow, { radius: 4.5, blurSamples: 16, bias: -0.0004, normalBias: 0.02 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShadowMaterial({ color: '#2a3a72', opacity: 0.17 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(new THREE.HemisphereLight('#f2f7ff', '#a9bbdd', 0.95), key, floor);
  const camera = new THREE.PerspectiveCamera(26, 1.6, 0.1, 80);
  const cel = drawn(renderer);
  const built = {};
  return {
    renderer,
    size(w, h, ratio = 1) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
    },
    /** The act itself: `still`, `lasts`. */
    act(name) {
      if (!built[name]) scene.add((built[name] = acts[name]()).group);
      return built[name];
    },
    draw(name, t) {
      this.act(name);
      for (const n in built) built[n].group.visible = n === name;
      const { cam, update } = built[name];
      update(t);
      camera.position.set(cam.x ?? 0, cam.y, cam.z);
      camera.lookAt(cam.tx ?? cam.x ?? 0, cam.ty, 0);
      camera.updateProjectionMatrix();
      cel.render(scene, camera);
    },
  };
}

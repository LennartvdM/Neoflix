/**
 * soften.js — a shadow is made soft only where there is one.
 *
 * What a light's sheet of shadows costs is hardly the drawing of who throws one: it is making it soft afterwards, twice over the whole
 * sheet, ten to sixteen looks at every point. And most of the sheet is empty floor, which is as soft as it was: there one look will do. So while
 * they are drawn it is kept where they are, and only there it is made soft.
 *
 * three.js does this inside (WebGLShadowMap.js, `VSMPass`), all through one door: `renderBufferDirect`. That is where this stands.
 *
 *   softens(renderer)       from here on
 *   renderer.softened       how much of the last sheet was done, 0..1 (scripts look at it)
 */
import * as THREE from 'three';

const N = 32; // so many squares across a sheet, and up
const HAND = 0.4; // how far a hand goes past its bones, in its own size (hands.js)

export function softens(renderer) {
  const { state } = renderer;
  const direct = renderer.renderBufferDirect;
  const hit = new Uint8Array(N * N);
  const [to, at] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const [p, size, rect] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector4()];
  let boxes = []; // where they are, in parts of the sheet: left, right, foot, top
  let rects = null; // the same as pieces to be done, in squares: x, y, wide, high
  const put = (l, r, b, t) => boxes.push([l, r, b, t].map((v) => v / 2 + 0.5));
  /** A ball of `r` round `p`, which is where it is already seen from the light; `x`, `y`: how much a metre is on the sheet. */
  const ball = (r, x, y) => put(p.x - r * x, p.x + r * x, p.y - r * y, p.y + r * y);
  const once = new WeakMap(); // the same with one look, of each of the two
  const fresh = new WeakMap();
  /** The box round a shape, also of one that is made anew all the time (a sleeve). */
  const boxOf = (geometry) => {
    const { version } = geometry.attributes.position;
    if (!geometry.boundingBox || (fresh.get(geometry) ?? version) !== version) geometry.computeBoundingBox();
    fresh.set(geometry, version);
    return geometry.boundingBox;
  };
  const throws = (camera, geometry, o) => {
    to.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const [x, y] = [camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]];
    if (o.isSkinnedMesh) {
      const r = HAND * o.matrixWorld.getMaxScaleOnAxis();
      o.skeleton.bones.forEach((b) => {
        p.setFromMatrixPosition(b.matrixWorld).applyMatrix4(to);
        ball(r, x, y);
      });
      return;
    }
    const box = boxOf(geometry);
    if (o.isInstancedMesh) {
      const r = box.getSize(size).length() / 2;
      for (let i = 0; i < o.count; i += 1) {
        o.getMatrixAt(i, at);
        at.premultiply(o.matrixWorld);
        const s = at.getMaxScaleOnAxis();
        if (s < 1e-5) continue;
        box.getCenter(p).applyMatrix4(at).applyMatrix4(to);
        ball(r * s, x, y);
      }
      return;
    }
    to.multiply(o.matrixWorld);
    let [l, r, b, t] = [9, -9, 9, -9];
    for (let i = 0; i < 8; i += 1) {
      p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(to);
      l = Math.min(l, p.x);
      r = Math.max(r, p.x);
      b = Math.min(b, p.y);
      t = Math.max(t, p.y);
    }
    // The floor: flat, and all there is under the rest. (It is on the sheet because a shadow is as soft as it is far from what it falls on.)
    if (!o.castShadow && geometry.type === 'PlaneGeometry' && l <= -1 && r >= 1 && b <= -1 && t >= 1) return;
    put(l, r, b, t);
  };
  /** Which squares that is, `more` round them; and as few pieces as are easily found. */
  const pieces = (more) => {
    hit.fill(0);
    let done = 0;
    const square = (v) => Math.max(0, Math.min(N - 1, Math.floor(v * N)));
    boxes.forEach(([l, r, b, t]) => {
      if (r + more < 0 || l - more > 1 || t + more < 0 || b - more > 1) return;
      for (let y = square(b - more); y <= square(t + more); y += 1) hit.fill(1, y * N + square(l - more), y * N + square(r + more) + 1);
    });
    const out = [];
    for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
      if (!hit[y * N + x]) continue;
      let [w, h] = [1, 1];
      while (x + w < N && hit[y * N + x + w]) w += 1;
      const whole = (row) => {
        for (let i = 0; i < w; i += 1) if (!hit[row * N + x + i]) return false;
        return true;
      };
      while (y + h < N && whole(y + h)) h += 1;
      for (let j = 0; j < h; j += 1) hit.fill(0, (y + j) * N + x, (y + j) * N + x + w);
      out.push([x, y, w, h]);
      done += w * h;
    }
    renderer.softened = done / (N * N);
    return out;
  };

  renderer.renderBufferDirect = (camera, scene, geometry, material, o, group) => {
    if (scene) return direct(camera, scene, geometry, material, o, group);
    if (!material.defines?.VSM_SAMPLES) {
      throws(camera, geometry, o);
      return direct(camera, scene, geometry, material, o, group);
    }
    const across = material.uniforms.resolution.value;
    // First up and down, then across: the second looks at what the first made.
    rects ||= pieces((material.uniforms.radius.value + 2) / Math.min(across.x, across.y));
    if (!once.has(material)) {
      const { uniforms, vertexShader, fragmentShader, blending, defines } = material;
      once.set(material, Object.assign(new THREE.ShaderMaterial({ vertexShader, fragmentShader, blending, defines: { ...defines, VSM_SAMPLES: 1 } }), { uniforms }));
    }
    direct(camera, scene, geometry, once.get(material), o, group);
    state.setScissorTest(true);
    const [w, h] = [across.x / N, across.y / N];
    rects.forEach((r) => {
      state.scissor(rect.set(r[0] * w, r[1] * h, r[2] * w, r[3] * h));
      direct(camera, scene, geometry, material, o, group);
    });
    state.setScissorTest(false);
    if ('HORIZONTAL_PASS' in material.defines) [boxes, rects] = [[], null];
    return undefined;
  };
}

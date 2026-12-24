/**
 * outline.js — a line round everybody, in their own colour, calmer (the owner, 2026-12-24:
 * a stronger outline "in their own themed colour"; of the stills: "too saturated", and then colour "2").
 *
 * Round every part of a person (body, head, hands, mask, the camera on their forehead) a
 * second skin is drawn, a little larger and inside out, so only its rim is seen. It is not
 * in any scene: cel.js lays it round who is to be seen for as long as the drawing takes. So
 * nothing that walks through a scene (what fades, casts, or is measured by scripts/travelling-*) finds it.
 *
 *   LINE.wide                how wide, in px on a picture 620 high. 0: none at all, and it costs nothing
 *   lined(mesh, material, on)  this has a line, of that material's colour, whatever that becomes later.
 *                            `on`: it lies on something else (a cap on a head): a line only where there is nothing behind it
 *   const lines = outlines(); lines.round(scene, camera, high); … ; lines.off()
 */
import * as THREE from 'three';
import { HAZE, TELLS } from './haze.js';

export const LINE = { wide: 0, saturation: 0.42, deep: 0.66, dark: 0.3 }; // deep: how light, of what they wear; and never under `dark`

export function lined(mesh, material = mesh.material, on = false) {
  mesh.userData.line = material;
  mesh.userData.lineOn = on;
  return mesh;
}

const vertexShader = `
  #include <common>
  #include <fog_pars_vertex>
  #include <clipping_planes_pars_vertex>
  uniform vec2 px;
  uniform float back;
  varying float vBack;
  void main() {
    vec3 transformed = position;
    vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
    gl_Position = projectionMatrix * mvPosition;
    vec2 out_ = ( projectionMatrix * vec4( normalize( normalMatrix * normal ), 0.0 ) ).xy;
    gl_Position.xy += normalize( out_ / px + 1e-6 ) * px * gl_Position.w;
    vec4 deeper = projectionMatrix * vec4( mvPosition.xy, mvPosition.z - back, 1.0 );
    gl_Position.z = deeper.z / deeper.w * gl_Position.w;
    vBack = ( modelMatrix * vec4( transformed, 1.0 ) ).z;
    #include <clipping_planes_vertex>
    #include <fog_vertex>
  }`;
const fragmentShader = `
  #include <common>
  #include <fog_pars_fragment>
  #include <clipping_planes_pars_fragment>
  uniform vec3 tone, hazeIs;
  uniform float haze;
  varying float vBack;
  void main() {
    #include <clipping_planes_fragment>
    float far_ = haze * smoothstep( ${HAZE.from.toFixed(1)}, ${HAZE.to.toFixed(1)}, vBack );
    gl_FragColor = vec4( mix( tone, hazeIs, far_ ), 1.0 - ${TELLS.toFixed(3)} * far_ );
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

const ON = 0.16; // how far behind itself the line of such a thing is
const tones = new Map();
const hsl = {};
/** The line that goes with a colour. */
function toneOf(color) {
  const key = color.getHex();
  if (!tones.has(key)) {
    color.getHSL(hsl, THREE.SRGBColorSpace);
    tones.set(key, new THREE.Color().setHSL(hsl.h, LINE.saturation, Math.max(hsl.l * LINE.deep, LINE.dark), THREE.SRGBColorSpace));
  }
  return tones.get(key);
}

export function outlines() {
  const all = new THREE.Group();
  all.matrixWorldAutoUpdate = false;
  const pool = [];
  const hazeIs = new THREE.Color(HAZE.color);
  const skin = () => {
    const stuff = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: true,
      clipping: true,
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), px: { value: new THREE.Vector2() }, back: { value: 0 }, tone: { value: null }, haze: { value: 0 }, hazeIs: { value: hazeIs } },
      vertexShader,
      fragmentShader,
    });
    const o = new THREE.Mesh(undefined, stuff);
    o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false;
    pool.push(o);
    return o;
  };
  let used = 0;
  let where = null;
  const look = (o) => {
    if (!o.visible) return;
    const { line } = o.userData;
    const { material: m } = o;
    if (line && !(m.transparent && m.opacity < 0.99)) {
      const s = pool[used] ?? skin();
      used += 1;
      s.geometry = o.geometry;
      s.matrixWorld.copy(o.matrixWorld);
      // After all that is solid (of the same layer, scenes/wider.js) and before all that is not: it leaves no depth.
      s.renderOrder = o.renderOrder + 2;
      s.material.uniforms.tone.value = toneOf(line.color);
      s.material.uniforms.back.value = o.userData.lineOn ? ON : 0;
      s.material.uniforms.haze.value = m.customProgramCacheKey() === 'haze' ? HAZE.much : 0;
      s.material.clippingPlanes = m.clippingPlanes;
      all.children.push(s);
    }
    o.children.forEach(look);
  };
  return {
    all,
    /** `size`: of the picture, `high`: of the frame in it, both in real px. */
    round(scene, size, high) {
      if (!LINE.wide) return;
      where = scene;
      scene.updateMatrixWorld();
      scene.matrixWorldAutoUpdate = false; // (it has just been done)
      look(scene);
      const px = Math.max((LINE.wide * high) / 620, 1) * 2;
      all.children.forEach((s) => s.material.uniforms.px.value.set(px / size.x, px / size.y));
      scene.children.push(all);
    },
    off() {
      if (!where) return;
      where.children.pop();
      where.matrixWorldAutoUpdate = true;
      where = null;
      all.children.length = used = 0;
    },
    dispose: () => pool.forEach((s) => s.material.dispose()),
  };
}

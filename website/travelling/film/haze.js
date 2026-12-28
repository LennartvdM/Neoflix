/**
 * haze.js — what is behind stands in a light haze, so it does not compete with
 * what this is about (the owner, 2026-12-23: "Background elements (except the
 * window) should have some fog/haze to make them compete less. Doesn't need in the
 * first person corridor").
 *
 * It is not a fog over the whole picture: only what belongs to the building has it
 * (building.js: walls, doors, numbers, who passes by, and their shadows on the
 * floor), and more of it the further back it stands. So whoever a scene is about stays
 * clear, also when they walk to the back. The windows have none, nor has the corridor
 * through his own eyes (corridors.js; that is a picture of its own, headcam.js).
 *
 *   hazed(material)        and back it comes
 *   HAZE.much              how much of it there is at the wall
 */
import * as THREE from 'three';

export const HAZE = { color: '#e3ebf8', much: 0.66, from: 0, to: -5.2 }; // from, to: how far back (z)
/** What is solid tells the line that is drawn afterwards (cel.js) how much haze it is in: by being that little less than solid. */
export const TELLS = 0.06;
/** The same for the line round somebody (outline.js): that much from solid, more than any haze. It is a line already, so it gets none of its own (cel.js). */
export const LINED = 0.047;
/** 1, or 0 when there is no such line (cel.js): then what is solid is solid. Else a wall reaches the page brighter than it is there, and its edge comes out yellow (2026-12-25). */
export const telling = { value: 1 };
const uniforms = { telling, hazeIs: { value: new THREE.Color(HAZE.color) }, hazeHow: { value: new THREE.Vector3(HAZE.from, HAZE.to, HAZE.much) } };

function patch(shader) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vBack;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvBack = ( modelMatrix * vec4( transformed, 1.0 ) ).z;');
  const shadow = shader.fragmentShader.includes('getShadowMask()') && !shader.fragmentShader.includes('#include <opaque_fragment>');
  const how = 'float haze = hazeHow.z * smoothstep( hazeHow.x, hazeHow.y, vBack );';
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vBack;\nuniform vec3 hazeIs, hazeHow;\nuniform float telling;')
    .replace(shadow ? '#include <tonemapping_fragment>' : '#include <opaque_fragment>', shadow
      ? `${how}\ngl_FragColor.a *= 1.0 - haze;\n#include <tonemapping_fragment>`
      : `#include <opaque_fragment>\n${how}\ngl_FragColor.rgb = mix( gl_FragColor.rgb, hazeIs, haze );
#ifdef OPAQUE
  gl_FragColor.a = 1.0 - telling * ${TELLS.toFixed(3)} * haze;
#endif`);
}

export function hazed(material) {
  material.onBeforeCompile = patch;
  material.customProgramCacheKey = () => 'haze';
  return material;
}

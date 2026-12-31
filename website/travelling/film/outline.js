/**
 * outline.js — a line round everybody, in their own colour, calmer (the owner, 2026-12-24:
 * a stronger outline "in their own themed colour"; of the stills: "too saturated", then colour "2", "3.4 px", "slightly brighter", brightness "2").
 *
 * Round every part of a person (body, head, hands, mask, the camera on their forehead) a
 * second skin is drawn, a little larger and inside out, so only its rim is seen. It is not
 * in any scene: cel.js lays it round who is to be seen for as long as the drawing takes. So
 * nothing that walks through a scene (what fades, casts, or is measured by scripts/travelling-*) finds it.
 *
 *   LINE.wide                how wide, in px on a picture 620 high, round somebody who stands `LINE.at` away. 0: none at all.
 *                            It is as thick as a thing is, not as a pen is: further off it is thinner, nearer thicker, and round
 *                            somebody small it is small (the owner, 2026-12-26: it "doesnt scale in distance/depth"). Never under `LINE.least`
 *                            px; and nearer than `at` it grows slower than they do (`LINE.near`: 1 as fast, 0 not at all), or it is a band, and comes loose of a hand in a close-up
 *   lined(mesh, material, on)  this has a line, of that material's colour, whatever that becomes later.
 *                            `on` (one of ON): it lies on something else, and has a line only where that is not right behind it
 *   crowded(mesh, { on, pale })  the same for many in one mesh: of each their own colour; `pale`: it is the lighter one of a head or a hand
 *   const lines = outlines(); lines.round(scene, size, high); … ; lines.off()
 */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HAZE, LINED, telling } from './haze.js';

export const LINE = { wide: 3.4, at: 11.5, least: 0.9, near: 0.3, saturation: 0.42, deep: 0.82, dark: 0.3, fine: 0.32, lift: 1.6, most: 0.5, stands: 0.2 }; // deep: how light, of what they wear; and never under `dark` (3.4 and 0.82: the owner); `fine`: that many times as wide round a string; `lift`: how far its lower side comes out of the floor (1: just level with it), and never more than `most` of how large it is; what is smaller than `stands` (a hand) stands on nothing, unless it is one who lies there (a baby is a capsule)

/** The same, in the units of the room: what `wide` is there, at `at`. */
const THICK = (LINE.wide / 620) * 2 * Math.tan((13 * Math.PI) / 180) * LINE.at; // (13: half of what the camera sees, `CAMERA_HOME.fov` in stage.js)

const PALER = 0.72; // how much white there is in the colour of a head (kit.js)
/** How far behind itself the line is of what lies on a head: a cap and its strings hardly (they also hang before a chair), a mask with its bands more. */
export const ON = { cap: 0.05, mask: 0.16, camera: -0.06 }; // (the camera stands out from a forehead: its line comes before it, or the forehead shows between the two)

/**
 * A string (of a cap, of a mask) is hardly thicker than the line itself: round it the line is `LINE.fine` as wide. (The owner,
 * 2026-12-24: "The strings should have outlines, or thinner strokes, across all the story".) Said on the geometry itself,
 * so it goes along wherever that is used: `string(g)`, and `string(g, 0)` of what it is merged with.
 *
 * From `DRAWN` up it is a drawn one (ties.js): flat, and it always faces whoever looks. Then the first two say how far a point is
 * from where it hangs, as they see it, in the size of what it is part of; and the third is `DRAWN` and which way is out (0 to 0.9: all round).
 */
export const DRAWN = 2;
export const string = (g, is = 1) => g.setAttribute('string', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => (i % 3 === 2 ? is : 0)), 3));

/** What has a point put there, in every material there is, and in the shadows (which so have the strings as the light sees them). */
const chunk = THREE.ShaderChunk;
const FACES = `if ( string.z >= ${DRAWN.toFixed(1)} ) {
    mat4 hangs = modelMatrix;
    #ifdef USE_INSTANCING
      hangs = hangs * instanceMatrix;
    #endif
    mvPosition.xy += string.xy * length( hangs[ 1 ].xyz );
  }`;
if (!chunk.stringsDone) {
  chunk.stringsDone = '';
  chunk.batching_pars_vertex += '\n#define STRINGS\nattribute vec3 string;\n';
  chunk.project_vertex = chunk.project_vertex.replace('gl_Position =', `#ifdef STRINGS\n${FACES}\n#endif\ngl_Position =`);
}

/**
 * A thing with facets (a slab: the camera on a forehead) has every corner more than once, each looking its own way; pushed out like that its second skin comes apart into strips, and
 * there was a mesh of lines round it instead of one (the owner, 2026-12-28). So it gets a skin that is closed: every corner once, looking out from all that meet there.
 */
const closed = new WeakMap();
const skinOf = (geometry) => {
  if (geometry.type !== 'ExtrudeGeometry') return geometry;
  if (!closed.has(geometry)) {
    const bare = new THREE.BufferGeometry().setAttribute('position', geometry.attributes.position.clone());
    if (geometry.index) bare.setIndex(geometry.index);
    const one = mergeVertices(bare, 1e-3);
    one.computeVertexNormals();
    closed.set(geometry, one);
    geometry.addEventListener('dispose', () => one.dispose());
  }
  return closed.get(geometry);
};
export function lined(mesh, material = mesh.material, on = 0) {
  mesh.userData.line = material;
  mesh.userData.lineOn = on;
  return mesh;
}

export function crowded(mesh, { on = 0, pale = false } = {}) {
  mesh.userData.crowd = pale ? PALER : 0;
  return lined(mesh, mesh.material, on);
}

const vertexShader = `
  #include <common>
  #include <fog_pars_vertex>
  #include <clipping_planes_pars_vertex>
  uniform vec2 px;
  uniform vec3 tone;
  uniform float back, paler, thick, usual, most, deep, hue;
  varying vec3 vTone;
  attribute vec3 string;
  varying float vBack;
  // The same hue, calmer and deeper.
  vec3 line( vec3 c ) {
    c = pow( max( c, 0.0 ), vec3( 1.0 / 2.2 ) );
    float high = max( c.r, max( c.g, c.b ) ), low = min( c.r, min( c.g, c.b ) ), l = ( high + low ) / 2.0;
    float to = max( l * deep, ${LINE.dark.toFixed(3)} );
    return pow( clamp( to + ( c - l ) / max( high - low, 0.001 ) * ( 1.0 - abs( 2.0 * to - 1.0 ) ) * hue, 0.0, 1.0 ), vec3( 2.2 ) );
  }
  void main() {
    vec3 transformed = position, n = normal, wears = tone;
    #ifdef USE_INSTANCING
      transformed = ( instanceMatrix * vec4( position, 1.0 ) ).xyz;
      n = mat3( instanceMatrix ) * normal;
    #endif
    #ifdef USE_INSTANCING_COLOR
      wears = ( instanceColor - paler ) / ( 1.0 - paler );
    #endif
    vTone = line( wears );
    vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
    ${FACES}
    gl_Position = projectionMatrix * mvPosition;
    vec2 out_ = ( projectionMatrix * vec4( normalize( normalMatrix * n ), 0.0 ) ).xy;
    if ( string.z >= ${DRAWN.toFixed(1)} ) {
      float a = ( string.z - ${DRAWN.toFixed(1)} ) / 0.9 * 6.28319;
      out_ = vec2( cos( a ), sin( a ) ) * px;
    }
    // (px: one of them. How many: as thick as it is, that far away.)
    float many = thick * projectionMatrix[ 1 ][ 1 ] / ( gl_Position.w * px.y );
    if ( many > usual ) many = usual * pow( many / usual, ${LINE.near.toFixed(2)} );
    many = max( many, ${LINE.least.toFixed(2)} );
    vec2 goes = normalize( out_ / px + 1e-6 ) * many * ( string.z > 0.5 ? ${LINE.fine.toFixed(3)} : 1.0 );
    gl_Position.xy += goes * px * gl_Position.w;
    // Under somebody who stands on something the line would be in the floor, and the floor would show between them and it.
    // So its lower side comes nearer, by as much as the floor is before it there (more, the flatter one looks along it).
    float under = max( -goes.y, 0.0 ) * px.y * gl_Position.w / projectionMatrix[ 1 ][ 1 ];
    float steep = -dot( normalize( mvPosition.xyz ), normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
    float lift = min( under / max( steep, 0.05 ) * ${LINE.lift.toFixed(2)}, most );
    vec4 deeper = projectionMatrix * vec4( mvPosition.xy, mvPosition.z - ( string.z >= ${DRAWN.toFixed(1)} ? max( back, ${ON.cap.toFixed(2)} ) : back - lift ), 1.0 );
    gl_Position.z = deeper.z / deeper.w * gl_Position.w;
    vBack = ( modelMatrix * vec4( transformed, 1.0 ) ).z;
    #include <clipping_planes_vertex>
    #include <fog_vertex>
  }`;
const fragmentShader = `
  #include <common>
  #include <fog_pars_fragment>
  #include <clipping_planes_pars_fragment>
  uniform vec3 hazeIs;
  uniform float telling;
  varying vec3 vTone;
  uniform float haze;
  varying float vBack;
  void main() {
    #include <clipping_planes_fragment>
    float far_ = haze * smoothstep( ${HAZE.from.toFixed(1)}, ${HAZE.to.toFixed(1)}, vBack );
    gl_FragColor = vec4( mix( vTone, hazeIs, far_ ), 1.0 - telling * ${LINED.toFixed(3)} );
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function outlines() {
  const all = new THREE.Group();
  all.matrixWorldAutoUpdate = false;
  const [pool, crowds] = [[], []];
  const hazeIs = new THREE.Color(HAZE.color);
  const skin = (many) => {
    const stuff = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      // The line is a thing in the room: what is behind it stays behind it. (It left no depth until 2026-12-27; the owner: "more like halos through which
      // anything can pass". The line of whoever stood behind, and everything that is drawn late because it is see-through, ran through it.)
      depthWrite: true,
      fog: true,
      clipping: true,
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), px: { value: new THREE.Vector2() }, back: { value: 0 }, paler: { value: 0 }, thick: { value: THICK }, usual: { value: 1 }, most: { value: 0 }, deep: { value: LINE.deep }, hue: { value: LINE.saturation }, tone: { value: null }, haze: { value: 0 }, hazeIs: { value: hazeIs }, telling },
      vertexShader,
      fragmentShader,
    });
    const o = many ? new THREE.InstancedMesh(undefined, stuff, 0) : new THREE.Mesh(undefined, stuff);
    o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false;
    o.frustumCulled = !many;
    (many ? crowds : pool).push(o);
    return o;
  };
  let [used, full] = [0, 0];
  let where = null;
  const look = (o, size = 1) => {
    if (!o.visible) return;
    const big = o.name === 'person' ? o.matrixWorld.getMaxScaleOnAxis() : size;
    const { line } = o.userData;
    const { material: m } = o;
    if (line && o.layers.mask && !(m.transparent && m.opacity < 0.99)) {
      const many = o.isInstancedMesh;
      const s = many ? (crowds[full++] ?? skin(true)) : (pool[used++] ?? skin(false));
      if (many) {
        for (const f of ['instanceMatrix', 'instanceColor', 'count']) s[f] = o[f];
        s.material.uniforms.paler.value = o.userData.crowd;
      }
      s.geometry = skinOf(o.geometry);
      s.matrixWorld.copy(o.matrixWorld);
      // After all that is solid (of the same layer, scenes/wider.js) and before all that is not.
      s.renderOrder = o.renderOrder + 2;
      s.material.uniforms.tone.value = line.color;
      s.material.userData.calm = line.userData?.calm ?? 1; // (of a line that is to be no brighter than what it is round: lawyer.js)
      s.material.uniforms.thick.value = THICK * (many ? o.matrixWorld.getMaxScaleOnAxis() : big);
      s.material.uniforms.back.value = o.userData.lineOn;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const wide = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis();
      // (What somebody wears stands on no floor. Lifted all the same, the line of a cap came through their face, a finger's breadth beside its edge. The owner, 2026-12-27:
      // "a weird double line around their caps/face border".)
      s.material.uniforms.most.value = o.userData.lineOn ? 0 : wide > LINE.stands || o.geometry.type === 'CapsuleGeometry' ? wide * LINE.most : 0;
      s.material.uniforms.haze.value = m.customProgramCacheKey() === 'haze' ? HAZE.much : 0;
      s.material.clippingPlanes = m.clippingPlanes;
      all.children.push(s);
    }
    o.children.forEach((c) => look(c, big));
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
      all.children.forEach(({ material: { uniforms: u, userData: { calm } } }) => {
        u.px.value.set(2 / size.x, 2 / size.y);
        u.usual.value = (LINE.wide * high) / 620;
        [u.deep.value, u.hue.value] = scene.userData.lined ?? [LINE.deep, LINE.saturation]; // (on film what they wear is darker already, and brighter: footage.js)
        u.hue.value *= calm;
      });
      scene.children.push(all);
    },
    off() {
      if (!where) return;
      where.children.pop();
      where.matrixWorldAutoUpdate = true;
      where = null;
      all.children.length = used = full = 0;
    },
    dispose: () => [...pool, ...crowds].forEach((s) => s.material.dispose()),
  };
}

/**
 * cel.js — how the film is drawn: half a cartoon (the owner, 2026-12-22:
 * "cell shade everything so it feels more stylised"; and then, seeing it
 * in steps all over: "the stepped gradient doesn't work on the round
 * shapes. A cell shaded shadow for the cast shadow, and a gradient to imply
 * soft roundedness").
 *
 * So what is round stays round, and what a thing throws on another has an
 * edge, as if cut out. A shaded side is bluer, not greyer (there is no
 * black in this film). It is in three's own shaders, changed once, here: so
 * everything made of `clay`, `glow` or `veil` has it, also what a scene
 * changed further for itself.
 *
 * The line is drawn afterwards, over the finished picture, where one thing
 * is in front of another. It is the thing's own colour, a good deal deeper;
 * what is far away hardly has one, nor what stands in the haze (haze.js).
 *
 *   const cel = drawn(renderer)
 *   cel.render(scene, camera, target)   to the window, or into a picture (headcam.js)
 *   cel.lines = false                   without the line round things: for who has a slow machine. People keep theirs (outline.js)
 */
import * as THREE from 'three';
import { TELLS, telling } from './haze.js';
import { outlines } from './outline.js';

const chunk = THREE.ShaderChunk;
if (!chunk.celDone) {
  chunk.celDone = '';
  const sharp = (name) => {
    chunk[name] = chunk[name].replace(/\? (get(?:Point)?Shadow\((?:[^()]|\([^()]*\))*\))/g, '? smoothstep( 0.42, 0.58, $1 )');
  };
  ['lights_fragment_begin', 'shadowmask_pars_fragment'].forEach(sharp);
  // The haze behind working hands (headcam.js) is a near one, and never takes anybody away altogether; the one at the end of a corridor does.
  chunk.fog_fragment = chunk.fog_fragment.replace('gl_FragColor.rgb = mix(', 'fogFactor *= mix( 0.6, 1.0, smoothstep( 4.0, 27.0, fogFar ) );\n\tgl_FragColor.rgb = mix(');
  chunk.opaque_fragment = `#ifdef STANDARD
  {
    const vec3 seen = vec3( 0.25, 0.6, 0.15 );
    float level = dot( totalDiffuse, seen ) / max( dot( diffuseColor.rgb, seen ), 0.001 );
    outgoingLight += totalDiffuse * ( mix( vec3( 0.86, 0.94, 1.12 ), vec3( 1.0 ), smoothstep( 0.4, 1.0, level ) ) - 1.0 );
  }
#endif
${chunk.opaque_fragment}`;
}

export function drawn(renderer) {
  const looks = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    uniforms: { map: { value: null }, deep: { value: null }, px: { value: new THREE.Vector2() }, range: { value: new THREE.Vector2() }, ink: { value: new THREE.Color() }, far: { value: new THREE.Vector2() }, much: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
    // Of a flat thing the depth runs straight over the picture: only where it bends there is an edge.
    fragmentShader: `uniform sampler2D map,deep; uniform vec2 px,range,far; uniform vec3 ink; uniform float much; varying vec2 vU;
      float at(vec2 o){ return texture2D(deep,vU+o*px).x; }
      void main(){
        vec4 c=texture2D(map,vU);
        float haze=0.; if(c.a>.95){ haze=(1.-c.a)/${TELLS.toFixed(3)}; c.a=1.; }
        c.rgb=min(c.rgb,c.a); // (at an edge: never brighter than it is there)
        float d=at(vec2(0.)); float n=range.x; float f=range.y;
        float z=n*f/(f-d*(f-n)); float k=z*z*(f-n)/(n*f);
        float e=0.; float lim=.07+.006*z;
        e+=smoothstep(lim,lim*1.6,(at(vec2(1.,0.))+at(vec2(-1.,0.))-2.*d)*k);
        e+=smoothstep(lim,lim*1.6,(at(vec2(0.,1.))+at(vec2(0.,-1.))-2.*d)*k);
        e+=smoothstep(lim,lim*1.6,(at(vec2(.7,.7))+at(vec2(-.7,-.7))-2.*d)*k);
        e+=smoothstep(lim,lim*1.6,(at(vec2(.7,-.7))+at(vec2(-.7,.7))-2.*d)*k);
        e=min(e/2.6,1.)*mix(.8,.22,smoothstep(far.x,far.y,z))*(1.-min(1.2*haze,1.))*c.a*much;
        gl_FragColor=vec4(mix(c.rgb,c.rgb*.35+ink*.5,e),c.a);
      }`,
  });
  const u = looks.uniforms;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), looks);
  quad.frustumCulled = false;
  const page = new THREE.Scene().add(quad);
  const eye = new THREE.Camera();
  const rough = {};
  /** What it is drawn on first. For the window in its own colours, so what is see-through mixes as it would there. */
  const sheet = (w, h, target) => {
    const key = target ? `${w},${h}` : 'window';
    let o = rough[key];
    if (!o) {
      o = rough[key] = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: target ? THREE.HalfFloatType : THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
      if (!target) {
        o.isXRRenderTarget = true;
        o.texture.colorSpace = THREE.SRGBColorSpace;
        o.texture.internalFormat = 'RGBA8'; // and not converted once more by the machine
      }
    }
    o.setSize(w, h);
    return o;
  };
  const size = new THREE.Vector2();
  const lines = outlines();
  /** How high the frame is in the picture, in real px. */
  const tall = (camera) => (camera.view?.enabled ? camera.view.fullHeight * renderer.getPixelRatio() : size.y);
  const api = {
    lines: true,
    /**
     * `part`: only that much of the target is looked at ([x, y, w, h], in parts of it).
     * `much`: of the line. A picture held before everything (headcam.js) has its own; what is behind that shows none.
     */
    render(scene, camera, target = null, part = null, much = 1) {
      renderer.into = target; // (what is drawn in between is drawn on a sheet they all share: the motion logger asks for whom)
      if (target) size.set(target.width, target.height);
      else renderer.getDrawingBufferSize(size);
      // Also without the lines: what was looked at last is somewhere else by now, and the rest would be black.
      const only = (on) => {
        on.scissorTest = !!part;
        if (part) on.scissor.set(...part.map((v, i) => Math.round(v * (i % 2 ? size.y : size.x))));
      };
      if (target) only(target);
      telling.value = api.lines ? 1 : 0;
      if (!api.lines) {
        renderer.setRenderTarget(target);
        if (target) renderer.clear();
        lines.round(scene, size, tall(camera)); // (whoever is there keeps theirs: the owner's)
        renderer.render(scene, camera);
        lines.off();
        return;
      }
      const o = sheet(size.x, size.y, target);
      if (target) only(o);
      renderer.setRenderTarget(o);
      renderer.clear();
      lines.round(scene, size, tall(camera));
      renderer.render(scene, camera);
      lines.off();
      const thick = target ? Math.max(size.y / 520, 0.8) : renderer.getPixelRatio();
      u.much.value = much;
      u.map.value = o.texture;
      u.deep.value = o.depthTexture;
      u.px.value.set(thick / size.x, thick / size.y);
      u.range.value.set(camera.near, camera.far);
      u.far.value.set(...(target ? [3, 14] : [13.5, 19]));
      u.ink.value.set('#3f51a5');
      if (!target) u.ink.value.convertLinearToSRGB();
      renderer.setRenderTarget(target);
      renderer.render(page, eye);
    },
    dispose() {
      Object.values(rough).forEach((o) => {
        o.depthTexture.dispose();
        o.dispose();
      });
      lines.dispose();
      looks.dispose();
      quad.geometry.dispose();
    },
  };
  return api;
}

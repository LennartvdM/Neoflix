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
 * is in front of another. It lies on the thing itself, along the inside of
 * its edge, and it is the thing's own colour, a little deeper: never a dark
 * hair in between the thing and what is behind it (the owner, 2026-12-28:
 * "dirty black outline … a thin half-pixel space sitting in between the asset
 * and the void … dropping the blackness and making it slightly thicker but
 * intruding on the asset itself"). What is far away hardly has one, nor what
 * stands in the haze (haze.js).
 * People have one of their own (outline.js), and neither that nor what lies
 * against it gets this one as well: a line with a thin dark line along both
 * sides (the owner, 2026-12-28), since the day it became solid.
 *
 *   const cel = drawn(renderer)
 *   cel.render(scene, camera, target)   to the window, or into a picture (headcam.js)
 *   cel.lines = false                   without the line round things: for who has a slow machine. People keep theirs (outline.js)
 *   picture(w, h)                       a picture to draw into
 *
 * MEMORY. All of it is drawn on a sheet first, four samples to a pixel: some 40 bytes of each. A window full of that is
 * 40 MB on a phone, so there is one of a size and no more, and one that nobody has drawn on for a while is thrown away.
 * (Until 2026-12-26 there was one for every size there had ever been, for good. In a window higher than wide the size changed
 * at every frame of a journey: 3 GB after six slides. The owner, on a Galaxy A25: "slows down with every subsequent slide and
 * eventually crashes". `scripts/travelling-memory.mjs` watches it.) What is drawn on a sheet and laid into a picture needs no
 * samples there, nor depth; and in the colours of a screen a byte is enough, half of what it took.
 */
import * as THREE from 'three';
import { LINED, TELLS, telling } from './haze.js';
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
    // Of skin (there is only on film: footage.js) the shaded side is warmer, as blood is; bluer it was grey, and whoever had it a ghoul (the owner, 2026-12-28).
    float skin = smoothstep( 0.18, 0.36, ( diffuseColor.r - diffuseColor.b ) / max( diffuseColor.r, 0.001 ) ) * smoothstep( 0.42, 0.6, diffuseColor.r ) * ( 1.0 - smoothstep( 0.6, 0.75, ( diffuseColor.r - diffuseColor.b ) / max( diffuseColor.r, 0.001 ) ) );
    outgoingLight += totalDiffuse * ( mix( mix( vec3( 0.86, 0.94, 1.12 ), vec3( 1.26, 1.04, 0.92 ), skin ), vec3( 1.0 ), smoothstep( 0.4, 1.0, level ) ) - 1.0 );
  }
#endif
${chunk.opaque_fragment}`;
}

/** To draw a scene into (`cel.render`), and to be shown on something: as light as it can be. */
export const picture = (w, h) => new THREE.WebGLRenderTarget(w, h, { colorSpace: THREE.SRGBColorSpace, depthBuffer: false });
/** The line: how far it comes in from the edge, in px, and how much of the ink is in it. */
const [WIDE, TINT] = [2.6, 0.4];
/** A sheet nobody has drawn on for so many frames goes; `soon`, when another size is asked for. */
const STALE = { ever: 90, soon: 3 };

export function drawn(renderer) {
  const looks = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
    uniforms: { map: { value: null }, deep: { value: null }, px: { value: new THREE.Vector2() }, one: { value: new THREE.Vector2() }, range: { value: new THREE.Vector2() }, tint: { value: new THREE.Color() }, far: { value: new THREE.Vector2() }, much: { value: 1 }, sure: { value: 0.86 }, faint: { value: 0.22 }, was: { value: null }, all: { value: new THREE.Vector2(1, 1) }, went: { value: new THREE.Vector3(1, 0, 0) }, bare: { value: new THREE.Vector4(0, 0, 1, 1) }, fades: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
    // Of a flat thing the depth runs straight over the picture: only where it bends there is an edge.
    fragmentShader: `uniform sampler2D map,deep; uniform vec2 px,one,range,far; uniform vec3 tint; uniform sampler2D was; uniform vec2 all; uniform vec3 went; uniform vec4 bare; uniform float much,sure,faint,fades; varying vec2 vU;
      float by(vec2 p,vec2 o){ return texture2D(deep,vU+p+o*px).x+texture2D(deep,vU+p-o*px).x; }
      // How much of a line there is at a pixel (x), and whether there is an edge near it at all, on whichever side (y).
      vec2 edge(vec2 p){
        float d=texture2D(deep,vU+p).x; float n=range.x; float f=range.y;
        float z=n*f/(f-d*(f-n)); float k=z*z*(f-n)/(n*f); float lim=.09+.008*z;
        vec4 b=(vec4(by(p,vec2(1.,0.)),by(p,vec2(0.,1.)),by(p,vec2(.7,.7)),by(p,vec2(.7,-.7)))-2.*d)*k;
        float e=min(dot(smoothstep(lim,lim*1.6,b),vec4(1.))/2.6,1.)*mix(.8,faint,smoothstep(far.x,far.y,z));
        return vec2(e,any(greaterThan(abs(b),vec4(lim)))?1.:0.);
      }
      float lined(vec2 o){ float a=texture2D(map,vU+o*px).a; return a>.95?smoothstep(${LINED.toFixed(4)}*sure,${(LINED * 0.96).toFixed(4)},1.-a):0.; }
      vec4 seen(){
        vec4 c=texture2D(map,vU);
        float haze=0.; if(c.a>.95){ haze=(1.-c.a)/${TELLS.toFixed(3)}; c.a=1.; }
        c.rgb=min(c.rgb,c.a); // (at an edge: never brighter than it is there)
        if(much<=0.||c.a<=0.) return c; // (where nothing is there is no line either: on a phone half of the window)
        vec2 z=edge(vec2(0.)); float e=z.x;
        // The depth has one value to a pixel, so the line has steps where the thing itself has none. Only along an edge, a few pixels in a hundred, those round it are asked too.
        if(z.y>0.) e=.4*e+.15*(edge(vec2(one.x,0.)).x+edge(vec2(-one.x,0.)).x+edge(vec2(0.,one.y)).x+edge(vec2(0.,-one.y)).x);
        e*=(1.-min(1.2*haze,1.))*c.a*much;
        // Where somebody has a line of their own there is not one more beside it. (One pixel further than the line itself reaches: with less a thin one was left, just inside of theirs. The owner, 2026-12-28: "an odd layer inside the caps".)
        if(e>0.){
          // (All the way out, in steps no wider than such a line is: with fewer a thin one was missed here and there, and there were dashes on a face.)
          float own=lined(vec2(0.)); vec2 r=(1.+1.5*one/px)/4.;
          for(int i=1;i<5;i++){
            vec2 a=float(i)*r; vec2 b=.75*a;
            own=max(own,max(max(lined(vec2(a.x,0.)),lined(vec2(-a.x,0.))),max(lined(vec2(0.,a.y)),lined(vec2(0.,-a.y)))));
            own=max(own,max(max(lined(b),lined(-b)),max(lined(vec2(b.x,-b.y)),lined(vec2(-b.x,b.y)))));
          }
          e*=1.-own;
        }
        return vec4(mix(c.rgb,pow(max(c.rgb,0.),vec3(1.25))*tint,e),c.a);
      }
      void main(){
        gl_FragColor=seen();
        if(fades>0.) { vec2 at=gl_FragCoord.xy/all*went.x+went.yz; vec2 in_=step(bare.xy,at)*step(at,bare.zw); gl_FragColor=mix(gl_FragColor,texture2D(was,at),fades*in_.x*in_.y); }
      }`,
  });
  const u = looks.uniforms;
  const all_ = new THREE.Vector2();
  let over = null; // one picture going over into the next
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), looks);
  quad.frustumCulled = false;
  const page = new THREE.Scene().add(quad);
  const eye = new THREE.Camera();
  const rough = {};
  let frames = 0;
  const drops = (after) => Object.entries(rough).forEach(([key, o]) => {
    if (frames - o.used <= after) return;
    o.depthTexture.dispose();
    o.dispose();
    delete rough[key];
  });
  /** What it is drawn on first. For the window in its own colours, so what is see-through mixes as it would there. */
  const sheet = (w, h, target) => {
    const samples = renderer.spares?.samples ? 0 : 4;
    const key = (target ? `${w},${h}` : 'window') + (samples ? '' : ' bare');
    let o = rough[key];
    if (!o) {
      drops(STALE.soon);
      o = rough[key] = new THREE.WebGLRenderTarget(w, h, { samples, colorSpace: THREE.SRGBColorSpace, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
      if (!target) {
        o.isXRRenderTarget = true;
        o.texture.internalFormat = 'RGBA8'; // and not converted once more by the machine
      }
    }
    o.setSize(w, h);
    o.used = frames;
    return o;
  };
  const size = new THREE.Vector2();
  // One set for the window and one for the picture in it: that has a haze of its own (fog), and with one set for both every program was looked up anew, twice a frame.
  const [out, in_] = [outlines(), outlines()];
  /** How high the frame is in the picture, in real px. */
  const tall = (camera) => (camera.view?.enabled ? camera.view.fullHeight * renderer.getPixelRatio() : size.y);
  const api = {
    lines: true,
    /** What is in the window now (just drawn: in the same breath) goes over into what comes next, in `ms`. For when all that is on film gets other colours (stage.js, `calms`). */
    keeps(ms) {
      renderer.setRenderTarget(null);
      const { x, y } = renderer.getDrawingBufferSize(u.all.value);
      u.was.value?.dispose();
      u.was.value = new THREE.FramebufferTexture(x, y);
      renderer.copyFramebufferToTexture(u.was.value);
      over = { from: performance.now(), ms };
      u.went.value.set(1, 0, 0);
    },
    /**
     * Where that picture lies by now: `k` times as large, from [x, y] (in parts of the window, from the foot). The camera goes on leaning in meanwhile, and the picture that goes has to lean in along with it, or one sees
     * everybody twice. (The owner, 2026-12-30: "they don't scale and thus heavy ghosting shows … I mean scale synchronously".)
     */
    goes(k, x, y) {
      u.went.value.set(k, x, y);
    },
    /**
     * `part`: only that much of the target, or of the window, is looked at ([x, y, w, h], in parts of it).
     * `strip`: only that of the window is there at all ([x, y, w, h] in real px, from the top left; the camera sees that much too).
     * `much`: of the line. A picture held before everything (headcam.js) has its own; what is behind that shows none.
     */
    render(scene, camera, target = null, part = null, much = 1, strip = null) {
      renderer.into = target; // (what is drawn in between is drawn on a sheet they all share: the motion logger asks for whom)
      if (target) size.set(target.width, target.height);
      else renderer.getDrawingBufferSize(size);
      const high = size.y;
      if (strip) size.set(strip[2], strip[3]);
      // Also without the lines: what was looked at last is somewhere else by now, and the rest would be black.
      const only = (on) => {
        on.scissorTest = !!part;
        if (part) on.scissor.set(...part.map((v, i) => Math.round(v * (i % 2 ? size.y : size.x))));
      };
      if (target) only(target);
      telling.value = api.lines ? 1 : 0;
      const o = sheet(size.x, size.y, target);
      if (target || part) only(o);
      renderer.setRenderTarget(o);
      renderer.clear();
      const lines = target ? in_ : out;
      const draws = () => {
        if (!renderer.spares?.round) lines.round(scene, size, tall(camera));
        renderer.render(scene, camera);
        lines.off();
      };
      const { behind } = scene.userData;
      if (behind) {
        // Through an opening there is more than would fit there (corridors.js, `through`): first that, and only as far as the opening goes; then all that is on this side of it, over it.
        const { inside, outside, x, y, w, h } = behind;
        const [l, t] = [Math.max(0, Math.floor(x * size.x) - 8), Math.max(0, Math.floor(y * size.y) - 8)]; // (a little more than it is: cut to the pixel there was a black sliver at the threshold)
        // The background everywhere first: laid inside the opening only, the far end of the corridor was black.
        const { background } = scene;
        if (background?.isColor) {
          const [was, alpha] = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha()];
          renderer.setClearColor(background, 1);
          renderer.clear();
          renderer.setClearColor(was, alpha);
        }
        o.scissorTest = true;
        o.scissor.set(l, t, Math.max(1, Math.min(size.x, Math.ceil((x + w) * size.x) + 8) - l), Math.max(1, Math.min(size.y, Math.ceil((y + h) * size.y) + 8) - t));
        renderer.setRenderTarget(o);
        outside.visible = false;
        draws();
        only(o);
        renderer.setRenderTarget(o);
        outside.visible = true;
        inside.visible = renderer.autoClear = false;
        scene.background = null; // (a colour is a clear, whatever one asks)
        draws();
        scene.background = background;
        inside.visible = renderer.autoClear = true;
      } else draws();
      if (part && !target) return void (o.scissorTest = false); // (`parts` in stage.js: it is not to be seen)
      const thick = WIDE * (target ? Math.max(size.y / 520, 0.8) : renderer.getPixelRatio());
      u.much.value = api.lines && !renderer.spares?.lines ? much : 0;
      u.fades.value = 0;
      if (over && !target) {
        const { x, y } = renderer.getDrawingBufferSize(all_);
        // (Outside the strip that was drawn there is nothing of it.)
        if (strip) u.bare.value.set((strip[0] + 1) / x, (y - strip[1] - strip[3] + 1) / y, (strip[0] + strip[2] - 1) / x, (y - strip[1] - 1) / y);
        else u.bare.value.set(0, 0, 1, 1);
        const k = (performance.now() - over.from) / over.ms;
        if (k < 1 && x === u.all.value.x && y === u.all.value.y) u.fades.value = 1 - k * k * (3 - 2 * k);
        else {
          u.was.value.dispose();
          u.was.value = over = null;
        }
      }
      u.map.value = o.texture;
      u.deep.value = o.depthTexture;
      u.px.value.set(thick / size.x, thick / size.y);
      u.one.value.set(1 / size.x, 1 / size.y);
      u.range.value.set(camera.near, camera.far);
      u.far.value.set(...(target ? [3, 14] : [13.5, 19]));
      // In a picture nothing is hazed, so also half of such a line can be told for what it is; and far down a corridor there is none of the other: the frames of doors were all dashes.
      u.sure.value = target ? 0.35 : 0.86;
      u.faint.value = target ? 0 : 0.22;
      // What the thing's own colour goes by: a little towards the ink, and no darker than that. (On film it is another one: footage.js.)
      const ink = u.tint.value.set(scene.userData.ink ?? '#3f51a5').convertLinearToSRGB();
      const top = Math.max(ink.r, ink.g, ink.b);
      ink.setRGB(...[ink.r, ink.g, ink.b].map((v) => 0.95 * (1 - TINT + (TINT * v) / top)), THREE.LinearSRGBColorSpace);
      if (target) ink.convertSRGBToLinear();
      renderer.setRenderTarget(target);
      const by = renderer.getPixelRatio();
      if (strip) renderer.setViewport(strip[0] / by, (high - strip[1] - strip[3]) / by, strip[2] / by, strip[3] / by);
      renderer.render(page, eye);
      if (strip) renderer.setViewport(0, 0, renderer.domElement.width / by, high / by);
      if (target) return;
      frames += 1;
      drops(STALE.ever);
    },
    dispose() {
      Object.values(rough).forEach((o) => {
        o.depthTexture.dispose();
        o.dispose();
      });
      out.dispose();
      in_.dispose();
      looks.dispose();
      quad.geometry.dispose();
    },
  };
  return api;
}

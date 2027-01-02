/**
 * broll.js — people of flesh and blood, in the picture.
 *
 * The owner: "mainly there to prove that humans are already doing it and the animation isn't just an abstract fiction";
 * "their job was to show evidence of real life people and that's all they ever had to do". So they come, are seen, and go.
 * The rules, what was tried before, and which shots there are and are still wanted: REAL-FOOTAGE.md. In short:
 *
 * - It moves, or it isn't here. (A photograph that posed as a shot was most of what was wrong with it.)
 * - One way in and one way out, everywhere: `KEYS`. Nothing else happens to it, neither here nor in the clip.
 * - A plain picture, whole and sharp to its edge, with corners a little round (the owner, 2026-12-31, of the soft edge it had: "a funeral vibe. Normal borders is good just make it fade blur in and
 *   out"). Only while it comes and goes it is out of focus, and then its edge is as well. No frame, no line, no shadow.
 * - Once a visit, never with sound, large, and behind everything: never behind the words.
 *
 *   const real = broll('glasses', { h: 3.3 })   public/videos/broll/glasses.mp4, and .webp: the one picture of it
 *   group.add(real)
 *   real.plays(second)        at that second of the clip (`left` 0: it has to go now; `gone`: they have left the scene, and what has not begun by then does not begin any more)
 *
 * `on`: on a screen that is there already (`yours`): `h` is then the height of a unit that the scene scales itself.
 *
 * The cuts are made by scripts/broll-cut.py. Look at them with scripts/film-strip.mjs (every picture) and
 * scripts/footage-look.mjs (on the page). A clip is fetched some seconds before it is to be seen; if it isn't there in time it is
 * left out that visit. For who wants less motion or has a slow line the film stands still; where that is during a shot, it is its one picture.
 */
import * as THREE from 'three';
import { LINED } from './haze.js';
import { clamp } from './kit.js';
import { assetUrl } from '../../lib/utils/assetUrl.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia.js';

/** What there is: how wide for its height, and how long. */
export const BROLL = {
  glasses: { ratio: 480 / 854, lasts: 4.4 }, // takes them up, puts them on, and looks
  notes: { ratio: 800 / 500, lasts: 3.85 }, // a hand writes, beside the screen with the clips
  points: { ratio: 896 / 504, lasts: 3 }, // points at one of the clips, and a colleague writes it down
  plans: { ratio: 720 / 516, lasts: 3.95 }, // the next session, on the board
  agreed: { ratio: 720 / 516, lasts: 3.9 }, // at that same board: turns round, smiles, and a thumb up
  watch: { ratio: 896 / 504, lasts: 4.15 }, // in a row at the table, looking at the same screen
  setup: { ratio: 640 / 336, lasts: 4.55 }, // lets go of the camera, steps back, looks whether it sees him, and goes to the others
};

/** Seconds. It comes up out of the blur and goes back into it: a glance, not a memory. */
export const KEYS = { comes: 0.7, goes: 0.6 };
const FAR = 0.09; // how far out of focus, in parts of its height
const CORNER = 0.035; // how round, in parts of its height
const PAD = 0.1; // so much room round it, in parts of its height, to be out of focus in
const AHEAD = 9; // so many seconds before it is to be seen it is fetched
const soft = (k) => k * k * (3 - 2 * k);

/** Who comes back to a scene sees it again, once: so many seconds after setting off for it. */
export const AGAIN = 2.6;

/** How much of them there is to see at all: beside a page the film is too small for them (Film.jsx). */
export const real = { k: 1 };

export function broll(name, { h = 3, on = false } = {}) {
  const { ratio, lasts } = BROLL[name];
  const uniforms = { map: { value: null }, k: { value: 0 }, blur: { value: 0 }, ratio: { value: ratio }, pad: { value: on ? 0 : PAD }, corner: { value: on ? 0.06 : CORNER } };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(h * ratio + (on ? 0 : 2 * PAD * h), h + (on ? 0 : 2 * PAD * h)), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    // The line round things is drawn afterwards, by their depth (cel.js): so also of what is behind this, straight through it. As far as this covers
    // it, it says what a line round somebody says: not one more here.
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ConstantAlphaFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    blendAlpha: 1 - LINED,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float ratio,blur,k,pad,corner; varying vec2 vU;
      void main(){
        // In parts of its height, from its middle; and how far that is outside its edge.
        vec2 p=(vU-.5)*(vec2(ratio,1.)+2.*pad); vec2 at=p/vec2(ratio,1.)+.5;
        vec2 q=abs(p)-vec2(ratio,1.)*.5+corner; float off=length(max(q,0.))+min(max(q.x,q.y),0.)-corner;
        // The edge is sharp when the picture is, and as far out of focus as that otherwise.
        float w=max(fwidth(off)*.75,blur*${PAD.toFixed(2)});
        float e=(1.-smoothstep(-w,w,off))*k;
        if (e<.004) discard;
        float soft=blur;
        vec3 ink=texture2D(map,clamp(at,0.,1.)).rgb; // as it was filmed: no light of ours on it
        if (soft>.001) { // all that lies round it, each out of a coarser picture of it, so that they join up
          vec3 all=vec3(0.); float far=${FAR.toFixed(3)}*soft; float lod=log2(max(far*.45*float(textureSize(map,0).y),1.));
          for (int i=0;i<12;i++) { float t=float(i)*2.4; float d=far*sqrt((float(i)+.5)/12.); all+=textureLod(map,clamp(at+d*vec2(cos(t)/ratio,sin(t)),0.,1.),lod).rgb; }
          ink=mix(ink,all/12.,smoothstep(0.,.25,soft));
        }
        gl_FragColor=vec4(ink,e);
      }`,
  }));
  o.renderOrder = 1; // (after the lines of what is behind it: else those run through it)
  o.visible = false;
  const photograph = prefersReducedMedia();
  let [asked, begun, was] = [false, false, -1];
  let video = null;
  let map = null; // once it can be shown
  const fetches = () => {
    asked = true;
    if (photograph) return void new THREE.TextureLoader().load(assetUrl(`videos/broll/${name}.webp`), (t) => (map = t));
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: assetUrl(`videos/broll/${name}.mp4`) });
    video.addEventListener('canplay', () => {
      const t = new THREE.VideoTexture(video);
      Object.assign(t, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); // (to be out of focus with)
      t.needsUpdate = true;
      map = t;
    }, { once: true });
  };
  let there = false; // it could be shown when it had to begin
  o.plays = (at, left = 1, gone = false) => {
    if (!gone) begun = at > 0;
    const second = gone && !begun ? -1 : at;
    o.userData.clip = { video, second, texture: () => map }; // (for scripts/film-strip.mjs)
    globalThis.__footage?.(name, second, lasts); // (for scripts/footage-look.mjs)
    if (second > -AHEAD && second < lasts && real.k > 0 && !asked) fetches();
    if (second <= 0 || photograph) there = !!map;
    const comes = photograph ? 1 : clamp(second / KEYS.comes);
    const goes = Math.min(photograph ? 1 : clamp((lasts - second) / KEYS.goes), left, real.k);
    uniforms.map.value = map;
    const there_ = Math.min(comes, goes);
    uniforms.blur.value = 1 - soft(there_);
    uniforms.k.value = soft(clamp(there_ * 1.5)); // (there before it is sharp)
    o.visible = there && second > 0 && second < lasts && goes > 0;
    if (!video || !map) return o;
    if (!o.visible) {
      if (!video.paused) video.pause();
      // Ready for the next visit: at its beginning again.
      if (video.currentTime > 0.02 && !video.seeking) video.currentTime = 0;
      return o;
    }
    // (On a slow machine the film falls behind it: then it waits, and does not jump back. And if it lags itself it
    // does not catch up every time: it would do nothing but seek, and never show anything.)
    const ahead = video.currentTime - second;
    if (ahead > 0.3 && !video.paused) video.pause();
    if (!video.seeking && ahead < -1) video.currentTime = second;
    // Every picture is handed over here: a video nobody has handed over yet is black.
    if (video.readyState > 1 && !video.seeking && video.currentTime !== was) {
      was = video.currentTime;
      map.needsUpdate = true;
    }
    if (video.paused && !video.ended && ahead < 0.05) video.play().catch(() => {});
    return o;
  };
  return o;
}

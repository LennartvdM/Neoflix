/**
 * broll.js — people of flesh and blood, in the back of the picture.
 *
 * The owner, 2026-12-22: snippets from the researcher's own film "as
 * impressionistic additions to the animations … mainly there to prove that
 * humans are already doing it and the animation isn't just an abstract
 * fiction". They need not follow that film; they say here what the scene
 * says.
 *
 * So: large, behind whoever is acting it out, without an edge, and in the
 * colours it has: "Their job was to show evidence of real life people and
 * that's all they ever had to do.. No need to sustain the story further." (It
 * was in the film's own inks first; then it is one more drawing.) It plays
 * once, and goes, and does not come back. Never with sound.
 *
 *   const real = broll('glasses', { h: 4.4 })   public/videos/broll/glasses.mp4, and .webp: the one picture of it
 *   group.add(real)
 *   real.plays(second)        at that second of the clip: it comes up, plays, and is gone (`left` 0: it has to go now)
 *
 * Or on a screen (`yours`): then it has an edge after all, `{ h, round }`, with
 * corners that round, in parts of its height.
 *
 * `on`: a function that says whether it is wanted at all (`clipOn` in
 * places.js: the editor can switch it off). Off, it is not fetched either.
 *
 * It is fetched when it is first to be seen. Who wants less motion, or has
 * a slow line, gets the one picture.
 */
import * as THREE from 'three';
import { clamp } from './kit.js';
import { assetUrl } from '../../lib/utils/assetUrl.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia.js';
import { footage } from './footage.js';
import { bumpContent } from '../../lib/contentVersion.js';
import { isSideWindow } from '../../pages/toolbox/previewChannel.js';

/** In the Studio's frame a scene is one picture: there the footage is in it, so that its switch does something. */
const posing = typeof window !== 'undefined' && isSideWindow(window.name);

/** What there is: how wide for its height; `still`: there is only the picture. */
export const BROLL = {
  glasses: { ratio: 360 / 640, lasts: 7.6 },
  setup: { ratio: 640 / 336, lasts: 5.9 }, // sets the camera up, seen from the camera; lets go of it at 4.2
};

export function broll(name, { h = 4, soft = 0.3, round = 0, on = () => true } = {}) {
  const { ratio, still, lasts } = BROLL[name];
  const uniforms = {
    map: { value: null },
    k: { value: 0 },
    ratio: { value: ratio },
    soft: { value: soft },
    corner: { value: round },
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(h * ratio, h), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float k,ratio,soft,corner; varying vec2 vU;
      void main(){
        vec2 q=(1.-abs(vU*2.-1.))*vec2(ratio,1.)/min(ratio,1.);
        float e;
        if (corner>0.) {
          vec2 c=abs(vU-.5)*vec2(ratio,1.)-vec2(ratio,1.)*.5+corner;
          float d=length(max(c,0.))-corner;
          e=1.-smoothstep(-fwidth(d),0.,d);
        } else e=smoothstep(0.,soft*2.,q.x)*smoothstep(0.,soft*2.,q.y);
        gl_FragColor=vec4(texture2D(map,vU).rgb,e*k); // as it was filmed: no light of ours on it
      }`,
  }));
  o.renderOrder = -1;
  o.visible = false;
  let video = null;
  let asked = false;
  let wanted = 0;
  let over = false; // it has been
  let moving = null;
  let was = -1;
  const fetch_ = () => {
    asked = true;
    const picture = new THREE.TextureLoader().load(assetUrl(`videos/broll/${name}.webp`), (t) => {
      uniforms.map.value ??= t;
      if (!posing) return;
      footage.came += 1; // the picture that was drawn had none in it yet
      bumpContent();
    });
    if (still || prefersReducedMedia()) return;
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: assetUrl(`videos/broll/${name}.mp4`) });
    // Until it is where it should be there is the one picture, not its beginning.
    const starts = () => {
      moving = new THREE.VideoTexture(video);
      moving.needsUpdate = true;
      uniforms.map.value = moving;
      picture.dispose();
    };
    video.addEventListener('loadeddata', () => {
      if (wanted < 0.3) return starts();
      video.addEventListener('seeked', starts, { once: true });
      video.currentTime = Math.min(wanted, video.duration - 0.05);
    }, { once: true });
  };
  /** Up in the second before its first, away in its last: it never stands still in view. */
  o.plays = (second, left = 1) => {
    const wants = on();
    if (second > lasts) over = true;
    const k = !wants ? 0 : posing ? left : over ? 0 : left * Math.min(clamp((second + 0.4) / 1.0), clamp((lasts - 0.15 - second) / 1.1));
    wanted = Math.max(second, 0);
    if (wants && (posing || (!over && second > -4)) && !asked) fetch_();
    uniforms.k.value = k * k * (3 - 2 * k);
    o.visible = k > 0.003 && !!uniforms.map.value;
    if (!moving) return o;
    if (k <= 0 || second < 0) {
      if (!video.paused) video.pause();
      return o;
    }
    // (Not every time it lags: on a slow machine it would do nothing but seek, and never show anything.)
    if (!video.seeking && Math.abs(video.currentTime - second) > 1) video.currentTime = second;
    // Every picture is handed over here: a video nobody has handed over yet is black.
    if (video.readyState > 1 && video.currentTime !== was) {
      was = video.currentTime;
      moving.needsUpdate = true;
    }
    if (video.paused && !video.ended) video.play().catch(() => {});
    return o;
  };
  return o;
}

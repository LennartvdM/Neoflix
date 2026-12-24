/**
 * broll.js — people of flesh and blood, in the back of the picture.
 *
 * The owner, 2026-12-22: snippets from the researcher's own film "as
 * impressionistic additions to the animations … mainly there to prove that
 * humans are already doing it and the animation isn't just an abstract
 * fiction". They need not follow that film; they say here what the scene
 * says.
 *
 * So: large, behind whoever is acting it out, in the colours it has, and seen
 * through a camera that finds its focus: it comes in as a blur, is sharp within
 * half a second (and hunts a little, as they do), and goes by losing it again.
 * "It's just shots of slice of life impressions that serve as evidence that
 * this isn't theoretical". (It only faded, and slowly: "like we're
 * remembering someone who has passed away", "a fading postcard of better
 * days". Then it was a print with a white edge, flicked in: still a postcard.
 * The blur is the owner's, and baked: scripts/broll-soft.sh.) "Their job was
 * to show evidence of real life people and that's all they ever had to do..
 * No need to sustain the story further." So once, and it does not come back.
 * Never with sound.
 *
 *   const real = broll('glasses', { h: 4.4 })   public/videos/broll/glasses.mp4, and .webp: the one picture of it
 *   group.add(real)
 *   real.plays(second)        at that second of the clip: it comes into focus, plays, and is gone (`left` 0: it has to go now)
 *
 * Or on a screen (`yours`): then without that edge, `{ h, round }`, with
 * corners that round, in parts of its height.
 *
 * It is fetched when it is first to be seen. Who wants less motion, or has
 * a slow line, gets the one picture.
 */
import * as THREE from 'three';
import { clamp } from './kit.js';
import { assetUrl } from '../../lib/utils/assetUrl.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia.js';

/** What there is: how wide for its height; `still`: there is only the picture. */
export const BROLL = {
  glasses: { ratio: 360 / 640, lasts: 2.65 },
  setup: { ratio: 640 / 336, lasts: 5.9 }, // sets the camera up, seen from the camera; lets go of it at 4.2
  sees: { ratio: 640 / 412, lasts: 2.25 }, // through such glasses: up from the table, the room, round to a colleague
  // From the researcher's session film, of which we have single pictures only: so these are photographs.
  films: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p003' }, // the camera runs: they are in it themselves, and the room behind them
  asks: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p034' }, // before a screen, chin on the hand, and a colleague beside them
  plans: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p013' }, // on the wall: the next session, "#20"
  meets: { ratio: 720 / 406, lasts: 2.8, still: 'videos/session/p126' }, // round the table
  ward: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p017' }, // a corridor, with the word on its wall, and one of them walking by
};

const [COMES, GOES] = [0.75, 0.5]; // seconds
const ROOM = 0.2; // round it, in parts of its height: out of focus its edge is wide
/** How far out of focus, 0 to 1: it is there, not quite, and there. */
const finds = (k) => (1 - clamp(k / 0.62)) ** 1.6 + 0.2 * Math.sin(Math.PI * clamp((k - 0.62) / 0.38)) ** 2;

export function broll(name, { h = 4, round = 0, solid = !round } = {}) {
  const { ratio, still, lasts } = BROLL[name];
  const uniforms = {
    map: { value: null },
    k: { value: 0 },
    ratio: { value: ratio },
    room: { value: round ? 0 : ROOM },
    blurs: { value: null },
    blur: { value: 0 },
    row: { value: 1 },
    corner: { value: round },
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(h * (ratio + (round ? 0 : 2 * ROOM)), h * (round ? 1 : 1 + 2 * ROOM)), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform sampler2D blurs; uniform float k,ratio,room,corner,blur,row;
      // One step of the baked blur; not over its border into the next.
      vec3 soft(vec2 u, float n){ u=clamp(u,.012,.988); return texture2D(blurs,vec2((u.x+n)/3.,(u.y+row)*.5)).rgb; } varying vec2 vU;
      void main(){
        vec2 p=(vU-.5)*(vec2(ratio,1.)+2.*room); // from its middle, in parts of its height
        vec2 u=p/vec2(ratio,1.)+.5;
        vec3 ink=texture2D(map,clamp(u,0.,1.)).rgb; // as it was filmed: no light of ours on it
        float b=blur*3.;
        if (b>0.) {
          ink=mix(ink,soft(u,0.),min(b,1.));
          ink=mix(ink,soft(u,1.),clamp(b-1.,0.,1.));
          ink=mix(ink,soft(u,2.),clamp(b-2.,0.,1.));
        }
        float r=max(corner,.03);
        vec2 c=abs(p)-vec2(ratio,1.)*.5+r;
        float d=length(max(c,0.))-r+min(max(c.x,c.y)-r,0.)*step(max(c.x,c.y),0.);
        float wide=room*blur; // its edge is as sharp as the picture
        float e=1.-smoothstep(-wide-fwidth(d),wide,d);
        if (e*k<.004) discard;
        gl_FragColor=vec4(ink,e*k);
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
    const picture = new THREE.TextureLoader().load(assetUrl(`${still ?? `videos/broll/${name}`}.webp`), (t) => (uniforms.map.value ??= t));
    new THREE.TextureLoader().load(assetUrl(`videos/broll/${name}-soft.webp`), (t) => {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      uniforms.blurs.value = t;
    });
    if (still || prefersReducedMedia()) return;
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: assetUrl(`videos/broll/${name}.mp4`) });
    // Until it is where it should be there is the one picture, not its beginning.
    const on = () => {
      moving = new THREE.VideoTexture(video);
      moving.needsUpdate = true;
      uniforms.map.value = moving;
      picture.dispose();
    };
    video.addEventListener('loadeddata', () => {
      if (wanted < 0.3) return on();
      video.addEventListener('seeked', on, { once: true });
      video.currentTime = Math.min(wanted, video.duration - 0.05);
    }, { once: true });
  };
  o.plays = (second, left = 1) => {
    if (second > lasts) over = true;
    const comes = clamp(second / COMES);
    const goes = Math.min(clamp((lasts - second) / GOES), left);
    // (Whole well before it is sharp, and sharp no longer well before it is gone: seen is a lens, not a fade.)
    const k = over ? 0 : Math.min(clamp(comes / 0.4), clamp(goes / 0.55));
    const blur = Math.min(Math.max(finds(comes), (1 - goes) ** 1.3), 1);
    wanted = Math.max(second, 0);
    if (!over && second > -4 && !asked) fetch_();
    uniforms.k.value = k;
    uniforms.blur.value = uniforms.blurs.value ? blur : 0;
    o.material.depthWrite = solid && k >= 1 && blur < 0.4; // (once it is there, no line of what is behind it runs through it)
    uniforms.row.value = goes < 1 ? 0 : 1; // (the sheet's lower row is what it ends with)
    if (!round) o.scale.setScalar(1 + 0.05 * blur); // a lens that focuses breathes
    o.visible = k > 0.003 && !!uniforms.map.value;
    if (!moving) return o;
    if (k <= 0 || second < 0) {
      if (!video.paused) video.pause();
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
      moving.needsUpdate = true;
    }
    if (video.paused && !video.ended && ahead < 0.05) video.play().catch(() => {});
    return o;
  };
  return o;
}

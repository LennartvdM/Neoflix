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
 * through a camera that finds its focus: it comes in as a blur, stands sharp
 * for as long as there is to see, and goes by losing it again.
 * "It's just shots of slice of life impressions that serve as evidence that
 * this isn't theoretical". (It only faded, and slowly: "like we're
 * remembering someone who has passed away", "a fading postcard of better
 * days". Then it was a print with a white edge, flicked in: still a postcard.
 * The blur is the owner's.) And one thing at a time (the owner, 2026-12-24: "poorly
 * placed transition keyframes, I recognise them when I mess up in Adobe Premiere"):
 * it hunted for its focus, ran into the blur that was in the clip itself and went
 * again, with a third of a second sharp between; and what was blurred was one still
 * of it, that lay over the moving picture as a second one. Now it comes, holds, goes,
 * each eased (`KEYS`), and what is out of focus is what is there, moving. "Their job was
 * to show evidence of real life people and that's all they ever had to do..
 * No need to sustain the story further." So it does not loop: once, and once more
 * for who comes back to the slide (the owner, 2026-12-24).
 * Never with sound.
 *
 *   const real = broll('glasses', { h: 4.4 })   public/videos/broll/glasses.mp4, and .webp: the one picture of it
 *   group.add(real)
 *   real.plays(second)        at that second of the clip: it comes into focus, plays, and is gone (`left` 0: it has to go now; `gone`: they have left the scene, and what has not begun by then does not begin any more)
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
  glasses: { ratio: 360 / 640, lasts: 4.1 }, // takes them; a cut, half a second out of focus (scripts/broll-cut.py); has them on
  setup: { ratio: 640 / 336, lasts: 5.9 }, // sets the camera up, seen from the camera; lets go of it at 4.2
  // From the researcher's session film, of which we have single pictures only: so these are photographs.
  films: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p003' }, // the camera runs: they are in it themselves, and the room behind them
  asks: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p034' }, // before a screen, chin on the hand, and a colleague beside them
  plans: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p013' }, // on the wall: the next session, "#20"
  meets: { ratio: 720 / 406, lasts: 2.8, still: 'videos/session/p126' }, // round the table
  ward: { ratio: 720 / 406, lasts: 2.6, still: 'videos/session/p017' }, // a corridor, with the word on its wall, and one of them walking by
};

/**
 * Seconds. In: whole within the first part, sharp at the end of it. Out: the other way round. (Seen is a lens, not a fade.)
 * Everything between those is as it was filmed, and stands still; a cut in a clip stays well off both.
 */
export const KEYS = { comes: 0.6, goes: 0.55 };
const soft = (k) => k * k * (3 - 2 * k);
const ROOM = 0.2; // round it, in parts of its height: out of focus its edge is wide

/** Who comes back to a scene sees it again, once: so many seconds after setting off for it. */
export const AGAIN = 2.6;

/** How much of them there is to see at all: beside a page the film is too small for them (Film.jsx). */
export const real = { k: 1 };

export function broll(name, { h = 4, round = 0, solid = !round } = {}) {
  const { ratio, still, lasts } = BROLL[name];
  const uniforms = {
    map: { value: null },
    k: { value: 0 },
    ratio: { value: ratio },
    room: { value: round ? 0 : ROOM },
    blur: { value: 0 },
    corner: { value: round },
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(h * (ratio + (round ? 0 : 2 * ROOM)), h * (round ? 1 : 1 + 2 * ROOM)), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float k,ratio,room,corner,blur; varying vec2 vU;
      void main(){
        vec2 p=(vU-.5)*(vec2(ratio,1.)+2.*room); // from its middle, in parts of its height
        vec2 u=p/vec2(ratio,1.)+.5;
        vec3 ink=texture2D(map,clamp(u,0.,1.)).rgb; // as it was filmed: no light of ours on it
        // Out of focus: all that lies round it, as far as that goes; each of these out of a coarser picture of it, so that they join up.
        if (blur>.001) {
          vec3 all=vec3(0.); float far=.16*blur; float lod=log2(max(far*.3*float(textureSize(map,0).y),1.));
          float turn=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
          for (int i=0;i<20;i++) { float a=float(i)*2.4+turn; float d=far*sqrt((float(i)+.5)/20.); all+=textureLod(map,clamp(u+d*vec2(cos(a)/ratio,sin(a)),0.,1.),lod).rgb; }
          ink=mix(ink,all/20.,min(blur*12.,1.));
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
  let ready = null; // the video, once it can be shown
  let moving = null;
  let was = -1;
  const fetch_ = () => {
    asked = true;
    new THREE.TextureLoader().load(assetUrl(`${still ?? `videos/broll/${name}`}.webp`), (t) => (uniforms.map.value ??= t));
    if (still || prefersReducedMedia()) return;
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: assetUrl(`videos/broll/${name}.mp4`) });
    video.addEventListener('loadeddata', () => {
      ready = new THREE.VideoTexture(video);
      Object.assign(ready, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); // (to be out of focus with)
      ready.needsUpdate = true;
    }, { once: true });
  };
  let begun = false;
  o.plays = (at, left = 1, gone = false) => {
    if (!gone) begun = at > 0;
    const second = gone && !begun ? -1 : at;
    const comes = clamp(second / KEYS.comes);
    const goes = Math.min(clamp((lasts - second) / KEYS.goes), left);
    const k = Math.min(soft(clamp(comes / 0.6)), soft(clamp(goes / 0.6))) * real.k;
    const blur = Math.max(1 - soft(comes), 1 - soft(goes));
    if (second > -4 && second < lasts && real.k > 0 && !asked) fetch_();
    uniforms.k.value = k;
    uniforms.blur.value = blur;
    o.material.depthWrite = solid && k >= 1 && blur < 0.4; // (once it is there, no line of what is behind it runs through it)
    if (!round) o.scale.setScalar(1 + 0.05 * blur); // a lens that focuses breathes
    o.visible = k > 0.003 && !!uniforms.map.value;
    // The video takes over before there is anything to see, or not at all this time: then it is a photograph. (Halfway it
    // was a jump: the picture is of a later moment.)
    if (ready && !moving && second < 0.05) uniforms.map.value = moving = ready;
    if (!moving) return o;
    if (k <= 0 || second < 0) {
      if (!video.paused) video.pause();
      // Ready for the next visit: at its beginning again. (Once a visit, not once and never again.)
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
      moving.needsUpdate = true;
    }
    if (video.paused && !video.ended && ahead < 0.05) video.play().catch(() => {});
    return o;
  };
  return o;
}

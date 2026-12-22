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
 * film's own inks (their light and dark, not their colours: skin and wood
 * are warm, and nothing here is). Never with sound.
 *
 *   const real = broll('glasses', { h: 4.4 })   public/videos/broll/glasses.mp4, and .webp: the one picture of it
 *   group.add(real)
 *   real.show(k, second)      how far it is there; `second` of the clip that is to be on (without one it just goes round)
 *
 * It is fetched when it is first to be seen. Who wants less motion, or has
 * a slow line, gets the one picture.
 */
import * as THREE from 'three';
import { assetUrl } from '../../lib/utils/assetUrl.js';
import { prefersReducedMedia } from '../../lib/utils/reducedMedia.js';

/** What there is: how wide for its height; `still`: there is only the picture. */
export const BROLL = {
  glasses: { ratio: 360 / 640 },
};

export function broll(name, { h = 4, soft = 0.3 } = {}) {
  const { ratio, still } = BROLL[name];
  const uniforms = {
    map: { value: null },
    k: { value: 0 },
    ratio: { value: ratio },
    soft: { value: soft },
    inks: { value: ['#5a6fc4', '#93a6ee', '#cbdaf8', '#fafcff'].map((c) => new THREE.Color(c)) },
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(h * ratio, h), new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float k,ratio,soft; uniform vec3 inks[4]; varying vec2 vU;
      void main(){
        float l=dot(texture2D(map,vU).rgb,vec3(.3,.59,.11));
        // Half in steps, as the shadows here are; half as it is.
        l=smoothstep(.06,.92,l); float s=l*3.; float f=fract(s); s=mix(s,floor(s)+smoothstep(.3,.7,f),.6);
        vec3 c=s<1.?mix(inks[0],inks[1],s):s<2.?mix(inks[1],inks[2],s-1.):mix(inks[2],inks[3],s-2.);
        vec2 q=(1.-abs(vU*2.-1.))*vec2(ratio,1.)/min(ratio,1.);
        float e=smoothstep(0.,soft*2.,q.x)*smoothstep(0.,soft*2.,q.y);
        gl_FragColor=vec4(c,e*k);
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = -1;
  o.visible = false;
  let video = null;
  let asked = false;
  let wanted = 0;
  const fetch_ = () => {
    asked = true;
    const picture = new THREE.TextureLoader().load(assetUrl(`/videos/broll/${name}.webp`), (t) => (uniforms.map.value ??= t));
    if (still || prefersReducedMedia()) return;
    video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: assetUrl(`/videos/broll/${name}.mp4`) });
    // Until it is where it should be there is the one picture, not its beginning.
    const on = () => {
      uniforms.map.value = new THREE.VideoTexture(video);
      picture.dispose();
    };
    video.addEventListener('loadeddata', () => {
      if (wanted < 0.3) return on();
      video.addEventListener('seeked', on, { once: true });
      video.currentTime = Math.min(wanted, video.duration - 0.05);
    }, { once: true });
  };
  o.show = (k, second = null) => {
    wanted = second ?? 0;
    if (k > 0.003 && !asked) fetch_();
    uniforms.k.value = k;
    o.visible = k > 0.003 && !!uniforms.map.value;
    if (!video || !uniforms.map.value?.isVideoTexture) return o;
    if (k <= 0.003) {
      if (!video.paused) video.pause();
      return o;
    }
    const last = (video.duration || 1) - 0.05;
    const ends = second != null && second >= last; // it stays on its last picture
    if (second != null && Math.abs(video.currentTime - Math.min(second, last)) > (ends ? 0.02 : 0.5)) video.currentTime = Math.max(0, Math.min(second, last));
    if (ends || (second != null && second < 0)) video.pause();
    else if (video.paused) video.play().catch(() => {});
    return o;
  };
  return o;
}

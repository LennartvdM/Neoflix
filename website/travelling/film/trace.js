/**
 * trace.js — what the monitor says, written down as it comes: the breaths (a hand squeezes, and the line goes
 * up: the same time as `breath(t, 3.4)` in kit.js), and the heart above it. For in a fragment shader.
 *
 *   vec3 trace(vec2 p, vec2 size, float clock, float w, float thick, vec3 paper, vec3 rim, vec3 teal, vec3 ink)
 *
 * `p` from the middle of a strip of `size`; `w`: how soft an edge is; `thick` 1: as on the large screen of `recorded`.
 * Leiden adds it to the picture there, and from then on it is in their recording (`monitor` in headcam.js).
 */
export const TRACE = `
float breathes(float t){ float k=fract(t/3.4); return k<.42?.5-.5*cos(3.14159*k/.42):.5+.5*cos(3.14159*(k-.42)/.58); }
vec3 trace(vec2 p,vec2 size,float clock,float w,float thick,vec3 paper,vec3 rim,vec3 teal,vec3 ink){
  float h=size.y; float now_=size.x*.5-min(.62*h,.2*size.x); float wide_=max(.3*size.x,.8*h); float tall_=min(.5*h,.24*size.x); float ago=(now_-p.x)/wide_; // (a narrow picture: no higher or quicker)
  float e=.02; float t=clock-ago*3.4;
  float y=-.02*h+tall_*(breathes(t)-.5); float dy=tall_*(breathes(t+e)-breathes(t-e))/(2.*e)*3.4/wide_;
  float beat=fract(t*2.1); float y2=(.33+.13*exp(-pow((beat-.3)/.035,2.))-.07*exp(-pow((beat-.4)/.04,2.)))*h;
  float past=smoothstep(-w,w,ago*wide_);
  vec3 s_=mix(paper,vec3(1.),.75);
  s_=mix(s_,paper*.93,(1.-smoothstep(.0,w,abs(fract(p.x/(.176*size.x)+clock*.5)-.5)*.176*size.x-.002))*.7*past);
  s_=mix(s_,rim,.16*past*smoothstep(w,-w,p.y-y)*smoothstep(-w,0.,p.y+.04*h+.5*tall_));
  s_=mix(s_,teal,past*(1.-smoothstep(.012*thick,.012*thick+w,abs(p.y-y)/sqrt(1.+dy*dy))));
  s_=mix(s_,ink,past*(1.-smoothstep(.007*thick,.007*thick+w,abs(p.y-y2)/(1.+60.*abs(y2/h-.33))))*.9);
  float yn=-.02*h+tall_*(breathes(clock)-.5);
  s_=mix(s_,ink,(1.-smoothstep(.004*thick,.004*thick+w,abs(p.x-now_)))*.45);
  s_=mix(s_,ink,1.-smoothstep(.034*thick,.034*thick+w,length(p-vec2(now_,yn))));
  return s_;
}
`;

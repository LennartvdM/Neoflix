/**
 * shade.js — a second shadow on the floor, for a light that isn't there. A real lamp costs every surface in the film
 * (each material is made anew for one more light, and each works it out for every point), and all there was to see of it was the shadow.
 *
 * This is one plane on the floor: from each point it looks towards the light, and asks what is in the way. What can be:
 * boards (upright, with round corners: a screen, a cabinet; `x, y, z` is the middle of its front) and balls (a head, a body).
 *
 *   const shade = makeShade({ boards: 2, balls: 2 });   group.add(shade)
 *   shade.falls({ from: Vector3, k, boards: [{ x, y, z, ry, w, h, d }], balls: [[x, y, z, r]] })
 *
 * `from`: where the light is, seen from the middle of the floor; `k`: 0 there is none. Something left out, or without a size, throws none.
 */
import * as THREE from 'three';

const FAR = 9; // how much floor there is of it

export function makeShade({ boards = 1, balls = 1, ink = '#2a3a72', most = 0.17 } = {}) {
  const many = (n, make) => Array.from({ length: n }, make);
  const uniforms = {
    ink: { value: new THREE.Color(ink) },
    k: { value: 0 },
    to: { value: new THREE.Vector3(0, 1, 0) },
    at: { value: many(boards, () => new THREE.Vector4()) }, // where, and which way it faces
    is: { value: many(boards, () => new THREE.Vector3()) }, // half its width and height, and how thick
    ball: { value: many(balls, () => new THREE.Vector4()) },
  };
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(FAR * 2, FAR * 2).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec3 vP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `uniform vec3 ink; uniform float k; uniform vec3 to; uniform vec4 at[${boards}]; uniform vec3 is[${boards}]; uniform vec4 ball[${balls}]; varying vec3 vP;
        // The further off what is in the way, the softer.
        float falls(float d,float far){ float soft=.02+.03*far; return 1.-smoothstep(-soft,soft,d); }
        float board(vec2 p,vec2 half_,float r){ vec2 q=abs(p)-half_+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
        void main(){
          float o=0.;
          for(int i=0;i<${boards};i++){
            if(is[i].x<=0.) continue;
            vec3 across=vec3(cos(at[i].w),0.,-sin(at[i].w)); vec3 ahead=vec3(sin(at[i].w),0.,cos(at[i].w));
            float way=dot(to,ahead); float s=dot(at[i].xyz-vP,ahead)/(abs(way)<.001?.001:way);
            float r=min(.14,is[i].y);
            // (As thick as it is: nearest to the ray somewhere between its front and its back, and there is one such place, so halve towards it.)
            float dw=is[i].z/(abs(way)<.001?.001:way); float s1=max(min(s,s-dw),0.); float s2=max(s,s-dw);
            if(s2<=0.) continue;
            vec3 near=vP-at[i].xyz; vec2 p0=vec2(dot(near,across),near.y); vec2 go=vec2(dot(to,across),to.y);
            for(int j=0;j<9;j++){
              float m=(s1+s2)*.5; float e=(s2-s1)*.02;
              if(board(p0+go*(m-e),is[i].xy,r)<board(p0+go*(m+e),is[i].xy,r)) s2=m; else s1=m;
            }
            o=max(o,falls(board(p0+go*s1,is[i].xy,r),s1));
          }
          for(int i=0;i<${balls};i++){
            if(ball[i].w<=0.) continue;
            vec3 off=ball[i].xyz-vP; float s=dot(off,to);
            if(s>0.) o=max(o,falls(length(off-to*s)-ball[i].w,s));
          }
          o*=k; if(o<.004) discard;
          gl_FragColor=vec4(ink,o);
          #include <colorspace_fragment>
        }`,
    })
  );
  shade.name = 'shade';
  shade.position.y = 0.004;
  shade.renderOrder = 1;
  shade.visible = false;
  shade.castShadow = shade.receiveShadow = false;
  shade.falls = ({ from, k, boards: some = [], balls: round = [] }) => {
    shade.visible = k > 0.01;
    uniforms.k.value = k * most;
    if (!shade.visible) return;
    uniforms.to.value.copy(from).normalize();
    uniforms.at.value.forEach((v, i) => {
      const b = some[i];
      if (b) v.set(b.x, b.y, b.z, b.ry ?? 0);
      uniforms.is.value[i].set(b ? b.w / 2 : 0, b ? b.h / 2 : 0, b?.d ?? 0);
    });
    uniforms.ball.value.forEach((v, i) => v.set(...(round[i] ?? [0, 0, 0, 0])));
  };
  return shade;
}

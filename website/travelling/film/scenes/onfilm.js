/**
 * On film: "On film, they see how. So do you."
 *
 * JOURNEY. A line of light runs round the edge of the shut black lid. The
 * lid lifts, light falls out over the floor, and from the inside out the
 * black turns to porcelain. And the thread, that was always lost behind
 * the hand, stays: a whole shape, hanging in the air.
 * PLACE. Those who stood outside come round to the front; their lines of
 * sight go in, and now they arrive. Then the one whose hands they are
 * comes too, looks, and starts back. The thread comes apart in its three
 * strands, one at a time: the hands (they look down at their own two; at
 * the film; at their own again; and carefully try it), a voice, and the
 * way with the child, that lies down round it and breathes.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hoop, mix, person, rim, seg, slab, span, thread, v3, veil, voice } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';
import { BESIDE } from './beside.js';

const JOURNEY = 5.5;
const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
/** How the recording stands once it is open. */
export const OPEN = { s: 1.24, y: 1.62 };
/** Where the hands' own space begins, in the box. */
const IN = v3(0, -BOX.h / 2 + 0.12 + 0.62, -0.2);

const stood = (i) => ({ from: [BESIDE[i].x, BESIDE[i].z], turn: BESIDE[i].turn, box: BESIDE[i].box, tone: BESIDE[i].tone });
/** Who stands where at the end of this scene; `units` takes them over from here. */
export const WATCHERS = [
  { ...stood(0), to: [-3.0, 1.35], start: 3.7 },
  { ...stood(1), to: [2.0, 2.6], start: 3.4 },
  { ...stood(2), to: [3.05, 1.55], start: 4.1 },
  { from: [-4.1, 3.9], to: [-1.9, 2.55], tone: ROLE.doctor, start: 5.6, own: true },
];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);

/** Porcelain that spreads over what it is on, from `middle` to `reach`, with a rim of light. */
function coat(color, shared) {
  const m = clay(color);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\ncentroid varying vec3 vAt;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\ncentroid varying vec3 vAt; uniform vec3 middle; uniform float reach;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat gone=reach-distance(vAt,middle)+.05*sin(vAt.x*2.1+vAt.y*1.3)*sin(vAt.y*1.9-vAt.z*1.7); if(gone<0.) discard;')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(vec3(.62,.93,.95),outgoingLight,smoothstep(0.,.34,gone));\n#include <opaque_fragment>');
  };
  return m;
}

/** Light that falls out of the box over the floor. */
function spill() {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { k: { value: 0 }, far: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float k,far; varying vec2 vU; void main(){ float v=1.-vU.y; float x=abs(vU.x-.5)*2.; float w=mix(.5,.86,v); float s=mix(.03,.16,v);
        float o=(1.-smoothstep(w-s,w+s,x))*(1.-smoothstep(far*.15,far+.001,v))*smoothstep(0.,.14,v);
        gl_FragColor=vec4(mix(vec3(.93,1.,1.),vec3(.52,.88,.9),smoothstep(0.,.8,v)),o*k);
        #include <colorspace_fragment>
      }`,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

/** The same round of the work, small, before the one who does it along (from that person's own middle). */
const small = (k, out) => {
  path(((k % 1) + 1) % 1, out);
  return out.set(0.1 - out.z * 0.3, 0.98 + (out.y - 0.28) * 0.62, 0.78 + out.x * 0.5);
};

export default function onfilm() {
  const group = new THREE.Group();
  const { w, h, d } = BOX;

  // Everything that belongs to the box moves in its own space.
  const inbox = new THREE.Group();
  group.add(inbox);

  const shared = { middle: { value: v3() }, reach: { value: 0 } };
  const white = coat('#eef3fb', shared);
  const skin = new THREE.Group();
  const walls = rim(w + 0.024, h + 0.024, d + 0.024, 0.134, white, { r: 0.312 });
  const back = slab(w - 0.02, h - 0.02, 0.07, coat(INK.mist, shared), { r: 0.3 });
  back.position.z = -d / 2 + 0.048;
  const lid = new THREE.Group();
  const front = slab(w - 0.008, h - 0.008, 0.102, white, { r: 0.306 });
  front.position.y = -h / 2;
  lid.add(front);
  lid.position.set(0, h / 2, d / 2 + 0.02);
  skin.add(walls, back, lid);
  skin.traverse((o) => { o.castShadow = false; });
  inbox.add(skin);

  // The line of light round the lid: from the middle of its foot, up both sides.
  const seam = [-1, 1].map((side) => {
    const line = thread({ r: 0.026, from: INK.iris, to: INK.mint, steps: 120 });
    const [a, b, r, z] = [w / 2 + 0.012, h / 2 + 0.012, 0.3, d / 2 + 0.05];
    const pts = [[0, -b], [a * 0.35, -b], [a * 0.7, -b]];
    for (let i = 0; i <= 4; i += 1) pts.push([a - r + r * Math.sin((i / 4) * Math.PI / 2), -b + r - r * Math.cos((i / 4) * Math.PI / 2)]);
    pts.push([a, -0.35], [a, 0.35]);
    for (let i = 0; i <= 4; i += 1) pts.push([a - r + r * Math.cos((i / 4) * Math.PI / 2), b - r + r * Math.sin((i / 4) * Math.PI / 2)]);
    pts.push([a * 0.7, b], [a * 0.35, b], [0, b]);
    line.run(pts.map(([x, y]) => v3(x * side, y, z)));
    inbox.add(line);
    return line;
  });
  const light = spill();
  group.add(light);

  // The strands.
  const N = 72;
  const strands = [INK.indigo, INK.teal, INK.mint].map((c, i) => {
    const s = thread({ r: [0.027, 0.022, 0.03][i], from: c, to: c, steps: 216, closed: true });
    s.points = Array.from({ length: N }, () => v3());
    inbox.add(s);
    return s;
  });
  const says = voice({ color: INK.teal, r: 0.46 });
  says.position.set(-0.98, 0.52, -0.1);
  says.rotation.set(0.1, 0.3, 0);
  inbox.add(says);
  const answers = [0, 1].map(() => {
    const ring = hoop(1, 0.02, veil(INK.teal, 0.9));
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    inbox.add(ring);
    return ring;
  });

  const people = WATCHERS.map((who) => {
    const p = person({ tone: who.tone });
    const sight = thread({ r: 0.013, from: INK.teal, to: INK.teal, steps: 36 });
    group.add(p, sight);
    return { ...who, p, sight, line: [v3(), v3(), v3()] };
  });
  // Where all those eyes meet.
  const meet = ball(0.062, glow(INK.teal, 0.5));
  meet.castShadow = false;
  // The one whose hands they are does it along, small, in the air.
  const also = thread({ r: 0.018, steps: 90 });
  also.points = Array.from({ length: 30 }, () => v3());
  group.add(meet, also);
  const [at, eye, own] = [v3(), v3(), v3()];

  return {
    group,
    along: 'beside', // those round the box come along with it
    journey: JOURNEY,
    still: 9.8,
    update({ t, entered: e, out, clock, hero, cam }) {
      const again = t - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── the box opens ──
      // Heavy at first; over the top it goes by itself.
      const open = seg(t, 1.7, 3.6, (k) => mix(1 - Math.cos((k * Math.PI) / 2), ease.sine(k), 0.3));
      const up = seg(t, 1.5, 4.6);
      const done = 5.45;
      const pose = { s: mix(1.12, OPEN.s, up), y: mix(1.26, OPEN.y, up) };
      Object.assign(hero, pose, {
        lid: 1 - open,
        tone: seg(t, done - 1.35, done - 0.2, ease.sine), // what is still bare pales as it comes near
        keep: seg(t, 2.6, 4.7, ease.sine),
        glass: 0.7 * seg(t, 5.0, 6.0),
        light: mix(0.9, 0.35, seg(t, 3.2, 4.8)),
      });
      const draws = seg(t, 0.2, 5.4, ease.sine);
      // It stands still while they look at their hands, and drifts after that.
      const drift = now > 7.6 ? clamp(((now - 7.6) % LOOP) / 7.8) : 0;
      Object.assign(cam, {
        x: mix(1.5, -0.5, draws) + Math.sin(drift * Math.PI) ** 2 * 0.45,
        y: mix(2.7, 2.55, draws),
        z: mix(12.4, 11.7, draws),
        tx: mix(0.1, 0, draws),
        ty: mix(1.32, 1.4, draws),
      });

      inbox.position.set(0, pose.y, 0);
      inbox.scale.setScalar(pose.s);
      skin.visible = t > 2.2 && t < done && out < 0.98;
      shared.middle.value.set(0, pose.y - 0.35, -0.55 * pose.s);
      shared.reach.value = seg(t, 2.9, done - 0.25, (k) => mix(k, Math.sin((k * Math.PI) / 2), 0.75)) * 3.35 * (1 - clamp(out * 1.5));
      lid.rotation.x = -open * 1.9;
      lid.scale.setScalar(clamp((1 - open) * 3, 0.001, 1));
      lid.visible = 1 - open > 0.004;

      const run = seg(t, 0.45, 2.0, ease.sine);
      const line = seg(t, 0.4, 0.8) * (1 - seg(t, 3.2, 4.4)) * (1 - clamp(out * 1.6));
      seam.forEach((s) => s.show(0, run, line, 0.3));

      light.material.uniforms.far.value = seg(t, 1.9, 3.9, ease.sine);
      light.material.uniforms.k.value = seg(t, 1.8, 2.8) * mix(0.95, 0.6 + 0.08 * breath(clock), seg(t, 3.8, 5.4)) * here * seg(e, 0.1, 1.2);
      light.scale.set(8.4, 3.4, 1);
      light.position.set(0, 0.006, (d / 2) * pose.s - 0.35 + 1.7);
      light.visible = light.material.uniforms.k.value > 0.004;

      // ── the strands: the hands, a voice, the way with the child ──
      const hands = span(beat, 3.0, 4.1, 5.9, 6.9) * round * settled;
      const words = span(beat, 7.6, 8.4, 9.4, 10.2) * round * settled;
      const child = span(beat, 9.7, 10.8, 11.9, 12.9) * round * settled;
      const lift = [hands, words, child];
      const air = breath(clock);
      strands.forEach((s, j) => {
        const k = lift[j];
        s.visible = k > 0.004;
        if (!s.visible) return;
        s.points.forEach((p, i) => {
          const u = i / N;
          path(u, p);
          const a = u * Math.PI * 2;
          if (j === 0) {
            p.x = p.x * (1 + 0.2 * k);
            p.y = 0.28 + (p.y - 0.28) * (1 + 0.42 * k) + 0.05 * k;
            p.z += 0.1 * k;
          } else if (j === 1) {
            // It ripples the way a voice does.
            p.x *= 1 + 0.1 * k;
            p.y += k * (0.16 + 0.055 * Math.sin(a * 9 - clock * 3) * (0.62 + 0.38 * Math.sin(a * 2 + clock * 0.8)));
            p.z += 0.06 * k;
          } else {
            // It lies down round the child.
            own.set(Math.sin(a) * (0.66 + 0.05 * air), -0.34 + 0.03 * air, Math.cos(a) * (0.36 + 0.05 * air) + 0.02);
            p.lerp(own, k);
          }
          p.add(IN);
        });
        s.run(s.points).show(0, 1, clamp(k * 2.4));
      });
      says.say(clock * 0.8, words);
      answers.forEach((ring, i) => {
        const k = clamp((((beat - 10.5 - i * 0.8) / 1.9)));
        const on = Math.sin(Math.PI * k) * child;
        ring.visible = on > 0.01;
        ring.position.set(0.02, IN.y - 0.3 + 0.1 * k, IN.z + 0.02);
        ring.scale.set(0.72 + 0.55 * k, 0.42 + 0.34 * k, 1);
        ring.material.opacity = 0.7 * on;
      });

      // ── who looks ──
      const head = (((clock / ROUND) % 1) + 1) % 1;
      const world = (k, o) => path(((k % 1) + 1) % 1, o).add(IN).multiplyScalar(pose.s).add(v3(0, pose.y, 0));
      let met = 0;
      let mirror = 0;
      people.forEach(({ p, from, to, turn, start, own: mine, box: side = 0, sight, line: pts }, i) => {
        const go = seg(t, start, start + 1.7, ease.sine);
        const step = Math.sin(Math.PI * go);
        const [x, z] = [mix(from[0], to[0], go), mix(from[1], to[1], go)];
        // From the scene before they are simply still there; from elsewhere they rise.
        const there = again ? seg(e, 0.55 + i * 0.12, 1.4 + i * 0.12) : seg(e, 0, 0.26, ease.out);
        grow(p, (mine && t < start ? 0 : there) * (1 - seg(out, 0.02 + i * 0.04, 0.5 + i * 0.04)));
        const face = facing(to, mine ? [0.2, 1.5] : [0, 0.2]);
        const begin = turn ?? face;
        p.position.set(x, 0.035 * Math.abs(Math.sin(go * Math.PI * 4)) * step, z);
        p.rotation.y = mix(begin, face, seg(t, start - 0.2, start + 1.5));

        // The light catches them before they come.
        const drawn = seg(t, 2.4 + i * 0.1, 3.3 + i * 0.1) * 0.25;
        let lean = drawn;
        let eyes = 0; // the owner's, on their own hands
        let [l, r] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
        if (mine) {
          // Looks, and starts back a little.
          const oh = span(now, 1.7, 2.1, 2.25, 2.7);
          // Their own two hands. The film. Their own two hands.
          const hold = span(beat, 2.6, 3.3, 9.0, 10.0) * round * settled;
          eyes = (span(beat, 3.3, 3.75, 4.8, 5.25) + span(beat, 6.05, 6.5, 8.7, 9.4)) * round;
          // And then, carefully, the right one tries.
          const tries = span(beat, 7.3, 7.9, 8.9, 9.6) * round * settled;
          lean = 0.15 * go - 0.5 * oh + 0.3 * seg(now, 2.7, 3.4);
          small(head, own);
          r = [mix(mix(0.4, 0.17, hold), own.x, tries), mix(mix(0.55, 0.78, hold), own.y, tries) + 0.12 * oh, mix(mix(0.12, 0.62, hold), own.z, tries)];
          l = [mix(-0.4, -0.2, hold), mix(0.55, 0.74, hold) + 0.12 * oh, mix(0.12, 0.6, hold)];
          mirror = tries;
        } else {
          lean = mix(drawn, 0.35, go) + 0.12 * Math.sin(clock * 0.45 + i * 2);
        }
        const follow = Math.sin(head * Math.PI * 2 - 0.4) * 0.3;
        lean = mix(lean, 0.3, clamp(out * 6));
        const [sideways, down] = mine ? [0.5 * (1 - eyes), mix(-0.15 + 0.35 * child, 1.5, eyes)] : [side * (1 - go) - go * follow, mix(0, 0.1 + 0.3 * child, go)];
        p.look(sideways, down).lean(lean).hands(l, r).bob(clock, i);

        // Their eyes go in, and go along the thread behind the hand.
        const sees = mine ? span(beat, 0.6, 1.5, 2.3, 3.0) * (now > LOOP ? 1 : 0) + (now < LOOP ? span(now, 1.3, 1.9, 2.4, 3.0) : 0) : span(beat, 0.2 + i * 0.3, 1.2 + i * 0.3, 2.4, 3.1) * round;
        const k = sees * settled;
        world(head - 0.04, at);
        eye.set(x, HEAD.y + 0.02, z).addScaledVector(own.set(at.x - x, 0, at.z - z).normalize(), 0.36);
        pts[0].copy(eye);
        pts[1].copy(eye).lerp(at, 0.5).y += 0.1;
        pts[2].copy(at);
        sight.visible = k > 0.004;
        if (sight.visible) sight.run(pts);
        sight.show(0, k * 1.02, k > 0.01 ? 0.8 : 0, 0.5);
        met = Math.max(met, seg(k, 0.85, 1));
        if (!mine) return;
        also.visible = mirror > 0.01;
        if (!also.visible) return;
        p.updateMatrixWorld(true);
        also.points.forEach((o, n) => small(head - 0.86 * (1 - n / 29), o).applyMatrix4(p.matrixWorld));
        also.run(also.points).show(0, 1, seg(mirror, 0.5, 1) * here, 0.4);
      });
      world(head - 0.04, at);
      meet.position.copy(at);
      grow(meet, met);
    },
  };
}

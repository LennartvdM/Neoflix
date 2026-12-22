/**
 * On film: "On film, they see how. So do you."
 *
 * JOURNEY (the owner, 2026-12-22: "show the sightlines of the go pro, then
 * the camera joins the sightlines and you watch the character act in first
 * person and then that first person becomes a screen that's reviewed by
 * others"). The shut black box glides along the corridor, grows small and
 * lands on the forehead of someone at work: it is the camera they wear. What
 * it sees opens out over their hands. We go into that line of sight and look
 * through their eyes; and now the thread stays. Round what we see closes a
 * frame, we draw back, and it is a recording that others are looking at.
 * PLACE. They have come round to the front; their lines of
 * sight go in, and now they arrive. Then the one whose hands they are
 * comes too, looks, and starts back. The thread comes apart in its three
 * strands, one at a time: the hands (they look down at their own two; at
 * the film; at their own again; and carefully try it), a voice, and the
 * way with the child, that lies down round it and breathes.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hoop, mix, person, seg, slab, span, thread, v3, veil, voice } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';
import { BESIDE } from './beside.js';

const JOURNEY = 9;
/** When: the camera lands, its sight opens, we are in it, the frame is closed, we are back. */
const AT = { there: 3.4, lands: 3.6, sees: 4.2, in: [5.0, 6.4], frame: [6.9, 7.7], back: [7.3, 9.0] };
/** The one at work, and the table: in the size of everyone else. */
const WORK = { s: 0.4, y: 1.08, z: 1.08 };
const BESIDE_IT = { x: 4.3, y: 1.95, z: 2.9, tx: 0.1, ty: 0.88, tz: 0.3, fov: 26 };
/** What the camera on the forehead is aimed at. Through it: the same line, so what it frames is what we see. */
const AIM = v3(0, 0.88, -0.04);
const FRAME = { w: 0.7, h: 0.45 }; // half of it, at distance 1
const THROUGH = { fov: 57 };
const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
/** How the recording stands once it is open. */
export const OPEN = { s: 1.24, y: 1.62 };
/** Where the hands' own space begins, in the box. */
const IN = v3(0, -BOX.h / 2 + 0.12 + 0.62, -0.2);

const stood = (i) => ({ from: [BESIDE[i].x, BESIDE[i].z], turn: BESIDE[i].turn, box: BESIDE[i].box, tone: BESIDE[i].tone });
/** Who stands where at the end of this scene; `units` takes them over from here. */
export const WATCHERS = [
  { ...stood(0), to: [-3.0, 1.35], start: 7.5 },
  { ...stood(1), to: [2.0, 2.6], start: 7.3 },
  { ...stood(2), to: [3.05, 1.55], start: 7.8 },
  { from: [-4.1, 3.9], to: [-1.9, 2.55], tone: ROLE.doctor, start: 8.6, own: true },
];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);

/** What the camera on the forehead sees: four faces of light from the lens to a frame round the hands. */
function beam() {
  const g = new THREE.Group();
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => v3(x * FRAME.w, y * FRAME.h, 1));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, ...corners.flatMap((c) => c.toArray())], 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, ...corners.flatMap(() => [1, 1, 1, 0.25])], 4));
  geo.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const sides = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK.mint, vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }));
  const [ink, edge] = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: INK.teal, transparent: true }));
  const rod = (a, b, r, ink) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), ink);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  g.add(sides, ...corners.map((c) => rod(v3(), c, 0.005, ink)), ...corners.map((c, i) => rod(c, corners[(i + 1) % 4], 0.011, edge)));
  g.show = (k, seen, framed) => {
    g.visible = k > 0.01 && framed > 0.01;
    g.scale.setScalar(Math.max(k, 0.001));
    sides.visible = seen > 0.01;
    sides.material.opacity = 0.42 * seen;
    ink.opacity = 0.85 * seen;
    edge.opacity = 0.85 * framed;
  };
  return g;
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
  const { d } = BOX;

  // The one whose hands they are, at work, with the camera on their forehead.
  const maker = person({ tone: ROLE.doctor });
  maker.parts.left.visible = maker.parts.right.visible = false; // the hero's hands are theirs
  const worn = new THREE.Group();
  const dark = clay('#262b3d');
  const strap = hoop(HEAD.r * 1.085, 0.02, dark);
  strap.rotation.x = Math.PI / 2 - 0.2;
  strap.position.y = 0.09;
  const eyepiece = new THREE.Group();
  eyepiece.position.set(0, 0.17, 0.325);
  const body = slab(0.19, 0.125, 0.085, dark, { r: 0.035 });
  const lens = ball(0.042, glow(INK.mint, 0.8));
  lens.position.set(0.035, 0, 0.04);
  lens.scale.z = 0.5;
  eyepiece.add(body, lens);
  worn.add(strap);
  maker.parts.head.add(worn, eyepiece);
  const sees = beam();
  const post = slab(0.2, 0.7, 0.2, clay(INK.mist), { r: 0.09 });
  group.add(maker, sees, post);

  // Everything that belongs to the box moves in its own space.
  const inbox = new THREE.Group();
  group.add(inbox);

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
    arrive: AT.there,
    journey: JOURNEY,
    still: 9.8,
    update({ t, entered: e, out, clock, hero, cam, away = 0 }) {
      const again = t - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── the black box becomes the camera on a forehead ──
      const near = seg(t, 2.1, AT.lands, ease.sine);
      const landed = t >= AT.lands;
      const back = seg(t, ...AT.back, ease.io);
      const through = seg(t, ...AT.in, ease.io);
      // The one at work stands at the place, and is there when we come.
      const begins = seg(t, AT.lands - 0.1, AT.sees + 0.2);
      maker.visible = t < AT.in[1] - 0.12 && out < 0.98 && Math.abs(away) < 14;
      maker.position.set(away, 0, WORK.z);
      maker.rotation.y = Math.PI;
      const nudge = span(t, AT.lands, AT.lands + 0.12, AT.lands + 0.16, AT.lands + 0.5);
      maker.look(0.12 * Math.sin(clock * 0.8) * begins, mix(0.1, 1.05, begins) - 0.35 * nudge).lean(0.2 * begins).bob(clock, 3);
      maker.scale.setScalar(1 - clamp(out * 1.4));
      worn.visible = eyepiece.visible = landed;
      maker.updateMatrixWorld(true);
      eyepiece.getWorldPosition(eye).sub(group.position);
      post.visible = t < 7.2 && out < 0.98 && Math.abs(away) < 14;
      post.position.set(away, 0.35, -0.08);
      sees.position.copy(eye);
      sees.lookAt(at.copy(AIM).add(group.position));
      const reach = eye.distanceTo(AIM);
      sees.show(seg(t, AT.sees, AT.sees + 0.9) * reach, (1 - seg(t, AT.in[0] + 0.3, AT.in[1] - 0.3)) * (1 - clamp(out * 2)), (1 - seg(t, AT.frame[0], AT.frame[1])) * (1 - clamp(out * 2)));
      const inside = { x: eye.x, y: eye.y, z: eye.z, tx: AIM.x, ty: AIM.y, tz: AIM.z, fov: THROUGH.fov };

      // ── the work, seen by them, then by us, then by everyone ──
      const size = Math.exp(mix(Math.log(WORK.s), Math.log(OPEN.s), back));
      const pose = landed ? { s: size, y: mix(WORK.y, OPEN.y, back) } : { s: mix(1.12, 0.055, near), y: mix(1.26, eye.y, near) + 0.55 * Math.sin(Math.PI * near) };
      if (landed) {
        Object.assign(hero, pose, {
          box: seg(t, ...AT.frame, ease.sine),
          doing: seg(t, AT.lands, AT.sees + 0.3),
          tone: 1,
          lid: 0,
          rec: 1 - seg(t, 8.4, 9.4),
          keep: seg(t, AT.sees, 7.4, ease.sine),
          glass: 0.7 * seg(t, 8.2, 9),
          light: 0.35 * seg(t, ...AT.frame),
        });
      } else Object.assign(hero, pose, { x: mix(0, eye.x, near ** 2), z: mix(0, eye.z, near), ry: Math.PI * near, lid: 1, tone: 0, glass: 0, light: 0 });

      // It stands still while they look at their hands, and drifts after that.
      const drift = now > 7.6 ? clamp(((now - 7.6) % LOOP) / 7.8) : 0;
      const last = { x: -0.5 + Math.sin(drift * Math.PI) ** 2 * 0.45, y: 2.55, z: 11.7, tx: 0, ty: 1.4, tz: 0, fov: 26 };
      if (back > 0) {
        // Back out of it along one line, everything at one rate.
        const [dx, dy, dz] = ['x', 'y', 'z'].map((f) => mix(inside[f] - inside[`t${f}`], (last[f] - last[`t${f}`]) / 14, back));
        const long = Math.hypot(dx, dy, dz);
        const far = Math.exp(mix(Math.log(reach), Math.log(Math.hypot(last.x, last.y - last.ty, last.z)), back)) / long;
        const [tx, ty, tz] = ['tx', 'ty', 'tz'].map((f) => mix(inside[f], last[f], back));
        Object.assign(cam, { tx, ty, tz, x: tx + dx * far, y: ty + dy * far, z: tz + dz * far, fov: mix(inside.fov, last.fov, back) });
      } else {
        const round = seg(t, 2.3, 4.0, ease.sine);
        const start = { x: 1.5, y: 2.7, z: 12.4, tx: 0.1, ty: 1.32, tz: 0, fov: 26 };
        const by = { x: 1.7, y: 1.75, z: 0.0 }; // past the side of the head, into the beam
        for (const f in start) {
          const a = mix(start[f], BESIDE_IT[f], round);
          cam[f] = by[f] == null ? mix(a, inside[f], seg(through, 0, 0.75)) : (1 - through) ** 2 * a + 2 * through * (1 - through) * by[f] + through ** 2 * inside[f];
        }
      }

      inbox.position.set(0, pose.y, 0);
      inbox.scale.setScalar(pose.s);
      light.material.uniforms.far.value = seg(t, 7.7, 9, ease.sine);
      light.material.uniforms.k.value = seg(t, 7.7, 8.8) * (0.6 + 0.08 * breath(clock)) * here * seg(e, 0.1, 1.2);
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
        const there = again ? seg(e, 0.55 + i * 0.12, 1.4 + i * 0.12) : seg(t, start - 0.5, start + 0.3);
        grow(p, there * (1 - seg(out, 0.02 + i * 0.04, 0.5 + i * 0.04)));
        const face = facing(to, mine ? [0.2, 1.5] : [0, 0.2]);
        const begin = turn ?? face;
        p.position.set(x, 0.035 * Math.abs(Math.sin(go * Math.PI * 4)) * step, z);
        p.rotation.y = mix(begin, face, seg(t, start - 0.2, start + 1.5));

        const drawn = 0.25;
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

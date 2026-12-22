/**
 * In your head: "The best of what you know happens in your head. Nobody
 * else can see it."
 *
 * The first thing anyone sees. Someone at work, bent over a child; the
 * hand draws a thread, and it is gone as it goes. Above them, in a
 * thought, is all of it: what they see, where the hand goes, and there
 * the thread stays.
 *
 * They are not alone (the owner, 2026-12-22: "a team of assistants and
 * probably an intern, they're not all looking on his hands but are behind
 * him or around him which emphasises that they rarely get a glimpse of what
 * he himself is doing"). One looks across the table and sees two hands; one
 * holds something; one stands behind that back, on their toes, and sees
 * the back. What they do all see is the endoscope's picture ("visible to
 * the staff but without context of his hands and his own notes it doesn't
 * yet become valuable"): round, and with nothing beside it.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clay, ease, glow, grow, hoop, mesh, mix, person, pill, seg, slab, span, thread, v3 } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps } from '../handheld.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';

/** The endoscope's own screen: a tunnel, seen from the end of a tube. */
const SCOPE = { x: 2.75, y: 1.5, z: -0.7, turn: -0.45 };
function scope() {
  const g = new THREE.Group();
  const white = clay('#f3f6fc');
  const body = slab(1.24, 0.98, 0.12, white, { r: 0.13 });
  const glass = slab(1.08, 0.82, 0.04, clay('#aebcf0'), { r: 0.09, bevel: 0.01 });
  glass.position.z = 0.055;
  const rings = [0.36, 0.29, 0.22, 0.15, 0.09].map((r, i) => {
    const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#eaf1ff').lerp(new THREE.Color(INK.iris), i * 0.23) }));
    o.position.z = 0.081 + i * 0.002;
    g.add(o);
    return o;
  });
  const pole = pill(0.04, SCOPE.y - 0.5, clay(INK.sky));
  pole.position.set(0, -SCOPE.y / 2, -0.08);
  const foot = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 44), clay(INK.sky));
  foot.position.set(0, -SCOPE.y + 0.03, -0.08);
  const rec = ball(0.028, glow(INK.mint, 0.9));
  rec.position.set(0.46, 0.33, 0.085);
  g.add(body, glass, pole, foot, rec);
  g.position.set(SCOPE.x, SCOPE.y, SCOPE.z);
  g.rotation.y = SCOPE.turn;
  /** It goes where the hand goes; but who would know. */
  g.sees = (clock) => {
    const u = (clock / 6.5) * Math.PI * 2;
    rings.forEach((o, i) => {
      const k = i / 4;
      o.position.x = 0.13 * k * Math.sin(u);
      o.position.y = 0.09 * k * Math.sin(u * 2 + 0.7);
      o.scale.setScalar(1 + 0.05 * Math.sin(clock * 1.9 - i));
    });
  };
  return g;
}

/** Who stands there: x, z, which way, and what they look at in turn. */
const TEAM = [
  { x: 1.22, z: 0.3, turn: -1.0, tone: ROLE.nurse, lean: 0.3, does: 'across' },
  { x: 0.42, z: -0.85, turn: -0.35, tone: ROLE.guide, lean: 0.12, does: 'holds' },
  { x: -1.85, z: 0.55, turn: 1.4, tone: ROLE.other, lean: 0.1, does: 'behind' },
];

export default function moment({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const table = work();
  const screen = scope();
  // From its tower to the hand.
  const cable = thread({ r: 0.022, from: '#9fb0dc', to: '#9fb0dc', steps: 60 });
  cable.children[1].visible = false;
  const team = TEAM.map(({ tone }) => person({ tone }).mask());
  // What the one behind the table keeps ready.
  const tray = new THREE.Group();
  const plate = slab(0.46, 0.28, 0.04, clay('#ffffff'), { r: 0.07, bevel: 0.012 });
  plate.rotation.x = -Math.PI / 2;
  const ring = hoop(0.06, 0.016, clay(INK.teal));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(-0.1, 0.035, 0);
  const tool = pill(0.014, 0.16, clay(INK.sky));
  tool.rotation.z = Math.PI / 2;
  tool.position.set(0.1, 0.035, 0.03);
  tray.add(plate, ring, tool);
  tray.position.set(0, 0.8, 0.5);
  team[1].add(tray);
  group.add(table.group, screen, cable, ...team);
  const lens = who.lens('moment');
  const line = [v3(), v3(), v3(), v3()];
  return {
    group,
    lens,
    journey: 2.4,
    still: 4,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: -0.5 + 0.5 * Math.sin(clock * 0.25), y: 2.05, z: 9.6, tx: 0.1, ty: 1.72, tz: 0 });
      const here = seg(e, 0, 1) * (1 - out);
      const again = t - e > 0.5;
      const there = left || !again ? 0 : away; // back again: they stand where they stood
      if (!left) who.take(group, clock);
      const pose = table.pose(clock);
      lens.on = who.holds(group) && who.put({ ...pose, size: here, bx: 1.35, by: 2.66, bz: -0.5, bubble: seg(t, 0.5, 1.7, ease.out) * (1 - out) }, clock) && out < 0.99;
      table.show({ here, ink: seg(t, 1.2, 2.2) * (1 - out) }, clock);

      screen.sees(clock);
      const comes = again ? 1 - out : seg(t, 0.3, 1.2) * here;
      screen.position.x = SCOPE.x + there;
      grow(screen, comes);
      const [c, s] = [Math.cos(pose.turn), Math.sin(pose.turn)];
      line[3].set(pose.x + pose.lx * c + pose.lz * s, pose.ly + 0.02, pose.z - pose.lx * s + pose.lz * c);
      line[0].set(SCOPE.x - 0.25, SCOPE.y - 0.5, SCOPE.z + 0.1);
      line[1].set(2.05, 0.16, 0.5);
      line[2].set(0.55, 0.42, 1.15);
      cable.run(line).show(0, comes, comes > 0.02 && Math.abs(there) < 0.05 ? 1 : 0, 0);

      const beat = clock % 9;
      team.forEach((p, i) => {
        const { x, z, turn, lean, does } = TEAM[i];
        p.position.set(x + there, 0, z);
        p.rotation.y = turn;
        const toScope = clampTurn(Math.atan2(SCOPE.x - x, SCOPE.z - z) - turn);
        if (does === 'across') {
          // They look for it in the hands, and on the screen, and in the face. It is in none of them.
          const [side, down] = jumps(beat, [[0, [0, 0.75]], [2.8, [toScope * 0.75, 0]], [4.8, [0, 0.8]], [6.6, [0.1, -0.3]], [7.8, [0, 0.75]]], { pace: 6 });
          p.look(side, down).hands([-0.34, 0.66, 0.3], [0.34, 0.66, 0.3]);
        } else if (does === 'holds') {
          const [side, down] = jumps((beat + 3) % 9, [[0, [toScope * 0.8, 0]], [4.2, [0, 0.7]], [6.0, [toScope * 0.8, 0]]], { pace: 6 });
          p.look(side, down).hands([-0.2, 0.76, 0.46], [0.2, 0.76, 0.46]);
        } else {
          // Up on their toes; to the one side, to the other; and then there is only the screen.
          const tries = span(beat, 0.8, 1.4, 4.6, 5.2);
          const over = mix(-1, 1, seg(beat, 2.6, 3.2));
          p.position.y = 0.17 * tries;
          p.rotation.z = -0.16 * over * tries;
          p.look(mix(toScope * 0.85, 0.1, tries), mix(0, 0.15, tries)).hands();
        }
        p.lean(lean + 0.08 * Math.sin(clock * 0.5 + i)).bob(clock, i + 1);
        grow(p, again ? 1 - out : seg(t, 0.4 + i * 0.12, 1.4 + i * 0.12) * here);
      });
    },
  };
}
const clampTurn = (a) => Math.max(-1.25, Math.min(1.25, Math.atan2(Math.sin(a), Math.cos(a))));

/**
 * headcam.js — what the camera on someone's forehead records.
 *
 * A film inside the film (the owner, 2026-12-22: "you feel you're not
 * allowed to decouple the viewport from the rails to simulate the first
 * person handheld feel"). It has its own room, its own light and its own
 * lens, and nobody steers that lens: it sits on a head. The head walks,
 * looks about, looks at its own hands.
 *
 * What it records is a picture (`target`), and where that is shown is the
 * stage's affair: first it is all there is to see, then it is on a screen
 * with people round it. It goes on being as restless as it was; it is we
 * who stand still by then.
 *
 * There are four of them, one for each unit: the same work in the same
 * light, by other hands, in another way (`TAKES`). They take turns being
 * recorded (`record`), so four screens cost hardly more than one.
 *
 * It is one recorder for the whole film: the next scene takes over the
 * picture that is on, and it does not so much as blink.
 *
 *   const cam = headcam(scene)
 *   cam.take(group)              from here on the first picture hangs in this scene
 *   cam.hang(box)                on the front of the box (the hero), wherever that goes
 *   cam.panes[1..3]              the others', each as large as a screen
 *   cam.sight(w, h)              a pane of that size with the first picture on it, as large as when it is all there is to see
 *   cam.thought                  the same, in the shape of a thought (thinker.js)
 *   cam.at(t, clock)             second t of the recording; cam.on(clock): it just goes on
 *   cam.roam(clock)              or: it walks the corridors, without end; cam.door(clock): and takes the nearest door
 *   cam.time()                   where it is; cam.at(t, its clock, clock) can stop it and run it back
 *   cam.show({ …, bar, stops, marks, notes }) being watched back: a line with where we are, stopped, what was marked, notes stuck on it
 *   cam.show({ all, melt, ink, pale }) all: past the edges of the screen; melt: gone; ink: still in the dark (`pale`: in the light)
 *   cam.show({ alone })          hands and child only: who was with them has stepped out of the picture
 *   cam.show({ kin })            a parent beside the bed, in the picture
 *   cam.show({ monitor })        what the monitor said along the foot of it (trace.js): Leiden's, once they added it
 *   cam.record(renderer, …)      records what is due
 *   cam.show({ …, lent: i })    note i is not there: somebody has it (cam.noteHangs(i, …): where it belongs)
 *   cam.spot(out)                where in the picture the hand is
 */
import * as THREE from 'three';
import { leads } from './pointing.js';
import { TRACE } from './trace.js';
import { picture } from './cel.js';
import { HAIR, INK, ROLE, ball, clamp, ease, grow, clay, glow, mesh, mix, person, pill, seg, slab, span, v3 } from './kit.js';
import { gives } from './notice.js';
import { BOX, ROUND, makeHero, HOME, path } from './hero.js';
import { jumps, steps, sway } from './handheld.js';
import { GLOVE } from './hands.js';
import { DRESSES, SNAPS, handiwork, lingers } from './handiwork.js';
import { settles } from './improv.js';
import { bake, figure, together } from './scenes/changed-bits.js';
import { corridors } from './corridors.js';
import { DEEP, PEOPLE, THINGS, colour, daylit, develops, inColour, real, skinOf } from './footage.js';

/** How the recording stands once it is a screen (`onfilm`), and what of it is screen. */
export const OPEN = { s: 1.24, y: 1.62 };
export const SCREEN = { w: (BOX.w - 0.2) * OPEN.s, h: (BOX.h - 0.2) * OPEN.s, z: (BOX.d / 2) * OPEN.s + 0.05 };
/** A wide little lens, as such cameras have: what is straight bends a little towards the edges (the owner: "some mild fish eye look to get the go pro feel"). In the corridors; at the table your own hands are to look like your own. */
const FISH = 0.1;
/**
 * The further the furthest corner, the more the middle is drawn out for it. In a window that is higher than wide that corner is far down on the bare
 * floor under the words, and the middle had a third of its pixels left (2.75 times drawn out; 1.7 at 927 wide). From here on the bend levels off:
 * nothing further than this counts for more, and what is in the viewfinder bends as it did.
 */
const BENT = 6.8;
/** How far off it is when it lets go of our eyes: near, with its whole edge in view. */
const LOOSE = 1.16;
export const CLOSE = { fov: 26, reach: (LOOSE * SCREEN.h) / 2 / Math.tan((13 * Math.PI) / 180) };

/** The same work, done differently: the way the hand goes, how fast, whose hands, who is with them. */
export const TAKES = [
  { cuff: INK.iris, tempo: ROUND, start: 0, path: (a, o) => path(a / (Math.PI * 2), o), mate: ROLE.nurse, side: 1, tall: 0 },
  { cuff: ROLE.nurse, tempo: 8, start: 0.3, path: (a, o) => o.set(Math.sin(a) * 0.62 + 0.02, 0.3 + 0.3 * Math.cos(a), 0.2 + 0.16 * Math.sin(a)), mate: ROLE.doctor, side: -1, tall: 0.08 },
  { cuff: ROLE.other, tempo: 7.2, start: 0.6, path: (a, o) => o.set(Math.sin(a) * 0.6 + 0.24 * Math.sin(2 * a), 0.3 + 0.28 * Math.sin(a * 2 + 0.4) * Math.cos(a * 0.5) ** 2 + 0.16 * Math.cos(a), 0.22 + 0.14 * Math.cos(a)), mate: ROLE.guide, side: 1, tall: -0.05 },
  { cuff: ROLE.guide, tempo: 9, start: 0.1, path: (a, o) => o.set(-Math.sin(a) * 0.5 + 0.18 * Math.sin(3 * a), 0.3 + 0.27 * Math.cos(a) + 0.1 * Math.cos(3 * a), 0.22 + 0.12 * Math.sin(2 * a)), mate: ROLE.nurse, side: -1, tall: 0.03 },
];
/** What they see in their head is the first, before anyone filmed it. It hangs in a cloud: circles x, y, r, in half screens high. */
const HANDS = TAKES.length;
// (In a cloud there is less room than on a screen: where she stands there its edge cut a green heart out of her cap.)
const ASIDE = [0.72, -0.34, -1.35];
export const THOUGHT = TAKES.push({ ...TAKES[0], thought: true, at: ASIDE }) - 1;
export const CLOUD = [[0, 0, 0.72], [-0.6, 0, 0.66], [0.6, 0, 0.66], ...Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * Math.PI * 2 + 0.2;
  return [Math.cos(a) * 1.16, Math.sin(a) * 0.62, 0.3 + 0.07 * Math.sin(i * 2.4)];
})];
/** What someone noted while they watched: a slip of paper. */
export const NOTE = { size: 0.34, on: 1.15 };
export const NOTES = [{ tone: INK.mint, y: 0.66, roll: 0.07 }, { tone: '#c3cdfb', y: 0.22, roll: -0.05 }, { tone: '#ffffff', y: -0.22, roll: 0.05 }];
export function note(tone) {
  const g = new THREE.Group();
  const paper = slab(NOTE.size, NOTE.size, 0.025, clay(tone), { r: 0.03, bevel: 0.006 });
  g.add(paper);
  const ink = clay(INK.indigo);
  [[0.2, 0.06], [0.23, -0.005], [0.12, -0.07]].forEach(([w, y]) => {
    const o = mesh(new THREE.BoxGeometry(w, 0.022, 0.01), ink, { cast: false, take: false });
    o.position.set((w - 0.24) / 2, y, 0.016);
    g.add(o);
  });
  return leads(gives(g, 'flutters'), 'note');
}
/** How far along it is, watched back. */
export const progress = (t) => (((t - ROUNDS.from) / ROUNDS.every) % 1 + 1) % 1;
const SMALL = [512, Math.round((512 * SCREEN.h) / SCREEN.w)];

const LENS = 64; // wide, as they are
const TABLE = { s: 0.42, y: 1.06 };
/** When, in seconds of the recording: at the table, the hands come and get their gloves, the work goes on. */
export const TAKE = { there: 2.5, hands: 2.65, works: 2.65 + DRESSES };
/** What comes after that counts from here. */
const [WORKS, SNAP] = [TAKE.works - 3.5, TAKE.hands + SNAPS];
/** From here on they do now this, now that, as long as anyone is looking. (Watched back, the line at its foot is as long as `every`.) */
const ROUNDS = { from: 6.6 + WORKS, every: 13 };
const EYE = 1.42;
/** Behind the hands, while they are at work (metres from the eye): from here on, and that much further it is at its palest. */
const HAZE = { near: 0.9, deep: 1.15, filmed: 2.6 }; // (`filmed`: blue hands before warm colours stand out by themselves, and what is behind them keeps more of its own)

/**
 * Who else is there, besides the one across the table: x (toward `side`), z, which way they face (then x, z of
 * what), and what they look at in turn.
 *
 * NOBODY OF THESE CAN REALLY SEE WHAT HE DOES (the owner, 2026-12-23: "the assistants are standing behind him or
 * facing away from him (checking monitors or managing tools/drugs) so they can't catch what he's doing […] But some
 * of the crew should be in his shot still"), and yet they are no wall of backs: "eerie when they're all standing
 * facing away. Like the blair witch project, and there's too many. So some should be facing away, some
 * towards him, and some perpendicular minding a monitor or tools." So few, each at something of their own (`busy`: how
 * far they turn between the one thing and the other), and when he comes in they look up, one after another (`greets`:
 * when), and go on. Whoever is here to learn faces him, behind the broad back of whoever is across (`tries`).
 */
const CREW = [
  // Towards him.
  { x: 1.05, z: -1.7, tone: '#a5b4f5', to: [0, 0.1], holds: [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]], lean: 0.1, eyes: 0.25, tries: 0.26, greets: 0.5 },
  // Sideways: how is the child doing? They read it off.
  { x: 2.6, z: -1.75, tone: ROLE.doctor, to: [1.5, -2.05], holds: [[-0.3, 0.86, 0.34], [0.4, 0.55, 0.12]], lean: 0.05, eyes: -0.1, busy: 0.12, greets: 0.75 },
  // Sideways: sees to the breathing, a hand on the machine.
  { x: -1.3, z: -1.75, tone: ROLE.other, to: [-2.5, -1.8], holds: [[-0.24, 0.92, 0.42], [0.26, 0.78, 0.42]], lean: 0.16, eyes: 0.2, busy: 0.16, greets: 0.2 },
  // With their back to him: the medicines, at the bench along the wall.
  { x: -0.35, z: -2.6, tone: ROLE.guide, to: [-0.3, -3.4], holds: [[-0.24, 0.9, 0.42], [0.26, 0.9, 0.42]], lean: 0.2, eyes: 0.6, busy: 0.42, greets: 1.0 },
];
/** A bench with what is kept ready on it: `w` wide, its front to z+. */
function bench(w, many) {
  const [white, iris, sky, teal] = [clay('#ffffff'), clay('#c6d2f6'), clay(INK.sky), clay(INK.teal)];
  const all = [slab(w, 0.8, 0.5, iris, { r: 0.08 }), slab(w + 0.08, 0.07, 0.58, white, { r: 0.03, bevel: 0.01 })];
  all[0].position.y = 0.4;
  all[1].position.y = 0.83;
  for (let i = 0; i < many; i += 1) {
    const x = ((i + 0.5) / many - 0.5) * (w - 0.1);
    const h = 0.16 + 0.05 * ((i * 7) % 4);
    const jar = pill(0.055 + 0.012 * (i % 2), h, i % 3 ? sky : teal);
    jar.position.set(x, 0.88 + h / 2, -0.1 + 0.09 * (i % 2));
    const door = slab((w - 0.1) / many - 0.05, 0.6, 0.04, white, { r: 0.05, bevel: 0.01 });
    door.position.set(x, 0.4, 0.25);
    all.push(jar, door);
  }
  const lies = tray();
  lies.position.set(w * 0.22, 0.12, -0.3);
  return bake(together(...all, lies));
}
/** What breathes along: a trunk on a foot, two glasses, a round bag. */
function breather() {
  const [white, sky, iris] = [clay('#ffffff'), clay(INK.sky), clay('#aab9f3')];
  const all = [slab(0.78, 1.0, 0.44, white, { r: 0.12 }), slab(0.66, 0.4, 0.1, sky, { r: 0.08 }), slab(0.86, 0.1, 0.52, iris, { r: 0.05, bevel: 0.01 }), pill(0.05, 0.42, sky), pill(0.05, 0.42, iris), ball(0.15, sky)];
  [[0, 0.62, 0], [0, 1.36, 0], [0, 0.07, 0], [-0.24, 0.8, 0.25], [-0.08, 0.8, 0.25], [0.24, 0.74, 0.3]].forEach((at, i) => all[i].position.set(...at));
  return bake(together(...all));
}
function tray() {
  const top = slab(0.5, 0.3, 0.04, clay('#ffffff'), { r: 0.07, bevel: 0.012 });
  top.rotation.x = -Math.PI / 2;
  const [a, b] = [pill(0.016, 0.2, clay(INK.sky)), pill(0.016, 0.14, clay(INK.teal))];
  a.rotation.set(Math.PI / 2, 0, 0.4);
  b.rotation.set(Math.PI / 2, 0, -0.3);
  a.position.set(-0.1, 0.035, 0);
  b.position.set(0.1, 0.035, 0.02);
  const all = bake(together(top, a, b));
  all.position.set(0, 0.8, 0.5);
  return all;
}
/** Heart and breath, on a stand. */
function monitor() {
  const g = new THREE.Group();
  const [w, h] = [0.86, 0.6];
  const shell = slab(w, h, 0.1, clay('#ffffff'), { r: 0.09 });
  const glass = slab(w - 0.12, h - 0.12, 0.03, clay('#5f74cf'), { r: 0.06, bevel: 0.008 });
  glass.position.z = 0.045;
  const pole = pill(0.03, 1.15, clay(INK.sky));
  pole.position.set(0, -0.85, -0.05);
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 28), clay(INK.sky));
  foot.position.set(0, -1.47, -0.05);
  const lines = [[INK.mint, 0.1, 9], ['#ffffff', -0.11, 4]].map(([tone, y, often]) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, 0.16), new THREE.ShaderMaterial({
      transparent: true, uniforms: { t: { value: 0 }, tone: { value: new THREE.Color(tone) } },
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float t; uniform vec3 tone; varying vec2 vU; void main(){ float x=vU.x*${often.toFixed(1)}*2.; float y=.5+.36*${often > 5 ? 'pow(.5+.5*sin(x),9.)-.12' : 'sin(x)'}; float w=fwidth(vU.y-y)*1.2+.035; float a=1.-smoothstep(w*.5,w,abs(vU.y-y)); float gap=fract(vU.x-t); gl_FragColor=vec4(tone,a*smoothstep(0.,.25,gap)); 
#include <colorspace_fragment>
}`,
    }));
    o.position.set(0, y, 0.068);
    g.add(o);
    return o.material.uniforms;
  });
  g.add(bake(together(shell, glass, pole, foot)));
  g.beat = (clock) => lines.forEach(({ t }, i) => (t.value = (clock * (i ? 0.2 : 0.34)) % 1));
  /** What colour its two lines have; null: their own. */
  g.tones = (two) => lines.forEach(({ tone }, i) => tone.value.set(two?.[i] ?? [INK.mint, '#ffffff'][i]));
  return g;
}

/** The room where it happens. The door is in the wall behind us, at `NEAR` (corridors.js). */
const NEAR = 2.6;
const END = 0.86; // where they stand at the table
function place() {
  const g = new THREE.Group();
  const wall = clay('#cfdcf3');
  const low = clay('#b7c4f6');
  const white = clay('#f6f9fe');
  const day = glow('#dcebff', 0.35);
  const still = { cast: false, take: false };
  const box = (w, h, d, m, x, y, z) => {
    const o = mesh(new THREE.BoxGeometry(w, h, d), m, still);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  for (const side of [-1, 1]) box(0.3, 4.4, 7, wall, side * 4.6, 2.2, NEAR - 3.7);
  box(9.4, 4.4, 0.3, wall, 0, 2.2, -4.2);
  box(9.4, 0.9, 0.36, low, 0, 0.45, -4.2);
  [-2.4, 0.2, 2.8].forEach((x) => {
    const frame = slab(2.1, 1.5, 0.2, white, { r: 0.26 });
    const pane = slab(1.8, 1.2, 0.24, day, { r: 0.18 });
    [frame, pane].forEach((o) => {
      o.castShadow = o.receiveShadow = false;
      o.position.set(x, 2.35, -4.0);
      g.add(o);
    });
  });
  const floor = mesh(new THREE.PlaneGeometry(9.4, 13), clay('#aebfe3'), { cast: false }); // (its own on film, not the corridor's: the table is brown, footage.js)
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = NEAR - 0.75; // also under who looks: a window higher than wide shows it
  g.add(floor);
  return g;
}

const made = new WeakMap();
export function headcam(outer) {
  if (!made.has(outer)) made.set(outer, recorder(outer));
  return made.get(outer);
}

function recorder(outer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9e4f5');
  scene.environment = outer.environment;
  scene.environmentIntensity = 0.42;
  const key = new THREE.DirectionalLight('#ffffff', 1.15);
  key.position.set(-2.2, 6, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 12 });
  key.shadow.radius = 5;
  key.shadow.blurSamples = 10;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  /** On a phone a picture on a screen is some 150 px wide: a quarter of the points will do for its shadows. Each its own sheets, so none is made anew. */
  const sheets = [{ size: 1024, map: null, mapPass: null }, { size: 512, map: null, mapPass: null }];
  let sheet = sheets[0];
  const shades = (next) => {
    if (next === sheet) return;
    Object.assign(sheet, { map: key.shadow.map, mapPass: key.shadow.mapPass });
    sheet = next;
    Object.assign(key.shadow, { map: sheet.map, mapPass: sheet.mapPass, radius: (5 * sheet.size) / 1024 });
    key.shadow.mapSize.set(sheet.size, sheet.size);
  };
  const fill = new THREE.DirectionalLight('#dbe6ff', 0.5);
  fill.position.set(3, 2, 4);
  const room = new THREE.Group();
  room.add(place());
  // The corridors are a third of all there is to be made: whoever begins the story has that done on its own (`walks`, stage.js); else whoever is in them first.
  let halls_ = null;
  const halls = () => {
    if (!halls_) scene.add((halls_ = corridors({ near: NEAR, end: END })).group);
    return halls_;
  };
  scene.fog = new THREE.Fog('#d9e4f5', 60, 200);
  const sky = new THREE.HemisphereLight('#eef4ff', '#a3b4da', 0.95);
  scene.add(sky, key, fill, room);

  // The table, the child, the thread and their own two hands: the same ones as always.
  const work = makeHero();
  // From in here they are seen up close, on arms that come from your own shoulders (handiwork.js).
  const cloth = clay(INK.iris);
  const hands = handiwork(cloth);
  work.parts.doing.remove(work.parts.left, work.parts.right);
  work.parts.doing.add(hands.group);
  // White hands on a white blanket are nobody's hands.
  work.parts.child.parts.wrap.material.color.set('#a9c4f7');
  const post = slab(0.26, 0.6, 0.26, clay(INK.mist), { r: 0.1 });
  post.position.y = 0.3;
  const top = slab(1.02, 0.62, 0.07, clay('#c3d0ee'), { r: 0.16 });
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 1.0 - 0.38, 0);
  room.add(work, post, top);

  const mate = person({ tone: ROLE.nurse }).mask();
  room.add(mate);
  // The mother, when she is in it (family.js): no cap, no mask.
  const kin = person({ tone: '#f1f4fb', hair: HAIR.dark, bun: true });
  kin.visible = false;
  room.add(kin);
  // And the rest of the team (the owner, 2026-12-22: "still only staffed by one assistant"). From the
  // side of whoever stands across, which is another one in every recording (`side`).
  const crew = CREW.map(({ tone, holds }) => {
    const p = figure({ tone, pose: (o) => o.mask().hands(...holds) });
    room.add(p);
    return p;
  });
  const vitals = monitor();
  // What they are at: [thing, x (toward `side`), z, turned].
  const theirs = [[bench(2.3, 6), -0.6, -3.35, 0], [breather(), -2.45, -2.0, 0.5], [bench(1.3, 4), 3.35, 0.05, -Math.PI / 2], [bench(1.3, 4), -3.5, 0.3, Math.PI / 2]];
  room.add(vitals, ...theirs.map(([o]) => o));

  // What is recorded has its own colours, warm and real; what is only in his head is as pale as the rest of the film (footage.js).
  const { child } = work.parts;
  const team = new Set([mate, kin, ...crew]);
  const own = new Set([child, hands.group]);
  const paints = [
    develops(room, THINGS, { skip: (o) => team.has(o) || own.has(o) }),
    ...[...team].map((p) => develops(p, PEOPLE)),
    develops(hands.group, { ...THINGS, [GLOVE]: 'gloves' }, { skip: (o) => o.material === cloth }),
    develops(child, { '#a9c4f7': 'towel', '#ffffff': 'baby', [INK.mint]: 'hat' }, { skip: (o) => o === child.parts.heart }),
    develops(child.parts.heart, { [INK.mint]: 'heart' }),
  ];
  const dressed = develops(new THREE.Object3D(), PEOPLE); // who is another one in every recording: across the table, and whose hands these are
  const light = daylit(scene, { sky, key, fill }, { power: DEEP });
  let coloured = true;
  const develop = (yes) => {
    [...paints, dressed, light].forEach((o) => o(yes));
    const real_ = yes && inColour();
    hands.thin(real_ ? real('glovesThin') : null);
    vitals.tones(real_ ? [real('leafLight'), real('straw')] : null);
  };

  const camera = new THREE.PerspectiveCamera(LENS, 1.6, 0.04, 40);
  camera.rotation.order = 'YXZ';

  const seen = (target, i) => ({
    voice: { value: 0 },
    blur: { value: 0 }, // a thought put into words (thinker.js, `same`)
    rails: { value: 0 },
    gone: { value: 0 },
    stops: { value: 0 },
    marks: { value: v3(-1, -1, -1) },
    says: { value: i ? 1 : 0 },
    puffs: { value: CLOUD.map((c) => v3(...c)) },
    map: { value: target.texture },
    mid: { value: new THREE.Vector2(0.5, 0.5) }, // the middle of the screen in the picture
    halfOf: { value: new THREE.Vector2(0.5, 0.5) }, // half of what the screen holds of it
    ratio: { value: SCREEN.w / SCREEN.h },
    fish: { value: 0 },
    levels: { value: 0 },
    wide: { value: 1 }, // so much more is recorded than is shown, to have something to bend
    roundOf: { value: 0.07 },
    all: { value: 0 },
    melt: { value: 0 },
    ink: { value: 0 },
    dark: { value: new THREE.Color(INK.iris) },
    red: { value: new THREE.Color(INK.mint) },
    rec: { value: new THREE.Color(real('rec')) },
    monitor: { value: 0 },
    paper: { value: new THREE.Color('#e6edf8') },
    rim: { value: new THREE.Color(INK.mint) },
    teal: { value: new THREE.Color(INK.teal) },
    line: { value: new THREE.Color(INK.iris) },
    lit: { value: 1 },
  });
  const targets = [picture(4, 4), ...[1, 2, 3, 4].map(() => picture(...SMALL))];
  // Out of focus is a coarser picture of it.
  Object.assign(targets[THOUGHT].texture, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const panes = targets.map((target, i) => new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: seen(target, i),
      defines: i === THOUGHT ? { CLOUD: CLOUD.length } : {},
      vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      // In the middle the part the screen holds; what is outside it goes first.
      fragmentShader: `uniform sampler2D map; uniform vec2 mid,halfOf; uniform float ratio,fish,levels,wide,roundOf,all,melt,ink,lit,voice,says,blur,rails,gone,stops,monitor; uniform vec3 dark,red,rec,marks,paper,rim,teal,line; varying vec2 vU;
        #ifndef CLOUD
        ${TRACE}
        #endif
        #ifdef CLOUD
          uniform vec3 puffs[CLOUD];
        #endif
        float edge(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
        void main(){
          vec2 p=(vU-mid)/halfOf; p.x*=ratio; vec2 b=vec2(ratio,1.);
          #ifdef CLOUD
            float d=9.; for(int i=0;i<CLOUD;i++) d=min(d,length(p-puffs[i].xy)-puffs[i].z);
          #else
            float d=edge(p,b,roundOf*2.);
          #endif
          float w=fwidth(p.y)*1.5;
          float in_=1.-smoothstep(-w,w,d);
          vec3 c=texture2D(map,mid+(vU-mid)*(1.+fish*dot(p,p)/(1.+levels*dot(p,p)))/wide).rgb;
          #ifdef CLOUD
          if(blur>.001){ vec3 s=vec3(0.); for(int i=0;i<16;i++){ float k=float(i); float r=sqrt((k+.5)/16.)*.11*blur; s+=textureLod(map,vU+r*vec2(cos(k*2.4),sin(k*2.4)*ratio),blur*4.6).rgb; } c=mix(s/16.,vec3(1.),.3*blur); }
          #else
          // It is being recorded: four corners and a light.
          vec2 a=b-abs(p); float n=.012; float far=.09;
          float tick=(1.-smoothstep(n,n+w,min(abs(a.x-far),abs(a.y-far))))*step(far-n,min(a.x,a.y))*step(max(a.x,a.y),far+.13);
          float dot_=1.-smoothstep(.026,.026+w,length(p-vec2(b.x-.2,b.y-.2)));
          c=mix(c,vec3(1.),tick*.8*(1.-melt)); c=mix(c,rec,dot_*lit);
          // And they say what they do: a voice, along the foot.
          float i=floor(p.x/.05+.5); float said=.35+.65*smoothstep(-.35,.25,sin(voice*1.1)+.6*sin(voice*2.7+1.));
          float tall=(.012+.075*said*abs(sin(voice*7.+i*1.9)*sin(voice*4.3+i*.8)))*(1.-abs(i)/8.);
          float foot=.56*monitor; float bar=edge(vec2(p.x-i*.05,p.y+b.y-.17-foot),vec2(.013,max(tall,.013)),.013);
          c=mix(c,vec3(1.),(1.-smoothstep(0.,w,bar))*step(abs(i),6.5)*.95*says*(1.-melt));
          // Someone is watching it back: how far it is, what they marked, and that it stands still.
          vec2 q=vec2(p.x,p.y+b.y-.13); float L=b.x-.22; float to=mix(-L,L,gone);
          float rail=1.-smoothstep(0.,w,edge(q,vec2(L,.014),.014));
          c=mix(c,vec3(1.),rail*(q.x<to?.95:.5)*rails);
          c=mix(c,vec3(1.),(1.-smoothstep(.042,.042+w,length(q-vec2(to,0.))))*rails);
          for(int n=0;n<3;n++){ float m=n==0?marks.x:n==1?marks.y:marks.z; if(m<0.) continue; float o=1.-smoothstep(0.,w,edge(q-vec2(mix(-L,L,m),.1),vec2(.036),.012)); c=mix(c,red,o*rails); }
          // What the monitor said meanwhile, along the foot of it.
          if(monitor>.001){ float over=p.y+b.y-foot; vec3 s_=trace(vec2(p.x,over+.28),vec2(2.*b.x,.56),voice,w,1.5,paper,rim,teal,line); c=mix(c,mix(s_,vec3(1.),smoothstep(-.03-w,-.03,over)),1.-smoothstep(-w,0.,over)); }
          // (In the corner: what they stopped it for is in the middle, and the sign hung right over it.)
          vec2 z=p-vec2(.36-b.x,b.y-.36); float two=edge(vec2(abs(z.x)-.06,z.y),vec2(.024,.086),.018);
          c=mix(c,dark,(1.-smoothstep(.2,.2+w,length(z)))*.9*stops); c=mix(c,vec3(1.),(1.-smoothstep(0.,w,two))*stops);
          #endif
          c=mix(c,dark,ink);
          float there=mix(all,1.,in_)*(1.-melt); if(there<.004) discard; // or it stands in front of things as a pane
          gl_FragColor=vec4(c,there);
          #include <colorspace_fragment>
        }`,
    })
  ));
  panes.forEach((o, i) => {
    o.frustumCulled = false;
    o.renderOrder = 5;
    if (i) o.scale.set(SCREEN.w, SCREEN.h, 1);
  });
  const pane = panes[0];
  const look = pane.material.uniforms;
  const hung = new THREE.Group();
  const front = new THREE.Group();
  front.add(pane);
  // What they noted about it, stuck on its edge, within reach of who sits beside it.
  const notes = NOTES.map(({ tone, y, roll }) => {
    const o = note(tone);
    o.position.set(SCREEN.w / 2 + 0.06, y, 0.06);
    o.rotation.z = roll;
    front.add(o);
    return o;
  });
  hung.add(front);
  const lines = TAKES.map(({ path: goes }) => {
    work.parts.line.run(Array.from({ length: 40 }, (_, i) => goes((i / 40) * Math.PI * 2, v3())));
    return work.parts.line.children.map((o) => ['position', 'normal'].map((k) => o.geometry.attributes[k].array.slice()));
  });

  const [eye, gaze, tip, way, nail, low] = [v3(), v3(), v3(), v3(), v3(), v3()];
  const m = new THREE.Matrix4();
  let size = '';
  let drawn = -1; // whose way the thread has now
  let holder = null;
  let came = 1; // how far gone the picture was when this scene took it over
  let turn4 = 0;
  const last = TAKES.map(() => -9); // when each was recorded
  const turns = TAKES.map(() => -9); // and in which frame
  /** Whose turn it is, when there is time for one a frame: who has waited longest, the first counting double; and none twice in a row. -1: nobody's. */
  const turnOf = (need) => {
    let [who, most] = [-1, 0];
    TAKES.forEach((_, n) => {
      const waited = turn4 - turns[n];
      const k = waited * (n ? 1 : 2);
      if (need[n] && waited > 1 && k > most) [who, most] = [n, k];
    });
    return who;
  };
  const [flesh, white] = [new THREE.Color(), new THREE.Color('#ffffff')];
  const now = { t: ROUNDS.from + 13.4, clock: 0, last: 0, roams: false, alone: 0, wants: 0, kin: 0, asks: 0 }; // where the first recording is
  /** Who is with them steps out of the picture, or comes back into it, also from one scene to the next. */
  const parts = (clock) => {
    const d = clamp(clock - now.last, 0, 1) / 1.8;
    now.alone += clamp(now.wants - now.alone, -d, d);
    now.kin += clamp(now.asks - now.kin, -d, d);
  };
  let entry = null; // through which door they came in
  const walk = { at: v3(), ahead: v3(), yaw: 0, dip: 0, aims: 0, turned: 0, inside: 1 };
  const beside = v3();
  const STRIDE = { every: 0.5 };

  const borne = { clock: -9, box: null, at: v3(), turn: new THREE.Quaternion(), size: v3(), face: new THREE.Euler(0, 0, 0, 'YXZ') };
  /** Outside every wall has its own light; in the room it is the room's. The change is made on the threshold. */
  const lit = (turned, inside) => {
    key.position.set(-2.2, 6, 3.2).applyAxisAngle(camera.up, turned);
    fill.position.set(3, 2, 4).applyAxisAngle(camera.up, turned);
    scene.environmentRotation.y = turned;
    scene.fog.near = mix(9, 60, inside);
    scene.fog.far = mix(27, 200, inside);
  };
  /** Turns the lens to `gaze`, as a head does that is never still. */
  const turnTo = (n, clock, turn, foot) => {
    camera.position.copy(eye);
    m.lookAt(eye, gaze, camera.up);
    camera.rotation.setFromRotationMatrix(m);
    camera.rotation.x += foot.nod * 0.03 + sway(clock, 5 + n * 7) * 0.021;
    camera.rotation.y += foot.x * 0.02 + sway(clock, 6 + n * 7) * 0.025;
    camera.rotation.z += turn + foot.roll * 0.028 + sway(clock, 7 + n * 7) * 0.021;
  };
  /** Three steps ahead of `eye`, or beside that. */
  const ahead3 = (o) => {
    o.copy(walk.ahead).applyAxisAngle(camera.up, walk.yaw).multiplyScalar(3).add(eye);
    o.y += walk.dip * 3 - 0.12;
    return o;
  };
  const roams = (clock) => {
    room.visible = false;
    halls().roam(clock, walk);
    lit(0, 0);
    const foot = steps(clock, -10, 1e9, STRIDE);
    beside.set(-walk.ahead.z, 0, walk.ahead.x);
    eye.copy(walk.at).addScaledVector(beside, foot.x * 0.05 + sway(clock, 1) * 0.018);
    eye.y = EYE + foot.y * 0.06 + sway(clock, 2) * 0.014;
    ahead3(gaze);
    turnTo(0, clock, 0, foot);
  };

  /** Puts everything where it is at second `t` of recording `n`. */
  const pose = (n, t, clock) => {
    const who = TAKES[n];
    // ── the work ──
    const on = lingers(clock / who.tempo + who.start);
    const dress = t < TAKE.works ? t - TAKE.hands : null;
    const comes = seg(t, TAKE.hands, TAKE.hands + 0.05);
    work.draw({ ...HOME, box: 0, glass: 0, light: 0, s: TABLE.s, y: TABLE.y, keep: seg(t, TAKE.works, TAKE.works + 2.6) }, on * ROUND);
    if (drawn !== n) {
      drawn = n;
      work.parts.line.children.forEach((o, i) => ['position', 'normal'].forEach((k, j) => {
        o.geometry.attributes[k].array.set(lines[n][i][j]);
        o.geometry.attributes[k].needsUpdate = true;
      }));
      dressed.set(cloth, who.cuff, PEOPLE[who.cuff]);
      dressed.whoever(mate, who.mate);
      const [mx, , mz] = who.at ?? [0.5, 0, -0.95];
      mate.position.set(who.side * mx, 0, mz);
      mate.rotation.y = -0.35 * who.side;
    }
    hands.draw({ n: n % HANDS, on, holds: seg(t, TAKE.works + 1.7, TAKE.works + 2.6), clock, comes, dress, path: who.path, flesh: !paints[0].is() ? flesh.set(who.cuff).lerp(white, 0.72) : flesh.set(skinOf(who.cuff)) });
    const ring = seg(t, TAKE.works - 0.2, TAKE.works + 0.4);
    work.parts.line.visible = ring > 0.01;
    who.path((on - 0.03) * Math.PI * 2, tip);
    tip.set(tip.x, tip.y + 0.62 - 1.075 + 0.12, tip.z - 0.2).multiplyScalar(TABLE.s);
    tip.y += TABLE.y;

    // ── who is there ──
    const s = t - WORKS;
    const nods = span(s, 4.9, 5.2, 5.25, 5.6) + span(s, 5.55, 5.85, 5.9, 6.3);
    const jumps_ = span(t, SNAP + 0.03, SNAP + 0.13, SNAP + 0.14, SNAP + 0.36); // the glove!
    const up = Math.max(span(t, 1.5, 1.9, 2.9, 3.4), span(t, SNAP, SNAP + 0.25, SNAP + 0.9, SNAP + 1.4), span(s, 4.4, 4.8, 5.9, 6.4));
    mate.position.y = 0.09 * jumps_ + (who.at?.[1] ?? 0);
    mate.look(0.05, mix(0.75, -0.1, up) + 0.45 * nods).lean(0.12 + 0.1 * (1 - up)).bob(clock, 4);
    mate.hands([-0.3, 0.78, 0.36], [0.3, 0.78, 0.36]);

    const alone = n ? 0 : ease.sine(now.alone);
    mate.visible = alone < 0.99;
    mate.position.x = who.side * ((who.at?.[0] ?? 0.5) + 1.7 * alone);
    crew.forEach((p, i) => {
      const { x, z, to: [tx, tz], lean, eyes, busy = 0, tries = 0, greets } = CREW[i];
      p.visible = mate.visible;
      if (!p.visible) return;
      const at = who.side * x;
      const [a, b] = settles(clock, { seed: 40 + i * 3 + n * 17, every: busy ? [1.4, 4] : [1.0, 2.8], takes: 0.6, many: 2 });
      // Out of the picture is further for who stands further.
      const off = Math.sign(at) * 1.7 * (END + 0.3 - z) * alone;
      p.position.set(at + off + who.side * tries * (0.5 + 0.5 * a), 0.07 * span(t, SNAP + 0.05 + i * 0.03, SNAP + 0.16 + i * 0.03, SNAP + 0.17 + i * 0.03, SNAP + 0.4 + i * 0.03), z + (i === 2 ? 1.1 * Math.sin(Math.PI * alone) : 0)); // (round the machine)
      p.rotation.y = Math.atan2(who.side * tx - at, tz - z) + busy * a;
      // Somebody comes in: a look over the shoulder, as far as a head goes.
      const hi = span(t, greets, greets + 0.3, greets + 1.0, greets + 1.4);
      const door = Math.atan2(-at, END - z) - p.rotation.y;
      const over = clamp(Math.atan2(Math.sin(door), Math.cos(door)), -1.35, 1.35);
      p.look(mix((busy ? 0.6 * busy : 0.25) * b, over, hi), mix(eyes + 0.2 * b, -0.05, hi)).lean(lean + 0.03 * Math.sin(clock * 0.7 + i * 2) + (busy ? 0.05 : 0.12) * b);
    });
    for (const [o, x, z, ry] of theirs) {
      o.position.set(who.side * x, 0, z);
      o.rotation.y = who.side * ry;
    }
    const near = n ? 0 : ease.sine(now.kin);
    kin.visible = near > 0.01;
    kin.position.set(-who.side * mix(2.7, 0.66, near), -0.06, -1.05);
    kin.rotation.y = 0.5 * who.side;
    kin.look(0.05, 0.55 + 0.12 * settles(clock, { seed: 91, every: [2, 5], takes: 0.8 })[0]).lean(0.12).bob(clock, 9);
    kin.hands([-0.3, 0.74, 0.34], [0.3, 0.74, 0.34]);
    vitals.position.set(who.side * 1.95, 1.52, -2.3);
    vitals.rotation.y = -0.42 * who.side;
    vitals.beat(clock);

    // ── the head it is on ──
    // The first may still be on its way in, through a door.
    const e = n || !entry ? Infinity : t - TAKE.there + entry.T;
    const enters = e < entry?.T;
    if (halls_) halls_.group.visible = false;
    room.visible = true;
    walk.inside = 1;
    if (enters) {
      halls().enter(entry, e, clock, walk);
      room.visible = walk.open;
      lit(walk.turned, walk.inside);
    } else lit(0, 1);
    const foot = enters ? steps(clock, -10, clock + entry.T - e - 0.2, STRIDE) : steps(0, 5, 6);
    const [ex, ey, ez] = jumps(t, [
      [0, [0, EYE, 0]],
      [TAKE.there + 0.2, [0.02, 1.5, 0], 4], // bends over it
      [TAKE.works + 1.0, [-0.05, 1.42, 0], 4],
      [TAKE.works + 2.7, [0.03, 1.49, 0], 4],
    ], { loose: 0.8 });
    eye.set(ex + sway(clock, 1 + n * 7) * 0.018, ey + who.tall + foot.y * 0.06 + sway(clock, 2 + n * 7) * 0.014, END + ez + sway(clock, 3 + n * 7) * 0.012);
    if (enters) {
      eye.x += walk.at.x - walk.ahead.z * foot.x * 0.05;
      eye.z += walk.at.z - END + walk.ahead.x * foot.x * 0.05;
    }
    let [gx, gy, gz] = jumps(t, [
      [0, [0.1, 1.15, -0.6]],
      [1.55, [who.side * 0.5, 1.22, -0.95], 7], // the one who is waiting
      [2.15, [-0.02, 0.92, -0.04], 6], // the child
      [TAKE.hands + 0.2, [-0.05, 1.12, 0.1], 5], // the gloves
      [TAKE.works - 0.9, [0, 0.9, -0.03], 4.5],
      [WORKS + 4.55, [who.side * 0.42, 1.16, -0.9], 7], // "all right?"
      [WORKS + 5.35, [0, 0.9, -0.03], 6],
    ], { loose: 0.85 });
    if (t > ROUNDS.from) {
      const [a, b] = settles(t, { seed: 5 + n * 9, every: [1.8, 4.5], takes: 0.7, many: 2 });
      const wanders = seg(t, ROUNDS.from, ROUNDS.from + 1);
      [gx, gy] = [gx + 0.09 * a * wanders, gy + 0.03 * b * wanders];
    }
    // Their eyes go along with their hand, a moment behind.
    const follows = 0.42 * seg(t, TAKE.works, TAKE.works + 0.5) * (1 - span(s, 4.4, 4.8, 5.2, 5.7));
    gaze.set(mix(gx, tip.x, follows), mix(gy, tip.y, follows), mix(gz, tip.z, follows));
    // Eyes on the work: what is behind it grows paler, and the hands stand out. Eyes up: there they are again.
    const intent = seg(t, TAKE.hands, TAKE.hands + 1.2, ease.sine) * (1 - span(s, 4.4, 4.9, 5.6, 6.3));
    if (intent > 0) [scene.fog.near, scene.fog.far] = [HAZE.near, HAZE.near + (paints[0].is() ? HAZE.filmed : HAZE.deep) / Math.max(intent, 0.01)];
    if (enters) gaze.lerp(ahead3(low).lerp(nail.set(0, 1.15, NEAR - 1.4), walk.aims), 1 - seg(t, 1.0, 1.7));
    turnTo(n, clock, jumps(t, [[0, 0], [1.55, 0.03], [2.15, -0.045], [WORKS + 4.55, 0.03], [WORKS + 5.35, -0.01]], { pace: 5, loose: 0.85 }) + 0.045 * settles(t, { seed: 8 + n * 9, every: [2.5, 6], takes: 0.9 })[0] * seg(t, ROUNDS.from, ROUNDS.from + 1), foot);
  };
  /** The first is seen as large as the window, and has the stage's own frame; the others are only a screen. */
  const bends = () => FISH * (now.roams ? 1 : 1 - seg(now.t, TAKE.there - 1.2, TAKE.there + 1.4, ease.sine));
  const aim = (n, stage, ratio) => {
    if (n) {
      camera.clearViewOffset();
      camera.aspect = SCREEN.w / SCREEN.h;
      camera.fov = (Math.atan(Math.tan((LENS * Math.PI) / 360) / LOOSE) * 360) / Math.PI;
      camera.updateProjectionMatrix();
      return;
    }
    const { tall } = stage;
    const unit = (2 * CLOSE.reach * Math.tan((CLOSE.fov * Math.PI) / 360)) / tall; // of one pixel, there
    // Once it is a screen it is at least as large as that screen: in a window higher than it is wide there were bare
    // strips on either side of it (the owner, 2026-12-24: "vertical letterboxes while its being carried around").
    const least = look.all.value < 1 ? [SCREEN.w, SCREEN.h].map((v) => (0.51 * v) / unit) : [0, 0];
    const [x, y] = [Math.max(stage.x, least[0]), Math.max(stage.y, least[1])];
    const [w, h] = [x + Math.max(stage.w - stage.x, least[0]), y + Math.max(stage.h - stage.y, least[1])];
    // As many pixels as the window has, however much of the room there is on them: that changes all along a journey, and every other size is another
    // set of sheets (cel.js). As large as the window (`all`) it is exactly those.
    const s = [Math.max(4, Math.round(stage.w * ratio)), Math.max(4, Math.round(stage.h * ratio))];
    if (size !== s.join()) {
      size = s.join();
      targets[0].setSize(...s);
    }
    pane.scale.set(w * unit, h * unit, 1);
    pane.position.set((w / 2 - x) * unit, (y - h / 2) * unit, 0);
    look.mid.value.set(x / w, 1 - y / h);
    look.halfOf.value.set(SCREEN.w / 2 / (w * unit), SCREEN.h / 2 / (h * unit));
    // The furthest corner is bent most; it has to be in the picture.
    const far = (Math.max(x, w - x) ** 2 + Math.max(y, h - y) ** 2) * (unit / (SCREEN.h / 2)) ** 2;
    look.fish.value = bends();
    look.levels.value = Math.max(0, 1 / BENT - 1 / far);
    look.wide.value = 1 + look.fish.value * Math.min(far, BENT);
    const wide = tall * 1.55;
    camera.fov = (Math.atan(Math.tan((LENS * Math.PI) / 360) * look.wide.value) * 360) / Math.PI;
    camera.aspect = wide / tall;
    camera.setViewOffset(wide, tall, wide / 2 - x, tall / 2 - y, w, h);
  };
  let frame = null;
  /**
   * What is on the pane was drawn for one place in the window. In a frame in which it is not drawn anew (`thrift`) it stays as it was
   * for that place, however it is carried about meanwhile: `keeps` after it was drawn, `kept` after `aim` for anything else.
   */
  const was = { scale: v3(), position: v3(), mid: new THREE.Vector2(), halfOf: new THREE.Vector2(), fish: 0, levels: 0, wide: 1 };
  const keeps = () => {
    ['scale', 'position'].forEach((f) => was[f].copy(pane[f]));
    ['mid', 'halfOf'].forEach((f) => was[f].copy(look[f].value));
    ['fish', 'levels', 'wide'].forEach((f) => (was[f] = look[f].value));
  };
  const kept = () => {
    if (last[0] < 0) return;
    ['scale', 'position'].forEach((f) => pane[f].copy(was[f]));
    ['mid', 'halfOf'].forEach((f) => look[f].value.copy(was[f]));
    ['fish', 'levels', 'wide'].forEach((f) => (look[f].value = was[f]));
  };
  /** Once it is only a screen, only what is on that has to be drawn: on a phone a quarter of the window. */
  const part = () => {
    if (look.all.value > 0) return null;
    const r = SCREEN.w / SCREEN.h;
    const k = (1.04 * (1 + look.fish.value * (r * r + 1))) / look.wide.value;
    const [x, y] = [look.halfOf.value.x * k, look.halfOf.value.y * k];
    const [l, b] = [Math.max(0, look.mid.value.x - x), Math.max(0, look.mid.value.y - y)];
    return [l, b, Math.min(1, look.mid.value.x + x) - l, Math.min(1, look.mid.value.y + y) - b];
  };

  return {
    scene,
    camera,
    target: targets[0],
    thought: panes[THOUGHT],
    panes,
    /** From here on it hangs in `group`; gives how far gone it was. */
    take(group) {
      if (holder !== group) {
        came = holder ? look.melt.value : 1;
        holder = group;
        group.add(hung);
        // Nobody was looking at it: nothing on it to be seen yet (it was black, for who skipped a place).
        if (came > 0.995) {
          pane.visible = false;
          notes.forEach((o) => grow(o, 0, NOTE.on));
        }
      }
      return came;
    },
    holds: (group) => holder === group,
    /** Where somebody carries it before them, and how large (`ahead`: a `sight`), as a place for the box; for whoever goes on from there within a moment (`carried(clock)`). */
    carries(ahead, k, clock) {
      ahead.updateWorldMatrix(true, false);
      ahead.matrixWorld.decompose(borne.at, borne.turn, borne.size);
      const r = borne.face.setFromQuaternion(borne.turn);
      const s = Math.max((k * OPEN.s * ahead.geometry.parameters.width * borne.size.x) / SCREEN.w / LOOSE, 0.001);
      Object.assign(borne, { clock, box: { x: borne.at.x, y: borne.at.y, z: borne.at.z, rx: r.x, ry: r.y, rz: r.z, s } });
      return borne.box;
    },
    carried: (clock) => (Math.abs(clock - borne.clock) < 0.2 ? borne.box : null),
    /** What it takes in, in a frame ahead of it (`rounds`): whoever then goes in through the lens is in that very picture. */
    sight(w, h) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { ...Object.fromEntries(['map', 'mid', 'halfOf', 'ratio', 'fish', 'levels', 'wide'].map((k) => [k, look[k]])), holds: { value: new THREE.Vector2(w / h, 1).multiplyScalar(LOOSE) }, k: { value: 0 } },
        vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `uniform sampler2D map; uniform vec2 mid,halfOf,holds; uniform float ratio,fish,levels,wide,k; varying vec2 vU;
          void main(){
            // As much of it as there is on both sides of the middle: on a phone that is less.
            vec2 most=min(mid,1.-mid)/halfOf*vec2(ratio,1.); vec2 p=(vU-.5)*2.*holds*min(1.,min(most.x/holds.x,most.y/holds.y));
            gl_FragColor=vec4(texture2D(map,mid+p/vec2(ratio,1.)*halfOf*(1.+fish*dot(p,p)/(1.+levels*dot(p,p)))/wide).rgb,k);
            #include <colorspace_fragment>
          }`,
      }));
      o.show = (k) => {
        o.visible = k > 0.004;
        o.material.uniforms.k.value = k;
        o.material.depthWrite = k >= 1; // (and nothing behind it runs through it)
      };
      return o;
    },
    /** Whether there is anything on that one yet: until then it is black. */
    has: (n) => last[n] > -9,
    /** How much of the window it is before, past its own edges. */
    covers: () => look.all.value * (1 - look.melt.value),
    hang(box) {
      const k = Math.max(box.s / OPEN.s, 0.001);
      hung.position.set(box.x - holder.position.x, box.y, box.z);
      hung.rotation.set(box.rx, box.ry, box.rz);
      front.position.z = SCREEN.z * k;
      front.scale.setScalar(k);
    },
    show({ all = 0, melt = 0, ink = 0, lit = 1, says = 1, pale = false, bar = 0, stops = 0, marks = null, noted = 0, lent = -1, alone = 0, kin: with_ = 0, monitor = 0 }) {
      now.wants = alone;
      now.asks = with_;
      if (melt > 0.99) now.alone = alone;
      look.rails.value = bar * (1 - melt);
      look.stops.value = stops * (1 - melt);
      look.gone.value = progress(now.t);
      look.marks.value.fromArray(marks || [-1, -1, -1]);
      notes.forEach((o, i) => grow(o, i === lent ? 0 : clamp(noted - i) * (1 - melt), NOTE.on));
      now.noted = noted;
      look.dark.value.set(pale ? '#d3def3' : INK.iris);
      look.says.value = says;
      look.monitor.value = monitor;
      look.all.value = all;
      look.melt.value = melt;
      look.ink.value = ink;
      look.lit.value = lit;
      pane.visible = melt < 0.995;
      // Past its edges it is over everything: the floor would cut it off.
      pane.material.depthTest = all < 0.01;
    },
    /** Second `t` of it, the work where it is at `own`; the film itself is at `clock`. */
    at(t, own, clock = own) {
      parts(clock);
      Object.assign(now, { t, clock: own, last: clock, roams: false });
    },
    on(clock) {
      parts(clock);
      const d = clamp(clock - now.last, 0, 1);
      Object.assign(now, { t: now.t + d, clock: now.clock + d, last: clock, roams: false });
    },
    time: () => ({ t: now.t, clock: now.clock }),
    noted: () => now.noted || 0,
    /** Where in the picture's own frame a note hangs. */
    noteAt: (i) => notes[i].position,
    /** And in the room, for whoever takes it off (`lent`): the place, the way it hangs, its size. */
    noteHangs(i, place, turn, size) {
      front.updateWorldMatrix(true, false);
      front.matrixWorld.decompose(place, turn, size);
      turn.multiply(notes[i].quaternion);
      size.multiplyScalar(NOTE.on);
      return place.copy(notes[i].position).applyMatrix4(front.matrixWorld);
    },
    /** What is thought of has the colours of what is on film (`yours`), or it is pale. */
    recalls: (yes) => void (now.real = yes),
    /** Makes the corridors: they will walk about, before long. */
    walks: () => void halls(),
    /** They walk about, and go on doing so. */
    roam(clock) {
      Object.assign(now, { clock, last: clock, roams: true });
    },
    /** They take the nearest door; gives how many seconds before second `TAKE.there` that is. */
    door(clock) {
      entry = halls().door(clock);
      return entry.T;
    },
    /** Where on the screen the hand is right now. */
    spot(out) {
      if (!frame) return out.set(0, 0, 0);
      aim(0, frame, frame.ratio);
      pose(0, now.t, now.clock);
      camera.updateMatrixWorld();
      out.copy(tip).project(camera);
      const [x, y] = [out.x * 0.5 * pane.scale.x + pane.position.x, out.y * 0.5 * pane.scale.y + pane.position.y];
      kept();
      return out.set(clamp(x / SCREEN.w, -0.42, 0.42) * SCREEN.w, clamp(y / SCREEN.h, -0.42, 0.42) * SCREEN.h, 0);
    },
    /** Draws one of the others that never was, while nothing is asked of the machine: so there is something on it when it comes into sight. */
    early(renderer, cel) {
      const n = last.findIndex((when, i) => i > 0 && i < HANDS && when < -1);
      if (n < 0) return;
      const { clock } = now;
      last[n] = Math.max(clock, 0);
      shades(sheets[renderer.light ? 1 : 0]);
      aim(n);
      develop(true);
      pose(n, ROUNDS.from + 40 + clock + n * 3.4, clock);
      cel.render(scene, camera, targets[n], null);
      renderer.setRenderTarget(null);
    },
    /** `need`: which of the four are to be seen; `first`: the first of them at every frame. */
    record(renderer, cel, stage, ratio, shadows, clock, { need = [true], first = true } = {}) {
      frame = { ...stage, ratio };
      if (renderer.spares?.picture) return;
      // Other colours: all of them, now.
      if (coloured !== inColour()) {
        coloured = inColour();
        last.fill(-9);
        panes.forEach((o) => o.material.uniforms.rec.value.set(colour('rec')));
      }
      key.shadow.autoUpdate = !renderer.spares?.shadow;
      key.castShadow = shadows;
      turn4 += 1;
      panes.forEach((o, i) => (o.material.uniforms.voice.value = i ? clock : now.clock));
      const next = renderer.thrift ? turnOf(need) : null;
      TAKES.forEach((who, n) => {
        if (!need[n]) return;
        // With one or two of them there is time for every picture; more take turns.
        let due = (n === 0 && first) || need.filter(Boolean).length < 3 || n % 2 === turn4 % 2;
        // A machine that cannot keep up (pace.js) draws one of them a frame, also while it is carried about. All there is to see, it is drawn at every one;
        // and one that never was is drawn at once: it is black. (Not one of long ago as well: where four come into sight together that was all four in one frame.)
        if (next !== null) due = n === next || (n === 0 && look.all.value > 0) || last[n] < -1;
        if (!due && (next !== null || Math.abs(clock - last[n]) < 0.12)) return;
        last[n] = clock;
        turns[n] = turn4;
        renderer.films = true; // (this frame has that to draw: stage.js)
        shades(sheets[renderer.light && (n || look.all.value <= 0) ? 1 : 0]);
        aim(n, stage, ratio);
        develop(!who.thought || now.real);
        if (n) pose(n, ROUNDS.from + 40 + clock + n * 3.4, clock);
        else if (now.roams) roams(clock);
        else pose(0, now.t, now.clock);
        const open = n === 0 && !now.roams && halls_?.group.visible && room.visible ? halls_.through(camera.position) : null;
        if (open) {
          camera.updateMatrixWorld();
          const at = open.map((p) => p.project(camera));
          const [x, y] = [Math.min(...at.map((p) => p.x)), Math.min(...at.map((p) => p.y))].map((v) => clamp(v / 2 + 0.5));
          scene.userData.behind = { inside: room, outside: halls_.group, x, y, w: clamp(Math.max(...at.map((p) => p.x)) / 2 + 0.5) - x, h: clamp(Math.max(...at.map((p) => p.y)) / 2 + 0.5) - y };
        }
        cel.render(scene, camera, targets[n], n ? null : part());
        scene.userData.behind = null;
        if (n === 0) keeps();
      });
      renderer.setRenderTarget(null);
    },
    dispose() {
      made.delete(outer);
      sheets.forEach((o) => o !== sheet && (o.map?.depthTexture?.dispose(), o.map?.dispose(), o.mapPass?.dispose()));
      targets.forEach((o) => o.dispose());
      panes.forEach((o) => o.material.dispose());
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((mat) => mat?.dispose());
      });
    },
  };
}

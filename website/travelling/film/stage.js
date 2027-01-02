/**
 * stage.js — the film's one stage: the light, the camera, the hero, and
 * who is on. It floats: transparent all round, with only a soft shadow
 * for a floor.
 *
 * A scene is `(ctx) => ({ group, journey, update })`, see DIRECTION.md.
 * When the visitor moves on, the scene that was on is told to leave
 * (`out` 0..1) while the next begins at t = 0; the hero and the camera
 * are blended from wherever they were. So a visitor may go at any moment
 * and nothing is ever cut.
 */
import * as THREE from 'three';
import { real } from './broll.js';
import { follower, operator } from './operator.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GROUND, clamp, clay, ease, mix } from './kit.js';
import { HOME, makeHero } from './hero.js';
import { makeStand } from './stand.js';
import { makeBlind } from './blind.js';
import { makeBuilding } from './building.js';
import { SCENES, roomOf } from '../world.js';
import { RETURNS, clears, outOf } from './brings.js';
import { drawn } from './cel.js';
import { colours, inColour } from './footage.js';
import { passer } from './passers.js';
import { gloves } from './hands.js';
import { ENDS, makeGiants } from './giants.js';
import { hazed } from './haze.js';
import { headcam } from './headcam.js';
import { softens } from './soften.js';
import { makeTints } from './tints.js';
import { gives, makeNotice } from './notice.js';
import { PLACES, makeRewind } from './rewind.js';
import { leads, makePointing } from './pointing.js';

export const CAMERA_HOME = { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0, fov: 26, roll: 0, dives: 0 };
/** Seconds a scene has to clear the stage, and the hero to be taken over. */
export const LEAVE = 1.7;
const STAY = 0.35; // the part of it in which they are still simply there, left behind
const ROOM = 5.8; // from the middle of a place to the last thing in it: a room that is left stays as it is until that is out of the window
export const HANDOVER = 1.0;
/** What is drawn beforehand so that it has been drawn (`parts`): so many things at a time, in this corner of the sheet. */
const [PIECE, CORNER] = [45, [0, 0, 0.05, 0.05]];
/** Seconds from one unit's picture to another's, unless a scene says otherwise (`turn`). */
export const TURN = 1.5;
/** The part of a scene's journey after which you are at the place; and the seconds back to one that has been told. */
export const ARRIVE = 0.68;
export const BACK = 2.4;
/**
 * By a link one skips: any place to any other (the owner, 2026-12-27: "that's a lot of transitions. Though they don't need to be intricate, they only
 * need to not be jarring"). So it is one transition for all of them: a quick ride through the corridor, on or back, and the scene is at its moment of
 * arriving when one gets there. (It was the whole walk there in under a second: everybody raced.) So many seconds.
 * (The owner, 2026-12-28: "the skip animations got a bit slow, should be bezier curved more": it was 2.8 s at an even pace; now `ease.ride`.)
 * And every so many rides somebody else is in a hurry as well ("if there's an opportunity for an occasional gag"): one overtakes them on the way, and when
 * one has arrived they come by behind the scene (`HURRIES`, building.js). Not where there is something in their way there.
 */
export const SKIP = 1.9;
const HURRY = { every: 3, clear: ['moment', 'beside', 'offer', 'plan', 'together', 'packet', 'teach', 'yours', 'staff', 'family', 'kept', 'changed'] };

/**
 * On the way there are no words, so in a window higher than wide the picture
 * takes their room too: it comes down to the middle of the window (`to`) and
 * grows. (It was slanted for a while as well, a way that climbs. The owner,
 * 2026-12-23: "The diagonal ramp walk doesn't add value.")
 */
const OPENS = { eases: 2.4, by: 8, to: 0.52, grows: 1.32 };

/**
 * A pointer over the film while a page is open: the picture leans in there. (The owner, 2026-12-27: "scenes respond to hover (as well as a zoom in
 * or out …)"; and then, having had it: "the angles need to be way more stiff, it only needs a faint respond (with a bit of inertia and overshoot)".)
 * `near`: so much larger, about the pointer; `side`: whoever holds the camera steps that much of the way after it, over `most` units. The camera
 * has a weight and hangs in a spring: `stiff` (rad/s), and `rests`: under 1 it goes a little too far first (0.55: an eighth).
 */
export const LEAN = { near: 1.05, side: 0.045, most: 2.2, stiff: 9, rests: 0.55 };
/** `it` { at, goes } on its way to `to` in that spring, `dt` seconds on. In small steps: a slow machine has the same spring. */
function springs(it, to, dt, { stiff, rests } = LEAN) {
  const many = Math.ceil(dt * 120);
  for (let i = 0; i < many; i += 1) {
    it.goes += ((to - it.at) * stiff ** 2 - 2 * rests * stiff * it.goes) * (dt / many);
    it.at += it.goes * (dt / many);
  }
}

/** Run back (rewind.js): how high the frame is then, in parts of the window, and where its middle; and the seconds in which the one picture goes over into the other. */
const BACKS = { tall: 0.68, wide: 0.5, high: 0.74, y: 0.57, from: 380, to: 520 };
const COLOURS = 420; // what is on film gets its colours, or gives them back (ms)

/** What takes long and is kept once it is made (whoever goes by in the building, by kind; the gloves): in turns, before there is a stage at all. */
export const before = () => [['doctor', 'duo'], ['bed', 'drip'], ['wheelchair', 'rollator'], ['janitor', 'kids', 'visitor']].map((kinds) => () => kinds.forEach((kind) => passer(kind, clay('#ffffff')))).concat(gloves);

/** `airs`: false: the light of the room is worked out when `airs` is called: that is the machine's work, and it is waited for.
 *  `checks`: asks of every shader whether it is right, and stands still until it knows. For scripts; on the page `ready` waits, and nothing else has to. */
export function makeStage(canvas, scenes, { shadows = 2048, checks = true, airs = true } = {}) {
  // (No samples of its own: whatever comes here was drawn on a sheet that has them, cel.js.)
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setClearAlpha(0);
  renderer.debug.checkShaderErrors = checks;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  softens(renderer);
  const scene = new THREE.Scene();
  const air = () => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    pmrem.dispose();
  };
  if (airs) air();
  scene.environmentIntensity = 0.42;

  const sky = new THREE.HemisphereLight('#f2f7ff', '#a9bbdd', 0.95);
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(-4.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(shadows, shadows);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 28 });
  key.shadow.radius = (9 * shadows) / 2048;
  // (As many as there are points under it: on a phone, with half the points, 16 looked at the same ones twice. And as many as
  // the picture in the picture has there: with another number the program for it was looked up anew at every frame.)
  const light = shadows < 2048;
  key.shadow.blurSamples = light ? 10 : 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  // (It ends where the giant letters stand. Further back its end was a line through them.)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 20 - ENDS).translate(0, -(20 + ENDS) / 2, 0), hazed(new THREE.ShadowMaterial({ color: '#2a3a72', opacity: 0.17 })));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(sky, key, floor);

  const camera = new THREE.PerspectiveCamera(CAMERA_HOME.fov, 1.6, 0.1, 80);
  const hero = makeHero();
  hero.name = 'recording';
  scene.add(leads(gives(hero, 'hangs'), 'recording'));
  const stand = makeStand();
  const blind = makeBlind();
  stand.name = blind.name = 'its own'; // (for scripts/travelling-flow.mjs: what hangs on the recording is not in its way)
  leads(blind.touch, 'blind');
  blind.ticks.forEach((o) => leads(gives(o, 'puffs'), 'ticks', { whole: true }));
  scene.add(stand, blind);
  const building = makeBuilding();
  scene.add(building.group);
  const giants = makeGiants(renderer);
  scene.add(giants.group);
  camera.layers.enable(1);
  renderer.localClippingEnabled = true;
  renderer.light = light; // (a phone: headcam.js)
  const cel = drawn(renderer);
  const tints = makeTints();
  colours(true);
  let second = 0; // the one it was drawn at last

  const built = {};
  const on = (name) => {
    if (!built[name]) {
      built[name] = (scenes[name] || (() => ({ group: new THREE.Group(), journey: 1, still: 1, update() {} })))({ THREE, scene, camera });
      built[name].group.visible = false;
    }
    return built[name];
  };
  /** Who is not to be seen is not there at all: where everything in the room is, is worked out anew at every frame, also of what is hidden. */
  const there = (s, yes) => {
    s.group.visible = yes;
    if (yes) s.onCard = true;
    if (yes && !s.group.parent) scene.add(s.group);
    else if (!yes && s.group.parent) s.group.removeFromParent();
  };
  const lately = []; // the last scenes that were on
  /** Of the scenes that are far behind, nothing stays on the graphics card. They are still made: whoever comes back finds them as they were. */
  const clearsUp = (next) => {
    const near = new Set([next, now?.name, ...leaving.map((s) => s.name), ...lately]);
    const [used, gone] = [new Set(), []];
    const shapes = (root, to) => root.traverse((o) => o.geometry && to(o));
    shapes(scene, (o) => used.add(o.geometry));
    for (const name in built) {
      const s = built[name];
      if (near.has(name)) shapes(s.group, (o) => used.add(o.geometry));
      else if (s.onCard) gone.push(s);
      if (s.lens) shapes(s.lens.scene, (o) => used.add(o.geometry));
    }
    gone.forEach((s) => {
      s.onCard = false;
      shapes(s.group, (o) => {
        if (!used.has(o.geometry)) o.geometry.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
    });
  };
  const spare = { hero: {}, cam: {}, point: new THREE.Vector3() };
  let now = null; // { name, unit, prev, start, since, from }: who is on, and since when
  let leaving = []; // the same, each with `left`: when it was told to go
  const shown = { hero: { ...HOME }, cam: { ...CAMERA_HOME } };
  const by = operator();
  const after = follower();
  let off = { x: 0, tx: 0, y: 0, ty: 0, z: 0 }; // where they are, seen from right before him
  let opens = 0; // 0 where one is, 1 on the way
  let point = null; // where the pointer is on the canvas
  const notice = makeNotice(camera);
  const pointing = makePointing(camera);
  let led = null; // the name of what leads somewhere and is pointed at (../Leads.jsx)
  /**
   * Right before the lens (lawyer.js): the point of the room that is at (`x`, `y`) of the picture, in parts of it, and that near that one unit there is `high` of its height; or at `far` from the camera.
   * `at`: gives those for a picture that is so wide and high. Gives { x, y, z, far, foot: how high the bottom edge of the picture is there (or what is at `foot` of it), eye: where the camera is }.
   */
  const close = (at) => {
    const { x, y, high, far, foot: ends = 1 } = at(frame.w, frame.h);
    const d = far ?? ((seenLast?.tall ?? frame.h) / (high * frame.h)) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const on = (fy) => {
      const p = new THREE.Vector3(2 * x - 1, 1 - 2 * fy, 0.5).unproject(camera).sub(camera.position);
      return p.multiplyScalar(d / p.dot(camera.getWorldDirection(new THREE.Vector3()))).add(camera.position);
    };
    const [p, foot] = [on(y), on(ends)];
    return { x: p.x, y: p.y, z: p.z, far: d, foot: foot.y, eye: camera.position.clone() };
  };
  let seenLast = null; // the picture as it was drawn last: { w, h, tall }
  let keptAt = null; // where the camera held what goes over into other colours (`calms`)
  let since = HURRY.every - 2; // how many times by a link since somebody was in a hurry
  let hurried = 0; // and how often they were
  const more = [hero, blind.touch, ...blind.ticks]; // what stands in every scene and is in none of them
  const lean = { to: null, k: 0, x: 0, y: 0, in: [0, 1, 2].map(() => ({ at: 0, goes: 0 })) }; // where the pointer is, and how far the picture has leaned

  const rewind = makeRewind();
  let runs = null; // it is being run back: { from, since, frame: where the picture was, to: where that of the beginning is }
  const wider = { left: -15, right: 15 }; // (the light, for three rooms at once)
  /** The story is run back: nothing of the scenes is there, only rewind.js. */
  const drawsBack = (t) => {
    const { from, since, was, to } = runs;
    const { cam, out, end } = rewind.draw(from, t - since);
    const at = (f) => mix(was[f], to[f], end);
    const seen = { ...frame, x: mix(at('x'), frame.w / 2, out), y: mix(at('y'), frame.h * BACKS.y, out), tall: mix(at('tall'), Math.min(frame.h * BACKS.tall, frame.w * (frame.h > frame.w ? BACKS.high : BACKS.wide)), out) };
    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    camera.fov = cam.fov;
    const wide = seen.tall * 1.55;
    camera.aspect = 1.55;
    camera.setViewOffset(wide, seen.tall, wide / 2 - seen.x, seen.tall / 2 - seen.y, frame.w, frame.h);
    if (!key.shadow.autoUpdate) key.shadow.needsUpdate = true;
    seenLast = seen;
    cel.render(scene, camera);
  };
  /** What of the film is in the way of that: away with it, or back. */
  const sets = (yes) => {
    if (yes) [now, ...leaving].forEach((s) => s && there(on(s.name), false));
    [hero, stand, blind, building.group, giants.group].forEach((o) => (o.visible = !yes));
    floor.visible = key.castShadow;
    if (yes) scene.add(rewind.group);
    else rewind.group.removeFromParent();
    Object.assign(key.shadow.camera, yes ? wider : { left: -8, right: 8 });
    key.shadow.camera.updateProjectionMatrix();
  };

  let drew = null;
  let shaded = 9; // how many frames ago the shadows were drawn (`thrift`)
  let filmed = true; // and whether there was a picture in the picture to be drawn in the last one
  let rides = null; // on the way by a link, and the room one leaves still in the window: { name, unit, secs, from }
  let caught = null; // what `shown` was when the visitor moved on
  let dove = null; // on the way into someone's eyes: where the picture is, for whoever holds the camera next
  let frame = { x: 0, y: 0, h: 1 };

  /** How long a passage between two units takes, there. */
  const turnOf = (name, from, to) => {
    const { turn = TURN } = on(name);
    return typeof turn === 'function' ? turn(from, to) : turn;
  };
  const inSight = (x) => Math.abs(x - off.tx) <= (frame.w * 5.6) / frame.tall / 2 + ROOM;
  const told = { now: -1 };
  let asked = null; // of the machine: see `done`
  let bare = null; // what of the window is to be seen
  /** Somebody else is on from now: scene `name`, at second `t`. The one that was stays behind. */
  const changes = (name, unit, t, at, secs, from = t) => {
    // Whoever holds the camera goes on from where the picture is: halfway to somewhere it jumped to the next, halfway into someone's eyes it jumped back.
    if (now) {
      by.leaves(dove ?? undefined);
      leaving = [...leaving.filter((s) => s.name !== name), { ...now, left: t, short: building.away(now.name) ?? 0, had: inSight(shown.hero.x) }];
      caught = { hero: { ...shown.hero }, cam: { ...shown.cam } };
      // Put away for good (kept.js, in its drawer): it stays there, and what is brought to the next place comes with who brings it.
      if (at === 'start' && built[now.name].put?.()) Object.assign(caught.hero, HOME, { x: -9.5, z: -2.5 });
    }
    const s = on(name);
    if (lately.push(name) > 3) lately.shift();
    const end = at === 'end';
    if (!end) s.sets?.(unit);
    if (at === 'start') s.ready?.(t); // how long its journey is may depend on where we are
    now = { name, unit, came: now?.name ?? null, prev: null, from, handed: t, skips: secs, start: end || secs || at === 'here' ? from - s.journey : t, since: end ? t - 60 : secs ? from : at === 'here' ? t - s.journey * 0.4 : t + s.journey * 0.6 };
  };
  const arrives = (t) => {
    const { name, unit, secs, from } = rides;
    rides = null;
    changes(name, unit, t, 'skip', secs, from);
  };
  const api = {
    renderer,
    world: () => scene, // (for scripts/travelling-memory.mjs)
    /**
     * The canvas is `w` by `h`; the frame the scenes are made for (5.6
     * high in it, see DIRECTION.md) has its middle at `x`, `y` and is
     * `tall` high. What goes out of the frame just goes on.
     */
    size(w, h, ratio = 1, { x = w / 2, y = h / 2, tall = h } = {}) {
      frame = { w, h, x, y, tall };
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    },
    /** Only so much of the window is to be seen ({ x, y, w, h }, in its px), for a page lies over the rest: no more is drawn. null: all of it. */
    bares(part) {
      bare = part;
    },
    /** Whether the shots of real life are to be seen (broll.js), `dt` seconds on. */
    clips(yes, dt) {
      real.k = clamp(real.k + (yes ? 3 : -3) * dt);
    },
    /** Only another place in the window for the same picture. */
    look(at) {
      Object.assign(frame, at);
    },
    /** The pointer is there over the picture: [x, y] in units of the room from its middle, y down; null: nowhere. */
    leans(to) {
      lean.to = to ?? null;
    },
    /** It is at this point of the canvas, in pixels: whoever is there notices (notice.js). Null: nowhere. */
    points(at) {
      point = at ?? null;
    },
    /** Which of the things called `names` is there, `slack` pixels round it included: { name, box }, or null (pointing.js). Not on the way, and not while one looks through a camera. */
    leadAt: (names, point, slack, t) => (seenLast && !renderer.covered && api.arrived(t) ? pointing.at(names, point, seenLast, slack) : null),
    /** Where that thing is now, in pixels of the canvas: [left, top, right, foot]; or null. */
    leadBox: (name, t) => (seenLast && !renderer.covered && api.arrived(t) ? pointing.box(name, seenLast) : null),
    leadCrowd: (t) => (seenLast && !renderer.covered && api.arrived(t) ? pointing.crowd(seenLast) : []),
    /**
     * What is on film goes quiet: beside a text one reads it has the colours of all the rest (footage.js, `colours`), and its own when it is pointed at. (The owner, 2026-12-29: it was washed first, half
     * of its own colour, and that "looks like a colour blind mode rather than a muted palette".) From the one to the other the pictures go over into each other; before there is one, it is simply so. `atOnce`: too, where the picture moves (it would be there twice).
     */
    calms(to = 0, atOnce = false) {
      const yes = to < 0.5;
      if (yes === inColour()) return;
      if (seenLast && now && !atOnce) {
        api.draw(second);
        cel.keeps(COLOURS);
        keptAt = { ...seenLast };
      }
      colours(yes);
    },
    /** The people in the colours of the look, as that stands on `el` (tints.js). */
    looks(el) {
      if (!tints.reads(el)) return;
      Object.values(built).forEach((s) => tints.paints(s.group));
      tints.paints(scene);
    },
    /** It is pointed at, or has the focus: it answers (notice.js). Null: none. */
    leads(name) {
      led = name ?? null;
    },
    shadows(yes) {
      if (key.castShadow === yes) return;
      key.castShadow = yes;
      cel.lines = yes;
      floor.visible = yes;
      GROUND.visible = !yes;
    },
    /** The shadows every other frame, and a recording that is only on a screen as well (headcam.js): nobody sees it. */
    thrift(yes) {
      renderer.thrift = yes;
      if (yes === !key.shadow.autoUpdate) return;
      key.shadow.autoUpdate = !yes;
      key.shadow.needsUpdate = true;
    },
    /** Leaves something out, to see what it costs (perf.js); null: nothing any more. */
    spares(what) {
      renderer.spares = what;
      if (what?.walls) building.group.traverse((o) => o.isLight || o.layers.disableAll()); // only its light stays (scripts/travelling-opening.mjs)
      key.shadow.autoUpdate = !renderer.thrift && !what?.shadow;
      if (!what?.shadow) key.shadow.needsUpdate = true;
    },
    /** Builds a scene before it is needed. `left`: it is not on, so what scenes share (the person, the recording) stays where it is. */
    prepare: (name) => api.steps(name).forEach((step) => step()),
    /** The same in turns, with a breath in between: made (if need be in parts), put in its place, its shaders, those of the picture in it, one of the others' pictures. (Not that one under the opening, `opens`: nobody
     * sees them for a long time yet, and it was heavier than all the rest.) */
    steps(name, opens = false) {
      clearsUp(name);
      const films = () => built[name].lens?.early?.(renderer, cel);
      const last = opens ? [] : [films];
      if (built[name]) return last;
      // (They may be there already before it comes to a turn: then it is as they are.)
      const unless = (step) => () => {
        if (now?.name !== name && !leaving.some((o) => o.name === name)) step(on(name));
      };
      const compiles = (inside, eye) => {
        renderer.compile(inside, eye);
        renderer.getContext().flush();
      };
      return [
        () => void on(name),
        ...Array.from({ length: scenes[name]?.turns ?? 0 }, () => unless((s) => s.makes())), // (a scene that is a lot to make does so in parts)
        unless((s) => s.update({ tells: {}, away: 0, trails: () => 0, t: s.journey + 1, entered: 60, unit: 0, prev: null, since: 60, prevSince: 60, out: 0, left: true, clock: 0, hero: { ...HOME }, cam: { ...CAMERA_HOME } })),
        unless((s) => {
          there(s, true);
          compiles(scene, camera);
          there(s, false);
        }),
        unless((s) => {
          if (!s.lens) return;
          // (A recording may be of this very room, `recorded`: then they have to be in it.)
          there(s, true);
          renderer.setRenderTarget(s.lens.target);
          compiles(s.lens.scene, s.lens.camera);
          renderer.setRenderTarget(null);
          there(s, false);
        }),
        ...last,
      ];
    },
    /** The light of the room, if that was put off (`airs`). */
    airs: air,
    /** Before anything is drawn: has the machine make the shaders of the empty room, all at once and beside everything else. `ready` says when it has. */
    begins() {
      renderer.compile(scene, camera);
      renderer.getContext().flush();
    },
    /** And meanwhile who comes into it is made: that is our own work, and the machine has its own. One after another: a swipe in between is heard. */
    makes: (name) => [() => void headcam(scene), ...(name === SCENES.story[0] ? [() => headcam(scene).walks()] : []), () => void on(name)],
    /** The same for who comes into it, and for the picture in the picture. */
    films() {
      const s = on(now.name);
      renderer.compile(scene, camera);
      if (!s.lens) return;
      renderer.setRenderTarget(s.lens.target);
      renderer.compile(s.lens.scene, s.lens.camera);
      renderer.setRenderTarget(null);
    },
    /** (Not every browser can say so of a shader: then it is once the machine has come past them all, `done`.) */
    ready: () => api.done() && renderer.info.programs.every((p) => p.isReady()),
    /**
     * Everything of the scene that is on, once, also who is not there yet: so nothing has to be made the moment they appear. In pieces
     * (`parts`), so many things each, to be done one after another with a breath in between; and only in a corner of the sheet, for it is
     * about having been drawn. (In one go, as large as the window, the page stood still for as long as all of that took.)
     */
    warms: () => api.parts().forEach((part) => part()),
    parts() {
      const { group, lens } = on(now.name);
      const pieces = (roots, inside, eye, target) => {
        const things = [];
        // (The same shape in the same stuff has been drawn once it has been drawn.)
        const known = new Set();
        roots.forEach((root) => root.traverse((o) => {
          if (!o.isMesh || (known.has(o.geometry) && known.has(o.material))) return;
          known.add(o.geometry).add(o.material);
          things.push(o);
        }));
        return Array.from({ length: Math.ceil(things.length / PIECE) }, (_, i) => () => {
          const now_ = new Set(things.slice(i * PIECE, (i + 1) * PIECE));
          const was = new Map();
          const all = (root, lit) => {
            // A light that is out stays out: what things are made of depends on how many there are.
            if (root.isLight) {
              was.set(root, [root.visible]);
              root.visible = lit && root.visible;
            }
            root.children.forEach((o) => all(o, lit && root.visible));
            if (root.isLight) return;
            was.set(root, [root.visible, root.frustumCulled, root.layers.mask]);
            Object.assign(root, { visible: true, frustumCulled: false });
            if (root.isMesh && !now_.has(root)) root.layers.mask = 0; // (not there itself; what hangs on it may be)
          };
          roots.forEach((o) => all(o, true));
          cel.render(inside, eye, target, CORNER);
          was.forEach(([visible, culled, mask], o) => {
            o.visible = visible;
            if (culled === undefined) return;
            o.frustumCulled = culled;
            o.layers.mask = mask;
          });
        });
      };
      return [...(lens ? pieces([lens.scene], lens.scene, lens.camera, lens.target) : []), ...pieces([group, building.group, hero, stand, blind], scene, camera, null)];
    },
    /** Asks the machine to say when it has done all of this; true once it has. */
    done() {
      const gl = renderer.getContext();
      if (!asked) {
        asked = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        return !asked;
      }
      if (gl.getSyncParameter(asked, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
      gl.deleteSync(asked);
      asked = null;
      return true;
    },
    /**
     * Goes to scene `name` at second `t`. `at` 'end': comes back to it, already
     * arrived. 'here': the visit opens on it, at the moment of arriving. 'skip': there by a link, from anywhere (`SKIP`). 'anew': as if there had been nothing before it (../Rewind.jsx).
     */
    go(name, unit, t, at = 'start') {
      if (runs && at !== 'anew') api.stays();
      if (at === 'anew') {
        if (runs) {
          // What is left there is a ring on a floor: the same as the film begins with.
          drawsBack(t);
          cel.keeps(BACKS.to);
          sets(false);
          runs = null;
        }
        [now, ...leaving].forEach((s) => s && there(on(s.name), false));
        [now, rides, leaving, caught, dove, drew] = [null, null, [], null, null, null];
        by.cuts();
        at = 'start';
      }
      if (rides?.name === name) {
        if (rides.unit !== unit) building.lift(unit, t, TURN);
        rides.unit = unit;
        return;
      }
      if (rides) arrives(t);
      if (now?.name === name) {
        now.next = null;
        if (now.unit === unit) return;
        building.lift(unit, t, t <= now.since ? TURN : turnOf(name, now.unit, unit) * 0.95);
        // Not there yet: simply arrive at the other one. In the middle of a
        // passage: finish it first (`draw` goes on to the next).
        if (t <= now.since) now = { ...now, unit };
        else if (t - now.since < turnOf(name, now.prev, now.unit)) now.next = unit;
        else now = { ...now, prev: now.unit, prevSince: now.since, unit, since: t };
        return;
      }
      const end = at === 'end';
      const skips = at === 'skip' && !!now;
      const race = skips && since >= HURRY.every - 1 && HURRY.clear.includes(name) ? hurried + 1 : 0; // (which of them: they take turns)
      const secs = skips ? SKIP : 0;
      if (skips) since += 1;
      const was = now?.name;
      // By a link: the room one leaves stays as it is, with who is in it, for as long as it is in the window; only then somebody else is on (`arrives`).
      // (He is the same doctor everywhere, and it the same recording: they were gone from here in the first tenth of a second.)
      const stays = skips && !renderer.covered && roomOf(was) !== roomOf(name);
      if (stays) rides = { name, unit, secs, from: t };
      else changes(name, unit, t, at, secs);
      if (was) {
        building.lift(unit, t, TURN);
        // How far they are apart is said by the one that comes after; so it is as far back as it was there.
        const s = on(name);
        const { near } = at !== 'start' && building.before(name) ? on(roomOf(was)) : s;
        const passed = building.go(name, t, skips ? secs * 0.92 : end ? BACK * 0.9 : (s.arrive ?? s.journey * ARRIVE), end || skips ? 0 : s.waits, skips ? undefined : near, at === 'start', race, skips);
        if (passed) [hurried, since] = [race, 0]; // (back the way one just came nobody is in a hurry: then it is the next ride)
      } else {
        building.put(name, unit);
        after.cuts();
      }
    },
    /**
     * Runs the story back to its beginning, from place `from` of it (0: the first) at second `t`; `to`: where the picture is there ({ x, y, tall }). Gives how long that takes. Then it is for `go`, 'anew', to begin.
     */
    rewinds(from, t, to) {
      if (!runs && seenLast && now) {
        api.draw(t);
        cel.keeps(BACKS.from);
      }
      const { x, y, tall } = frame;
      runs = { from: clamp(from, 1, PLACES - 1), since: t, was: { x, y, tall }, to };
      renderer.covered = false;
      canvas.removeAttribute('data-whole');
      sets(true);
      return rewind.lasts(runs.from);
    },
    /** Not, after all: the film is there again, where it was. */
    stays() {
      if (!runs) return;
      runs = null;
      sets(false);
    },
    /** What that needs, in turns (as `steps`): made, and its shaders. */
    readies() {
      if (rewind.made()) return [];
      return [...rewind.steps(), () => {
        if (runs) return;
        const parts = rewind.group.children.map((o) => [o, o.visible]);
        parts.forEach(([o]) => (o.visible = true));
        scene.add(rewind.group);
        renderer.compile(scene, camera);
        renderer.getContext().flush();
        rewind.group.removeFromParent();
        parts.forEach(([o, was]) => (o.visible = was));
      }];
    },
    /** Where the scene that is on has got to, to go on from there another time (`resumes`); null while anybody is on the way. */
    leaves(t) {
      if (!api.arrived(t)) return null;
      const { name, unit, prev, from, start, since } = now;
      return { name, unit, prev, from: from - t, start: start - t, since: since - t };
    },
    /** The scene that is on goes on from there: the same second gives the same picture. */
    resumes({ name, unit, prev, from, start, since }, t) {
      if (now.name === name && now.unit === unit) Object.assign(now, { prev, from: from + t, start: start + t, since: since + t });
    },
    /** How long going there from what is on now takes, in seconds: the scene's journey, or the passage between two units. */
    lasts(name, t, at, unit) {
      if (now?.name !== name) {
        if (at !== 'end') on(name).sets?.(unit);
        if (at !== 'end') on(name).ready?.(t);
        return at === 'skip' ? SKIP : at === 'end' ? BACK : on(name).journey;
      }
      return turnOf(name, now.unit, unit) + (t > now.since ? Math.max(0, turnOf(name, now.prev, now.unit) - (t - now.since)) : 0);
    },
    /** How far off the room of scene `name` is now, and where a point of the picture is: in pixels of the canvas. */
    away(name) {
      const x = building.away(name);
      return x == null ? null : ((x - off.tx) * frame.tall) / 5.6;
    },
    /** Which part of an answer it is showing at this moment (`tells.now` in a scene's update), or -1. */
    says: (name) => (now?.name === name ? told.now : -1),
    /** Where the things are that an answer names, if they do not stay where they are (`tells.at`: x, y, z, and if need be half the width a name has, and its free side), or null. */
    names: (name) => (now?.name === name ? (told.at ?? null) : null),
    /** How far somebody is with what they read out (`tells.print`; disclaimer.js), or null. */
    prints: (name) => (now?.name === name ? (told.print ?? null) : null),
    /** And where what opens is at this moment (`tells.opens`): the middle of its foot, how wide and high, and how far it is open. */
    opens: (name) => (now?.name === name ? (told.opens ?? null) : null),
    /** The visitor points at thing `n` in scene `name` (-1: at none any more). */
    picks: (name, n) => now?.name === name && now.start != null && built[name]?.picks?.(n),
    /** They want to walk on. True: the scene has something to say about that first, and they stay for one more step. */
    holds: (name) => !!(now?.name === name && built[name]?.holds?.()),
    where(...point) {
      const p = spare.point.set(...point).project(camera);
      return { x: ((p.x + 1) / 2) * frame.w, y: ((1 - p.y) / 2) * frame.h };
    },
    /** Whether they are where they were going (and not on the way there, or between two units). */
    arrived(t) {
      if (!now || rides || runs || now.next != null) return false;
      const { name, prev, unit, since, start, from } = now;
      return t >= (prev != null ? since + turnOf(name, prev, unit) : Math.max(start + on(name).journey, start < from ? from + (now.skips || BACK) : 0));
    },
    /** The one picture of a scene that tells it best, for who wants no motion. Gives the second it is of: from there it can go on. */
    still(name, unit) {
      api.stays();
      leaving.forEach((s) => there(on(s.name), false));
      if (now && now.name !== name) there(on(now.name), false);
      const s = on(name);
      rides = null;
      const t = (typeof s.still === 'function' ? s.still(unit) : s.still) ?? s.journey + 2; // (in a unit there is another moment that tells it)
      leaving = [];
      caught = null;
      now = { name, unit, prev: null, from: 0, start: 0, since: s.journey * 0.6 };
      building.put(name, unit);
      // Twice: whoever is taken over from another scene needs a moment to be there.
      api.draw(Math.max(t - 1.5, 0));
      by.cuts();
      after.cuts();
      api.draw(t);
      return t;
    },
    draw(t) {
      if (!now) return;
      second = t;
      if (runs) return void drawsBack(t);
      notice.off();
      const s = on(now.name);
      if (tints.is()) tints.paints(scene);
      if (now.next != null && t - now.since >= turnOf(now.name, now.prev, now.unit)) now = { ...now, prev: now.unit, prevSince: now.since, unit: now.next, since: t, next: null };
      const state = { hero: Object.assign(spare.hero, HOME), cam: Object.assign(spare.cam, CAMERA_HOME) };
      building.draw(t);
      if (rides) {
        const [was, will] = [building.away(now.name), building.away(rides.name)];
        // Out of the window, or past the middle, where it goes fastest: this one is on.
        if (was == null || will == null || !(inSight(was) || inSight(shown.hero.x)) || Math.abs(was) > Math.abs(will)) {
          arrives(t);
          return api.draw(t);
        }
      }
      there(s, true);
      // Back to it: who stands there comes along with the room, as they had left with it.
      const far = building.away(now.name) ?? 0;
      const back = !rides && (s.rides || now.skips) && t - now.start > t - now.from + 0.5;
      s.group.position.x = back || rides ? far : 0;
      told.now = -1;
      told.at = null;
      told.opens = null;
      told.print = null;
      // (What a scene gets, it gets as well while it is being left: whatever is missing there stops the film.)
      const trails = (secs) => building.where(t - secs) - building.where(t);
      s.update({ tells: told, close, high: frame.h > frame.w, t: t - now.start, entered: t - (back ? now.start : now.from), backs: back ? t - now.from : 99, came: now.came, unit: now.unit, prev: now.prev, since: Math.max(t - now.since, 0), prevSince: Math.max(t - (now.prevSince ?? now.since), 0), out: 0, clock: t, away: back || rides ? 0 : far, trails, ...state });
      if (rides) state.hero.x += far;
      const k = caught ? ease.io(clamp((t - now.handed) / (now.skips ? now.skips * 0.45 : HANDOVER))) : 1;
      for (const part of ['hero', 'cam']) for (const f in state[part]) shown[part][f] = k < 1 && !(now.skips && part === 'hero') ? mix(caught[part][f], state[part][f], k) : state[part][f];
      // Going back nobody brings it: it goes round the back of who is left, and of who comes by, by itself.
      if (back && SCENES.questions.includes(now.name)) clears(shown.hero, t - now.from, { z: -1.95, ...outOf(now.came), when: RETURNS });
      // Who brings nothing along (`alone`): the hero stays in the room it was in, for as long as that is in the window.
      const last = leaving[leaving.length - 1];
      if (!rides && s.alone && last && caught && (s.alone !== 'back' || t - now.start > t - now.from + 0.5)) {
        const x = building.away(last.name);
        // (Or, if they never got there, on the way to it: it is about where it stands, and not about that room.)
        const at = x == null ? null : caught.hero.x + x - last.short;
        // (What was put away there, out of sight, isn't kept: in a wide window it stood at the edge of the next place for seconds, and then leapt onto its stand.)
        last.holds = at != null && last.had && (inSight(x) || inSight(at));
        Object.assign(shown.hero, last.holds ? { ...caught.hero, x: at } : state.hero);
      }
      leaving = leaving.filter((old) => {
        // Left behind; or, where the next scene goes on with them, they come along.
        const along = s.along === old.name;
        const wait = along ? 0 : LEAVE * STAY;
        const x = building.away(old.name);
        // A room stays behind as it is. (Only where the next is in the same room, or is never far off, they clear it.)
        // (Once it is being cleared, it is: whoever goes on at once had it all back, at full size.)
        if (x != null && Math.abs(x - (building.away(now.name) ?? 99)) < 1) old.clears = true;
        const same = !!old.clears;
        const room = !along && !same && x != null && t - old.left < LEAVE * 2.5;
        const out = room ? +!(inSight(x) || old.holds) : clamp((t - old.left - wait) / (LEAVE - LEAVE * STAY));
        const was = on(old.name);
        there(was, out < 1);
        was.group.position.x = along ? 0 : (building.away(old.name) ?? 0);
        if (out < 1) was.update({ tells: {}, away: 0, trails, high: frame.h > frame.w, short: old.short, t: t - old.start, entered: t - old.from, unit: old.unit, to: now.name, prev: old.prev, since: Math.max(t - old.since, 0), prevSince: Math.max(t - (old.prevSince ?? old.since), 0), out: ease.io(out), left: true, clock: t, hero: { ...HOME }, cam: { ...CAMERA_HOME } });
        return out < 1;
      });
      // On the way, in a window higher than wide.
      const up = frame.h > frame.w ? ease.io(clamp(Math.abs(building.away(now.name) ?? 0) / OPENS.by)) : 0;
      opens = mix(up, opens, drew == null ? 0 : Math.exp(-OPENS.eases * Math.max(0, t - drew)));
      const dt = drew == null || t < drew ? 0 : Math.min(t - drew, 0.1);
      {
        const [k, ...xy] = lean.in;
        const [still, to] = [!k.at && !k.goes, lean.to?.map((v) => clamp(v, -LEAN.most, LEAN.most))];
        if (to || !still) springs(k, to ? 1 : 0, dt);
        if (!to && Math.abs(k.at) < 0.002 && Math.abs(k.goes) < 0.02) Object.assign(k, { at: 0, goes: 0 });
        if (to) xy.forEach((o, n) => (still ? Object.assign(o, { at: to[n], goes: 0 }) : springs(o, to[n], dt)));
        [lean.k, lean.x, lean.y] = lean.in.map((o) => o.at);
      }
      if (t - drew > 0.2) shaded = 9; // (taken up at another moment: with the shadows of that one)
      drew = t;
      const base = frame;
      const seen = { ...base, y: mix(base.y, frame.h * OPENS.to, opens), tall: base.tall * mix(1, OPENS.grows, opens) };
      if (lean.k) {
        // Larger about the pointer: what is under it stays there.
        const more = (LEAN.near - 1) * lean.k;
        seen.x -= ((lean.x * seen.tall) / 5.6) * more;
        seen.y -= ((lean.y * seen.tall) / 5.6) * more;
        seen.tall *= 1 + more;
      }
      // A camera in the picture (headcam.js) records first; while that is all
      // there is to see, the rest need not be there.
      const lenses = [now, ...leaving].map((o) => on(o.name).lens).filter((l) => l?.on);
      const inner = lenses[0];
      renderer.films = false;
      inner?.record(renderer, cel, seen, renderer.getPixelRatio(), key.castShadow, t);
      const whole = inner?.whole && now.name === inner.of;
      // While the recording is all there is, whoever holds this one looks straight at it: it has its own.
      if (renderer.covered !== !!whole) canvas.toggleAttribute('data-whole', !!whole); // (for the light under the words: travelling.css)
      renderer.covered = !!whole; // (nothing of this room is to be seen: the motion logger does not look at it either)
      if (whole) {
        by.cuts();
        after.cuts();
      }
      // All the way in someone's eyes, or out of them: whoever holds it takes over from exactly there.
      if (spare.cam.dives === 1) by.cuts();
      // They hold a picture, and walk along with who is in it: at their own discretion.
      off = after.goes(building, t, (frame.w * 5.6) / seen.tall);
      const c = whole ? shown.cam : { ...by.sees(state.cam, t, shown.cam) };
      if (!whole) {
        // Into someone's eyes is one movement, to the very end: no holding, no hopping, no discretion.
        const free = 1 - (spare.cam.dives ?? 0);
        for (const f in c) if (typeof shown.cam[f] === 'number') c[f] = mix(shown.cam[f], c[f] + (off[f] ?? 0), free);
      }
      dove = null;
      if (!whole && spare.cam.dives > 0) {
        dove = { ...c };
        for (const f in off) if (typeof dove[f] === 'number') dove[f] -= off[f] ?? 0;
      }
      if (lean.k && !whole) {
        // And a step after it: the room turns a little, and what is behind somebody comes out.
        c.x += lean.x * LEAN.side * lean.k;
        c.y -= lean.y * LEAN.side * 0.5 * lean.k;
      }
      lenses.forEach((l) => l.hang(shown.hero, c)); // also one that is dissolving stays in its frame
      hero.draw(shown.hero, t);
      stand.under(shown.hero, shown.hero.stand);
      blind.on(shown.hero);
      building.group.visible = !whole && !renderer.spares?.building;
      floor.visible = !whole && key.castShadow;
      if (whole) hero.visible = stand.visible = blind.visible = false;
      camera.position.set(c.x, c.y, c.z);
      camera.lookAt(c.tx, c.ty, c.tz);
      if (c.roll) camera.rotateZ(c.roll);
      camera.fov = c.fov;
      const { w, h, x, y, tall } = seen;
      const wide = tall * 1.55;
      camera.aspect = wide / tall;
      camera.setViewOffset(wide, tall, wide / 2 - x, tall / 2 - y, w, h); // also updates the projection
      seenLast = seen;
      pointing.looks(s.group, more);
      const answers = !whole && (!s.picks || s.both) && api.arrived(t);
      let it = led && answers ? pointing.thing(led, seen) : null;
      while (it && !it.userData.gives) it = it.parent;
      notice.on(s.group, answers ? point : null, t, seen, more, it);
      // Every other frame; and not in the one that has the picture in the picture to draw as well, or one would take twice as long as the next.
      if (!key.shadow.autoUpdate) {
        const { films } = renderer;
        shaded += 1;
        key.shadow.needsUpdate = !whole && !renderer.spares?.shadow && (shaded > 3 || (shaded > 1 && (!films || filmed)));
        if (key.shadow.needsUpdate) shaded = 0;
        filmed = films;
      }
      if (keptAt) {
        // What goes over into this one leans in just as far.
        const k = keptAt.tall / tall;
        cel.goes(k, (keptAt.x - x * k) / w, 1 - k - (keptAt.y - y * k) / h);
      }
      const much = 1 - (inner?.covers?.() ?? 0);
      giants.draw(building.places(), rides?.name ?? now.name, t, whole || bare ? 0 : real.k); // (beside a page one reads, nothing drifts)
      if (!bare) return void cel.render(scene, camera, null, null, much);
      // (The camera looks only there meanwhile: whoever is outside it is not drawn at all.)
      const dpr = renderer.getPixelRatio();
      const [left, top] = [Math.floor(Math.max(0, bare.x) * dpr), Math.floor(Math.max(0, bare.y) * dpr)];
      const [right, foot] = [Math.min(renderer.domElement.width, Math.ceil((bare.x + bare.w) * dpr)), Math.min(renderer.domElement.height, Math.ceil((bare.y + bare.h) * dpr))];
      camera.setViewOffset(wide, tall, wide / 2 - x + left / dpr, tall / 2 - y + top / dpr, (right - left) / dpr, (foot - top) / dpr);
      cel.render(scene, camera, null, null, much, [left, top, right - left, foot - top]);
      camera.setViewOffset(wide, tall, wide / 2 - x, tall / 2 - y, w, h); // (`where` and who is pointed at go by the whole window)
    },
    dispose() {
      Object.values(built).forEach((s) => s.lens?.dispose());
      [scene, ...Object.values(built).map((s) => s.group)].forEach((root) => root.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => m?.dispose());
      }));
      scene.environment?.dispose();
      giants.dispose();
      rewind.dispose();
      cel.dispose();
      renderer.dispose();
    },
  };
  return api;
}

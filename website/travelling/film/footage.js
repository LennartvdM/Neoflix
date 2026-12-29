/**
 * footage.js — the colours of whatever is on film.
 *
 * The owner, 2026-12-28: "giving everything that's 'footage' rich warm realistic colours to set it apart from the purgatory
 * mood in the rest of the website. That way the footage becomes the star of the show, the reality that we can transmit and
 * share and care for." So there are two worlds: outside a recording nothing is warm, and inside it everything has the colour
 * it has. See FOOTAGE.md.
 *
 * The palette itself is palette.js. Here is who and what gets which of it, and how.
 *
 *   real('wall')                    its colour, as it is on film
 *   const paints = develops(root, TABLE)   everything in `root` that has one of the pale colours in the table gets the real one
 *   paints(true)                    as on film; `false`: as it is in a head, and everywhere else
 *   paints.whoever(p, tone)         somebody whose pale colour changes (`person`): from now on they are this one
 *
 * Nothing that is shared is changed: a shape that has its colours in it (`bake`) gets a second one, with the same points and other colours.
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE } from './kit.js';
import { PALE, real } from './palette.js';

export { real };
/** Whether what is on film has its own colours now. Beside a text it is as pale as all the rest, until one points at it (stage.js, `calms`). */
let shown = true;
export const inColour = () => shown;
export const colour = (name) => (shown ? real(name) : PALE[name]);
const all = new Set(); // whoever has been given colours: weakly, for a scene may be gone
const PAINTS = Symbol('paints'); // (and as long as the thing itself is there, so are they)
export function colours(yes) {
  if (yes === shown) return;
  shown = yes;
  all.forEach((one) => (one.deref() ? one.deref().again() : all.delete(one)));
}
const face = (tone) => `#${new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72).getHexString()}`; // (`person`, kit.js)
const who = (tone, name, skin = `${name}Skin`) => ({ [tone]: name, [face(tone)]: skin });

/**
 * Who has which skin (the owner, 2026-12-28): this is Leiden, so by and large it is as among the Dutch: most are white, a few are not. The colleague in plum ('#93a5cf': one of two who confer in the corridor,
 * and at the monitor in `recorded`) is black, wherever they are; the learner and one visitor are a shade darker than the rest. Never the janitor: who comes for the first time doesn't know
 * that it might have been anybody. The same goes for whoever is pushed aside, or made fun of. So a skin belongs to a person here, not to a colour of clothes: look who wears it before one is changed.
 */
/** The pale colour of somebody or something → what it is. People first: a few of theirs are also the colour of a thing (`THINGS`). */
export const PEOPLE = {
  ...who(ROLE.doctor, 'doctor'), ...who(ROLE.nurse, 'nurse'), ...who(ROLE.guide, 'guide'), ...who('#93a5cf', 'guide', 'colleagueSkin'), ...who(ROLE.other, 'other'), ...who('#a5b4f5', 'learner'), ...who('#f1f4fb', 'family'), ...who(ROLE.family, 'family'),
  [HAIR.dark]: 'dark', [HAIR.fair]: 'fair', [HAIR.grey]: 'grey', '#a4dce6': 'mask', '#86d6e0': 'gloves',
  '#ffffff': 'white', [INK.mint]: 'straw', [INK.indigo]: 'ink',
};
export const THINGS = {
  '#cfdcf3': 'wall', '#b7c4f6': 'low', '#aebfe2': 'floor', '#aebfe3': 'floorIn', '#d3dff5': 'ceiling', '#f6f9fe': 'white', '#ffffff': 'white', '#f3f6fd': 'deepWood', '#dcebff': 'daylight', '#e6fbf6': 'daylight',
  '#c6d2f6': 'wood', '#aab9f3': 'wood', '#c3d0ee': 'wood', [INK.mist]: 'sheet', [INK.porcelain]: 'white', [INK.sky]: 'steel', [INK.teal]: 'glass', [INK.iris]: 'berry', [INK.mint]: 'sign', [INK.slate]: 'iron', [INK.indigo]: 'ink', '#5f74cf': 'screen', '#7f93c9': 'shade',
};
/** Who walks about in a corridor (passers.js): their own clothes, and what they have with them. */
export const PASSERS = {
  ...PEOPLE, [INK.slate]: 'iron', '#c5d2ea': 'steel', '#8ea0ee': 'berry', '#c8d3fb': 'straw', '#7f95f2': 'berry', '#5f74cf': 'iron', '#7f93c9': 'shade',
  ...who('#b7b2f3', 'straw', 'otherSkin'), ...who('#a7b4ea', 'leaf', 'learnerSkin'), ...who('#dcebf6', 'gown', 'otherSkin'), ...who('#cfe6ee', 'berry', 'familySkin'), ...who('#6e80bd', 'low', 'familySkin'),
  '#eeedfc': 'otherSkin', '#e9eef8': 'towel', '#f9fafd': 'familySkin', '#e7f6f7': 'otherSkin', '#eef3fd': 'paper', '#a9bbdf': 'wood', '#e4ebfb': 'straw', '#b3cbee': 'ceiling', '#e9f7fa': 'daylight', '#c3cdfb': 'straw', '#dfe7fb': 'berry', '#aebcf0': 'wood', '#f7f9fd': 'familySkin', '#b9c8f6': 'towel',
};

/** The paintings in the corridor (portrait.js): old varnish. */
export const HALLS = {
  ...THINGS, '#6b86a3': 'deepWood', '#727ea3': 'iron', '#6e7cae': 'ink', '#7d8aaa': 'deepWood', '#607d9a': 'iron', '#7da9c3': 'nurse', '#8c9ac4': 'guide', '#8495d9': 'doctor', '#a2b0d3': 'other', '#6597b0': 'leaf',
  '#e4ebf0': 'nurseSkin', '#e6e8f0': 'guideSkin', '#e5e8f5': 'doctorSkin', '#eaecf4': 'otherSkin', '#e1e8ec': 'learnerSkin', '#96bcd4': 'mask',
};

const same = new THREE.Color();
const key = (r, g, b) => same.setRGB(r, g, b).getHex();
/** The same points, other colours. */
function recoloured(geo, table) {
  const { color, ...rest } = geo.attributes;
  const out = new THREE.BufferGeometry();
  Object.entries(rest).forEach(([name, it]) => out.setAttribute(name, it));
  out.setIndex(geo.index);
  Object.assign(out, { morphAttributes: geo.morphAttributes, morphTargetsRelative: geo.morphTargetsRelative, boundingSphere: geo.boundingSphere, boundingBox: geo.boundingBox, userData: geo.userData });
  const to = color.array.slice();
  let [was, is] = [null, null];
  for (let i = 0; i < to.length; i += 3) {
    const k = key(to[i], to[i + 1], to[i + 2]);
    if (k !== was) [was, is] = [k, table.get(k)];
    if (is) is.toArray(to, i);
  }
  out.setAttribute('color', new THREE.BufferAttribute(to, 3));
  return out;
}
const tables = new Map();
/** pale number → real colour. */
const ready = (table) => {
  if (!tables.has(table)) tables.set(table, new Map(Object.entries(table).map(([pale, name]) => [new THREE.Color(pale).getHex(), new THREE.Color(real(name))])));
  return tables.get(table);
};

/** `skip`: this one, and all in it, stays as it is. */
export function develops(root, table, { skip = () => false } = {}) {
  const to = ready(table);
  const [stuffs, shapes] = [new Map(), []];
  const made = new Map();
  const look = (o) => {
    if (skip(o)) return;
    const { material: m, geometry } = o;
    if (m?.vertexColors && geometry.attributes.color) {
      if (!made.has(geometry)) made.set(geometry, recoloured(geometry, to));
      shapes.push({ o, pale: geometry, real: made.get(geometry) });
    } else if (m?.color && !stuffs.has(m) && to.has(m.color.getHex())) stuffs.set(m, { pale: m.color.clone(), real: to.get(m.color.getHex()) });
    // The line round somebody may have a colour of its own (passers.js).
    const { line } = o.userData;
    if (line && !line.isMaterial && !stuffs.has(line) && to.has(line.color.getHex())) stuffs.set(line, { pale: line.color.clone(), real: to.get(line.color.getHex()) });
    o.children.forEach(look);
  };
  look(root);
  let on = false;
  const puts = (m, s) => {
    m.color.copy(on ? s.real : s.pale);
    if (m.emissive?.getHex()) m.emissive.copy(m.color);
  };
  let asked = false;
  const paints = (yes) => {
    asked = yes;
    if ((yes && shown) === on) return;
    on = yes && shown;
    stuffs.forEach((s, m) => puts(m, s));
    shapes.forEach((s) => (s.o.geometry = on ? s.real : s.pale));
  };
  /** This material is that pale colour, and on film that. */
  paints.set = (m, pale, name) => {
    stuffs.set(m, { pale: new THREE.Color(pale), real: new THREE.Color(real(name)) });
    puts(m, stuffs.get(m));
  };
  paints.whoever = (p, tone) => {
    const skin = face(tone);
    paints.set(p.parts.body.material, tone, PEOPLE[tone]);
    paints.set(p.parts.head.material, skin, PEOPLE[skin]);
  };
  paints.is = () => on;
  paints.again = () => paints(asked);
  (root[PAINTS] ??= []).push(paints);
  all.add(new WeakRef(paints));
  return paints;
}
/**
 * And the light it stands in: `lights` { sky, key, fill } of the kinds they are, `scene` with its background, fog and drawn line. `lit(true)`: as on film.
 * `air`: what is behind everything there, if not the haze of a room. `power`: `DEEP`, or as strong as they are (what the cameras of `recorded` see has a strong light of its own: more, and the towel lay in the dark).
 */
/** How strong each light is in the room of the recording, times what it is for a thought: less from all round, more from one side. So a thing has a dark side, and is really there. */
export const DEEP = { sky: 0.92, key: 1.36, fill: 0.75, round: 0.8 };
/** The line round somebody: how light, of what they wear, and how much colour (outline.js has 0.82 and 0.42, for pale clothes: round real ones that shone). */
const LINED = [0.55, 0.24];
export function daylit(scene, { sky, key, fill }, { air = 'air', power = { sky: 1, key: 1, fill: 1, round: 1 } } = {}) {
  let was = null;
  const strong = [[sky, power.sky], [key, power.key], ...(fill ? [[fill, power.fill]] : [])];
  return (wants) => {
    const yes = wants && shown;
    if (yes === !!was) return;
    const all = [[sky.color, 'sky'], [sky.groundColor, 'ground'], [key.color, 'sun'], ...(fill ? [[fill.color, 'cool']] : [])];
    if (yes) {
      was = { colors: all.map(([c]) => c.clone()), powers: strong.map(([o]) => o.intensity), round: scene.environmentIntensity, background: scene.background };
      strong.forEach(([o, k]) => (o.intensity *= k));
      scene.environmentIntensity *= power.round;
      all.forEach(([c, name]) => c.set(real(name)));
      scene.background = new THREE.Color(real(air));
    } else {
      all.forEach(([c], i) => c.copy(was.colors[i]));
      strong.forEach(([o], i) => (o.intensity = was.powers[i]));
      scene.environmentIntensity = was.round;
      scene.background = was.background;
      was = null;
    }
    if (scene.fog) scene.fog.color.copy(scene.background);
    scene.userData.ink = yes ? real('line') : undefined;
    scene.userData.lined = yes ? LINED : undefined;
  };
}
/** What colour somebody in `tone` has: their skin, as it is in there. */
export const skinOf = (tone) => real(PEOPLE[face(tone)] ?? 'familySkin');

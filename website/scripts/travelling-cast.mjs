/**
 * travelling-cast.mjs — whoever walks through the corridor on film has real colours, and the cast is as it is in Leiden (film/footage.js; the owner, 2026-12-28).
 *   · nothing of them stays pale: every colour they are made of is in the table (one that wasn't gave the children a ghoulish skin)
 *   · everybody has a skin; most are white and a few are not, and somebody is
 *   · whoever cleans, and whoever runs after a balloon, is white: who comes for the first time doesn't know that it might have been anybody
 * It makes them as the film does, all kinds, and looks at what they are made of. In build.sh; needs no browser.
 */
import * as THREE from 'three';
import { PASSERS, real } from '../travelling/film/footage.js';
import { KINDS, passer } from '../travelling/film/passers.js';

const NEVER_CAST = ['janitor', 'loose']; // as anybody but the most ordinary of all there
const table = new Map(Object.entries(PASSERS).map(([pale, name]) => [new THREE.Color(pale).getHex(), name]));
/** How light a skin is on film, 0 to 255: the white ones are 210 and up, the learner's 186, the colleague's 88. */
const light = (name) => [[1, 0.2126], [3, 0.7152], [5, 0.0722]].reduce((sum, [i, k]) => sum + k * parseInt(real(name).slice(i, i + 2), 16), 0);
const WHITE = 200;

const faults = [];
const cast = [];
for (const kind of Object.keys(KINDS)) {
  passer(kind, new THREE.MeshBasicMaterial({ vertexColors: true })).traverse((o) => {
    const color = o.material?.vertexColors && o.geometry.attributes.color;
    const many = new Map();
    for (let i = 0; color && i < color.count; i += 1) {
      const pale = new THREE.Color(color.getX(i), color.getY(i), color.getZ(i)).getHex();
      many.set(pale, (many.get(pale) || 0) + 1);
    }
    const { line } = o.userData;
    if (line?.color && !line.isMaterial) many.set(line.color.getHex(), many.get(line.color.getHex()) || 0);
    for (const pale of many.keys()) if (!table.has(pale)) faults.push(`${kind}: #${pale.toString(16).padStart(6, '0')} has no colour on film (PASSERS, footage.js)`);
    if (!o.userData.head) return;
    const [skin] = [...many].map(([pale, n]) => [table.get(pale) || '', n]).filter(([name]) => name.endsWith('Skin')).sort((a, b) => b[1] - a[1])[0] || [];
    if (!skin) return void faults.push(`${kind}: somebody without a skin`);
    cast.push({ kind, skin, white: light(skin) >= WHITE });
  });
}
const others = cast.filter(({ white }) => !white);
if (cast.length < Object.keys(KINDS).length) faults.push(`only ${cast.length} faces found in ${Object.keys(KINDS).length} kinds`);
for (const { kind, skin } of others) if (NEVER_CAST.includes(kind)) faults.push(`${kind}: ${skin}. Not them: it would look meant`);
if (!others.length || others.length > cast.length / 5) faults.push(`${others.length} of ${cast.length} are not white; a few, as in Leiden`);

const all = [...new Set(faults)];
all.forEach((f) => console.error(`✗ ${f}`));
console.log(`travelling-cast: ${cast.length} people in ${Object.keys(KINDS).length} kinds, ${others.length} of them not white (${others.map(({ kind }) => kind).join(', ')}), ${all.length ? `${all.length} wrong` : 'good'}`);
process.exit(all.length ? 1 : 0);

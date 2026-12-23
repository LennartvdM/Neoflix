/**
 * globe.js — the world, as a globe: seas, and land on it with soft edges.
 *
 * Without land it was a ball with knobs on it, and in a hospital that is a
 * virus. The land is drawn by hand, as roughly as everything here: one only
 * has to see at a glance that it is the earth.
 *
 *   const { group, places, arcs } = globe(r)      `places` in the order of PLACES: { pin }
 *   overhead(lon)                                 how far to turn it for that longitude to face us
 */
import * as THREE from 'three';
import { INK, ball, clay, mesh, thread, v3 } from './kit.js';

const RAD = Math.PI / 180;
/** Longitude, latitude. */
const LAND = [
  // Africa, and Madagascar
  [[-6, 35], [10, 37], [20, 32], [32, 31], [37, 21], [43, 12], [51, 12], [47, 3], [40, -5], [40, -15], [35, -22], [31, -30], [20, -35], [16, -28], [12, -17], [13, -6], [9, 3], [4, 6], [-8, 5], [-16, 13], [-17, 21], [-10, 30]],
  [[44, -17], [50, -15], [47, -25], [44, -24]],
  // Europe and Asia
  [[-9, 37], [-9, 43], [-2, 44], [-2, 48], [4, 52], [9, 55], [6, 58], [6, 62], [14, 68], [26, 71], [40, 67], [60, 69], [75, 73], [100, 77], [130, 72], [160, 70], [179, 67], [178, 63], [163, 60], [160, 53], [155, 58], [142, 58], [138, 52], [130, 43], [126, 36], [121, 39], [121, 30], [114, 22], [107, 20], [108, 12], [103, 11], [103, 2], [99, 9], [97, 17], [90, 22], [81, 15], [78, 8], [73, 18], [67, 25], [57, 26], [55, 18], [44, 13], [36, 28], [36, 36], [27, 37], [23, 36], [19, 41], [16, 38], [11, 44], [3, 42], [-1, 37]],
  // the islands
  [[-5, 50], [1, 51], [-2, 57], [-6, 57]],
  [[130, 32], [140, 35], [143, 43], [140, 42], [135, 35]],
  [[96, 5], [105, -5], [103, -5]], [[109, 1], [117, 6], [116, -3], [110, -3]], [[132, -2], [141, -3], [150, -10], [140, -8]],
  // Australia, New Zealand
  [[114, -22], [122, -18], [130, -12], [137, -12], [140, -17], [143, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -32], [116, -35]],
  [[173, -35], [178, -38], [170, -46], [167, -46], [173, -40]],
  // The Americas, and Greenland
  [[-168, 66], [-155, 71], [-125, 70], [-95, 72], [-82, 68], [-94, 60], [-82, 53], [-78, 60], [-64, 59], [-56, 52], [-66, 45], [-75, 38], [-81, 31], [-81, 25], [-85, 30], [-97, 27], [-96, 18], [-88, 21], [-83, 10], [-78, 8], [-92, 14], [-105, 20], [-112, 30], [-121, 35], [-124, 47], [-135, 58], [-152, 59], [-165, 60]],
  [[-78, 8], [-62, 10], [-50, 0], [-35, -7], [-39, -18], [-48, -27], [-58, -37], [-66, -45], [-68, -55], [-75, -50], [-71, -30], [-71, -18], [-81, -5]],
  [[-45, 60], [-22, 70], [-20, 81], [-60, 81], [-55, 70]],
];
/** Who is in it: the four units of this story first, and then others. */
const PLACES = [[4.5, 52], [16, 48], [-75, 40], [145, -38], [37, -1], [-47, -23], [77, 28], [140, 36], [18, -34]];
const LINES = [[0, 1], [0, 2], [0, 4], [4, 8], [2, 5], [1, 6], [6, 7], [7, 3]];

const on = ([lon, lat]) => {
  const a = (lon + 180) * RAD;
  return v3(-Math.cos(a) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.sin(a) * Math.cos(lat * RAD));
};
export const overhead = (lon) => Math.PI / 2 - (lon + 180) * RAD;

function chart() {
  const [w, h] = [1024, 512];
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = c.getContext('2d');
  x.fillStyle = '#a9bbf5';
  x.fillRect(0, 0, w, h);
  x.fillStyle = x.strokeStyle = '#f4f8ff';
  x.lineJoin = 'round';
  x.lineWidth = 11; // (soft corners)
  LAND.forEach((way) => {
    x.beginPath();
    way.forEach(([lon, lat]) => x.lineTo(((lon + 180) / 360) * w, ((90 - lat) / 180) * h));
    x.closePath();
    x.fill();
    x.stroke();
  });
  // Ice.
  x.fillRect(0, h * 0.925, w, h);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

export function globe(r) {
  const group = new THREE.Group();
  group.add(mesh(new THREE.SphereGeometry(r, 56, 40), clay('#ffffff', { map: chart() })));
  const places = PLACES.map((at, i) => {
    const o = on(at);
    const pin = ball(0.05, clay(i < 4 ? INK.indigo : INK.teal));
    pin.position.copy(o).multiplyScalar(r - 0.012); // in it, not on it: knobs make a virus
    group.add(pin);
    return { o, pin };
  });
  const arcs = LINES.map(([a, b]) => {
    const line = thread({ r: 0.016, steps: 40 });
    const [p, q] = [places[a].o, places[b].o];
    const high = 0.06 + 0.16 * p.angleTo(q);
    line.run(Array.from({ length: 9 }, (_, i) => p.clone().lerp(q, i / 8).normalize().multiplyScalar(r * (1 + high * Math.sin((Math.PI * i) / 8)))));
    group.add(line);
    return line;
  });
  return { group, places, arcs };
}

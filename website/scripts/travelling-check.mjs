// The travelling map is laid out by rules (a force layout, spokes, what
// comes up round a station), not by hand, so nobody looks at all 32
// places at every depth. This does: it fails the build when two things
// on the map sit on top of each other, or when something that comes up
// while you stay would fall outside the window.
//
//   node scripts/travelling-check.mjs
import { QUESTIONS, UNITS, STORY } from '../travelling/places.js';
import { STAGE, VIEW, MAP, CAMERA, DEPTHS, stationAt, hubBox, around, cameraAt, satellites, storyBox, storyAround, storyCamera } from '../travelling/world.js';

const problems = [];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const name = (q, u) => `${QUESTIONS[q].short} / ${UNITS[u].name}`;
const places = QUESTIONS.flatMap((_, q) => UNITS.map((__, u) => [q, u]));
const inMap = (box) => box.x >= 0 && box.y >= 0 && box.x + box.w <= MAP.w && box.y + box.h <= MAP.h;

// 1. Nothing on the map stands on anything else.
places.forEach(([q, u], a) => {
  const box = stationAt(q, u);
  if (!inMap(box)) problems.push(`${name(q, u)}: the station is off the map`);
  places.slice(a + 1).forEach(([i, j]) => {
    if (overlap(box, stationAt(i, j), 40)) problems.push(`${name(q, u)} and ${name(i, j)}: stations overlap`);
  });
  QUESTIONS.forEach((question, i) => {
    if (overlap(box, hubBox(i), 20)) problems.push(`${name(q, u)}: the station covers the hub of "${question.short}"`);
  });
});
QUESTIONS.forEach((question, q) => {
  if (!inMap(hubBox(q))) problems.push(`"${question.short}": the hub is off the map`);
  QUESTIONS.slice(q + 1).forEach((other, k) => {
    if (overlap(hubBox(q), hubBox(q + 1 + k), 60)) problems.push(`"${question.short}" and "${other.short}": hubs overlap`);
  });
});

// 2. What comes up while you stay: clear of every other station and hub,
//    and, with the station itself, inside the window where the camera
//    rests, at a zoom the text can still be read at.
const fade = 22; // px of the window's top and bottom that fade out
places.forEach(([q, u]) => {
  DEPTHS.forEach((_, d) => {
    const depth = d + 1;
    const cam = cameraAt(q, u, depth);
    if (cam.s < CAMERA.here * 0.85) problems.push(`${name(q, u)}, depth ${depth}: the camera has to pull out to ${cam.s.toFixed(2)} to fit it`);
    const half = { w: STAGE.w / 2 / cam.s, h: ((VIEW.bottom - VIEW.top) / 2 - fade) / cam.s };
    const shown = [{ kind: 'station', box: stationAt(q, u) }, ...around(q, u, depth)];
    shown.forEach(({ kind, box }) => {
      if (box.x < cam.x - half.w || box.x + box.w > cam.x + half.w || box.y < cam.y - half.h || box.y + box.h > cam.y + half.h) {
        problems.push(`${name(q, u)}, depth ${depth}: the ${kind} is outside the window`);
      }
      if (!inMap(box)) problems.push(`${name(q, u)}, depth ${depth}: the ${kind} is off the map`);
      if (kind === 'station') return;
      places.forEach(([i, j]) => {
        if ((i !== q || j !== u) && overlap(box, stationAt(i, j), 20)) problems.push(`${name(q, u)}, depth ${depth}: the ${kind} runs into ${name(i, j)}`);
      });
      QUESTIONS.forEach((question, i) => {
        if (overlap(box, hubBox(i), 20)) problems.push(`${name(q, u)}, depth ${depth}: the ${kind} runs into the hub of "${question.short}"`);
      });
    });
  });
  // The words at the spur's end are clear of the film moment and the sources.
  const at = satellites(q, u);
  [at.film, ...at.slips].forEach((box) => {
    if (overlap(at.edge, box, 10)) problems.push(`${name(q, u)}: where it stops runs into what it rests on`);
  });
});

// 3. The way in: the story's stations and what stands round them are
//    clear of each other and of the network, inside the window where
//    the camera rests on them, and the story's evidence exists.
const within = (cam, box) => {
  const half = { w: STAGE.w / 2 / cam.s, h: ((VIEW.bottom - VIEW.top) / 2 - fade) / cam.s };
  return box.x >= cam.x - half.w && box.x + box.w <= cam.x + half.w && box.y >= cam.y - half.h && box.y + box.h <= cam.y + half.h;
};
const onTheWay = STORY.flatMap((beat, k) => [
  { name: `the sentence "${beat.tag}"`, k, box: storyBox(k) },
  ...storyAround(k).map((a) => ({ name: `the ${a.kind} at "${beat.tag}"`, k, box: a.box, under: a.kind === 'film' })),
]);
onTheWay.forEach((a, n) => {
  if (!inMap(a.box)) problems.push(`${a.name} is off the map`);
  if (!within(storyCamera(a.k), a.box)) problems.push(`${a.name} is outside the window`);
  // The film moment is tucked under its own station: that overlap is meant.
  onTheWay.slice(n + 1).forEach((b) => {
    if (a.k === b.k && (a.under || b.under)) return;
    if (overlap(a.box, b.box, 20)) problems.push(`${a.name} and ${b.name} overlap`);
  });
  places.forEach(([i, j]) => {
    if (overlap(a.box, stationAt(i, j), 40)) problems.push(`${a.name} runs into ${name(i, j)}`);
  });
  QUESTIONS.forEach((question, i) => {
    if (overlap(a.box, hubBox(i), 20)) problems.push(`${a.name} runs into the hub of "${question.short}"`);
  });
});
STORY.forEach((beat, k) => {
  if (storyCamera(k).s < CAMERA.here * 0.85) problems.push(`the sentence "${beat.tag}": the camera has to pull out to fit it`);
  if (beat.proof && !QUESTIONS[beat.proof.q]?.cells[beat.proof.u]?.film) {
    problems.push(`the sentence "${beat.tag}" points at a place without a film moment (proof in places.js)`);
  }
});

if (problems.length) {
  console.error(`travelling-check: ${problems.length} problem${problems.length === 1 ? '' : 's'} on the map`);
  problems.forEach((p) => console.error(`  ✗ ${p}`));
  process.exit(1);
}
console.log(`travelling-check: ${STORY.length} sentences on the way in, ${places.length} places × ${DEPTHS.length} depths; nothing overlaps, everything that comes up is inside the window`);

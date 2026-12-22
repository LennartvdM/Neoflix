// The travelling map is laid out by rules (a force layout, spokes, what
// comes up round a station), not by hand, so nobody looks at all 32
// places at every depth. This does: it fails the build when two things
// on the map sit on top of each other, or when something that comes up
// while you stay (or the pile of cards you carry) would fall outside the
// window.
//
//   node scripts/travelling-check.mjs
import { QUESTIONS, UNITS, STORY } from '../travelling/places.js';
import { STAGE, SHAPE, VIEW, MAP, CAMERA, DEPTHS, PILE, STATION, stationAt, hubBox, around, cameraAt, satellites, pileBox, besideBox, storyBox, storyAround, storyCamera, wideCamera, signposts, laidOut, inWindow, CLOSING } from '../travelling/world.js';

const problems = [];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const name = (q, u) => `${QUESTIONS[q].short} / ${UNITS[u].name}`;
const places = QUESTIONS.flatMap((_, q) => UNITS.map((__, u) => [q, u]));
const inMap = (box) => box.x >= 0 && box.y >= 0 && box.x + box.w <= MAP.w && box.y + box.h <= MAP.h;

// Everything once for every shape the stage can take.
function check(h) {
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

  // 4. The pile: the cards you carry lie under the station you are on and
  //    show above it; the card in your hand comes down beside the station
  //    first, on the side you came from. With a full pile and a full-size
  //    card on either side, everything must be clear of every other
  //    station and hub and of what comes up round the station, and inside
  //    the window at a zoom the text can still be read at.
  const card = { w: STATION.w, h: STATION.h };
  const sides = [['left', { x: -Infinity, y: 0 }], ['right', { x: Infinity, y: 0 }]];
  places.forEach(([q, u]) => {
    const station = stationAt(q, u);
    const pile = pileBox(station, PILE.shown);
    if (!inMap(pile)) problems.push(`${name(q, u)}: the pile is off the map`);
    places.forEach(([i, j]) => {
      if ((i !== q || j !== u) && overlap(pile, stationAt(i, j), 20)) problems.push(`${name(q, u)}: the pile runs into ${name(i, j)}`);
    });
    QUESTIONS.forEach((question, i) => {
      if (overlap(pile, hubBox(i), 20)) problems.push(`${name(q, u)}: the pile runs into the hub of "${question.short}"`);
    });
    sides.forEach(([side, from]) => {
      const beside = besideBox(station, card, from);
      DEPTHS.forEach((_, d) => {
        const cam = cameraAt(q, u, d + 1, PILE.shown, beside);
        if (cam.s < CAMERA.here * 0.85) problems.push(`${name(q, u)}, depth ${d + 1}, coming from the ${side}: with a pile the camera has to pull out to ${cam.s.toFixed(2)}`);
        [{ kind: 'pile', box: pile }, { kind: 'card in the hand', box: beside }, { kind: 'station', box: station }, ...around(q, u, d + 1)].forEach(({ kind, box }) => {
          if (!within(cam, box)) problems.push(`${name(q, u)}, depth ${d + 1}, coming from the ${side}: the ${kind} is outside the window`);
          if (!['pile', 'card in the hand', 'station'].includes(kind) && overlap(pile, box, 10)) problems.push(`${name(q, u)}, depth ${d + 1}: the pile runs into the ${kind}`);
        });
      });
    });
  });
  // 5. The signposts at the window's edge: every way on has a clear spot,
  //    with and without a pile, wherever the reader came from.
  places.forEach(([q, u]) => {
    const station = stationAt(q, u);
    [[0, null], ...sides.map(([, from]) => [PILE.shown, besideBox(station, card, from)])].forEach(([n, beside]) => {
      signposts(q, u, n, beside).forEach((sign) => {
        if (!sign.box) problems.push(`${name(q, u)}: no room at the window's edge for the signpost to "${sign.name}"`);
      });
    });
  });
  // The hub of the question you are at is in the window whole, or not at
  // all, wherever the camera rests.
  places.forEach(([q, u]) => {
    [[0, null], ...sides.map(([, from]) => [PILE.shown, besideBox(stationAt(q, u), card, from)])].forEach(([n, beside]) => {
      DEPTHS.forEach((_, d) => {
        const cam = cameraAt(q, u, d + 1, n, beside);
        const hub = hubBox(q);
        const at = inWindow(cam, hub);
        const [w, h] = [hub.w * cam.s, hub.h * cam.s];
        const gone = at.x + w <= 1 || at.x >= STAGE.w - 1 || at.y + h <= 1 || at.y >= VIEW.bottom - VIEW.top - 1;
        if (!gone && !within(cam, hub)) problems.push(`${name(q, u)}, depth ${d + 1}, ${n ? 'with a pile' : 'without a pile'}: the hub is cut off by the window's edge`);
      });
    });
  });
  // 6. The pile laid out at the closing station: with an answer to every
  //    question in it, clear of the station and the people round it, on
  //    either side the reader came from.
  sides.forEach(([side, from]) => {
    const box = storyBox(CLOSING);
    const cam = storyCamera(CLOSING, PILE.shown, besideBox(box, card, from));
    const round = [{ kind: 'station', box }, ...storyAround(CLOSING)].map((a) => ({ ...a, box: { ...inWindow(cam, a.box), w: a.box.w * cam.s, h: a.box.h * cam.s } }));
    laidOut(QUESTIONS.map((_, q) => `${q}:0`)).cards.forEach(({ q, box: b }) => {
      round.forEach((a) => {
        if (overlap(b, a.box, 10)) problems.push(`the closing station, coming from the ${side}: the laid-out card of "${QUESTIONS[q].short}" runs into the ${a.kind}`);
      });
      if (b.x < 0 || b.y < 0 || b.x + b.w > STAGE.w || b.y + b.h > VIEW.bottom - VIEW.top - fade) problems.push(`the closing station: the laid-out card of "${QUESTIONS[q].short}" is outside the window`);
    });
  });
  STORY.forEach((beat, k) => {
    const pile = pileBox(storyBox(k), PILE.shown);
    sides.forEach(([side, from]) => {
      const beside = besideBox(storyBox(k), card, from);
      const cam = storyCamera(k, PILE.shown, beside);
      if (cam.s < CAMERA.here * 0.85) problems.push(`the sentence "${beat.tag}", coming from the ${side}: with a pile the camera has to pull out to fit it`);
      [{ kind: 'pile', box: pile }, { kind: 'card in the hand', box: beside }, { kind: 'sentence', box: storyBox(k) }, ...storyAround(k)].forEach(({ kind, box }) => {
        if (!within(cam, box)) problems.push(`the sentence "${beat.tag}", coming from the ${side}: the ${kind} is outside the window`);
        if (!['pile', 'card in the hand', 'sentence'].includes(kind) && overlap(pile, box, 20)) problems.push(`the sentence "${beat.tag}": the pile runs into the ${kind}`);
      });
    });
  });

  // Stepped back from a question, its four answers are in the window and
  // still large enough for a unit's name and a headline.
  QUESTIONS.forEach((question, q) => {
    const cam = wideCamera(q);
    if (STATION.w * cam.s < 158 * ((h - 236) / (SHAPE.h - 236))) problems.push(`${question.short}, stepped back: a card is only ${Math.round(STATION.w * cam.s)} px wide`);
    UNITS.forEach((unit, u) => {
      if (!within(cam, stationAt(q, u))) problems.push(`${question.short}, stepped back: ${unit.name} is outside the window`);
    });
  });
}
const SHAPES = [[SHAPE.w, SHAPE.h], [SHAPE.w, 840], [SHAPE.w, SHAPE.low], [1620, SHAPE.low], [SHAPE.wide, SHAPE.low]];
SHAPES.forEach(([w, h]) => {
  Object.assign(STAGE, { w, h });
  const before = problems.length;
  check(h);
  problems.splice(before, Infinity, ...problems.slice(before).map((p) => `${w}×${h}: ${p}`));
});

if (problems.length) {
  console.error(`travelling-check: ${problems.length} problem${problems.length === 1 ? '' : 's'} on the map`);
  problems.forEach((p) => console.error(`  ✗ ${p}`));
  process.exit(1);
}
console.log(`travelling-check: ${STORY.length} sentences of the story, ${places.length} places × ${DEPTHS.length} depths; nothing overlaps, everything that comes up is inside the window, with a full pile too`);

// The travelling map is laid out by rules (a force layout, spokes, what
// comes up round a station), not by hand, so nobody looks at all 32
// places at every depth. This does: it fails the build when two things
// on the map sit on top of each other, or when something that comes up
// while you stay (or the pile of cards you carry) would fall outside the
// window.
//
//   node scripts/travelling-check.mjs
import { readFileSync } from 'node:fs';
import { MORE } from '../wider/content/more.js';
import { PLACES } from '../wider/content/places.js';
import { phoneFaults } from '../travelling/phone-pages.js';
import { ORDER, PARTS, pageUnder } from '../travelling/site.js';
import { ABOUT, BESIDE, THREADS, through } from '../travelling/threads.js';
import { QUESTIONS, UNITS, STORY } from '../travelling/places.js';
import { ARRANGED, arrange, roomFor } from '../travelling/captions.js';
import { toldOf } from '../travelling/told.js';
import { STAGE, SHAPE, VIEW, MAP, CAMERA, DEPTHS, PILE, STATION, CAPTION, SCENES, stationAt, hubBox, around, cameraAt, pileBox, besideBox, beside, storyBox, storyAround, storyCamera, wideCamera, signposts, laidOut, inWindow, CLOSING } from '../travelling/world.js';

const problems = [];
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const name = (q, u) => `${QUESTIONS[q].short} / ${UNITS[u].name}`;
const places = QUESTIONS.flatMap((_, q) => UNITS.map((__, u) => [q, u]));
const inMap = (box) => box.x >= 0 && box.y >= 0 && box.x + box.w <= MAP.w && box.y + box.h <= MAP.h;

// Whoever cannot see the film is told what is in it, at every place.
SCENES.story.forEach((scene) => toldOf(scene) || problems.push(`${scene}: nothing says what is in the picture (told.js)`));
SCENES.questions.forEach((scene) => UNITS.forEach((unit, u) => toldOf(scene, u) || problems.push(`${scene} / ${unit.name}: nothing says what is in the picture (told.js)`)));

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
      const cam = cameraAt(q, u);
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
    if (beat.proof && !QUESTIONS[beat.proof.q]?.cells[beat.proof.u]?.film) {
      problems.push(`the sentence "${beat.tag}" points at a place without a film moment (proof in places.js)`);
    }
  });

  // 4. The pile: the cards you carry lie under the station you are on and
  //    show above it; with a full pile everything must be clear of
  //    every other station and hub and of what comes up round the station,
  //    and inside the window at a zoom the text can still be read at.
  const card = { w: STATION.w, h: STATION.h };
  // The caption is in the same spot wherever you are, clear of the film's
  // middle; and going on, the next one lands beside the card you hold (which
  // is already there), whole and in sight, to come over it from there.
  const landing = (what, box, cam) => {
    const at = inWindow(beside(cam, besideBox(box, card).x - box.x), box);
    const out = Math.round(at.x + box.w * cam.s - STAGE.w);
    // Upright there is no room beside it: the next one comes in over the edge.
    if (at.x < CAPTION.x || (STAGE.upright ? at.x > STAGE.w - 80 : out > 0)) problems.push(`${what}: it lands outside the window`);
    const mid = inWindow(cam, { x: box.x + box.w / 2, y: 0 }).x;
    if (Math.abs(mid - CAPTION.x) > 1) problems.push(`${what}: not in the caption's spot`);
  };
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
    DEPTHS.forEach((_, d) => {
      const cam = cameraAt(q, u);
      [{ kind: 'pile', box: pile }, { kind: 'station', box: station }, ...around(q, u, d + 1)].forEach(({ kind, box }) => {
        if (!within(cam, box)) problems.push(`${name(q, u)}, depth ${d + 1}: the ${kind} is outside the window`);
        if (!['pile', 'station'].includes(kind) && overlap(pile, box, 10)) problems.push(`${name(q, u)}, depth ${d + 1}: the pile runs into the ${kind}`);
      });
    });
    landing(name(q, u), station, cameraAt(q, u));
  });
  // 5. On the glass: the signposts are a row at the foot of the film, clear
  //    of the caption.
  const window = { w: STAGE.w, h: VIEW.bottom - VIEW.top };
  // The words in the picture (captions.js): inside the stage, clear of the
  // panel and the route, and every place has them.
  const said = [...SCENES.story.map((scene) => [scene, 0, true]), ...SCENES.questions.flatMap((scene) => UNITS.map((_, u) => [scene, u, false]))];
  said.forEach(([scene, u, story]) => {
    const at = arrange(scene, u);
    const room = roomFor(story);
    const spots = [at.words, at.turn, at.foot].filter(Boolean);
    spots.forEach((b) => {
      if (b.x < 24 || b.x + b.w > STAGE.w - 24 || b.y < room.top || b.y > room.foot) problems.push(`${scene}, ${UNITS[u].name}: words outside the window`);
      if (b.w < 180) problems.push(`${scene}, ${UNITS[u].name}: only ${b.w} px for its words`);
    });
    // Side by side, or one further down.
    spots.forEach((a, n) => spots.slice(n + 1).forEach((b) => {
      if (Math.abs(a.y - b.y) < 90 && a.x < b.x + b.w && b.x < a.x + a.w) problems.push(`${scene}, ${UNITS[u].name}: words in each other's spot`);
    }));
    if (at.film.y - at.film.tall / 2 < 0 || at.film.y + at.film.tall / 2 > STAGE.h) problems.push(`${scene}, ${UNITS[u].name}: the film does not fit the stage`);
  });
  places.forEach(([q, u]) => {
    const signs = signposts(q, u);
    signs.forEach(({ name: to, box }, n) => {
      if (box.x < CAPTION.right + 20 || box.x + box.w > window.w || box.y + box.h > window.h) problems.push(`${name(q, u)}: no room for the signpost to "${to}"`);
      if (signs.slice(n + 1).some((other) => overlap(box, other.box))) problems.push(`${name(q, u)}: signposts overlap`);
    });
  });
  if (SCENES.questions.length !== QUESTIONS.length || SCENES.story.length !== STORY.length || String(ARRANGED.story) !== String(SCENES.story) || String(ARRANGED.questions) !== String(SCENES.questions)) problems.push('not every place has its scene in the film (SCENES in world.js)');
  // 6. The pile laid out at the closing station: with an answer to every
  //    question in it, clear of the station.
  {
    const box = storyBox(CLOSING);
    const cam = storyCamera(CLOSING);
    const round = [{ kind: 'station', box }, ...storyAround(CLOSING)].map((a) => ({ ...a, box: { ...inWindow(cam, a.box), w: a.box.w * cam.s, h: a.box.h * cam.s } }));
    laidOut(QUESTIONS.map((_, q) => `${q}:0`)).cards.forEach(({ q, box: b }) => {
      round.forEach((a) => {
        if (overlap(b, a.box, 10)) problems.push(`the closing station: the laid-out card of "${QUESTIONS[q].short}" runs into the ${a.kind}`);
      });
      if (b.x < 0 || b.y < 0 || b.x + b.w > STAGE.w || b.y + b.h > STAGE.h - VIEW.top) problems.push(`the closing station: the laid-out card of "${QUESTIONS[q].short}" is outside the window`);
    });
  }
  STORY.forEach((beat, k) => {
    const pile = pileBox(storyBox(k), PILE.shown);
    const cam = storyCamera(k);
    [{ kind: 'pile', box: pile }, { kind: 'sentence', box: storyBox(k) }, ...storyAround(k)].forEach(({ kind, box }) => {
      if (!within(cam, box)) problems.push(`the sentence "${beat.tag}": the ${kind} is outside the window`);
      if (!['pile', 'sentence'].includes(kind) && overlap(pile, box, 20)) problems.push(`the sentence "${beat.tag}": the pile runs into the ${kind}`);
    });
    landing(`the sentence "${beat.tag}"`, storyBox(k), cam);
  });

  // Stepped back from a question, its four answers are in the window and
  // still large enough for a unit's name and a headline.
  QUESTIONS.forEach((question, q) => {
    const cam = wideCamera(q);
    if (STATION.w * cam.s < 158 * Math.min(1, (h - 236) / (SHAPE.h - 236))) problems.push(`${question.short}, stepped back: a card is only ${Math.round(STATION.w * cam.s)} px wide`);
    UNITS.forEach((unit, u) => {
      if (!within(cam, stationAt(q, u))) problems.push(`${question.short}, stepped back: ${unit.name} is outside the window`);
    });
  });
}
const UP = [[700, 1180], [700, 1600], [1000, 1180]];
const SHAPES = [[SHAPE.snug, SHAPE.h], [SHAPE.snug, 1180], ...UP, [SHAPE.w, SHAPE.h], [SHAPE.w, 840], [SHAPE.w, SHAPE.low], [1620, SHAPE.low], [SHAPE.wide, SHAPE.low]];
SHAPES.forEach(([w, h]) => {
  Object.assign(STAGE, { w, h, upright: UP.some((s) => s[0] === w && s[1] === h) });
  const before = problems.length;
  check(h);
  problems.splice(before, Infinity, ...problems.slice(before).map((p) => `${w}×${h}: ${p}`));
});

// Places of the story that share a page each have a part of it (site.js, `PARTS`): it is there.
for (const [id, part] of Object.entries(PARTS)) {
  const page = pageUnder({ s: STORY.findIndex((beat) => beat.id === id) });
  if (!(MORE[page] || []).some((x) => x.name === part)) problems.push(`site.js, PARTS: there is no “${part}” under ${id}, on ${page}`);
}
BESIDE.forEach(([page, part, all]) => {
  if (part ? !MORE[page]?.some((x) => x.name === part) : !PLACES[page]) problems.push(`threads.js, BESIDE: ${page} has no section ${part}`);
  else if (through(page, part).length) problems.push(`threads.js, BESIDE: ${page}, ${part} lies on a thread itself by now`);
  all.forEach(([id, to, name]) => { if (!THREADS.find((x) => x.id === id)?.stops.some((stop) => stop.page === to && stop.part === name)) problems.push(`threads.js, BESIDE: ${id} doesn't come by ${to}, ${name}`); });
});
// What runs through the pages (threads.js): every stop is a section that is there, in the order of the site.
for (const { id, stops } of THREADS) {
  const at = stops.map(({ page, part }) => ORDER.indexOf(page) * 100 + (MORE[page] || []).findIndex((x) => x.name === part));
  stops.forEach(({ page, part }) => { if (!(MORE[page] || []).some((x) => x.name === part)) problems.push(`thread ${id}: there is no “${part}” on ${page}`); });
  if (at.some((x, n) => n && x < at[n - 1])) problems.push(`thread ${id}: its stops are not in the order of the site`);
}
for (const [page, id] of Object.entries(ABOUT)) {
  const thread = THREADS.find((x) => x.id === id);
  if (!ORDER.includes(page)) problems.push(`threads.js, ABOUT: there is no page ${page}`);
  else if (!thread?.stops.some((stop) => stop.page === page)) problems.push(`threads.js, ABOUT: ${page} is about ${id}, which doesn't come by there`);
}

// A heading says it in one go: no thing, comma and clipped tail ("The cameras, compared"), which people have come to read as AI marketing (the owner, 2027-01-02; EXPLORATION.md, 515).
{
  const may = ['Three more questions, and why', 'Record, reflect and refine']; // the owner's own line, and a list
  const heads = [...Object.values(PLACES).map((place) => place.title), ...Object.values(MORE).flat().map((part) => part.name)].filter(Boolean);
  for (const head of heads) if (/,|: /.test(head) && !may.includes(head)) problems.push(`the heading “${head}” has a clipped tail: say it in one go`);
}
// The story's lines are the owner's, to the letter (SIXTEEN-SLIDES.md); a phone takes the same ones (phone.js).
{
  const straight = (text) => text.replace(/[’‘]/g, "'");
  const rows = [...readFileSync(new URL('../travelling/SIXTEEN-SLIDES.md', import.meta.url), 'utf8').matchAll(/^\| (\d+) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$/gm)].map((row) => row.slice(2, 5));
  if (rows.length !== STORY.length) problems.push(`the story has ${STORY.length} places, and SIXTEEN-SLIDES.md ${rows.length}`);
  STORY.forEach(({ id, tag, h, turn }, n) => [tag, h, turn].forEach((says, k) => straight(says) !== rows[n]?.[k] && problems.push(`the story, ${id}: “${says}”, and the owner wrote “${rows[n]?.[k]}”`)));
}

// A page told for a phone (phone-pages.js) has the numbers and the links of the page itself.
phoneFaults(PLACES, MORE).forEach((what) => problems.push(`phone-pages.js: ${what}`));

if (problems.length) {
  console.error(`travelling-check: ${problems.length} problem${problems.length === 1 ? '' : 's'} on the map`);
  problems.forEach((p) => console.error(`  ✗ ${p}`));
  process.exit(1);
}
console.log(`travelling-check: ${STORY.length} sentences of the story, ${places.length} places × ${DEPTHS.length} depths; nothing overlaps, everything that comes up is inside the window, with a full pile too`);

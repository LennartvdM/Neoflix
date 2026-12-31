/**
 * look.js — everything the look is made of, by name: what it is, what it is for, and what goes along with it. Node-safe, plain data.
 *
 * The owner, 2026-12-30: "one of those design pattern sheets that break down all the elements and allow them to be tweaked through it all like a control board … it demonstrates clear ontology."
 * So a colour is named here and nowhere else: the pages, the drawings on them and the peeks say `var(--c-doctor)` (look.css, made of this by scripts/travelling-look.mjs), and the board (Look.jsx), here or in
 * Framer's editor, is this list with a control for each.
 *
 * To change something: `lookOf({ doctor: '#…' })` gives the CSS variables for the root of whatever should look so; two of them on one canvas don't touch each other. A colour may be a `var(--token-…)`: nothing
 * is reckoned with here, so what goes along (`along`: the doctor's cap, the paler blue on a card) is said to the browser as "the same step from it as now".
 *
 *   name     how it is said in the styles: `--c-<name>` a colour, `--<name>` anything else
 *   type     color, number, enum
 *   says     what it is for, in a few words
 *   along    colours that belong to it, and move when it does
 */
export const GROUPS = {
  People: 'Who one meets in the story and on the pages. Each has one colour: that of their cap, their clothes and the line round them, and of whatever is about them.',
  Colours: 'Cold and quiet. Nothing here is warm, but for one word: that is kept for what is on a recording.',
  Type: 'Two letters: one to say what something is, and one to read.',
  Space: 'Plenty of white, so that there is one thing to look at.',
  Corners: 'Round, as the people are.',
  Movement: 'Things settle: a little past where they belong, and back. Nothing goes on by itself.',
};

export const LOOK = [
  { name: 'doctor', title: 'Doctor', group: 'People', type: 'color', value: '#5f76e6', says: 'Who the story is about, and what is measured',
    along: { 'doctor-cap': '#8fa1f4', 'doctor-body': '#8296f0', 'doctor-light': '#a9b8f6', 'doctor-pale': '#c6cffa', 'doctor-wash': '#dbe3ff', 'doctor-skin': '#f3f5ff' } },
  { name: 'nurse', title: 'Nurse', group: 'People', type: 'color', value: '#1f9298', says: 'Who works beside the doctor, and what went well',
    along: { 'nurse-cap': '#86d3d9', 'nurse-body': '#74bcc6', 'nurse-glove': '#74cdd4', 'nurse-light': '#97e0e5', 'nurse-pale': '#bfeaed', 'nurse-wash': '#d9f1f3', 'nurse-skin': '#f3fafb' } },
  { name: 'colleague', title: 'Colleagues', group: 'People', type: 'color', value: '#8b9ac2', says: 'Everybody else on the ward',
    along: { 'colleague-cap': '#c3cfe8', 'colleague-body': '#b9c8e4', 'colleague-skin': '#f8faff' } },
  { name: 'senior', title: 'Senior', group: 'People', type: 'color', value: '#6c7aa8', says: 'Who leads the session',
    along: { 'senior-cap': '#a9b5d8', 'senior-body': '#93a0c8', 'senior-skin': '#f5f7fd' } },

  { name: 'brand', title: 'Headings', group: 'Colours', type: 'color', value: '#1c1c6e', says: 'What something is called, and one’s own place in a list' },
  { name: 'ink', title: 'Text', group: 'Colours', type: 'color', value: '#16163a', says: 'What one reads' },
  { name: 'ink-soft', title: 'Small text', group: 'Colours', type: 'color', value: '#454a6c', says: 'Under it: a source, something to bear in mind', along: { 'ink-mute': '#5c6084' } },
  { name: 'teal', title: 'Labels', group: 'Colours', type: 'color', value: '#0c6a70', says: 'The small capitals over a name' },
  { name: 'accent', title: 'Links', group: 'Colours', type: 'color', value: '#3b5bdb', says: 'Whatever leads somewhere' },
  { name: 'odd', title: 'Out of place', group: 'Colours', type: 'color', value: '#f0a000', says: '“(not affiliated)”, when it is pointed at. The one warm thing, and it is meant to look like it' },
  { name: 'marker', title: 'Highlighter', group: 'Colours', type: 'color', value: '#b5ebf5', says: 'What is marked in a text, by us or by whoever reads' },
  { name: 'night', title: 'Dark button', group: 'Colours', type: 'color', value: '#0f1628', says: 'The one thing to press' },
  { name: 'ground', title: 'Ground', group: 'Colours', type: 'color', value: '#dfe7f3', says: 'Behind everything', along: { 'ground-light': '#eef3fb', 'ground-deep': '#d3deed', 'ground-edge': '#cfd9e8' } },
  { name: 'card', title: 'Card', group: 'Colours', type: 'color', value: '#ffffff', says: 'What a text or a table lies on' },
  { name: 'pen', title: 'Pen', group: 'Colours', type: 'color', value: '#8b9ac2', says: 'The line that draws things, and the rules between rows',
    along: { 'pen-dark': '#5d698a', 'pen-light': '#aebbdb', 'pen-soft': '#b9c8e4', 'pen-pale': '#c3cfe8', rule: '#d3dcf0', none: '#dfe6f4' } },
  { name: 'wash', title: 'Wash', group: 'Colours', type: 'color', value: '#e4ebfb', says: 'What drawn things are filled with', along: { 'wash-deep': '#dbe4f6', 'wash-cool': '#dde6f3', 'wash-light': '#eef2fb', 'wash-white': '#fbfcff' } },
  { name: 'screen', title: 'Screen', group: 'Colours', type: 'color', value: '#26325c', says: 'A monitor or a recording that is off', along: { 'screen-light': '#2a3a72' } },

  { name: 'display', title: 'Headings', group: 'Type', type: 'enum', value: "'Space Grotesk', 'Inter', system-ui, sans-serif", says: 'What something is called',
    options: { 'Space Grotesk': "'Space Grotesk', 'Inter', system-ui, sans-serif", Inter: "'Inter', system-ui, sans-serif", 'Of the device': 'system-ui, sans-serif' } },
  { name: 'text', title: 'Text', group: 'Type', type: 'enum', value: "'Inter', system-ui, sans-serif", says: 'What one reads',
    options: { Inter: "'Inter', system-ui, sans-serif", 'Space Grotesk': "'Space Grotesk', 'Inter', system-ui, sans-serif", 'Of the device': 'system-ui, sans-serif' } },
  { name: 'letters', title: 'Size', group: 'Type', type: 'number', value: 1, min: 0.85, max: 1.25, step: 0.05, says: 'All letters on the pages, larger or smaller together. Text is 17 px at 1' },

  { name: 'measure', title: 'Line length', group: 'Space', type: 'number', value: 660, min: 480, max: 820, step: 10, unit: 'px', says: 'As long as a line may be: some 75 letters' },
  { name: 'air', title: 'Between sections', group: 'Space', type: 'number', value: 1, min: 0.3, max: 1.6, step: 0.1, says: 'At 1 a fifth of the window: a new section comes when the last one is gone' },
  { name: 'corners', title: 'Corners', group: 'Corners', type: 'number', value: 1, min: 0, max: 2, step: 0.1, says: 'Of cards and sheets. A card has 16 px at 1' },

  { name: 'ease', title: 'How it settles', group: 'Movement', type: 'enum', value: 'cubic-bezier(0.2, 0.9, 0.25, 1.06)', says: 'Whatever comes or goes',
    options: { 'A little past, and back': 'cubic-bezier(0.2, 0.9, 0.25, 1.06)', Bouncy: 'cubic-bezier(0.3, 1.5, 0.5, 1)', 'Straight there': 'cubic-bezier(0.2, 0.8, 0.2, 1)' } },
  { name: 'forward', title: 'A step forward', group: 'Movement', type: 'number', value: 1, min: 0, max: 3, step: 0.25, says: 'How far a drawing comes towards one who points at it' },
];

const COLOURS = new Map(LOOK.filter((it) => it.type === 'color').flatMap((it) => [[it.name, it.value], ...Object.entries(it.along ?? {})]));
export const isColour = (name) => COLOURS.has(name);
/** All colours by name, those that go along as well. */
export const colours = () => Object.fromEntries(COLOURS);
const names = new Map([...COLOURS].reverse().map(([name, hex]) => [hex, name]));
/** A colour as the styles say it: by its name when it has one. */
export const said = (hex) => (names.has(hex) ? `var(--c-${names.get(hex)})` : hex);

/** Lightness, colourfulness and hue, as the browser's oklch() has them. */
export function oklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const [L, A, B] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
const round = (v) => Math.round(v * 1000) / 1000;
/** `of`, seen from `from` as `is` is now: as much lighter towards white (or darker towards black), as much paler, and as far round. */
export function step(from, is, of) {
  const [[l0, c0, h0], [l1, c1, h1]] = [oklch(is), oklch(of)];
  const light = l1 >= l0 ? `calc(1 - (1 - l) * ${round((1 - l1) / Math.max(0.001, 1 - l0))})` : `calc(l * ${round(l1 / l0)})`;
  const turn = c1 < 0.01 ? 0 : ((h1 - h0 + 540) % 360) - 180;
  return `oklch(from ${from} ${light} calc(c * ${round(c1 / Math.max(0.001, c0))}) calc(h + ${round(turn)}))`;
}

/** The CSS variables for what is chosen, `{ name: value }`: only what differs from the list. For the root of whatever should look so. */
export function lookOf(values = {}) {
  const style = {};
  for (const it of LOOK) {
    const value = values[it.name];
    if (value == null || value === '' || value === it.value) continue;
    style[`--look-${it.name}`] = it.unit ? `${value}${it.unit}` : `${value}`;
    for (const [name, hex] of Object.entries(it.along ?? {})) style[`--look-${name}`] = step(value, it.value, hex);
  }
  return style;
}
/** look.css, as scripts/travelling-look.mjs writes it. */
export function lookCss() {
  const lines = LOOK.flatMap((it) => (it.type === 'color' ? [[it.name, it.value], ...Object.entries(it.along ?? {})].map(([name, hex]) => `--c-${name}: var(--look-${name}, ${hex});`) : [`--${it.name}: var(--look-${it.name}, ${it.value}${it.unit ?? ''});`]));
  return `/* Made of look.js by scripts/travelling-look.mjs: change it there. Whoever wants another look sets \`--look-…\` on something round it (look.js, \`lookOf\`). */\n:where(.trv, .nfg, .pk, .trv-look) {\n  ${lines.join('\n  ')}\n}\n`;
}
